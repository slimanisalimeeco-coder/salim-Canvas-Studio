import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Camera,
  CheckCircle2,
  Eye,
  Grid,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Trash2,
  X,
} from "lucide-react";
import { SaqlStorefrontBuilderPanel } from "./SaqlStorefrontBuilderPanel";
import { SaqlAiCppStudioPanel } from "./SaqlAiCppStudioPanel";
import { SAQL_BLENDER_MATERIAL_PRESETS } from "../utils/saqlCadArchetypes";
import type { SaqlProductMeta, StoreConfig } from "../utils/saqlStorefrontBuilder";

interface SaqlFinish {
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

interface SaqlViewSpec {
  id: string;
  labelAr: string;
  labelEn: string;
  width: number;
  height: number;
  eye: [number, number, number];
  target: [number, number, number];
  fovDeg: number;
}

interface SaqlProduct {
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
  finishes: SaqlFinish[];
  renderedViews: Record<string, Record<string, string>>;
  cppSource?: string;
  origin?: "core" | "ai_cpp17" | "parametric_cpp17";
  assets?: SaqlAssetRecord[];
}

interface SaqlAssetRecord {
  productId: string;
  finishId: string;
  viewId: string;
  url: string;
  source: string;
  width: number;
  height: number;
  bytes: number;
  sha256: string;
}

interface SaqlManifest {
  studio: string;
  renderer: string;
  buildCommand: string;
  sourceFiles: string[];
  imageGeneratorsUsed: number;
  views: SaqlViewSpec[];
  products: SaqlProduct[];
  assets: SaqlAssetRecord[];
}

interface SaqlMeshData {
  positions: number[];
  normals: number[];
  parts: number[];
  indices: number[];
  vertexCount: number;
  triangleCount: number;
}

interface CartItem {
  key: string;
  productId: string;
  finishId: string;
  qty: number;
}

interface SaqlStudioModalProps {
  lang?: "ar" | "en";
  onClose: () => void;
  onCaptureFrame?: (dataUrl: string, title: string) => void;
}

type StudioTab = "ai_cpp" | "storefront" | "showcase" | "catalog" | "cart" | "audit";

// Minimal matrix math helpers for WebGL 2 PBR stage (zero external deps)
function mat4Perspective(fovRad: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1 / Math.tan(fovRad / 2);
  const out = new Float32Array(16);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) / (near - far);
  out[11] = -1;
  out[14] = (2 * far * near) / (near - far);
  return out;
}

function mat4LookAt(eye: [number, number, number], target: [number, number, number]): Float32Array {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  let zl = Math.hypot(zx, zy, zz) || 1;
  zx /= zl; zy /= zl; zz /= zl;
  // right = up x z
  let xx = 0 * zz - 1 * zy;
  let xy = 1 * zx - 0 * zz;
  let xz = 0 * zy - 0 * zx;
  let xl = Math.hypot(xx, xy, xz) || 1;
  xx /= xl; xy /= xl; xz /= xl;
  // up = z x x
  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;
  return new Float32Array([
    xx, yx, zx, 0,
    xy, yy, zy, 0,
    xz, yz, zz, 0,
    -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
    -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
    -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
    1,
  ]);
}

function mat4Mul(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3];
    }
  }
  return out;
}

const VERT_SRC = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNorm;
layout(location=2) in float aPart;
uniform mat4 uVP;
uniform float uRotY;
uniform float uExplode;
uniform float uExplodeMode;
out vec3 vWorldPos;
out vec3 vNormal;
flat out int vPart;
void main() {
  int pid = int(aPart + 0.5);
  vec3 expOff = vec3(0.0);
  if (uExplodeMode > 0.5 && uExplodeMode < 1.5) {
    float side = aPos.x >= 0.0 ? 1.0 : -1.0;
    if (pid == 0) expOff = vec3(side * 0.48 * uExplode, 0.05 * uExplode, 0.0);
    else if (pid == 1) expOff = vec3(side * 0.62 * uExplode, 0.20 * uExplode, 0.22 * uExplode);
    else if (pid == 2) expOff = vec3(0.0, 0.10 * uExplode, 0.34 * uExplode);
    else expOff = vec3(0.0, 0.45 * uExplode, 0.0);
  } else if (uExplodeMode >= 1.5) {
    if (pid == 0) expOff = vec3(0.0, -0.34 * uExplode, 0.0);
    else if (pid == 1) expOff = vec3(0.0, 0.10 * uExplode, 0.22 * uExplode);
    else if (pid == 2) expOff = vec3(0.0, 0.46 * uExplode, 0.0);
    else expOff = vec3(0.0, 0.80 * uExplode, 0.0);
  } else {
    if (pid == 0) expOff = vec3(0.0, -0.30 * uExplode, 0.0);
    else if (pid == 1) expOff = vec3(0.24 * uExplode * sign(aPos.x + 0.001), 0.14 * uExplode, 0.36 * uExplode);
    else if (pid == 2) expOff = vec3(0.0, 0.42 * uExplode, -0.18 * uExplode);
    else expOff = vec3(0.0, 0.72 * uExplode, 0.14 * uExplode);
  }
  vec3 shifted = aPos + expOff;
  float c = cos(uRotY);
  float s = sin(uRotY);
  vec3 pos = vec3(shifted.x * c + shifted.z * s, shifted.y, -shifted.x * s + shifted.z * c);
  vec3 nrm = vec3(aNorm.x * c + aNorm.z * s, aNorm.y, -aNorm.x * s + aNorm.z * c);
  vWorldPos = pos;
  vNormal = normalize(nrm);
  vPart = pid;
  gl_Position = uVP * vec4(pos, 1.0);
}`;

const FRAG_SRC = `#version 300 es
precision highp float;
in vec3 vWorldPos;
in vec3 vNormal;
flat in int vPart;
uniform vec3 uEye;
uniform vec3 uBodyColor;
uniform vec3 uAccentColor;
uniform vec3 uDetailColor;
uniform float uMetalness;
uniform float uRoughness;
uniform float uMatType;
uniform vec3 uBgTop;
uniform vec3 uBgBottom;
out vec4 fragColor;

float hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}
vec3 hash33(vec3 p) {
  p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
  return fract(sin(p) * 43758.5453123);
}
float noise3(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float n000 = hash31(i), n100 = hash31(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash31(i + vec3(0.0, 1.0, 0.0)), n110 = hash31(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash31(i + vec3(0.0, 0.0, 1.0)), n101 = hash31(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash31(i + vec3(0.0, 1.0, 1.0)), n111 = hash31(i + vec3(1.0, 1.0, 1.0));
  return mix(mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
             mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y), u.z);
}
float fbm3(vec3 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) { v += a * noise3(p); p *= 2.03; a *= 0.5; }
  return v;
}
float voronoi3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  float md = 8.0;
  for (int z = 0; z <= 1; z++)
    for (int y = 0; y <= 1; y++)
      for (int x = 0; x <= 1; x++) {
        vec3 g = vec3(float(x), float(y), float(z)) - 0.5;
        vec3 o = hash33(i + g);
        vec3 d = g + o - f;
        md = min(md, dot(d, d));
      }
  return sqrt(md);
}

