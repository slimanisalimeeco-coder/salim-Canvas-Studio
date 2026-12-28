import type { WordTiming } from "./stickmanEngine";
import { computeLipSyncAndWordIndex } from "./subtitleSync";
import { drawWordTileCaptions } from "./faceless2DEngine";
import { UNIVERSAL_ICON_ATLAS, drawUniversalIcon } from "./universalIconAtlas";
import {
  getCollageTheme,
  type CollageAttachment,
  type CollageLayer,
  type CollageSubtitleStyle,
  type CollageThemeDef,
  type MotionCollageScene,
} from "./motionCollageTypes";

const FONT_AR_DISPLAY = `"Cairo", "Plus Jakarta Sans", "Outfit", system-ui, sans-serif`;
const FONT_MONO = `"JetBrains Mono", "IBM Plex Mono", ui-monospace, monospace`;

export interface MotionCollageRenderInput {
  canvas: HTMLCanvasElement;
  scene: MotionCollageScene;
  projectTitle: string;
  sceneIndex: number;
  totalScenes: number;
  tNorm: number; // 0..1 within scene
  elapsedSec: number;
  isRtl: boolean;
  isSpeaking: boolean;
  voiceTimeSec?: number;
  wordTimings?: WordTiming[];
  subtitleStyle: CollageSubtitleStyle;
  selectedLayerId?: string | null;
  showSelectionGizmo?: boolean;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function easeOutCubic(x: number): number {
  const t = clamp(x, 0, 1);
  return 1 - Math.pow(1 - t, 3);
}

function easeOutBack(x: number): number {
  const t = clamp(x, 0, 1);
  const c1 = 1.65;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function hasArabic(s: string): boolean {
  return /[\u0600-\u06FF]/.test(s);
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const candidate = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(candidate).width > maxWidth && cur) {
      lines.push(cur);
      cur = w;
      if (lines.length >= maxLines) break;
    } else {
      cur = candidate;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines;
}

/** Deterministic jagged torn-paper edge path around a box */
function buildTornPaperPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  seedStr: string,
  jaggedAmp = 5
) {
  let seed = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    seed ^= seedStr.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  const rand = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return ((seed >>> 0) % 1000) / 1000;
  };

  const step = 14;
  ctx.beginPath();
  ctx.moveTo(x, y);
  // Top edge
  for (let px = x + step; px < x + w; px += step) {
    ctx.lineTo(px, y + (rand() - 0.5) * jaggedAmp);
  }
  ctx.lineTo(x + w, y);
  // Right edge
  for (let py = y + step; py < y + h; py += step) {
    ctx.lineTo(x + w + (rand() - 0.5) * jaggedAmp, py);
  }
  ctx.lineTo(x + w, y + h);
  // Bottom edge
  for (let px = x + w - step; px > x; px -= step) {
    ctx.lineTo(px, y + h + (rand() - 0.5) * jaggedAmp);
  }
  ctx.lineTo(x, y + h);
  // Left edge
  for (let py = y + h - step; py > y; py -= step) {
    ctx.lineTo(x + (rand() - 0.5) * jaggedAmp, py);
  }
  ctx.closePath();
}

