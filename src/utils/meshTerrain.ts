import * as THREE from "three";
import {
  MeshTerrainSpec,
  TerrainBasePreset,
  TerrainBooleanOp,
  TerrainModifier,
  TerrainWeightChannel,
} from "../types";

export interface BuiltTerrainResult {
  group: THREE.Group;
  vertexCount: number;
  triangleCount: number;
  sectionCount: number;
  effectiveResolution: number;
}

export type TerrainViewMode = "material" | "weights" | "wireframe";

const DEFAULT_CHANNELS: TerrainWeightChannel[] = [
  { id: "grass", name: "Grass Top", color: "#3f7d58", roughness: 0.86 },
  { id: "rock", name: "Cliff Rock", color: "#64748b", roughness: 0.78 },
  { id: "sand", name: "Valley Sand", color: "#c2a878", roughness: 0.9 },
  { id: "overhang", name: "Overhang Moss", color: "#2dd4bf", roughness: 0.74 },
];

export function createTerrainPreset(preset: TerrainBasePreset): MeshTerrainSpec {
  const baseChannels = DEFAULT_CHANNELS.map((c) => ({ ...c }));
  if (preset === "floating_island") {
    return {
      id: `terrain-floating-${Date.now()}`,
      name: "MT_FloatingIsland",
      mpd: {
        name: "MPD_Floating_Island",
        basePreset: "floating_island",
        baseResolution: 26,
        sectionGrid: 2,
        compiled: false,
        channels: baseChannels,
      },
      modifiers: [
        {
          id: "mod-noise-fi",
          label: "Rim Crag Noise",
          enabled: true,
          kind: "noise",
          amplitude: 0.3,
          frequency: 1.05,
          octaves: 3,
        },
        {
          id: "mod-cave-fi",
          label: "Under-Cavern Cut",
          enabled: true,
          kind: "boolean_sphere",
          op: "subtract",
          center: [0.3, 0.85, 0.25],
          radius: 0.92,
          smoothness: 0.25,
        },
        {
          id: "mod-union-fi",
          label: "Mini Satellite Isle",
          enabled: true,
          kind: "boolean_sphere",
          op: "union",
          center: [2.15, 1.35, -0.75],
          radius: 0.65,
          smoothness: 0.2,
        },
      ],
    };
  }

  if (preset === "canyon_arch") {
    return {
      id: `terrain-arch-${Date.now()}`,
      name: "MT_CanyonArch",
      mpd: {
        name: "MPD_Canyon_Arch",
        basePreset: "canyon_arch",
        baseResolution: 26,
        sectionGrid: 2,
        compiled: false,
        channels: baseChannels,
      },
      modifiers: [
        {
          id: "mod-noise-ca",
          label: "Strata Rock Noise",
          enabled: true,
          kind: "noise",
          amplitude: 0.28,
          frequency: 1.15,
          octaves: 3,
        },
        {
          id: "mod-spline-ca",
          label: "Winding Riverbed",
          enabled: true,
          kind: "spline_carve",
          depth: 0.42,
          width: 0.9,
          curvature: 0.6,
        },
      ],
    };
  }

  if (preset === "cliff_overhang") {
    return {
      id: `terrain-cliff-${Date.now()}`,
      name: "MT_CliffOverhang",
      mpd: {
        name: "MPD_Cliff_Overhang",
        basePreset: "cliff_overhang",
        baseResolution: 26,
        sectionGrid: 2,
        compiled: false,
        channels: baseChannels,
      },
      modifiers: [
        {
          id: "mod-noise-cl",
          label: "Cliff Erosion Noise",
          enabled: true,
          kind: "noise",
          amplitude: 0.34,
          frequency: 0.92,
          octaves: 3,
        },
        {
          id: "mod-tunnel-cl",
          label: "Side Grotto Tunnel",
          enabled: true,
          kind: "boolean_tunnel",
          op: "subtract",
          center: [-2.4, 0.95, 0.4],
          end: [1.8, 0.85, -0.3],
          radius: 0.82,
          smoothness: 0.22,
        },
      ],
    };
  }

  return {
    id: `terrain-cave-${Date.now()}`,
    name: "MT_CaveMonolith",
    mpd: {
      name: "MPD_Cave_Monolith",
      basePreset: "cave_monolith",
      baseResolution: 26,
      sectionGrid: 2,
      compiled: false,
      channels: baseChannels,
    },
    modifiers: [
      {
        id: "mod-noise-1",
        label: "Mountain Crag Noise",
        enabled: true,
        kind: "noise",
        amplitude: 0.32,
        frequency: 0.92,
        octaves: 3,
      },
      {
        id: "mod-tunnel-1",
        label: "Cave Tunnel Boolean",
        enabled: true,
        kind: "boolean_tunnel",
        op: "subtract",
        center: [-2.85, 0.95, 0.0],
        end: [2.85, 0.8, 0.15],
        radius: 0.95,
        smoothness: 0.22,
      },
      {
        id: "mod-sphere-1",
        label: "Skylight Cavern Cut",
        enabled: true,
        kind: "boolean_sphere",
        op: "subtract",
        center: [0.2, 1.9, -0.1],
        radius: 0.82,
        smoothness: 0.24,
      },
    ],
  };
}

