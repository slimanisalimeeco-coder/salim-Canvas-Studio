// Deterministic Explainer Video Engine modeled on https://github.com/doorlessai/explainer-video (MIT)
// Implements: 5 opening hook formulas, 8 pure-code deterministic visual structures,
// 14 procedural WebAudio Foley cues, Dual-Aspect native 16:9/9:16 layout, ReadCheck QA,
// Thumbnail Lab SVG generation, SRT export, and standalone deterministic HTML export.

import {
  DOORLESS_FOLEY_CUES,
  DoorlessFoleyCue,
  DoorlessStyleTemplate,
} from "../data/doorlessStylesCatalog";

export type ExplainerAspect = "16:9" | "9:16";

export type HookFormulaId =
  | "price_paradox"
  | "divergence_gap"
  | "myth_redaction"
  | "scale_shock"
  | "chokepoint_zoom";

export type VisualStructureId =
  | "flow_pipeline"
  | "split_compare"
  | "line_chart"
  | "market_chart"
  | "map_arc"
  | "iso_stack"
  | "terminal_cli"
  | "rng_buckets";

export interface HookFormulaMeta {
  id: HookFormulaId;
  labelEn: string;
  labelAr: string;
  templateEn: string;
  templateAr: string;
  recommendedFoley: DoorlessFoleyCue;
  recommendedVisual: VisualStructureId;
}

export const HOOK_FORMULAS: HookFormulaMeta[] = [
  {
    id: "price_paradox",
    labelEn: "Price Paradox",
    labelAr: "مفارقة السعر",
    templateEn: "Why does it cost pennies to make — yet sell for thousands?",
    templateAr: "لماذا يكلف صنعه القليل — ويُباع بآلاف الدولارات؟",
    recommendedFoley: "stamp",
    recommendedVisual: "split_compare",
  },
  {
    id: "divergence_gap",
    labelEn: "Divergence Gap",
    labelAr: "فجوة التباعد",
    templateEn: "Both paths started identical. Then one line broke away.",
    templateAr: "بدأ المساران متطابقين تماماً — ثم انفجر أحدهما صعوداً.",
    recommendedFoley: "riser",
    recommendedVisual: "line_chart",
  },
  {
    id: "myth_redaction",
    labelEn: "Myth Redaction",
    labelAr: "تصحيح الأسطورة",
    templateEn: "Everyone repeats the headline — and misses the real cause.",
    templateAr: "الجميع يكرر العنوان الشائع — ويتجاهل السبب الحقيقي.",
    recommendedFoley: "marker",
    recommendedVisual: "terminal_cli",
  },
  {
    id: "scale_shock",
    labelEn: "Scale Shock",
    labelAr: "صدمة الحجم",
    templateEn: "Every single second, 120 signals fight for one outcome.",
    templateAr: "في كل ثانية تتنافس 120 إشارة على نتيجة واحدة حاسمة.",
    recommendedFoley: "sub_drop",
    recommendedVisual: "rng_buckets",
  },
  {
    id: "chokepoint_zoom",
    labelEn: "Chokepoint Zoom",
    labelAr: "نقطة الاختناق",
    templateEn: "Zoom out 1,000 miles: the entire network hinges on one node.",
    templateAr: "ابتعد ألف ميل: الشبكة بأكملها تتوقف عند عقدة واحدة.",
    recommendedFoley: "radar_ping",
    recommendedVisual: "map_arc",
  },
];

export interface VisualStructureMeta {
  id: VisualStructureId;
  labelEn: string;
  labelAr: string;
  descEn: string;
}

export const VISUAL_STRUCTURES: VisualStructureMeta[] = [
  { id: "flow_pipeline", labelEn: "Flow Pipeline", labelAr: "مسار التدفق", descEn: "Cause → Effect nodes & data pulses" },
  { id: "split_compare", labelEn: "Before / After Split", labelAr: "مقارنة قبل/بعد", descEn: "Dual contrasting columns with wipe" },
  { id: "line_chart", labelEn: "Trend Line Chart", labelAr: "مخطط المسار", descEn: "Growth / crash curve with milestone" },
  { id: "market_chart", labelEn: "Donut & Candles", labelAr: "دائري وشموع", descEn: "Allocation ring + market candles" },
  { id: "map_arc", labelEn: "Map Route Arcs", labelAr: "خريطة ومسارات", descEn: "Geo vector grid + route arcs" },
  { id: "iso_stack", labelEn: "2.5D Iso Stack", labelAr: "طبقات أيزومترية", descEn: "Exploded isometric architecture" },
  { id: "terminal_cli", labelEn: "Terminal / CLI", labelAr: "شاشة الطرفية", descEn: "Deterministic code & log window" },
  { id: "rng_buckets", labelEn: "120-Dot Sim", labelAr: "محاكاة 120 نقطة", descEn: "Seeded probability bucket drops" },
];

export interface ExplainerBeat {
  id: string;
  title: string;
  caption: string;
  narration: string;
  durationSec: number;
  visual: VisualStructureId;
  foley: DoorlessFoleyCue;
  metricBadge: string;
  accentNote: string;
}

export interface ExplainerProject {
  id: string;
  title: string;
  topic: string;
  lang: "en" | "ar";
  styleId: string;
  aspect: ExplainerAspect;
  hookFormula: HookFormulaId;
  seed: number;
  beats: ExplainerBeat[];
}

export interface ReadCheckItem {
  id: string;
  aspect: "16:9" | "9:16" | "both";
  status: "pass" | "warn" | "fail";
  labelEn: string;
  labelAr: string;
  detailEn: string;
  detailAr: string;
}

// ── Seeded Deterministic PRNG (Mulberry32) ──────────────────────────────────
export function createRng(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── Color / Contrast Utilities ──────────────────────────────────────────────
function hexToRgb(hex: string): [number, number, number] {
  const clean = (hex || "#111827").replace(/[^0-9a-fA-F]/g, "");
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  const num = parseInt(clean.padEnd(6, "0").slice(0, 6), 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

export interface StyleThemeColors {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  accent2: string;
  isLight: boolean;
}

export function resolveStyleTheme(style: DoorlessStyleTemplate): StyleThemeColors {
  const p = style.palette.length >= 2 ? style.palette : ["#0B1120", "#1E293B", "#38BDF8", "#F59E0B", "#F8FAFC"];
  const bg = p[0];
  const bgLum = relativeLuminance(bg);
  const isLight = bgLum > 0.45;

  // Pick surface with slight separation from bg
  const surface = p[1] && contrastRatio(bg, p[1]) < 4.5 ? p[1] : isLight ? "#FFFFFF" : "#111827";

  // Pick highest-contrast ink from palette or fallback to crisp black/white
  let bestInk = isLight ? "#111827" : "#F8FAFC";
  let bestRatio = contrastRatio(bg, bestInk);
  for (const c of p) {
    const r = contrastRatio(bg, c);
    if (r >= 6.5 && r > bestRatio) {
      bestInk = c;
      bestRatio = r;
    }
  }
  const muted = isLight ? "rgba(17,24,39,0.68)" : "rgba(241,245,249,0.72)";

  // Pick vibrant accent colors
  const accentCandidates = p.slice(2).filter((c) => contrastRatio(bg, c) >= 2.2);
  const accent = accentCandidates[0] || p[2] || (isLight ? "#2563EB" : "#38BDF8");
  const accent2 = accentCandidates[1] || p[3] || (isLight ? "#D97706" : "#F59E0B");

  return { bg, surface, ink: bestInk, muted, accent, accent2, isLight };
}

function easeOutCubic(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - t, 3);
}

function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function wrapTextLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = (text || "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = `${current} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) break;
    }
  }
  lines.push(current);
  return lines.slice(0, maxLines);
}