/** Draws masking tape strips, pushpins, or paperclips on a collage card */
function drawAttachment(
  ctx: CanvasRenderingContext2D,
  attachment: CollageAttachment,
  halfW: number,
  halfH: number,
  accent: string
) {
  if (attachment === "none") return;

  const drawTapeStrip = (tx: number, ty: number, tw: number, th: number, rot: number) => {
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(rot);
    ctx.fillStyle = "rgba(253, 230, 138, 0.72)";
    ctx.strokeStyle = "rgba(180, 130, 60, 0.35)";
    ctx.lineWidth = 1;
    ctx.fillRect(-tw / 2, -th / 2, tw, th);
    ctx.strokeRect(-tw / 2, -th / 2, tw, th);
    // Subtle translucent texture lines
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.moveTo(-tw / 2 + 4, -th / 4);
    ctx.lineTo(tw / 2 - 4, -th / 4);
    ctx.stroke();
    ctx.restore();
  };

  const drawPin = (px: number, py: number, pinColor: string) => {
    ctx.save();
    ctx.translate(px, py);
    // Shadow under pin
    ctx.fillStyle = "rgba(0,0,0,0.38)";
    ctx.beginPath();
    ctx.ellipse(3, 5, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Pin ring
    ctx.fillStyle = pinColor;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Inner top cap
    ctx.fillStyle = "#ffffff";
    ctx.globalAlpha = 0.38;
    ctx.beginPath();
    ctx.arc(-2.5, -2.5, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  if (attachment === "tape_top") {
    drawTapeStrip(0, -halfH - 2, Math.min(82, halfW * 0.75), 22, -0.05);
  } else if (attachment === "tape_corners") {
    drawTapeStrip(-halfW + 14, -halfH + 4, 54, 18, -0.68);
    drawTapeStrip(halfW - 14, -halfH + 4, 54, 18, 0.68);
  } else if (attachment === "pushpin_red") {
    drawPin(0, -halfH + 8, "#EF4444");
  } else if (attachment === "pushpin_gold") {
    drawPin(0, -halfH + 8, "#F59E0B");
  } else if (attachment === "paperclip") {
    ctx.save();
    ctx.translate(-halfW + 26, -halfH - 4);
    ctx.rotate(-0.18);
    ctx.strokeStyle = accent || "#94A3B8";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.roundRect(-8, -16, 16, 34, 8);
    ctx.stroke();
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-4, -10, 8, 22, 4);
    ctx.stroke();
    ctx.restore();
  }
}

/** Draws rich background paper/grid/blueprint/folds/film-grain */
function drawCollageBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: MotionCollageScene,
  theme: CollageThemeDef,
  qElapsed: number
) {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, theme.bg1);
  grad.addColorStop(1, theme.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle editorial grid
  ctx.save();
  ctx.strokeStyle = theme.gridColor;
  ctx.lineWidth = 1;
  const gridStep = Math.round(Math.min(w, h) * 0.055);
  for (let gx = 0; gx < w; gx += gridStep) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += gridStep) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }
  ctx.restore();

  // Crumpled paper fold creases
  if (scene.paperFolds) {
    ctx.save();
    ctx.strokeStyle = theme.isDark ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.06)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.48);
    ctx.lineTo(w, h * 0.52);
    ctx.moveTo(w * 0.34, 0);
    ctx.lineTo(w * 0.31, h);
    ctx.moveTo(w * 0.72, 0);
    ctx.lineTo(w * 0.76, h);
    ctx.stroke();
    ctx.restore();
  }

  // Halftone Ben-Day corner accents
  if (scene.halftoneAmount > 0.02) {
    ctx.save();
    ctx.fillStyle = theme.isDark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.12)";
    ctx.globalAlpha = clamp(scene.halftoneAmount, 0, 1);
    const sp = 20;
    for (let x = 16; x < w * 0.28; x += sp) {
      for (let y = 16; y < h * 0.28; y += sp) {
        const dist = Math.hypot(x / (w * 0.28), y / (h * 0.28));
        if (dist < 1) {
          ctx.beginPath();
          ctx.arc(x, y, (1 - dist) * 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  // Blueprint radar ring accent when tactical blueprint theme
  if (theme.id === "tactical_blueprint") {
    ctx.save();
    ctx.strokeStyle = "rgba(56,189,248,0.18)";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([8, 6]);
    [0.24, 0.42].forEach((r) => {
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, Math.min(w, h) * r, 0, Math.PI * 2);
      ctx.stroke();
    });
    const sweepAngle = (qElapsed * 0.55) % (Math.PI * 2);
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(56,189,248,0.34)";
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.5);
    ctx.lineTo(
      w * 0.5 + Math.cos(sweepAngle) * Math.min(w, h) * 0.42,
      h * 0.5 + Math.sin(sweepAngle) * Math.min(w, h) * 0.42
    );
    ctx.stroke();
    ctx.restore();
  } else if (theme.id === "geopolitics_atlas") {
    // Cartographic latitude/longitude arcs & compass ticks
    ctx.save();
    ctx.strokeStyle = "rgba(56,189,248,0.14)";
    ctx.lineWidth = 1.2;
    const cx = w * 0.5;
    const cy = h * 0.52;
    const rad = Math.min(w, h) * 0.44;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rad * 1.15, rad * 0.68, -0.08, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([5, 7]);
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(w * 0.08, cy + i * rad * 0.24);
      ctx.lineTo(w * 0.92, cy + i * rad * 0.24);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  } else if (theme.id === "finance_desk") {
    // Terminal ledger tick lines & subtle baseline rule
    ctx.save();
    ctx.strokeStyle = "rgba(16,185,129,0.14)";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 6; i++) {
      const y = (h / 7) * i;
      ctx.beginPath();
      ctx.moveTo(w * 0.05, y);
      ctx.lineTo(w * 0.95, y);
      ctx.stroke();
    }
    ctx.restore();
  } else if (theme.id === "biotech_lab") {
    // Surgical axis crosshairs at stage quarters
    ctx.save();
    ctx.strokeStyle = "rgba(13,148,136,0.18)";
    ctx.lineWidth = 1.3;
    [
      [w * 0.22, h * 0.26],
      [w * 0.78, h * 0.26],
      [w * 0.22, h * 0.74],
      [w * 0.78, h * 0.74],
    ].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy);
      ctx.lineTo(cx + 14, cy);
      ctx.moveTo(cx, cy - 14);
      ctx.lineTo(cx, cy + 14);
      ctx.stroke();
    });
    ctx.restore();
  }

  // Cinematic vignette
  const vig = ctx.createRadialGradient(
    w * 0.5,
    h * 0.48,
    Math.min(w, h) * 0.26,
    w * 0.5,
    h * 0.5,
    Math.max(w, h) * 0.78
  );
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, theme.isDark ? "rgba(0,0,0,0.62)" : "rgba(45,35,20,0.22)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

/** Draws subtle moving film grain & dust motes on top of stage */
function drawFilmGrainOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  amount: number,
  qElapsed: number,
  isDark: boolean
) {
  if (amount <= 0.02) return;
  ctx.save();
  let s = Math.floor(qElapsed * 12) * 9301 + 49297;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s % 10000) / 10000;
  };
  const count = Math.round(amount * 260);
  ctx.fillStyle = isDark ? "rgba(255,255,255,0.22)" : "rgba(30,25,18,0.16)";
  for (let i = 0; i < count; i++) {
    const gx = rnd() * w;
    const gy = rnd() * h;
    const sz = rnd() > 0.85 ? 2.2 : 1.2;
    ctx.fillRect(gx, gy, sz, sz);
  }
  ctx.restore();
}

const collageImgCache = new Map<string, HTMLImageElement>();

function getOrLoadCollageImage(url?: string): HTMLImageElement | null {
  if (!url) return null;
  const existing = collageImgCache.get(url);
  if (existing) {
    return existing.complete && existing.naturalWidth > 0 ? existing : null;
  }
  const img = new Image();
  if (!url.startsWith("data:") && !url.startsWith("blob:")) {
    img.crossOrigin = "anonymous";
  }
  img.src = url;
  collageImgCache.set(url, img);
  return null;
}

export interface LayerBounds {
  id: string;
  cx: number;
  cy: number;
  halfW: number;
  halfH: number;
}

function estimateLayerBaseDims(layer: CollageLayer, stageW: number, stageH: number): { bw: number; bh: number } {
  const minD = Math.min(stageW, stageH);
  switch (layer.kind) {
    case "cutout_photo":
      return { bw: minD * 0.36, bh: minD * 0.3 };
    case "atlas_icon":
      return { bw: minD * 0.19, bh: minD * 0.19 };
    case "newspaper_clipping":
      return { bw: minD * 0.44, bh: minD * 0.3 };
    case "kinetic_stat":
      return { bw: minD * 0.34, bh: minD * 0.22 };
    case "sticky_note":
      return { bw: minD * 0.32, bh: minD * 0.27 };
    case "animated_chart":
      return { bw: minD * 0.4, bh: minD * 0.28 };
    case "callout_arrow":
      return { bw: minD * 0.22, bh: minD * 0.16 };
  }
}

