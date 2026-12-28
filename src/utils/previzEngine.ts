export type PrevizObjectKind =
  | "actor"
  | "wall"
  | "pillar"
  | "table"
  | "archway"
  | "vehicle"
  | "tree"
  | "stairs"
  | "platform";

export type CameraMovePreset =
  | "orbit_360"
  | "dolly_push_in"
  | "crane_reveal"
  | "tracking_follow"
  | "aerial_dive"
  | "over_the_shoulder"
  | "whip_pan";

export type PrevizPassMode = "graybox" | "clay" | "depth" | "id_mask";
export type AspectMatte = "16:9" | "2.39:1" | "9:16";
export type CameraEasing = "smooth" | "linear" | "dramatic";

export interface PrevizEntity {
  id: string;
  label: string;
  kind: PrevizObjectKind;
  color: string;
  startPos: [number, number, number];
  endPos: [number, number, number];
  rotDeg: number;
  scale: [number, number, number];
}

export interface PrevizScenePreset {
  id: string;
  nameEn: string;
  nameAr: string;
  descEn: string;
  descAr: string;
  cameraMove: CameraMovePreset;
  focalMm: number;
  durationSec: number;
  aspect: AspectMatte;
  entities: PrevizEntity[];
}

export const CAMERA_MOVES: Array<{
  id: CameraMovePreset;
  en: string;
  ar: string;
}> = [
  { id: "orbit_360", en: "Orbit 360°", ar: "دوران 360°" },
  { id: "dolly_push_in", en: "Hero Push-In", ar: "دفع سينمائي (Dolly)" },
  { id: "crane_reveal", en: "Crane Reveal", ar: "رافعة كاشفة (Crane)" },
  { id: "tracking_follow", en: "Tracking Follow", ar: "تتبع جانبي" },
  { id: "aerial_dive", en: "Drone Dive", ar: "هبوط درون جوي" },
  { id: "over_the_shoulder", en: "Over-The-Shoulder", ar: "فوق الكتف (OTS)" },
  { id: "whip_pan", en: "Whip Pan", ar: "تحريك سريع (Whip Pan)" },
];

export const PREVIZ_OBJECT_CATALOG: Array<{
  kind: PrevizObjectKind;
  en: string;
  ar: string;
  defaultColor: string;
  defaultScale: [number, number, number];
}> = [
  { kind: "actor", en: "Actor", ar: "شخصية", defaultColor: "#06b6d4", defaultScale: [1, 1, 1] },
  { kind: "vehicle", en: "Vehicle", ar: "سيارة", defaultColor: "#f59e0b", defaultScale: [2.2, 1.3, 4.4] },
  { kind: "wall", en: "Wall", ar: "جدار", defaultColor: "#64748b", defaultScale: [7.5, 4.2, 0.7] },
  { kind: "pillar", en: "Pillar", ar: "عمود", defaultColor: "#94a3b8", defaultScale: [1.1, 5.2, 1.1] },
  { kind: "archway", en: "Arch / Door", ar: "بوابة / قوس", defaultColor: "#a855f7", defaultScale: [4.2, 4.4, 0.9] },
  { kind: "table", en: "Table", ar: "طاولة", defaultColor: "#d97706", defaultScale: [2.6, 0.9, 1.6] },
  { kind: "stairs", en: "Stairs", ar: "سلالم", defaultColor: "#475569", defaultScale: [3.2, 2.2, 4.2] },
  { kind: "platform", en: "Platform", ar: "منصة", defaultColor: "#334155", defaultScale: [6.0, 0.6, 6.0] },
  { kind: "tree", en: "Tree Block", ar: "شجرة", defaultColor: "#10b981", defaultScale: [1.6, 3.8, 1.6] },
];