function smin(a: number, b: number, k: number): number {
  const kk = Math.max(0.01, k);
  const h = Math.max(0, Math.min(1, 0.5 + (0.5 * (b - a)) / kk));
  return b * (1 - h) + a * h - kk * h * (1 - h);
}

function applyBoolean(op: TerrainBooleanOp, a: number, b: number, k: number): number {
  if (op === "subtract") {
    return Math.max(-smin(-a, b, k), a);
  }
  if (op === "intersect") {
    return -smin(-a, -b, k);
  }
  return smin(a, b, k);
}

function capsuleSdf(
  px: number,
  py: number,
  pz: number,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  r: number
): number {
  const pax = px - ax;
  const pay = py - ay;
  const paz = pz - az;
  const bax = bx - ax;
  const bay = by - ay;
  const baz = bz - az;
  const denom = Math.max(1e-5, bax * bax + bay * bay + baz * baz);
  const h = Math.max(0, Math.min(1, (pax * bax + pay * bay + paz * baz) / denom));
  const dx = pax - bax * h;
  const dy = pay - bay * h;
  const dz = paz - baz * h;
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - r;
}

function pseudoFbm(x: number, y: number, z: number, octaves: number): number {
  let amp = 0.5;
  let freq = 1;
  let sum = 0;
  const count = Math.max(1, Math.min(5, Math.round(octaves)));
  for (let i = 0; i < count; i++) {
    const wave =
      Math.sin(x * freq) * Math.cos(y * freq * 1.13) * Math.sin(z * freq * 0.91) +
      0.45 * Math.cos(x * freq * 0.72 + z * freq * 1.18);
    sum += wave * amp;
    freq *= 2.02;
    amp *= 0.5;
  }
  return sum;
}

function basePresetSdf(preset: TerrainBasePreset, x: number, y: number, z: number): number {
  switch (preset) {
    case "floating_island": {
      const horiz = Math.sqrt(x * x + z * z);
      const top = y - 1.95;
      const bowl = horiz - Math.max(0.15, (y + 0.15) * 1.05);
      const bottomClip = -0.1 - y;
      return Math.max(top, bowl, bottomClip);
    }
    case "canyon_arch": {
      const dx = x / 2.65;
      const dy = (y - 1.15) / 1.45;
      const dz = z / 1.45;
      const archBody = (Math.sqrt(dx * dx + dy * dy + dz * dz) - 1.0) * 1.45;
      const floor = y - 0.32;
      const baseBox = Math.max(Math.abs(x) - 2.9, Math.abs(z) - 2.1, floor);
      const combined = smin(archBody, baseBox, 0.25);
      const opening = Math.sqrt((x * 0.85) ** 2 + (y - 0.55) ** 2) - 1.05;
      return Math.max(combined, -opening);
    }
    case "cliff_overhang": {
      const wall = z - (-0.85 + Math.max(0, y - 0.45) * 0.95);
      const cap = y - 2.25;
      const floor = y - 0.32;
      const shelf = Math.max(wall, cap);
      const side = Math.abs(x) - 2.6;
      const back = -z - 2.2;
      return Math.max(smin(shelf, floor, 0.28), side, back, -y - 0.25);
    }
    case "cave_monolith":
    default: {
      const rx = Math.abs(x) - 2.25;
      const ry = Math.abs(y - 1.15) - 1.25;
      const rz = Math.abs(z) - 1.85;
      const ox = Math.max(rx, 0);
      const oy = Math.max(ry, 0);
      const oz = Math.max(rz, 0);
      return Math.sqrt(ox * ox + oy * oy + oz * oz) + Math.min(Math.max(rx, ry, rz), 0) - 0.32;
    }
  }
}