float evalSurfHeight(vec3 wp, int part, int mt) {
  if (mt == 0) {
    float brushed = sin(wp.y * 190.0 + fbm3(wp * 42.0) * 2.5) * 0.35 + fbm3(wp * vec3(28.0, 95.0, 28.0)) * 0.65;
    return brushed * (part == 1 ? 0.011 : 0.008);
  } else if (mt == 1) {
    if (part == 1) return fbm3(wp * 10.0) * 0.004;
    float blister = 1.0 - voronoi3(wp * 12.0);
    float crumb = fbm3(wp * 26.0);
    return (blister * 0.55 + crumb * 0.45) * 0.036;
  } else if (mt == 2) {
    if (part == 1) {
      float w1 = sin((wp.x + wp.z) * 145.0), w2 = sin((wp.x - wp.z) * 145.0);
      return (w1 * w2) * 0.009;
    }
    if (part == 0) return (1.0 - voronoi3(wp * 24.0)) * 0.014;
    float weave = sin(wp.x * 165.0) * 0.35 + sin(wp.z * 165.0) * 0.25;
    return (weave * 0.3 + fbm3(wp * 28.0) * 0.7) * 0.008;
  } else if (mt == 3) {
    if (part == 2) return fbm3(wp * 48.0) * 0.014;
    return (noise3(wp * 140.0) - 0.5) * 0.005;
  } else if (mt == 4) {
    if (part == 3) return fbm3(wp * 55.0) * 0.008;
    if (wp.y > 0.72 && part == 1) return sin(atan(wp.z, wp.x) * 44.0) * 0.010;
    float drop = voronoi3(wp * 14.0);
    return smoothstep(0.24, 0.06, drop) * 0.022;
  }
  if (part == 1) return fbm3(wp * 60.0) * 0.006;
  return (sin(wp.y * 78.0 + fbm3(wp * 8.0) * 1.4) * 0.35 + fbm3(wp * 16.0) * 0.65) * 0.015;
}

