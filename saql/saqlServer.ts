import crypto from "crypto";
import { execFile } from "child_process";
import fs from "fs";
import path from "path";
import { promisify } from "util";
import type { Express, Request, Response } from "express";

const execFileAsync = promisify(execFile);

const ROOT_DIR = process.cwd();
const SAQL_DIR = path.resolve(ROOT_DIR, "saql");
const RENDER_SCRIPT = path.resolve(SAQL_DIR, "render_spec.py");
const GEN_ROOT = path.resolve(SAQL_DIR, "generated");
const GEN_MESHES = path.resolve(GEN_ROOT, "meshes");
const GEN_ASSETS = path.resolve(GEN_ROOT, "assets");
const GEN_SPECS = path.resolve(GEN_ROOT, "specs");
const REGISTRY_PATH = path.resolve(GEN_ROOT, "registry.json");

const SAFE_ID_RE = /^[a-z0-9][a-z0-9_-]{1,46}$/;
const SAFE_MEDIA_RE = /^[a-z0-9][a-z0-9_.-]{1,100}$/i;

export interface CadPrimitive {
  type: "LATHE" | "BBOX" | "BOX" | "CYL" | "SPHERE" | "TORUS" | "TUBE" | "SQUIRCLE" | "SHOE";
  part: number;
  pos: [number, number, number];
  rot: [number, number, number];
  segs?: number;
  profile?: Array<[number, number]>;
  half?: [number, number, number];
  bevel?: number;
  p0?: [number, number, number];
  p1?: [number, number, number];
  r0?: number;
  r1?: number;
  radii?: [number, number, number];
  stacks?: number;
  slices?: number;
  majorR?: number;
  minorR?: number;
  arcDeg?: number;
  majorSegs?: number;
  minorSegs?: number;
  points?: Array<[number, number, number]>;
  rings?: number;
  rx?: number;
  ry?: number;
  tube?: number;
  power?: number;
}

export interface SynthFinishInput {
  id: string;
  nameAr: string;
  nameEn: string;
  bodyColor: [number, number, number];
  accentColor: [number, number, number];
  detailColor: [number, number, number];
  metalness: number;
  roughness: number;
  bgTop: [number, number, number];
  bgBottom: [number, number, number];
  swatchHex: string;
  matType?: number;
}

export interface SynthProductInput {
  id?: string;
  nameAr: string;
  nameEn: string;
  categoryAr: string;
  categoryEn: string;
  priceUsd: number;
  summaryAr: string;
  summaryEn: string;
  emissiveStrength?: number;
  matType?: number;
  primitives: CadPrimitive[];
  finishes: SynthFinishInput[];
}

export interface GeneratedRegistryEntry {
  id: string;
  nameAr: string;
  nameEn: string;
  categoryAr: string;
  categoryEn: string;
  priceUsd: number;
  summaryAr: string;
  summaryEn: string;
  defaultFinish: string;
  matType?: number;
  meshUrl: string;
  vertexCount: number;
  triangleCount: number;
  meshSha256: string;
  finishes: SynthFinishInput[];
  renderedViews: Record<string, Record<string, string>>;
  assets: Array<{
    productId: string;
    finishId: string;
    viewId: string;
    url: string;
    source: string;
    width: number;
    height: number;
    bytes: number;
    sha256: string;
  }>;
  cppSource: string;
  origin: "ai_cpp17" | "parametric_cpp17";
  createdAt: string;
}

function clamp(v: number, lo: number, hi: number, fallback: number): number {
  if (typeof v !== "number" || !Number.isFinite(v)) return fallback;
  return Math.max(lo, Math.min(hi, v));
}

function rgbTuple(raw: unknown, fallback: [number, number, number]): [number, number, number] {
  if (!Array.isArray(raw) || raw.length < 3) return fallback;
  return [
    clamp(Number(raw[0]), 0.01, 1, fallback[0]),
    clamp(Number(raw[1]), 0.01, 1, fallback[1]),
    clamp(Number(raw[2]), 0.01, 1, fallback[2]),
  ];
}

function vec3Tuple(raw: unknown, lo: number, hi: number, fallback: [number, number, number]): [number, number, number] {
  if (!Array.isArray(raw) || raw.length < 3) return fallback;
  return [
    clamp(Number(raw[0]), lo, hi, fallback[0]),
    clamp(Number(raw[1]), lo, hi, fallback[1]),
    clamp(Number(raw[2]), lo, hi, fallback[2]),
  ];
}

function slugId(raw: string, prefix = "ai_obj"): string {
  const cleaned = String(raw || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 28);
  const rand = crypto.randomBytes(2).toString("hex");
  const candidate = cleaned.length >= 2 ? `${cleaned}_${rand}` : `${prefix}_${rand}`;
  return SAFE_ID_RE.test(candidate) ? candidate : `${prefix}_${rand}`;
}

function rgbToHex(rgb: [number, number, number]): string {
  const h = (c: number) => Math.max(0, Math.min(255, Math.round(c * 255))).toString(16).padStart(2, "0");
  return `#${h(rgb[0])}${h(rgb[1])}${h(rgb[2])}`;
}

function ensureDirs() {
  for (const d of [GEN_ROOT, GEN_MESHES, GEN_ASSETS, GEN_SPECS]) {
    if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
  }
}