export function getEffectiveTerrainResolution(spec: MeshTerrainSpec): number {
  let res = spec.mpd.baseResolution;
  for (const mod of spec.modifiers) {
    if (mod.enabled && mod.kind === "remesh" && typeof mod.targetResolution === "number") {
      res = mod.targetResolution;
    }
  }
  return Math.max(14, Math.min(36, Math.round(res)));
}

export function evaluateTerrainSdf(
  spec: MeshTerrainSpec,
  x: number,
  y: number,
  z: number
): number {
  let d = basePresetSdf(spec.mpd.basePreset, x, y, z);

  for (const mod of spec.modifiers) {
    if (!mod.enabled) continue;
    switch (mod.kind) {
      case "noise": {
        const amp = mod.amplitude ?? 0.3;
        const freq = mod.frequency ?? 0.9;
        const oct = mod.octaves ?? 3;
        d += pseudoFbm(x * freq, y * freq, z * freq, oct) * amp;
        break;
      }
      case "boolean_sphere": {
        const [cx, cy, cz] = mod.center ?? [0, 1, 0];
        const r = mod.radius ?? 0.8;
        const s = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) - r;
        d = applyBoolean(mod.op ?? "subtract", d, s, mod.smoothness ?? 0.22);
        break;
      }
      case "boolean_tunnel": {
        const [ax, ay, az] = mod.center ?? [-2.5, 0.9, 0];
        const [bx, by, bz] = mod.end ?? [2.5, 0.9, 0];
        const s = capsuleSdf(x, y, z, ax, ay, az, bx, by, bz, mod.radius ?? 0.9);
        d = applyBoolean(mod.op ?? "subtract", d, s, mod.smoothness ?? 0.22);
        break;
      }
      case "spline_carve": {
        const curvature = mod.curvature ?? 0.6;
        const width = Math.max(0.2, mod.width ?? 0.9);
        const depth = mod.depth ?? 0.4;
        const spineZ = Math.sin(x * 0.78) * curvature * 1.45;
        const dist = Math.abs(z - spineZ);
        if (dist < width) {
          const falloff = 1 - dist / width;
          d += falloff * depth * Math.max(0.1, 1 - y * 0.22);
        }
        break;
      }
      case "sculpt_brush": {
        const [cx, cy, cz] = mod.center ?? [0, 1.2, 0];
        const r = (mod.radius ?? 0.75) * Math.max(0.4, Math.min(1.6, mod.strength ?? 1));
        const s = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) - r;
        d = applyBoolean(mod.op ?? "subtract", d, s, mod.smoothness ?? 0.26);
        break;
      }
      case "remesh":
        break;
    }
  }

  return d;
}

function estimateGradient(
  spec: MeshTerrainSpec,
  x: number,
  y: number,
  z: number
): [number, number, number] {
  const e = 0.05;
  const gx =
    evaluateTerrainSdf(spec, x + e, y, z) - evaluateTerrainSdf(spec, x - e, y, z);
  const gy =
    evaluateTerrainSdf(spec, x, y + e, z) - evaluateTerrainSdf(spec, x, y - e, z);
  const gz =
    evaluateTerrainSdf(spec, x, y, z + e) - evaluateTerrainSdf(spec, x, y, z - e);
  const len = Math.max(1e-5, Math.sqrt(gx * gx + gy * gy + gz * gz));
  return [gx / len, gy / len, gz / len];
}

