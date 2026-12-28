import type {
  OpusAccentShift,
  OpusBackdropStyle,
  OpusCustomIconSpec,
  OpusDepthLayer,
  OpusExplainerScene,
  OpusIconShape,
  OpusSceneLayout,
} from "./opusExplainerTypes";

const ARCHETYPE_LIBRARY: Array<{
  keywords: string[];
  nameAr: string;
  nameEn: string;
  shapes: OpusIconShape[];
}> = [
  {
    keywords: ["قمر صناعي", "مدار", "satellite", "orbit", "فضاء", "space", "كوكب", "planet", "مجرة", "astronomy"],
    nameAr: "مدار وقمر صناعي",
    nameEn: "Orbital Satellite Emblem",
    shapes: [
      { kind: "circle", cx: 0, cy: 0, r: 0.78, strokeRole: "secondary", fillRole: "none", dashed: true, strokeWidthScale: 0.85 },
      { kind: "circle", cx: 0, cy: 0, r: 0.34, strokeRole: "primary", fillRole: "soft" },
      { kind: "line", x1: -0.78, y1: 0.38, x2: 0.78, y2: -0.38, strokeRole: "primary" },
      { kind: "circle", cx: 0.56, cy: -0.54, r: 0.14, strokeRole: "primary", fillRole: "primary" },
      { kind: "circle", cx: -0.64, cy: 0.44, r: 0.1, strokeRole: "secondary", fillRole: "secondary" },
    ],
  },
  {
    keywords: ["ثقب أسود", "جاذبية", "black hole", "gravity", "نسبية", "relativity", "زمكان", "spacetime"],
    nameAr: "أفق الحدث والجاذبية",
    nameEn: "Gravity Event Horizon",
    shapes: [
      { kind: "circle", cx: 0, cy: 0, r: 0.84, strokeRole: "secondary", fillRole: "none", dashed: true },
      { kind: "circle", cx: 0, cy: 0, r: 0.56, strokeRole: "primary", fillRole: "soft" },
      { kind: "circle", cx: 0, cy: 0, r: 0.25, strokeRole: "primary", fillRole: "primary" },
      { kind: "line", x1: -0.88, y1: -0.18, x2: 0.88, y2: 0.18, strokeRole: "secondary" },
      { kind: "arc", cx: 0, cy: 0, r: 0.72, startAngle: 0.2, endAngle: 2.3, strokeRole: "primary" },
    ],
  },
  {
    keywords: ["بلوكشين", "سلسلة كتل", "تشفير", "blockchain", "ledger", "crypto", "توزيع", "عقد"],
    nameAr: "شبكة كتل موثقة",
    nameEn: "Blockchain Ledger Cubes",
    shapes: [
      { kind: "rect", x: -0.78, y: -0.32, w: 0.46, h: 0.46, rx: 0.08, strokeRole: "primary", fillRole: "soft" },
      { kind: "rect", x: 0.32, y: -0.32, w: 0.46, h: 0.46, rx: 0.08, strokeRole: "primary", fillRole: "soft" },
      { kind: "rect", x: -0.23, y: 0.24, w: 0.46, h: 0.46, rx: 0.08, strokeRole: "secondary", fillRole: "primary" },
      { kind: "line", x1: -0.32, y1: -0.09, x2: 0.32, y2: -0.09, strokeRole: "secondary" },
      { kind: "line", x1: -0.45, y1: 0.14, x2: -0.23, y2: 0.42, strokeRole: "secondary" },
      { kind: "line", x1: 0.45, y1: 0.14, x2: 0.23, y2: 0.42, strokeRole: "secondary" },
    ],
  },
  {
    keywords: ["توربين", "رياح", "طاقة متجددة", "wind", "turbine", "renewable", "clean energy", "توليد"],
    nameAr: "توربين الطاقة النظيفة",
    nameEn: "Clean Wind Turbine",
    shapes: [
      { kind: "circle", cx: 0, cy: -0.24, r: 0.62, strokeRole: "secondary", fillRole: "none", dashed: true, strokeWidthScale: 0.75 },
      { kind: "line", x1: 0, y1: -0.24, x2: 0, y2: 0.86, strokeRole: "primary" },
      { kind: "line", x1: -0.36, y1: 0.86, x2: 0.36, y2: 0.86, strokeRole: "secondary" },
      { kind: "line", x1: 0, y1: -0.24, x2: 0, y2: -0.82, strokeRole: "primary" },
      { kind: "line", x1: 0, y1: -0.24, x2: -0.52, y2: 0.12, strokeRole: "primary" },
      { kind: "line", x1: 0, y1: -0.24, x2: 0.52, y2: 0.12, strokeRole: "primary" },
      { kind: "circle", cx: 0, cy: -0.24, r: 0.14, strokeRole: "primary", fillRole: "soft" },
    ],
  },
  {
    keywords: ["روبوت", "آلي", "ذراع", "أتمتة", "robot", "automation", "drone", "مسيّرة", "طائرات مسيرة"],
    nameAr: "وحدة روبوت ذكية",
    nameEn: "Smart Robotics Unit",
    shapes: [
      { kind: "line", x1: 0, y1: -0.84, x2: 0, y2: -0.52, strokeRole: "secondary" },
      { kind: "circle", cx: 0, cy: -0.86, r: 0.1, strokeRole: "primary", fillRole: "primary" },
      { kind: "rect", x: -0.64, y: -0.52, w: 1.28, h: 0.96, rx: 0.2, strokeRole: "primary", fillRole: "soft" },
      { kind: "circle", cx: -0.26, cy: -0.1, r: 0.14, strokeRole: "secondary", fillRole: "secondary" },
      { kind: "circle", cx: 0.26, cy: -0.1, r: 0.14, strokeRole: "secondary", fillRole: "secondary" },
      { kind: "line", x1: -0.28, y1: 0.22, x2: 0.28, y2: 0.22, strokeRole: "primary" },
      { kind: "line", x1: -0.35, y1: 0.44, x2: -0.35, y2: 0.78, strokeRole: "secondary" },
      { kind: "line", x1: 0.35, y1: 0.44, x2: 0.35, y2: 0.78, strokeRole: "secondary" },
    ],
  },
  {
    keywords: ["كموم", "كمومية", "quantum", "qubit", "تشابك", "موجة", "موجات", "wave", "resonance", "فوتون", "ضوء"],
    nameAr: "موجة وتداخل كمومي",
    nameEn: "Quantum Wave Interference",
    shapes: [
      { kind: "circle", cx: -0.28, cy: 0, r: 0.56, strokeRole: "primary", fillRole: "soft" },
      { kind: "circle", cx: 0.28, cy: 0, r: 0.56, strokeRole: "secondary", fillRole: "soft" },
      { kind: "circle", cx: 0, cy: 0, r: 0.16, strokeRole: "primary", fillRole: "primary" },
      { kind: "line", x1: 0, y1: -0.82, x2: 0, y2: 0.82, strokeRole: "secondary", dashed: true },
    ],
  },
  {
    keywords: ["زراعة ذكية", "ري", "تربة", "نبات", "بيئة", "smart farm", "irrigation", "hydroponic", "استدامة", "مناخ"],
    nameAr: "نمو وزراعة ذكية",
    nameEn: "Smart Agro Sensor",
    shapes: [
      { kind: "arc", cx: 0, cy: 0.15, r: 0.74, startAngle: 3.4, endAngle: 6.0, strokeRole: "secondary", dashed: true },
      { kind: "line", x1: 0, y1: 0.82, x2: 0, y2: -0.15, strokeRole: "primary" },
      { kind: "polygon", points: [[0, -0.05], [-0.55, -0.45], [-0.15, -0.65], [0, -0.2]], strokeRole: "primary", fillRole: "soft" },
      { kind: "polygon", points: [[0, 0.2], [0.58, -0.2], [0.22, -0.45], [0, 0.05]], strokeRole: "secondary", fillRole: "soft" },
      { kind: "line", x1: -0.46, y1: 0.82, x2: 0.46, y2: 0.82, strokeRole: "secondary" },
    ],
  },
  {
    keywords: ["شمسية", "ألواح", "solar", "photovoltaic", "كهرباء", "بطارية", "battery", "شحن"],
    nameAr: "ألواح طاقة شمسية",
    nameEn: "Solar Collector Grid",
    shapes: [
      { kind: "circle", cx: 0.48, cy: -0.52, r: 0.24, strokeRole: "primary", fillRole: "soft" },
      { kind: "polygon", points: [[-0.82, 0.68], [-0.46, -0.05], [0.68, -0.05], [0.34, 0.68]], strokeRole: "primary", fillRole: "soft" },
      { kind: "line", x1: -0.62, y1: 0.32, x2: 0.5, y2: 0.32, strokeRole: "secondary" },
      { kind: "line", x1: -0.12, y1: -0.05, x2: -0.34, y2: 0.68, strokeRole: "secondary" },
      { kind: "line", x1: 0.25, y1: -0.05, x2: 0.04, y2: 0.68, strokeRole: "secondary" },
    ],
  },
  {
    keywords: ["منشور", "بصريات", "طيف", "ليزر", "prism", "optics", "spectrum", "عدسة", "انكسار"],
    nameAr: "منشور التحليل الضوئي",
    nameEn: "Optical Dispersion Prism",
    shapes: [
      { kind: "polygon", points: [[0, -0.74], [0.68, 0.64], [-0.68, 0.64]], strokeRole: "primary", fillRole: "soft" },
      { kind: "line", x1: -0.88, y1: 0.04, x2: -0.26, y2: 0.04, strokeRole: "secondary" },
      { kind: "line", x1: 0.26, y1: -0.06, x2: 0.88, y2: -0.32, strokeRole: "primary" },
      { kind: "line", x1: 0.32, y1: 0.08, x2: 0.88, y2: 0.08, strokeRole: "secondary" },
      { kind: "line", x1: 0.38, y1: 0.24, x2: 0.88, y2: 0.44, strokeRole: "primary" },
    ],
  },
  {
    keywords: ["ذكاء", "عصب", "نموذج", "سياق", "تدريب", "neural", "transformer", "attention", "agent", "وكيل"],
    nameAr: "مصفوفة انتباه ذكية",
    nameEn: "Neural Attention Core",
    shapes: [
      { kind: "circle", cx: 0, cy: 0, r: 0.78, strokeRole: "secondary", fillRole: "none", dashed: true },
      { kind: "line", x1: -0.62, y1: -0.45, x2: 0, y2: 0, strokeRole: "secondary" },
      { kind: "line", x1: 0.62, y1: -0.45, x2: 0, y2: 0, strokeRole: "secondary" },
      { kind: "line", x1: -0.62, y1: 0.45, x2: 0, y2: 0, strokeRole: "secondary" },
      { kind: "line", x1: 0.62, y1: 0.45, x2: 0, y2: 0, strokeRole: "secondary" },
      { kind: "circle", cx: 0, cy: 0, r: 0.26, strokeRole: "primary", fillRole: "primary" },
      { kind: "circle", cx: -0.62, cy: -0.45, r: 0.14, strokeRole: "primary", fillRole: "soft" },
      { kind: "circle", cx: 0.62, cy: -0.45, r: 0.14, strokeRole: "primary", fillRole: "soft" },
      { kind: "circle", cx: -0.62, cy: 0.45, r: 0.14, strokeRole: "primary", fillRole: "soft" },
      { kind: "circle", cx: 0.62, cy: 0.45, r: 0.14, strokeRole: "primary", fillRole: "soft" },
    ],
  },
  {
    keywords: ["معمارية", "هندسة", "بناء", "تصميم", "architecture", "blueprint", "tower", "bridge", "جسر", "نفق"],
    nameAr: "هيكل هندسي معماري",
    nameEn: "Architectural Truss",
    shapes: [
      { kind: "polygon", points: [[-0.82, 0.56], [-0.42, -0.52], [0.42, -0.52], [0.82, 0.56]], strokeRole: "primary", fillRole: "soft" },
      { kind: "line", x1: -0.42, y1: -0.52, x2: 0, y2: 0.56, strokeRole: "secondary" },
      { kind: "line", x1: 0.42, y1: -0.52, x2: 0, y2: 0.56, strokeRole: "secondary" },
      { kind: "line", x1: -0.88, y1: 0.56, x2: 0.88, y2: 0.56, strokeRole: "primary" },
      { kind: "circle", cx: 0, cy: -0.52, r: 0.12, strokeRole: "primary", fillRole: "primary" },
    ],
  },
  {
    keywords: ["مختبر", "جينات", "طب", "دواء", "كبسولة", "crispr", "biotech", "vaccine", "فيروس", "خلية"],
    nameAr: "تقنية حيوية وجزيئية",
    nameEn: "Biotech Cell Matrix",
    shapes: [
      { kind: "circle", cx: 0, cy: 0, r: 0.72, strokeRole: "primary", fillRole: "soft" },
      { kind: "circle", cx: 0, cy: 0, r: 0.28, strokeRole: "secondary", fillRole: "primary" },
      { kind: "circle", cx: -0.42, cy: -0.34, r: 0.12, strokeRole: "secondary", fillRole: "soft" },
      { kind: "circle", cx: 0.44, cy: 0.28, r: 0.14, strokeRole: "secondary", fillRole: "soft" },
      { kind: "line", x1: -0.84, y1: 0, x2: -0.58, y2: 0, strokeRole: "primary" },
      { kind: "line", x1: 0.58, y1: 0, x2: 0.84, y2: 0, strokeRole: "primary" },
    ],
  },
  {
    keywords: ["مالية", "اقتصاد", "تضخم", "بنك", "استثمار", "أسهم", "finance", "economy", "stock", "trading", "تداول"],
    nameAr: "مؤشر اقتصادي صاعد",
    nameEn: "Capital Equilibrium Trend",
    shapes: [
      { kind: "line", x1: -0.8, y1: 0.7, x2: 0.8, y2: 0.7, strokeRole: "secondary" },
      { kind: "rect", x: -0.68, y: 0.15, w: 0.28, h: 0.55, rx: 0.04, strokeRole: "secondary", fillRole: "soft" },
      { kind: "rect", x: -0.14, y: -0.18, w: 0.28, h: 0.88, rx: 0.04, strokeRole: "secondary", fillRole: "soft" },
      { kind: "rect", x: 0.4, y: -0.55, w: 0.28, h: 1.25, rx: 0.04, strokeRole: "primary", fillRole: "primary" },
      { kind: "line", x1: -0.68, y1: -0.15, x2: 0.56, y2: -0.78, strokeRole: "primary" },
    ],
  },
  {
    keywords: ["محيط", "بحر", "غوص", "موج", "شعاب", "مرجان", "ocean", "marine", "coral", "sea", "نهر"],
    nameAr: "تيار وموج بحري",
    nameEn: "Oceanic Current Flow",
    shapes: [
      { kind: "arc", cx: -0.35, cy: -0.18, r: 0.42, startAngle: 0.1, endAngle: 3.0, strokeRole: "primary" },
      { kind: "arc", cx: 0.35, cy: -0.18, r: 0.42, startAngle: 3.2, endAngle: 6.2, strokeRole: "secondary" },
      { kind: "arc", cx: -0.35, cy: 0.26, r: 0.42, startAngle: 0.1, endAngle: 3.0, strokeRole: "secondary" },
      { kind: "arc", cx: 0.35, cy: 0.26, r: 0.42, startAngle: 3.2, endAngle: 6.2, strokeRole: "primary" },
      { kind: "circle", cx: 0, cy: -0.6, r: 0.14, strokeRole: "primary", fillRole: "soft" },
    ],
  },
  {
    keywords: ["صوت", "تردد", "بودكاست", "موسيقى", "موجات صوتية", "acoustic", "audio", "frequency", "راديو"],
    nameAr: "طيف التردد الصوتي",
    nameEn: "Acoustic Waveform",
    shapes: [
      { kind: "circle", cx: 0, cy: 0, r: 0.82, strokeRole: "secondary", fillRole: "soft", strokeWidthScale: 0.75 },
      { kind: "line", x1: -0.52, y1: -0.18, x2: -0.52, y2: 0.18, strokeRole: "primary" },
      { kind: "line", x1: -0.26, y1: -0.48, x2: -0.26, y2: 0.48, strokeRole: "primary" },
      { kind: "line", x1: 0, y1: -0.64, x2: 0, y2: 0.64, strokeRole: "secondary" },
      { kind: "line", x1: 0.26, y1: -0.44, x2: 0.26, y2: 0.44, strokeRole: "primary" },
      { kind: "line", x1: 0.52, y1: -0.2, x2: 0.52, y2: 0.2, strokeRole: "primary" },
    ],
  },
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function clampCoord(v: unknown, fallback = 0): number {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(-0.95, Math.min(0.95, Number(n.toFixed(3))));
}

function clampRadius(v: unknown, fallback = 0.25): number {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0.05, Math.min(0.92, Number(n.toFixed(3))));
}

