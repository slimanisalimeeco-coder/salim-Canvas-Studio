import type { OutfitStyle } from "./stickmanArt";
import {
  drawExtendedBackdrop,
  drawExtendedCharacter,
  drawExtendedFloor,
  drawExtendedForeground,
  EXTENDED_STUDIO_LIST,
  isExtendedStyle,
  STYLIZED_CATEGORIES,
  type ExtendedStudioStyle,
  type StyleCategoryId,
  type StyleCategoryMeta,
} from "./stickmanExtendedRenderers";

export {
  drawExtendedCharacter,
  EXTENDED_STUDIO_LIST,
  isExtendedStyle,
  STYLIZED_CATEGORIES,
  type ExtendedStudioStyle,
  type StyleCategoryId,
  type StyleCategoryMeta,
};

export type StylizedRenderMode = "stickman" | "pixar" | "pixar_2d" | "ghibli" | "lego" | ExtendedStudioStyle;
export type StylizedStudioStyle = "stickman" | "pixar_2d" | "ghibli" | "lego" | ExtendedStudioStyle;

export interface StylizedVec2 {
  x: number;
  y: number;
}

export interface StylizedPoseJoints {
  hip: StylizedVec2;
  chest: StylizedVec2;
  head: StylizedVec2;
  lElbow: StylizedVec2;
  lHand: StylizedVec2;
  rElbow: StylizedVec2;
  rHand: StylizedVec2;
  lKnee: StylizedVec2;
  lFoot: StylizedVec2;
  rKnee: StylizedVec2;
  rFoot: StylizedVec2;
  spinRad: number;
  faceCamera?: boolean;
  gazeX?: number;
  gazeY?: number;
  blinkAmt?: number;
  headTilt?: number;
}

export interface StylizedActorData {
  id: string;
  name: string;
  color: string;
  strokeWidth: number;
  scale: number;
  facingRight: boolean;
  headStyle: "classic" | "visor" | "ninja" | "cap" | "crown";
  outfit?: OutfitStyle;
  expression:
    | "happy"
    | "excited"
    | "sad"
    | "scared"
    | "angry"
    | "surprised"
    | "determined"
    | "curious"
    | "calm";
  glow: boolean;
}

export interface StylizedStudioMeta {
  id: StylizedStudioStyle;
  videoStyleId: "cinematic_neon" | "pixar_2d" | "ghibli" | "lego" | ExtendedStudioStyle;
  category: StyleCategoryId;
  ar: string;
  en: string;
  subtitleAr: string;
  subtitleEn: string;
  swatch: string;
  accentHex: string;
  badgeClass: string;
  borderClass: string;
  buttonGradient: string;
  isLightBg: boolean;
}

export const CORE_STUDIO_LIST: StylizedStudioMeta[] = [
  {
    id: "stickman",
    videoStyleId: "cinematic_neon",
    category: "core",
    ar: "ستيك مان",
    en: "Stickman",
    subtitleAr: "استوديو ستيك مان والموشن غرافيك (إنتاج وتصدير MP4)",
    subtitleEn: "Stickman & Motion Graphics Studio",
    swatch: "#84cc16",
    accentHex: "#84cc16",
    badgeClass: "bg-lime-500/15 border-lime-500/40 text-lime-300",
    borderClass: "border-lime-400/60 bg-lime-500/20 text-lime-100",
    buttonGradient: "from-amber-500 to-orange-500",
    isLightBg: false,
  },
  {
    id: "pixar_2d",
    videoStyleId: "pixar_2d",
    category: "core",
    ar: "بيكسار 2D",
    en: "Pixar 2D",
    subtitleAr: "استوديو فيديوهات بيكسار 2D الكرتوني الدافئ (نفس مميزات ستيك مان)",
    subtitleEn: "Pixar 2D Warm Animation Studio (All Stickman Features)",
    swatch: "#fb7185",
    accentHex: "#fb923c",
    badgeClass: "bg-orange-500/15 border-orange-400/45 text-orange-200",
    borderClass: "border-orange-400/65 bg-orange-500/20 text-orange-100",
    buttonGradient: "from-amber-400 via-orange-400 to-rose-400",
    isLightBg: true,
  },
  {
    id: "ghibli",
    videoStyleId: "ghibli",
    category: "core",
    ar: "جيبلي",
    en: "Ghibli",
    subtitleAr: "استوديو فيديوهات جيبلي المرسومة يدوياً بألوان مائية (نفس مميزات ستيك مان)",
    subtitleEn: "Studio Ghibli Hand-Painted Studio (All Stickman Features)",
    swatch: "#34d399",
    accentHex: "#10b981",
    badgeClass: "bg-emerald-500/15 border-emerald-400/45 text-emerald-200",
    borderClass: "border-emerald-400/65 bg-emerald-500/20 text-emerald-100",
    buttonGradient: "from-emerald-400 via-teal-400 to-lime-300",
    isLightBg: true,
  },
  {
    id: "lego",
    videoStyleId: "lego",
    category: "core",
    ar: "ليغو",
    en: "Lego",
    subtitleAr: "استوديو فيديوهات ليغو بالمكعبات والشخصيات البلاستيكية (نفس مميزات ستيك مان)",
    subtitleEn: "LEGO Brick Minifigure Studio (All Stickman Features)",
    swatch: "#facc15",
    accentHex: "#facc15",
    badgeClass: "bg-yellow-500/15 border-yellow-400/50 text-yellow-200",
    borderClass: "border-yellow-400/70 bg-yellow-500/20 text-yellow-100",
    buttonGradient: "from-yellow-400 via-amber-400 to-red-400",
    isLightBg: true,
  },
];

export const STYLIZED_STUDIO_LIST: StylizedStudioMeta[] = [
  ...CORE_STUDIO_LIST,
  ...EXTENDED_STUDIO_LIST.map((ext) => ({
    id: ext.id,
    videoStyleId: ext.id,
    category: ext.category,
    ar: ext.ar,
    en: ext.en,
    subtitleAr: ext.subtitleAr,
    subtitleEn: ext.subtitleEn,
    swatch: ext.swatch,
    accentHex: ext.accentHex,
    badgeClass: ext.badgeClass,
    borderClass: ext.borderClass,
    buttonGradient: ext.buttonGradient,
    isLightBg: ext.isLightBg,
  })),
];

export function getStylizedStudioMeta(style: StylizedStudioStyle): StylizedStudioMeta {
  return STYLIZED_STUDIO_LIST.find((s) => s.id === style) ?? STYLIZED_STUDIO_LIST[0];
}

function parseRgb(hex: string): { r: number; g: number; b: number } {
  const clean = (hex || "#38bdf8").replace("#", "").trim();
  if (clean.length === 3) {
    return {
      r: parseInt(clean[0] + clean[0], 16) || 56,
      g: parseInt(clean[1] + clean[1], 16) || 189,
      b: parseInt(clean[2] + clean[2], 16) || 248,
    };
  }
  if (clean.length >= 6) {
    return {
      r: parseInt(clean.slice(0, 2), 16) || 56,
      g: parseInt(clean.slice(2, 4), 16) || 189,
      b: parseInt(clean.slice(4, 6), 16) || 248,
    };
  }
  return { r: 56, g: 189, b: 248 };
}