function loadRegistry(): GeneratedRegistryEntry[] {
  ensureDirs();
  if (!fs.existsSync(REGISTRY_PATH)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(REGISTRY_PATH, "utf-8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRegistry(entries: GeneratedRegistryEntry[]) {
  ensureDirs();
  fs.writeFileSync(REGISTRY_PATH, JSON.stringify(entries, null, 2), "utf-8");
}

function sanitizePrimitives(raw: unknown): CadPrimitive[] {
  if (!Array.isArray(raw)) return [];
  const allowed = new Set(["LATHE", "BBOX", "BOX", "CYL", "SPHERE", "TORUS", "TUBE", "SQUIRCLE", "SHOE"]);
  const out: CadPrimitive[] = [];
  for (const item of raw.slice(0, 36)) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const type = String(obj.type || "").toUpperCase();
    if (!allowed.has(type)) continue;
    const p: CadPrimitive = {
      type: type as CadPrimitive["type"],
      part: Math.max(0, Math.min(3, Math.round(Number(obj.part) || 0))),
      pos: vec3Tuple(obj.pos, -4, 4, [0, 0, 0]),
      rot: vec3Tuple(obj.rot, -360, 360, [0, 0, 0]),
    };
    if (type === "LATHE" && Array.isArray(obj.profile)) {
      p.segs = Math.round(clamp(Number(obj.segs), 12, 64, 40));
      p.profile = obj.profile
        .slice(0, 22)
        .filter((pt) => Array.isArray(pt) && pt.length >= 2)
        .map((pt) => [clamp(Number(pt[0]), 0, 3, 0.25), clamp(Number(pt[1]), -3, 3, 0)]);
      if (p.profile.length < 2) continue;
    } else if (type === "BBOX" || type === "BOX") {
      p.half = vec3Tuple(obj.half, 0.02, 3, [0.3, 0.3, 0.3]);
      if (type === "BBOX") p.bevel = clamp(Number(obj.bevel), 0.01, 0.4, 0.06);
    } else if (type === "CYL") {
      p.p0 = vec3Tuple(obj.p0, -3, 3, [0, 0, 0]);
      p.p1 = vec3Tuple(obj.p1, -3, 3, [0, 0.5, 0]);
      p.r0 = clamp(Number(obj.r0), 0.01, 3, 0.2);
      p.r1 = clamp(Number(obj.r1), 0.01, 3, 0.2);
      p.segs = Math.round(clamp(Number(obj.segs), 12, 56, 32));
    } else if (type === "SPHERE") {
      p.radii = vec3Tuple(obj.radii, 0.02, 3, [0.25, 0.25, 0.25]);
      p.stacks = Math.round(clamp(Number(obj.stacks), 10, 28, 18));
      p.slices = Math.round(clamp(Number(obj.slices), 14, 40, 28));
    } else if (type === "TORUS") {
      p.majorR = clamp(Number(obj.majorR), 0.04, 3, 0.35);
      p.minorR = clamp(Number(obj.minorR), 0.01, 1, 0.05);
      p.arcDeg = clamp(Number(obj.arcDeg), 30, 360, 360);
      p.majorSegs = Math.round(clamp(Number(obj.majorSegs), 12, 56, 36));
      p.minorSegs = Math.round(clamp(Number(obj.minorSegs), 8, 24, 14));
    } else if (type === "TUBE" && Array.isArray(obj.points)) {
      p.r0 = clamp(Number(obj.r0), 0.01, 1, 0.05);
      p.r1 = clamp(Number(obj.r1), 0.01, 1, 0.04);
      p.segs = Math.round(clamp(Number(obj.segs), 12, 44, 26));
      p.rings = Math.round(clamp(Number(obj.rings), 8, 20, 12));
      p.points = obj.points
        .slice(0, 12)
        .filter((pt) => Array.isArray(pt) && pt.length >= 3)
        .map((pt) => vec3Tuple(pt, -3, 3, [0, 0, 0]));
      if (p.points.length < 2) continue;
    } else if (type === "SQUIRCLE") {
      p.rx = clamp(Number(obj.rx), 0.05, 3, 0.4);
      p.ry = clamp(Number(obj.ry), 0.05, 3, 0.3);
      p.tube = clamp(Number(obj.tube), 0.01, 0.8, 0.05);
      p.power = clamp(Number(obj.power), 0.25, 1.4, 0.72);
      p.segs = Math.round(clamp(Number(obj.segs), 16, 48, 32));
      p.rings = Math.round(clamp(Number(obj.rings), 8, 18, 12));
    }
    out.push(p);
  }
  return out;
}

function sanitizeFinishes(raw: unknown): SynthFinishInput[] {
  const defaults: SynthFinishInput[] = [
    {
      id: "obsidian_brass",
      nameAr: "أوبسيديان ونحاس",
      nameEn: "Obsidian Brass",
      bodyColor: [0.10, 0.11, 0.13],
      accentColor: [0.85, 0.65, 0.28],
      detailColor: [0.22, 0.30, 0.42],
      metalness: 0.72,
      roughness: 0.24,
      bgTop: [0.12, 0.13, 0.17],
      bgBottom: [0.02, 0.024, 0.035],
      swatchHex: "#1A1C22",
    },
    {
      id: "ivory_bronze",
      nameAr: "عاجي وبرونز",
      nameEn: "Ivory Bronze",
      bodyColor: [0.86, 0.82, 0.75],
      accentColor: [0.68, 0.48, 0.28],
      detailColor: [0.30, 0.28, 0.26],
      metalness: 0.22,
      roughness: 0.34,
      bgTop: [0.16, 0.14, 0.12],
      bgBottom: [0.035, 0.03, 0.026],
      swatchHex: "#DBD1BF",
    },
    {
      id: "emerald_gold",
      nameAr: "زمرد وذهب",
      nameEn: "Emerald Gold",
      bodyColor: [0.08, 0.26, 0.21],
      accentColor: [0.88, 0.72, 0.36],
      detailColor: [0.84, 0.88, 0.85],
      metalness: 0.56,
      roughness: 0.26,
      bgTop: [0.06, 0.15, 0.13],
      bgBottom: [0.015, 0.035, 0.03],
      swatchHex: "#144235",
    },
  ];
  if (!Array.isArray(raw) || raw.length === 0) return defaults;
  const out: SynthFinishInput[] = [];
  raw.slice(0, 3).forEach((item, idx) => {
    if (!item || typeof item !== "object") return;
    const o = item as Record<string, unknown>;
    const fb = defaults[idx % defaults.length];
    const body = rgbTuple(o.bodyColor, fb.bodyColor);
    const fidRaw = String(o.id || `finish_${idx + 1}`).toLowerCase().replace(/[^a-z0-9_]+/g, "_").slice(0, 26);
    const mTypeRaw = o.matType !== undefined ? Number(o.matType) : -1;
    const matType = Number.isFinite(mTypeRaw) && mTypeRaw >= 0 && mTypeRaw <= 5 ? Math.round(mTypeRaw) : undefined;
    out.push({
      id: fidRaw.length >= 2 ? fidRaw : `finish_${idx + 1}`,
      nameAr: String(o.nameAr || fb.nameAr).slice(0, 48),
      nameEn: String(o.nameEn || fb.nameEn).slice(0, 48),
      bodyColor: body,
      accentColor: rgbTuple(o.accentColor, fb.accentColor),
      detailColor: rgbTuple(o.detailColor, fb.detailColor),
      metalness: clamp(Number(o.metalness), 0, 1, fb.metalness),
      roughness: clamp(Number(o.roughness), 0.08, 0.9, fb.roughness),
      bgTop: rgbTuple(o.bgTop, fb.bgTop),
      bgBottom: rgbTuple(o.bgBottom, fb.bgBottom),
      swatchHex: typeof o.swatchHex === "string" && /^#[0-9a-fA-F]{6}$/.test(o.swatchHex) ? o.swatchHex : rgbToHex(body),
      ...(matType !== undefined ? { matType } : {}),
    });
  });
  return out.length > 0 ? out : defaults;
}

// Deterministic clean C++17 source emitter so users can inspect & download the exact builder function.
export function generateCpp17Source(id: string, nameEn: string, primitives: CadPrimitive[]): string {
  const fnName =
    "build_" +
    id
      .replace(/[^a-zA-Z0-9_]/g, "_")
      .replace(/^(\d)/, "_$1");
  const lines: string[] = [
    `// Saql Studio — Native C++17 Procedural Product Mesh`,
    `// Product: ${nameEn.replace(/[\r\n]/g, " ")} (${id})`,
    `// Zero image generators — 2x2 supersampled GGX PBR software rasterizer`,
    `#include "ai_synth_primitives.hpp"`,
    ``,
    `Mesh ${fnName}() {`,
    `  Mesh m;`,
  ];
  primitives.forEach((p, idx) => {
    const pos = `{${p.pos[0].toFixed(3)}f, ${p.pos[1].toFixed(3)}f, ${p.pos[2].toFixed(3)}f}`;
    const rot = `{${p.rot[0].toFixed(1)}f, ${p.rot[1].toFixed(1)}f, ${p.rot[2].toFixed(1)}f}`;
    lines.push(`  { // Primitive #${idx + 1} (${p.type}, material slot ${p.part})`);
    lines.push(`    Mesh sub;`);
    if (p.type === "LATHE" && p.profile) {
      const pts = p.profile.map(([r, y]) => `{${r.toFixed(3)}f, ${y.toFixed(3)}f}`).join(", ");
      lines.push(`    addLatheLocal(sub, {${pts}}, ${p.segs ?? 40}, ${p.part}, true);`);
    } else if (p.type === "BBOX" && p.half) {
      lines.push(
        `    addBeveledBoxLocal(sub, {${p.half[0].toFixed(3)}f, ${p.half[1].toFixed(3)}f, ${p.half[2].toFixed(3)}f}, ${(p.bevel ?? 0.06).toFixed(3)}f, ${p.part});`
      );
    } else if (p.type === "BOX" && p.half) {
      lines.push(
        `    addCrispBoxLocal(sub, {${p.half[0].toFixed(3)}f, ${p.half[1].toFixed(3)}f, ${p.half[2].toFixed(3)}f}, ${p.part});`
      );
    } else if (p.type === "CYL" && p.p0 && p.p1) {
      lines.push(
        `    addCylinderLocal(sub, {${p.p0[0].toFixed(3)}f, ${p.p0[1].toFixed(3)}f, ${p.p0[2].toFixed(3)}f}, {${p.p1[0].toFixed(3)}f, ${p.p1[1].toFixed(3)}f, ${p.p1[2].toFixed(3)}f}, ${(p.r0 ?? 0.2).toFixed(3)}f, ${(p.r1 ?? 0.2).toFixed(3)}f, ${p.segs ?? 32}, ${p.part});`
      );
    } else if (p.type === "SPHERE" && p.radii) {
      lines.push(
        `    addSphereLocal(sub, {${p.radii[0].toFixed(3)}f, ${p.radii[1].toFixed(3)}f, ${p.radii[2].toFixed(3)}f}, ${p.stacks ?? 18}, ${p.slices ?? 32}, ${p.part});`
      );
    } else if (p.type === "TORUS") {
      lines.push(
        `    addTorusArcLocal(sub, ${(p.majorR ?? 0.35).toFixed(3)}f, ${(p.minorR ?? 0.05).toFixed(3)}f, ${(p.arcDeg ?? 360).toFixed(1)}f, ${p.majorSegs ?? 36}, ${p.minorSegs ?? 14}, ${p.part});`
      );
    } else if (p.type === "TUBE" && p.points) {
      const pts = p.points.map(([x, y, z]) => `{${x.toFixed(3)}f, ${y.toFixed(3)}f, ${z.toFixed(3)}f}`).join(", ");
      lines.push(
        `    addTubeLocal(sub, {${pts}}, ${(p.r0 ?? 0.05).toFixed(3)}f, ${(p.r1 ?? 0.04).toFixed(3)}f, ${p.segs ?? 26}, ${p.rings ?? 12}, ${p.part});`
      );
    } else if (p.type === "SQUIRCLE") {
      lines.push(
        `    addSquircleRingLocal(sub, ${(p.rx ?? 0.4).toFixed(3)}f, ${(p.ry ?? 0.3).toFixed(3)}f, ${(p.tube ?? 0.05).toFixed(3)}f, ${(p.power ?? 0.72).toFixed(2)}f, ${p.segs ?? 32}, ${p.rings ?? 12}, ${p.part});`
      );
    } else if (p.type === "SHOE") {
      lines.push(`    addSculptedRunnerShoeLocal(sub);`);
    }
    lines.push(`    m.appendTransformed(sub, ${pos}, ${rot});`);
    lines.push(`  }`);
  });
  lines.push(`  m.normalizeGroundAndCenter(1.65f);`);
  lines.push(`  m.recomputeSmoothNormals(0.55f);`);
  lines.push(`  return m;`);
  lines.push(`}`);
  return lines.join("\n");
}

async function synthesizeProductWithCpp17(
  input: SynthProductInput,
  origin: "ai_cpp17" | "parametric_cpp17"
): Promise<GeneratedRegistryEntry> {
  ensureDirs();
  const primitives = sanitizePrimitives(input.primitives);
  if (primitives.length === 0) {
    throw new Error("At least one valid C++17 CAD primitive is required.");
  }
  const finishes = sanitizeFinishes(input.finishes);
  const pid =
    input.id && SAFE_ID_RE.test(input.id) ? input.id : slugId(input.nameEn || input.categoryEn || "product");
  const specJsonPath = path.resolve(GEN_SPECS, `${pid}.json`);
  if (!specJsonPath.startsWith(GEN_SPECS + path.sep)) {
    throw new Error("Invalid spec path");
  }
  const prodMatType =
    typeof input.matType === "number" && Number.isFinite(input.matType) && input.matType >= 0 && input.matType <= 5
      ? Math.round(input.matType)
      : undefined;
  const specPayload = {
    id: pid,
    emissiveStrength: clamp(Number(input.emissiveStrength ?? 0.38), 0, 1.8, 0.38),
    ...(prodMatType !== undefined ? { matType: prodMatType } : {}),
    primitives,
    finishes,
  };
  fs.writeFileSync(specJsonPath, JSON.stringify(specPayload, null, 2), "utf-8");

  const { stdout } = await execFileAsync("python3", [RENDER_SCRIPT, specJsonPath], {
    cwd: ROOT_DIR,
    timeout: 60000,
    maxBuffer: 8 * 1024 * 1024,
  });

  const renderOut = JSON.parse(stdout.trim());
  const cppSource = generateCpp17Source(pid, input.nameEn || pid, primitives);

  const entry: GeneratedRegistryEntry = {
    id: renderOut.id,
    nameAr: String(input.nameAr || input.nameEn || pid).slice(0, 64),
    nameEn: String(input.nameEn || input.nameAr || pid).slice(0, 64),
    categoryAr: String(input.categoryAr || "منتج مخصص").slice(0, 40),
    categoryEn: String(input.categoryEn || "Custom CAD").slice(0, 40),
    priceUsd: Math.round(clamp(Number(input.priceUsd), 15, 25000, 195)),
    summaryAr: String(input.summaryAr || "تصميم إجرائي ثلاثي الأبعاد مصيّر من محرك C++17 الأصلي.").slice(0, 240),
    summaryEn: String(input.summaryEn || "Procedural 3D product rendered straight from native C++17 geometry.").slice(0, 240),
    defaultFinish: finishes[0].id,
    ...(prodMatType !== undefined ? { matType: prodMatType } : {}),
    meshUrl: renderOut.meshUrl,
    vertexCount: Number(renderOut.vertexCount) || 0,
    triangleCount: Number(renderOut.triangleCount) || 0,
    meshSha256: String(renderOut.meshSha256 || ""),
    finishes,
    renderedViews: renderOut.renderedViews || {},
    assets: Array.isArray(renderOut.assets) ? renderOut.assets : [],
    cppSource,
    origin,
    createdAt: new Date().toISOString(),
  };

  const registry = loadRegistry().filter((item) => item.id !== entry.id);
  registry.unshift(entry);
  saveRegistry(registry.slice(0, 36));
  return entry;
}

// Curated museum-grade C++17 parametric CAD families so AI-designed products always
// render with exact mechanical proportions, zero clipping, and Blender Principled BSDF materials.
const ENGINEERED_CAD_FAMILIES: Record<string, { label: string; emissive: number; matType: number; primitives: CadPrimitive[] }> = {
  watch_chronograph: {
    label: "Luxury mechanical chronograph watch on angled display stand",
    emissive: 0.45,
    matType: 0,
    primitives: [
      { type: "CYL", part: 0, pos: [0, 0.04, 0], rot: [0, 0, 0], p0: [0, -0.04, 0], p1: [0, 0.05, 0], r0: 0.56, r1: 0.50, segs: 48 },
      { type: "CYL", part: 1, pos: [0, 0.09, 0], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0.28, -0.08], r0: 0.07, r1: 0.055, segs: 24 },
      { type: "BBOX", part: 0, pos: [0, 0.62, -0.08], rot: [-18, 0, 0], half: [0.18, 0.58, 0.34], bevel: 0.06 },
      { type: "CYL", part: 1, pos: [0, 0.62, 0.14], rot: [-18, 0, 0], p0: [0, 0, -0.10], p1: [0, 0, 0.14], r0: 0.46, r1: 0.44, segs: 52 },
      { type: "TORUS", part: 1, pos: [0, 0.66, 0.26], rot: [72, 0, 0], majorR: 0.42, minorR: 0.042, arcDeg: 360, majorSegs: 52, minorSegs: 16 },
      { type: "CYL", part: 0, pos: [0, 0.65, 0.23], rot: [-18, 0, 0], p0: [0, 0, -0.02], p1: [0, 0, 0.02], r0: 0.39, r1: 0.39, segs: 48 },
      { type: "SPHERE", part: 2, pos: [0, 0.66, 0.26], rot: [-18, 0, 0], radii: [0.38, 0.38, 0.045], stacks: 16, slices: 40 },
      { type: "BOX", part: 1, pos: [0, 0.72, 0.27], rot: [-18, 0, 28], half: [0.018, 0.15, 0.012] },
      { type: "BOX", part: 3, pos: [0, 0.64, 0.28], rot: [-18, 0, -52], half: [0.012, 0.22, 0.010] },
      { type: "CYL", part: 1, pos: [0.47, 0.62, 0.14], rot: [-18, 0, 0], p0: [0, 0, 0], p1: [0.10, 0, 0], r0: 0.065, r1: 0.058, segs: 24 },
      { type: "CYL", part: 1, pos: [0.44, 0.84, 0.10], rot: [-18, 0, 22], p0: [0, 0, 0], p1: [0.08, 0, 0], r0: 0.036, r1: 0.036, segs: 18 },
      { type: "CYL", part: 1, pos: [0.44, 0.42, 0.18], rot: [-18, 0, -22], p0: [0, 0, 0], p1: [0.08, 0, 0], r0: 0.036, r1: 0.036, segs: 18 },
    ],
  },
  camera_rangefinder: {
    label: "Classic beveled rangefinder camera with brass top plate & sapphire lens",
    emissive: 0.5,
    matType: 0,
    primitives: [
      { type: "BBOX", part: 0, pos: [0, 0.42, 0], rot: [0, 0, 0], half: [0.68, 0.40, 0.24], bevel: 0.08 },
      { type: "BOX", part: 1, pos: [0, 0.80, 0], rot: [0, 0, 0], half: [0.64, 0.07, 0.22] },
      { type: "CYL", part: 1, pos: [0, 0.40, 0.24], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0, 0.24], r0: 0.29, r1: 0.26, segs: 44 },
      { type: "TORUS", part: 1, pos: [0, 0.40, 0.45], rot: [90, 0, 0], majorR: 0.255, minorR: 0.026, arcDeg: 360, majorSegs: 44, minorSegs: 14 },
      { type: "SPHERE", part: 2, pos: [0, 0.40, 0.47], rot: [0, 0, 0], radii: [0.22, 0.22, 0.055], stacks: 18, slices: 32 },
      { type: "CYL", part: 1, pos: [-0.42, 0.87, 0.02], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0.09, 0], r0: 0.11, r1: 0.105, segs: 28 },
      { type: "CYL", part: 1, pos: [0.36, 0.87, 0.02], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0.05, 0], r0: 0.08, r1: 0.075, segs: 28 },
      { type: "CYL", part: 3, pos: [0.36, 0.92, 0.02], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0.02, 0], r0: 0.04, r1: 0.04, segs: 20 },
      { type: "BBOX", part: 1, pos: [0, 0.92, 0], rot: [0, 0, 0], half: [0.26, 0.10, 0.20], bevel: 0.04 },
      { type: "BBOX", part: 2, pos: [-0.36, 0.68, 0.24], rot: [0, 0, 0], half: [0.10, 0.06, 0.02], bevel: 0.015 },
    ],
  },
  studio_headphones: {
    label: "Floating over-ear wireless studio headphones with slim metal yokes and oval memory-foam ear cushions",
    emissive: 0.25,
    matType: 3,
    primitives: [
      { type: "TUBE", part: 0, pos: [0, 0, 0], rot: [0, 0, 0], r0: 0.068, r1: 0.068, segs: 38, rings: 16, points: [[-0.55, 0.74, 0], [-0.49, 1.18, 0], [0, 1.38, 0], [0.49, 1.18, 0], [0.55, 0.74, 0]] },
      { type: "TUBE", part: 1, pos: [0, 0, 0], rot: [0, 0, 0], r0: 0.024, r1: 0.020, segs: 28, rings: 12, points: [[-0.54, 0.76, 0], [-0.57, 0.56, 0.04], [-0.53, 0.36, 0.02]] },
      { type: "TUBE", part: 1, pos: [0, 0, 0], rot: [0, 0, 0], r0: 0.024, r1: 0.020, segs: 28, rings: 12, points: [[0.54, 0.76, 0], [0.57, 0.56, 0.04], [0.53, 0.36, 0.02]] },
      { type: "SPHERE", part: 0, pos: [-0.46, 0.35, 0.02], rot: [0, 12, -10], radii: [0.115, 0.29, 0.235], stacks: 22, slices: 36 },
      { type: "SPHERE", part: 0, pos: [0.46, 0.35, 0.02], rot: [0, -12, 10], radii: [0.115, 0.29, 0.235], stacks: 22, slices: 36 },
      { type: "TORUS", part: 2, pos: [-0.35, 0.34, 0.03], rot: [12, 0, 80], majorR: 0.215, minorR: 0.072, arcDeg: 360, majorSegs: 42, minorSegs: 16 },
      { type: "TORUS", part: 2, pos: [0.35, 0.34, 0.03], rot: [12, 0, -80], majorR: 0.215, minorR: 0.072, arcDeg: 360, majorSegs: 42, minorSegs: 16 },
      { type: "CYL", part: 2, pos: [-0.37, 0.34, 0.03], rot: [0, 12, -10], p0: [-0.02, 0, 0], p1: [0.02, 0, 0], r0: 0.165, r1: 0.165, segs: 32 },
      { type: "CYL", part: 2, pos: [0.37, 0.34, 0.03], rot: [0, -12, 10], p0: [-0.02, 0, 0], p1: [0.02, 0, 0], r0: 0.165, r1: 0.165, segs: 32 },
      { type: "TORUS", part: 1, pos: [-0.555, 0.36, 0.015], rot: [12, 0, 80], majorR: 0.185, minorR: 0.018, arcDeg: 360, majorSegs: 38, minorSegs: 12 },
      { type: "TORUS", part: 1, pos: [0.555, 0.36, 0.015], rot: [12, 0, -80], majorR: 0.185, minorR: 0.018, arcDeg: 360, majorSegs: 38, minorSegs: 12 },
    ],
  },
  espresso_grinder: {
    label: "Monolith specialty coffee burr grinder with dosing cup",
    emissive: 0.3,
    matType: 0,
    primitives: [
      { type: "BBOX", part: 0, pos: [0, 0.08, 0], rot: [0, 0, 0], half: [0.56, 0.08, 0.68], bevel: 0.05 },
      { type: "LATHE", part: 0, pos: [0, 0.16, -0.18], rot: [0, 0, 0], segs: 44, profile: [[0.34, 0], [0.32, 0.25], [0.28, 0.72], [0.30, 0.85], [0.26, 0.90]] },
      { type: "LATHE", part: 1, pos: [0, 1.06, -0.18], rot: [0, 0, 0], segs: 44, profile: [[0.24, 0], [0.42, 0.38], [0.44, 0.46], [0.41, 0.48]] },
      { type: "CYL", part: 2, pos: [0, 1.50, -0.18], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0.06, 0], r0: 0.40, r1: 0.38, segs: 40 },
      { type: "SPHERE", part: 1, pos: [0, 1.60, -0.18], rot: [0, 0, 0], radii: [0.09, 0.07, 0.09], stacks: 16, slices: 28 },
      { type: "CYL", part: 1, pos: [0, 0.78, 0.08], rot: [16, 0, 0], p0: [0, 0, 0], p1: [0, -0.22, 0.22], r0: 0.09, r1: 0.07, segs: 28 },
      { type: "LATHE", part: 1, pos: [0, 0.16, 0.34], rot: [0, 0, 0], segs: 40, profile: [[0.20, 0], [0.22, 0.06], [0.24, 0.34], [0.25, 0.38], [0.21, 0.38]] },
      { type: "CYL", part: 1, pos: [0.32, 0.78, -0.18], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0.16, 0, 0], r0: 0.04, r1: 0.04, segs: 20 },
      { type: "SPHERE", part: 2, pos: [0.50, 0.78, -0.18], rot: [0, 0, 0], radii: [0.07, 0.07, 0.07], stacks: 14, slices: 24 },
    ],
  },
  perfume_flacon: {
    label: "Faceted luxury perfume decanter with heavy metallic cap",
    emissive: 0.35,
    matType: 4,
    primitives: [
      { type: "BBOX", part: 2, pos: [0, 0.56, 0], rot: [0, 0, 0], half: [0.46, 0.54, 0.28], bevel: 0.09 },
      { type: "BBOX", part: 0, pos: [0, 0.44, 0], rot: [0, 0, 0], half: [0.38, 0.34, 0.21], bevel: 0.06 },
      { type: "BOX", part: 1, pos: [0, 0.54, 0.26], rot: [0, 0, 0], half: [0.26, 0.20, 0.025] },
      { type: "CYL", part: 1, pos: [0, 1.08, 0], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0.16, 0], r0: 0.16, r1: 0.14, segs: 36 },
      { type: "BBOX", part: 1, pos: [0, 1.38, 0], rot: [0, 0, 0], half: [0.20, 0.20, 0.20], bevel: 0.045 },
      { type: "CYL", part: 0, pos: [0, -0.02, 0], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0.08, 0], r0: 0.58, r1: 0.52, segs: 44 },
    ],
  },
  ceramic_vase: {
    label: "Wheel-turned ceramic amphora vase with twin handles",
    emissive: 0.2,
    matType: 5,
    primitives: [
      { type: "LATHE", part: 0, pos: [0, 0, 0], rot: [0, 0, 0], segs: 52, profile: [[0.24, 0], [0.28, 0.06], [0.46, 0.36], [0.54, 0.68], [0.48, 0.96], [0.24, 1.24], [0.22, 1.46], [0.28, 1.56], [0.21, 1.56]] },
      { type: "TORUS", part: 1, pos: [0, 1.40, 0], rot: [0, 0, 0], majorR: 0.23, minorR: 0.028, arcDeg: 360, majorSegs: 44, minorSegs: 14 },
      { type: "TUBE", part: 0, pos: [0, 0, 0], rot: [0, 0, 0], r0: 0.048, r1: 0.042, segs: 28, rings: 14, points: [[0.23, 1.32, 0], [0.58, 1.26, 0], [0.68, 0.98, 0], [0.48, 0.78, 0]] },
      { type: "TUBE", part: 0, pos: [0, 0, 0], rot: [0, 180, 0], r0: 0.048, r1: 0.042, segs: 28, rings: 14, points: [[0.23, 1.32, 0], [0.58, 1.26, 0], [0.68, 0.98, 0], [0.48, 0.78, 0]] },
      { type: "CYL", part: 1, pos: [0, -0.04, 0], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0.06, 0], r0: 0.32, r1: 0.28, segs: 44 },
    ],
  },
  candle_atelier: {
    label: "Luxury scented candle vessel with glowing flame & resting brass lid",
    emissive: 1.45,
    matType: 5,
    primitives: [
      { type: "LATHE", part: 0, pos: [-0.22, 0, 0], rot: [0, 0, 0], segs: 48, profile: [[0.40, 0], [0.44, 0.08], [0.46, 0.62], [0.45, 0.72], [0.39, 0.72], [0.39, 0.60]] },
      { type: "TORUS", part: 1, pos: [-0.22, 0.72, 0], rot: [0, 0, 0], majorR: 0.425, minorR: 0.028, arcDeg: 360, majorSegs: 44, minorSegs: 14 },
      { type: "CYL", part: 2, pos: [-0.22, 0.56, 0], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0.07, 0], r0: 0.39, r1: 0.39, segs: 36 },
      { type: "CYL", part: 0, pos: [-0.22, 0.63, 0], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0.08, 0], r0: 0.015, r1: 0.012, segs: 12 },
      { type: "SPHERE", part: 3, pos: [-0.22, 0.78, 0], rot: [0, 0, 0], radii: [0.052, 0.11, 0.052], stacks: 14, slices: 22 },
      { type: "CYL", part: 1, pos: [0.46, 0.24, -0.06], rot: [0, 0, 62], p0: [0, -0.04, 0], p1: [0, 0.04, 0], r0: 0.42, r1: 0.42, segs: 44 },
    ],
  },
  slate_phone: {
    label: "Ultra-thin beveled titanium smartphone calibrated to 163 x 77.6 x 8.25 mm Pro ratio",
    emissive: 0.35,
    matType: 0,
    primitives: [
      { type: "BBOX", part: 0, pos: [0, 0.755, 0], rot: [0, 0, 0], half: [0.36, 0.755, 0.041], bevel: 0.032 },
      { type: "BBOX", part: 1, pos: [0, 0.755, -0.043], rot: [0, 0, 0], half: [0.342, 0.735, 0.010], bevel: 0.025 },
      { type: "BBOX", part: 1, pos: [-0.14, 1.24, 0.048], rot: [0, 0, 0], half: [0.155, 0.165, 0.020], bevel: 0.032 },
      { type: "CYL", part: 2, pos: [-0.21, 1.32, 0.062], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0, 0.026], r0: 0.062, r1: 0.060, segs: 28 },
      { type: "CYL", part: 2, pos: [-0.21, 1.16, 0.062], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0, 0.026], r0: 0.062, r1: 0.060, segs: 28 },
      { type: "CYL", part: 2, pos: [-0.07, 1.24, 0.062], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0, 0.026], r0: 0.062, r1: 0.060, segs: 28 },
      { type: "SPHERE", part: 3, pos: [-0.07, 1.35, 0.072], rot: [0, 0, 0], radii: [0.024, 0.024, 0.010], stacks: 12, slices: 20 },
      { type: "CYL", part: 1, pos: [0.365, 0.98, 0], rot: [0, 0, 0], p0: [0, -0.09, 0], p1: [0, 0.09, 0], r0: 0.013, r1: 0.013, segs: 12 },
    ],
  },
  cantilever_lamp: {
    label: "Architectural desk lamp with curved brass stem and warm opal diffuser",
    emissive: 1.25,
    matType: 3,
    primitives: [
      { type: "CYL", part: 0, pos: [0, 0, 0], rot: [0, 0, 0], p0: [-0.22, 0, 0], p1: [-0.22, 0.12, 0], r0: 0.44, r1: 0.42, segs: 44 },
      { type: "CYL", part: 1, pos: [0, 0, 0], rot: [0, 0, 0], p0: [-0.22, 0.12, 0], p1: [-0.22, 0.17, 0], r0: 0.36, r1: 0.34, segs: 44 },
      { type: "TUBE", part: 1, pos: [0, 0, 0], rot: [0, 0, 0], r0: 0.045, r1: 0.038, segs: 32, rings: 14, points: [[-0.22, 0.15, 0], [-0.36, 0.72, 0], [-0.24, 1.24, 0], [0.22, 1.26, 0], [0.34, 1.04, 0]] },
      { type: "LATHE", part: 0, pos: [0.34, 0.62, 0], rot: [0, 0, 0], segs: 48, profile: [[0.46, 0], [0.42, 0.14], [0.22, 0.34], [0.06, 0.42], [0.0, 0.44]] },
      { type: "TORUS", part: 1, pos: [0.34, 0.62, 0], rot: [0, 0, 0], majorR: 0.46, minorR: 0.022, arcDeg: 360, majorSegs: 44, minorSegs: 12 },
      { type: "SPHERE", part: 3, pos: [0.34, 0.72, 0], rot: [0, 0, 0], radii: [0.16, 0.14, 0.16], stacks: 16, slices: 28 },
    ],
  },
  runner_shoe: {
    label: "Sculpted marathon carbon-plate running shoe with rocker midsole, engineered knit upper & kinetic side wings",
    emissive: 0.24,
    matType: 2,
    primitives: [
      { type: "SHOE", part: 0, pos: [0, 0, 0], rot: [0, 0, 0] },
    ],
  },
  earbuds_case: {
    label: "Ergonomic wireless earbuds with smooth hinged pebble dock and angled acoustic stems",
    emissive: 0.32,
    matType: 3,
    primitives: [
      { type: "BBOX", part: 0, pos: [0, 0.24, 0], rot: [0, 0, 0], half: [0.48, 0.23, 0.28], bevel: 0.15 },
      { type: "BBOX", part: 1, pos: [0, 0.45, 0], rot: [0, 0, 0], half: [0.39, 0.035, 0.19], bevel: 0.035 },
      { type: "BBOX", part: 0, pos: [0, 0.67, -0.25], rot: [-64, 0, 0], half: [0.46, 0.20, 0.11], bevel: 0.11 },
      { type: "BOX", part: 3, pos: [0, 0.25, 0.275], rot: [0, 0, 0], half: [0.055, 0.012, 0.012] },
      { type: "TUBE", part: 0, pos: [0, 0, 0], rot: [0, 0, 0], r0: 0.028, r1: 0.042, segs: 24, rings: 12, points: [[-0.20, 0.42, 0.06], [-0.25, 0.56, 0.10], [-0.29, 0.72, 0.14]] },
      { type: "SPHERE", part: 0, pos: [-0.26, 0.76, 0.14], rot: [16, 18, 28], radii: [0.115, 0.125, 0.105], stacks: 18, slices: 28 },
      { type: "SPHERE", part: 2, pos: [-0.15, 0.75, 0.18], rot: [0, -25, 18], radii: [0.068, 0.056, 0.062], stacks: 14, slices: 22 },
      { type: "TORUS", part: 1, pos: [-0.33, 0.77, 0.13], rot: [12, 72, 0], majorR: 0.052, minorR: 0.014, arcDeg: 360, majorSegs: 24, minorSegs: 10 },
      { type: "TUBE", part: 0, pos: [0, 0, 0], rot: [0, 0, 0], r0: 0.028, r1: 0.042, segs: 24, rings: 12, points: [[0.20, 0.42, 0.06], [0.25, 0.56, 0.10], [0.29, 0.72, 0.14]] },
      { type: "SPHERE", part: 0, pos: [0.26, 0.76, 0.14], rot: [16, -18, -28], radii: [0.115, 0.125, 0.105], stacks: 18, slices: 28 },
      { type: "SPHERE", part: 2, pos: [0.15, 0.75, 0.18], rot: [0, 25, -18], radii: [0.068, 0.056, 0.062], stacks: 14, slices: 22 },
      { type: "TORUS", part: 1, pos: [0.33, 0.77, 0.13], rot: [12, -72, 0], majorR: 0.052, minorR: 0.014, arcDeg: 360, majorSegs: 24, minorSegs: 10 },
    ],
  },
  artisan_truffle: {
    label: "Gourmet golden spherical artisan pastry with molten inner cream core & glossy sauce drizzles",
    emissive: 0.25,
    matType: 1,
    primitives: [
      // Crisp golden spherical pastry shell (part 0)
      { type: "SPHERE", part: 0, pos: [0, 0.50, 0], rot: [0, 0, 0], radii: [0.56, 0.50, 0.56], stacks: 24, slices: 40 },
      // Inner molten cream core revealed on split/explode (part 2)
      { type: "SPHERE", part: 2, pos: [0, 0.50, 0], rot: [0, 0, 0], radii: [0.38, 0.34, 0.38], stacks: 18, slices: 28 },
      // Glossy exterior glaze ribbons melting seamlessly into pastry sphere contour (part 1)
      { type: "TUBE", part: 1, pos: [0, 0, 0], rot: [0, 12, 0], r0: 0.020, r1: 0.016, segs: 32, rings: 12, points: [[-0.43, 0.755, 0.14], [-0.36, 0.845, 0.12], [-0.20, 0.960, 0.07], [0.0, 1.005, 0.0], [0.20, 0.960, -0.07], [0.36, 0.845, -0.12], [0.43, 0.755, -0.14]] },
      { type: "TUBE", part: 1, pos: [0, 0, 0], rot: [0, 12, 0], r0: 0.019, r1: 0.015, segs: 32, rings: 12, points: [[-0.31, 0.755, -0.32], [-0.25, 0.852, -0.26], [-0.12, 0.960, -0.13], [0.08, 0.986, 0.06], [0.25, 0.922, 0.18], [0.38, 0.755, 0.30]] },
      { type: "TUBE", part: 1, pos: [0, 0, 0], rot: [0, 12, 0], r0: 0.019, r1: 0.015, segs: 30, rings: 12, points: [[-0.26, 0.750, 0.35], [-0.18, 0.865, 0.28], [-0.06, 0.955, 0.18], [0.10, 0.978, 0.04], [0.23, 0.920, -0.16], [0.33, 0.750, -0.34]] },
      // Roasted sesame speckles on upper surface (part 3)
      { type: "SPHERE", part: 3, pos: [-0.26, 0.86, 0.28], rot: [20, 15, 0], radii: [0.032, 0.018, 0.020], stacks: 10, slices: 14 },
      { type: "SPHERE", part: 3, pos: [0.24, 0.88, 0.24], rot: [-15, 25, 0], radii: [0.032, 0.018, 0.020], stacks: 10, slices: 14 },
      { type: "SPHERE", part: 3, pos: [0.02, 0.76, 0.49], rot: [30, 0, 10], radii: [0.032, 0.018, 0.020], stacks: 10, slices: 14 },
      { type: "SPHERE", part: 3, pos: [-0.36, 0.74, -0.26], rot: [12, 40, 0], radii: [0.032, 0.018, 0.020], stacks: 10, slices: 14 },
      { type: "SPHERE", part: 3, pos: [0.38, 0.76, 0.14], rot: [-20, 10, 0], radii: [0.032, 0.018, 0.020], stacks: 10, slices: 14 },
      { type: "SPHERE", part: 3, pos: [-0.14, 0.88, -0.32], rot: [15, -30, 0], radii: [0.032, 0.018, 0.020], stacks: 10, slices: 14 },
    ],
  },
  glass_bottle: {
    label: "Sculpted two-tone beverage glass bottle with silky spline shoulder, berry base, cap collar & flush label",
    emissive: 0.28,
    matType: 4,
    primitives: [
      { type: "LATHE", part: 1, pos: [0, 0, 0], rot: [0, 0, 0], segs: 56, profile: [[0.29, 0], [0.34, 0.025], [0.362, 0.07], [0.365, 0.54], [0.352, 0.545]] },
      { type: "LATHE", part: 0, pos: [0, 0.54, 0], rot: [0, 0, 0], segs: 56, profile: [[0.355, 0], [0.365, 0.02], [0.364, 0.40], [0.348, 0.52], [0.305, 0.62], [0.235, 0.71], [0.172, 0.79], [0.154, 0.87], [0.154, 0.94], [0.168, 0.96]] },
      { type: "CYL", part: 1, pos: [0, 1.46, 0], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0.17, 0], r0: 0.184, r1: 0.178, segs: 40 },
      { type: "TORUS", part: 2, pos: [0, 1.44, 0], rot: [0, 0, 0], majorR: 0.175, minorR: 0.019, arcDeg: 360, majorSegs: 36, minorSegs: 12 },
      { type: "BBOX", part: 3, pos: [0, 0.63, 0.358], rot: [0, 0, 0], half: [0.140, 0.210, 0.009], bevel: 0.008 },
    ],
  },
};