export function sanitizeOpusCustomIconSpec(
  raw: unknown,
  fallbackConcept = "Concept",
  isAr = true,
  index = 0
): OpusCustomIconSpec | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as Record<string, unknown>;
  const rawShapes = Array.isArray(r.shapes) ? r.shapes : [];
  const shapes: OpusIconShape[] = [];

  for (const s of rawShapes.slice(0, 12)) {
    if (!s || typeof s !== "object") continue;
    const item = s as Record<string, unknown>;
    const kind = item.kind;
    if (
      kind !== "circle" &&
      kind !== "rect" &&
      kind !== "line" &&
      kind !== "polygon" &&
      kind !== "arc"
    ) {
      continue;
    }
    const strokeRole =
      item.strokeRole === "primary" || item.strokeRole === "secondary" || item.strokeRole === "none"
        ? item.strokeRole
        : "primary";
    const fillRole =
      item.fillRole === "soft" ||
      item.fillRole === "primary" ||
      item.fillRole === "secondary" ||
      item.fillRole === "none"
        ? item.fillRole
        : "none";

    const clean: OpusIconShape = {
      kind,
      strokeRole,
      fillRole,
      dashed: Boolean(item.dashed),
      strokeWidthScale:
        typeof item.strokeWidthScale === "number"
          ? Math.max(0.5, Math.min(1.8, item.strokeWidthScale))
          : 1,
    };

    if (kind === "circle" || kind === "arc") {
      clean.cx = clampCoord(item.cx, 0);
      clean.cy = clampCoord(item.cy, 0);
      clean.r = clampRadius(item.r, 0.36);
      if (kind === "arc") {
        clean.startAngle = Number.isFinite(Number(item.startAngle)) ? Number(item.startAngle) : 0;
        clean.endAngle = Number.isFinite(Number(item.endAngle)) ? Number(item.endAngle) : Math.PI;
      }
    } else if (kind === "rect") {
      clean.x = clampCoord(item.x, -0.5);
      clean.y = clampCoord(item.y, -0.5);
      clean.w = Math.max(0.1, Math.min(1.8, Number(item.w) || 0.8));
      clean.h = Math.max(0.1, Math.min(1.8, Number(item.h) || 0.8));
      clean.rx = Math.max(0, Math.min(0.5, Number(item.rx) || 0.08));
    } else if (kind === "line") {
      clean.x1 = clampCoord(item.x1, -0.5);
      clean.y1 = clampCoord(item.y1, 0);
      clean.x2 = clampCoord(item.x2, 0.5);
      clean.y2 = clampCoord(item.y2, 0);
    } else if (kind === "polygon") {
      const ptsRaw = Array.isArray(item.points) ? item.points : [];
      const pts: Array<[number, number]> = ptsRaw
        .slice(0, 8)
        .filter((p) => Array.isArray(p) && p.length >= 2)
        .map((p) => [clampCoord(p[0], 0), clampCoord(p[1], 0)]);
      if (pts.length < 3) continue;
      clean.points = pts;
    }

    shapes.push(clean);
  }

  if (shapes.length === 0) return undefined;

  const concept =
    typeof r.concept === "string" && r.concept.trim()
      ? r.concept.trim().slice(0, 60)
      : fallbackConcept.slice(0, 60);

  return {
    id:
      typeof r.id === "string" && r.id.trim()
        ? r.id.trim().slice(0, 48)
        : `custom-ic-${hashString(concept)}-${index}`,
    nameAr:
      typeof r.nameAr === "string" && r.nameAr.trim()
        ? r.nameAr.trim().slice(0, 40)
        : isAr
        ? concept.slice(0, 32)
        : "أيقونة أوبوس مخصصة",
    nameEn:
      typeof r.nameEn === "string" && r.nameEn.trim()
        ? r.nameEn.trim().slice(0, 40)
        : !isAr
        ? concept.slice(0, 32)
        : "Custom Opus Emblem",
    concept,
    shapes,
  };
}