export const PREVIZ_SCENE_PRESETS: PrevizScenePreset[] = [
  {
    id: "alley_chase",
    nameEn: "Alleyway Chase",
    nameAr: "مطاردة في زقاق",
    descEn: "Two actors sprint past pillars & walls with dynamic tracking cam",
    descAr: "مطارد وملاحق يركضان بين الأعمدة مع كاميرا تتبع ديناميكية",
    cameraMove: "tracking_follow",
    focalMm: 28,
    durationSec: 5.0,
    aspect: "2.39:1",
    entities: [
      { id: "hero", label: "Hero", kind: "actor", color: "#06b6d4", startPos: [0, 0, 5.5], endPos: [0, 0, -5.5], rotDeg: 180, scale: [1, 1, 1] },
      { id: "chaser", label: "Pursuer", kind: "actor", color: "#ef4444", startPos: [0.6, 0, 9.0], endPos: [0.4, 0, -2.0], rotDeg: 180, scale: [1.05, 1.08, 1.05] },
      { id: "wall-l", label: "Left Wall", kind: "wall", color: "#475569", startPos: [-5.5, 0, 0], endPos: [-5.5, 0, 0], rotDeg: 90, scale: [18, 5.5, 0.8] },
      { id: "wall-r", label: "Right Wall", kind: "wall", color: "#475569", startPos: [5.5, 0, 0], endPos: [5.5, 0, 0], rotDeg: 90, scale: [18, 5.5, 0.8] },
      { id: "arch", label: "Exit Gate", kind: "archway", color: "#a855f7", startPos: [0, 0, -7.2], endPos: [0, 0, -7.2], rotDeg: 0, scale: [4.8, 4.6, 1.0] },
      { id: "p1", label: "Pillar A", kind: "pillar", color: "#94a3b8", startPos: [-3.8, 0, 2.5], endPos: [-3.8, 0, 2.5], rotDeg: 0, scale: [1.0, 5.5, 1.0] },
      { id: "p2", label: "Pillar B", kind: "pillar", color: "#94a3b8", startPos: [3.8, 0, -2.0], endPos: [3.8, 0, -2.0], rotDeg: 0, scale: [1.0, 5.5, 1.0] },
    ],
  },
  {
    id: "rooftop_duel",
    nameEn: "Rooftop Duel",
    nameAr: "مواجهة فوق السطح",
    descEn: "Dramatic 360° orbit around two opposing characters on a rooftop pad",
    descAr: "دوران سينمائي 360° حول مبارزين فوق منصة عالية",
    cameraMove: "orbit_360",
    focalMm: 35,
    durationSec: 6.0,
    aspect: "16:9",
    entities: [
      { id: "f1", label: "Protagonist", kind: "actor", color: "#22d3ee", startPos: [-2.8, 0.6, 0], endPos: [-1.4, 0.6, 0.3], rotDeg: 90, scale: [1, 1, 1] },
      { id: "f2", label: "Rival", kind: "actor", color: "#f43f5e", startPos: [2.8, 0.6, 0], endPos: [1.4, 0.6, -0.3], rotDeg: -90, scale: [1.05, 1.05, 1.05] },
      { id: "deck", label: "Rooftop", kind: "platform", color: "#334155", startPos: [0, 0, 0], endPos: [0, 0, 0], rotDeg: 0, scale: [13, 0.6, 13] },
      { id: "p-nw", label: "Beacon A", kind: "pillar", color: "#f59e0b", startPos: [-5.4, 0.6, -5.4], endPos: [-5.4, 0.6, -5.4], rotDeg: 0, scale: [0.9, 4.2, 0.9] },
      { id: "p-ne", label: "Beacon B", kind: "pillar", color: "#f59e0b", startPos: [5.4, 0.6, -5.4], endPos: [5.4, 0.6, -5.4], rotDeg: 0, scale: [0.9, 4.2, 0.9] },
      { id: "stairs", label: "Stairwell", kind: "stairs", color: "#64748b", startPos: [0, 0.6, -5.2], endPos: [0, 0.6, -5.2], rotDeg: 180, scale: [3.2, 2.0, 3.2] },
    ],
  },
  {
    id: "cafe_ots",
    nameEn: "Cafe Dialogue (OTS)",
    nameAr: "حوار مقهى (فوق الكتف)",
    descEn: "Grounded 50mm over-the-shoulder two-shot across a table",
    descAr: "لقطة حوار 50 مم فوق الكتف بين شخصيتين حول طاولة",
    cameraMove: "over_the_shoulder",
    focalMm: 50,
    durationSec: 4.5,
    aspect: "16:9",
    entities: [
      { id: "lead-a", label: "Speaker A", kind: "actor", color: "#0ea5e9", startPos: [-0.8, 0, 2.2], endPos: [-0.8, 0, 2.2], rotDeg: 165, scale: [1, 1, 1] },
      { id: "lead-b", label: "Speaker B", kind: "actor", color: "#10b981", startPos: [0.9, 0, -2.1], endPos: [0.9, 0, -2.1], rotDeg: -15, scale: [1, 1, 1] },
      { id: "tbl", label: "Cafe Table", kind: "table", color: "#d97706", startPos: [0, 0, 0], endPos: [0, 0, 0], rotDeg: 0, scale: [2.6, 0.95, 1.8] },
      { id: "tr1", label: "Tree L", kind: "tree", color: "#22c55e", startPos: [-4.8, 0, -3.5], endPos: [-4.8, 0, -3.5], rotDeg: 0, scale: [1.7, 4.2, 1.7] },
      { id: "tr2", label: "Tree R", kind: "tree", color: "#22c55e", startPos: [5.0, 0, -2.5], endPos: [5.0, 0, -2.5], rotDeg: 0, scale: [1.5, 3.8, 1.5] },
      { id: "bk", label: "Storefront", kind: "wall", color: "#475569", startPos: [0, 0, -6.5], endPos: [0, 0, -6.5], rotDeg: 0, scale: [14, 4.8, 0.8] },
    ],
  },
  {
    id: "car_drift",
    nameEn: "Neon Car Drift",
    nameAr: "انجراف سيارة سينمائي",
    descEn: "High-speed drone dive following a vehicle sweeping through pillars",
    descAr: "لقطة درون تهبط بسرعة خلف سيارة منطلقة بين الأعمدة",
    cameraMove: "aerial_dive",
    focalMm: 24,
    durationSec: 5.5,
    aspect: "2.39:1",
    entities: [
      { id: "car", label: "Drift Car", kind: "vehicle", color: "#f59e0b", startPos: [-3.5, 0, 7.0], endPos: [3.2, 0, -6.5], rotDeg: 155, scale: [2.3, 1.25, 4.6] },
      { id: "gate", label: "Tunnel Arch", kind: "archway", color: "#ec4899", startPos: [2.5, 0, -5.0], endPos: [2.5, 0, -5.0], rotDeg: 22, scale: [6.0, 4.8, 1.1] },
      { id: "pl1", label: "Column L", kind: "pillar", color: "#94a3b8", startPos: [-6.5, 0, 0], endPos: [-6.5, 0, 0], rotDeg: 0, scale: [1.3, 6.0, 1.3] },
      { id: "pl2", label: "Column R", kind: "pillar", color: "#94a3b8", startPos: [6.5, 0, 2.0], endPos: [6.5, 0, 2.0], rotDeg: 0, scale: [1.3, 6.0, 1.3] },
      { id: "spot", label: "Bystander", kind: "actor", color: "#06b6d4", startPos: [5.4, 0, -1.0], endPos: [5.4, 0, -1.0], rotDeg: -100, scale: [1, 1, 1] },
    ],
  },
  {
    id: "vault_reveal",
    nameEn: "Hero Vault Reveal",
    nameAr: "كشف القبو الأسطوري",
    descEn: "Crane reveal rising behind the hero toward a glowing monumental gate",
    descAr: "حركة رافعة ترتفع خلف البطل لتكشف البوابة العملاقة",
    cameraMove: "crane_reveal",
    focalMm: 24,
    durationSec: 6.0,
    aspect: "16:9",
    entities: [
      { id: "hero", label: "Explorer", kind: "actor", color: "#38bdf8", startPos: [0, 0, 3.8], endPos: [0, 0, 0.2], rotDeg: 180, scale: [1, 1, 1] },
      { id: "vault", label: "Vault Gate", kind: "archway", color: "#eab308", startPos: [0, 0, -5.8], endPos: [0, 0, -5.8], rotDeg: 0, scale: [6.4, 6.2, 1.2] },
      { id: "col1", label: "Left Pillar", kind: "pillar", color: "#64748b", startPos: [-5.2, 0, -2.0], endPos: [-5.2, 0, -2.0], rotDeg: 0, scale: [1.4, 6.8, 1.4] },
      { id: "col2", label: "Right Pillar", kind: "pillar", color: "#64748b", startPos: [5.2, 0, -2.0], endPos: [5.2, 0, -2.0], rotDeg: 0, scale: [1.4, 6.8, 1.4] },
      { id: "stage", label: "Dais", kind: "platform", color: "#334155", startPos: [0, 0, -5.5], endPos: [0, 0, -5.5], rotDeg: 0, scale: [8.5, 0.65, 4.5] },
    ],
  },
  {
    id: "vertical_social",
    nameEn: "Vertical Hero Push-In",
    nameAr: "لقطة عمودية للبطل",
    descEn: "Punchy 9:16 dolly push-in built for Reels, Shorts & Seedance vertical",
    descAr: "دفع سينمائي عمودي 9:16 مخصص لمقاطع الريلز والفيديو القصير",
    cameraMove: "dolly_push_in",
    focalMm: 35,
    durationSec: 4.0,
    aspect: "9:16",
    entities: [
      { id: "star", label: "Main Hero", kind: "actor", color: "#06b6d4", startPos: [0, 0.6, 0], endPos: [0, 0.6, 0.6], rotDeg: 0, scale: [1.05, 1.05, 1.05] },
      { id: "plinth", label: "Stage", kind: "platform", color: "#475569", startPos: [0, 0, 0], endPos: [0, 0, 0], rotDeg: 0, scale: [5.8, 0.6, 5.8] },
      { id: "side-a", label: "Tree L", kind: "tree", color: "#10b981", startPos: [-4.2, 0, -3.5], endPos: [-4.2, 0, -3.5], rotDeg: 0, scale: [1.8, 4.5, 1.8] },
      { id: "side-b", label: "Tree R", kind: "tree", color: "#10b981", startPos: [4.2, 0, -3.5], endPos: [4.2, 0, -3.5], rotDeg: 0, scale: [1.8, 4.5, 1.8] },
    ],
  },
];