const PBR_PALETTE_TRIADS: Record<string, SynthFinishInput[]> = {
  obsidian_brass: [
    { id: "obsidian_brass", nameAr: "سبج ونحاس 24K", nameEn: "Obsidian & 24K Brass", bodyColor: [0.08, 0.09, 0.11], accentColor: [0.86, 0.66, 0.28], detailColor: [0.16, 0.28, 0.46], metalness: 0.72, roughness: 0.22, bgTop: [0.12, 0.13, 0.17], bgBottom: [0.02, 0.022, 0.03], swatchHex: "#14171C" },
    { id: "ivory_bronze", nameAr: "عاجي وبرونز", nameEn: "Ivory & Bronze", bodyColor: [0.86, 0.82, 0.75], accentColor: [0.70, 0.48, 0.26], detailColor: [0.24, 0.24, 0.28], metalness: 0.18, roughness: 0.32, bgTop: [0.16, 0.14, 0.12], bgBottom: [0.035, 0.03, 0.024], swatchHex: "#DBD1BF" },
    { id: "slate_titanium", nameAr: "تيتانيوم مصقول", nameEn: "Brushed Titanium", bodyColor: [0.22, 0.24, 0.28], accentColor: [0.82, 0.85, 0.90], detailColor: [0.14, 0.24, 0.40], metalness: 0.84, roughness: 0.20, bgTop: [0.10, 0.13, 0.18], bgBottom: [0.02, 0.025, 0.038], swatchHex: "#383D47" },
  ],
  ivory_gold: [
    { id: "ivory_gold", nameAr: "خزف عاجي وذهب", nameEn: "Ivory Ceramic & Gold", bodyColor: [0.87, 0.83, 0.75], accentColor: [0.86, 0.66, 0.30], detailColor: [0.46, 0.36, 0.26], metalness: 0.12, roughness: 0.34, bgTop: [0.16, 0.14, 0.11], bgBottom: [0.035, 0.03, 0.022], swatchHex: "#DED4BF" },
    { id: "terracotta_copper", nameAr: "تيراكوتا ونحاس", nameEn: "Terracotta Copper", bodyColor: [0.66, 0.32, 0.22], accentColor: [0.80, 0.54, 0.30], detailColor: [0.28, 0.20, 0.16], metalness: 0.10, roughness: 0.40, bgTop: [0.16, 0.11, 0.09], bgBottom: [0.035, 0.022, 0.018], swatchHex: "#A85238" },
    { id: "noir_matte", nameAr: "أسود مطفي وذهب", nameEn: "Matte Noir Gold", bodyColor: [0.09, 0.095, 0.11], accentColor: [0.86, 0.68, 0.32], detailColor: [0.20, 0.24, 0.30], metalness: 0.45, roughness: 0.30, bgTop: [0.12, 0.12, 0.15], bgBottom: [0.02, 0.022, 0.03], swatchHex: "#17181C" },
  ],
  emerald_gold: [
    { id: "emerald_gold", nameAr: "زمرد ملكي وذهب", nameEn: "Royal Emerald & Gold", bodyColor: [0.07, 0.26, 0.20], accentColor: [0.88, 0.70, 0.32], detailColor: [0.82, 0.86, 0.84], metalness: 0.52, roughness: 0.24, bgTop: [0.06, 0.15, 0.12], bgBottom: [0.015, 0.032, 0.026], swatchHex: "#124233" },
    { id: "obsidian_brass", nameAr: "أوبسيديان ونحاس", nameEn: "Obsidian Brass", bodyColor: [0.09, 0.10, 0.12], accentColor: [0.85, 0.65, 0.28], detailColor: [0.16, 0.30, 0.26], metalness: 0.68, roughness: 0.23, bgTop: [0.11, 0.13, 0.15], bgBottom: [0.02, 0.024, 0.03], swatchHex: "#171A1F" },
    { id: "sand_amber", nameAr: "رملي وعنبر", nameEn: "Desert Sand", bodyColor: [0.78, 0.71, 0.60], accentColor: [0.84, 0.62, 0.28], detailColor: [0.18, 0.34, 0.28], metalness: 0.26, roughness: 0.30, bgTop: [0.15, 0.13, 0.11], bgBottom: [0.03, 0.026, 0.02], swatchHex: "#C7B599" },
  ],
  titanium_sapphire: [
    { id: "arctic_titanium", nameAr: "تيتانيوم أزرق", nameEn: "Arctic Titanium", bodyColor: [0.24, 0.28, 0.34], accentColor: [0.84, 0.87, 0.92], detailColor: [0.14, 0.34, 0.64], metalness: 0.86, roughness: 0.19, bgTop: [0.10, 0.14, 0.21], bgBottom: [0.02, 0.028, 0.045], swatchHex: "#3D4757" },
    { id: "cobalt_steel", nameAr: "كوبالت وفولاذ", nameEn: "Cobalt Steel", bodyColor: [0.12, 0.20, 0.36], accentColor: [0.80, 0.84, 0.90], detailColor: [0.22, 0.44, 0.76], metalness: 0.76, roughness: 0.22, bgTop: [0.08, 0.13, 0.22], bgBottom: [0.015, 0.025, 0.045], swatchHex: "#1F335C" },
    { id: "black_steel", nameAr: "فولاذ أسود", nameEn: "Stealth Black", bodyColor: [0.08, 0.09, 0.11], accentColor: [0.46, 0.52, 0.60], detailColor: [0.16, 0.36, 0.68], metalness: 0.82, roughness: 0.24, bgTop: [0.10, 0.12, 0.16], bgBottom: [0.02, 0.022, 0.032], swatchHex: "#14171C" },
  ],
  pastel_bloom: [
    { id: "strawberry_rose", nameAr: "فراولة وردية", nameEn: "Strawberry Rose", bodyColor: [0.84, 0.46, 0.22], accentColor: [0.92, 0.24, 0.48], detailColor: [0.96, 0.88, 0.78], metalness: 0.08, roughness: 0.36, bgTop: [0.28, 0.14, 0.20], bgBottom: [0.10, 0.04, 0.07], swatchHex: "#F46A92" },
    { id: "pistachio_lime", nameAr: "فستق أخضر", nameEn: "Pistachio Lime", bodyColor: [0.82, 0.48, 0.22], accentColor: [0.52, 0.76, 0.22], detailColor: [0.94, 0.92, 0.82], metalness: 0.08, roughness: 0.34, bgTop: [0.18, 0.25, 0.10], bgBottom: [0.06, 0.10, 0.03], swatchHex: "#95C93D" },
    { id: "lavender_berry", nameAr: "توت لافندر", nameEn: "Lavender Berry", bodyColor: [0.76, 0.44, 0.26], accentColor: [0.48, 0.38, 0.78], detailColor: [0.92, 0.88, 0.96], metalness: 0.10, roughness: 0.34, bgTop: [0.18, 0.15, 0.28], bgBottom: [0.06, 0.04, 0.12], swatchHex: "#7E6BC4" },
  ],
  lavender_studio: [
    { id: "lavender_lilac", nameAr: "لافندر ناعم", nameEn: "Studio Lavender", bodyColor: [0.64, 0.56, 0.88], accentColor: [0.22, 0.17, 0.40], detailColor: [0.86, 0.83, 0.96], metalness: 0.62, roughness: 0.24, bgTop: [0.18, 0.15, 0.28], bgBottom: [0.05, 0.04, 0.10], swatchHex: "#A38FE0" },
    { id: "pearl_ivory", nameAr: "لؤلؤي أبيض", nameEn: "Pearl Chalk", bodyColor: [0.88, 0.87, 0.91], accentColor: [0.34, 0.28, 0.56], detailColor: [0.18, 0.16, 0.24], metalness: 0.48, roughness: 0.26, bgTop: [0.18, 0.17, 0.22], bgBottom: [0.05, 0.045, 0.08], swatchHex: "#E0DEE8" },
    { id: "midnight_plum", nameAr: "ليلكي داكن", nameEn: "Midnight Plum", bodyColor: [0.14, 0.11, 0.24], accentColor: [0.76, 0.68, 0.95], detailColor: [0.38, 0.32, 0.62], metalness: 0.72, roughness: 0.22, bgTop: [0.11, 0.09, 0.19], bgBottom: [0.02, 0.015, 0.05], swatchHex: "#241C3D" },
  ],
  ember_sport: [
    { id: "ember_crimson", nameAr: "لهب جريء", nameEn: "Ember Crimson", bodyColor: [0.92, 0.30, 0.12], accentColor: [0.10, 0.10, 0.12], detailColor: [0.94, 0.90, 0.84], metalness: 0.22, roughness: 0.32, bgTop: [0.28, 0.09, 0.05], bgBottom: [0.08, 0.02, 0.01], swatchHex: "#EB4D1F" },
    { id: "carbon_cobalt", nameAr: "كربون وكوبالت", nameEn: "Carbon Cobalt", bodyColor: [0.12, 0.13, 0.16], accentColor: [0.18, 0.44, 0.88], detailColor: [0.92, 0.93, 0.96], metalness: 0.42, roughness: 0.28, bgTop: [0.10, 0.12, 0.18], bgBottom: [0.02, 0.025, 0.05], swatchHex: "#1F2129" },
    { id: "chalk_obsidian", nameAr: "طباشيري وأسود", nameEn: "Chalk Obsidian", bodyColor: [0.89, 0.87, 0.83], accentColor: [0.92, 0.32, 0.14], detailColor: [0.12, 0.12, 0.14], metalness: 0.16, roughness: 0.36, bgTop: [0.18, 0.15, 0.13], bgBottom: [0.04, 0.03, 0.025], swatchHex: "#E3DED4" },
  ],
};

