export type CityPreset =
  | "downtown_highrise"
  | "european_midrise"
  | "waterfront_mixed"
  | "cyber_neon";

export type LotZone =
  | "highrise"
  | "commercial"
  | "residential"
  | "plaza"
  | "industrial";

export type BuildingStyle =
  | "glass_tower"
  | "stepped_art_deco"
  | "euro_courtyard"
  | "brutalist_stack"
  | "cyber_megablock";

export type RooftopPropKind =
  | "hvac_unit"
  | "penthouse_core"
  | "water_tower"
  | "spire_antenna"
  | "helipad";

export interface ProceduralCityParams {
  seed: number;
  preset: CityPreset;
  blocksX: number;
  blocksZ: number;
  blockSize: number;
  roadWidth: number;
  sidewalkWidth: number;
  lotSetback: number;
  minFloors: number;
  maxFloors: number;
  floorHeight: number;
  plazaRatio: number;
  propDensity: number;
  treeDensity: number;
  roadJitter: number;
}

export interface CityBlock {
  bx: number;
  bz: number;
  cx: number;
  cz: number;
  size: number;
  sidewalkSize: number;
  densityFactor: number;
}

export interface CityLot {
  id: number;
  bx: number;
  bz: number;
  cx: number;
  cz: number;
  width: number;
  depth: number;
  zone: LotZone;
  densityFactor: number;
  isCorner: boolean;
}

export interface BuildingTier {
  baseY: number;
  height: number;
  width: number;
  depth: number;
  hasCornice: boolean;
}

export interface RooftopProp {
  kind: RooftopPropKind;
  x: number;
  y: number;
  z: number;
  radius: number;
  height: number;
}

export interface ProceduralBuilding {
  lotId: number;
  cx: number;
  cz: number;
  zone: LotZone;
  style: BuildingStyle;
  floors: number;
  totalHeight: number;
  tiers: BuildingTier[];
  rooftopProps: RooftopProp[];
  accentHue: number;
  estimatedTris: number;
}

export interface StreetPropPoint {
  kind: "streetlight" | "tree" | "bench";
  x: number;
  z: number;
  rotY: number;
  scale: number;
}

export interface RoadLaneSegment {
  axis: "x" | "z";
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  width: number;
}

export interface PcgStageMetric {
  id: string;
  stageEn: string;
  stageAr: string;
  elementCount: number;
  estimatedMs: number;
}

export interface CityLayoutAsset {
  assetName: string;
  params: ProceduralCityParams;
  worldWidth: number;
  worldDepth: number;
  blocks: CityBlock[];
  lots: CityLot[];
  buildings: ProceduralBuilding[];
  roadSegments: RoadLaneSegment[];
  streetProps: StreetPropPoint[];
  zoneCounts: Record<LotZone, number>;
  totalEstimatedTris: number;
  pipelineMetrics: PcgStageMetric[];
}

export const CITY_PRESET_DEFAULTS: Record<
  CityPreset,
  Partial<ProceduralCityParams> & { en: string; ar: string; descEn: string; descAr: string }
> = {
  downtown_highrise: {
    en: "Downtown High-Rise",
    ar: "وسط المدينة الشاهق",
    descEn: "Dense glass towers, stepped art-deco setbacks & plazas",
    descAr: "أبراج زجاجية كثيفة بتدرجات معمارية وساحات",
    blocksX: 5,
    blocksZ: 5,
    minFloors: 4,
    maxFloors: 22,
    floorHeight: 3.1,
    plazaRatio: 0.14,
    propDensity: 0.8,
    treeDensity: 0.65,
    roadWidth: 8.5,
  },
  european_midrise: {
    en: "European Mid-Rise",
    ar: "أحياء أوروبية متوسطة",
    descEn: "Uniform courtyard blocks, warm stone & tree-lined boulevards",
    descAr: "مربعات متناسقة بواجهات دافئة وشوارع مشجرة",
    blocksX: 5,
    blocksZ: 5,
    minFloors: 3,
    maxFloors: 8,
    floorHeight: 3.2,
    plazaRatio: 0.18,
    propDensity: 0.72,
    treeDensity: 0.9,
    roadWidth: 7.2,
  },
  waterfront_mixed: {
    en: "Waterfront Mixed-Use",
    ar: "واجهة بحرية متعددة",
    descEn: "Mixed towers, retail mid-rises & open promenade plazas",
    descAr: "خليط من الأبراج والمتاجر والساحات المفتوحة",
    blocksX: 6,
    blocksZ: 4,
    minFloors: 3,
    maxFloors: 16,
    floorHeight: 3.0,
    plazaRatio: 0.24,
    propDensity: 0.76,
    treeDensity: 0.82,
    roadWidth: 8.2,
  },
  cyber_neon: {
    en: "Neon Megablock",
    ar: "مدينة نيون مستقبلية",
    descEn: "Stacked megablocks, glowing cyan/magenta spires & narrow alleys",
    descAr: "كتل عملاقة متراكبة مع هوائيات نيون وممرات ضيقة",
    blocksX: 5,
    blocksZ: 5,
    minFloors: 6,
    maxFloors: 26,
    floorHeight: 3.3,
    plazaRatio: 0.08,
    propDensity: 0.92,
    treeDensity: 0.28,
    roadWidth: 9.0,
  },
};