const CUBE_CORNERS: ReadonlyArray<[number, number, number]> = [
  [0, 0, 0],
  [1, 0, 0],
  [0, 1, 0],
  [1, 1, 0],
  [0, 0, 1],
  [1, 0, 1],
  [0, 1, 1],
  [1, 1, 1],
];

const CUBE_EDGES: ReadonlyArray<[number, number]> = [
  [0, 1], [2, 3], [4, 5], [6, 7],
  [0, 2], [1, 3], [4, 6], [5, 7],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

/**
 * Generates a watertight volumetric 3D triangle mesh using Naive Surface Nets
 * directly from the non-destructive SDF modifier stack.
 */
export function buildSurfaceNetsGeometry(
  spec: MeshTerrainSpec,
  viewMode: TerrainViewMode = "material"
): { geometry: THREE.BufferGeometry; vertexCount: number; triangleCount: number } {
  const res = getEffectiveTerrainResolution(spec);
  const minX = -3.4;
  const maxX = 3.4;
  const minY = -0.35;
  const maxY = 2.85;
  const minZ = -3.0;
  const maxZ = 3.0;

  const dx = (maxX - minX) / (res - 1);
  const dy = (maxY - minY) / (res - 1);
  const dz = (maxZ - minZ) / (res - 1);

  const grid = new Float32Array(res * res * res);
  const idxOf = (x: number, y: number, z: number) => x + y * res + z * res * res;

  for (let z = 0; z < res; z++) {
    const wz = minZ + z * dz;
    for (let y = 0; y < res; y++) {
      const wy = minY + y * dy;
      for (let x = 0; x < res; x++) {
        const wx = minX + x * dx;
        grid[idxOf(x, y, z)] = evaluateTerrainSdf(spec, wx, wy, wz);
      }
    }
  }

  const cellVertIndex = new Int32Array((res - 1) * (res - 1) * (res - 1));
  cellVertIndex.fill(-1);
  const cIdx = (x: number, y: number, z: number) =>
    x + y * (res - 1) + z * (res - 1) * (res - 1);

  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];

  const grassCol = new THREE.Color(
    spec.mpd.channels.find((c) => c.id === "grass")?.color ?? "#3f7d58"
  );
  const rockCol = new THREE.Color(
    spec.mpd.channels.find((c) => c.id === "rock")?.color ?? "#64748b"
  );
  const sandCol = new THREE.Color(
    spec.mpd.channels.find((c) => c.id === "sand")?.color ?? "#c2a878"
  );
  const overhangCol = new THREE.Color(
    spec.mpd.channels.find((c) => c.id === "overhang")?.color ?? "#2dd4bf"
  );

  // Pure debug palette when viewing Slope Weight Channels
  const weightGrass = new THREE.Color("#22c55e");
  const weightRock = new THREE.Color("#6366f1");
  const weightSand = new THREE.Color("#f59e0b");
  const weightOver = new THREE.Color("#06b6d4");

  const tempCol = new THREE.Color();

  for (let z = 0; z < res - 1; z++) {
    for (let y = 0; y < res - 1; y++) {
      for (let x = 0; x < res - 1; x++) {
        const vals = [
          grid[idxOf(x, y, z)],
          grid[idxOf(x + 1, y, z)],
          grid[idxOf(x, y + 1, z)],
          grid[idxOf(x + 1, y + 1, z)],
          grid[idxOf(x, y, z + 1)],
          grid[idxOf(x + 1, y, z + 1)],
          grid[idxOf(x, y + 1, z + 1)],
          grid[idxOf(x + 1, y + 1, z + 1)],
        ];

        let mask = 0;
        for (let i = 0; i < 8; i++) {
          if (vals[i] < 0) mask |= 1 << i;
        }
        if (mask === 0 || mask === 255) continue;

        let sx = 0;
        let sy = 0;
        let sz = 0;
        let hits = 0;

        for (let e = 0; e < 12; e++) {
          const [a, b] = CUBE_EDGES[e];
          const va = vals[a];
          const vb = vals[b];
          if ((va < 0) === (vb < 0)) continue;
          const t = va / (va - vb);
          const ca = CUBE_CORNERS[a];
          const cb = CUBE_CORNERS[b];
          sx += ca[0] + (cb[0] - ca[0]) * t;
          sy += ca[1] + (cb[1] - ca[1]) * t;
          sz += ca[2] + (cb[2] - ca[2]) * t;
          hits += 1;
        }

        if (hits === 0) continue;
        const wx = minX + (x + sx / hits) * dx;
        const wy = minY + (y + sy / hits) * dy;
        const wz = minZ + (z + sz / hits) * dz;

        const [nx, ny, nz] = estimateGradient(spec, wx, wy, wz);
        const vIndex = positions.length / 3;
        cellVertIndex[cIdx(x, y, z)] = vIndex;
        positions.push(wx, wy, wz);
        normals.push(nx, ny, nz);

        // Triplanar slope/height weight channels
        const wGrass = Math.max(0, Math.min(1, (ny - 0.34) * 2.2));
        const wOverhang = Math.max(0, Math.min(1, (-ny - 0.14) * 2.1));
        const wSand = Math.max(0, Math.min(1, (0.58 - wy) * 1.15)) * (1 - wOverhang);
        const wRock = Math.max(0.06, 1 - wGrass * 0.88 - wOverhang * 0.72 - wSand * 0.65);
        const sum = wGrass + wRock + wSand + wOverhang;

        const cg = viewMode === "weights" ? weightGrass : grassCol;
        const cr = viewMode === "weights" ? weightRock : rockCol;
        const cs = viewMode === "weights" ? weightSand : sandCol;
        const co = viewMode === "weights" ? weightOver : overhangCol;

        tempCol.setRGB(
          (cg.r * wGrass + cr.r * wRock + cs.r * wSand + co.r * wOverhang) / sum,
          (cg.g * wGrass + cr.g * wRock + cs.g * wSand + co.g * wOverhang) / sum,
          (cg.b * wGrass + cr.b * wRock + cs.b * wSand + co.b * wOverhang) / sum
        );
        colors.push(tempCol.r, tempCol.g, tempCol.b);
      }
    }
  }

  const indices: number[] = [];
  const pushQuad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) {
      indices.push(a, c, b, a, d, c);
    } else {
      indices.push(a, b, c, a, c, d);
    }
  };

  for (let z = 1; z < res - 1; z++) {
    for (let y = 1; y < res - 1; y++) {
      for (let x = 1; x < res - 1; x++) {
        const d0 = grid[idxOf(x, y, z)];
        // Edge along +X
        if ((d0 < 0) !== (grid[idxOf(x + 1, y, z)] < 0)) {
          pushQuad(
            cellVertIndex[cIdx(x, y - 1, z - 1)],
            cellVertIndex[cIdx(x, y, z - 1)],
            cellVertIndex[cIdx(x, y, z)],
            cellVertIndex[cIdx(x, y - 1, z)],
            d0 >= 0
          );
        }
        // Edge along +Y
        if ((d0 < 0) !== (grid[idxOf(x, y + 1, z)] < 0)) {
          pushQuad(
            cellVertIndex[cIdx(x - 1, y, z - 1)],
            cellVertIndex[cIdx(x - 1, y, z)],
            cellVertIndex[cIdx(x, y, z)],
            cellVertIndex[cIdx(x, y, z - 1)],
            d0 >= 0
          );
        }
        // Edge along +Z
        if ((d0 < 0) !== (grid[idxOf(x, y, z + 1)] < 0)) {
          pushQuad(
            cellVertIndex[cIdx(x - 1, y - 1, z)],
            cellVertIndex[cIdx(x, y - 1, z)],
            cellVertIndex[cIdx(x, y, z)],
            cellVertIndex[cIdx(x - 1, y, z)],
            d0 >= 0
          );
        }
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();

  return {
    geometry,
    vertexCount: positions.length / 3,
    triangleCount: Math.floor(indices.length / 3),
  };
}

export function buildThreeMeshTerrain(
  spec: MeshTerrainSpec,
  options: {
    viewMode?: TerrainViewMode;
    showSections?: boolean;
    wireframe?: boolean;
  } = {}
): BuiltTerrainResult {
  const mode = options.viewMode ?? (options.wireframe ? "wireframe" : "material");
  const { geometry, vertexCount, triangleCount } = buildSurfaceNetsGeometry(spec, mode);

  const group = new THREE.Group();
  group.name = spec.name;

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: mode === "weights" ? 0.55 : 0.82,
    metalness: mode === "weights" ? 0.05 : 0.08,
    wireframe: mode === "wireframe",
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(geometry, mat);
  mesh.name = `${spec.name}_Volume`;
  group.add(mesh);

  const grid = Math.max(1, Math.min(4, Math.round(spec.mpd.sectionGrid)));
  const sectionCount = grid * grid;

  if (options.showSections) {
    const halfX = 3.2;
    const halfZ = 2.8;
    const stepX = (halfX * 2) / grid;
    const stepZ = (halfZ * 2) / grid;
    const lineColor = spec.mpd.compiled ? 0x10b981 : 0xf59e0b;
    const lineMat = new THREE.LineBasicMaterial({
      color: lineColor,
      transparent: true,
      opacity: 0.65,
    });
    for (let iz = 0; iz < grid; iz++) {
      for (let ix = 0; ix < grid; ix++) {
        const boxGeo = new THREE.BoxGeometry(stepX * 0.98, 3.0, stepZ * 0.98);
        const edgesGeo = new THREE.EdgesGeometry(boxGeo);
        const wire = new THREE.LineSegments(edgesGeo, lineMat);
        wire.position.set(
          -halfX + (ix + 0.5) * stepX,
          1.25,
          -halfZ + (iz + 0.5) * stepZ
        );
        boxGeo.dispose();
        group.add(wire);
      }
    }
  }

  return {
    group,
    vertexCount,
    triangleCount,
    sectionCount,
    effectiveResolution: getEffectiveTerrainResolution(spec),
  };
}

export function exportTerrainAsObj(spec: MeshTerrainSpec): void {
  const { geometry } = buildSurfaceNetsGeometry(spec, "material");
  const pos = geometry.getAttribute("position");
  const norm = geometry.getAttribute("normal");
  const idx = geometry.getIndex();

  const lines: string[] = [
    `# Exported from RustCanvas UE 5.8 Mesh Terrain`,
    `# MPD: ${spec.mpd.name} (${spec.mpd.basePreset})`,
    `o ${spec.name}`,
  ];

  for (let i = 0; i < pos.count; i++) {
    lines.push(
      `v ${pos.getX(i).toFixed(4)} ${pos.getY(i).toFixed(4)} ${pos.getZ(i).toFixed(4)}`
    );
  }
  for (let i = 0; i < norm.count; i++) {
    lines.push(
      `vn ${norm.getX(i).toFixed(4)} ${norm.getY(i).toFixed(4)} ${norm.getZ(i).toFixed(4)}`
    );
  }
  if (idx) {
    for (let i = 0; i < idx.count; i += 3) {
      const a = idx.getX(i) + 1;
      const b = idx.getX(i + 1) + 1;
      const c = idx.getX(i + 2) + 1;
      lines.push(`f ${a}//${a} ${b}//${b} ${c}//${c}`);
    }
  }

  geometry.dispose();
  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${spec.name.replace(/[^a-zA-Z0-9_-]/g, "_")}.obj`;
  a.click();
  URL.revokeObjectURL(url);
}