/**
 * Generates an original multi-primitive geometric Claude Opus duotone icon
 * tailored semantically or procedurally to any concept/topic.
 */
export function composeProceduralOpusIcon(
  conceptText: string,
  isAr = true,
  seedIndex = 0
): OpusCustomIconSpec {
  const clean = conceptText.replace(/\s+/g, " ").trim() || (isAr ? "مفهوم تحليلي" : "Editorial Concept");
  const lower = clean.toLowerCase();

  for (let i = 0; i < ARCHETYPE_LIBRARY.length; i++) {
    const entry = ARCHETYPE_LIBRARY[(i + seedIndex) % ARCHETYPE_LIBRARY.length];
    if (entry.keywords.some((kw) => lower.includes(kw.toLowerCase()))) {
      return {
        id: `opus-synth-${hashString(clean)}-${seedIndex}`,
        nameAr: entry.nameAr,
        nameEn: entry.nameEn,
        concept: clean.slice(0, 54),
        shapes: entry.shapes,
      };
    }
  }

  // Deterministic sacred-geometric Opus composition unique to any unseen topic string
  const h = hashString(`${clean}::${seedIndex}`);
  const mode = h % 4;
  const spokeCount = 3 + (h % 4); // 3..6 spokes/vertices
  const rotOffset = ((h >> 4) % 360) * (Math.PI / 180);

  const shapes: OpusIconShape[] = [
    {
      kind: "circle",
      cx: 0,
      cy: 0,
      r: 0.82,
      strokeRole: "secondary",
      fillRole: "soft",
      dashed: mode === 1 || mode === 3,
      strokeWidthScale: 0.82,
    },
  ];

  if (mode === 0) {
    // Symmetric polygon emblem + orbital satellites
    const polyPts: Array<[number, number]> = [];
    for (let k = 0; k < spokeCount; k++) {
      const a = rotOffset + (k / spokeCount) * Math.PI * 2;
      const px = clampCoord(Math.cos(a) * 0.62);
      const py = clampCoord(Math.sin(a) * 0.62);
      polyPts.push([px, py]);
      shapes.push({
        kind: "line",
        x1: 0,
        y1: 0,
        x2: px,
        y2: py,
        strokeRole: k % 2 === 0 ? "primary" : "secondary",
      });
    }
    shapes.push({
      kind: "polygon",
      points: polyPts,
      strokeRole: "primary",
      fillRole: "soft",
    });
    shapes.push({
      kind: "circle",
      cx: 0,
      cy: 0,
      r: 0.2,
      strokeRole: "primary",
      fillRole: "primary",
    });
  } else if (mode === 1) {
    // Interlocking rings + axis beam
    shapes.push(
      { kind: "circle", cx: -0.26, cy: -0.1, r: 0.42, strokeRole: "primary", fillRole: "soft" },
      { kind: "circle", cx: 0.26, cy: 0.1, r: 0.42, strokeRole: "secondary", fillRole: "soft" },
      { kind: "line", x1: -0.68, y1: 0.56, x2: 0.68, y2: -0.56, strokeRole: "primary" },
      { kind: "circle", cx: 0, cy: 0, r: 0.15, strokeRole: "primary", fillRole: "primary" }
    );
  } else if (mode === 2) {
    // Concentric diamond lattice + center beacon
    shapes.push(
      {
        kind: "polygon",
        points: [[0, -0.72], [0.72, 0], [0, 0.72], [-0.72, 0]],
        strokeRole: "primary",
        fillRole: "soft",
      },
      {
        kind: "rect",
        x: -0.34,
        y: -0.34,
        w: 0.68,
        h: 0.68,
        rx: 0.1,
        strokeRole: "secondary",
        fillRole: "none",
      },
      { kind: "circle", cx: 0, cy: 0, r: 0.18, strokeRole: "primary", fillRole: "primary" }
    );
  } else {
    // Radial spoke constellation
    for (let k = 0; k < spokeCount; k++) {
      const a = rotOffset + (k / spokeCount) * Math.PI * 2;
      const px = clampCoord(Math.cos(a) * 0.64);
      const py = clampCoord(Math.sin(a) * 0.64);
      shapes.push({ kind: "line", x1: 0, y1: 0, x2: px, y2: py, strokeRole: "secondary" });
      shapes.push({
        kind: "circle",
        cx: px,
        cy: py,
        r: 0.14,
        strokeRole: "primary",
        fillRole: k === 0 ? "primary" : "soft",
      });
    }
    shapes.push({ kind: "circle", cx: 0, cy: 0, r: 0.22, strokeRole: "primary", fillRole: "primary" });
  }

  const labelShort = clean.split(/[،,:\-—]/)[0].trim().slice(0, 28);
  return {
    id: `opus-proc-${h}-${seedIndex}`,
    nameAr: isAr ? `رمز: ${labelShort}` : `أيقونة: ${labelShort}`,
    nameEn: !isAr ? `Icon: ${labelShort}` : `Opus: ${labelShort}`,
    concept: clean.slice(0, 54),
    shapes,
  };
}