export function createDefaultCityParams(preset: CityPreset = "downtown_highrise"): ProceduralCityParams {
  const def = CITY_PRESET_DEFAULTS[preset];
  return {
    seed: 202604,
    preset,
    blocksX: def.blocksX ?? 5,
    blocksZ: def.blocksZ ?? 5,
    blockSize: 25,
    roadWidth: def.roadWidth ?? 8.5,
    sidewalkWidth: 2.1,
    lotSetback: 0.9,
    minFloors: def.minFloors ?? 4,
    maxFloors: def.maxFloors ?? 22,
    floorHeight: def.floorHeight ?? 3.1,
    plazaRatio: def.plazaRatio ?? 0.14,
    propDensity: def.propDensity ?? 0.8,
    treeDensity: def.treeDensity ?? 0.65,
    roadJitter: 0.0,
  };
}

class DeterministicRng {
  private s: number;
  constructor(seed: number) {
    this.s = (seed >>> 0) || 1337;
  }
  next(): number {
    this.s = (this.s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(this.s ^ (this.s >>> 15), 1 | this.s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(min: number, max: number): number {
    return min + (max - min) * this.next();
  }
}

function classifyZone(preset: CityPreset, density: number, r: number): LotZone {
  if (preset === "downtown_highrise") {
    if (density > 0.6 && r > 0.22) return "highrise";
    if (r > 0.34) return "commercial";
    return "residential";
  }
  if (preset === "european_midrise") {
    if (density > 0.68 && r > 0.44) return "commercial";
    return "residential";
  }
  if (preset === "waterfront_mixed") {
    if (density > 0.62 && r > 0.38) return "highrise";
    if (r > 0.56) return "commercial";
    if (r > 0.18) return "residential";
    return "industrial";
  }
  // cyber_neon
  if (density > 0.48 && r > 0.24) return "highrise";
  if (r > 0.2) return "commercial";
  return "industrial";
}

function pickStyle(preset: CityPreset, zone: LotZone, rng: DeterministicRng): BuildingStyle {
  if (preset === "cyber_neon") return "cyber_megablock";
  if (preset === "european_midrise") return "euro_courtyard";
  if (zone === "industrial") return "brutalist_stack";
  if (zone === "highrise") return rng.next() < 0.55 ? "glass_tower" : "stepped_art_deco";
  return "stepped_art_deco";
}

export function generateProceduralCity(params: ProceduralCityParams): CityLayoutAsset {
  const rng = new DeterministicRng(params.seed * 7919 + 41);

  const pitch = params.blockSize + params.roadWidth;
  const worldWidth = params.blocksX * pitch + params.roadWidth;
  const worldDepth = params.blocksZ * pitch + params.roadWidth;
  const startX = -((params.blocksX * pitch - params.roadWidth) * 0.5);
  const startZ = -((params.blocksZ * pitch - params.roadWidth) * 0.5);

  // Stage 1: Spline Road Grid Segments (for lane markings & animated traffic)
  const roadSegments: RoadLaneSegment[] = [];
  for (let ix = 0; ix <= params.blocksX; ix++) {
    const rx = startX + ix * pitch - params.roadWidth * 0.5;
    roadSegments.push({
      axis: "z",
      x1: rx,
      z1: -worldDepth * 0.5,
      x2: rx,
      z2: worldDepth * 0.5,
      width: params.roadWidth,
    });
  }
  for (let iz = 0; iz <= params.blocksZ; iz++) {
    const rz = startZ + iz * pitch - params.roadWidth * 0.5;
    roadSegments.push({
      axis: "x",
      x1: -worldWidth * 0.5,
      z1: rz,
      x2: worldWidth * 0.5,
      z2: rz,
      width: params.roadWidth,
    });
  }

  // Stage 2 & 3: Block Processor -> Lot Subdivision & Zoning
  const blocks: CityBlock[] = [];
  const lots: CityLot[] = [];
  const buildings: ProceduralBuilding[] = [];
  const streetProps: StreetPropPoint[] = [];
  const zoneCounts: Record<LotZone, number> = {
    highrise: 0,
    commercial: 0,
    residential: 0,
    plaza: 0,
    industrial: 0,
  };
  let nextLotId = 1;

  for (let bx = 0; bx < params.blocksX; bx++) {
    for (let bz = 0; bz < params.blocksZ; bz++) {
      const jitterX = (rng.next() - 0.5) * params.roadJitter * 4.5;
      const jitterZ = (rng.next() - 0.5) * params.roadJitter * 4.5;
      const cx = startX + bx * pitch + params.blockSize * 0.5 + jitterX;
      const cz = startZ + bz * pitch + params.blockSize * 0.5 + jitterZ;

      const nx = cx / Math.max(1, worldWidth * 0.5);
      const nz = cz / Math.max(1, worldDepth * 0.5);
      const distNorm = Math.min(1, Math.hypot(nx, nz));
      const densityFactor = Math.max(0.2, Math.min(1, 1 - distNorm * 0.72));

      const block: CityBlock = {
        bx,
        bz,
        cx,
        cz,
        size: params.blockSize,
        sidewalkSize: params.blockSize,
        densityFactor,
      };
      blocks.push(block);

      // Place streetlights at the 4 corners of each block sidewalk
      const half = params.blockSize * 0.5 - 0.9;
      const corners: Array<[number, number, number]> = [
        [-half, -half, Math.PI * 0.25],
        [half, -half, -Math.PI * 0.25],
        [half, half, -Math.PI * 0.75],
        [-half, half, Math.PI * 0.75],
      ];
      for (const [ox, oz, rot] of corners) {
        streetProps.push({
          kind: "streetlight",
          x: cx + ox,
          z: cz + oz,
          rotY: rot,
          scale: 1,
        });
      }

      // Context-aware sidewalk trees & benches
      const sideEdge = params.blockSize * 0.5 - 1.1;
      for (const side of [
        [0, -sideEdge, 0],
        [0, sideEdge, Math.PI],
        [-sideEdge, 0, Math.PI * 0.5],
        [sideEdge, 0, -Math.PI * 0.5],
      ] as Array<[number, number, number]>) {
        if (rng.next() < params.treeDensity) {
          const along = rng.range(-params.blockSize * 0.28, params.blockSize * 0.28);
          streetProps.push({
            kind: "tree",
            x: cx + (side[0] === 0 ? along : side[0]),
            z: cz + (side[1] === 0 ? along : side[1]),
            rotY: rng.next() * Math.PI * 2,
            scale: rng.range(0.82, 1.25),
          });
        }
        if (rng.next() < params.propDensity * 0.45) {
          streetProps.push({
            kind: "bench",
            x: cx + side[0] * 0.92,
            z: cz + side[1] * 0.92,
            rotY: side[2],
            scale: 1,
          });
        }
      }

      const buildable = Math.max(
        6,
        params.blockSize - params.sidewalkWidth * 2 - params.lotSetback * 2
      );

      // Reserve central or random blocks as landscaped plazas
      if (rng.next() < params.plazaRatio * (0.65 + (1 - densityFactor) * 0.55)) {
        const plazaLot: CityLot = {
          id: nextLotId++,
          bx,
          bz,
          cx,
          cz,
          width: buildable,
          depth: buildable,
          zone: "plaza",
          densityFactor,
          isCorner: true,
        };
        lots.push(plazaLot);
        zoneCounts.plaza += 1;

        // Extra plaza trees for civic park feel
        const parkOffsets: Array<[number, number]> = [
          [-buildable * 0.28, -buildable * 0.28],
          [buildable * 0.28, -buildable * 0.28],
          [-buildable * 0.28, buildable * 0.28],
          [buildable * 0.28, buildable * 0.28],
        ];
        for (const [px, pz] of parkOffsets) {
          streetProps.push({
            kind: "tree",
            x: cx + px,
            z: cz + pz,
            rotY: rng.next() * Math.PI * 2,
            scale: rng.range(1.05, 1.45),
          });
        }
        continue;
      }

      const splitX = rng.next() < 0.72 ? 2 : 1;
      const splitZ = rng.next() < 0.72 ? 2 : 1;
      const alley = 1.6;
      const lotW = (buildable - alley * (splitX - 1)) / splitX;
      const lotD = (buildable - alley * (splitZ - 1)) / splitZ;

      for (let ix = 0; ix < splitX; ix++) {
        for (let iz = 0; iz < splitZ; iz++) {
          const lx = cx - buildable * 0.5 + lotW * 0.5 + ix * (lotW + alley);
          const lz = cz - buildable * 0.5 + lotD * 0.5 + iz * (lotD + alley);
          const zone = classifyZone(params.preset, densityFactor, rng.next());
          const lot: CityLot = {
            id: nextLotId++,
            bx,
            bz,
            cx: lx,
            cz: lz,
            width: lotW,
            depth: lotD,
            zone,
            densityFactor,
            isCorner: splitX > 1 && splitZ > 1,
          };
          lots.push(lot);
          zoneCounts[zone] += 1;

          // Stage 4: Geometry Scripting Building Shape Grammar
          const style = pickStyle(params.preset, zone, rng);
          const span = Math.max(1, params.maxFloors - params.minFloors);
          const zoneScale =
            zone === "highrise"
              ? 1.0
              : zone === "commercial"
              ? 0.62
              : zone === "residential"
              ? 0.44
              : 0.32;
          const floors = Math.max(
            params.minFloors,
            Math.round(params.minFloors + span * densityFactor * zoneScale * rng.range(0.65, 1.12))
          );
          const totalHeight = floors * params.floorHeight;

          const tiers: BuildingTier[] = [];
          const podiumH = Math.min(totalHeight * 0.32, params.floorHeight * 1.45);
          tiers.push({
            baseY: 0,
            height: podiumH,
            width: lotW,
            depth: lotD,
            hasCornice: true,
          });

          const remain = Math.max(params.floorHeight, totalHeight - podiumH);
          if (floors >= 11) {
            const midH = remain * 0.58;
            const topH = remain * 0.42;
            tiers.push({
              baseY: podiumH,
              height: midH,
              width: lotW * 0.85,
              depth: lotD * 0.85,
              hasCornice: true,
            });
            tiers.push({
              baseY: podiumH + midH,
              height: topH,
              width: lotW * 0.66,
              depth: lotD * 0.66,
              hasCornice: true,
            });
          } else {
            tiers.push({
              baseY: podiumH,
              height: remain,
              width: lotW * 0.9,
              depth: lotD * 0.9,
              hasCornice: true,
            });
          }

          const top = tiers[tiers.length - 1];
          const roofY = top.baseY + top.height;
          const rooftopProps: RooftopProp[] = [];

          if (rng.next() < params.propDensity) {
            rooftopProps.push({
              kind: "penthouse_core",
              x: lx,
              y: roofY,
              z: lz,
              radius: Math.min(top.width, top.depth) * 0.23,
              height: rng.range(1.6, 3.2),
            });
          }
          if (zone === "highrise" && floors >= 13 && rng.next() < 0.68) {
            rooftopProps.push({
              kind: rng.next() < 0.58 ? "spire_antenna" : "helipad",
              x: lx + rng.range(-0.9, 0.9),
              y: roofY,
              z: lz + rng.range(-0.9, 0.9),
              radius: Math.min(top.width, top.depth) * 0.2,
              height: rng.range(4.2, 9.8),
            });
          }
          if (rng.next() < params.propDensity) {
            rooftopProps.push({
              kind: "hvac_unit",
              x: lx - top.width * 0.24,
              y: roofY,
              z: lz + top.depth * 0.2,
              radius: 0.78,
              height: 0.95,
            });
          }
          if (zone === "residential" && rng.next() < params.propDensity * 0.45) {
            rooftopProps.push({
              kind: "water_tower",
              x: lx + top.width * 0.2,
              y: roofY,
              z: lz - top.depth * 0.2,
              radius: 0.68,
              height: 2.2,
            });
          }

          const estimatedTris = tiers.length * 36 + rooftopProps.length * 28;
          const accentHue =
            params.preset === "cyber_neon"
              ? rng.next() < 0.55
                ? 192
                : 312
              : params.preset === "european_midrise"
              ? rng.range(24, 46)
              : rng.range(198, 222);

          buildings.push({
            lotId: lot.id,
            cx: lx,
            cz: lz,
            zone,
            style,
            floors,
            totalHeight,
            tiers,
            rooftopProps,
            accentHue,
            estimatedTris,
          });
        }
      }
    }
  }

  let totalEstimatedTris = blocks.length * 24 + roadSegments.length * 12;
  for (const b of buildings) totalEstimatedTris += b.estimatedTris;
  for (const sp of streetProps) {
    totalEstimatedTris += sp.kind === "tree" ? 64 : sp.kind === "streetlight" ? 24 : 18;
  }

  const pipelineMetrics: PcgStageMetric[] = [
    {
      id: "roads",
      stageEn: "1. Spline Road Network",
      stageAr: "1. شبكة الطرق والمنحنيات",
      elementCount: roadSegments.length,
      estimatedMs: Number((0.25 + roadSegments.length * 0.03).toFixed(2)),
    },
    {
      id: "blocks",
      stageEn: "2. Block Processor",
      stageAr: "2. معالج المربعات السكنية",
      elementCount: blocks.length,
      estimatedMs: Number((0.4 + blocks.length * 0.04).toFixed(2)),
    },
    {
      id: "lots",
      stageEn: "3. Lot Subdivision & Zoning",
      stageAr: "3. تقسيم القطع والتصنيف",
      elementCount: lots.length,
      estimatedMs: Number((0.6 + lots.length * 0.025).toFixed(2)),
    },
    {
      id: "buildings",
      stageEn: "4. Geometry Script Buildings",
      stageAr: "4. توليد المباني الهندسي",
      elementCount: buildings.length,
      estimatedMs: Number((0.8 + buildings.length * 0.06).toFixed(2)),
    },
    {
      id: "dressing",
      stageEn: "5. Context Set Dressing",
      stageAr: "5. توزيع عناصر الشوارع",
      elementCount: streetProps.length,
      estimatedMs: Number((0.45 + streetProps.length * 0.012).toFixed(2)),
    },
  ];

  return {
    assetName: `PCG_City_${params.preset}_${params.seed}`,
    params,
    worldWidth,
    worldDepth,
    blocks,
    lots,
    buildings,
    roadSegments,
    streetProps,
    zoneCounts,
    totalEstimatedTris,
    pipelineMetrics,
  };
}

/** Exports the entire procedural city (sidewalks + tiered buildings) as a clean Wavefront .OBJ mesh. */
export function exportCityObj(city: CityLayoutAsset): string {
  const lines: string[] = [
    `# Exported from RustCanvas Procedural City Studio — ${city.assetName}`,
    `# Blocks: ${city.blocks.length} | Lots: ${city.lots.length} | Buildings: ${city.buildings.length}`,
  ];
  let vOffset = 1;

  const pushBox = (cx: number, baseY: number, cz: number, w: number, h: number, d: number, label: string) => {
    const hw = w * 0.5;
    const hd = d * 0.5;
    const y0 = baseY;
    const y1 = baseY + h;
    lines.push(`o ${label}`);
    const verts: Array<[number, number, number]> = [
      [cx - hw, y0, cz - hd],
      [cx + hw, y0, cz - hd],
      [cx + hw, y0, cz + hd],
      [cx - hw, y0, cz + hd],
      [cx - hw, y1, cz - hd],
      [cx + hw, y1, cz - hd],
      [cx + hw, y1, cz + hd],
      [cx - hw, y1, cz + hd],
    ];
    for (const [x, y, z] of verts) {
      lines.push(`v ${x.toFixed(3)} ${y.toFixed(3)} ${z.toFixed(3)}`);
    }
    const faces = [
      [0, 3, 2, 1],
      [4, 5, 6, 7],
      [0, 1, 5, 4],
      [1, 2, 6, 5],
      [2, 3, 7, 6],
      [3, 0, 4, 7],
    ];
    for (const f of faces) {
      lines.push(`f ${f.map((i) => vOffset + i).join(" ")}`);
    }
    vOffset += 8;
  };

  for (const b of city.blocks) {
    pushBox(b.cx, 0, b.cz, b.size, 0.35, b.size, `Block_${b.bx}_${b.bz}`);
  }
  for (const bld of city.buildings) {
    bld.tiers.forEach((tier, idx) => {
      pushBox(
        bld.cx,
        0.35 + tier.baseY,
        bld.cz,
        tier.width,
        tier.height,
        tier.depth,
        `Building_${bld.lotId}_Tier${idx}`
      );
    });
  }
  return lines.join("\n");
}