// ── Pick smart visual structure based on style station ──────────────────────
export function inferVisualForStyle(style: DoorlessStyleTemplate, idx: number): VisualStructureId {
  const st = style.station;
  if (st === "01-product-launch") return (["iso_stack", "terminal_cli", "flow_pipeline", "split_compare"] as VisualStructureId[])[idx % 4];
  if (st === "02-viral-shorts") return (["split_compare", "rng_buckets", "line_chart", "flow_pipeline"] as VisualStructureId[])[idx % 4];
  if (st === "03-ai-tech") return (["terminal_cli", "flow_pipeline", "iso_stack", "rng_buckets"] as VisualStructureId[])[idx % 4];
  if (st === "04-documentary") return (["map_arc", "split_compare", "line_chart", "flow_pipeline"] as VisualStructureId[])[idx % 4];
  if (st === "05-finance-maps") return (["market_chart", "line_chart", "map_arc", "rng_buckets"] as VisualStructureId[])[idx % 4];
  if (st === "06-science-3d") return (["rng_buckets", "iso_stack", "flow_pipeline", "line_chart"] as VisualStructureId[])[idx % 4];
  if (st === "07-courses-books") return (["flow_pipeline", "split_compare", "line_chart", "iso_stack"] as VisualStructureId[])[idx % 4];
  return (["split_compare", "market_chart", "flow_pipeline", "iso_stack"] as VisualStructureId[])[idx % 4];
}

export function createDefaultExplainerProject(style: DoorlessStyleTemplate, lang: "en" | "ar" = "en"): ExplainerProject {
  const isAr = lang === "ar";
  const hook = HOOK_FORMULAS[0];
  const baseVisuals: VisualStructureId[] = [0, 1, 2, 3, 4].map((i) => inferVisualForStyle(style, i));
  const foleys: DoorlessFoleyCue[] = ["stamp", "whoosh", "data_tick", "radar_ping", "chime"];

  const beats: ExplainerBeat[] = isAr
    ? [
        {
          id: "b1",
          title: style.demoTitle || style.title,
          caption: hook.templateAr,
          narration: "لماذا تنجح بعض الأنظمة بينما تتوقف أنظمة أخرى عند أول اختبار؟ دعنا نفكك الآلية خطوة بخطوة.",
          durationSec: 4.5,
          visual: baseVisuals[0],
          foley: foleys[0],
          metricBadge: "01 · HOOK",
          accentNote: "3.5s RETENTION",
        },
        {
          id: "b2",
          title: "المدخلات التي يغفلها الجميع",
          caption: "ثلاث إشارات صغيرة تغيّر المنحنى بالكامل.",
          narration: "عندما نربط البيانات المصدرية بالتحليل الدقيق تظهر الأنماط المخفية التي لا تراها العين المجردة.",
          durationSec: 4.5,
          visual: baseVisuals[1],
          foley: foleys[1],
          metricBadge: "+3.4×",
          accentNote: "SIGNAL FLOW",
        },
        {
          id: "b3",
          title: "لحظة التحول في البيانات",
          caption: "نقطة الانفصال بين النمو المستمر والتراجع.",
          narration: "هذا الرسم الحتمي يوضح اللحظة الدقيقة التي تجاوز فيها النظام حاجز الكفاءة وأصبح ذاتي التوسع.",
          durationSec: 5.0,
          visual: baseVisuals[2],
          foley: foleys[2],
          metricBadge: "94.2%",
          accentNote: "INFLECTION",
        },
        {
          id: "b4",
          title: "خريطة الاختناق العالمية",
          caption: "عقدة واحدة تتحكم في سرعة التدفق بأكمله.",
          narration: "عبر المسارات الجغرافية نرى أين تتكدس الموارد وكيف يؤدي تحسين عقدة واحدة إلى مضاعفة الإنتاجية.",
          durationSec: 4.5,
          visual: baseVisuals[3],
          foley: foleys[3],
          metricBadge: "12 NODES",
          accentNote: "CHOKEPOINT",
        },
        {
          id: "b5",
          title: "القاعدة العملية",
          caption: "ابدأ بالبنية الواضحة ثم دع الأرقام تقود القرار.",
          narration: "الخلاصة واضحة: وضوح البصرية مع إيقاع سردي منضبط يصنع فيديو يشاهده الجمهور حتى الثانية الأخيرة.",
          durationSec: 4.0,
          visual: baseVisuals[4],
          foley: foleys[4],
          metricBadge: "TAKEAWAY",
          accentNote: "DUAL-ASPECT READY",
        },
      ]
    : [
        {
          id: "b1",
          title: style.demoTitle || style.title,
          caption: hook.templateEn,
          narration: "Why do a few systems compound effortlessly while most stall on day one? Let's trace the real mechanism.",
          durationSec: 4.5,
          visual: baseVisuals[0],
          foley: foleys[0],
          metricBadge: "01 · HOOK",
          accentNote: "3.5s RETENTION",
        },
        {
          id: "b2",
          title: "The Hidden Signal Chain",
          caption: "Three quiet inputs reshape the entire outcome.",
          narration: "When we map each input stage cleanly, hidden leverage jumps out immediately on screen.",
          durationSec: 4.5,
          visual: baseVisuals[1],
          foley: foleys[1],
          metricBadge: "+3.4×",
          accentNote: "SIGNAL FLOW",
        },
        {
          id: "b3",
          title: "The Divergence Moment",
          caption: "Where compounding finally breaks free from linear drag.",
          narration: "Watch the deterministic curve: after crossing this threshold, every unit of effort returns double.",
          durationSec: 5.0,
          visual: baseVisuals[2],
          foley: foleys[2],
          metricBadge: "94.2%",
          accentNote: "INFLECTION",
        },
        {
          id: "b4",
          title: "One Node Controls the Flow",
          caption: "Zoom out 1,000 miles to see the real chokepoint.",
          narration: "Across the network map, capacity clusters around a single junction that sets the ceiling for everything else.",
          durationSec: 4.5,
          visual: baseVisuals[3],
          foley: foleys[3],
          metricBadge: "12 NODES",
          accentNote: "CHOKEPOINT",
        },
        {
          id: "b5",
          title: "The Rule to Remember",
          caption: "Clear structure + disciplined pacing beats noisy hype.",
          narration: "Pair a deterministic visual frame with a tight hook and your explainer earns attention right to the end.",
          durationSec: 4.0,
          visual: baseVisuals[4],
          foley: foleys[4],
          metricBadge: "TAKEAWAY",
          accentNote: "DUAL-ASPECT READY",
        },
      ];

  return {
    id: `exp_${style.id}_${lang}`,
    title: isAr ? `شرح: ${style.title}` : `Explainer: ${style.title}`,
    topic: style.tagline,
    lang,
    styleId: style.id,
    aspect: "16:9",
    hookFormula: "price_paradox",
    seed: hashString(style.id),
    beats,
  };
}

export function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) || 42;
}