const SAQL_AI_SCHEMA = {
  type: "object",
  properties: {
    store: {
      type: "object",
      properties: {
        brandNameAr: { type: "string" },
        brandNameEn: { type: "string" },
        brandMark: { type: "string" },
        taglineAr: { type: "string" },
        taglineEn: { type: "string" },
        promoBarAr: { type: "string" },
        promoBarEn: { type: "string" },
        heroEyebrowAr: { type: "string" },
        heroEyebrowEn: { type: "string" },
        heroTitleAr: { type: "string" },
        heroTitleEn: { type: "string" },
        heroSubtitleAr: { type: "string" },
        heroSubtitleEn: { type: "string" },
        themeId: {
          type: "string",
          enum: [
            "atelier_noir",
            "gallery_ivory",
            "nordic_tech",
            "oasis_emerald",
            "solar_editorial",
            "luqayma_bloom",
            "sada_lavender",
            "wathb_ember",
            "rajja_coral",
          ],
        },
        currency: { type: "string", enum: ["USD", "EUR", "DZD", "SAR", "AED"] },
        discountPercent: { type: "number" },
      },
      required: [
        "brandNameAr",
        "brandNameEn",
        "taglineAr",
        "taglineEn",
        "heroTitleAr",
        "heroTitleEn",
        "heroSubtitleAr",
        "heroSubtitleEn",
        "themeId",
      ],
    },
    products: {
      type: "array",
      items: {
        type: "object",
        properties: {
          cadFamily: {
            type: "string",
            enum: Object.keys(ENGINEERED_CAD_FAMILIES),
          },
          paletteStyle: {
            type: "string",
            enum: Object.keys(PBR_PALETTE_TRIADS),
          },
          nameAr: { type: "string" },
          nameEn: { type: "string" },
          categoryAr: { type: "string" },
          categoryEn: { type: "string" },
          priceUsd: { type: "number" },
          summaryAr: { type: "string" },
          summaryEn: { type: "string" },
        },
        required: ["cadFamily", "paletteStyle", "nameAr", "nameEn", "categoryAr", "categoryEn", "priceUsd", "summaryAr", "summaryEn"],
      },
    },
  },
  required: ["store", "products"],
};