vec3 perturbNormalBlender(vec3 n, vec3 wp, int part, int mt) {
  vec3 up = abs(n.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 t = normalize(cross(up, n));
  vec3 b = normalize(cross(n, t));
  float eps = 0.0038;
  float h0 = evalSurfHeight(wp, part, mt);
  float hx = evalSurfHeight(wp + t * eps, part, mt);
  float hy = evalSurfHeight(wp + b * eps, part, mt);
  return normalize(n - ((hx - h0) / eps) * t * 0.065 - ((hy - h0) / eps) * b * 0.065);
}

vec3 evalStudioEnv(vec3 d, float rough) {
  float envY = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 sky = mix(uBgBottom * 2.2 + vec3(0.08), uBgTop * 2.4 + vec3(0.56), smoothstep(0.15, 0.95, envY));
  float stripMain = pow(max(0.0, dot(d, normalize(vec3(0.45, 0.86, 0.55)))), mix(24.0, 4.0, rough));
  float stripLeft = pow(max(0.0, dot(d, normalize(vec3(-0.84, 0.32, 0.44)))), mix(16.0, 3.0, rough));
  float stripRim  = pow(max(0.0, dot(d, normalize(vec3(-0.18, 0.52, -0.84)))), mix(20.0, 4.0, rough));
  return sky * 0.65 + vec3(1.55, 1.48, 1.38) * stripMain + vec3(0.72, 0.85, 1.15) * stripLeft + vec3(1.05, 0.94, 0.82) * stripRim;
}

float ggxD(float ndh, float r) {
  float a = max(0.04, r * r);
  float a2 = a * a;
  float denom = ndh * ndh * (a2 - 1.0) + 1.0;
  return a2 / (3.14159265 * denom * denom);
}

vec3 evalPrincipledLight(vec3 n, vec3 v, vec3 t, vec3 b, vec3 base, float metal, float rough, float clearcoat, float sss, float sheen, float aniso, vec3 lDir, vec3 lCol) {
  float ndl = max(0.0, dot(n, lDir));
  float ndv = max(0.02, dot(n, v));
  vec3 h = normalize(lDir + v);
  float ndh = max(0.0, dot(n, h));
  float vdh = max(0.0, dot(v, h));
  vec3 f0 = mix(vec3(0.04), base, metal);
  vec3 F = f0 + (1.0 - f0) * pow(1.0 - vdh, 5.0);
  float D = ggxD(ndh, rough);
  if (aniso > 0.05) {
    float ax = max(0.04, rough * rough * (1.0 - aniso * 0.55));
    float ay = max(0.04, rough * rough * (1.0 + aniso * 0.65));
    float th = dot(t, h) / ax, bh = dot(b, h) / ay;
    float d2 = th * th + bh * bh + ndh * ndh;
    D = 1.0 / (3.14159265 * ax * ay * d2 * d2);
  }
  float k = (rough + 1.0); k = (k * k) / 8.0;
  float G = (ndv / (ndv * (1.0 - k) + k)) * (ndl / (ndl * (1.0 - k) + k));
  vec3 spec = (D * G * F) / max(0.06, 4.0 * ndv * ndl);
  vec3 diff = (1.0 - F) * (1.0 - metal) * base / 3.14159265;
  vec3 coat = vec3(clearcoat * 0.30 * (0.04 + 0.96 * pow(1.0 - vdh, 5.0)) * ggxD(ndh, 0.065));
  float wrapNdl = max(0.0, (dot(n, lDir) + 0.42) / 1.42);
  vec3 sub = base * vec3(1.18, 0.68, 0.34) * sss * wrapNdl * 0.28;
  vec3 shn = mix(base, vec3(1.0), 0.35) * sheen * pow(1.0 - ndv, 3.0) * (0.3 + 0.7 * ndl) * 0.45;
  return (diff + spec + coat) * lCol * ndl + (sub + shn) * lCol * 0.52;
}

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec3 wp = vWorldPos;
  vec3 nBase = normalize(gl_FrontFacing ? vNormal : -vNormal);
  vec3 v = normalize(uEye - wp);
  int mt = int(clamp(floor(uMatType + 0.5), 0.0, 5.0));

  vec3 base = vPart == 1 ? uAccentColor : vPart == 2 ? uDetailColor : vPart == 3 ? mix(uBodyColor, uDetailColor, 0.55) : uBodyColor;
  float metal = vPart == 1 ? max(0.35, uMetalness) : vPart == 2 ? 0.22 : uMetalness;
  float rough = clamp(uRoughness, 0.07, 0.88);
  float clearcoat = 0.22, sss = 0.0, sheen = 0.0, aniso = 0.0;

  if (mt == 0) {
    aniso = vPart == 0 ? 0.45 : 0.68;
    clearcoat = 0.30;
    float band = fbm3(wp * vec3(32.0, 120.0, 32.0));
    base *= 0.90 + 0.20 * band;
    metal = vPart == 2 ? 0.14 : max(0.68, uMetalness);
    rough = vPart == 1 ? 0.15 : clamp(uRoughness + (band - 0.5) * 0.08, 0.10, 0.42);
  } else if (mt == 1) {
    if (vPart == 0) {
      float nCell = fbm3(wp * 8.5), blister = 1.0 - voronoi3(wp * 13.0);
      float crust = smoothstep(0.28, 0.78, nCell * 0.65 + blister * 0.35);
      base = mix(base * vec3(1.16, 1.08, 0.82), base * vec3(0.76, 0.44, 0.22), crust);
      metal = 0.02; rough = mix(0.46, 0.28, crust); clearcoat = 0.48; sss = 0.62;
    } else if (vPart == 1) {
      base = uAccentColor * (0.94 + 0.12 * fbm3(wp * 14.0));
      metal = 0.03; rough = 0.11; clearcoat = 1.0; sss = 0.50;
    } else if (vPart == 2) {
      base = uDetailColor * (0.95 + 0.08 * fbm3(wp * 20.0));
      metal = 0.0; rough = 0.24; clearcoat = 0.58; sss = 0.48;
    } else {
      base = vec3(0.91, 0.76, 0.44) * (0.86 + 0.26 * noise3(wp * 32.0));
      metal = 0.0; rough = 0.54; clearcoat = 0.08;
    }
  } else if (mt == 2) {
    if (vPart == 1) {
      float cx = floor((wp.x + wp.z) * 44.0), cy = floor((wp.x - wp.z) * 44.0);
      float check = mod(cx + cy, 2.0);
      base = mix(vec3(0.05, 0.055, 0.065), vec3(0.20, 0.22, 0.26), check);
      metal = 0.28; rough = 0.20; clearcoat = 0.85; aniso = 0.38;
    } else if (vPart == 0) {
      float foam = voronoi3(wp * 24.0);
      base *= 0.90 + 0.16 * (1.0 - foam);
      metal = 0.03; rough = 0.36; clearcoat = 0.26; sss = 0.25;
    } else {
      float rib = 0.5 + 0.5 * sin(wp.x * 165.0);
      base *= 0.92 + 0.06 * rib + 0.05 * fbm3(wp * 24.0);
      metal = 0.03; rough = 0.64; sheen = 0.72;
    }
  } else if (mt == 3) {
    float flake = noise3(wp * 135.0);
    if (vPart == 2) {
      base = uDetailColor * (0.88 + 0.18 * fbm3(wp * 42.0));
      metal = 0.05; rough = 0.56; sheen = 0.64;
    } else if (vPart == 1) {
      base = uAccentColor; metal = 0.94; rough = 0.15; clearcoat = 0.38; aniso = 0.52;
    } else {
      base *= 0.92 + 0.16 * flake;
      metal = max(0.54, uMetalness); rough = clamp(uRoughness + (flake - 0.5) * 0.06, 0.14, 0.36); clearcoat = 0.42;
    }
  } else if (mt == 4) {
    if (vPart == 3) {
      base = uDetailColor * (0.94 + 0.10 * fbm3(wp * 48.0));
      metal = 0.04; rough = 0.58; clearcoat = 0.14;
    } else if (wp.y > 0.72 && vPart == 1) {
      base = uAccentColor; metal = 0.90; rough = 0.18; aniso = 0.48;
    } else {
      float drop = smoothstep(0.24, 0.06, voronoi3(wp * 14.0));
      base *= 0.92 + 0.14 * fbm3(wp * 8.0);
      metal = 0.06; rough = mix(0.20, 0.05, drop); clearcoat = 1.0; sss = 0.46;
    }
  } else {
    if (vPart == 1) {
      base = uAccentColor; metal = 0.92; rough = 0.17; aniso = 0.45;
    } else {
      float speckle = smoothstep(0.75, 0.92, noise3(wp * 42.0));
      base = mix(base * (0.92 + 0.16 * fbm3(wp * 14.0)), base * 0.38, speckle * 0.45);
      metal = 0.04; rough = mix(0.32, 0.12, 0.6); clearcoat = 0.88; sss = 0.28;
    }
  }

  vec3 n = perturbNormalBlender(nBase, wp, vPart, mt);
  vec3 upA = abs(n.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 t = normalize(cross(upA, n));
  vec3 b = normalize(cross(n, t));

  vec3 refl = reflect(-v, n);
  float ndv = max(0.02, dot(n, v));
  vec3 Fenv = mix(vec3(0.04), base, metal) + (1.0 - mix(vec3(0.04), base, metal)) * pow(1.0 - ndv, 5.0);
  vec3 envCol = evalStudioEnv(refl, rough);

  vec3 col = base * (0.28 + 0.26 * (n.y * 0.5 + 0.5)) * (1.0 - metal * 0.55);
  col += envCol * Fenv * (0.35 + 0.65 * metal) * (1.0 - rough * 0.45);
  col += envCol * clearcoat * (0.04 + 0.96 * pow(1.0 - ndv, 5.0)) * 0.42;

  col += evalPrincipledLight(n, v, t, b, base, metal, rough, clearcoat, sss, sheen, aniso, normalize(vec3(0.65, 0.85, 0.72)), vec3(3.25, 3.12, 2.86));
  col += evalPrincipledLight(n, v, t, b, base, metal, rough, clearcoat, sss, sheen, aniso, normalize(vec3(-0.82, 0.35, 0.45)), vec3(1.05, 1.22, 1.48));
  col += evalPrincipledLight(n, v, t, b, base, metal, rough, clearcoat, sss, sheen, aniso, normalize(vec3(-0.25, 0.60, -0.95)), vec3(1.85, 1.65, 1.38));

  if (mt == 4 && vPart != 3 && !(wp.y > 0.72 && vPart == 1)) {
    col += base * pow(1.0 - ndv, 2.6) * 0.38;
  }

  vec3 mapped = pow(aces(col), vec3(1.0 / 2.2));
  fragColor = vec4(mapped, 1.0);
}`;

function inferModalMatType(product: SaqlProduct | null, finish: SaqlFinish | null): number {
  if (typeof finish?.matType === "number") return finish.matType;
  if (typeof product?.matType === "number") return product.matType;
  const id = (product?.id || "").toLowerCase();
  if (id.includes("truffle") || id.includes("luqayma") || id.includes("pastry")) return 1;
  if (id.includes("runner") || id.includes("shoe") || id.includes("carbon")) return 2;
  if (id.includes("headphone") || id.includes("earbud") || id.includes("speaker") || id.includes("lamp")) return 3;
  if (id.includes("bottle") || id.includes("flacon") || id.includes("perfume") || id.includes("glass")) return 4;
  if (id.includes("candle") || id.includes("vase") || id.includes("kettle") || id.includes("ceramic")) return 5;
  if (id.includes("chronograph") || id.includes("camera") || id.includes("phone") || id.includes("eyewear") || id.includes("grinder")) return 0;
  return (finish?.metalness ?? 0.3) > 0.55 ? 0 : 5;
}

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(sh) || "Shader compile error");
  }
  return sh;
}

const SaqlWebGL2Viewport: React.FC<{
  mesh: SaqlMeshData | null;
  finish: SaqlFinish;
  matType: number;
  fallbackPngUrl: string;
  cameraPreset: SaqlViewSpec;
  autoRotate: boolean;
  wireframe: boolean;
  explodePct: number;
  explodeMode: number;
  zoomStepSignal: { nonce: number; delta: number } | null;
  canvasRefOut: React.MutableRefObject<HTMLCanvasElement | null>;
}> = ({ mesh, finish, matType, fallbackPngUrl, cameraPreset, autoRotate, wireframe, explodePct, explodeMode, zoomStepSignal, canvasRefOut }) => {
  const localRef = useRef<HTMLCanvasElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const orbitRef = useRef({ yaw: 0.62, pitch: 0.36, dist: 3.45, spin: 0, exp: 0 });
  const explodeRef = useRef(explodePct);
  explodeRef.current = explodePct;
  const explodeModeRef = useRef(explodeMode);
  explodeModeRef.current = explodeMode;
  const matTypeRef = useRef(matType);
  matTypeRef.current = matType;
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });

  useEffect(() => {
    if (!zoomStepSignal) return;
    orbitRef.current.dist = Math.max(1.85, Math.min(6.2, orbitRef.current.dist + zoomStepSignal.delta));
  }, [zoomStepSignal]);

  // Sync camera preset changes cleanly
  useEffect(() => {
    const [ex, ey, ez] = cameraPreset.eye;
    const [tx, ty, tz] = cameraPreset.target;
    const dx = ex - tx;
    const dy = ey - ty;
    const dz = ez - tz;
    const dist = Math.max(1.8, Math.hypot(dx, dy, dz));
    orbitRef.current.dist = dist;
    orbitRef.current.yaw = Math.atan2(dx, dz);
    orbitRef.current.pitch = Math.asin(Math.max(-0.85, Math.min(0.85, dy / dist)));
  }, [cameraPreset]);

  useEffect(() => {
    const canvas = localRef.current;
    canvasRefOut.current = canvas;
    if (!canvas || !mesh) return;

    const gl = canvas.getContext("webgl2", { antialias: true, preserveDrawingBuffer: true, alpha: false });
    if (!gl) {
      setWebglFailed(true);
      return;
    }

    let prog: WebGLProgram;
    try {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      prog = gl.createProgram()!;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(prog) || "Program link error");
      }
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    } catch {
      setWebglFailed(true);
      return;
    }

    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);

    const posBuf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.positions), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

    const normBuf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.normals), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);

    const partBuf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, partBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.parts), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 0, 0);

    const idxBuf = gl.createBuffer()!;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(mesh.indices), gl.STATIC_DRAW);

    const locs = {
      uVP: gl.getUniformLocation(prog, "uVP"),
      uRotY: gl.getUniformLocation(prog, "uRotY"),
      uExplode: gl.getUniformLocation(prog, "uExplode"),
      uExplodeMode: gl.getUniformLocation(prog, "uExplodeMode"),
      uEye: gl.getUniformLocation(prog, "uEye"),
      uBodyColor: gl.getUniformLocation(prog, "uBodyColor"),
      uAccentColor: gl.getUniformLocation(prog, "uAccentColor"),
      uDetailColor: gl.getUniformLocation(prog, "uDetailColor"),
      uMetalness: gl.getUniformLocation(prog, "uMetalness"),
      uRoughness: gl.getUniformLocation(prog, "uRoughness"),
      uMatType: gl.getUniformLocation(prog, "uMatType"),
      uBgTop: gl.getUniformLocation(prog, "uBgTop"),
      uBgBottom: gl.getUniformLocation(prog, "uBgBottom"),
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => {
      setWebglFailed(false);
    };
    canvas.addEventListener("webglcontextlost", onContextLost, false);
    canvas.addEventListener("webglcontextrestored", onContextRestored, false);

    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(prog);
    gl.uniform3fv(locs.uBodyColor, finish.bodyColor);
    gl.uniform3fv(locs.uAccentColor, finish.accentColor);
    gl.uniform3fv(locs.uDetailColor, finish.detailColor);
    gl.uniform1f(locs.uMetalness, finish.metalness);
    gl.uniform1f(locs.uRoughness, finish.roughness);
    gl.uniform3fv(locs.uBgTop, finish.bgTop);
    gl.uniform3fv(locs.uBgBottom, finish.bgBottom);

    let raf = 0;
    let last = performance.now();
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (autoRotate && !dragRef.current.active) {
        orbitRef.current.spin += dt * 0.48;
      }
      const targetExp = (explodeRef.current / 100) * 0.92;
      orbitRef.current.exp += (targetExp - orbitRef.current.exp) * Math.min(1, dt * 8.0);

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const ch = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      gl.viewport(0, 0, cw, ch);
      gl.clearColor(
        Math.pow(finish.bgBottom[0] * finish.bgBottom[0] * 1.1, 1 / 2.2),
        Math.pow(finish.bgBottom[1] * finish.bgBottom[1] * 1.1, 1 / 2.2),
        Math.pow(finish.bgBottom[2] * finish.bgBottom[2] * 1.1, 1 / 2.2),
        1
      );
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      let mMinY = 1e9, mMaxY = -1e9;
      for (let i = 1; i < mesh.positions.length; i += 3) {
        const py = mesh.positions[i];
        if (py < mMinY) mMinY = py;
        if (py > mMaxY) mMaxY = py;
      }
      const meshMidY = mMinY < mMaxY ? (mMinY + mMaxY) * 0.5 : cameraPreset.target[1];
      const { yaw, pitch, dist, spin, exp } = orbitRef.current;
      const target: [number, number, number] = [cameraPreset.target[0], meshMidY, cameraPreset.target[2]];
      const eye: [number, number, number] = [
        target[0] + dist * Math.cos(pitch) * Math.sin(yaw),
        target[1] + dist * Math.sin(pitch),
        target[2] + dist * Math.cos(pitch) * Math.cos(yaw),
      ];
      const proj = mat4Perspective((cameraPreset.fovDeg * Math.PI) / 180, cw / ch, 0.1, 40);
      const view = mat4LookAt(eye, target);
      const vp = mat4Mul(proj, view);

      gl.uniformMatrix4fv(locs.uVP, false, vp);
      gl.uniform1f(locs.uRotY, spin);
      gl.uniform1f(locs.uExplode, exp);
      gl.uniform1f(locs.uExplodeMode, explodeModeRef.current);
      gl.uniform1f(locs.uMatType, matTypeRef.current);
      gl.uniform3fv(locs.uEye, eye);

      gl.bindVertexArray(vao);
      gl.drawElements(wireframe ? gl.LINES : gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_INT, 0);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      gl.deleteBuffer(posBuf);
      gl.deleteBuffer(normBuf);
      gl.deleteBuffer(partBuf);
      gl.deleteBuffer(idxBuf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
    };
  }, [mesh, finish, cameraPreset, autoRotate, wireframe, canvasRefOut]);

  if (webglFailed) {
    return (
      <img
        src={fallbackPngUrl}
        alt="C++ fallback render"
        className="w-full h-full object-contain rounded-xl bg-[#07090D]"
      />
    );
  }

  return (
    <canvas
      ref={localRef}
      onPointerDown={(e) => {
        dragRef.current = { active: true, x: e.clientX, y: e.clientY };
        (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.active) return;
        const dx = e.clientX - dragRef.current.x;
        const dy = e.clientY - dragRef.current.y;
        dragRef.current = { active: true, x: e.clientX, y: e.clientY };
        orbitRef.current.yaw -= dx * 0.008;
        orbitRef.current.pitch = Math.max(-0.65, Math.min(1.05, orbitRef.current.pitch + dy * 0.007));
      }}
      onPointerUp={() => {
        dragRef.current.active = false;
      }}
      onWheel={(e) => {
        e.preventDefault();
        orbitRef.current.dist = Math.max(1.9, Math.min(6.0, orbitRef.current.dist + e.deltaY * 0.002));
      }}
      className="w-full h-full block cursor-grab active:cursor-grabbing rounded-xl"
    />
  );
};

export const SaqlStudioModal: React.FC<SaqlStudioModalProps> = ({
  lang = "ar",
  onClose,
  onCaptureFrame,
}) => {
  const isAr = lang === "ar";
  const tr = useCallback((ar: string, en: string) => (isAr ? ar : en), [isAr]);

  const [manifest, setManifest] = useState<SaqlManifest | null>(null);
  const [generatedProducts, setGeneratedProducts] = useState<SaqlProduct[]>([]);
  const [storePatch, setStorePatch] = useState<{ nonce: number; patch: Partial<StoreConfig> } | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<StudioTab>("storefront");
  const [selectedProdId, setSelectedProdId] = useState<string>("artisan_truffle");
  const [selectedFinishByProd, setSelectedFinishByProd] = useState<Record<string, string>>({});
  const [activeViewId, setActiveViewId] = useState<string>("hero");
  const [autoRotate, setAutoRotate] = useState(true);
  const [wireframe, setWireframe] = useState(false);
  const [explodePct, setExplodePct] = useState(0);
  const [shaderMatOverride, setShaderMatOverride] = useState<number | null>(null);
  const [zoomStepSignal, setZoomStepSignal] = useState<{ nonce: number; delta: number } | null>(null);
  const [meshCache, setMeshCache] = useState<Record<string, SaqlMeshData>>({});
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderNotice, setOrderNotice] = useState<string | null>(null);
  const liveCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Load canonical manifest.json AND any persisted AI/parametric C++17 generated products
  useEffect(() => {
    let mounted = true;
    Promise.all([
      fetch("/saql/manifest.json").then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<SaqlManifest>;
      }),
      fetch("/api/saql/generated")
        .then((r) => (r.ok ? r.json() : { products: [] }))
        .catch(() => ({ products: [] })),
    ])
      .then(([data, genData]) => {
        if (!mounted) return;
        const customProds: SaqlProduct[] = Array.isArray(genData?.products) ? genData.products : [];
        setManifest(data);
        setGeneratedProducts(customProds);
        const initFinishes: Record<string, string> = {};
        [...customProds, ...data.products].forEach((p) => {
          initFinishes[p.id] = p.defaultFinish;
        });
        setSelectedFinishByProd(initFinishes);
      })
      .catch((e) => {
        if (mounted) setLoadErr(e instanceof Error ? e.message : "Failed to load Saql manifest");
      });
    return () => {
      mounted = false;
    };
  }, []);

  const allProducts = useMemo<SaqlProduct[]>(() => {
    if (!manifest) return generatedProducts;
    return [...generatedProducts, ...manifest.products];
  }, [manifest, generatedProducts]);

  const allAssets = useMemo<SaqlAssetRecord[]>(() => {
    const genAssets = generatedProducts.flatMap((p) => p.assets || []);
    return [...genAssets, ...(manifest?.assets || [])];
  }, [manifest, generatedProducts]);

  const handleProductsGenerated = useCallback(
    (newProds: SaqlProductMeta[], storeOverride?: Partial<StoreConfig> | null) => {
      const cast = newProds as SaqlProduct[];
      setGeneratedProducts((prev) => {
        const ids = new Set(cast.map((x) => x.id));
        return [...cast, ...prev.filter((p) => !ids.has(p.id))];
      });
      setSelectedFinishByProd((prev) => {
        const next = { ...prev };
        cast.forEach((p) => {
          next[p.id] = p.defaultFinish;
        });
        return next;
      });
      if (cast[0]) {
        setSelectedProdId(cast[0].id);
        const newIds = cast.map((p) => p.id);
        const baseIds = manifest?.products.map((p) => p.id) || [];
        setStorePatch({
          nonce: Date.now(),
          patch: {
            ...(storeOverride || {}),
            featuredProductId: cast[0].id,
            enabledProductIds: storeOverride ? newIds.concat(baseIds.slice(0, 3)) : Array.from(new Set([...newIds, ...baseIds])),
          },
        });
      }
    },
    [manifest]
  );

  const handleDeleteGenerated = useCallback(
    async (pid: string) => {
      try {
        const res = await fetch(`/api/saql/generated/${encodeURIComponent(pid)}`, { method: "DELETE" });
        if (!res.ok) return;
        setGeneratedProducts((prev) => prev.filter((p) => p.id !== pid));
        setOrderNotice(tr("تم حذف المنتج المصنّع من سجل C++17.", "Removed generated C++17 product."));
        setTimeout(() => setOrderNotice(null), 2600);
      } catch {
        // ignore network hiccup
      }
    },
    [tr]
  );

  const activeProduct = useMemo(
    () => allProducts.find((p) => p.id === selectedProdId) || allProducts[0] || null,
    [allProducts, selectedProdId]
  );

  const activeFinish = useMemo(() => {
    if (!activeProduct) return null;
    const fid = selectedFinishByProd[activeProduct.id] || activeProduct.defaultFinish;
    return activeProduct.finishes.find((f) => f.id === fid) || activeProduct.finishes[0];
  }, [activeProduct, selectedFinishByProd]);

  const activeViewSpec = useMemo(
    () => manifest?.views.find((v) => v.id === activeViewId) || manifest?.views[0] || null,
    [manifest, activeViewId]
  );

  // Fetch exact C++ geometry JSON for WebGL 2 live stage
  useEffect(() => {
    if (!activeProduct || meshCache[activeProduct.id]) return;
    let active = true;
    fetch(activeProduct.meshUrl)
      .then((r) => r.json())
      .then((data: SaqlMeshData) => {
        if (active) setMeshCache((prev) => ({ ...prev, [activeProduct.id]: data }));
      })
      .catch(() => {
        // Fallback PNG stays active if mesh fetch fails
      });
    return () => {
      active = false;
    };
  }, [activeProduct, meshCache]);

  const addToCart = (prodId: string, finishId: string) => {
    const key = `${prodId}__${finishId}`;
    setCart((prev) => {
      const exists = prev.find((c) => c.key === key);
      if (exists) return prev.map((c) => (c.key === key ? { ...c, qty: c.qty + 1 } : c));
      return [...prev, { key, productId: prodId, finishId, qty: 1 }];
    });
    setOrderNotice(tr("تمت الإضافة إلى السلة بصورتها المصيّرة من C++.", "Added to cart with its native C++ rendered thumbnail."));
    setTimeout(() => setOrderNotice(null), 2600);
  };

  const cartCount = useMemo(() => cart.reduce((s, c) => s + c.qty, 0), [cart]);
  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const p = allProducts.find((x) => x.id === item.productId);
      return sum + (p ? p.priceUsd * item.qty : 0);
    }, 0);
  }, [cart, allProducts]);

  return (
    <div dir={isAr ? "rtl" : "ltr"} className="fixed inset-0 z-50 flex flex-col bg-[#08090C] text-[#F4F4F0] overflow-hidden">
      {/* 3-Zone Architectural Top Bar */}
      <header className="h-14 shrink-0 px-5 border-b border-white/[0.08] bg-[#0D0F14]/95 backdrop-blur-md flex items-center justify-between gap-6">
        {/* Zone 1: Clean Brand Logo & Wordmark */}
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <img
            src="/logo-saql.svg"
            alt="Saql Atelier logo"
            className="w-7 h-7 rounded-lg shrink-0 ring-1 ring-[#E5B85C]/30"
          />
          <span className="text-sm font-black tracking-tight">{tr("صَقْل", "Saql Atelier")}</span>
        </div>

        {/* Zone 2: Clean Single-Line Navigation */}
        <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar" aria-label="Studio Navigation">
          {(
            [
              { id: "storefront", icon: Store, label: tr("المتاجر التفاعلية", "3D Stores") },
              { id: "showcase", icon: Box, label: tr("المسرح الحر", "3D Stage") },
              { id: "ai_cpp", icon: Sparkles, label: tr("توليد AI + C++17", "AI + C++17") },
              { id: "catalog", icon: Grid, label: tr(`الكتالوج (${allProducts.length})`, `Catalog (${allProducts.length})`) },
              { id: "audit", icon: ShieldCheck, label: tr("سجل الأصول", "Asset Proof") },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? "bg-[#E5B85C] text-[#0A0B0E] font-bold"
                    : "text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.05]"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Bag, Frame Capture & Close */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("cart")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap transition-colors ${
              activeTab === "cart"
                ? "border-[#E5B85C] bg-[#E5B85C]/15 text-[#E5B85C]"
                : "border-white/[0.10] bg-white/[0.03] hover:bg-white/[0.07] text-zinc-200"
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="tabular-nums">
              {tr("السلة", "Bag")} ({cartCount})
            </span>
          </button>

          {onCaptureFrame && activeProduct && activeFinish && activeTab === "showcase" && (
            <button
              type="button"
              onClick={() => {
                const c = liveCanvasRef.current;
                if (c) onCaptureFrame(c.toDataURL("image/png"), isAr ? activeProduct.nameAr : activeProduct.nameEn);
              }}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.10] hover:bg-white/[0.06] text-xs font-medium whitespace-nowrap text-zinc-200"
            >
              <Camera className="w-3.5 h-3.5 text-[#E5B85C]" />
              <span>{tr("التقاط إطار", "Capture")}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-white/[0.10] hover:bg-rose-950/60 hover:text-rose-300 hover:border-rose-500/40 flex items-center justify-center shrink-0 transition-colors"
            title={tr("إغلاق", "Close")}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {orderNotice && (
        <div className="px-5 py-2 bg-emerald-950/70 border-b border-emerald-800/60 text-emerald-200 text-xs font-medium flex items-center justify-between">
          <span>{orderNotice}</span>
          <button type="button" onClick={() => setOrderNotice(null)}>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Full-Width Body (Reclaims +208px Horizontal Space for Desktop Storefront Rendering) */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <main className="flex-1 min-w-0 overflow-y-auto p-4 lg:p-5">
          {loadErr && (
            <div className="max-w-xl mx-auto p-4 rounded-xl border border-rose-800 bg-rose-950/50 text-rose-200 text-xs">
              {tr("تعذر تحميل سجل صَقْل:", "Could not load Saql manifest:")} {loadErr}
            </div>
          )}

          {!manifest && !loadErr && (
            <div className="flex items-center justify-center h-64 text-xs text-slate-400">
              {tr("جاري تهيئة مشاهد C++...", "Initializing native C++ scenes...")}
            </div>
          )}

          {/* -1. AI + NATIVE C++17 PARAMETRIC STUDIO */}
          {manifest && activeTab === "ai_cpp" && (
            <SaqlAiCppStudioPanel
              lang={isAr ? "ar" : "en"}
              generatedProducts={generatedProducts}
              onProductsGenerated={handleProductsGenerated}
              onDeleteGenerated={(pid) => void handleDeleteGenerated(pid)}
              onOpenIn3D={(pid) => {
                setSelectedProdId(pid);
                setActiveTab("showcase");
              }}
              onApplyToStorefront={(pid) => {
                setSelectedProdId(pid);
                setStorePatch({
                  nonce: Date.now(),
                  patch: {
                    featuredProductId: pid,
                    enabledProductIds: allProducts.map((p) => p.id),
                  },
                });
                setActiveTab("storefront");
              }}
              onOpenGeneratedStorefront={() => setActiveTab("storefront")}
              onNotify={(msg) => {
                setOrderNotice(msg);
                setTimeout(() => setOrderNotice(null), 3500);
              }}
            />
          )}

          {/* 0. INTERACTIVE E-COMMERCE STOREFRONT BUILDER (100% Native C++ Renders) */}
          {manifest && activeTab === "storefront" && (
            <SaqlStorefrontBuilderPanel
              lang={isAr ? "ar" : "en"}
              products={allProducts}
              views={manifest.views}
              externalPatch={storePatch}
              onOpenProductIn3D={(pid) => {
                setSelectedProdId(pid);
                setActiveTab("showcase");
              }}
              onNotify={(msg) => {
                setOrderNotice(msg);
                setTimeout(() => setOrderNotice(null), 3200);
              }}
            />
          )}

          {/* 1. LIVE SHOWCASE (WebGL 2 immediately interactive) */}
          {manifest && activeProduct && activeFinish && activeViewSpec && activeTab === "showcase" && (
            <div className="max-w-6xl mx-auto space-y-5">
              <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-5 items-stretch">
                {/* Live WebGL 2 Stage sharing exact C++ mesh */}
                <div className="rounded-2xl border border-amber-500/25 bg-[#0A0C12] p-3 flex flex-col gap-3">
                  <div className="relative w-full h-[380px] sm:h-[420px] rounded-xl overflow-hidden bg-[#06070B]">
                    <SaqlWebGL2Viewport
                      mesh={meshCache[activeProduct.id] || null}
                      finish={activeFinish}
                      matType={shaderMatOverride !== null ? shaderMatOverride : inferModalMatType(activeProduct, activeFinish)}
                      fallbackPngUrl={activeProduct.renderedViews[activeFinish.id]?.hero || ""}
                      cameraPreset={activeViewSpec}
                      autoRotate={autoRotate}
                      wireframe={wireframe}
                      explodePct={explodePct}
                      explodeMode={
                        activeProduct.id.includes("truffle") || activeProduct.id.includes("luqayma")
                          ? 1
                          : activeProduct.id.includes("runner") || activeProduct.id.includes("shoe") || activeProduct.id.includes("bottle")
                          ? 2
                          : 0
                      }
                      zoomStepSignal={zoomStepSignal}
                      canvasRefOut={liveCanvasRef}
                    />
                    <div className="pointer-events-none absolute top-3 start-3 px-2.5 py-1 rounded-md bg-black/55 backdrop-blur border border-white/10 text-[10px] font-mono text-amber-200">
                      WebGL 2 · {activeProduct.triangleCount} tris · {activeProduct.meshSha256.slice(0, 8)}
                    </div>
                  </div>

                  {/* Camera Presets, Zoom, Orbit & Precision Explode Slider */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {manifest.views.slice(0, 3).map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setActiveViewId(v.id)}
                          className={`px-2.5 py-1 rounded-md border font-medium ${
                            activeViewId === v.id
                              ? "border-amber-400 bg-amber-500/20 text-amber-200"
                              : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
                          }`}
                        >
                          {isAr ? v.labelAr : v.labelEn}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setZoomStepSignal({ nonce: Date.now(), delta: -0.38 })}
                        className="px-2 py-1 rounded-md border border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
                        title={tr("تقريب", "Zoom In")}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setZoomStepSignal({ nonce: Date.now(), delta: 0.38 })}
                        className="px-2 py-1 rounded-md border border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
                        title={tr("تبعيد", "Zoom Out")}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 px-2 py-1 rounded-md border border-slate-700 bg-slate-900/70">
                        <button
                          type="button"
                          onClick={() => setExplodePct((p) => (p > 10 ? 0 : 100))}
                          className={`flex items-center gap-1 font-semibold ${
                            explodePct > 0 ? "text-amber-300" : "text-slate-300"
                          }`}
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>{explodePct > 0 ? tr("تجميع", "Assemble") : tr("تفكيك", "Explode")}</span>
                        </button>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={explodePct}
                          onChange={(e) => setExplodePct(Number(e.target.value))}
                          className="w-20 accent-amber-400 cursor-pointer"
                          aria-label={tr("نسبة التفكيك", "Explode percentage")}
                        />
                        <span className="font-mono text-[10px] text-amber-200 w-7 tabular-nums">{explodePct}%</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAutoRotate((r) => !r)}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-md border ${
                          autoRotate ? "border-emerald-500/50 text-emerald-300 bg-emerald-950/30" : "border-slate-700 text-slate-400"
                        }`}
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>{tr("دوران", "Orbit")}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setWireframe((w) => !w)}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-md border ${
                          wireframe ? "border-cyan-500/50 text-cyan-300 bg-cyan-950/30" : "border-slate-700 text-slate-400"
                        }`}
                      >
                        <Eye className="w-3 h-3" />
                        <span>{tr("شبكة", "Wire")}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Single-Record Product Controls */}
                <div className="rounded-2xl border border-slate-800 bg-[#0A0C12] p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider">
                      {isAr ? activeProduct.categoryAr : activeProduct.categoryEn}
                    </div>
                    <h1 className="text-2xl font-black tracking-tight">
                      {isAr ? activeProduct.nameAr : activeProduct.nameEn}
                    </h1>
                    <div className="text-2xl font-bold text-amber-300 tabular-nums">${activeProduct.priceUsd}</div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {isAr ? activeProduct.summaryAr : activeProduct.summaryEn}
                    </p>

                    {/* Finish Swatches (updates Live Stage, PNG Views & Cart simultaneously) */}
                    <div className="pt-2 space-y-2">
                      <div className="text-xs font-semibold text-slate-300">
                        {tr("الخامة والنسخة اللونية:", "Finish & Material:")}{" "}
                        <span className="text-amber-200">{isAr ? activeFinish.nameAr : activeFinish.nameEn}</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {activeProduct.finishes.map((fin) => {
                          const selected = fin.id === activeFinish.id;
                          return (
                            <button
                              key={fin.id}
                              type="button"
                              onClick={() =>
                                setSelectedFinishByProd((prev) => ({ ...prev, [activeProduct.id]: fin.id }))
                              }
                              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs transition-colors ${
                                selected
                                  ? "border-amber-400 bg-amber-500/15 text-white font-semibold"
                                  : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
                              }`}
                            >
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-white/25 shrink-0"
                                style={{ backgroundColor: fin.swatchHex }}
                              />
                              <span>{isAr ? fin.nameAr : fin.nameEn}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Blender Principled BSDF Live Material Shader Switcher */}
                    <div className="pt-2 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                        <span>{tr("خامة بلندر التفاعلية (Principled BSDF):", "Blender Principled BSDF Shader:")}</span>
                        {shaderMatOverride !== null && (
                          <button
                            type="button"
                            onClick={() => setShaderMatOverride(null)}
                            className="text-[11px] text-amber-300 hover:underline"
                          >
                            {tr("إعادة للأصلية", "Reset Auto")}
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {SAQL_BLENDER_MATERIAL_PRESETS.map((mp) => {
                          const currentResolved =
                            shaderMatOverride !== null ? shaderMatOverride : inferModalMatType(activeProduct, activeFinish);
                          const isCurrent = currentResolved === mp.matType;
                          return (
                            <button
                              key={mp.id}
                              type="button"
                              onClick={() => setShaderMatOverride(mp.matType)}
                              title={isAr ? mp.descAr : mp.descEn}
                              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] transition-colors truncate ${
                                isCurrent
                                  ? "border-emerald-400 bg-emerald-500/15 text-emerald-100 font-bold"
                                  : "border-slate-800 bg-[#06070B] text-slate-300 hover:border-slate-600"
                              }`}
                            >
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-white/25 shrink-0"
                                style={{ backgroundColor: mp.swatchHex }}
                              />
                              <span className="truncate">{isAr ? mp.nameAr : mp.nameEn}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Technical Mesh Metrics */}
                    <div className="grid grid-cols-3 gap-2 pt-2 text-[11px]">
                      <div className="p-2.5 rounded-lg bg-[#06070B] border border-slate-800">
                        <div className="text-slate-500">{tr("الرؤوس", "Vertices")}</div>
                        <div className="font-mono font-bold mt-0.5 tabular-nums">{activeProduct.vertexCount}</div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-[#06070B] border border-slate-800">
                        <div className="text-slate-500">{tr("المثلثات", "Triangles")}</div>
                        <div className="font-mono font-bold mt-0.5 tabular-nums">{activeProduct.triangleCount}</div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-[#06070B] border border-slate-800">
                        <div className="text-slate-500">{tr("الخشونة", "Roughness")}</div>
                        <div className="font-mono font-bold mt-0.5 tabular-nums">{activeFinish.roughness}</div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => addToCart(activeProduct.id, activeFinish.id)}
                      className="w-full py-2.5 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-600 hover:brightness-110 text-slate-950 text-xs font-extrabold flex items-center justify-center gap-2"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>{tr("إضافة للسلة بهذه الخامة", "Add This Finish to Cart")}</span>
                    </button>
                    <div className="flex items-center justify-center gap-1.5 text-[10px] text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{tr("مصدر واحد: saql/product.cpp (نفس الشبكة في C++ و WebGL 2)", "Single source: saql/product.cpp (shared mesh across C++ & WebGL 2)")}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Native C++ Static PNG Previews for Active Finish */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-300">
                  {tr("لقطات مصيّرة مباشرة من محرك C++17 للخامة المختارة:", "Static PNG Renders from Native C++17 Engine:")}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {manifest.views.map((v) => {
                    const url = activeProduct.renderedViews[activeFinish.id]?.[v.id];
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setActiveViewId(v.id)}
                        className={`rounded-xl border overflow-hidden bg-[#0A0C12] text-start transition-colors ${
                          activeViewId === v.id ? "border-amber-400" : "border-slate-800 hover:border-slate-600"
                        }`}
                      >
                        <img src={url} alt={`${activeProduct.nameEn} ${v.labelEn}`} className="w-full aspect-[4/3] object-cover block" />
                        <div className="px-2.5 py-1.5 flex items-center justify-between text-[11px]">
                          <span className="font-semibold">{isAr ? v.labelAr : v.labelEn}</span>
                          <span className="font-mono text-[10px] text-slate-400">{v.width}×{v.height}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Product Switcher Strip (all C++17 products) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-1">
                {allProducts.map((p) => {
                  const pFinId = selectedFinishByProd[p.id] || p.defaultFinish;
                  const thumb = p.renderedViews[pFinId]?.thumb;
                  const active = p.id === activeProduct.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSelectedProdId(p.id);
                        setShaderMatOverride(null);
                      }}
                      className={`p-2 rounded-xl border flex items-center gap-3 text-start transition-colors ${
                        active ? "border-amber-400 bg-amber-950/20" : "border-slate-800 bg-[#0A0C12] hover:border-slate-600"
                      }`}
                    >
                      <img src={thumb} alt={p.nameEn} className="w-16 h-12 rounded-md object-cover shrink-0 border border-white/10" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{isAr ? p.nameAr : p.nameEn}</div>
                        <div className="text-[11px] text-amber-300 tabular-nums">${p.priceUsd}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. CATALOG TAB */}
          {manifest && activeTab === "catalog" && (
            <div className="max-w-6xl mx-auto space-y-5">
              <div>
                <h2 className="text-lg font-bold">{tr("كتالوج صَقْل — 100% تصيير C++ أصلي", "Saql Catalog — 100% Native C++ Renders")}</h2>
                <p className="text-xs text-slate-400">
                  {tr("كل صورة في الكتالوج خارجة مباشرة من saql/product.cpp عبر build.py بدون أي صور جاهزة أو مولّدات.", "Every card image comes straight from saql/product.cpp via build.py with zero stock or generated imagery.")}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {allProducts.map((p) => {
                  const fid = selectedFinishByProd[p.id] || p.defaultFinish;
                  const fin = p.finishes.find((f) => f.id === fid) || p.finishes[0];
                  return (
                    <div key={p.id} className="rounded-xl border border-slate-800 bg-[#0A0C12] overflow-hidden flex flex-col">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedProdId(p.id);
                          setActiveTab("showcase");
                        }}
                        className="block w-full"
                      >
                        <img src={p.renderedViews[fin.id]?.hero} alt={p.nameEn} className="w-full aspect-[4/3] object-cover block" />
                      </button>
                      <div className="p-3.5 flex flex-col gap-2.5 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs font-bold">{isAr ? p.nameAr : p.nameEn}</div>
                            <div className="text-[10px] text-slate-400">{isAr ? p.categoryAr : p.categoryEn}</div>
                          </div>
                          <span className="text-xs font-bold text-amber-300 tabular-nums">${p.priceUsd}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {p.finishes.map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              title={isAr ? f.nameAr : f.nameEn}
                              onClick={() => setSelectedFinishByProd((prev) => ({ ...prev, [p.id]: f.id }))}
                              className={`w-5 h-5 rounded-full border-2 ${f.id === fin.id ? "border-white scale-110" : "border-white/20"}`}
                              style={{ backgroundColor: f.swatchHex }}
                            />
                          ))}
                        </div>
                        <div className="mt-auto flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedProdId(p.id);
                              setActiveTab("showcase");
                            }}
                            className="flex-1 py-1.5 rounded-md border border-slate-700 hover:bg-slate-800 text-[11px] font-semibold"
                          >
                            {tr("معاينة 3D", "View 3D")}
                          </button>
                          <button
                            type="button"
                            onClick={() => addToCart(p.id, fin.id)}
                            className="flex-1 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold"
                          >
                            {tr("أضف للسلة", "Add")}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. CART TAB */}
          {manifest && activeTab === "cart" && (
            <div className="max-w-3xl mx-auto space-y-4">
              <h2 className="text-lg font-bold">{tr("سلة المشتريات", "Shopping Cart")}</h2>
              {cart.length === 0 ? (
                <div className="p-8 rounded-xl border border-slate-800 bg-[#0A0C12] text-center space-y-3">
                  <p className="text-xs text-slate-400">{tr("السلة فارغة حالياً.", "Your cart is currently empty.")}</p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("catalog")}
                    className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold"
                  >
                    {tr("تصفح الكتالوج", "Browse Catalog")}
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.map((item) => {
                    const p = allProducts.find((x) => x.id === item.productId);
                    const f = p?.finishes.find((x) => x.id === item.finishId);
                    if (!p || !f) return null;
                    return (
                      <div key={item.key} className="p-3 rounded-xl border border-slate-800 bg-[#0A0C12] flex items-center gap-4">
                        <img
                          src={p.renderedViews[f.id]?.thumb}
                          alt={p.nameEn}
                          className="w-20 h-16 rounded-lg object-cover border border-white/10 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-bold">{isAr ? p.nameAr : p.nameEn}</div>
                          <div className="text-[11px] text-slate-400">{isAr ? f.nameAr : f.nameEn}</div>
                          <div className="text-xs font-bold text-amber-300 mt-0.5 tabular-nums">${p.priceUsd}</div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setCart((prev) =>
                                prev
                                  .map((c) => (c.key === item.key ? { ...c, qty: c.qty - 1 } : c))
                                  .filter((c) => c.qty > 0)
                              )
                            }
                            className="p-1 rounded bg-slate-800 hover:bg-slate-700"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold tabular-nums">{item.qty}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setCart((prev) => prev.map((c) => (c.key === item.key ? { ...c, qty: c.qty + 1 } : c)))
                            }
                            className="p-1 rounded bg-slate-800 hover:bg-slate-700"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCart((prev) => prev.filter((c) => c.key !== item.key))}
                          className="p-1.5 text-slate-400 hover:text-rose-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                  <div className="p-4 rounded-xl border border-amber-500/30 bg-[#0A0C12] flex items-center justify-between">
                    <span className="text-sm font-bold">{tr("المجموع:", "Subtotal:")}</span>
                    <span className="text-xl font-black text-amber-300 tabular-nums">${cartSubtotal}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4. ASSET REGISTRY & PROOF */}
          {manifest && activeTab === "audit" && (
            <div className="max-w-6xl mx-auto space-y-5">
              <div className="rounded-xl border border-emerald-800/70 bg-emerald-950/20 p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <div className="text-emerald-400 font-bold">{tr("المصيّر المعتمد", "Verified Renderer")}</div>
                  <div className="mt-1 text-slate-200">{manifest.renderer}</div>
                </div>
                <div>
                  <div className="text-emerald-400 font-bold">{tr("أمر البناء الفعلي", "Build Command")}</div>
                  <div className="mt-1 font-mono text-amber-200">{manifest.buildCommand}</div>
                </div>
                <div>
                  <div className="text-emerald-400 font-bold">{tr("أدوات توليد الصور المستخدمة", "Image Generators Used")}</div>
                  <div className="mt-1 text-xl font-black text-emerald-300 tabular-nums">{manifest.imageGeneratorsUsed}</div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#0A0C12] overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-800 text-xs font-bold flex items-center justify-between">
                  <span>{tr(`سجل الأصول الكامل (${allAssets.length} ملف PNG مصيّر من C++)`, `Complete Asset Registry (${allAssets.length} C++-rendered PNGs)`)}</span>
                  <span className="font-mono text-slate-400">{manifest.sourceFiles.join(" · ")} · saql/ai_synth.cpp</span>
                </div>
                <div className="max-h-[420px] overflow-y-auto">
                  <table className="w-full text-[11px] text-start">
                    <thead className="sticky top-0 bg-slate-900 text-slate-400">
                      <tr>
                        <th className="p-2.5 text-start">{tr("المعاينة", "Preview")}</th>
                        <th className="p-2.5 text-start">{tr("المصدر البرمجي", "Source")}</th>
                        <th className="p-2.5 text-start">{tr("الخامة / الزاوية", "Finish / View")}</th>
                        <th className="p-2.5 text-start">{tr("الدقة", "Dims")}</th>
                        <th className="p-2.5 text-start">SHA-256</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {allAssets.map((a) => (
                        <tr key={a.url} className="hover:bg-slate-800/40">
                          <td className="p-2">
                            <img src={a.url} alt={a.productId} className="w-12 h-9 rounded object-cover border border-white/10" />
                          </td>
                          <td className="p-2 font-mono text-amber-200">{a.source}</td>
                          <td className="p-2 text-slate-300">{a.finishId} / {a.viewId}</td>
                          <td className="p-2 font-mono text-slate-400 tabular-nums">{a.width}×{a.height}</td>
                          <td className="p-2 font-mono text-emerald-400">{a.sha256}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
      <footer className="h-7 shrink-0 px-5 border-t border-white/[0.08] bg-[#0B0D12] flex items-center justify-between text-[11px] text-zinc-500">
        <div className="flex items-center gap-2">
          <img src="/logo-saql.svg" alt="" className="w-3.5 h-3.5 rounded-[3px] opacity-85" />
          <span className="font-medium text-zinc-400">Saql Atelier · C++17 & WebGL 2</span>
        </div>
        <div className="font-mono tracking-wide text-zinc-400">
          developed by <span className="text-[#E5B85C] font-semibold">slimani salim</span>
        </div>
      </footer>
    </div>
  );
};