const BACKDROP_SEQUENCE: OpusBackdropStyle[] = [
  "dot_grid",
  "blueprint_mesh",
  "contour_waves",
  "editorial_lines",
  "topographic_rings",
];

const DEPTH_SEQUENCE: OpusDepthLayer[] = [
  "layered_cards",
  "glass_depth",
  "layered_cards",
  "subtle",
  "glass_depth",
];

const ACCENT_SEQUENCE: OpusAccentShift[] = [
  "primary",
  "secondary",
  "tertiary",
  "primary",
  "secondary",
];

const CREATIVE_LAYOUT_CYCLE: OpusSceneLayout[] = [
  "concept_hero",
  "radial_hub",
  "step_flow",
  "matrix_grid",
  "quote_spotlight",
  "comparison_chart",
  "pros_cons_split",
  "timeline",
  "code_formula",
];

/**
 * Diversifies slide layouts, visual layers, palette accent shifts, and attaches
 * synthesized custom Opus icons where helpful so consecutive slides feel fresh and expressive.
 */
export function diversifyOpusScenesCreatively(
  scenes: OpusExplainerScene[],
  isAr = true
): OpusExplainerScene[] {
  if (scenes.length === 0) return scenes;

  let prevLayout: OpusSceneLayout | null = null;
  let prevBackdrop: OpusBackdropStyle | null = null;

  return scenes.map((sc, idx) => {
    const isLast = idx === scenes.length - 1 && scenes.length >= 3;
    let nextLayout: OpusSceneLayout = sc.layout;

    // Prevent consecutive identical layouts and weave in rich new architectural layouts
    if (isLast && nextLayout === prevLayout) {
      nextLayout = "summary_callout";
    } else if (nextLayout === prevLayout || (idx > 0 && idx < scenes.length - 1 && idx % 3 === 1 && sc.layout === "step_flow")) {
      const candidatePool = CREATIVE_LAYOUT_CYCLE.filter((l) => {
        if (l === prevLayout) return false;
        if (l === "pros_cons_split" && !sc.leftColumn && sc.items.length < 3) return false;
        if (l === "code_formula" && !sc.codeSnippet?.length && !sc.formulaLine) return false;
        return true;
      });
      nextLayout = candidatePool[(idx * 2 + 1) % candidatePool.length] || "radial_hub";
    } else if (idx > 0 && idx < scenes.length - 1 && sc.layout === "concept_hero") {
      nextLayout = idx % 2 === 1 ? "radial_hub" : "matrix_grid";
      if (nextLayout === prevLayout) nextLayout = "quote_spotlight";
    }

    prevLayout = nextLayout;

    // Rotate backdrops cleanly without repetition
    let backdropStyle = BACKDROP_SEQUENCE[(idx + (sc.sceneNumber || 0)) % BACKDROP_SEQUENCE.length];
    if (backdropStyle === prevBackdrop) {
      backdropStyle = BACKDROP_SEQUENCE[(idx + 2) % BACKDROP_SEQUENCE.length];
    }
    prevBackdrop = backdropStyle;

    const depthLayer = DEPTH_SEQUENCE[idx % DEPTH_SEQUENCE.length];
    const accentShift = ACCENT_SEQUENCE[idx % ACCENT_SEQUENCE.length];

    // Ensure at least one custom synthesized Opus emblem exists on scenes without bespoke custom art
    const existingObjs = Array.isArray(sc.storyObjects) ? sc.storyObjects : [];
    const hasCustomOrSpecial = existingObjs.some(
      (o) => o.customIconSpec || o.visualKind === "person" || o.visualKind === "flag"
    );

    let nextStoryObjects = existingObjs;
    if (!hasCustomOrSpecial) {
      const synthSpec = composeProceduralOpusIcon(
        `${sc.headline} ${sc.subheadline}`,
        isAr,
        idx
      );
      const customObj = {
        id: `so-synth-${idx + 1}-${Date.now()}`,
        label: isAr ? synthSpec.nameAr : synthSpec.nameEn,
        icon: existingObjs[0]?.icon ?? "claude_spark",
        customIconSpec: synthSpec,
        visualKind: "custom_icon" as const,
        role: "focal" as const,
        appearAtNorm: 0.12,
      };
      nextStoryObjects = [customObj, ...existingObjs].slice(0, 4);
    }

    return {
      ...sc,
      layout: nextLayout,
      visualLayers: {
        backdropStyle,
        depthLayer,
        accentShift,
      },
      storyObjects: nextStoryObjects,
    };
  });
}