function shadeHex(hex: string, delta: number): string {
  const { r, g, b } = parseRgb(hex);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${c(r + delta)}, ${c(g + delta)}, ${c(b + delta)})`;
}

function safeOutfitColor(baseColor: string, fallback: string): string {
  const lower = (baseColor || "").toLowerCase();
  if (lower === "#0f172a" || lower === "#1e293b" || lower === "#090d16") return fallback;
  return baseColor || fallback;
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.max(0, Math.min(r, Math.abs(w) * 0.5, Math.abs(h) * 0.5));
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, rr);
  } else {
    ctx.rect(x, y, w, h);
  }
}

function drawTaperedSegment(
  ctx: CanvasRenderingContext2D,
  a: StylizedVec2,
  b: StylizedVec2,
  width: number,
  fill: string,
  outline: string,
  outlineWidth: number
) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = outline;
  ctx.lineWidth = width + outlineWidth * 2;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();

  ctx.strokeStyle = fill;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
  ctx.restore();
}

function drawCulturalHeadgear(
  ctx: CanvasRenderingContext2D,
  head: StylizedVec2,
  hr: number,
  actor: StylizedActorData,
  inkColor: string,
  style: "pixar_2d" | "ghibli" | "lego"
) {
  const outfit: OutfitStyle = actor.outfit ?? "none";
  ctx.save();
  if (actor.headStyle === "ninja") {
    ctx.fillStyle = style === "lego" ? "#dc2626" : "#e11d48";
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 2;
    roundedRect(ctx, head.x - hr - 1, head.y - 12, hr * 2 + 2, 7, style === "lego" ? 2 : 3);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(head.x - hr, head.y - 9);
    ctx.lineTo(head.x - hr - 24, head.y - 18);
    ctx.lineTo(head.x - hr - 17, head.y - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (actor.headStyle === "cap") {
    ctx.fillStyle = style === "ghibli" ? "#d97706" : style === "lego" ? "#ef4444" : "#f59e0b";
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 2.2;
    if (style === "lego") {
      roundedRect(ctx, head.x - hr - 1, head.y - hr - 6, hr * 2 + 2, 13, 3);
      ctx.fill();
      ctx.stroke();
      roundedRect(ctx, head.x + 2, head.y - hr + 2, hr + 12, 6, 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(head.x, head.y - 7, hr + 2, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      roundedRect(ctx, head.x + 2, head.y - 11, hr + 14, 7, 3.5);
      ctx.fill();
      ctx.stroke();
    }
  } else if (actor.headStyle === "crown") {
    ctx.fillStyle = "#facc15";
    ctx.strokeStyle = style === "ghibli" ? "#713f12" : inkColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(head.x - 18, head.y - hr + 2);
    ctx.lineTo(head.x - 20, head.y - hr - 16);
    ctx.lineTo(head.x - 7, head.y - hr - 5);
    ctx.lineTo(head.x, head.y - hr - 21);
    ctx.lineTo(head.x + 7, head.y - hr - 5);
    ctx.lineTo(head.x + 20, head.y - hr - 16);
    ctx.lineTo(head.x + 18, head.y - hr + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (outfit === "gulf") {
    ctx.fillStyle = "#f8fafc";
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(head.x - 2, head.y - 4, hr + 4, Math.PI * 0.88, Math.PI * 2.02);
    ctx.lineTo(head.x + 3, head.y - 13);
    ctx.lineTo(head.x - 20, head.y + 34);
    ctx.lineTo(head.x - 30, head.y + 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#111827";
    roundedRect(ctx, head.x - hr - 1, head.y - hr + 1, hr * 2 - 2, 7.5, 4);
    ctx.fill();
  } else if (outfit === "european") {
    ctx.fillStyle = style === "ghibli" ? "#475569" : "#334155";
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 1.8;
    roundedRect(ctx, head.x - hr - 7, head.y - hr + 6, hr * 2 + 14, 6, 3);
    ctx.fill();
    ctx.stroke();
    roundedRect(ctx, head.x - 15, head.y - hr - 10, 30, 17, style === "lego" ? 2 : 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(head.x - 15, head.y - hr + 3, 30, 3.5);
  } else if (outfit === "chinese") {
    ctx.fillStyle = "#b91c1c";
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(head.x, head.y - 10, hr + 1, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(head.x, head.y - hr - 12, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (outfit === "african") {
    ctx.fillStyle = "#d97706";
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 2.2;
    roundedRect(ctx, head.x - 17, head.y - hr - 7, 34, 15, style === "lego" ? 2 : 6);
    ctx.fill();
    ctx.stroke();
  } else if (style === "ghibli") {
    // Soft hand-painted wind-swept bangs tuft
    ctx.fillStyle = "#3b2f2f";
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(head.x - 1, head.y - 5, hr + 2, Math.PI * 0.92, Math.PI * 2.02);
    ctx.quadraticCurveTo(head.x + 8, head.y - 16, head.x - 1, head.y - 10);
    ctx.quadraticCurveTo(head.x - 10, head.y - 18, head.x - hr - 1, head.y - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (style === "pixar_2d") {
    // Expressive rounded hair swoop with warm rim shine
    const hairColor = "#3b2219";
    ctx.fillStyle = hairColor;
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(head.x - 2, head.y - 6, hr + 2, Math.PI * 0.95, Math.PI * 1.98);
    ctx.quadraticCurveTo(head.x + 12, head.y - 20, head.x - 1, head.y - 14);
    ctx.quadraticCurveTo(head.x - 16, head.y - 16, head.x - hr - 1, head.y - 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Hair highlight swoosh
    ctx.strokeStyle = "rgba(255,247,237,0.45)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(head.x - 3, head.y - 8, hr - 5, Math.PI * 1.15, Math.PI * 1.55);
    ctx.stroke();
  }
  ctx.restore();
}

/* =========================================================================
 *  1. BACKDROP RENDERERS (Pixar 2D | Studio Ghibli | LEGO)
 * ========================================================================= */

export function drawStylizedBackdrop(opts: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  tNorm: number;
  renderMode: StylizedStudioStyle;
  accentColor: string;
}) {
  const { ctx, width, height, tNorm, renderMode, accentColor } = opts;
  if (isExtendedStyle(renderMode)) {
    drawExtendedBackdrop({ ctx, width, height, tNorm, renderMode, accentColor });
    return;
  }
  ctx.save();

  if (renderMode === "pixar_2d") {
    // Warm storybook Pixar 2D painted sky + sunlit glow + fluffy layered clouds
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#1d4ed8");
    sky.addColorStop(0.45, "#60a5fa");
    sky.addColorStop(0.72, "#fed7aa");
    sky.addColorStop(1, "#fdba74");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Warm sun bloom behind clouds
    const sunX = width * 0.78;
    const sunY = height * 0.24;
    const sunG = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, width * 0.32);
    sunG.addColorStop(0, "rgba(255, 251, 235, 0.95)");
    sunG.addColorStop(0.28, "rgba(254, 215, 170, 0.55)");
    sunG.addColorStop(1, "rgba(251, 146, 60, 0)");
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 0, width, height);

    // Soft puffy Pixar 2D clouds with warm cream crests & soft lavender-peach shadows
    const drift = tNorm * 42;
    [
      { x: 0.16, y: 0.2, s: 1.05 },
      { x: 0.52, y: 0.15, s: 0.85 },
      { x: 0.84, y: 0.3, s: 0.95 },
    ].forEach((cl, idx) => {
      const cx = ((cl.x * width + drift * (idx % 2 === 0 ? 0.55 : -0.35)) % (width + 260)) - 90;
      const cy = cl.y * height;
      ctx.fillStyle = "rgba(253, 186, 116, 0.45)";
      ctx.beginPath();
      ctx.arc(cx, cy + 12 * cl.s, 42 * cl.s, 0, Math.PI * 2);
      ctx.arc(cx + 42 * cl.s, cy + 8 * cl.s, 52 * cl.s, 0, Math.PI * 2);
      ctx.arc(cx + 90 * cl.s, cy + 14 * cl.s, 36 * cl.s, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fffaf0";
      ctx.beginPath();
      ctx.arc(cx, cy, 40 * cl.s, 0, Math.PI * 2);
      ctx.arc(cx + 40 * cl.s, cy - 12 * cl.s, 50 * cl.s, 0, Math.PI * 2);
      ctx.arc(cx + 88 * cl.s, cy + 2 * cl.s, 34 * cl.s, 0, Math.PI * 2);
      ctx.fill();
    });

    // Rolling soft pastel hills in distance
    ctx.fillStyle = "rgba(99, 102, 241, 0.28)";
    ctx.beginPath();
    ctx.moveTo(-20, height);
    ctx.quadraticCurveTo(width * 0.28, height * 0.58, width * 0.58, height * 0.72);
    ctx.quadraticCurveTo(width * 0.84, height * 0.55, width + 20, height * 0.7);
    ctx.lineTo(width + 20, height);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(52, 211, 153, 0.46)";
    ctx.beginPath();
    ctx.moveTo(-20, height);
    ctx.quadraticCurveTo(width * 0.24, height * 0.66, width * 0.54, height * 0.78);
    ctx.quadraticCurveTo(width * 0.82, height * 0.65, width + 20, height * 0.76);
    ctx.lineTo(width + 20, height);
    ctx.closePath();
    ctx.fill();
  } else if (renderMode === "ghibli") {
    // Classic Studio Ghibli watercolor/gouache summer meadow sky
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#1e6fa9");
    sky.addColorStop(0.38, "#58a8d8");
    sky.addColorStop(0.68, "#d4eef4");
    sky.addColorStop(1, "#f4efd8");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Towering hand-painted cumulus clouds with warm ivory tops & slate-blue undersides
    const drift = tNorm * 30;
    const drawCumulus = (cx: number, cy: number, s: number) => {
      ctx.fillStyle = "rgba(122, 162, 196, 0.42)";
      ctx.beginPath();
      ctx.arc(cx - 56 * s, cy + 28 * s, 44 * s, 0, Math.PI * 2);
      ctx.arc(cx, cy + 16 * s, 68 * s, 0, Math.PI * 2);
      ctx.arc(cx + 62 * s, cy + 26 * s, 50 * s, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fcfaf0";
      ctx.beginPath();
      ctx.arc(cx - 58 * s, cy + 14 * s, 40 * s, 0, Math.PI * 2);
      ctx.arc(cx - 22 * s, cy - 22 * s, 48 * s, 0, Math.PI * 2);
      ctx.arc(cx + 18 * s, cy - 38 * s, 52 * s, 0, Math.PI * 2);
      ctx.arc(cx + 58 * s, cy - 2 * s, 42 * s, 0, Math.PI * 2);
      ctx.arc(cx + 92 * s, cy + 18 * s, 28 * s, 0, Math.PI * 2);
      ctx.fill();
    };
    drawCumulus(width * 0.2 + drift * 0.4, height * 0.36, Math.min(width, height) / 680);
    drawCumulus(width * 0.78 - drift * 0.3, height * 0.3, (Math.min(width, height) / 680) * 1.15);

    // Distant blue-sage mountain range (atmospheric perspective)
    ctx.fillStyle = "rgba(71, 128, 121, 0.45)";
    ctx.beginPath();
    ctx.moveTo(-30, height);
    ctx.lineTo(width * 0.14, height * 0.57);
    ctx.lineTo(width * 0.36, height * 0.68);
    ctx.lineTo(width * 0.58, height * 0.54);
    ctx.lineTo(width * 0.85, height * 0.67);
    ctx.lineTo(width + 30, height * 0.58);
    ctx.lineTo(width + 30, height);
    ctx.closePath();
    ctx.fill();

    // Sunlit green-gold Ghibli meadow rolling hills
    const hillG = ctx.createLinearGradient(0, height * 0.6, 0, height);
    hillG.addColorStop(0, "#7cb369");
    hillG.addColorStop(0.5, "#5a9a56");
    hillG.addColorStop(1, "#3f7a44");
    ctx.fillStyle = hillG;
    ctx.beginPath();
    ctx.moveTo(-30, height);
    ctx.quadraticCurveTo(width * 0.3, height * 0.61, width * 0.62, height * 0.73);
    ctx.quadraticCurveTo(width * 0.88, height * 0.62, width + 30, height * 0.72);
    ctx.lineTo(width + 30, height);
    ctx.closePath();
    ctx.fill();

    // Soft wind ribbons across the meadow
    ctx.strokeStyle = "rgba(252, 250, 240, 0.35)";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      const wx = ((tNorm * 240 + i * 260) % (width + 200)) - 100;
      const wy = height * (0.28 + i * 0.11);
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.bezierCurveTo(wx + 55, wy - 12, wx + 115, wy + 12, wx + 170, wy - 4);
      ctx.stroke();
    }
  } else if (renderMode === "lego") {
    // Crisp bright toy-brick LEGO world backdrop with giant subtle brick grid & studs
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#0284c7");
    sky.addColorStop(0.62, "#38bdf8");
    sky.addColorStop(1, "#7dd3fc");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Subtle background brick seam grid + recessed stud circles
    const brickW = Math.max(54, Math.round(width / 16));
    const brickH = Math.round(brickW * 0.56);
    ctx.save();
    ctx.globalAlpha = 0.14;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    for (let row = 0; row * brickH < height * 0.82; row++) {
      const yy = row * brickH;
      const offset = row % 2 === 0 ? 0 : brickW * 0.5;
      ctx.beginPath();
      ctx.moveTo(0, yy);
      ctx.lineTo(width, yy);
      ctx.stroke();
      for (let x = -brickW; x < width + brickW; x += brickW) {
        ctx.beginPath();
        ctx.moveTo(x + offset, yy);
        ctx.lineTo(x + offset, yy + brickH);
        ctx.stroke();
        // Faint embossed stud circles inside brick
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(x + offset + brickW * 0.25, yy + brickH * 0.5, brickH * 0.18, 0, Math.PI * 2);
        ctx.arc(x + offset + brickW * 0.75, yy + brickH * 0.5, brickH * 0.18, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Blocky Brick-Built Clouds!
    const drift = (tNorm * 45) % 160;
    [
      { x: 0.16, y: 0.18, bricks: 4 },
      { x: 0.68, y: 0.14, bricks: 5 },
    ].forEach((cl, idx) => {
      const cx = cl.x * width + (idx % 2 === 0 ? drift * 0.4 : -drift * 0.3);
      const cy = cl.y * height;
      const bw = Math.max(26, width * 0.025);
      const bh = bw * 0.62;
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#bae6fd";
      ctx.lineWidth = 2;
      // Bottom row of cloud bricks
      for (let b = 0; b < cl.bricks; b++) {
        const bx = cx + b * bw;
        ctx.fillRect(bx, cy, bw, bh);
        ctx.strokeRect(bx, cy, bw, bh);
        // Brick studs on top
        ctx.fillRect(bx + bw * 0.22, cy - 5, bw * 0.56, 5);
      }
      // Top bump row
      for (let b = 1; b < cl.bricks - 1; b++) {
        const bx = cx + b * bw;
        ctx.fillRect(bx, cy - bh, bw, bh);
        ctx.strokeRect(bx, cy - bh, bw, bh);
        ctx.fillRect(bx + bw * 0.22, cy - bh - 5, bw * 0.56, 5);
      }
    });

    // Blocky accent hill bar behind horizon
    ctx.fillStyle = "#16a34a";
    ctx.fillRect(0, height * 0.72, width, height * 0.28);
    ctx.fillStyle = accentColor || "#facc15";
    ctx.globalAlpha = 0.22;
    ctx.fillRect(0, height * 0.72, width, 6);
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

/* =========================================================================
 *  2. FLOOR OVERLAYS (LEGO Studded Baseplate | Ghibli Grass | Pixar Soft Floor)
 * ========================================================================= */

export function drawStylizedFloor(opts: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  floorY: number;
  tNorm: number;
  renderMode: StylizedStudioStyle;
}) {
  const { ctx, width, height, floorY, tNorm, renderMode } = opts;
  if (isExtendedStyle(renderMode)) {
    drawExtendedFloor({ ctx, width, height, floorY, tNorm, renderMode });
    return;
  }
  ctx.save();

  if (renderMode === "lego") {
    // Classic bright green LEGO studded baseplate floor with crisp 3D bevel studs!
    const topY = floorY - 2;
    const plateG = ctx.createLinearGradient(0, topY, 0, height);
    plateG.addColorStop(0, "#22c55e");
    plateG.addColorStop(0.25, "#16a34a");
    plateG.addColorStop(1, "#14532d");
    ctx.fillStyle = plateG;
    ctx.fillRect(-60, topY, width + 120, height - topY + 60);

    // Side beveled lip of the baseplate
    ctx.fillStyle = "#4ade80";
    ctx.fillRect(-60, topY, width + 120, 5);

    const colStep = Math.max(42, Math.round(width / 22));
    for (let row = 0; row < 4; row++) {
      const sy = topY + 10 + row * (colStep * 0.56);
      if (sy > height + 10) break;
      const rx = colStep * (0.31 + row * 0.03);
      const ry = rx * 0.42;
      for (let x = -colStep; x < width + colStep; x += colStep) {
        const cx = x + (row % 2 === 0 ? 0 : colStep * 0.5);
        // Stud side shadow wall
        ctx.fillStyle = "#15803d";
        ctx.beginPath();
        ctx.ellipse(cx, sy + 5, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(cx - rx, sy, rx * 2, 5);
        // Stud top glossy cap
        ctx.fillStyle = "#4ade80";
        ctx.strokeStyle = "#166534";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(cx, sy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Tiny ABS plastic specular dot
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        ctx.beginPath();
        ctx.ellipse(cx - rx * 0.35, sy - ry * 0.2, rx * 0.25, ry * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (renderMode === "ghibli") {
    // Painted meadow strip + swaying grass blades & wildflowers
    const g = ctx.createLinearGradient(0, floorY - 6, 0, height);
    g.addColorStop(0, "#6fb058");
    g.addColorStop(0.35, "#4d8a45");
    g.addColorStop(1, "#2f5f32");
    ctx.fillStyle = g;
    ctx.fillRect(-60, floorY - 6, width + 120, height - floorY + 60);

    // Subtle sunlit footpath across stage
    ctx.fillStyle = "rgba(232, 214, 174, 0.38)";
    ctx.beginPath();
    ctx.ellipse(width * 0.5, floorY + 12, width * 0.52, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Swaying painted grass tufts & daisies
    const step = Math.max(28, Math.round(width / 38));
    for (let x = 0; x < width + step; x += step) {
      const sway = Math.sin(tNorm * Math.PI * 2 + x * 0.03) * 5;
      ctx.strokeStyle = "#8bc969";
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x, floorY + 2);
      ctx.quadraticCurveTo(x + sway * 0.5, floorY - 8, x + sway, floorY - 15 - (x % 9));
      ctx.stroke();
      if ((x / step) % 5 === 0) {
        ctx.fillStyle = "#fef9c3";
        ctx.beginPath();
        ctx.arc(x + sway, floorY - 10, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (renderMode === "pixar_2d") {
    // Cozy warm Pixar 2D rounded stage lawn
    const g = ctx.createLinearGradient(0, floorY - 4, 0, height);
    g.addColorStop(0, "#34d399");
    g.addColorStop(0.3, "#10b981");
    g.addColorStop(1, "#047857");
    ctx.fillStyle = g;
    ctx.fillRect(-60, floorY - 4, width + 120, height - floorY + 60);
    ctx.fillStyle = "rgba(254, 249, 195, 0.25)";
    ctx.fillRect(-60, floorY - 4, width + 120, 6);
  }

  ctx.restore();
}

/* =========================================================================
 *  3. FOREGROUND STYLE OVERLAYS (Paper grain / Petals / Glossy Sheen)
 * ========================================================================= */

export function drawStylizedForeground(opts: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  tNorm: number;
  renderMode: StylizedStudioStyle;
}) {
  const { ctx, width, height, tNorm, renderMode } = opts;
  if (isExtendedStyle(renderMode)) {
    drawExtendedForeground({ ctx, width, height, tNorm, renderMode });
    return;
  }
  ctx.save();

  if (renderMode === "ghibli") {
    // Drifting sunlit dandelion seeds & soft sakura petals
    for (let i = 0; i < 16; i++) {
      const px = (((i * 97 + tNorm * 140) % 100) / 100) * width;
      const py = (((i * 61 + Math.sin(tNorm * 5 + i) * 6) % 100) / 100) * height;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(tNorm * 4 + i);
      ctx.fillStyle = i % 3 === 0 ? "rgba(254, 205, 211, 0.72)" : "rgba(254, 249, 195, 0.75)";
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Warm sunlit upper-corner wash
    const wash = ctx.createRadialGradient(width * 0.1, height * 0.08, 10, width * 0.1, height * 0.08, width * 0.6);
    wash.addColorStop(0, "rgba(254, 243, 199, 0.22)");
    wash.addColorStop(1, "rgba(254, 243, 199, 0)");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, width, height);
  } else if (renderMode === "pixar_2d") {
    // Soft warm rim bokeh & cozy storybook vignette
    for (let i = 0; i < 10; i++) {
      const bx = (((i * 113) % 100) / 100) * width + Math.sin(tNorm * 2.5 + i) * 18;
      const by = (((i * 71) % 80) / 100) * height;
      ctx.fillStyle = i % 2 === 0 ? "rgba(254, 240, 138, 0.14)" : "rgba(251, 146, 60, 0.12)";
      ctx.beginPath();
      ctx.arc(bx, by, 18 + (i % 4) * 12, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (renderMode === "lego") {
    // Crisp top glossy studio sheen
    const sheen = ctx.createLinearGradient(0, 0, 0, height * 0.22);
    sheen.addColorStop(0, "rgba(255, 255, 255, 0.16)");
    sheen.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, width, height * 0.22);
  }

  ctx.restore();
}

/* =========================================================================
 *  4. CHARACTER RENDERER: PIXAR 2D
 * ========================================================================= */

export function drawPixar2DCharacter(
  ctx: CanvasRenderingContext2D,
  actor: StylizedActorData,
  pose: StylizedPoseJoints,
  cx: number,
  groundY: number,
  alpha: number,
  unitScale: number,
  mouthOpen = 0
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, groundY);
  const sc = actor.scale * unitScale;
  const front = Boolean(pose.faceCamera);
  ctx.scale(front ? sc : actor.facingRight ? sc : -sc, sc);
  if (pose.spinRad !== 0) {
    ctx.translate(pose.hip.x, pose.hip.y);
    ctx.rotate(pose.spinRad);
    ctx.translate(-pose.hip.x, -pose.hip.y);
  }

  const ink = "#3b2219";
  const outfitColor = safeOutfitColor(actor.color, "#0ea5e9");
  const skinColor = "#f7d0b0";
  const limbW = 14;

  // Back arm & leg
  drawTaperedSegment(ctx, pose.chest, pose.lElbow, limbW * 0.88, shadeHex(outfitColor, -18), ink, 2.6);
  drawTaperedSegment(ctx, pose.lElbow, pose.lHand, limbW * 0.82, shadeHex(skinColor, -16), ink, 2.5);
  ctx.fillStyle = shadeHex(skinColor, -10);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(pose.lHand.x, pose.lHand.y, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawTaperedSegment(ctx, pose.hip, pose.lKnee, limbW, "#334155", ink, 2.6);
  drawTaperedSegment(ctx, pose.lKnee, pose.lFoot, limbW * 0.92, "#334155", ink, 2.6);
  ctx.fillStyle = "#1e293b";
  roundedRect(ctx, pose.lFoot.x - 7, pose.lFoot.y - 8, 22, 11, 5.5);
  ctx.fill();
  ctx.stroke();

  // Rounded painted torso tunic (adapts to cultural outfit!)
  const ch = pose.chest;
  const hp = pose.hip;
  const outfit: OutfitStyle = actor.outfit ?? "none";
  const torsoGrad = ctx.createLinearGradient(ch.x - 20, ch.y, ch.x + 20, hp.y);
  if (outfit === "gulf") {
    torsoGrad.addColorStop(0, "#ffffff");
    torsoGrad.addColorStop(1, "#e2e8f0");
  } else if (outfit === "european") {
    torsoGrad.addColorStop(0, "#334155");
    torsoGrad.addColorStop(1, "#1e293b");
  } else if (outfit === "chinese") {
    torsoGrad.addColorStop(0, "#ef4444");
    torsoGrad.addColorStop(1, "#b91c1c");
  } else if (outfit === "african") {
    torsoGrad.addColorStop(0, "#10b981");
    torsoGrad.addColorStop(1, "#047857");
  } else {
    torsoGrad.addColorStop(0, shadeHex(outfitColor, 42));
    torsoGrad.addColorStop(1, shadeHex(outfitColor, -24));
  }

  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3;
  const hemY = outfit === "gulf" ? hp.y + 42 : outfit === "chinese" || outfit === "african" ? hp.y + 22 : hp.y + 8;
  ctx.beginPath();
  ctx.moveTo(ch.x - 19, ch.y - 4);
  ctx.quadraticCurveTo(ch.x, ch.y - 12, ch.x + 19, ch.y - 4);
  ctx.quadraticCurveTo(hp.x + 25, (ch.y + hemY) * 0.55, hp.x + (outfit === "gulf" ? 23 : 19), hemY);
  ctx.lineTo(hp.x - (outfit === "gulf" ? 23 : 19), hemY);
  ctx.quadraticCurveTo(hp.x - 25, (ch.y + hemY) * 0.55, ch.x - 19, ch.y - 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Outfit accent stripe
  if (outfit === "european") {
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.moveTo(ch.x - 5, ch.y - 4);
    ctx.lineTo(ch.x + 8, ch.y - 4);
    ctx.lineTo(ch.x + 2, ch.y + 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(ch.x + 0.5, ch.y - 2, 4.5, 21);
  } else if (outfit === "chinese" || outfit === "african") {
    ctx.fillStyle = "#facc15";
    ctx.fillRect(hp.x - 18, hp.y - 4, 36, 6);
  }

  // Front leg & arm
  drawTaperedSegment(ctx, pose.hip, pose.rKnee, limbW * 1.02, "#475569", ink, 2.6);
  drawTaperedSegment(ctx, pose.rKnee, pose.rFoot, limbW * 0.94, "#475569", ink, 2.6);
  ctx.fillStyle = "#334155";
  roundedRect(ctx, pose.rFoot.x - 7, pose.rFoot.y - 8, 24, 12, 6);
  ctx.fill();
  ctx.stroke();

  drawTaperedSegment(ctx, pose.chest, pose.rElbow, limbW * 0.94, outfitColor, ink, 2.6);
  drawTaperedSegment(ctx, pose.rElbow, pose.rHand, limbW * 0.85, skinColor, ink, 2.5);
  ctx.fillStyle = skinColor;
  ctx.beginPath();
  ctx.arc(pose.rHand.x, pose.rHand.y, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Pixar 2D Big Expressive Rounded Head
  const hr = 27;
  const hGrad = ctx.createRadialGradient(
    pose.head.x - 8,
    pose.head.y - 10,
    4,
    pose.head.x,
    pose.head.y,
    hr + 2
  );
  hGrad.addColorStop(0, "#ffe4cc");
  hGrad.addColorStop(0.65, skinColor);
  hGrad.addColorStop(1, "#dfaa82");
  ctx.fillStyle = hGrad;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(pose.head.x, pose.head.y, hr, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (alpha > 0.65) {
    const front = Boolean(pose.faceCamera);
    const gx = (pose.gazeX ?? 0) * 2.2;
    const gy = (pose.gazeY ?? 0) * 1.6;
    const blink = Math.max(0, Math.min(1, pose.blinkAmt ?? 0));
    const browLift = mouthOpen > 0.1 ? Math.min(3.2, mouthOpen * 3.4) : 0;
    ctx.save();
    if (front && pose.headTilt) {
      ctx.translate(pose.head.x, pose.head.y);
      ctx.rotate(pose.headTilt);
      ctx.translate(-pose.head.x, -pose.head.y);
    }

    // Subsurface rosy cheek blush
    ctx.fillStyle = "rgba(251, 113, 133, 0.36)";
    if (front) {
      ctx.beginPath();
      ctx.ellipse(pose.head.x - 13, pose.head.y + 7.5, 5.8, 3.6, 0, 0, Math.PI * 2);
      ctx.ellipse(pose.head.x + 13, pose.head.y + 7.5, 5.8, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(pose.head.x + 8, pose.head.y + 7, 7, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Big glossy Pixar 2D eyes
    const eyeY = pose.head.y - 3;
    const exp = actor.expression;
    if (actor.headStyle === "visor") {
      ctx.fillStyle = "#fbbf24";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      roundedRect(ctx, front ? pose.head.x - 14 : pose.head.x + 1, eyeY - 6, front ? 28 : 22, 11, 5);
      ctx.fill();
      ctx.stroke();
    } else {
      const baseEh = exp === "surprised" || exp === "scared" ? 7.8 : exp === "sad" ? 4.8 : 6.4;
      const eh = Math.max(0.8, baseEh * (1 - blink * 0.88));
      const eyeXs = front ? [-8.5, 8.5] : [4.5, 15.5];
      eyeXs.forEach((ox, idx) => {
        const ex = pose.head.x + ox;
        const ew = front ? 5.2 : idx === 1 ? 5.2 : 4.6;
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(ex, eyeY, ew, eh, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (blink < 0.7) {
          // Warm bright iris looking directly at camera when front=true
          const ix = front ? ex + gx : ex + 1.2;
          const iy = front ? eyeY + gy : eyeY + 0.5;
          ctx.fillStyle = "#0284c7";
          ctx.beginPath();
          ctx.arc(ix, iy, Math.min(3.1, eh * 0.65), 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#0f172a";
          ctx.beginPath();
          ctx.arc(front ? ix : ex + 1.5, front ? iy : eyeY + 0.6, Math.min(1.8, eh * 0.4), 0, Math.PI * 2);
          ctx.fill();
          // Dual sparkle catchlights
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(ix - 0.9, iy - 1.5, 1.25, 0, Math.PI * 2);
          ctx.arc(ix + 1.2, iy + 1.4, 0.65, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Soft sculpted eyebrows
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      if (front) {
        if (exp === "angry" || exp === "determined") {
          ctx.beginPath();
          ctx.moveTo(pose.head.x - 14, eyeY - 10 - browLift * 0.5);
          ctx.lineTo(pose.head.x - 3.5, eyeY - 7.5 - browLift * 0.4);
          ctx.moveTo(pose.head.x + 14, eyeY - 10 - browLift * 0.5);
          ctx.lineTo(pose.head.x + 3.5, eyeY - 7.5 - browLift * 0.4);
          ctx.stroke();
        } else if (exp === "sad" || exp === "scared") {
          ctx.beginPath();
          ctx.moveTo(pose.head.x - 14, eyeY - 7);
          ctx.lineTo(pose.head.x - 3.5, eyeY - 11.5);
          ctx.moveTo(pose.head.x + 14, eyeY - 7);
          ctx.lineTo(pose.head.x + 3.5, eyeY - 11.5);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(pose.head.x - 14, eyeY - 9.2 - browLift);
          ctx.quadraticCurveTo(pose.head.x - 8.5, eyeY - 13 - browLift, pose.head.x - 3, eyeY - 9.2 - browLift);
          ctx.moveTo(pose.head.x + 3, eyeY - 9.2 - browLift);
          ctx.quadraticCurveTo(pose.head.x + 8.5, eyeY - 13 - browLift, pose.head.x + 14, eyeY - 9.2 - browLift);
          ctx.stroke();
        }
      } else {
        ctx.beginPath();
        if (exp === "angry" || exp === "determined") {
          ctx.moveTo(pose.head.x + 1, eyeY - 10);
          ctx.lineTo(pose.head.x + 19, eyeY - 5.5);
        } else if (exp === "sad" || exp === "scared") {
          ctx.moveTo(pose.head.x + 1, eyeY - 5.5);
          ctx.lineTo(pose.head.x + 19, eyeY - 10.5);
        } else {
          ctx.moveTo(pose.head.x + 1, eyeY - 9);
          ctx.quadraticCurveTo(pose.head.x + 10, eyeY - 13, pose.head.x + 19, eyeY - 9);
        }
        ctx.stroke();
      }
    }

    // Expressive lip-sync mouth
    const mx = front ? pose.head.x : pose.head.x + 10.5;
    if (mouthOpen > 0.08) {
      ctx.fillStyle = "#7f1d1d";
      ctx.beginPath();
      ctx.ellipse(mx, pose.head.y + 11, 6.2, Math.max(2, mouthOpen * 6.5), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fb7185";
      ctx.beginPath();
      ctx.ellipse(mx, pose.head.y + 13, 3.6, Math.max(1, mouthOpen * 2.2), 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (exp === "sad" || exp === "scared" || exp === "angry") {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.arc(front ? pose.head.x : pose.head.x + 10, pose.head.y + 16.5, 5.8, 1.15 * Math.PI, 1.85 * Math.PI);
      ctx.stroke();
    } else {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(front ? pose.head.x : pose.head.x + 9.5, pose.head.y + 7.5, 7, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    }

    ctx.restore();
    drawCulturalHeadgear(ctx, pose.head, hr, actor, ink, "pixar_2d");
  }

  ctx.restore();
}

/* =========================================================================
 *  5. CHARACTER RENDERER: STUDIO GHIBLI (Hand-painted Ink & Watercolor)
 * ========================================================================= */

export function drawGhibliCharacter(
  ctx: CanvasRenderingContext2D,
  actor: StylizedActorData,
  pose: StylizedPoseJoints,
  cx: number,
  groundY: number,
  alpha: number,
  unitScale: number,
  mouthOpen = 0
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, groundY);
  const sc = actor.scale * unitScale;
  const front = Boolean(pose.faceCamera);
  ctx.scale(front ? sc : actor.facingRight ? sc : -sc, sc);
  if (pose.spinRad !== 0) {
    ctx.translate(pose.hip.x, pose.hip.y);
    ctx.rotate(pose.spinRad);
    ctx.translate(-pose.hip.x, -pose.hip.y);
  }

  const ink = "#2d241e";
  // Soften colors into Ghibli watercolor gouache tones
  const baseColor = safeOutfitColor(actor.color, "#3f8f72");
  const skinColor = "#fae5d3";
  const pantsColor = "#5a4e43";
  const limbW = 12;

  // Back arm & leg
  drawTaperedSegment(ctx, pose.chest, pose.lElbow, limbW * 0.9, shadeHex(baseColor, -14), ink, 1.8);
  drawTaperedSegment(ctx, pose.lElbow, pose.lHand, limbW * 0.8, shadeHex(skinColor, -10), ink, 1.7);
  drawTaperedSegment(ctx, pose.hip, pose.lKnee, limbW * 0.95, pantsColor, ink, 1.8);
  drawTaperedSegment(ctx, pose.lKnee, pose.lFoot, limbW * 0.9, pantsColor, ink, 1.8);
  ctx.fillStyle = "#5c3d2e";
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.8;
  roundedRect(ctx, pose.lFoot.x - 6, pose.lFoot.y - 7, 19, 9, 4);
  ctx.fill();
  ctx.stroke();

  // Hand-drawn flowing Ghibli tunic / coat
  const ch = pose.chest;
  const hp = pose.hip;
  const outfit: OutfitStyle = actor.outfit ?? "none";
  const tunicColor =
    outfit === "gulf"
      ? "#faf6ee"
      : outfit === "european"
      ? "#4a5568"
      : outfit === "chinese"
      ? "#a83838"
      : outfit === "african"
      ? "#2f7d64"
      : baseColor;

  ctx.fillStyle = tunicColor;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ch.x - 16, ch.y - 4);
  ctx.lineTo(ch.x + 16, ch.y - 4);
  ctx.quadraticCurveTo(hp.x + 26, hp.y + 8, hp.x + (outfit === "gulf" ? 24 : 22), hp.y + (outfit === "gulf" ? 42 : 24));
  ctx.lineTo(hp.x - (outfit === "gulf" ? 24 : 22), hp.y + (outfit === "gulf" ? 42 : 24));
  ctx.quadraticCurveTo(hp.x - 26, hp.y + 8, ch.x - 16, ch.y - 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Iconic Ghibli fluttering neck scarf accent
  ctx.fillStyle = "#d95b43";
  roundedRect(ctx, ch.x - 14, ch.y - 9, 28, 7.5, 3.5);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(ch.x - 10, ch.y - 3);
  ctx.quadraticCurveTo(ch.x - 28, ch.y + 4, ch.x - 32, ch.y + 18);
  ctx.lineTo(ch.x - 22, ch.y + 20);
  ctx.quadraticCurveTo(ch.x - 16, ch.y + 8, ch.x - 4, ch.y - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Front leg & arm
  drawTaperedSegment(ctx, pose.hip, pose.rKnee, limbW, "#6b5d4f", ink, 1.8);
  drawTaperedSegment(ctx, pose.rKnee, pose.rFoot, limbW * 0.9, "#6b5d4f", ink, 1.8);
  ctx.fillStyle = "#6f4b38";
  roundedRect(ctx, pose.rFoot.x - 6, pose.rFoot.y - 7, 21, 10, 4.5);
  ctx.fill();
  ctx.stroke();

  drawTaperedSegment(ctx, pose.chest, pose.rElbow, limbW * 0.92, tunicColor, ink, 1.8);
  drawTaperedSegment(ctx, pose.rElbow, pose.rHand, limbW * 0.82, skinColor, ink, 1.7);
  ctx.fillStyle = skinColor;
  ctx.beginPath();
  ctx.arc(pose.rHand.x, pose.rHand.y, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Delicate Ghibli Anime Head
  const hr = 24;
  ctx.fillStyle = skinColor;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(pose.head.x, pose.head.y, hr, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (alpha > 0.65) {
    const front = Boolean(pose.faceCamera);
    const gx = (pose.gazeX ?? 0) * 1.4;
    const gy = (pose.gazeY ?? 0) * 1.1;
    const blink = Math.max(0, Math.min(1, pose.blinkAmt ?? 0));
    const browLift = mouthOpen > 0.1 ? Math.min(2.4, mouthOpen * 2.6) : 0;
    ctx.save();
    if (front && pose.headTilt) {
      ctx.translate(pose.head.x, pose.head.y);
      ctx.rotate(pose.headTilt);
      ctx.translate(-pose.head.x, -pose.head.y);
    }

    // Soft painted peach cheek ovals
    ctx.fillStyle = "rgba(235, 130, 120, 0.34)";
    if (front) {
      ctx.beginPath();
      ctx.ellipse(pose.head.x - 12, pose.head.y + 6, 4.8, 2.8, 0, 0, Math.PI * 2);
      ctx.ellipse(pose.head.x + 12, pose.head.y + 6, 4.8, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(pose.head.x + 8, pose.head.y + 6, 5.5, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gentle anime eyes with delicate catchlight
    const eyeY = pose.head.y - 2;
    const exp = actor.expression;
    if (actor.headStyle === "visor") {
      ctx.fillStyle = "#fcd34d";
      roundedRect(ctx, front ? pose.head.x - 12 : pose.head.x + 2, eyeY - 5, front ? 24 : 18, 9, 4);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = ink;
      const baseEh = exp === "surprised" || exp === "scared" ? 5.6 : exp === "sad" ? 3.2 : 4.2;
      const eh = Math.max(0.7, baseEh * (1 - blink * 0.88));
      const eyeXs = front ? [-7.5, 7.5] : [6, 15];
      eyeXs.forEach((ox) => {
        const ex = pose.head.x + ox + (front ? gx : 0);
        const ey = eyeY + (front ? gy : 0);
        ctx.beginPath();
        ctx.ellipse(ex, ey, 2.7, eh, 0, 0, Math.PI * 2);
        ctx.fill();
        if (blink < 0.7) {
          ctx.fillStyle = "#fffaf0";
          ctx.beginPath();
          ctx.arc(ex - 0.7, ey - eh * 0.35, 1.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = ink;
        }
      });
      // Soft eyebrow strokes
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (front) {
        if (exp === "angry" || exp === "determined") {
          ctx.moveTo(pose.head.x - 12, eyeY - 8 - browLift * 0.5);
          ctx.lineTo(pose.head.x - 3, eyeY - 6 - browLift * 0.3);
          ctx.moveTo(pose.head.x + 12, eyeY - 8 - browLift * 0.5);
          ctx.lineTo(pose.head.x + 3, eyeY - 6 - browLift * 0.3);
        } else if (exp === "sad" || exp === "scared") {
          ctx.moveTo(pose.head.x - 12, eyeY - 5);
          ctx.lineTo(pose.head.x - 3, eyeY - 8.5);
          ctx.moveTo(pose.head.x + 12, eyeY - 5);
          ctx.lineTo(pose.head.x + 3, eyeY - 8.5);
        } else {
          ctx.moveTo(pose.head.x - 12, eyeY - 7.5 - browLift);
          ctx.quadraticCurveTo(pose.head.x - 7.5, eyeY - 10.2 - browLift, pose.head.x - 3, eyeY - 7.5 - browLift);
          ctx.moveTo(pose.head.x + 3, eyeY - 7.5 - browLift);
          ctx.quadraticCurveTo(pose.head.x + 7.5, eyeY - 10.2 - browLift, pose.head.x + 12, eyeY - 7.5 - browLift);
        }
      } else {
        if (exp === "angry" || exp === "determined") {
          ctx.moveTo(pose.head.x + 3, eyeY - 8);
          ctx.lineTo(pose.head.x + 17, eyeY - 5);
        } else if (exp === "sad" || exp === "scared") {
          ctx.moveTo(pose.head.x + 3, eyeY - 5);
          ctx.lineTo(pose.head.x + 17, eyeY - 8.5);
        } else {
          ctx.moveTo(pose.head.x + 3, eyeY - 7.5);
          ctx.quadraticCurveTo(pose.head.x + 10, eyeY - 10, pose.head.x + 17, eyeY - 7.5);
        }
      }
      ctx.stroke();
    }

    // Mouth / lip-sync
    const mx = front ? pose.head.x : pose.head.x + 10.5;
    if (mouthOpen > 0.08) {
      ctx.fillStyle = "#7c2d12";
      ctx.beginPath();
      ctx.ellipse(mx, pose.head.y + 9.5, 4.4, Math.max(1.5, mouthOpen * 5.2), 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (exp === "sad" || exp === "scared" || exp === "angry") {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.arc(mx, pose.head.y + 13.5, 4.2, 1.15 * Math.PI, 1.85 * Math.PI);
      ctx.stroke();
    } else {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(front ? pose.head.x : pose.head.x + 10, pose.head.y + 6.5, 5, 0.14 * Math.PI, 0.86 * Math.PI);
      ctx.stroke();
    }
    ctx.restore();

    drawCulturalHeadgear(ctx, pose.head, hr, actor, ink, "ghibli");
  }

  ctx.restore();
}

/* =========================================================================
 *  6. CHARACTER RENDERER: LEGO MINIFIGURE (Glossy ABS Plastic + Studs)
 * ========================================================================= */

export function drawLegoCharacter(
  ctx: CanvasRenderingContext2D,
  actor: StylizedActorData,
  pose: StylizedPoseJoints,
  cx: number,
  groundY: number,
  alpha: number,
  unitScale: number,
  mouthOpen = 0
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, groundY);
  const sc = actor.scale * unitScale;
  const front = Boolean(pose.faceCamera);
  ctx.scale(front ? sc : actor.facingRight ? sc : -sc, sc);
  if (pose.spinRad !== 0) {
    ctx.translate(pose.hip.x, pose.hip.y);
    ctx.rotate(pose.spinRad);
    ctx.translate(-pose.hip.x, -pose.hip.y);
  }

  const ink = "#1e293b";
  const yellow = "#facc15";
  const torsoBase = safeOutfitColor(actor.color, "#ef4444");
  const legColor = actor.outfit === "gulf" ? "#f1f5f9" : "#1d4ed8";

  // Helper: Iconic C-Shaped LEGO Plastic Claw Hand
  const drawLegoClaw = (p: StylizedVec2, angle: number) => {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(angle);
    ctx.fillStyle = yellow;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, 0.35 * Math.PI, 1.65 * Math.PI);
    ctx.lineTo(3, -5);
    ctx.arc(0, 0, 5.2, 1.5 * Math.PI, 0.5 * Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  // Back LEGO Arm (blocky plastic sleeve)
  drawTaperedSegment(ctx, pose.chest, pose.lElbow, 13, shadeHex(torsoBase, -22), ink, 2);
  drawTaperedSegment(ctx, pose.lElbow, pose.lHand, 12, shadeHex(torsoBase, -18), ink, 2);
  drawLegoClaw(pose.lHand, Math.atan2(pose.lHand.y - pose.lElbow.y, pose.lHand.x - pose.lElbow.x));

  // Back Rectangular LEGO Leg
  const drawBlockLeg = (hip: StylizedVec2, knee: StylizedVec2, foot: StylizedVec2, color: string) => {
    const legAngle = Math.atan2(foot.x - hip.x, Math.max(12, foot.y - hip.y));
    ctx.save();
    ctx.translate(hip.x, hip.y + 4);
    ctx.rotate(-legAngle * 0.55);
    ctx.fillStyle = color;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    const len = Math.max(38, Math.hypot(foot.x - hip.x, foot.y - hip.y) * 0.92);
    roundedRect(ctx, -9, 0, 18, len, 2);
    ctx.fill();
    ctx.stroke();
    // Foot toe brick block
    roundedRect(ctx, -9, len - 11, 24, 11, 2);
    ctx.fill();
    ctx.stroke();
    // Plastic highlight strip
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.fillRect(-6, 3, 4, len - 16);
    ctx.restore();
    void knee;
  };
  drawBlockLeg(pose.hip, pose.lKnee, pose.lFoot, shadeHex(legColor, -24));

  // Waist / Hip Connector Brick
  const ch = pose.chest;
  const hp = pose.hip;
  ctx.fillStyle = legColor;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  roundedRect(ctx, hp.x - 20, hp.y - 4, 40, 12, 2);
  ctx.fill();
  ctx.stroke();

  // Authentic Trapezoidal LEGO Plastic Torso
  const outfit: OutfitStyle = actor.outfit ?? "none";
  const tColor =
    outfit === "gulf"
      ? "#f8fafc"
      : outfit === "european"
      ? "#1e293b"
      : outfit === "chinese"
      ? "#dc2626"
      : outfit === "african"
      ? "#059669"
      : torsoBase;

  ctx.fillStyle = tColor;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(ch.x - 19, ch.y - 6);
  ctx.lineTo(ch.x + 19, ch.y - 6);
  ctx.lineTo(hp.x + 25, hp.y - 2);
  ctx.lineTo(hp.x - 25, hp.y - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glossy ABS plastic specular highlight on torso
  ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
  ctx.beginPath();
  ctx.moveTo(ch.x - 14, ch.y - 3);
  ctx.lineTo(ch.x - 5, ch.y - 3);
  ctx.lineTo(hp.x - 8, hp.y - 5);
  ctx.lineTo(hp.x - 18, hp.y - 5);
  ctx.closePath();
  ctx.fill();

  // Printed graphic stripe on Lego chest
  if (outfit === "european") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(ch.x - 5, ch.y - 5, 11, 20);
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(ch.x - 1, ch.y - 4, 4, 24);
  } else if (outfit === "chinese" || outfit === "african") {
    ctx.fillStyle = "#facc15";
    ctx.fillRect(hp.x - 22, hp.y - 10, 44, 6);
  } else if (outfit === "gulf") {
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ch.x + 2, ch.y - 5);
    ctx.lineTo(ch.x + 2, ch.y + 18);
    ctx.stroke();
  }

  // Front Rectangular LEGO Leg
  drawBlockLeg(pose.hip, pose.rKnee, pose.rFoot, legColor);

  // Front LEGO Arm + C-Claw Hand
  drawTaperedSegment(ctx, pose.chest, pose.rElbow, 13.5, tColor, ink, 2);
  drawTaperedSegment(ctx, pose.rElbow, pose.rHand, 12.5, tColor, ink, 2);
  drawLegoClaw(pose.rHand, Math.atan2(pose.rHand.y - pose.rElbow.y, pose.rHand.x - pose.rElbow.x));

  // Neck connector peg
  ctx.fillStyle = yellow;
  ctx.fillRect(pose.head.x - 8, pose.head.y + 16, 16, 9);

  // Classic LEGO Cylindrical Plastic Head (with top stud knob!)
  const hw = 44;
  const hh = 38;
  const hx = pose.head.x - hw * 0.5;
  const hy = pose.head.y - hh * 0.52;

  // Top cylindrical stud peg (if no hat/crown/outfit headwear covers it)
  if (actor.headStyle === "classic" && (actor.outfit ?? "none") === "none") {
    ctx.fillStyle = "#eab308";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    roundedRect(ctx, pose.head.x - 10, hy - 11, 20, 12, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(pose.head.x - 7, hy - 9, 4, 8);
  }

  const headG = ctx.createLinearGradient(hx, hy, hx + hw, hy);
  headG.addColorStop(0, "#ca8a04");
  headG.addColorStop(0.28, "#facc15");
  headG.addColorStop(0.55, "#fef08a");
  headG.addColorStop(0.85, "#facc15");
  headG.addColorStop(1, "#a16207");

  ctx.fillStyle = headG;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.4;
  roundedRect(ctx, hx, hy, hw, hh, 11);
  ctx.fill();
  ctx.stroke();

  if (alpha > 0.65) {
    const front = Boolean(pose.faceCamera);
    const gx = (pose.gazeX ?? 0) * 1.4;
    const gy = (pose.gazeY ?? 0) * 1.0;
    const blink = Math.max(0, Math.min(1, pose.blinkAmt ?? 0));
    const browLift = mouthOpen > 0.1 ? Math.min(2.2, mouthOpen * 2.4) : 0;
    // Glossy left specular bar on plastic head
    ctx.fillStyle = "rgba(255,255,255,0.48)";
    roundedRect(ctx, hx + 6, hy + 5, 5, hh - 11, 2.5);
    ctx.fill();

    // Printed classic LEGO face
    const eyeY = pose.head.y - 4;
    const exp = actor.expression;
    if (actor.headStyle === "visor") {
      ctx.fillStyle = "#0ea5e9";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      roundedRect(ctx, front ? pose.head.x - 12 : pose.head.x - 1, eyeY - 6, front ? 24 : 21, 10, 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = "#0f172a";
      const baseEh = exp === "surprised" || exp === "scared" ? 4.4 : 3.4;
      const eh = Math.max(0.6, baseEh * (1 - blink * 0.88));
      const eyeXs = front ? [-7.5, 7.5] : [3, 14];
      eyeXs.forEach((ox) => {
        const ex = pose.head.x + ox + (front ? gx : 0);
        const ey = eyeY + (front ? gy : 0);
        ctx.beginPath();
        ctx.ellipse(ex, ey, 2.9, eh, 0, 0, Math.PI * 2);
        ctx.fill();
        if (blink < 0.7) {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(ex - 0.8, ey - 1.2, 1.0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#0f172a";
        }
      });
      // Printed brows
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      if (front) {
        if (exp === "angry" || exp === "determined") {
          ctx.moveTo(pose.head.x - 12, eyeY - 8 - browLift * 0.4);
          ctx.lineTo(pose.head.x - 3, eyeY - 6 - browLift * 0.3);
          ctx.moveTo(pose.head.x + 12, eyeY - 8 - browLift * 0.4);
          ctx.lineTo(pose.head.x + 3, eyeY - 6 - browLift * 0.3);
        } else if (exp === "sad" || exp === "scared") {
          ctx.moveTo(pose.head.x - 12, eyeY - 5);
          ctx.lineTo(pose.head.x - 3, eyeY - 8.5);
          ctx.moveTo(pose.head.x + 12, eyeY - 5);
          ctx.lineTo(pose.head.x + 3, eyeY - 8.5);
        } else {
          ctx.moveTo(pose.head.x - 12, eyeY - 7.5 - browLift);
          ctx.quadraticCurveTo(pose.head.x - 7.5, eyeY - 10.5 - browLift, pose.head.x - 3, eyeY - 7.5 - browLift);
          ctx.moveTo(pose.head.x + 3, eyeY - 7.5 - browLift);
          ctx.quadraticCurveTo(pose.head.x + 7.5, eyeY - 10.5 - browLift, pose.head.x + 12, eyeY - 7.5 - browLift);
        }
      } else {
        if (exp === "angry" || exp === "determined") {
          ctx.moveTo(pose.head.x + 0, eyeY - 8);
          ctx.lineTo(pose.head.x + 17, eyeY - 5);
        } else if (exp === "sad" || exp === "scared") {
          ctx.moveTo(pose.head.x + 0, eyeY - 5);
          ctx.lineTo(pose.head.x + 17, eyeY - 8.5);
        } else {
          ctx.moveTo(pose.head.x + 1, eyeY - 7.5);
          ctx.quadraticCurveTo(pose.head.x + 8.5, eyeY - 10.5, pose.head.x + 16, eyeY - 7.5);
        }
      }
      ctx.stroke();
    }

    // Printed smile / lip-sync mouth
    const mx = front ? pose.head.x : pose.head.x + 8.5;
    if (mouthOpen > 0.08) {
      ctx.fillStyle = "#0f172a";
      roundedRect(
        ctx,
        front ? pose.head.x - 6.5 : pose.head.x + 2,
        pose.head.y + 5,
        13,
        Math.max(4, mouthOpen * 10),
        3
      );
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(front ? pose.head.x - 4.5 : pose.head.x + 4, pose.head.y + 5.5, 9, 2.2);
    } else if (exp === "sad" || exp === "scared" || exp === "angry") {
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(mx, pose.head.y + 14, 5.5, 1.15 * Math.PI, 1.85 * Math.PI);
      ctx.stroke();
    } else {
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(mx, pose.head.y + 5, 6.2, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    }

    drawCulturalHeadgear(ctx, pose.head, hh * 0.52, actor, ink, "lego");
  }

  ctx.restore();
}