// ── 8 Pure-Code Deterministic Visual Structures ─────────────────────────────
function drawVisualStructure(
  ctx: CanvasRenderingContext2D,
  structure: VisualStructureId,
  box: { x: number; y: number; w: number; h: number },
  progress: number, // 0..1 within beat
  tGlobal: number,
  seed: number,
  theme: StyleThemeColors,
  isAr: boolean,
  metricBadge: string
) {
  const { x, y, w, h } = box;
  const rng = createRng(seed);
  const p = easeOutCubic(Math.min(1, progress * 1.45));

  ctx.save();
  // Frame backing card
  drawRoundedRect(ctx, x, y, w, h, Math.min(20, w * 0.03));
  ctx.fillStyle = theme.isLight ? "rgba(255,255,255,0.72)" : "rgba(15,23,42,0.62)";
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = theme.isLight ? "rgba(15,23,42,0.14)" : "rgba(255,255,255,0.14)";
  ctx.stroke();

  const pad = Math.min(w, h) * 0.08;
  const ix = x + pad;
  const iy = y + pad;
  const iw = w - pad * 2;
  const ih = h - pad * 2;

  if (structure === "flow_pipeline") {
    const labels = isAr ? ["مدخلات", "معالجة", "قرار", "تأثير"] : ["INPUT", "MODEL", "SIGNAL", "SCALE"];
    const nodeCount = 4;
    const vertical = ih > iw * 1.05;
    const nodeW = vertical ? iw * 0.72 : iw / (nodeCount * 1.38);
    const nodeH = vertical ? ih / (nodeCount * 1.65) : ih * 0.42;

    const pts = labels.map((_, idx) => {
      if (vertical) {
        const cy = iy + (ih / (nodeCount - 1 || 1)) * idx * 0.78 + ih * 0.11;
        return { cx: ix + iw / 2, cy };
      }
      const cx = ix + (iw / nodeCount) * idx + iw / (nodeCount * 2);
      return { cx, cy: iy + ih * 0.52 };
    });

    // Connector line
    ctx.strokeStyle = theme.isLight ? "rgba(15,23,42,0.22)" : "rgba(255,255,255,0.24)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pts[0].cx, pts[0].cy);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].cx, pts[i].cy);
    ctx.stroke();

    // Animated pulse dot traveling along path
    const flowT = (tGlobal * 0.55) % 1;
    const segF = flowT * (pts.length - 1);
    const segI = Math.min(pts.length - 2, Math.floor(segF));
    const segP = segF - segI;
    const px = pts[segI].cx + (pts[segI + 1].cx - pts[segI].cx) * segP;
    const py = pts[segI].cy + (pts[segI + 1].cy - pts[segI].cy) * segP;

    ctx.fillStyle = theme.accent2;
    ctx.beginPath();
    ctx.arc(px, py, Math.max(6, Math.min(11, Math.min(w, h) * 0.025)), 0, Math.PI * 2);
    ctx.fill();

    // Active progress stroke
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(pts[0].cx, pts[0].cy);
    ctx.lineTo(px, py);
    ctx.stroke();

    pts.forEach((pt, idx) => {
      const reveal = easeOutCubic(Math.min(1, progress * 2.2 - idx * 0.22));
      if (reveal <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = reveal;
      ctx.translate(pt.cx, pt.cy);
      const sc = 0.85 + 0.15 * reveal;
      ctx.scale(sc, sc);
      drawRoundedRect(ctx, -nodeW / 2, -nodeH / 2, nodeW, nodeH, 12);
      ctx.fillStyle = idx === nodeCount - 1 ? theme.accent : theme.surface;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = idx === nodeCount - 1 ? theme.accent2 : theme.accent;
      ctx.stroke();

      ctx.fillStyle = idx === nodeCount - 1 ? (relativeLuminance(theme.accent) > 0.45 ? "#111827" : "#FFFFFF") : theme.ink;
      ctx.font = `700 ${Math.max(11, Math.round(nodeH * 0.24))}px "Inter", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(labels[idx], 0, 0);
      ctx.restore();
    });
  } else if (structure === "split_compare") {
    const halfW = (iw - 14) / 2;
    const beforeLabel = isAr ? "قبل التطوير" : "BEFORE";
    const afterLabel = isAr ? "بعد النظام" : "AFTER";
    const barsA = [0.22, 0.35, 0.28, 0.31];
    const barsB = [0.46, 0.68, 0.82, 0.96];

    // Left panel
    drawRoundedRect(ctx, ix, iy, halfW, ih, 12);
    ctx.fillStyle = theme.isLight ? "rgba(15,23,42,0.06)" : "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.fillStyle = theme.muted;
    ctx.font = `700 ${Math.max(11, Math.round(ih * 0.08))}px "Inter", system-ui, sans-serif`;
    ctx.textAlign = "left";
    ctx.fillText(beforeLabel, ix + 14, iy + Math.max(22, ih * 0.14));

    barsA.forEach((v, i) => {
      const bw = (halfW - 44) / 4;
      const bh = ih * 0.56 * v * p;
      drawRoundedRect(ctx, ix + 14 + i * (bw + 5), iy + ih - 18 - bh, bw, bh, 5);
      ctx.fillStyle = theme.isLight ? "rgba(100,116,139,0.55)" : "rgba(148,163,184,0.45)";
      ctx.fill();
    });

    // Right panel
    const rx = ix + halfW + 14;
    drawRoundedRect(ctx, rx, iy, halfW, ih, 12);
    ctx.fillStyle = theme.isLight ? "rgba(37,99,235,0.09)" : "rgba(56,189,248,0.12)";
    ctx.fill();
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = theme.accent;
    ctx.font = `700 ${Math.max(11, Math.round(ih * 0.08))}px "Inter", system-ui, sans-serif`;
    ctx.fillText(afterLabel, rx + 14, iy + Math.max(22, ih * 0.14));

    barsB.forEach((v, i) => {
      const bw = (halfW - 44) / 4;
      const bh = ih * 0.56 * v * p;
      drawRoundedRect(ctx, rx + 14 + i * (bw + 5), iy + ih - 18 - bh, bw, bh, 5);
      ctx.fillStyle = i === 3 ? theme.accent2 : theme.accent;
      ctx.fill();
    });
  } else if (structure === "line_chart") {
    // Grid lines
    ctx.strokeStyle = theme.isLight ? "rgba(15,23,42,0.1)" : "rgba(255,255,255,0.1)";
    ctx.lineWidth = 1;
    for (let g = 0; g <= 4; g++) {
      const gy = iy + (ih * g) / 4;
      ctx.beginPath();
      ctx.moveTo(ix, gy);
      ctx.lineTo(ix + iw, gy);
      ctx.stroke();
    }

    const ptsCount = 10;
    const baseLine: number[] = [];
    const surgeLine: number[] = [];
    let accA = 0.24;
    let accB = 0.24;
    for (let i = 0; i < ptsCount; i++) {
      accA += 0.02 + rng() * 0.025;
      accB += i < 3 ? 0.025 + rng() * 0.02 : 0.085 + rng() * 0.055;
      baseLine.push(Math.min(0.92, accA));
      surgeLine.push(Math.min(0.95, accB));
    }

    const drawSeries = (vals: number[], color: string, width: number, fill: boolean) => {
      const maxIdx = Math.max(1, Math.floor((vals.length - 1) * p));
      ctx.beginPath();
      vals.slice(0, maxIdx + 1).forEach((v, i) => {
        const px = ix + (iw * i) / (vals.length - 1);
        const py = iy + ih - v * ih * 0.92;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();

      if (fill) {
        const lastX = ix + (iw * maxIdx) / (vals.length - 1);
        ctx.lineTo(lastX, iy + ih);
        ctx.lineTo(ix, iy + ih);
        ctx.closePath();
        ctx.globalAlpha = 0.16;
        ctx.fillStyle = color;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      const endX = ix + (iw * maxIdx) / (vals.length - 1);
      const endY = iy + ih - vals[maxIdx] * ih * 0.92;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(endX, endY, 6, 0, Math.PI * 2);
      ctx.fill();
    };

    drawSeries(baseLine, theme.isLight ? "rgba(100,116,139,0.6)" : "rgba(148,163,184,0.5)", 3, false);
    drawSeries(surgeLine, theme.accent, 5, true);

    // Callout pill
    ctx.fillStyle = theme.accent2;
    drawRoundedRect(ctx, ix + iw - 122, iy + 6, 118, 28, 8);
    ctx.fill();
    ctx.fillStyle = relativeLuminance(theme.accent2) > 0.45 ? "#111827" : "#FFFFFF";
    ctx.font = `800 12px "Inter", system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(metricBadge || "+284%", ix + iw - 63, iy + 20);
  } else if (structure === "market_chart") {
    // Donut left + Candlesticks right
    const cx = ix + iw * 0.28;
    const cy = iy + ih * 0.52;
    const r = Math.min(iw * 0.2, ih * 0.36);
    const slices = [0.44, 0.28, 0.18, 0.1];
    const colors = [theme.accent, theme.accent2, theme.isLight ? "#0F172A" : "#94A3B8", theme.isLight ? "#64748B" : "#475569"];
    let angle = -Math.PI / 2;
    slices.forEach((s, idx) => {
      const span = s * Math.PI * 2 * p;
      ctx.beginPath();
      ctx.arc(cx, cy, r, angle, angle + span);
      ctx.strokeStyle = colors[idx];
      ctx.lineWidth = Math.max(12, r * 0.34);
      ctx.stroke();
      angle += span;
    });
    ctx.fillStyle = theme.ink;
    ctx.font = `800 ${Math.max(14, Math.round(r * 0.42))}px "Inter", system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("68%", cx, cy);

    // Candlesticks
    const startX = ix + iw * 0.52;
    const cwArea = iw * 0.45;
    const candles = 9;
    let price = 0.32;
    for (let i = 0; i < candles; i++) {
      const delta = (rng() - 0.38) * 0.22;
      const open = price;
      const close = Math.max(0.14, Math.min(0.88, open + delta));
      price = close;
      const hi = Math.min(0.95, Math.max(open, close) + rng() * 0.08);
      const lo = Math.max(0.06, Math.min(open, close) - rng() * 0.08);
      const up = close >= open;
      const px = startX + (cwArea / candles) * i + cwArea / (candles * 2);
      const cw = Math.max(6, (cwArea / candles) * 0.55);

      const yHi = iy + ih - hi * ih * 0.9 * p;
      const yLo = iy + ih - lo * ih * 0.9 * p;
      const yOpen = iy + ih - open * ih * 0.9 * p;
      const yClose = iy + ih - close * ih * 0.9 * p;

      ctx.strokeStyle = up ? theme.accent : theme.accent2;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, yHi);
      ctx.lineTo(px, yLo);
      ctx.stroke();

      ctx.fillStyle = up ? theme.accent : theme.accent2;
      ctx.fillRect(px - cw / 2, Math.min(yOpen, yClose), cw, Math.max(4, Math.abs(yClose - yOpen)));
    }
  } else if (structure === "map_arc") {
    // Stylized geographic grid & arc routes
    ctx.strokeStyle = theme.isLight ? "rgba(15,23,42,0.09)" : "rgba(255,255,255,0.09)";
    ctx.lineWidth = 1;
    const cols = 10;
    const rows = 6;
    for (let c = 0; c <= cols; c++) {
      ctx.beginPath();
      ctx.moveTo(ix + (iw * c) / cols, iy);
      ctx.lineTo(ix + (iw * c) / cols, iy + ih);
      ctx.stroke();
    }
    for (let r = 0; r <= rows; r++) {
      ctx.beginPath();
      ctx.moveTo(ix, iy + (ih * r) / rows);
      ctx.lineTo(ix + iw, iy + (ih * r) / rows);
      ctx.stroke();
    }

    // Subtle landmass blobs (deterministic)
    ctx.fillStyle = theme.isLight ? "rgba(15,23,42,0.08)" : "rgba(255,255,255,0.08)";
    for (let b = 0; b < 5; b++) {
      const bx = ix + iw * (0.14 + b * 0.18 + rng() * 0.05);
      const by = iy + ih * (0.28 + rng() * 0.44);
      ctx.beginPath();
      ctx.ellipse(bx, by, iw * (0.08 + rng() * 0.05), ih * (0.14 + rng() * 0.1), rng() * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    const hubs = [
      { x: ix + iw * 0.16, y: iy + ih * 0.62, label: "HUB A" },
      { x: ix + iw * 0.48, y: iy + ih * 0.36, label: "CHOKEPOINT" },
      { x: ix + iw * 0.84, y: iy + ih * 0.56, label: "HUB B" },
    ];

    // Curved arc 0 -> 1 -> 2
    const drawArc = (a: { x: number; y: number }, b: { x: number; y: number }, color: string) => {
      const mx = (a.x + b.x) / 2;
      const my = Math.min(a.y, b.y) - ih * 0.24;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(mx, my, b.x, b.y);
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -tGlobal * 38;
      ctx.stroke();
      ctx.setLineDash([]);
    };
    drawArc(hubs[0], hubs[1], theme.accent);
    drawArc(hubs[1], hubs[2], theme.accent2);

    hubs.forEach((hub, i) => {
      const pulse = 1 + 0.38 * Math.sin(tGlobal * 4 + i);
      ctx.fillStyle = i === 1 ? theme.accent2 : theme.accent;
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.arc(hub.x, hub.y, 14 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(hub.x, hub.y, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = theme.ink;
      ctx.font = `700 ${Math.max(10, Math.round(Math.min(w, h) * 0.03))}px "Inter", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(hub.label, hub.x, hub.y + 22);
    });
  } else if (structure === "iso_stack") {
    const cx = ix + iw * 0.5;
    const layers = 4;
    const rx = Math.min(iw * 0.34, ih * 0.44);
    const ry = rx * 0.36;
    const gap = Math.min(ih * 0.14, 42) * (0.75 + 0.25 * p);
    const baseY = iy + ih * 0.78;
    const labels = isAr ? ["التخزين", "المحرك", "الشبكة", "الواجهة"] : ["DATA", "ENGINE", "GRAPH", "UI"];

    for (let i = 0; i < layers; i++) {
      const floatOff = Math.sin(tGlobal * 2 + i * 0.7) * 3;
      const ly = baseY - i * gap + floatOff;
      ctx.beginPath();
      ctx.moveTo(cx, ly - ry);
      ctx.lineTo(cx + rx, ly);
      ctx.lineTo(cx, ly + ry);
      ctx.lineTo(cx - rx, ly);
      ctx.closePath();

      ctx.fillStyle =
        i === layers - 1
          ? theme.accent
          : i === 2
          ? theme.accent2
          : theme.isLight
          ? "#E2E8F0"
          : "#1E293B";
      ctx.fill();
      ctx.strokeStyle = theme.isLight ? "rgba(15,23,42,0.22)" : "rgba(255,255,255,0.28)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Side depth face
      ctx.beginPath();
      ctx.moveTo(cx - rx, ly);
      ctx.lineTo(cx, ly + ry);
      ctx.lineTo(cx, ly + ry + 10);
      ctx.lineTo(cx - rx, ly + 10);
      ctx.closePath();
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.fill();

      ctx.fillStyle = i >= 2 ? (relativeLuminance(i === 3 ? theme.accent : theme.accent2) > 0.45 ? "#111827" : "#FFFFFF") : theme.ink;
      ctx.font = `700 ${Math.max(10, Math.round(ry * 0.42))}px "Inter", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(labels[i], cx, ly);
    }
  } else if (structure === "terminal_cli") {
    drawRoundedRect(ctx, ix, iy, iw, ih, 10);
    ctx.fillStyle = "#090E1A";
    ctx.fill();
    ctx.strokeStyle = "rgba(148,163,184,0.28)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Window bar
    ctx.fillStyle = "#1E293B";
    drawRoundedRect(ctx, ix, iy, iw, 28, 10);
    ctx.fill();
    ["#F43F5E", "#F59E0B", "#10B981"].forEach((dot, i) => {
      ctx.fillStyle = dot;
      ctx.beginPath();
      ctx.arc(ix + 16 + i * 16, iy + 14, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });

    const lines = [
      "$ explainer build --deterministic --dual-aspect",
      "✓ seed locked (no Math.random / Date.now)",
      "✓ readcheck 16:9 & 9:16 margins PASS",
      "✓ foley bus synced: 14 cues armed",
      `> rendering frame ${(progress * 100).toFixed(0)}% ...`,
    ];
    const lineH = Math.max(20, (ih - 48) / 5.2);
    ctx.font = `600 ${Math.max(11, Math.min(16, Math.round(lineH * 0.56)))}px "JetBrains Mono", monospace`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const visibleChars = Math.floor(progress * 260);
    let consumed = 0;
    lines.forEach((ln, idx) => {
      if (consumed >= visibleChars) return;
      const slice = ln.slice(0, Math.max(0, visibleChars - consumed));
      consumed += ln.length;
      ctx.fillStyle = idx === 0 ? "#38BDF8" : idx === 4 ? "#F59E0B" : "#A7F3D0";
      ctx.fillText(slice, ix + 16, iy + 48 + idx * lineH);
    });
  } else if (structure === "rng_buckets") {
    // 120 deterministic falling dots landing in 5 Gaussian-ish buckets
    const buckets = 5;
    const bw = iw / buckets;
    const counts = new Array(buckets).fill(0);
    const totalDots = 120;
    const dotR = Math.max(3, Math.min(6, Math.min(w, h) * 0.013));

    for (let i = 0; i < totalDots; i++) {
      // Deterministic bell-like bucket index
      const u = (rng() + rng() + rng()) / 3;
      const b = Math.min(buckets - 1, Math.floor(u * buckets));
      const delay = (i / totalDots) * 0.62;
      const fall = easeOutCubic(Math.min(1, Math.max(0, (progress - delay) / 0.35)));
      if (fall <= 0) continue;

      const row = Math.floor(counts[b] / 4);
      const col = counts[b] % 4;
      counts[b]++;

      const targetX = ix + b * bw + bw * 0.25 + col * (bw * 0.16);
      const targetY = iy + ih - 14 - row * (dotR * 2.3);
      const startY = iy + 6;
      const dy = startY + (targetY - startY) * fall;

      ctx.fillStyle = b === 2 ? theme.accent2 : theme.accent;
      ctx.beginPath();
      ctx.arc(targetX, dy, dotR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bucket dividers
    ctx.strokeStyle = theme.isLight ? "rgba(15,23,42,0.2)" : "rgba(255,255,255,0.2)";
    ctx.lineWidth = 1.5;
    for (let b = 0; b <= buckets; b++) {
      const bx = ix + b * bw;
      ctx.beginPath();
      ctx.moveTo(bx, iy + ih - ih * 0.32);
      ctx.lineTo(bx, iy + ih);
      ctx.stroke();
    }
  }

  ctx.restore();
}

// ── Main Dual-Aspect Deterministic Frame Renderer ───────────────────────────
export function renderExplainerFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: {
    project: ExplainerProject;
    style: DoorlessStyleTemplate;
    beat: ExplainerBeat;
    beatIndex: number;
    beatTimeSec: number;
    totalTimeSec: number;
    totalDurationSec: number;
    showSafeGuides?: boolean;
  }
) {
  const { project, style, beat, beatIndex, beatTimeSec, totalTimeSec, totalDurationSec, showSafeGuides } = opts;
  const theme = resolveStyleTheme(style);
  const isPortrait = h > w;
  const isAr = project.lang === "ar";
  const beatDur = Math.max(1.5, beat.durationSec);
  const progress = Math.max(0, Math.min(1, beatTimeSec / beatDur));

  ctx.save();
  // Background fill
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle deterministic paper/halftone grid texture
  const dotSpacing = Math.max(24, Math.round(Math.min(w, h) * 0.048));
  ctx.fillStyle = theme.isLight ? "rgba(15,23,42,0.055)" : "rgba(255,255,255,0.05)";
  for (let gx = dotSpacing / 2; gx < w; gx += dotSpacing) {
    for (let gy = dotSpacing / 2; gy < h; gy += dotSpacing) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.35, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Subtle camera breathing glow
  const glowX = w * (0.76 + Math.sin(totalTimeSec * 0.4) * 0.05);
  const glowY = h * (0.28 + Math.cos(totalTimeSec * 0.35) * 0.04);
  const radGrad = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, Math.max(w, h) * 0.58);
  radGrad.addColorStop(0, `${theme.accent}33`);
  radGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = radGrad;
  ctx.fillRect(0, 0, w, h);

  // Dual-aspect native safe margins
  const marginX = isPortrait ? w * 0.08 : w * 0.065;
  const marginTop = isPortrait ? h * 0.095 : h * 0.085;
  const marginBottom = isPortrait ? h * 0.14 : h * 0.11;

  // Header metadata row
  const headerFontSize = Math.max(12, Math.round(Math.min(w, h) * 0.021));
  ctx.fillStyle = theme.accent;
  ctx.font = `800 ${headerFontSize}px "Inter", system-ui, sans-serif`;
  ctx.textBaseline = "top";
  ctx.textAlign = isAr ? "right" : "left";
  const actLabel = `${beat.metricBadge || `0${beatIndex + 1}`} · ${style.title.toUpperCase()}`;
  ctx.fillText(actLabel, isAr ? w - marginX : marginX, marginTop);

  // Accent chip on opposite side
  ctx.fillStyle = theme.muted;
  ctx.font = `600 ${Math.max(11, headerFontSize - 2)}px "JetBrains Mono", monospace`;
  ctx.textAlign = isAr ? "left" : "right";
  ctx.fillText(
    `${String(beatIndex + 1).padStart(2, "0")}/${String(project.beats.length).padStart(2, "0")}`,
    isAr ? marginX : w - marginX,
    marginTop
  );

  // Subtle camera scale inside frame for motion feel
  const breath = 1 + 0.015 * Math.sin(progress * Math.PI);
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(breath, breath);
  ctx.translate(-w / 2, -h / 2);

  if (isPortrait) {
    // Stacked Portrait Composition (9:16 native)
    const headlineSize = Math.max(24, Math.round(w * 0.066));
    ctx.fillStyle = theme.ink;
    ctx.font = `800 ${headlineSize}px "Inter", system-ui, sans-serif`;
    ctx.textAlign = isAr ? "right" : "left";
    const lines = wrapTextLines(ctx, beat.title, w - marginX * 2, 3);
    const titleY = marginTop + headerFontSize * 2.1;
    lines.forEach((ln, i) => {
      ctx.fillText(ln, isAr ? w - marginX : marginX, titleY + i * headlineSize * 1.16);
    });

    const visTop = titleY + lines.length * headlineSize * 1.18 + h * 0.025;
    const visH = Math.max(160, h - visTop - marginBottom - h * 0.13);
    drawVisualStructure(
      ctx,
      beat.visual,
      { x: marginX, y: visTop, w: w - marginX * 2, h: visH },
      progress,
      totalTimeSec,
      project.seed + beatIndex * 97,
      theme,
      isAr,
      beat.metricBadge
    );
  } else {
    // Editorial Split Landscape Composition (16:9 native)
    const leftW = (w - marginX * 2) * 0.42;
    const rightX = marginX + leftW + (w - marginX * 2) * 0.05;
    const rightW = w - marginX - rightX;
    const textX = isAr ? w - marginX : marginX;
    const visX = isAr ? marginX : rightX;

    const headlineSize = Math.max(24, Math.round(h * 0.072));
    ctx.fillStyle = theme.ink;
    ctx.font = `800 ${headlineSize}px "Inter", system-ui, sans-serif`;
    ctx.textAlign = isAr ? "right" : "left";
    const lines = wrapTextLines(ctx, beat.title, leftW, 3);
    const blockStart = marginTop + h * 0.14;
    lines.forEach((ln, i) => {
      ctx.fillText(ln, textX, blockStart + i * headlineSize * 1.14);
    });

    // Accent bar under title
    const barY = blockStart + lines.length * headlineSize * 1.16 + 12;
    ctx.fillStyle = theme.accent2;
    ctx.fillRect(isAr ? textX - 72 : textX, barY, 72, 5);

    // Beat note / supporting line
    ctx.fillStyle = theme.muted;
    ctx.font = `500 ${Math.max(14, Math.round(h * 0.032))}px "Inter", system-ui, sans-serif`;
    const subLines = wrapTextLines(ctx, beat.caption, leftW, 3);
    subLines.forEach((ln, i) => {
      ctx.fillText(ln, textX, barY + 22 + i * (h * 0.044));
    });

    // Visual structure panel
    const visTop = marginTop + h * 0.095;
    const visH = h - visTop - marginBottom - h * 0.06;
    drawVisualStructure(
      ctx,
      beat.visual,
      { x: visX, y: visTop, w: rightW, h: visH },
      progress,
      totalTimeSec,
      project.seed + beatIndex * 97,
      theme,
      isAr,
      beat.metricBadge
    );
  }
  ctx.restore();

  // Bottom caption bar (portrait & landscape safe)
  const capFontSize = Math.max(13, Math.round(isPortrait ? w * 0.036 : h * 0.03));
  ctx.font = `600 ${capFontSize}px "Inter", system-ui, sans-serif`;
  const capText = beat.caption || beat.narration;
  const capLines = wrapTextLines(ctx, capText, w - marginX * 2.4, 2);
  if (capLines.length > 0 && isPortrait) {
    const boxH = capLines.length * capFontSize * 1.32 + 18;
    const boxY = h - marginBottom - boxH + 14;
    drawRoundedRect(ctx, marginX, boxY, w - marginX * 2, boxH, 12);
    ctx.fillStyle = theme.isLight ? "rgba(15,23,42,0.86)" : "rgba(2,6,23,0.82)";
    ctx.fill();
    ctx.fillStyle = "#F8FAFC";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    capLines.forEach((ln, i) => {
      ctx.fillText(ln, w / 2, boxY + 14 + (i + 0.5) * capFontSize * 1.25);
    });
  }

  // Opening 3.5s Hook Stamp badge on Beat 1
  if (beatIndex === 0 && beatTimeSec < 3.5) {
    const hookFade = beatTimeSec < 3.0 ? 1 : Math.max(0, (3.5 - beatTimeSec) / 0.5);
    ctx.save();
    ctx.globalAlpha = hookFade;
    const hookMeta = HOOK_FORMULAS.find((f) => f.id === project.hookFormula) || HOOK_FORMULAS[0];
    const badgeLabel = isAr ? `خطاف: ${hookMeta.labelAr}` : `HOOK · ${hookMeta.labelEn.toUpperCase()}`;
    ctx.font = `800 ${Math.max(11, Math.round(Math.min(w, h) * 0.02))}px "Inter", system-ui, sans-serif`;
    const tw = ctx.measureText(badgeLabel).width + 24;
    drawRoundedRect(ctx, w / 2 - tw / 2, h - (isPortrait ? marginBottom * 0.58 : marginBottom * 0.72), tw, 28, 14);
    ctx.fillStyle = theme.accent2;
    ctx.fill();
    ctx.fillStyle = relativeLuminance(theme.accent2) > 0.45 ? "#111827" : "#FFFFFF";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(badgeLabel, w / 2, h - (isPortrait ? marginBottom * 0.58 : marginBottom * 0.72) + 14);
    ctx.restore();
  }

  // Bottom timeline progress bar
  const totalFrac = totalDurationSec > 0 ? Math.min(1, Math.max(0, totalTimeSec / totalDurationSec)) : 0;
  ctx.fillStyle = theme.isLight ? "rgba(15,23,42,0.12)" : "rgba(255,255,255,0.15)";
  ctx.fillRect(0, h - 6, w, 6);
  ctx.fillStyle = theme.accent;
  ctx.fillRect(0, h - 6, w * totalFrac, 6);

  // Optional ReadCheck safe-margin overlay guides
  if (showSafeGuides) {
    ctx.save();
    ctx.strokeStyle = "rgba(16,185,129,0.75)";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(marginX, marginTop, w - marginX * 2, h - marginTop - marginBottom);
    ctx.restore();
  }

  ctx.restore();
}

// ── Dual-Aspect ReadCheck QA Audit ──────────────────────────────────────────
export function runDualAspectReadCheck(
  project: ExplainerProject,
  style: DoorlessStyleTemplate
): ReadCheckItem[] {
  const theme = resolveStyleTheme(style);
  const ratio = contrastRatio(theme.bg, theme.ink);
  const maxHeadlineLen = Math.max(0, ...project.beats.map((b) => b.title.trim().length));
  const avgBeatDur =
    project.beats.length > 0
      ? project.beats.reduce((s, b) => s + b.durationSec, 0) / project.beats.length
      : 0;
  const maxCaptionWords = Math.max(
    0,
    ...project.beats.map((b) => b.caption.trim().split(/\s+/).filter(Boolean).length)
  );
  const hasHook = project.beats[0] && project.beats[0].durationSec <= 5.5 && Boolean(project.beats[0].caption.trim());

  return [
    {
      id: "contrast",
      aspect: "both",
      status: ratio >= 4.5 ? "pass" : ratio >= 3.0 ? "warn" : "fail",
      labelEn: `WCAG Contrast (${ratio.toFixed(1)}:1)`,
      labelAr: `تباين الألوان (${ratio.toFixed(1)}:1)`,
      detailEn: ratio >= 4.5 ? "Ink-to-backdrop contrast exceeds AA readability." : "Consider stronger text contrast.",
      detailAr: ratio >= 4.5 ? "تباين النص مع الخلفية ممتاز وواضح." : "يفضّل رفع التباين بين النص والخلفية.",
    },
    {
      id: "hook",
      aspect: "both",
      status: hasHook ? "pass" : "warn",
      labelEn: "Opening 3.5s Hook",
      labelAr: "خطاف البداية (3.5 ث)",
      detailEn: hasHook ? `Hook "${project.hookFormula}" fires inside Beat 1.` : "Tighten Beat 1 under 5.5s for retention.",
      detailAr: hasHook ? "خطاف البداية مفعّل داخل المشهد الأول." : "يُستحسن أن يكون المشهد الأول أقل من 5.5 ثوانٍ.",
    },
    {
      id: "landscape_safe",
      aspect: "16:9",
      status: maxHeadlineLen <= 54 ? "pass" : "warn",
      labelEn: `16:9 Headline Wrap (${maxHeadlineLen} chars)`,
      labelAr: `التفاف العنوان 16:9 (${maxHeadlineLen} حرف)`,
      detailEn: maxHeadlineLen <= 54 ? "Fits cleanly within 3 lines beside visual." : "Shorten long titles to prevent crowding.",
      detailAr: maxHeadlineLen <= 54 ? "يتسع العنوان بوضوح بجانب الرسم البصري." : "اختصر العناوين الطويلة لتفادي الازدحام.",
    },
    {
      id: "portrait_safe",
      aspect: "9:16",
      status: maxCaptionWords <= 18 ? "pass" : "warn",
      labelEn: `9:16 Caption Density (${maxCaptionWords} words max)`,
      labelAr: `كثافة الترجمة 9:16 (${maxCaptionWords} كلمة)`,
      detailEn: maxCaptionWords <= 18 ? "Safe above mobile UI chrome & TikTok/Reels overlays." : "Trim beat captions under 18 words.",
      detailAr: maxCaptionWords <= 18 ? "آمن فوق أزرار المنصات العمودية." : "اجعل نص الشاشة أقل من 18 كلمة.",
    },
    {
      id: "pacing",
      aspect: "both",
      status: avgBeatDur >= 3.0 && avgBeatDur <= 5.5 ? "pass" : "warn",
      labelEn: `Beat Pacing (${avgBeatDur.toFixed(1)}s avg)`,
      labelAr: `إيقاع المشاهد (${avgBeatDur.toFixed(1)} ث/مشهد)`,
      detailEn: avgBeatDur >= 3.0 && avgBeatDur <= 5.5 ? "Inside optimal 3.5–5.0s retention target." : "Adjust beat timing closer to 4s.",
      detailAr: avgBeatDur >= 3.0 && avgBeatDur <= 5.5 ? "ضمن الإيقاع المثالي للاحتفاظ بالمشاهد." : "يُفضّل ضبط المدة حول 4 ثوانٍ للمشهد.",
    },
    {
      id: "deterministic",
      aspect: "both",
      status: "pass",
      labelEn: `Seeded PRNG (#${project.seed % 9999})`,
      labelAr: `رسم حتمي ثابت (#${project.seed % 9999})`,
      detailEn: "Zero Math.random() inside frame render — pixel-locked scrubbing.",
      detailAr: "بدون عشوائية غير منضبطة — إطارات ثابتة ودقيقة عند التمرير.",
    },
  ];
}

// ── Thumbnail Lab Editable SVG Generator ────────────────────────────────────
export type ThumbnailLayoutId = "editorial_stamp" | "split_shock" | "spotlight_data";

export function buildThumbnailSvg(opts: {
  headline: string;
  subline: string;
  badge: string;
  style: DoorlessStyleTemplate;
  layout: ThumbnailLayoutId;
  isAr?: boolean;
}): string {
  const { headline, subline, badge, style, layout, isAr } = opts;
  const theme = resolveStyleTheme(style);
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const safeHead = esc(headline.slice(0, 68));
  const safeSub = esc(subline.slice(0, 88));
  const safeBadge = esc(badge.slice(0, 26).toUpperCase());
  const textAnchor = isAr ? "end" : "start";
  const tx = isAr ? 1196 : 84;
  const badgeInk = relativeLuminance(theme.accent2) > 0.45 ? "#111827" : "#FFFFFF";

  if (layout === "split_shock") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
  <rect width="1280" height="720" fill="${theme.bg}"/>
  <polygon points="780,0 1280,0 1280,720 660,720" fill="${theme.accent}" opacity="0.92"/>
  <rect x="${isAr ? 920 : 84}" y="96" width="276" height="48" rx="8" fill="${theme.accent2}"/>
  <text x="${isAr ? 1058 : 222}" y="128" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="22" fill="${badgeInk}" text-anchor="middle">${safeBadge}</text>
  <text x="${tx}" y="300" font-family="Inter, Arial, sans-serif" font-weight="900" font-size="78" fill="${theme.ink}" text-anchor="${textAnchor}">${safeHead}</text>
  <text x="${tx}" y="400" font-family="Inter, Arial, sans-serif" font-weight="600" font-size="32" fill="${theme.ink}" opacity="0.82" text-anchor="${textAnchor}">${safeSub}</text>
  <polyline points="820,520 920,470 1000,490 1120,260 1200,210" fill="none" stroke="${theme.bg}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="1200" cy="210" r="22" fill="${theme.accent2}"/>
</svg>`;
  }

  if (layout === "spotlight_data") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
  <defs>
    <radialGradient id="spot" cx="72%" cy="40%" r="58%">
      <stop offset="0%" stop-color="${theme.accent}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${theme.bg}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1280" height="720" fill="${theme.bg}"/>
  <rect width="1280" height="720" fill="url(#spot)"/>
  <circle cx="960" cy="360" r="190" fill="none" stroke="${theme.accent}" stroke-width="28" stroke-dasharray="680 520"/>
  <circle cx="960" cy="360" r="130" fill="none" stroke="${theme.accent2}" stroke-width="16" stroke-dasharray="420 420"/>
  <rect x="${isAr ? 912 : 84}" y="110" width="284" height="50" rx="25" fill="${theme.accent2}"/>
  <text x="${isAr ? 1054 : 226}" y="143" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="22" fill="${badgeInk}" text-anchor="middle">${safeBadge}</text>
  <text x="${tx}" y="315" font-family="Inter, Arial, sans-serif" font-weight="900" font-size="82" fill="${theme.ink}" text-anchor="${textAnchor}">${safeHead}</text>
  <text x="${tx}" y="420" font-family="Inter, Arial, sans-serif" font-weight="600" font-size="32" fill="${theme.ink}" opacity="0.8" text-anchor="${textAnchor}">${safeSub}</text>
</svg>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
  <rect width="1280" height="720" fill="${theme.bg}"/>
  <rect x="44" y="44" width="1192" height="632" rx="20" fill="none" stroke="${theme.accent}" stroke-width="6" opacity="0.55"/>
  <rect x="${isAr ? 904 : 96}" y="112" width="280" height="54" rx="8" fill="${theme.accent2}"/>
  <text x="${isAr ? 1044 : 236}" y="147" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="24" fill="${badgeInk}" text-anchor="middle">${safeBadge}</text>
  <text x="${tx}" y="310" font-family="Inter, Arial, sans-serif" font-weight="900" font-size="84" fill="${theme.ink}" text-anchor="${textAnchor}">${safeHead}</text>
  <rect x="${isAr ? 1020 : 84}" y="352" width="176" height="12" fill="${theme.accent}"/>
  <text x="${tx}" y="430" font-family="Inter, Arial, sans-serif" font-weight="600" font-size="34" fill="${theme.ink}" opacity="0.84" text-anchor="${textAnchor}">${safeSub}</text>
  <text x="640" y="636" font-family="JetBrains Mono, monospace" font-weight="700" font-size="20" fill="${theme.accent}" text-anchor="middle">${esc(style.title.toUpperCase())}</text>
</svg>`;
}

// ── SRT Subtitles Exporter ──────────────────────────────────────────────────
function fmtSrtTime(sec: number): string {
  const s = Math.max(0, sec);
  const hh = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = Math.floor(s % 60);
  const ms = Math.round((s - Math.floor(s)) * 1000);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}

export function buildExplainerSrt(beats: ExplainerBeat[]): string {
  let cursor = 0;
  return beats
    .map((b, i) => {
      const start = fmtSrtTime(cursor);
      cursor += Math.max(1.5, b.durationSec);
      const end = fmtSrtTime(cursor);
      return `${i + 1}\n${start} --> ${end}\n${(b.narration || b.caption || b.title).trim()}\n`;
    })
    .join("\n");
}

// ── Standalone Deterministic Single-File HTML Export ────────────────────────
export function buildStandaloneExplainerHtml(project: ExplainerProject, style: DoorlessStyleTemplate): string {
  const payload = JSON.stringify({ project, style }).replace(/</g, "\\u003c");
  const w = project.aspect === "9:16" ? 720 : 1280;
  const h = project.aspect === "9:16" ? 1280 : 720;
  return `<!doctype html>
<html lang="${project.lang}">
<head>
<meta charset="utf-8"/>
<title>${project.title.replace(/</g, "&lt;")}</title>
<style>
  body { margin:0; background:#060A13; color:#F8FAFC; font-family:Inter,system-ui,sans-serif; display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:100vh; gap:14px; }
  canvas { max-width:94vw; max-height:80vh; border-radius:12px; box-shadow:0 20px 60px rgba(0,0,0,0.6); }
  .bar { display:flex; gap:10px; align-items:center; }
  button { background:#2563EB; color:#fff; border:none; border-radius:8px; padding:8px 16px; font-weight:700; cursor:pointer; }
</style>
</head>
<body>
  <canvas id="stage" width="${w}" height="${h}"></canvas>
  <div class="bar">
    <button id="toggle">Play / Pause</button>
    <input id="scrub" type="range" min="0" max="1000" value="0" style="width:280px"/>
    <span id="time">0.0s</span>
  </div>
<script>
const DATA = ${payload};
const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const beats = DATA.project.beats;
const total = beats.reduce((s,b)=>s+Math.max(1.5,b.durationSec),0);
const bg = DATA.style.palette[0] || '#0B1120';
const accent = DATA.style.palette[2] || '#38BDF8';
const accent2 = DATA.style.palette[3] || '#F59E0B';
const ink = (parseInt(bg.slice(1,3)||'0',16)*0.299 + parseInt(bg.slice(3,5)||'0',16)*0.587 + parseInt(bg.slice(5,7)||'0',16)*0.114) > 135 ? '#111827' : '#F8FAFC';
let t = 0, playing = true, last = performance.now();
function draw(sec){
  let c=0, idx=0;
  for(let i=0;i<beats.length;i++){ if(sec < c + beats[i].durationSec || i===beats.length-1){ idx=i; break; } c += beats[i].durationSec; }
  const b = beats[idx];
  const p = Math.min(1, Math.max(0, (sec-c)/Math.max(1.5,b.durationSec)));
  ctx.fillStyle = bg; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle = accent; ctx.font = '800 22px Inter,sans-serif'; ctx.fillText((b.metricBadge||'')+' · '+DATA.style.title, 64, 72);
  ctx.fillStyle = ink; ctx.font = '800 52px Inter,sans-serif'; ctx.fillText(b.title.slice(0,48), 64, 220);
  ctx.fillStyle = accent2; ctx.fillRect(64, 250, 96 * p + 20, 8);
  ctx.fillStyle = ink; ctx.globalAlpha = 0.8; ctx.font = '600 26px Inter,sans-serif'; ctx.fillText(b.caption.slice(0,72), 64, 320); ctx.globalAlpha = 1;
  ctx.fillStyle = accent; ctx.fillRect(0, canvas.height-8, canvas.width*(sec/total), 8);
  document.getElementById('time').textContent = sec.toFixed(1)+'s / '+total.toFixed(1)+'s';
  document.getElementById('scrub').value = Math.round((sec/total)*1000);
}
function loop(now){ const dt=(now-last)/1000; last=now; if(playing){ t=(t+dt)%total; } draw(t); requestAnimationFrame(loop); }
document.getElementById('toggle').onclick=()=>{ playing=!playing; };
document.getElementById('scrub').oninput=(e)=>{ playing=false; t=(Number(e.target.value)/1000)*total; draw(t); };
requestAnimationFrame(loop);
</script>
</body>
</html>`;
}

// ── Procedural WebAudio Synthesizer for All 14 Doorless Foley Cues + BGM ────
export class DoorlessFoleyAudioEngine {
  private ctx: AudioContext | null = null;
  private dest: MediaStreamAudioDestinationNode | null = null;
  private masterGain: GainNode | null = null;
  private bgmTimer: number | null = null;

  ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;
      this.dest = this.ctx.createMediaStreamDestination();
      this.masterGain.connect(this.ctx.destination);
      this.masterGain.connect(this.dest);
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  getStream(): MediaStream | null {
    this.ensureContext();
    return this.dest?.stream ?? null;
  }

  async decodeAudio(arrayBuffer: ArrayBuffer): Promise<AudioBuffer | null> {
    const ctx = this.ensureContext();
    if (!ctx) return null;
    try {
      return await ctx.decodeAudioData(arrayBuffer.slice(0));
    } catch {
      return null;
    }
  }

  private currentVoiceSource: AudioBufferSourceNode | null = null;

  stopVoice(): void {
    if (this.currentVoiceSource) {
      try {
        this.currentVoiceSource.stop();
      } catch {
        // ignore stopped node
      }
      this.currentVoiceSource = null;
    }
  }

  playDecodedBuffer(buf: AudioBuffer, volume = 1): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.stopVoice();
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = Math.max(0, Math.min(1.5, volume));
    src.connect(g);
    g.connect(this.masterGain);
    this.currentVoiceSource = src;
    src.onended = () => {
      if (this.currentVoiceSource === src) this.currentVoiceSource = null;
    };
    src.start();
  }

  playFoley(cue: DoorlessFoleyCue, volume = 0.55): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.connect(this.masterGain);

    const osc = ctx.createOscillator();
    osc.connect(g);

    const playNoiseBurst = (dur: number, freq: number, q: number, vol: number) => {
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (i % 2 === 0 ? 1 : -1) * Math.sin(i * 12.9898);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filt = ctx.createBiquadFilter();
      filt.type = "bandpass";
      filt.frequency.value = freq;
      filt.Q.value = q;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(vol * volume, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(filt);
      filt.connect(ng);
      ng.connect(this.masterGain!);
      src.start(now);
      src.stop(now + dur);
    };

    switch (cue) {
      case "paper_flip":
        playNoiseBurst(0.14, 1800, 1.4, 0.35);
        return;
      case "marker":
        playNoiseBurst(0.18, 2400, 3.2, 0.28);
        return;
      case "whoosh":
        playNoiseBurst(0.28, 700, 0.9, 0.38);
        return;
      case "shutter":
        playNoiseBurst(0.06, 3600, 2.0, 0.42);
        return;
      case "pop":
        osc.type = "sine";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(640, now + 0.08);
        g.gain.linearRampToValueAtTime(0.35 * volume, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        break;
      case "click":
        osc.type = "triangle";
        osc.frequency.setValueAtTime(1100, now);
        osc.frequency.exponentialRampToValueAtTime(260, now + 0.035);
        g.gain.linearRampToValueAtTime(0.3 * volume, now + 0.005);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        break;
      case "keystroke":
        osc.type = "square";
        osc.frequency.setValueAtTime(860, now);
        g.gain.linearRampToValueAtTime(0.12 * volume, now + 0.004);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
        break;
      case "riser":
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.exponentialRampToValueAtTime(780, now + 0.48);
        g.gain.linearRampToValueAtTime(0.18 * volume, now + 0.4);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        break;
      case "sub_drop":
        osc.type = "sine";
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + 0.42);
        g.gain.linearRampToValueAtTime(0.55 * volume, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        break;
      case "chime":
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.setValueAtTime(1320, now + 0.1);
        g.gain.linearRampToValueAtTime(0.28 * volume, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
        break;
      case "radar_ping":
        osc.type = "sine";
        osc.frequency.setValueAtTime(1240, now);
        g.gain.linearRampToValueAtTime(0.26 * volume, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
        break;
      case "data_tick":
        osc.type = "square";
        osc.frequency.setValueAtTime(1480, now);
        g.gain.linearRampToValueAtTime(0.14 * volume, now + 0.006);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        break;
      case "glitch":
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.setValueAtTime(620, now + 0.04);
        osc.frequency.setValueAtTime(140, now + 0.09);
        g.gain.linearRampToValueAtTime(0.22 * volume, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        break;
      case "stamp":
        osc.type = "triangle";
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(58, now + 0.16);
        g.gain.linearRampToValueAtTime(0.55 * volume, now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        break;
      default:
        osc.type = "sine";
        osc.frequency.setValueAtTime(520, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    }

    osc.start(now);
    osc.stop(now + 0.58);
  }

  startBgm(mood: string, volume = 0.16): void {
    this.stopBgm();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || volume <= 0.01) return;
    const isCyber = mood.includes("cyber") || mood.includes("tech") || mood.includes("pulse");
    const notes = isCyber ? [110, 165, 196, 146.8] : [130.8, 164.8, 196.0, 220.0];
    let step = 0;

    const tick = () => {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = isCyber ? "triangle" : "sine";
      osc.frequency.value = notes[step % notes.length];
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(volume * 0.18, now + 0.18);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.25);
      step++;
    };
    tick();
    this.bgmTimer = window.setInterval(tick, isCyber ? 850 : 1200);
  }

  stopBgm(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

export { DOORLESS_FOLEY_CUES };