const SAQL_SYSTEM_PROMPT = `You are a Luxury E-Commerce Creative Director & CAD Curator for Saql Studio (C++17 procedural 3D + GGX PBR renderer).
Given a storefront prompt (Arabic or English), output concise JSON:
1. "store": cohesive editorial brand copy (Arabic + English, bold punchy display headline, matching "themeId" including expressive themes like luqayma_bloom, sada_lavender, wathb_ember, rajja_coral when appropriate, "currency", numeric "discountPercent" 0..25).
2. "products": exact requested number of items. For each item pick:
   - "cadFamily": best fit from ${Object.keys(ENGINEERED_CAD_FAMILIES).join(", ")}
   - "paletteStyle": best fit from ${Object.keys(PBR_PALETTE_TRIADS).join(", ")}
   - bilingual names, categories, summaries, and realistic "priceUsd".
No markdown fences, no commentary. Pure JSON only.`;

export interface RunStructuredFn {
  <T extends Record<string, unknown>>(opts: {
    modelId?: string;
    autoSwitch?: boolean;
    fallbackModels?: string[];
    systemInstruction: string;
    promptText: string;
    schema: Record<string, unknown>;
    compactSchemaHint?: string;
    maxTokens?: number;
    timeoutMs?: number;
  }): Promise<T & { _modelMeta?: { usedModel?: string } }>;
}