export function focalMmToFovDeg(focalMm: number): number {
  const clamped = Math.max(12, Math.min(150, focalMm));
  const sensorH = 24;
  return (2 * Math.atan(sensorH / (2 * clamped)) * 180) / Math.PI;
}

export function applyCameraEasing(t: number, easing: CameraEasing): number {
  const x = Math.max(0, Math.min(1, t));
  if (easing === "linear") return x;
  if (easing === "dramatic") return x * x * x * (x * (x * 6 - 15) + 10);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function interpolateEntityPos(e: PrevizEntity, t: number): [number, number, number] {
  return [
    e.startPos[0] + (e.endPos[0] - e.startPos[0]) * t,
    e.startPos[1] + (e.endPos[1] - e.startPos[1]) * t,
    e.startPos[2] + (e.endPos[2] - e.startPos[2]) * t,
  ];
}

export function evaluateCameraMove(
  move: CameraMovePreset,
  tRaw: number,
  easing: CameraEasing,
  subjectPos: [number, number, number]
): { pos: [number, number, number]; target: [number, number, number] } {
  const t = applyCameraEasing(tRaw, easing);
  const [sx, sy, sz] = subjectPos;

  switch (move) {
    case "orbit_360": {
      const ang = t * Math.PI * 2;
      return {
        pos: [sx + Math.sin(ang) * 11.5, sy + 3.9, sz + Math.cos(ang) * 11.5],
        target: [sx, sy + 1.35, sz],
      };
    }
    case "dolly_push_in":
      return {
        pos: [sx + 1.1 * (1 - t), sy + 2.3 - t * 0.6, sz + (13.8 - t * 8.4)],
        target: [sx, sy + 1.4, sz],
      };
    case "crane_reveal":
      return {
        pos: [sx + 1.8 * t, 1.5 + t * 9.2, sz + 7.2 + t * 6.8],
        target: [sx, sy + 1.2 + t * 0.9, sz],
      };
    case "tracking_follow":
      return {
        pos: [sx - 5.2, sy + 2.7, sz + 6.8],
        target: [sx, sy + 1.35, sz],
      };
    case "aerial_dive":
      return {
        pos: [sx + (1 - t) * 4.5, 14.5 - t * 11.6, sz + (15.5 - t * 10.0)],
        target: [sx, sy + 1.25, sz],
      };
    case "over_the_shoulder":
      return {
        pos: [sx - 1.5 + t * 0.5, sy + 2.1, sz + 4.0 - t * 0.8],
        target: [sx + 1.6, sy + 1.45, sz - 4.2],
      };
    case "whip_pan": {
      const x = -11 + t * 22;
      return {
        pos: [x * 0.55, sy + 2.4, sz + 9.4],
        target: [x * 0.35, sy + 1.4, sz - 1.8],
      };
    }
  }
}

export function buildAiVideoPrompt(opts: {
  move: CameraMovePreset;
  focalMm: number;
  durationSec: number;
  aspect: AspectMatte;
  entities: PrevizEntity[];
  passMode: PrevizPassMode;
}): string {
  const moveText: Record<CameraMovePreset, string> = {
    orbit_360: "smooth 360-degree orbital tracking shot",
    dolly_push_in: "cinematic slow dolly push-in",
    crane_reveal: "dramatic low-to-high crane reveal",
    tracking_follow: "fast side-tracking follow shot",
    aerial_dive: "high-altitude drone dive into close action",
    over_the_shoulder: "grounded over-the-shoulder dialogue framing",
    whip_pan: "energetic lateral whip-pan shot",
  };
  const actors = opts.entities
    .filter((e) => e.kind === "actor" || e.kind === "vehicle")
    .map((e) => `${e.label} (${e.color})`)
    .join(", ");
  return `Use the attached 3D ${opts.passMode} previz animation (${opts.durationSec.toFixed(1)}s, ${opts.focalMm}mm lens, ${opts.aspect}) strictly for camera choreography and motion timing: ${moveText[opts.move]}. Keep orientation and blocking for ${actors || "the hero subject"}. Transform simple color-coded graybox shapes into photorealistic film-grade characters, detailed textures, natural skin/fabric motion, and volumetric cinematic lighting.`;
}