export function hitTestCollageLayer(
  scene: MotionCollageScene,
  normX: number,
  normY: number,
  stageW: number,
  stageH: number
): CollageLayer | null {
  const px = normX * stageW;
  const py = normY * stageH;
  for (let i = scene.layers.length - 1; i >= 0; i--) {
    const l = scene.layers[i];
    if (!l.visible || l.locked) continue;
    const { bw, bh } = estimateLayerBaseDims(l, stageW, stageH);
    const hw = (bw * clamp(l.scale, 0.3, 2.2)) / 2;
    const hh = (bh * clamp(l.scale, 0.3, 2.2)) / 2;
    const lx = l.x * stageW;
    const ly = l.y * stageH;
    if (Math.abs(px - lx) <= hw + 12 && Math.abs(py - ly) <= hh + 12) {
      return l;
    }
  }
  return null;
}

function drawSingleCollageLayer(
  ctx: CanvasRenderingContext2D,
  layer: CollageLayer,
  stageW: number,
  stageH: number,
  tNorm: number,
  qElapsed: number,
  theme: CollageThemeDef,
  isRtl: boolean,
  isSelected: boolean
): LayerBounds | null {
  if (!layer.visible) return null;
  if (tNorm < layer.startPct - 0.01 || tNorm > layer.endPct + 0.01) return null;

  const winSpan = Math.max(0.08, layer.endPct - layer.startPct);
  const localNorm = clamp((tNorm - layer.startPct) / winSpan, 0, 1);
  const enterProg = clamp((tNorm - layer.startPct) / 0.18, 0, 1);
  const exitProg =
    layer.endPct < 0.99 && tNorm > layer.endPct - 0.08
      ? clamp((layer.endPct - tNorm) / 0.08, 0, 1)
      : 1;

  // Entrance transforms
  let entDx = 0;
  let entDy = 0;
  let entScale = 1;
  let entRot = 0;
  let entAlpha = 1;
  const eCubic = easeOutCubic(enterProg);
  const eBack = easeOutBack(enterProg);

  switch (layer.entrance) {
    case "slide_left":
      entDx = (1 - eCubic) * -stageW * 0.28;
      entAlpha = eCubic;
      break;
    case "slide_right":
      entDx = (1 - eCubic) * stageW * 0.28;
      entAlpha = eCubic;
      break;
    case "slide_up":
      entDy = (1 - eCubic) * stageH * 0.24;
      entAlpha = eCubic;
      break;
    case "drop_bounce":
      entDy = (1 - eBack) * -stageH * 0.25;
      entScale = 0.85 + 0.15 * eBack;
      entAlpha = clamp(enterProg * 2, 0, 1);
      break;
    case "tear_reveal":
      entScale = 0.72 + 0.28 * eBack;
      entRot = (1 - eCubic) * -0.14;
      entAlpha = clamp(enterProg * 2.2, 0, 1);
      break;
    case "zoom_punch":
      entScale = 0.4 + 0.6 * eBack;
      entAlpha = clamp(enterProg * 2, 0, 1);
      break;
    case "flip_tilt":
      entRot = (1 - eBack) * 0.32;
      entScale = 0.65 + 0.35 * eBack;
      entAlpha = eCubic;
      break;
    default: // fade_pop
      entScale = 0.82 + 0.18 * eBack;
      entAlpha = eCubic;
      break;
  }

  // Idle continuous loop transforms
  let idleDx = 0;
  let idleDy = 0;
  let idleRot = 0;
  let idleScale = 1;

  if (layer.idle === "gentle_float") {
    idleDy = Math.sin(qElapsed * 2.1 + layer.x * 10) * 6;
  } else if (layer.idle === "paper_wiggle") {
    idleRot = Math.sin(qElapsed * 4.5 + layer.y * 8) * 0.022;
    idleDx = Math.cos(qElapsed * 3.2 + layer.x * 7) * 2.2;
  } else if (layer.idle === "ken_burns") {
    idleScale = 1 + localNorm * 0.09;
  } else if (layer.idle === "pulse_beat") {
    idleScale = 1 + Math.sin(qElapsed * 4.8) * 0.035;
  } else if (layer.idle === "pendulum_swing") {
    idleRot = Math.sin(qElapsed * 2.5 + layer.x * 5) * 0.05;
  }

  const cx = layer.x * stageW + entDx + idleDx;
  const cy = layer.y * stageH + entDy + idleDy;
  const sc = clamp(layer.scale, 0.3, 2.2) * entScale * idleScale;
  const rotRad = (layer.rotation * Math.PI) / 180 + entRot + idleRot;
  const alpha = clamp(layer.opacity, 0.05, 1) * entAlpha * exitProg;

  const { bw, bh } = estimateLayerBaseDims(layer, stageW, stageH);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.rotate(rotRad);
  ctx.scale(sc, sc);

  const halfW = bw / 2;
  const halfH = bh / 2;

  if (layer.kind === "cutout_photo") {
    const img = getOrLoadCollageImage(layer.proxyUrl || layer.imageUrl);
    const pad = layer.cutoutStyle === "polaroid_tape" ? 12 : 7;
    const botPad = layer.cutoutStyle === "polaroid_tape" && layer.showCaption ? 34 : pad;
    const frameW = bw + pad * 2;
    const frameH = bh + pad + botPad;

    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.48)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;

    if (layer.cutoutStyle === "circle_portrait") {
      const r = Math.min(bw, bh) * 0.52;
      ctx.beginPath();
      ctx.arc(0, 0, r + 7, 0, Math.PI * 2);
      ctx.fillStyle = layer.accentColor || theme.paperColor;
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 3.5;
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.clip();
      if (img) {
        if (layer.grayscale) ctx.filter = "grayscale(100%) contrast(1.18)";
        ctx.drawImage(img, -r, -r, r * 2, r * 2);
        ctx.filter = "none";
      } else {
        ctx.fillStyle = "#1E293B";
        ctx.fillRect(-r, -r, r * 2, r * 2);
      }
      ctx.restore();
    } else {
      if (layer.cutoutStyle === "torn_paper") {
        buildTornPaperPath(ctx, -frameW / 2, -frameH / 2, frameW, frameH, layer.id, 7);
        ctx.fillStyle = theme.paperColor;
        ctx.fill();
      } else {
        rr(ctx, -frameW / 2, -frameH / 2, frameW, frameH, layer.cutoutStyle === "sticker_white" ? 14 : 6);
        ctx.fillStyle = layer.cutoutStyle === "archival_clip" ? "#F7F0DE" : "#FFFFFF";
        ctx.fill();
      }
      ctx.shadowColor = "transparent";

      ctx.save();
      if (layer.cutoutStyle === "torn_paper") {
        buildTornPaperPath(ctx, -bw / 2, -bh / 2, bw, bh, `${layer.id}_in`, 4);
        ctx.clip();
      } else {
        rr(ctx, -bw / 2, -bh / 2, bw, bh, 4);
        ctx.clip();
      }
      if (img) {
        const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
        let dw = bw;
        let dh = bw / aspect;
        if (dh < bh) {
          dh = bh;
          dw = bh * aspect;
        }
        if (layer.grayscale) ctx.filter = "grayscale(100%) contrast(1.22)";
        ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
        ctx.filter = "none";
        if (layer.duotone) {
          ctx.globalCompositeOperation = "multiply";
          ctx.fillStyle = layer.accentColor || theme.accent;
          ctx.globalAlpha *= 0.45;
          ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
          ctx.globalCompositeOperation = "source-over";
        }
      } else {
        const g = ctx.createLinearGradient(-bw / 2, -bh / 2, bw / 2, bh / 2);
        g.addColorStop(0, "#1E293B");
        g.addColorStop(1, "#0F172A");
        ctx.fillStyle = g;
        ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
        ctx.fillStyle = "#94A3B8";
        ctx.font = `700 13px ${FONT_AR_DISPLAY}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(layer.caption || layer.name || "MEDIA", 0, 0);
      }
      ctx.restore();

      if (layer.showCaption && (layer.caption || layer.name)) {
        const lbl = (layer.caption || layer.name).slice(0, 40);
        ctx.fillStyle = theme.inkColor;
        ctx.font = `800 13px ${FONT_AR_DISPLAY}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.direction = hasArabic(lbl) ? "rtl" : "ltr";
        if (layer.cutoutStyle === "polaroid_tape") {
          ctx.fillText(lbl, 0, bh / 2 + 19, bw - 8);
        } else {
          const tw = Math.min(bw + 16, ctx.measureText(lbl).width + 20);
          ctx.fillStyle = "rgba(9,13,22,0.88)";
          rr(ctx, -tw / 2, frameH / 2 + 6, tw, 24, 6);
          ctx.fill();
          ctx.fillStyle = "#FFFFFF";
          ctx.fillText(lbl, 0, frameH / 2 + 18, tw - 8);
        }
      }
    }
    ctx.restore();
    drawAttachment(ctx, layer.attachment, frameW / 2, frameH / 2, theme.accent);
  } else if (layer.kind === "atlas_icon") {
    const iconItem = UNIVERSAL_ICON_ATLAS.find((ic) => ic.id === layer.iconId) ?? UNIVERSAL_ICON_ATLAS[0];
    const sz = Math.min(bw, bh);
    if (layer.cutoutStyle === "sticker_white" || layer.cutoutStyle === "torn_paper") {
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.38)";
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 6;
      if (layer.cutoutStyle === "torn_paper") {
        buildTornPaperPath(ctx, -sz * 0.6, -sz * 0.6, sz * 1.2, sz * 1.2, layer.id, 5);
      } else {
        rr(ctx, -sz * 0.58, -sz * 0.58, sz * 1.16, sz * 1.16, 18);
      }
      ctx.fillStyle = theme.paperColor;
      ctx.fill();
      ctx.restore();
    }
    drawUniversalIcon(ctx, iconItem, 0, 0, sz, layer.iconStyle || "ceramic_3d");
    if (layer.showCaption && (layer.caption || iconItem.ar)) {
      const lbl = layer.caption || (isRtl ? iconItem.ar : iconItem.en);
      ctx.font = `800 12px ${FONT_AR_DISPLAY}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.direction = hasArabic(lbl) ? "rtl" : "ltr";
      const tw = Math.min(sz + 60, ctx.measureText(lbl).width + 18);
      ctx.fillStyle = "rgba(9,13,22,0.9)";
      rr(ctx, -tw / 2, sz * 0.58 + 4, tw, 22, 6);
      ctx.fill();
      ctx.fillStyle = "#F8FAFC";
      ctx.fillText(lbl, 0, sz * 0.58 + 15, tw - 8);
    }
    drawAttachment(ctx, layer.attachment, sz * 0.56, sz * 0.56, theme.accent);
  } else if (layer.kind === "newspaper_clipping") {
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    if (layer.cutoutStyle === "torn_paper") {
      buildTornPaperPath(ctx, -halfW, -halfH, bw, bh, layer.id, 6);
      ctx.fillStyle = "#FBF6EA";
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = "rgba(24,24,27,0.22)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else {
      rr(ctx, -halfW, -halfH, bw, bh, 6);
      ctx.fillStyle = "#FBF6EA";
      ctx.fill();
    }
    ctx.shadowColor = "transparent";

    // Masthead top bar
    ctx.fillStyle = "#18181B";
    ctx.fillRect(-halfW + 16, -halfH + 14, bw - 32, 3);
    ctx.fillRect(-halfW + 16, -halfH + 34, bw - 32, 1);

    const tag = layer.sourceTag || (isRtl ? "ملف أرشيف موثق" : "ARCHIVAL DISPATCH");
    ctx.font = `700 10px ${FONT_MONO}`;
    ctx.fillStyle = "#57534E";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = hasArabic(tag) ? "rtl" : "ltr";
    ctx.fillText(tag, 0, -halfH + 24, bw - 36);

    // Title
    const headlineTxt = layer.title || (isRtl ? "خبر تحليلي" : "Editorial Headline");
    const isHAr = hasArabic(headlineTxt);
    ctx.font = `900 ${Math.round(clamp(bw * 0.068, 16, 23))}px ${FONT_AR_DISPLAY}`;
    ctx.fillStyle = "#111827";
    ctx.textAlign = isHAr ? "right" : "left";
    ctx.direction = isHAr ? "rtl" : "ltr";
    const hLines = wrapLines(ctx, headlineTxt, bw - 36, 2);
    hLines.forEach((ln, li) => {
      ctx.fillText(ln, isHAr ? halfW - 18 : -halfW + 18, -halfH + 56 + li * 25, bw - 36);
    });

    // Animated Highlighter Marker Sweep across highlightPhrase!
    const sweepProg = easeOutCubic(clamp((tNorm - layer.startPct - 0.14) / 0.25, 0, 1));
    if (sweepProg > 0.01 && (layer.highlightPhrase || hLines[0])) {
      const hlColor = layer.accentColor || theme.highlightColor;
      const barY = -halfH + 45 + (hLines.length > 1 ? 24 : 0);
      const barW = (bw - 44) * sweepProg;
      ctx.save();
      ctx.globalCompositeOperation = "multiply";
      ctx.fillStyle = hlColor;
      if (isHAr) {
        ctx.fillRect(halfW - 18 - barW, barY, barW, 20);
      } else {
        ctx.fillRect(-halfW + 18, barY, barW, 20);
      }
      ctx.restore();
    }

    // Ruled body lines + text
    const bodyTxt = layer.bodyText || "";
    const bodyTop = -halfH + 62 + hLines.length * 25;
    if (bodyTxt) {
      const isBAr = hasArabic(bodyTxt);
      ctx.font = `600 12.5px ${FONT_AR_DISPLAY}`;
      ctx.fillStyle = "#44403C";
      ctx.textAlign = isBAr ? "right" : "left";
      ctx.direction = isBAr ? "rtl" : "ltr";
      const bLines = wrapLines(ctx, bodyTxt, bw - 36, 3);
      bLines.forEach((bl, bi) => {
        ctx.fillText(bl, isBAr ? halfW - 18 : -halfW + 18, bodyTop + bi * 19, bw - 36);
      });
    }
    ctx.restore();
    drawAttachment(ctx, layer.attachment, halfW, halfH, theme.accent);
  } else if (layer.kind === "sticky_note") {
    const noteBg = layer.accentColor || "#FEF08A";
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.38)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;

    // Folded corner geometry
    const fold = 22;
    ctx.beginPath();
    ctx.moveTo(-halfW, -halfH);
    ctx.lineTo(halfW, -halfH);
    ctx.lineTo(halfW, halfH - fold);
    ctx.lineTo(halfW - fold, halfH);
    ctx.lineTo(-halfW, halfH);
    ctx.closePath();
    ctx.fillStyle = noteBg;
    ctx.fill();
    ctx.shadowColor = "transparent";

    // Corner curl triangle
    ctx.fillStyle = "rgba(0,0,0,0.14)";
    ctx.beginPath();
    ctx.moveTo(halfW - fold, halfH);
    ctx.lineTo(halfW - fold, halfH - fold);
    ctx.lineTo(halfW, halfH - fold);
    ctx.closePath();
    ctx.fill();

    // Subtle lined paper stripes
    ctx.strokeStyle = "rgba(0,0,0,0.08)";
    ctx.lineWidth = 1;
    for (let ly = -halfH + 46; ly < halfH - 18; ly += 22) {
      ctx.beginPath();
      ctx.moveTo(-halfW + 14, ly);
      ctx.lineTo(halfW - 14, ly);
      ctx.stroke();
    }

    const nTitle = layer.title || (isRtl ? "ملاحظة مهمة" : "Key Note");
    const nBody = layer.bodyText || "";
    const rtlN = hasArabic(nTitle + nBody);
    ctx.fillStyle = "#18181B";
    ctx.font = `900 17px ${FONT_AR_DISPLAY}`;
    ctx.textAlign = rtlN ? "right" : "left";
    ctx.direction = rtlN ? "rtl" : "ltr";
    ctx.fillText(nTitle, rtlN ? halfW - 16 : -halfW + 16, -halfH + 28, bw - 32);

    ctx.font = `700 13px ${FONT_AR_DISPLAY}`;
    ctx.fillStyle = "#27272A";
    const lines = wrapLines(ctx, nBody, bw - 32, 4);
    lines.forEach((ln, idx) => {
      ctx.fillText(ln, rtlN ? halfW - 16 : -halfW + 16, -halfH + 56 + idx * 22, bw - 32);
    });
    ctx.restore();
    drawAttachment(ctx, layer.attachment, halfW, halfH, theme.accent);
  } else if (layer.kind === "kinetic_stat") {
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.44)";
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 8;
    rr(ctx, -halfW, -halfH, bw, bh, 12);
    ctx.fillStyle = theme.isDark ? "#0F172A" : "#FFFDF7";
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = layer.accentColor || theme.accent;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    const target = Number(layer.statValue ?? 85);
    const countProg = easeOutCubic(clamp((tNorm - layer.startPct) / 0.38, 0, 1));
    const currentNum = Math.round(target * countProg);
    const numStr = `${layer.statPrefix || ""}${currentNum.toLocaleString()}${layer.statSuffix || ""}`;

    ctx.fillStyle = layer.accentColor || theme.accent;
    ctx.font = `900 ${Math.round(clamp(bh * 0.36, 26, 44))}px ${FONT_MONO}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = "ltr";
    ctx.fillText(numStr, 0, -bh * 0.14, bw - 24);

    if (layer.statLabel) {
      ctx.fillStyle = theme.isDark ? "#E2E8F0" : "#1E293B";
      ctx.font = `800 13px ${FONT_AR_DISPLAY}`;
      ctx.direction = hasArabic(layer.statLabel) ? "rtl" : "ltr";
      ctx.fillText(layer.statLabel, 0, bh * 0.16, bw - 24);
    }

    // Progress meter bar at bottom
    const barW = bw - 36;
    ctx.fillStyle = theme.isDark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.1)";
    rr(ctx, -barW / 2, halfH - 22, barW, 7, 4);
    ctx.fill();
    ctx.fillStyle = layer.accentColor || theme.accent;
    rr(ctx, -barW / 2, halfH - 22, Math.max(8, barW * countProg), 7, 4);
    ctx.fill();

    if (layer.statDelta) {
      ctx.font = `800 10.5px ${FONT_MONO}`;
      ctx.fillStyle = theme.isDark ? "#94A3B8" : "#64748B";
      ctx.direction = hasArabic(layer.statDelta) ? "rtl" : "ltr";
      ctx.fillText(layer.statDelta, 0, -halfH + 16, bw - 24);
    }
    ctx.restore();
    drawAttachment(ctx, layer.attachment, halfW, halfH, theme.accent);
  } else if (layer.kind === "animated_chart") {
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.44)";
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 8;
    rr(ctx, -halfW, -halfH, bw, bh, 12);
    ctx.fillStyle = theme.isDark ? "#0B1220" : "#FFFFFF";
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = theme.isDark ? "rgba(255,255,255,0.16)" : "rgba(15,23,42,0.14)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    const cTitle = layer.chartTitle || (isRtl ? "تحليل البيانات" : "Data Breakdown");
    ctx.fillStyle = theme.isDark ? "#F8FAFC" : "#0F172A";
    ctx.font = `800 13px ${FONT_AR_DISPLAY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = hasArabic(cTitle) ? "rtl" : "ltr";
    ctx.fillText(cTitle, 0, -halfH + 20, bw - 28);

    const vals = (layer.chartValues && layer.chartValues.length > 0 ? layer.chartValues : [25, 48, 66, 88]).slice(0, 6);
    const labels = layer.chartLabels && layer.chartLabels.length > 0 ? layer.chartLabels : vals.map((_, i) => `${i + 1}`);
    const maxV = Math.max(1, ...vals);
    const chartProg = easeOutCubic(clamp((tNorm - layer.startPct) / 0.42, 0, 1));
    const col = layer.accentColor || theme.secondary;

    const plotX = -halfW + 26;
    const plotY = -halfH + 40;
    const plotW = bw - 52;
    const plotH = bh - 68;

    if (layer.chartKind === "donut_share") {
      const total = vals.reduce((a, b) => a + b, 0) || 1;
      const r = Math.min(plotW, plotH) * 0.42;
      const cxD = -bw * 0.16;
      const cyD = 8;
      const pal = [col, theme.accent, "#10B981", "#A855F7", "#F43F5E"];
      let aStart = -Math.PI / 2;
      vals.forEach((v, vi) => {
        const span = (v / total) * Math.PI * 2 * chartProg;
        ctx.beginPath();
        ctx.strokeStyle = pal[vi % pal.length];
        ctx.lineWidth = 18;
        ctx.lineCap = "butt";
        ctx.arc(cxD, cyD, r, aStart, aStart + span);
        ctx.stroke();
        aStart += span;
      });
      ctx.fillStyle = theme.isDark ? "#F8FAFC" : "#0F172A";
      ctx.font = `900 15px ${FONT_MONO}`;
      ctx.textAlign = "center";
      ctx.direction = "ltr";
      ctx.fillText(`${Math.round(chartProg * 100)}%`, cxD, cyD);

      // Compact legend on right
      vals.forEach((v, vi) => {
        const ly = -halfH + 54 + vi * 22;
        ctx.fillStyle = pal[vi % pal.length];
        ctx.fillRect(bw * 0.08, ly - 5, 10, 10);
        ctx.fillStyle = theme.isDark ? "#CBD5E1" : "#334155";
        ctx.font = `700 11px ${FONT_AR_DISPLAY}`;
        ctx.textAlign = "left";
        ctx.direction = "ltr";
        ctx.fillText(`${labels[vi] || ""} (${Math.round((v / total) * 100)}%)`, bw * 0.08 + 16, ly + 1);
      });
    } else if (layer.chartKind === "line_trend") {
      // Horizontal guide lines
      ctx.strokeStyle = theme.isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
      ctx.lineWidth = 1;
      for (let g = 0; g <= 3; g++) {
        const gy = plotY + (plotH * g) / 3;
        ctx.beginPath();
        ctx.moveTo(plotX, gy);
        ctx.lineTo(plotX + plotW, gy);
        ctx.stroke();
      }
      const pts = vals.map((v, i) => ({
        px: plotX + (vals.length === 1 ? plotW / 2 : (i / (vals.length - 1)) * plotW),
        py: plotY + plotH - (v / maxV) * plotH * 0.9 * chartProg,
      }));
      ctx.strokeStyle = col;
      ctx.lineWidth = 3.6;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      pts.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.px, p.py);
        else ctx.lineTo(p.px, p.py);
      });
      ctx.stroke();

      pts.forEach((p, i) => {
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(p.px, p.py, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = theme.isDark ? "#94A3B8" : "#475569";
        ctx.font = `700 10px ${FONT_MONO}`;
        ctx.textAlign = "center";
        ctx.direction = "ltr";
        ctx.fillText(labels[i] || "", p.px, plotY + plotH + 14);
      });
    } else {
      // bar_rise
      const slotW = plotW / vals.length;
      const barW = Math.min(34, slotW * 0.62);
      vals.forEach((v, i) => {
        const delay = clamp((chartProg * vals.length - i * 0.45) / 1.4, 0, 1);
        const barH = (v / maxV) * plotH * 0.92 * delay;
        const bx = plotX + i * slotW + (slotW - barW) / 2;
        const by = plotY + plotH - barH;
        ctx.fillStyle = i === vals.length - 1 ? theme.accent : col;
        rr(ctx, bx, by, barW, Math.max(2, barH), 4);
        ctx.fill();
        ctx.fillStyle = theme.isDark ? "#94A3B8" : "#475569";
        ctx.font = `700 10px ${FONT_MONO}`;
        ctx.textAlign = "center";
        ctx.direction = "ltr";
        ctx.fillText(labels[i] || "", bx + barW / 2, plotY + plotH + 14);
      });
    }
    ctx.restore();
    drawAttachment(ctx, layer.attachment, halfW, halfH, theme.accent);
  } else if (layer.kind === "callout_arrow") {
    const drawProg = easeOutCubic(clamp((tNorm - layer.startPct) / 0.28, 0, 1));
    const col = layer.accentColor || theme.accent;
    ctx.save();
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (layer.calloutKind === "highlight_circle") {
      ctx.beginPath();
      ctx.ellipse(0, 0, halfW * 0.86, halfH * 0.72, -0.08, 0, Math.PI * 2 * drawProg);
      ctx.stroke();
    } else if (layer.calloutKind === "red_underline") {
      const startX = -halfW * 0.85;
      const endX = startX + halfW * 1.7 * drawProg;
      ctx.beginPath();
      ctx.moveTo(startX, 0);
      ctx.quadraticCurveTo(0, -10, endX, 3);
      ctx.stroke();
    } else {
      // curved_arrow
      const tx = clamp(layer.calloutTargetDx ?? 0.14, -0.35, 0.35) * stageW * drawProg;
      const ty = clamp(layer.calloutTargetDy ?? -0.08, -0.35, 0.35) * stageH * drawProg;
      const mx = tx * 0.5;
      const my = ty * 0.5 - 32 * drawProg;
      ctx.beginPath();
      ctx.moveTo(-tx * 0.3, -ty * 0.3);
      ctx.quadraticCurveTo(mx, my, tx, ty);
      ctx.stroke();

      if (drawProg > 0.35) {
        const angle = Math.atan2(ty - my, tx - mx);
        const head = 14;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx - head * Math.cos(angle - 0.5), ty - head * Math.sin(angle - 0.5));
        ctx.lineTo(tx - head * Math.cos(angle + 0.5), ty - head * Math.sin(angle + 0.5));
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Interactive Stage Selection Gizmo
  if (isSelected) {
    ctx.save();
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 2 / Math.max(0.4, sc);
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(-halfW - 10, -halfH - 10, bw + 20, bh + 20);
    ctx.setLineDash([]);
    ctx.fillStyle = "#38BDF8";
    [
      [-halfW - 10, -halfH - 10],
      [halfW + 10, -halfH - 10],
      [halfW + 10, halfH + 10],
      [-halfW - 10, halfH + 10],
    ].forEach(([kx, ky]) => {
      ctx.fillRect(kx - 4, ky - 4, 8, 8);
    });
    ctx.restore();
  }

  ctx.restore();

  return {
    id: layer.id,
    cx,
    cy,
    halfW: halfW * sc,
    halfH: halfH * sc,
  };
}

function drawRedEvidenceStrings(
  ctx: CanvasRenderingContext2D,
  bounds: LayerBounds[],
  theme: CollageThemeDef,
  tNorm: number
) {
  if (bounds.length < 2) return;
  ctx.save();
  const threadCol = theme.id === "tactical_blueprint" ? "#38BDF8" : "#EF4444";
  ctx.strokeStyle = threadCol;
  ctx.lineWidth = 2.2;
  ctx.globalAlpha = 0.72;
  if (theme.id === "tactical_blueprint") ctx.setLineDash([7, 5]);

  for (let i = 0; i < bounds.length - 1; i++) {
    const a = bounds[i];
    const b = bounds[i + 1];
    const prog = easeOutCubic(clamp((tNorm - 0.12 * i) / 0.25, 0, 1));
    if (prog <= 0.02) continue;
    const ex = a.cx + (b.cx - a.cx) * prog;
    const ey = a.cy + (b.cy - a.cy) * prog;
    const midX = (a.cx + ex) / 2;
    const midY = (a.cy + ey) / 2 + 26;

    ctx.beginPath();
    ctx.moveTo(a.cx, a.cy);
    ctx.quadraticCurveTo(midX, midY, ex, ey);
    ctx.stroke();

    ctx.fillStyle = threadCol;
    ctx.beginPath();
    ctx.arc(a.cx, a.cy, 4.5, 0, Math.PI * 2);
    ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDocSubtitles(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: MotionCollageScene,
  tNorm: number,
  isRtl: boolean,
  isSpeaking: boolean,
  voiceTimeSec: number,
  wordTimings: WordTiming[] | undefined,
  subtitleStyle: CollageSubtitleStyle,
  theme: CollageThemeDef
) {
  if (subtitleStyle === "none" || !scene.narration.trim()) return;

  if (subtitleStyle === "word_tiles") {
    drawWordTileCaptions(
      ctx,
      w,
      h,
      scene.narration,
      tNorm,
      isRtl,
      isSpeaking,
      voiceTimeSec,
      wordTimings,
      scene.subtitleEmphasis,
      false
    );
    return;
  }

  const words = scene.narration.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return;
  const syncState = computeLipSyncAndWordIndex({
    words,
    tNorm,
    wordTimings,
    voiceTimeSec,
    speakingNow: isSpeaking,
  });
  const activeIdx = syncState.activeWordIdx;
  const chunkSize = isRtl ? 9 : 11;
  const chunkStart = Math.max(0, Math.floor(Math.max(0, activeIdx) / chunkSize) * chunkSize);
  const slice = words.slice(chunkStart, chunkStart + chunkSize);
  const lineText = slice.join(" ");

  ctx.save();
  const barH = Math.round(clamp(h * 0.11, 56, 78));
  const barY = h - barH - 14;
  const padX = Math.round(w * 0.06);

  if (subtitleStyle === "doc_lower_third") {
    rr(ctx, padX, barY, w - padX * 2, barH, 10);
    ctx.fillStyle = "rgba(9, 13, 22, 0.86)";
    ctx.fill();
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = `800 ${Math.round(clamp(h * 0.03, 17, 23))}px ${FONT_AR_DISPLAY}`;
    ctx.fillStyle = "#F8FAFC";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = hasArabic(lineText) ? "rtl" : "ltr";
    ctx.fillText(lineText, w / 2, barY + barH / 2, w - padX * 2 - 28);
  } else {
    // minimal_clean
    ctx.font = `800 ${Math.round(clamp(h * 0.032, 18, 25))}px ${FONT_AR_DISPLAY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = hasArabic(lineText) ? "rtl" : "ltr";
    ctx.lineWidth = 6;
    ctx.strokeStyle = "rgba(0,0,0,0.85)";
    ctx.strokeText(lineText, w / 2, h - 40, w * 0.86);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(lineText, w / 2, h - 40, w * 0.86);
  }
  ctx.restore();
}