export function registerSaqlRoutes(app: Express, runStructuredJsonModel: RunStructuredFn) {
  ensureDirs();

  // Confined static serving for on-demand C++17 generated meshes & PNGs
  app.get("/api/saql/media/meshes/:file", (req: Request, res: Response) => {
    const file = String(req.params.file || "");
    if (!SAFE_MEDIA_RE.test(file) || !file.endsWith(".json")) {
      return res.status(400).json({ error: "Invalid mesh filename" });
    }
    const target = path.resolve(GEN_MESHES, file);
    if (!target.startsWith(GEN_MESHES + path.sep) || !fs.existsSync(target)) {
      return res.status(404).json({ error: "Mesh not found" });
    }
    res.type("application/json").sendFile(target);
  });

  app.get("/api/saql/media/assets/:file", (req: Request, res: Response) => {
    const file = String(req.params.file || "");
    if (!SAFE_MEDIA_RE.test(file) || !file.endsWith(".png")) {
      return res.status(400).json({ error: "Invalid asset filename" });
    }
    const target = path.resolve(GEN_ASSETS, file);
    if (!target.startsWith(GEN_ASSETS + path.sep) || !fs.existsSync(target)) {
      return res.status(404).json({ error: "Asset not found" });
    }
    res.type("image/png").sendFile(target);
  });

  app.get("/api/saql/generated", (_req: Request, res: Response) => {
    res.json({ products: loadRegistry() });
  });

  app.delete("/api/saql/generated/:id", (req: Request, res: Response) => {
    const id = String(req.params.id || "");
    if (!SAFE_ID_RE.test(id)) {
      return res.status(400).json({ error: "Invalid product id" });
    }
    const entries = loadRegistry();
    const next = entries.filter((e) => e.id !== id);
    if (next.length === entries.length) {
      return res.status(404).json({ error: "Generated product not found" });
    }
    saveRegistry(next);
    const filesToClean = [
      path.resolve(GEN_MESHES, `${id}.json`),
      path.resolve(GEN_SPECS, `${id}.cad`),
      path.resolve(GEN_SPECS, `${id}.json`),
    ];
    for (const f of filesToClean) {
      if (f.startsWith(GEN_ROOT + path.sep) && fs.existsSync(f)) {
        try { fs.unlinkSync(f); } catch { /* ignore */ }
      }
    }
    try {
      for (const fname of fs.readdirSync(GEN_ASSETS)) {
        if (fname.startsWith(`${id}__`) && fname.endsWith(".png")) {
          const fp = path.resolve(GEN_ASSETS, fname);
          if (fp.startsWith(GEN_ASSETS + path.sep)) fs.unlinkSync(fp);
        }
      }
    } catch { /* ignore */ }
    res.json({ ok: true, id });
  });

  // Direct native C++17 parametric product synthesis (instant, zero AI call needed)
  app.post("/api/saql/cpp-render", async (req: Request, res: Response) => {
    try {
      const body = req.body as SynthProductInput;
      if (!body || !Array.isArray(body.primitives) || body.primitives.length === 0) {
        return res.status(400).json({ error: "Missing CAD primitives array." });
      }
      const entry = await synthesizeProductWithCpp17(body, "parametric_cpp17");
      return res.json({ ok: true, product: entry });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("[saql/cpp-render] error:", message);
      return res.status(500).json({ error: message });
    }
  });

  // Genuine AI Storefront & C++17 Procedural CAD Architect
  app.post("/api/saql/ai-generate", async (req: Request, res: Response) => {
    try {
      const prompt = String(req.body?.prompt || "").trim().slice(0, 1000);
      const lang = req.body?.lang === "en" ? "en" : "ar";
      const productCount = Math.max(1, Math.min(3, Math.round(Number(req.body?.productCount) || 2)));
      if (!prompt) {
        return res.status(400).json({ error: lang === "ar" ? "يرجى كتابة وصف المتجر أو المنتجات المطلوبة." : "Please describe your store or products." });
      }

      const aiRes = await runStructuredJsonModel<{
        store?: Record<string, unknown>;
        products?: Array<{
          cadFamily?: string;
          paletteStyle?: string;
          nameAr: string;
          nameEn: string;
          categoryAr: string;
          categoryEn: string;
          priceUsd: number;
          summaryAr: string;
          summaryEn: string;
        }>;
      }>({
        modelId: "nvidia/nemotron-3.5-lightning-30b-a3b",
        fallbackModels: [
          "nvidia/nemotron-3.5-super-vl-120b-a12b",
          "thinkingmachines/inkling-2-mini",
          "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning",
        ],
        systemInstruction: SAQL_SYSTEM_PROMPT,
        promptText: `Storefront concept: "${prompt}".\nReturn JSON with "store" and "products" (array of exactly ${productCount} distinct items).`,
        schema: SAQL_AI_SCHEMA,
        compactSchemaHint:
          `{"store":{"brandNameAr","brandNameEn","brandMark","taglineAr","taglineEn","promoBarAr","promoBarEn","heroEyebrowAr","heroEyebrowEn","heroTitleAr","heroTitleEn","heroSubtitleAr","heroSubtitleEn","themeId":"atelier_noir|gallery_ivory|nordic_tech|oasis_emerald|solar_editorial|luqayma_bloom|sada_lavender|wathb_ember|rajja_coral","currency":"USD|EUR|DZD|SAR|AED","discountPercent":0},"products":[{"cadFamily":"${Object.keys(ENGINEERED_CAD_FAMILIES).join("|")}","paletteStyle":"obsidian_brass|ivory_gold|emerald_gold|titanium_sapphire|pastel_bloom|lavender_studio|ember_sport","nameAr","nameEn","categoryAr","categoryEn","priceUsd":290,"summaryAr","summaryEn"}]}`,
        maxTokens: 1200,
        timeoutMs: 18000,
      });

      const rawProducts = Array.isArray(aiRes.products) ? aiRes.products.slice(0, productCount) : [];
      if (rawProducts.length === 0) {
        return res.status(502).json({
          error:
            lang === "ar"
              ? "أرجع الذكاء الاصطناعي استجابة بدون منتجات صالحة. جرّب وصفاً أوضح."
              : "AI response did not include valid products. Try a clearer prompt.",
        });
      }

      const synthesized = await Promise.all(
        rawProducts.map((p) => {
          const famKey = String(p.cadFamily || "").trim();
          const family = ENGINEERED_CAD_FAMILIES[famKey] || ENGINEERED_CAD_FAMILIES.watch_chronograph;
          const palKey = String(p.paletteStyle || "").trim();
          const finishes = PBR_PALETTE_TRIADS[palKey] || PBR_PALETTE_TRIADS.obsidian_brass;
          return synthesizeProductWithCpp17(
            {
              nameAr: p.nameAr,
              nameEn: p.nameEn,
              categoryAr: p.categoryAr,
              categoryEn: p.categoryEn,
              priceUsd: p.priceUsd,
              summaryAr: p.summaryAr,
              summaryEn: p.summaryEn,
              emissiveStrength: family.emissive,
              matType: family.matType,
              primitives: family.primitives,
              finishes,
            },
            "ai_cpp17"
          );
        })
      );

      const validThemes = new Set([
        "atelier_noir",
        "gallery_ivory",
        "nordic_tech",
        "oasis_emerald",
        "solar_editorial",
        "luqayma_bloom",
        "sada_lavender",
        "wathb_ember",
        "rajja_coral",
      ]);
      const validCurrencies = new Set(["USD", "EUR", "DZD", "SAR", "AED"]);
      const safeStore = aiRes.store ? { ...aiRes.store } : null;
      if (safeStore) {
        if (!validThemes.has(String(safeStore.themeId || ""))) safeStore.themeId = "atelier_noir";
        if (!validCurrencies.has(String(safeStore.currency || ""))) safeStore.currency = "USD";
      }

      return res.json({
        ok: true,
        modelUsed: aiRes._modelMeta?.usedModel || "ai",
        store: safeStore,
        products: synthesized,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      const isQuotaOrBilling =
        /403|PERMISSION_DENIED|free tier|billing|429|RESOURCE_EXHAUSTED|API_KEY_INVALID|No AI provider/i.test(message);
      console.error("[saql/ai-generate] error:", message);
      return res.status(isQuotaOrBilling ? 403 : 500).json({
        error: message,
        requiresBillingOrKey: isQuotaOrBilling,
      });
    }
  });
}