function drawViewfinder(ctx: CanvasRenderingContext2D, w: number, h: number, qElapsed: number, accent: string) {
  ctx.save();
  const pad = Math.round(w * 0.035);
  const arm = Math.round(Math.min(w, h) * 0.045);
  ctx.strokeStyle = "rgba(255,255,255,0.68)";
  ctx.lineWidth = 2.4;
  const corner = (x: number, y: number, dx: number, dy: number) => {
    ctx.beginPath();
    ctx.moveTo(x + dx * arm, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + dy * arm);
    ctx.stroke();
  };
  corner(pad, pad, 1, 1);
  corner(w - pad, pad, -1, 1);
  corner(pad, h - pad, 1, -1);
  corner(w - pad, h - pad, -1, -1);

  // Subtle top corner timecode
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(pad + 18, pad + 18, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.font = `700 11px ${FONT_MONO}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.direction = "ltr";
  const mm = String(Math.floor(qElapsed / 60)).padStart(2, "0");
  const ss = String(Math.floor(qElapsed % 60)).padStart(2, "0");
  ctx.fillText(`REC  ${mm}:${ss}`, pad + 29, pad + 18);
  ctx.restore();
}

/** Complete Motion Collage Frame Compositor */
export function renderMotionCollageFrame(input: MotionCollageRenderInput) {
  const {
    canvas,
    scene,
    projectTitle,
    sceneIndex,
    totalScenes,
    tNorm,
    elapsedSec,
    isRtl,
    isSpeaking,
    voiceTimeSec = 0,
    wordTimings,
    subtitleStyle,
    selectedLayerId,
    showSelectionGizmo,
  } = input;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const theme = getCollageTheme(scene.themeId);

  // Quantized posterize-time clock for authentic paper stop-motion feel!
  const stepFps = scene.motionFps === "stop_8" ? 8 : scene.motionFps === "stop_12" ? 12 : 0;
  const qElapsed = stepFps > 0 ? Math.floor(elapsedSec * stepFps) / stepFps : elapsedSec;
  const qTNorm =
    stepFps > 0
      ? clamp(Math.floor(tNorm * scene.durationSec * stepFps) / (scene.durationSec * stepFps), 0, 1)
      : clamp(tNorm, 0, 1);

  // Scene entrance transition offset
  let transDx = 0;
  let transAlpha = 1;
  let flashAlpha = 0;
  const trProg = easeOutCubic(clamp(tNorm / 0.14, 0, 1));
  if (scene.transition === "slide_push") {
    transDx = (1 - trProg) * w * 0.18;
    transAlpha = trProg;
  } else if (scene.transition === "crossfade") {
    transAlpha = trProg;
  } else if (scene.transition === "film_flash") {
    flashAlpha = tNorm < 0.09 ? (1 - tNorm / 0.09) * 0.65 : 0;
  }

  ctx.save();
  ctx.globalAlpha = transAlpha;

  // Camera transform
  let camZoom = 1;
  let camX = 0;
  let camY = 0;
  let camRot = 0;
  switch (scene.cameraMove) {
    case "slow_push_in":
      camZoom = 1 + qTNorm * 0.1;
      break;
    case "slow_pull_out":
      camZoom = 1.11 - qTNorm * 0.1;
      break;
    case "pan_left_to_right":
      camZoom = 1.06;
      camX = -22 + qTNorm * 44;
      break;
    case "pan_right_to_left":
      camZoom = 1.06;
      camX = 22 - qTNorm * 44;
      break;
    case "handheld_doc":
      camZoom = 1.04;
      camX = Math.sin(qElapsed * 1.4) * 9;
      camY = Math.cos(qElapsed * 1.1) * 6;
      camRot = Math.sin(qElapsed * 0.9) * 0.008;
      break;
    case "whip_punch":
      camZoom = 1 + Math.sin(Math.min(1, qTNorm * 4) * Math.PI) * 0.12 + 0.04 * qTNorm;
      break;
    default:
      break;
  }

  drawCollageBackdrop(ctx, w, h, scene, theme, qElapsed);

  ctx.save();
  ctx.translate(w / 2 + camX + transDx, h / 2 + camY);
  ctx.rotate(camRot);
  ctx.scale(camZoom, camZoom);
  ctx.translate(-w / 2, -h / 2);

  // Subtle editorial top header kicker
  const hdrTitle = scene.headline || projectTitle;
  if (hdrTitle.trim()) {
    ctx.save();
    ctx.font = `800 ${Math.round(clamp(h * 0.024, 13, 18))}px ${FONT_AR_DISPLAY}`;
    ctx.textAlign = isRtl ? "right" : "left";
    ctx.textBaseline = "middle";
    ctx.direction = hasArabic(hdrTitle) ? "rtl" : "ltr";
    ctx.fillStyle = theme.isDark ? "rgba(248,250,252,0.75)" : "rgba(24,24,27,0.72)";
    ctx.fillText(hdrTitle, isRtl ? w - 42 : 42, 30, w * 0.68);
    ctx.font = `700 11px ${FONT_MONO}`;
    ctx.textAlign = isRtl ? "left" : "right";
    ctx.direction = "ltr";
    ctx.fillStyle = theme.accent;
    ctx.fillText(
      `FILE ${String(sceneIndex + 1).padStart(2, "0")}/${String(Math.max(1, totalScenes)).padStart(2, "0")}`,
      isRtl ? 42 : w - 42,
      30
    );
    ctx.restore();
  }

  // Render visible collage layers & capture bounds for connecting red strings
  const boundsList: LayerBounds[] = [];
  scene.layers.forEach((layer) => {
    const b = drawSingleCollageLayer(
      ctx,
      layer,
      w,
      h,
      qTNorm,
      qElapsed,
      theme,
      isRtl,
      Boolean(showSelectionGizmo && selectedLayerId === layer.id)
    );
    if (b && layer.kind !== "callout_arrow") boundsList.push(b);
  });

  if (scene.showStringLinks) {
    drawRedEvidenceStrings(ctx, boundsList, theme, qTNorm);
  }

  ctx.restore(); // end camera transform

  // Paper tear wipe transition flap
  if (scene.transition === "paper_tear_wipe" && tNorm < 0.14) {
    const p = 1 - easeOutCubic(tNorm / 0.14);
    ctx.save();
    ctx.fillStyle = theme.paperColor;
    buildTornPaperPath(ctx, -10, -10, w * p + 24, h + 20, `wipe_${scene.id}`, 18);
    ctx.fill();
    ctx.restore();
  }

  if (flashAlpha > 0) {
    ctx.fillStyle = `rgba(255, 248, 220, ${flashAlpha})`;
    ctx.fillRect(0, 0, w, h);
  }

  drawFilmGrainOverlay(ctx, w, h, scene.grainAmount, qElapsed, theme.isDark);
  if (scene.showViewfinder) drawViewfinder(ctx, w, h, elapsedSec, theme.accent);

  drawDocSubtitles(
    ctx,
    w,
    h,
    scene,
    tNorm,
    isRtl,
    isSpeaking,
    voiceTimeSec,
    wordTimings,
    subtitleStyle,
    theme
  );

  ctx.restore();
}
