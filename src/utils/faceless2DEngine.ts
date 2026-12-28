import type { WordTiming } from "./stickmanEngine";
import type { FacelessScene, FacelessSceneAsset, GraphicLookType } from "./facelessStylesTypes";
import { drawAssetSymbolGraphic, drawStyleMatchedAssets } from "./facelessAssetLibrary";
import { drawMegaBackgroundPreset, getMegaBackgroundById } from "./facelessMegaPack";
import { renderMetricCardsPro } from "./metricCardsPro";

export interface RenderFaceless2DInput {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  scene: FacelessScene;
  tNorm: number;
  isRtl: boolean;
  isSpeaking: boolean;
  voiceTimeSec: number;
  transitionFade?: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function easeOutBack(x: number): number {
  const t = clamp(x, 0, 1);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeOutCubic(x: number): number {
  const t = clamp(x, 0, 1);
  return 1 - Math.pow(1 - t, 3);
}

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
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
  maxLines = 3
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    } else {
      current = test;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

/**
 * Shared Mutqin signature word-tile caption overlay used across 2D and 3D scenes.
 * Displays crisp rounded cream (#f3efe6) tiles with bold dark ink and orange (#ff7300) active highlight tile.
 */
export function drawWordTileCaptions(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  narration: string,
  tNorm: number,
  isRtl: boolean,
  isSpeaking: boolean,
  voiceTimeSec: number,
  wordTimings?: WordTiming[],
  emphasisWord?: string,
  brandFooter = true
) {
  const clean = narration.trim();
  if (!clean) return;

  const allWords = clean.split(/\s+/).filter(Boolean);
  if (!allWords.length) return;

  // Determine active word index from voice timings or playback normalized progression
  let activeGlobalIdx = Math.floor(tNorm * allWords.length);
  if (isSpeaking && wordTimings && wordTimings.length > 0) {
    let found = -1;
    for (let i = 0; i < wordTimings.length; i++) {
      if (voiceTimeSec >= wordTimings[i].startSec && voiceTimeSec <= wordTimings[i].endSec + 0.18) {
        found = i;
        break;
      }
    }
    if (found >= 0) activeGlobalIdx = found;
  }
  activeGlobalIdx = clamp(activeGlobalIdx, 0, allWords.length - 1);

  // Show a crisp rolling 3-word (or 2-4 word) phrase window so tiles stay huge & readable
  const windowSize = allWords.length <= 4 ? allWords.length : 3;
  const pageIdx = Math.floor(activeGlobalIdx / windowSize);
  const startIdx = clamp(pageIdx * windowSize, 0, Math.max(0, allWords.length - windowSize));
  const visibleWords = allWords.slice(startIdx, startIdx + windowSize);
  const localActive = activeGlobalIdx - startIdx;

  ctx.save();
  const fontSize = Math.round(clamp(h * 0.044, 22, 36));
  ctx.font = `900 ${fontSize}px "Cairo", "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";

  const padX = Math.round(fontSize * 0.62);
  const tileH = Math.round(fontSize * 1.56);
  const gap = Math.round(fontSize * 0.28);

  // Order tiles RTL or LTR
  const orderedIndices = visibleWords.map((_, i) => i);
  if (isRtl) orderedIndices.reverse();

  const widths = orderedIndices.map((idx) => Math.max(tileH * 1.15, ctx.measureText(visibleWords[idx]).width + padX * 2));
  const totalW = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, orderedIndices.length - 1);

  // Scale down gently if phrase exceeds canvas width
  const maxAllowed = w * 0.88;
  const fitScale = totalW > maxAllowed ? maxAllowed / totalW : 1;

  const baseY = h - tileH * fitScale - h * 0.055;
  let cursorX = (w - totalW * fitScale) / 2;

  orderedIndices.forEach((origIdx, i) => {
    const word = visibleWords[origIdx];
    const tileW = widths[i] * fitScale;
    const th = tileH * fitScale;
    const isEmphMatch =
      Boolean(emphasisWord && emphasisWord.trim()) &&
      word.toLowerCase().includes(emphasisWord!.trim().toLowerCase());
    const isActive = origIdx === localActive || isEmphMatch;

    ctx.save();
    const cx = cursorX + tileW / 2;
    const cy = baseY + th / 2;
    const popScale = isActive ? 1.05 : 1.0;
    ctx.translate(cx, cy);
    ctx.scale(popScale, popScale);

    ctx.shadowColor = "rgba(0, 0, 0, 0.34)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;

    roundRectPath(ctx, -tileW / 2, -th / 2, tileW, th, Math.round(12 * fitScale));
    ctx.fillStyle = isActive ? "#ff7300" : "#f3efe6";
    ctx.fill();

    ctx.shadowColor = "transparent";
    ctx.strokeStyle = isActive ? "#fb923c" : "rgba(17, 24, 39, 0.14)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = isActive ? "#ffffff" : "#111827";
    ctx.font = `900 ${Math.round(fontSize * fitScale)}px "Cairo", "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.direction = isRtl ? "rtl" : "ltr";
    ctx.fillText(word, 0, 2);
    ctx.restore();

    cursorX += tileW + gap * fitScale;
  });

  if (brandFooter) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    ctx.font = `700 ${Math.round(clamp(h * 0.017, 11, 14))}px "Cairo", "IBM Plex Mono", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("متقن  |  STUDIO", w / 2, h - h * 0.018);
  }

  ctx.restore();
}

export function drawOrangeCornerBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  label: string
) {
  ctx.save();
  ctx.translate(x + size / 2, y + size / 2);
  ctx.rotate(0.03);
  ctx.shadowColor = "rgba(0,0,0,0.42)";
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 10;

  // 3D bottom lip
  roundRectPath(ctx, -size / 2, -size / 2 + 5, size, size, size * 0.24);
  ctx.fillStyle = "#c2410c";
  ctx.fill();

  // Main glossy orange squircle
  ctx.shadowColor = "transparent";
  const g = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
  g.addColorStop(0, "#fb923c");
  g.addColorStop(0.25, "#f97316");
  g.addColorStop(1, "#ea580c");
  roundRectPath(ctx, -size / 2, -size / 2, size, size, size * 0.24);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.28)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 ${Math.round(size * 0.56)}px "IBM Plex Mono", "Cairo", Impact, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 0, 3);
  ctx.restore();
}

export function drawViewfinderOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsedSec: number
) {
  ctx.save();
  const pad = Math.round(w * 0.042);
  const arm = Math.round(Math.min(w, h) * 0.055);
  ctx.strokeStyle = "rgba(255,255,255,0.92)";
  ctx.lineWidth = 3.2;

  const drawCorner = (cx: number, cy: number, dx: number, dy: number) => {
    ctx.beginPath();
    ctx.moveTo(cx + dx * arm, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * arm);
    ctx.stroke();
  };
  drawCorner(pad, pad, 1, 1);
  drawCorner(w - pad, pad, -1, 1);
  drawCorner(pad, h - pad, 1, -1);
  drawCorner(w - pad, h - pad, -1, -1);

  // Center AF target brackets
  const afW = w * 0.14;
  const afH = h * 0.22;
  const afX = w / 2 - afW / 2;
  const afY = h * 0.42 - afH / 2;
  const afArm = Math.round(afW * 0.18);
  ctx.strokeStyle = "rgba(255,255,255,0.92)";
  ctx.lineWidth = 3.5;
  [
    [afX, afY, 1, 1],
    [afX + afW, afY, -1, 1],
    [afX, afY + afH, 1, -1],
    [afX + afW, afY + afH, -1, -1],
  ].forEach(([x, y, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(x + dx * afArm, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + dy * afArm);
    ctx.stroke();
  });

  // Static red REC dot + REC label (bottom left)
  const recX = pad + 26;
  const recY = h - pad - 24;
  ctx.fillStyle = "#ef4444";
  ctx.beginPath();
  ctx.arc(recX, recY, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = `800 ${Math.round(h * 0.028)}px "IBM Plex Mono", sans-serif`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("REC", recX + 18, recY + 1);

  // Timecode (bottom right)
  const totalFrames = Math.floor(elapsedSec * 24);
  const ff = String(totalFrames % 24).padStart(2, "0");
  const ss = String(Math.floor(elapsedSec) % 60).padStart(2, "0");
  const mm = String(Math.floor(elapsedSec / 60) % 60).padStart(2, "0");
  ctx.textAlign = "right";
  ctx.fillText(`00:${mm}:${ss}:${ff}`, w - pad - 18, recY + 1);
  ctx.restore();
}

function drawGraphGridBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number, dark = false) {
  ctx.fillStyle = dark ? "#161b22" : "#f4f6f9";
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate(-0.02);
  ctx.translate(-w / 2, -h / 2);
  ctx.strokeStyle = dark ? "rgba(148, 163, 184, 0.08)" : "rgba(15, 23, 42, 0.055)";
  ctx.lineWidth = 1.1;
  const step = Math.round(Math.min(w, h) * 0.072);
  for (let gx = -step * 2; gx < w + step * 2; gx += step) {
    ctx.beginPath();
    ctx.moveTo(gx, -h * 0.15);
    ctx.lineTo(gx, h * 1.15);
    ctx.stroke();
  }
  for (let gy = -step * 2; gy < h + step * 2; gy += step) {
    ctx.beginPath();
    ctx.moveTo(-w * 0.15, gy);
    ctx.lineTo(w * 1.15, gy);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHalftoneMoonDisc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number
) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.42)";
  ctx.shadowBlur = 24;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = "#e7e5e4";
  ctx.fill();
  ctx.shadowColor = "transparent";

  ctx.clip();
  const mg = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r);
  mg.addColorStop(0, "#f5f5f4");
  mg.addColorStop(0.65, "#cbd5e1");
  mg.addColorStop(1, "#475569");
  ctx.fillStyle = mg;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Craters
  const craters = [
    [-0.36, -0.25, 0.19],
    [0.24, -0.34, 0.13],
    [0.32, 0.12, 0.21],
    [-0.22, 0.28, 0.16],
    [0.02, 0.04, 0.12],
    [-0.5, 0.1, 0.11],
  ];
  craters.forEach(([ox, oy, cr]) => {
    ctx.fillStyle = "rgba(51, 65, 85, 0.26)";
    ctx.beginPath();
    ctx.arc(cx + ox * r, cy + oy * r, cr * r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Newspaper halftone screen across moon
  ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
  const step = Math.max(5, Math.round(r * 0.07));
  for (let gx = cx - r; gx <= cx + r; gx += step) {
    for (let gy = cy - r; gy <= cy + r; gy += step) {
      if ((gx - cx) * (gx - cx) + (gy - cy) * (gy - cy) < r * r) {
        const shadeFactor = clamp((gx - (cx - r * 0.6)) / (r * 1.6), 0.2, 1.0);
        ctx.beginPath();
        ctx.arc(gx, gy, shadeFactor * 1.65, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = "#fafaf9";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

function drawTornNewspaperSheet(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  masthead: string,
  headline: string,
  isArabicSheet: boolean,
  seed: number
) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.48)";
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;

  // Torn edge polygon
  ctx.beginPath();
  const teeth = 26;
  ctx.moveTo(x, y + 6);
  for (let i = 1; i <= teeth; i++) {
    const px = x + (w * i) / teeth;
    const py = y + Math.sin(seed + i * 2.7) * 5 + (i % 2) * 3;
    ctx.lineTo(px, py);
  }
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();

  const paperGrad = ctx.createLinearGradient(x, y, x, y + h);
  paperGrad.addColorStop(0, "#ede6d6");
  paperGrad.addColorStop(1, "#d8ccb4");
  ctx.fillStyle = paperGrad;
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "#a8987b";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Masthead rules
  ctx.fillStyle = "#1c1917";
  ctx.font = `900 ${Math.round(h * 0.08)}px ${isArabicSheet ? '"Cairo", serif' : '"Playfair Display", Georgia, serif'}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(masthead, x + w * 0.5, y + h * 0.14);

  ctx.fillRect(x + 18, y + h * 0.21, w - 36, 2);
  ctx.fillRect(x + 18, y + h * 0.23, w - 36, 1);

  // Big bold newspaper headline
  ctx.font = `900 ${Math.round(h * 0.125)}px ${isArabicSheet ? '"Cairo", sans-serif' : 'Impact, "Arial Black", sans-serif'}`;
  ctx.direction = isArabicSheet ? "rtl" : "ltr";
  ctx.fillText(headline, x + w * 0.5, y + h * 0.35, w - 32);

  // Halftone monochrome archive photo inset
  const px = isArabicSheet ? x + w * 0.5 : x + w * 0.09;
  const py = y + h * 0.45;
  const pw = w * 0.4;
  const ph = h * 0.34;
  ctx.fillStyle = "#292524";
  ctx.fillRect(px, py, pw, ph);
  ctx.fillStyle = "#78716c";
  ctx.fillRect(px + 4, py + 4, pw - 8, ph - 8);
  ctx.fillStyle = "#1c1917";
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(px + 10 + i * 10, py + ph * 0.55 - (i % 3) * 8, 7, ph * 0.4);
  }

  // Simulated text column rules
  const colX = isArabicSheet ? x + w * 0.08 : x + w * 0.54;
  ctx.fillStyle = "rgba(41, 37, 36, 0.55)";
  for (let r = 0; r < 8; r++) {
    ctx.fillRect(colX, py + r * (ph / 8), w * 0.36, 4);
  }
  ctx.restore();
}

function drawStickerAstronautCutout(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  pop: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale * pop, scale * pop);
  ctx.shadowColor = "rgba(0,0,0,0.48)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;

  // Thick white sticker paper cutout outline
  const drawBodyPath = () => {
    ctx.beginPath();
    ctx.roundRect(-62, -125, 124, 92, 34); // Helmet + backpack
    ctx.roundRect(-84, -36, 168, 128, 30); // Torso & arms
    ctx.roundRect(-52, 82, 42, 92, 16); // Left leg
    ctx.roundRect(10, 82, 42, 92, 16); // Right leg
  };

  drawBodyPath();
  ctx.lineWidth = 16;
  ctx.strokeStyle = "#ffffff";
  ctx.stroke();

  ctx.shadowColor = "transparent";
  drawBodyPath();
  const suitGrad = ctx.createLinearGradient(-70, -100, 70, 140);
  suitGrad.addColorStop(0, "#f5f5f4");
  suitGrad.addColorStop(0.55, "#d6d3d1");
  suitGrad.addColorStop(1, "#78716c");
  ctx.fillStyle = suitGrad;
  ctx.fill();

  // Visor dome with cosmic reflection
  ctx.fillStyle = "#090d16";
  ctx.beginPath();
  ctx.ellipse(0, -78, 38, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#e7e5e4";
  ctx.lineWidth = 4;
  ctx.stroke();

  // Reflective visor highlight
  const vGrad = ctx.createLinearGradient(-25, -102, 22, -55);
  vGrad.addColorStop(0, "rgba(255,255,255,0.65)");
  vGrad.addColorStop(0.45, "rgba(148,163,184,0.18)");
  vGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = vGrad;
  ctx.beginPath();
  ctx.ellipse(-6, -84, 24, 18, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Chest life-support unit & red crimson viewfinder brackets around helmet
  ctx.fillStyle = "#e7e5e4";
  ctx.strokeStyle = "#57534e";
  ctx.lineWidth = 2;
  ctx.fillRect(-26, -16, 52, 42);
  ctx.strokeRect(-26, -16, 52, 42);
  ctx.fillStyle = "#ef4444";
  ctx.fillRect(-16, -6, 12, 8);
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(2, -6, 12, 8);

  // 4 Crimson Viewfinder Corner Brackets around Astronaut Helmet (matches reference screenshot!)
  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 6.5;
  ctx.lineCap = "square";
  const bx1 = -74;
  const bx2 = 74;
  const by1 = -132;
  const by2 = -22;
  const arm = 24;
  [
    [bx1, by1, 1, 1],
    [bx2, by1, -1, 1],
    [bx1, by2, 1, -1],
    [bx2, by2, -1, -1],
  ].forEach(([bx, by, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(bx + dx * arm, by);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx, by + dy * arm);
    ctx.stroke();
  });

  ctx.restore();
}

function drawHalftoneFocalDisc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  accentHex: string
) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.36)";
  ctx.shadowBlur = 22;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = "#f5efe2";
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.clip();

  const mg = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r);
  mg.addColorStop(0, "#fffdf8");
  mg.addColorStop(0.6, "#e7dec8");
  mg.addColorStop(1, accentHex || "#c2410c");
  ctx.fillStyle = mg;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Concentric archival target rings
  ctx.strokeStyle = "rgba(28, 25, 23, 0.16)";
  ctx.lineWidth = 2;
  [0.42, 0.68, 0.88].forEach((f) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r * f, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Halftone dot overlay
  ctx.fillStyle = "rgba(15, 23, 42, 0.16)";
  const step = Math.max(6, Math.round(r * 0.085));
  for (let gx = cx - r; gx <= cx + r; gx += step) {
    for (let gy = cy - r; gy <= cy + r; gy += step) {
      if ((gx - cx) * (gx - cx) + (gy - cy) * (gy - cy) < r * r) {
        const shadeFactor = clamp((gx - (cx - r * 0.6)) / (r * 1.6), 0.2, 0.95);
        ctx.beginPath();
        ctx.arc(gx, gy, shadeFactor * 1.45, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = "#fafaf9";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

function drawStickerTopicCutout(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  pop: number,
  subject: "ship" | "explorer" | "landmark",
  accentHex: string,
  heroAsset: FacelessSceneAsset | undefined,
  headline: string,
  isRtl: boolean
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale * pop, scale * pop);

  ctx.shadowColor = "rgba(0,0,0,0.44)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;

  // White die-cut sticker shield backing
  roundRectPath(ctx, -84, -96, 168, 174, 34);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.shadowColor = "transparent";

  // Inner archival plate
  roundRectPath(ctx, -74, -86, 148, 154, 26);
  const innerG = ctx.createLinearGradient(0, -86, 0, 68);
  innerG.addColorStop(0, "#1e293b");
  innerG.addColorStop(1, "#0f172a");
  ctx.fillStyle = innerG;
  ctx.fill();
  ctx.strokeStyle = accentHex || "#ea580c";
  ctx.lineWidth = 3;
  ctx.stroke();

  if (heroAsset) {
    drawAssetSymbolGraphic(ctx, heroAsset, 0, -22, 108);
    ctx.fillStyle = "#f8fafc";
    ctx.font = `800 17px "Cairo", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = isRtl ? "rtl" : "ltr";
    ctx.fillText((isRtl ? heroAsset.labelAr : heroAsset.labelEn).slice(0, 18), 0, 48, 134);
  } else if (subject === "ship") {
    // Classic compass & vessel emblem
    ctx.strokeStyle = "#fde68a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -20, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.moveTo(-42, 8);
    ctx.lineTo(42, 8);
    ctx.lineTo(28, 30);
    ctx.lineTo(-28, 30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.moveTo(0, -54);
    ctx.lineTo(30, 2);
    ctx.lineTo(-6, 2);
    ctx.closePath();
    ctx.fill();
  } else if (subject === "landmark") {
    // Classical arch & columns silhouette
    ctx.fillStyle = "#fde68a";
    ctx.fillRect(-52, 24, 104, 14);
    for (let c = -36; c <= 36; c += 24) {
      ctx.fillRect(c - 6, -24, 12, 48);
    }
    ctx.beginPath();
    ctx.moveTo(-58, -26);
    ctx.lineTo(0, -64);
    ctx.lineTo(58, -26);
    ctx.closePath();
    ctx.fill();
  } else {
    // Editorial globe & magnifying spotlight icon
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, -18, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -18, 20, 42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-42, -18);
    ctx.lineTo(42, -18);
    ctx.stroke();
    ctx.fillStyle = "#fbbf24";
    ctx.font = `900 15px "Cairo", sans-serif`;
    ctx.textAlign = "center";
    ctx.direction = isRtl ? "rtl" : "ltr";
    ctx.fillText(headline.slice(0, 14), 0, 46, 134);
  }

  // Crimson viewfinder corner brackets matching sticker aesthetic
  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 5.5;
  ctx.lineCap = "square";
  const bx1 = -90;
  const bx2 = 90;
  const by1 = -102;
  const by2 = 84;
  const arm = 22;
  [
    [bx1, by1, 1, 1],
    [bx2, by1, -1, 1],
    [bx1, by2, 1, -1],
    [bx2, by2, -1, -1],
  ].forEach(([bx, by, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(bx + dx * arm, by);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx, by + dy * arm);
    ctx.stroke();
  });

  ctx.restore();
}

function renderMotionCollageContent(input: RenderFaceless2DInput, w: number, h: number) {
  const { ctx, scene, tNorm, isRtl } = input;
  const cp = scene.collageProps;
  const useSunburst = cp.useSunburst !== false;
  const textCorpus = `${scene.headline} ${cp.polaroidCaption} ${cp.stampText}`.toLowerCase();
  const isSpaceCollage =
    cp.cutoutSubject === "astronaut" ||
    /قمر|فضاء|أبولو|صاروخ|moon|apollo|astronaut|space/.test(textCorpus);

  const cx = w * 0.5;
  const cy = h * 0.39;
  const customBg = getMegaBackgroundById(cp.bgTheme);
  if (customBg) {
    drawMegaBackgroundPreset(ctx, w, h, customBg, tNorm);
  } else if (useSunburst) {
    // Burnt-Orange & Cream Radial Sunburst
    const sunGrad = ctx.createRadialGradient(w * 0.5, h * 0.4, 20, w * 0.5, h * 0.45, w * 0.8);
    sunGrad.addColorStop(0, "#f5efe2");
    sunGrad.addColorStop(1, "#dfd4be");
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, w, h);

    const wedgeCount = 14;
    const rotOffset = tNorm * 0.14;
    ctx.save();
    for (let i = 0; i < wedgeCount; i++) {
      const a1 = (i / wedgeCount) * Math.PI * 2 + rotOffset;
      const a2 = a1 + (Math.PI * 2) / (wedgeCount * 2);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a1) * w * 1.1, cy + Math.sin(a1) * w * 1.1);
      ctx.lineTo(cx + Math.cos(a2) * w * 1.1, cy + Math.sin(a2) * w * 1.1);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? "#c85214" : "rgba(255,255,255,0.22)";
      ctx.fill();
    }
    ctx.restore();
  }

  if (useSunburst) {

    // Central Halftone Disc (Moon when Space template, Editorial Focal Disc otherwise)
    const discR = Math.min(w, h) * 0.27;
    if (isSpaceCollage) {
      drawHalftoneMoonDisc(ctx, cx, h * 0.4, discR);
    } else {
      drawHalftoneFocalDisc(ctx, cx, h * 0.4, discR, scene.accentColor || "#ea580c");
    }

    // Tilted Left & Right Torn Newspaper Cutouts dynamically bound to scene story
    const drift = (tNorm - 0.5) * 18;
    const leftMasthead = isSpaceCollage
      ? isRtl
        ? "أخبار الفضاء"
        : "SPACE CHRONICLE"
      : scene.statBadge || (isRtl ? "ملف وثائقي" : "ARCHIVE BRIEF");
    const leftHeadline = cp.cardTitles?.[0] || scene.headline;
    ctx.save();
    ctx.translate(w * 0.23 + drift * 0.4, h * 0.72);
    ctx.rotate(-0.085);
    drawTornNewspaperSheet(
      ctx,
      -w * 0.25,
      -h * 0.28,
      w * 0.48,
      h * 0.58,
      leftMasthead,
      leftHeadline,
      isRtl,
      3 + scene.sceneNumber * 7
    );
    ctx.restore();

    const rightMasthead =
      cp.cardTitles?.[1] ||
      (isSpaceCollage ? "The Daily Orbit" : scene.keywords?.[0] || (isRtl ? "تحليل" : "ANALYSIS"));
    const rightHeadline =
      cp.polaroidCaption ||
      (isSpaceCollage ? "MAN ON THE MOON" : scene.hookText || scene.headline);
    ctx.save();
    ctx.translate(w * 0.78 - drift * 0.4, h * 0.74);
    ctx.rotate(0.065);
    drawTornNewspaperSheet(
      ctx,
      -w * 0.24,
      -h * 0.26,
      w * 0.48,
      h * 0.56,
      rightMasthead,
      rightHeadline,
      isRtl && !isSpaceCollage,
      19 + scene.sceneNumber * 5
    );
    ctx.restore();

    // Hero Sticker Cutout Centerpiece (Astronaut for space collage, Topic Asset/Emblem otherwise)
    const pop = easeOutBack(clamp(tNorm * 3.2, 0.2, 1));
    const scale = clamp(h / 720, 0.68, 1.25) * 1.45;
    if (isSpaceCollage) {
      drawStickerAstronautCutout(ctx, w * 0.5, h * 0.56 - (1 - pop) * 35, scale, pop);
    } else {
      const subj: "ship" | "explorer" | "landmark" =
        cp.cutoutSubject === "ship" || cp.cutoutSubject === "landmark" ? cp.cutoutSubject : "explorer";
      drawStickerTopicCutout(
        ctx,
        w * 0.5,
        h * 0.55 - (1 - pop) * 35,
        scale,
        pop,
        subj,
        scene.accentColor || "#ea580c",
        scene.injectedAssets?.[0],
        scene.headline,
        isRtl
      );
    }

    // Tilted Red Ink Stamp (Topic year/badge rather than hardcoded 1969)
    const stampLabel = cp.stampText || scene.statBadge || `#${scene.sceneNumber}`;
    const stampPop = easeOutBack(clamp((tNorm - 0.2) * 3.5, 0, 1));
    if (stampPop > 0.05 && stampLabel) {
      ctx.save();
      ctx.translate(w * 0.29, h * 0.62);
      ctx.rotate(-0.18);
      ctx.scale(stampPop, stampPop);
      ctx.strokeStyle = "rgba(185, 28, 28, 0.88)";
      ctx.lineWidth = 4;
      roundRectPath(ctx, -88, -26, 176, 52, 6);
      ctx.stroke();
      ctx.fillStyle = "rgba(185, 28, 28, 0.9)";
      ctx.font = `900 ${Math.round(h * 0.032)}px "IBM Plex Mono", "Cairo", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(stampLabel.slice(0, 14), 0, 2, 160);
      ctx.restore();
    }
    return;
  }

  // Cartographic Archival Collage Mode (Historical Route / Map Evidence)
  const toneMap = {
    aged_newsprint: { bg1: "#e8dec8", bg2: "#cfc0a2", ink: "#1c1917", paper: "#f6efe0" },
    archival_sepia: { bg1: "#d8c4a0", bg2: "#b4976b", ink: "#291d12", paper: "#f2e5ce" },
    editorial_slate: { bg1: "#cbd5e1", bg2: "#94a3b8", ink: "#0f172a", paper: "#f1f5f9" },
  }[cp.paperTone];

  if (!customBg) {
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.1, w * 0.5, h * 0.5, w * 0.78);
    bg.addColorStop(0, toneMap.bg1);
    bg.addColorStop(1, toneMap.bg2);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
  }

  const driftX = (tNorm - 0.5) * 24;
  if (cp.showRouteLine) {
    ctx.save();
    ctx.strokeStyle = "rgba(180, 83, 9, 0.45)";
    ctx.lineWidth = 3.5;
    ctx.setLineDash([12, 8]);
    ctx.lineDashOffset = -tNorm * 90;
    ctx.beginPath();
    ctx.moveTo(w * 0.12 + driftX * 0.4, h * 0.68);
    ctx.bezierCurveTo(w * 0.34, h * 0.5, w * 0.56, h * 0.62, w * 0.84, h * 0.34);
    ctx.stroke();
    ctx.setLineDash([]);

    const count = clamp(cp.pinCount, 2, 5);
    for (let i = 0; i < count; i++) {
      const frac = i / Math.max(1, count - 1);
      const px = w * (0.14 + frac * 0.68) + driftX * 0.4;
      const py = h * (0.64 - Math.sin(frac * Math.PI * 1.1) * 0.18);
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.arc(px, py - 10, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(px, py - 10, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    if (cp.mapRouteLabel) {
      ctx.fillStyle = "rgba(28, 25, 23, 0.82)";
      ctx.font = `800 ${Math.round(h * 0.025)}px "Cairo", sans-serif`;
      ctx.textAlign = "center";
      ctx.direction = isRtl ? "rtl" : "ltr";
      ctx.fillText(cp.mapRouteLabel, w * 0.48 + driftX * 0.25, h * 0.73, w * 0.68);
    }
    ctx.restore();
  }

  // Torn Headline Cutout + Polaroid
  const mainW = w * 0.5;
  const mainH = h * 0.35;
  const mainX = (isRtl ? w * 0.44 : w * 0.06) + driftX * 0.25;
  const mainY = h * 0.12;

  ctx.save();
  drawTornNewspaperSheet(
    ctx,
    mainX,
    mainY,
    mainW,
    mainH,
    scene.statBadge || cp.cardTitles?.[0] || scene.hookText,
    scene.headline,
    isRtl,
    9 + scene.sceneNumber * 3
  );
  ctx.restore();

  const polW = w * 0.28;
  const polH = h * 0.42;
  const polX = (isRtl ? w * 0.07 : w * 0.65) - driftX * 0.35;
  const polY = h * 0.16;
  ctx.save();
  ctx.translate(polX + polW / 2, polY + polH / 2);
  ctx.rotate(0.05);
  ctx.fillStyle = "#faf8f5";
  ctx.shadowColor = "rgba(0,0,0,0.34)";
  ctx.shadowBlur = 18;
  ctx.fillRect(-polW / 2, -polH / 2, polW, polH);
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#292524";
  ctx.fillRect(-polW / 2 + 14, -polH / 2 + 16, polW - 28, polH * 0.68);

  if (scene.injectedAssets?.[0]) {
    drawAssetSymbolGraphic(ctx, scene.injectedAssets[0], 0, -polH * 0.09, Math.min(polW, polH) * 0.56);
  } else {
    ctx.strokeStyle = "#fde68a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -18, polW * 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-polW * 0.12, -18);
    ctx.lineTo(polW * 0.12, -18);
    ctx.moveTo(0, -18 - polW * 0.12);
    ctx.lineTo(0, -18 + polW * 0.12);
    ctx.stroke();
  }

  ctx.fillStyle = "#292524";
  ctx.font = `700 ${Math.round(h * 0.022)}px "Cairo", serif`;
  ctx.textAlign = "center";
  ctx.direction = isRtl ? "rtl" : "ltr";
  ctx.fillText(cp.polaroidCaption || scene.keywords?.[0] || scene.hookText, 0, polH / 2 - 22, polW - 24);
  ctx.restore();
}

function drawHandDrawnStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.44;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fillStyle = "#fde047";
  ctx.fill();
  ctx.strokeStyle = "#111827";
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.restore();
}

function renderDoodleContent(input: RenderFaceless2DInput, w: number, h: number) {
  const { ctx, scene, tNorm } = input;
  const dp = scene.doodleProps;

  const customDoodleBg = getMegaBackgroundById(dp.bgTheme);
  if (customDoodleBg) {
    drawMegaBackgroundPreset(ctx, w, h, customDoodleBg, tNorm);
  } else {
    // Notebook cream grid paper + bottom ruler ticks (matches Screenshot #2!)
    ctx.fillStyle = "#f9f7ef";
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
    ctx.lineWidth = 1;
    const step = Math.round(h * 0.072);
    for (let gx = step; gx < w; gx += step) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = step; gy < h; gy += step) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }
    // Bottom ruler calibration ticks
    ctx.strokeStyle = "rgba(100, 116, 139, 0.35)";
    ctx.lineWidth = 1.4;
    for (let rx = w * 0.52; rx < w * 0.96; rx += 14) {
      const tall = Math.round((rx / 14) % 4) === 0;
      ctx.beginPath();
      ctx.moveTo(rx, h);
      ctx.lineTo(rx, h - (tall ? 22 : 12));
      ctx.stroke();
    }
    ctx.restore();
  }

  const boilStep = Math.floor(tNorm * scene.durationSec * 6);
  const jx = ((boilStep * 31) % 3) - 1;
  const jy = ((boilStep * 47) % 3) - 1;

  if (dp.diagram === "doodle_studio") {
    // Screenshot #11: Astronaut on orange stool between two hand-drawn softbox tripods + sky-blue marker backdrop!
    ctx.save();
    ctx.translate(jx, jy);

    // Hatched sky-blue marker backdrop behind subject
    ctx.save();
    roundRectPath(ctx, w * 0.18, h * 0.06, w * 0.64, h * 0.72, 42);
    ctx.clip();
    ctx.strokeStyle = "#93c5fd";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    for (let y = h * 0.04; y < h * 0.88; y += 22) {
      ctx.beginPath();
      ctx.moveTo(w * 0.15, y + 18);
      ctx.lineTo(w * 0.85, y - 24);
      ctx.stroke();
    }
    ctx.restore();

    // Floor horizon ink line
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w * 0.06, h * 0.82);
    ctx.lineTo(w * 0.94, h * 0.82);
    ctx.stroke();

    // Softbox Tripod Helper
    const drawSoftbox = (sx: number, sy: number, dir: 1 | -1) => {
      ctx.save();
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 3.5;
      // Tripod legs
      ctx.beginPath();
      ctx.moveTo(sx, sy + 20);
      ctx.lineTo(sx - 28, h * 0.88);
      ctx.moveTo(sx, sy + 20);
      ctx.lineTo(sx + 28, h * 0.88);
      ctx.moveTo(sx, sy + 20);
      ctx.lineTo(sx, h * 0.86);
      ctx.stroke();

      // Softbox housing
      ctx.translate(sx, sy - 95);
      ctx.rotate(dir * 0.16);
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(-48 * dir, -55);
      ctx.lineTo(15 * dir, -72);
      ctx.lineTo(15 * dir, 72);
      ctx.lineTo(-48 * dir, 55);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Diffuser screen
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(15 * dir, -72);
      ctx.lineTo(66 * dir, -82);
      ctx.lineTo(66 * dir, 82);
      ctx.lineTo(15 * dir, 72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };
    drawSoftbox(w * 0.15, h * 0.42, 1);
    drawSoftbox(w * 0.85, h * 0.42, -1);

    // Orange stool
    const stX = w * 0.5;
    const stY = h * 0.65;
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(stX - 38, stY + 10);
    ctx.lineTo(stX - 58, h * 0.82);
    ctx.moveTo(stX + 38, stY + 10);
    ctx.lineTo(stX + 58, h * 0.82);
    ctx.moveTo(stX - 24, stY + 12);
    ctx.lineTo(stX - 18, h * 0.82);
    ctx.moveTo(stX + 24, stY + 12);
    ctx.lineTo(stX + 18, h * 0.82);
    ctx.moveTo(stX - 44, stY + 42);
    ctx.lineTo(stX + 44, stY + 42);
    ctx.stroke();

    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.ellipse(stX, stY + 4, 62, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute Chibi Astronaut standing on stool + green focus corners
    const bob = Math.sin(tNorm * Math.PI * 4) * 4;
    const ax = stX;
    const ay = stY - 78 + bob;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(ax - 32, ay - 2, 64, 62, 18);
    ctx.fill();
    ctx.stroke();
    // Pointing arm
    ctx.beginPath();
    ctx.moveTo(ax + 30, ay + 12);
    ctx.lineTo(ax + 78, ay - 8);
    ctx.stroke();
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.arc(ax + 82, ay - 10, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Helmet
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ax, ay - 38, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffedd5";
    ctx.beginPath();
    ctx.ellipse(ax, ay - 36, 36, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Eyes & smile
    ctx.fillStyle = "#111827";
    ctx.beginPath();
    ctx.arc(ax - 12, ay - 40, 4.5, 0, Math.PI * 2);
    ctx.arc(ax + 12, ay - 40, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ax, ay - 28, 10, 0.1, Math.PI - 0.1);
    ctx.fill();

    // Green camera AF brackets
    ctx.strokeStyle = "#16a34a";
    ctx.lineWidth = 5;
    const fW = 148;
    const fH = 146;
    [
      [ax - fW / 2, ay - 105, 1, 1],
      [ax + fW / 2, ay - 105, -1, 1],
      [ax - fW / 2, ay + fH - 105, 1, -1],
      [ax + fW / 2, ay + fH - 105, -1, -1],
    ].forEach(([bx, by, dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(bx + dx * 26, by);
      ctx.lineTo(bx, by);
      ctx.lineTo(bx, by + dy * 26);
      ctx.stroke();
    });

    drawHandDrawnStar(ctx, w * 0.31, h * 0.2, 13);
    drawHandDrawnStar(ctx, w * 0.69, h * 0.18, 12);
    drawHandDrawnStar(ctx, w * 0.65, h * 0.56, 15);
    drawHandDrawnStar(ctx, w * 0.05, h * 0.55, 13);
    ctx.restore();
    return;
  }

  // Bold 3D Extruded Header (supports Arabic & English cleanly without overflowing diagram area)
  ctx.save();
  const titleText = scene.headline.slice(0, 26);
  const titleSize = Math.round(clamp(h * 0.102, 32, 62));
  ctx.font = `900 ${titleSize}px "Cairo", "Fredoka", "Comic Sans MS", sans-serif`;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.direction = input.isRtl ? "rtl" : "ltr";
  ctx.fillStyle = "#f97316";
  ctx.fillText(titleText, w * 0.048, h * 0.068 + 6, w * 0.45);
  ctx.fillStyle = "#111827";
  ctx.fillText(titleText, w * 0.045, h * 0.062, w * 0.45);
  ctx.restore();

  if (dp.diagram === "space_earth_moon") {
    // Screenshot #2: Curved Hatched Earth + Pyramids + Gravity Arrows + Chibi Astronaut + Rocket + Smiling Moon!
    ctx.save();
    ctx.translate(jx, jy);

    // 1. Curved Earth Horizon on Lower-Left
    const earthX = w * 0.24;
    const earthY = h * 1.44;
    const earthR = h * 0.72;
    ctx.save();
    ctx.beginPath();
    ctx.arc(earthX, earthY, earthR, 0, Math.PI * 2);
    ctx.fillStyle = "#7dd3fc";
    ctx.fill();
    ctx.clip();
    // Diagonal marker strokes on ocean
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 7;
    for (let y = h * 0.65; y < h * 1.1; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w * 0.6, y - 35);
      ctx.stroke();
    }
    // Green continent blobs
    ctx.fillStyle = "#84cc16";
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(w * 0.14, h * 0.9, 95, 42, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(w * 0.37, h * 0.87, 78, 36, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(earthX, earthY, earthR, -Math.PI * 0.75, -Math.PI * 0.25);
    ctx.stroke();

    // Palm tree & Giza Pyramids on Earth Rim
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.moveTo(w * 0.08, h * 0.78);
    ctx.lineTo(w * 0.11, h * 0.7);
    ctx.lineTo(w * 0.15, h * 0.76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Orange Gravity Arrows + Label
    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 4;
    const drawGravityArrow = (ax: number, ay1: number, ay2: number) => {
      ctx.beginPath();
      ctx.moveTo(ax, ay1);
      ctx.lineTo(ax + 6, ay2);
      ctx.moveTo(ax - 4, ay2 - 12);
      ctx.lineTo(ax + 6, ay2);
      ctx.lineTo(ax + 15, ay2 - 10);
      ctx.stroke();
    };
    drawGravityArrow(w * 0.18, h * 0.52, h * 0.65);
    ctx.fillStyle = "#f97316";
    ctx.font = `800 ${Math.round(h * 0.036)}px "Cairo", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("جاذبية", w * 0.09, h * 0.58);

    // 2. Chibi Doodle Astronaut standing on Earth Curve
    const astX = w * 0.44;
    const astY = h * 0.64 + Math.sin(tNorm * Math.PI * 4) * 3;
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 4;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(astX - 24, astY - 10, 48, 48, 14);
    ctx.fill();
    ctx.stroke();
    // Pointing arm toward rocket/moon
    ctx.beginPath();
    ctx.moveTo(astX + 24, astY + 4);
    ctx.lineTo(astX + 62, astY - 8);
    ctx.stroke();
    // Helmet
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(astX, astY - 38, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffedd5";
    ctx.beginPath();
    ctx.ellipse(astX, astY - 36, 28, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#111827";
    ctx.beginPath();
    ctx.arc(astX - 9, astY - 40, 3.5, 0, Math.PI * 2);
    ctx.arc(astX + 9, astY - 40, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(astX, astY - 32, 7, 0.15, Math.PI - 0.15);
    ctx.stroke();

    // Distance label
    ctx.fillStyle = "#0284c7";
    ctx.font = `800 ${Math.round(h * 0.03)}px "Cairo", monospace`;
    ctx.fillText("٢٨٤,٤٠٠ كم", astX + 115, astY + 2);

    // 3. Flying Orange-and-White Rocket + Puff Smoke Trail
    const flyProgress = easeOutCubic(clamp(tNorm * 1.15, 0.1, 1));
    const rX = w * (0.48 + flyProgress * 0.11);
    const rY = h * (0.44 - Math.sin(flyProgress * Math.PI * 0.5) * 0.04);

    // Smoke puffs
    for (let s = 0; s < 5; s++) {
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rX - 66 - s * 24, rY - 22 + Math.sin(s * 1.1) * 5, 18 - s * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(rX, rY);
    ctx.rotate(0.14);
    // Fins & nose
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 3.8;
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.moveTo(-42, -26);
    ctx.lineTo(-60, -50);
    ctx.lineTo(-14, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-42, 26);
    ctx.lineTo(-64, 48);
    ctx.lineTo(-14, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Body hull
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(-46, -24);
    ctx.quadraticCurveTo(22, -38, 66, 0);
    ctx.quadraticCurveTo(22, 38, -46, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Orange nose cone
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.moveTo(26, -22);
    ctx.quadraticCurveTo(50, -14, 66, 0);
    ctx.quadraticCurveTo(50, 14, 26, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Circular porthole
    ctx.fillStyle = "#bae6fd";
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 4. Smiling Cratered Moon inside Compass Crosshair Rings
    const moonX = w * 0.78;
    const moonY = h * 0.28;
    const moonR = h * 0.145;
    ctx.strokeStyle = "rgba(100, 116, 139, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR * 1.24, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#e2e8f0";
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute sleeping/smiling face & craters on moon
    ctx.fillStyle = "#f8fafc";
    [
      [-0.32, -0.35, 0.15],
      [0.34, -0.4, 0.12],
      [0.42, 0.14, 0.16],
      [-0.44, 0.18, 0.12],
      [0.08, 0.48, 0.12],
    ].forEach(([ox, oy, cr]) => {
      ctx.beginPath();
      ctx.arc(moonX + ox * moonR, moonY + oy * moonR, cr * moonR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    // Closed happy eyes & smile
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(moonX - 18, moonY - 4, 8, 0, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(moonX + 18, moonY - 4, 8, 0, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(moonX, moonY + 6, 9, 0.15, Math.PI - 0.15);
    ctx.stroke();

    ctx.fillStyle = "#111827";
    ctx.font = `900 ${Math.round(h * 0.036)}px "Cairo", sans-serif`;
    ctx.fillText("القمر", moonX, moonY + moonR + 28);

    // Stars
    drawHandDrawnStar(ctx, w * 0.61, h * 0.09, 13);
    drawHandDrawnStar(ctx, w * 0.54, h * 0.16, 11);
    drawHandDrawnStar(ctx, w * 0.63, h * 0.25, 11);
    drawHandDrawnStar(ctx, w * 0.04, h * 0.51, 13);
    drawHandDrawnStar(ctx, w * 0.89, h * 0.54, 11);
    ctx.restore();
    return;
  }

  // Topic-driven hand-drawn diagrams on notebook grid paper
  const drawProg = clamp(tNorm * 2.2, 0.15, 1);
  const diagX = w * 0.48;
  const diagY = h * 0.16;
  const diagW = w * 0.46;
  const diagH = h * 0.56;
  ctx.save();
  ctx.translate(jx, jy);
  ctx.strokeStyle = dp.inkHex || "#111827";
  ctx.lineWidth = 4.2;
  ctx.lineCap = "round";

  if (dp.diagram === "finance_chart") {
    // Hand-drawn ascending bar columns + rising orange growth arrow + stat peak pill
    ctx.beginPath();
    ctx.moveTo(diagX + 24, diagY + 24);
    ctx.lineTo(diagX + 24, diagY + diagH - 30);
    ctx.lineTo(diagX + diagW - 18, diagY + diagH - 30);
    ctx.stroke();

    const bars = 4;
    for (let b = 0; b < bars; b++) {
      const bw = (diagW - 90) / bars - 14;
      const bh = ((b + 1) / bars) * (diagH - 95) * drawProg;
      const bx = diagX + 46 + b * ((diagW - 90) / bars);
      const by = diagY + diagH - 32 - bh;
      ctx.fillStyle = b === bars - 1 ? "#fed7aa" : "#e0f2fe";
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeRect(bx, by, bw, bh);
    }

    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 6;
    ctx.beginPath();
    for (let i = 0; i <= 18 * drawProg; i++) {
      const f = i / 18;
      const px = diagX + 36 + f * (diagW - 76);
      const py = diagY + diagH - 40 - Math.pow(f, 1.8) * (diagH - 96);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    if (scene.statBadge) {
      ctx.fillStyle = "#f97316";
      roundRectPath(ctx, diagX + diagW - 125, diagY + 10, 110, 38, 12);
      ctx.fill();
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = `900 ${Math.round(h * 0.03)}px "Cairo", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(scene.statBadge.slice(0, 10), diagX + diagW - 70, diagY + 29);
    }
  } else if (dp.diagram === "timeline_steps") {
    // Winding hand-drawn milestone track with 3 labeled keyword steps
    const nodes = [
      { x: diagX + diagW * 0.16, y: diagY + diagH * 0.72, num: "01", lbl: scene.keywords[0] || scene.statBadge },
      { x: diagX + diagW * 0.5, y: diagY + diagH * 0.44, num: "02", lbl: scene.keywords[1] || scene.hookText.slice(0, 12) },
      { x: diagX + diagW * 0.84, y: diagY + diagH * 0.24, num: "03", lbl: scene.keywords[2] || scene.headline.slice(0, 12) },
    ];
    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 6;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.moveTo(nodes[0].x, nodes[0].y);
    ctx.quadraticCurveTo(diagX + diagW * 0.34, diagY + diagH * 0.72, nodes[1].x, nodes[1].y);
    ctx.quadraticCurveTo(diagX + diagW * 0.66, diagY + diagH * 0.22, nodes[2].x, nodes[2].y);
    ctx.stroke();
    ctx.setLineDash([]);

    const activeNodeIdx = Math.min(2, Math.floor(tNorm * 3));
    nodes.forEach((nd, i) => {
      const active = i <= activeNodeIdx;
      ctx.fillStyle = i === activeNodeIdx ? "#f97316" : active ? "#fde047" : "#ffffff";
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(nd.x, nd.y, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = i === activeNodeIdx ? "#ffffff" : "#111827";
      ctx.font = `900 ${Math.round(h * 0.028)}px "IBM Plex Mono", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(nd.num, nd.x, nd.y + 1);

      ctx.fillStyle = "#111827";
      ctx.font = `800 ${Math.round(h * 0.025)}px "Cairo", sans-serif`;
      ctx.direction = input.isRtl ? "rtl" : "ltr";
      ctx.fillText((nd.lbl || "").slice(0, 16), nd.x, nd.y + 42, 120);
    });
  } else if (dp.diagram === "language_bubbles") {
    // Two hand-drawn dialogue bubbles with arrow & keyword badges
    const drawSpeech = (bx: number, by: number, bw: number, bh: number, fill: string, text: string) => {
      ctx.fillStyle = fill;
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 3.5;
      roundRectPath(ctx, bx, by, bw, bh, 22);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#111827";
      ctx.font = `800 ${Math.round(h * 0.032)}px "Cairo", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.direction = input.isRtl ? "rtl" : "ltr";
      ctx.fillText(text.slice(0, 18), bx + bw / 2, by + bh / 2, bw - 20);
    };
    drawSpeech(
      diagX + 16,
      diagY + 26,
      diagW * 0.56,
      diagH * 0.3,
      "#bae6fd",
      scene.keywords[0] || scene.statBadge || scene.headline
    );
    drawSpeech(
      diagX + diagW * 0.38,
      diagY + diagH * 0.52,
      diagW * 0.56,
      diagH * 0.3,
      "#fef08a",
      scene.keywords[1] || scene.hookText
    );
    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(diagX + diagW * 0.56, diagY + diagH * 0.38);
    ctx.quadraticCurveTo(diagX + diagW * 0.72, diagY + diagH * 0.42, diagX + diagW * 0.66, diagY + diagH * 0.51);
    ctx.stroke();
  } else if (dp.diagram === "science_atom") {
    const acx = diagX + diagW * 0.5;
    const acy = diagY + diagH * 0.48;
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.arc(acx, acy, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let r = 0; r < 3; r++) {
      ctx.save();
      ctx.translate(acx, acy);
      ctx.rotate((r * Math.PI) / 3 + tNorm * 0.8);
      ctx.beginPath();
      ctx.ellipse(0, 0, diagW * 0.36, diagH * 0.14, 0, 0, Math.PI * 2 * drawProg);
      ctx.stroke();
      const ex = Math.cos(tNorm * Math.PI * 4 + r) * diagW * 0.36;
      const ey = Math.sin(tNorm * Math.PI * 4 + r) * diagH * 0.14;
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(ex, ey, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // Rich hand-drawn idea lightbulb with filament, base & radiating marker strokes
    const bcx = diagX + diagW * 0.5;
    const bcy = diagY + diagH * 0.42;
    const br = 54 * drawProg;
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(bcx, bcy - 10, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Screw base & filament
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(bcx - 22, bcy + br - 18, 44, 24);
    ctx.strokeRect(bcx - 22, bcy + br - 18, 44, 24);
    ctx.beginPath();
    ctx.moveTo(bcx - 10, bcy + br - 18);
    ctx.lineTo(bcx - 6, bcy - 12);
    ctx.lineTo(bcx + 6, bcy - 12);
    ctx.lineTo(bcx + 10, bcy + br - 18);
    ctx.stroke();

    // Radiating orange marker rays
    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 4.5;
    for (let r = 0; r < 6; r++) {
      const a = -Math.PI * 0.9 + (r / 5) * Math.PI * 0.8;
      ctx.beginPath();
      ctx.moveTo(bcx + Math.cos(a) * (br + 14), bcy - 10 + Math.sin(a) * (br + 14));
      ctx.lineTo(bcx + Math.cos(a) * (br + 34), bcy - 10 + Math.sin(a) * (br + 34));
      ctx.stroke();
    }
  }

  // Keyword sticky pills & hook card on left board column
  if (scene.hookText) {
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 3;
    roundRectPath(ctx, w * 0.05, h * 0.22, w * 0.39, h * 0.1, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f97316";
    ctx.font = `800 ${Math.round(h * 0.028)}px "Cairo", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = input.isRtl ? "rtl" : "ltr";
    ctx.fillText(scene.hookText.slice(0, 32), w * 0.245, h * 0.27, w * 0.36);
  }

  scene.keywords.slice(0, 3).forEach((kw, idx) => {
    const nx = w * 0.055 + idx * (w * 0.132);
    const ny = h * 0.37 + (idx % 2) * 14;
    ctx.fillStyle = idx === 1 ? "#bae6fd" : idx === 2 ? "#fed7aa" : "#fef08a";
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 3;
    roundRectPath(ctx, nx, ny, w * 0.12, h * 0.095, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#111827";
    ctx.font = `800 ${Math.round(h * 0.025)}px "Cairo", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = input.isRtl ? "rtl" : "ltr";
    ctx.fillText(kw.slice(0, 14), nx + w * 0.06, ny + h * 0.0475, w * 0.11);
  });
  ctx.restore();
}

function drawComicEyePanel(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // Warm comic skin + crimson split shadow
  const bg = ctx.createLinearGradient(x, y, x + w, y);
  bg.addColorStop(0, "#881337");
  bg.addColorStop(0.32, "#be185d");
  bg.addColorStop(0.45, "#fdba74");
  bg.addColorStop(1, "#fb923c");
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  // Halftone shadow dots
  ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
  for (let gx = x + 10; gx < x + w; gx += 12) {
    for (let gy = y + 10; gy < y + h; gy += 12) {
      if (gx < x + w * 0.42 || gx > x + w * 0.85) {
        ctx.beginPath();
        ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Intense comic eyes
  const drawEye = (ex: number, ey: number, ew: number, eh: number) => {
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ex - ew, ey);
    ctx.quadraticCurveTo(ex, ey - eh, ex + ew, ey);
    ctx.quadraticCurveTo(ex, ey + eh * 0.78, ex - ew, ey);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cyan iris + black pupil + fiery orange glint
    ctx.fillStyle = "#0ea5e9";
    ctx.beginPath();
    ctx.arc(ex, ey - 2, eh * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#020617";
    ctx.beginPath();
    ctx.arc(ex, ey - 2, eh * 0.21, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ex - 6, ey - 9, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.arc(ex + 9, ey + 5, 4, 0, Math.PI * 2);
    ctx.fill();

    // Heavy black eyebrow
    ctx.strokeStyle = "#020617";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(ex - ew * 1.1, ey - eh * 0.65);
    ctx.quadraticCurveTo(ex, ey - eh * 1.35, ex + ew * 1.05, ey - eh * 0.55);
    ctx.stroke();
  };

  drawEye(x + w * 0.28, y + h * 0.56, w * 0.14, h * 0.28);
  drawEye(x + w * 0.68, y + h * 0.56, w * 0.14, h * 0.28);

  // Heavy nose shadow stroke
  ctx.fillStyle = "#020617";
  ctx.fillRect(x + w * 0.42, y, 10, h);
  ctx.restore();
}

function drawComicButtonPanel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  tNorm: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  ctx.fillStyle = "#1e3a8a";
  ctx.fillRect(x, y, w, h);

  // Console surface
  ctx.fillStyle = "#334155";
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.58);
  ctx.lineTo(x + w, y + h * 0.5);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();

  // Hazard caution stripes around button base
  const bx = x + w * 0.56;
  const by = y + h * 0.72;
  ctx.save();
  ctx.translate(bx, by);
  ctx.scale(1, 0.42);
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#facc15" : "#09090b";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, w * 0.22, (i / 16) * Math.PI * 2, ((i + 1) / 16) * Math.PI * 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Giant Red Launch Button
  const press = Math.sin(tNorm * Math.PI * 4) * 5;
  ctx.fillStyle = "#94a3b8";
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(bx, by, w * 0.16, h * 0.14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#f97316";
  ctx.beginPath();
  ctx.ellipse(bx, by - 10 + press * 0.5, w * 0.13, h * 0.11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // White/Blue Gloved Comic Finger Reaching Button
  ctx.save();
  ctx.translate(x + w * 0.2, y + h * 0.22 + press);
  ctx.fillStyle = "#e2e8f0";
  ctx.strokeStyle = "#020617";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-95, -24, 185, 58, 22);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(45, -18, 34, 102, 16);
  ctx.fill();
  ctx.stroke();
  // Blue finger shadow tip
  ctx.fillStyle = "#3b82f6";
  ctx.beginPath();
  ctx.roundRect(48, 52, 28, 30, 12);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawComicLaunchpadPanel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  captionBox: string
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // Dramatic Twilight & Orange Smoke Sky
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, "#0f172a");
  sky.addColorStop(0.45, "#9a3412");
  sky.addColorStop(1, "#1e1b4b");
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  // Orange halftone moon
  ctx.fillStyle = "#fdba74";
  ctx.strokeStyle = "#020617";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + w * 0.62, y + h * 0.22, w * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Steel truss launch tower (left side of panel)
  ctx.strokeStyle = "#020617";
  ctx.lineWidth = 4;
  const tx = x + w * 0.16;
  const tw = w * 0.22;
  ctx.strokeRect(tx, y + 10, tw, h * 0.85);
  for (let row = 0; row < 10; row++) {
    const ry = y + 20 + row * (h * 0.08);
    ctx.beginPath();
    ctx.moveTo(tx, ry);
    ctx.lineTo(tx + tw, ry + h * 0.08);
    ctx.moveTo(tx + tw, ry);
    ctx.lineTo(tx, ry + h * 0.08);
    ctx.stroke();
  }

  // Sleek Vertical White & Orange Comic Rocket
  const rx = x + w * 0.52;
  ctx.fillStyle = "#f8fafc";
  ctx.strokeStyle = "#020617";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(rx - w * 0.09, y + h * 0.85);
  ctx.lineTo(rx - w * 0.055, y + h * 0.25);
  ctx.lineTo(rx, y + h * 0.13);
  ctx.lineTo(rx + w * 0.055, y + h * 0.25);
  ctx.lineTo(rx + w * 0.09, y + h * 0.85);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Orange nose & band + MUTOQIN stencil
  ctx.fillStyle = "#f97316";
  ctx.beginPath();
  ctx.moveTo(rx - w * 0.036, y + h * 0.21);
  ctx.lineTo(rx, y + h * 0.13);
  ctx.lineTo(rx + w * 0.036, y + h * 0.21);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(rx - w * 0.072, y + h * 0.36, w * 0.144, h * 0.045);

  ctx.save();
  ctx.translate(rx, y + h * 0.56);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = "#0f172a";
  ctx.font = `900 ${Math.round(w * 0.06)}px "IBM Plex Mono", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("MUTQIN", 0, 0);
  ctx.restore();

  // Billowing Cream Exhaust Clouds at bottom
  ctx.fillStyle = "#fef3c7";
  ctx.strokeStyle = "#020617";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  for (let i = 0; i <= 5; i++) {
    ctx.arc(x + (w * i) / 5, y + h * 0.96, w * 0.16, Math.PI, 0);
  }
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Top Caption Banner ("قاعدة الإطلاق ٥")
  if (captionBox) {
    ctx.fillStyle = "#fef3c7";
    ctx.strokeStyle = "#020617";
    ctx.lineWidth = 3.5;
    ctx.fillRect(x + w * 0.45, y + 18, w * 0.52, 42);
    ctx.strokeRect(x + w * 0.45, y + 18, w * 0.52, 42);
    ctx.fillStyle = "#09090b";
    ctx.font = `900 ${Math.round(h * 0.045)}px "Cairo", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(captionBox, x + w * 0.71, y + 39, w * 0.48);
  }
  ctx.restore();
}

function drawComicSpotlightPanel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  scene: FacelessScene,
  captionBox: string,
  isRtl: boolean,
  tNorm: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, "#0f172a");
  sky.addColorStop(0.55, scene.accentColor || "#9a3412");
  sky.addColorStop(1, "#1e1b4b");
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  // Comic radial action lines converging at center
  const cx = x + w * 0.5;
  const cy = y + h * 0.56;
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + tNorm * 0.2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * w * 0.14, cy + Math.sin(a) * h * 0.14);
    ctx.lineTo(cx + Math.cos(a) * w * 0.8, cy + Math.sin(a) * h * 0.8);
    ctx.stroke();
  }

  // City / Horizon silhouette at bottom
  ctx.fillStyle = "rgba(2, 6, 23, 0.7)";
  for (let b = 0; b < 7; b++) {
    const bw = w / 7;
    const bh = h * (0.14 + ((b * 37) % 18) * 0.008);
    ctx.fillRect(x + b * bw, y + h - bh, bw + 2, bh);
  }

  // Center Spotlight Comic Badge with Asset or Headline Keyword
  const badgeR = Math.min(w, h) * 0.28;
  ctx.fillStyle = "#fef3c7";
  ctx.strokeStyle = "#020617";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, badgeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (scene.injectedAssets?.[0]) {
    drawAssetSymbolGraphic(ctx, scene.injectedAssets[0], cx, cy - 6, badgeR * 1.45);
  } else {
    ctx.fillStyle = "#09090b";
    ctx.font = `900 ${Math.round(h * 0.068)}px "Cairo", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = isRtl ? "rtl" : "ltr";
    ctx.fillText(scene.statBadge || scene.keywords?.[0] || scene.headline.slice(0, 10), cx, cy, badgeR * 1.7);
  }

  const label = captionBox || scene.headline;
  if (label) {
    ctx.fillStyle = "#fef3c7";
    ctx.strokeStyle = "#020617";
    ctx.lineWidth = 3.5;
    ctx.fillRect(x + w * 0.08, y + 18, w * 0.84, 44);
    ctx.strokeRect(x + w * 0.08, y + 18, w * 0.84, 44);
    ctx.fillStyle = "#09090b";
    ctx.font = `900 ${Math.round(h * 0.044)}px "Cairo", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = isRtl ? "rtl" : "ltr";
    ctx.fillText(label.slice(0, 26), x + w * 0.5, y + 40, w * 0.78);
  }
  ctx.restore();
}

function renderMotionComicsContent(input: RenderFaceless2DInput, w: number, h: number) {
  const { ctx, scene, tNorm, isRtl } = input;
  const mc = scene.comicProps;
  const comicSpaceCorpus = `${scene.headline} ${mc.captionBox} ${scene.narration}`.toLowerCase();
  const useRocketPad = /صاروخ|فضاء|قمر|قاعدة الإطلاق|launch pad|rocket|moon|space|apollo/.test(
    comicSpaceCorpus
  );

  const customComicBg = getMegaBackgroundById(mc.bgTheme);

  if (mc.layout === "cards_showcase") {
    // Deep crimson stage or selected custom Mega background + 3 tilted white Polaroid cards
    if (customComicBg) {
      drawMegaBackgroundPreset(ctx, w, h, customComicBg, tNorm);
      ctx.fillStyle = "rgba(0,0,0,0.2)";
      ctx.fillRect(0, 0, w, h);
    } else {
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, w * 0.75);
      bg.addColorStop(0, "#7f1d1d");
      bg.addColorStop(1, "#1e0507");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
    }

    const cards = [
      { label: scene.keywords[0] || "تشويق", color: "#9333ea", icon: "hourglass", rot: -0.025, cx: w * 0.19, type: "btn" },
      { label: scene.keywords[1] || "مغامرات", color: "#1d4ed8", icon: "map", rot: 0.015, cx: w * 0.5, type: "pad" },
      { label: scene.keywords[2] || "رعب", color: "#dc2626", icon: "ghost", rot: 0.03, cx: w * 0.81, type: "eye" },
    ] as const;

    cards.forEach((c, idx) => {
      const pop = easeOutBack(clamp((tNorm - idx * 0.08) * 3.5, 0.25, 1));
      const cw = w * 0.27;
      const ch = h * 0.68;
      ctx.save();
      ctx.translate(c.cx, h * 0.48 + (1 - pop) * 24);
      ctx.rotate(c.rot);
      ctx.scale(pop, pop);

      ctx.shadowColor = "rgba(0,0,0,0.5)";
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 12;
      ctx.fillStyle = "#fafaf9";
      roundRectPath(ctx, -cw / 2, -ch / 2, cw, ch, 8);
      ctx.fill();
      ctx.shadowColor = "transparent";

      const ix = -cw / 2 + 12;
      const iy = -ch / 2 + 14;
      const iw = cw - 24;
      const ih = ch * 0.72;
      if (c.type === "btn") drawComicButtonPanel(ctx, ix, iy, iw, ih, tNorm);
      else if (c.type === "pad") {
        if (useRocketPad) drawComicLaunchpadPanel(ctx, ix, iy, iw, ih, "");
        else drawComicSpotlightPanel(ctx, ix, iy, iw, ih, scene, "", isRtl, tNorm);
      } else drawComicEyePanel(ctx, ix, iy, iw, ih);

      ctx.strokeStyle = "#09090b";
      ctx.lineWidth = 3;
      ctx.strokeRect(ix, iy, iw, ih);

      ctx.fillStyle = c.color;
      ctx.font = `900 ${Math.round(h * 0.068)}px "Cairo", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.direction = isRtl ? "rtl" : "ltr";
      ctx.fillText(c.label, 0, ch * 0.36, cw - 20);

      // Floating squircle corner icon tile (renders topic asset when present!)
      const iconS = Math.round(cw * 0.34);
      const bx = cw * 0.22;
      const by = -ch / 2 - 22;
      ctx.shadowColor = "rgba(0,0,0,0.35)";
      ctx.shadowBlur = 14;
      roundRectPath(ctx, bx, by, iconS, iconS, 16);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.shadowColor = "transparent";
      const customAsset = scene.injectedAssets?.[idx];
      const icx = bx + iconS / 2;
      const icy = by + iconS / 2;
      if (customAsset) {
        drawAssetSymbolGraphic(ctx, customAsset, icx, icy, iconS * 0.74);
      } else {
        ctx.strokeStyle = c.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        if (c.icon === "hourglass") {
          ctx.moveTo(icx - 14, icy - 16);
          ctx.lineTo(icx + 14, icy - 16);
          ctx.lineTo(icx - 14, icy + 16);
          ctx.lineTo(icx + 14, icy + 16);
          ctx.closePath();
        } else if (c.icon === "map") {
          ctx.rect(icx - 16, icy - 12, 32, 24);
          ctx.arc(icx + 8, icy + 6, 5, 0, Math.PI * 2);
        } else {
          ctx.arc(icx, icy - 4, 14, Math.PI, 0);
          ctx.lineTo(icx + 14, icy + 16);
          ctx.lineTo(icx - 14, icy + 16);
          ctx.closePath();
        }
        ctx.stroke();
      }
      ctx.restore();
    });
    return;
  }

  // Tilted Comic Board with Custom Mega Background OR Halftone Gradient
  if (customComicBg) {
    drawMegaBackgroundPreset(ctx, w, h, customComicBg, tNorm);
  } else {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#1d4ed8");
    bg.addColorStop(0.55, "#1e1b4b");
    bg.addColorStop(1, "#7f1d1d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
  }

  // Comic Ben-Day Halftone Dots across background
  ctx.fillStyle = "rgba(15, 23, 42, 0.35)";
  const step = 16;
  for (let gx = 8; gx < w; gx += step) {
    for (let gy = 8; gy < h; gy += step) {
      const r = 1.6 + (gx / w) * 3.4 * mc.halftoneIntensity;
      ctx.beginPath();
      ctx.arc(gx, gy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const drawFramed = (
    x: number,
    y: number,
    pw: number,
    ph: number,
    painter: () => void
  ) => {
    painter();
    ctx.strokeStyle = "#fef3c7";
    ctx.lineWidth = 6;
    ctx.strokeRect(x, y, pw, ph);
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x + 3, y + 3, pw - 6, ph - 6);
  };

  const paintRightActionPanel = (px: number, py: number, pw: number, ph: number) => {
    if (useRocketPad) drawComicLaunchpadPanel(ctx, px, py, pw, ph, mc.captionBox);
    else drawComicSpotlightPanel(ctx, px, py, pw, ph, scene, mc.captionBox, isRtl, tNorm);
  };

  if (mc.layout === "splash_hero") {
    drawFramed(w * 0.04, h * 0.05, w * 0.92, h * 0.88, () =>
      paintRightActionPanel(w * 0.04, h * 0.05, w * 0.92, h * 0.88)
    );
  } else if (mc.layout === "split_2") {
    drawFramed(w * 0.04, h * 0.06, w * 0.44, h * 0.86, () =>
      drawComicEyePanel(ctx, w * 0.04, h * 0.06, w * 0.44, h * 0.86)
    );
    drawFramed(w * 0.51, h * 0.06, w * 0.45, h * 0.86, () =>
      paintRightActionPanel(w * 0.51, h * 0.06, w * 0.45, h * 0.86)
    );
  } else {
    // Triple Action (3-Panel Comic Layout)
    drawFramed(w * 0.03, h * 0.05, w * 0.53, h * 0.45, () =>
      drawComicEyePanel(ctx, w * 0.03, h * 0.05, w * 0.53, h * 0.45)
    );
    drawFramed(w * 0.03, h * 0.53, w * 0.47, h * 0.41, () =>
      drawComicButtonPanel(ctx, w * 0.03, h * 0.53, w * 0.47, h * 0.41, tNorm)
    );
    drawFramed(w * 0.58, h * 0.05, w * 0.38, h * 0.89, () =>
      paintRightActionPanel(w * 0.58, h * 0.05, w * 0.38, h * 0.89)
    );
  }

  // Exploding Cyan Starburst SFX Overlay (pops in mid-scene just like Screenshot #5!)
  const burstAppear = easeOutBack(clamp((tNorm - 0.16) * 3.6, 0, 1));
  if (burstAppear > 0.08 && mc.sfxBurst.trim()) {
    ctx.save();
    ctx.translate(w * 0.44, h * 0.5);
    ctx.scale(burstAppear, burstAppear);

    // 20-spike cyan comic explosion polygon
    ctx.beginPath();
    const spikes = 20;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? Math.min(w, h) * 0.46 : Math.min(w, h) * 0.27;
      const a = (i / (spikes * 2)) * Math.PI * 2;
      const px = Math.cos(a) * r * 1.25;
      const py = Math.sin(a) * r * 0.92;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = "#22d3ee";
    ctx.fill();
    ctx.strokeStyle = "#020617";
    ctx.lineWidth = 5;
    ctx.stroke();

    // Stacked 2-line extruded comic burst text
    const parts = mc.sfxBurst.trim().split(/\s+/);
    const line1 = parts[0] || "MOTION";
    const line2 = parts.slice(1).join(" ") || "";
    const fs = Math.round(clamp(h * 0.115, 34, 72));
    ctx.font = `900 ${fs}px Impact, "Cairo", "Arial Black", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.rotate(-0.07);

    const drawExtrudedComicWord = (txt: string, oy: number, topHex: string, botHex: string) => {
      ctx.fillStyle = "#020617";
      ctx.fillText(txt, 7, oy + 7);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 8;
      ctx.strokeText(txt, 0, oy);
      ctx.strokeStyle = "#020617";
      ctx.lineWidth = 3.5;
      ctx.strokeText(txt, 0, oy);
      const tg = ctx.createLinearGradient(0, oy - fs * 0.45, 0, oy + fs * 0.45);
      tg.addColorStop(0, topHex);
      tg.addColorStop(1, botHex);
      ctx.fillStyle = tg;
      ctx.fillText(txt, 0, oy);
    };

    if (line2) {
      drawExtrudedComicWord(line1, -fs * 0.48, "#fde047", "#f97316");
      drawExtrudedComicWord(line2, fs * 0.48, "#fb7185", "#be123c");
    } else {
      drawExtrudedComicWord(line1, 0, "#fde047", "#f97316");
    }
    ctx.restore();
  }
}

function drawSquircleFloatingIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  style: "openai_knot" | "starburst_orange" | "starburst_cream",
  rot: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  // Drop shadow on card below
  ctx.shadowColor = "rgba(15, 23, 42, 0.18)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 12;

  const r = size * 0.24;
  // Subtle 3D rim edge
  roundRectPath(ctx, -size / 2 - 2, -size / 2, size + 2, size + 2, r);
  ctx.fillStyle =
    style === "starburst_orange"
      ? "#c2410c"
      : style === "starburst_cream"
      ? "#d6cbb5"
      : "#e2e8f0";
  ctx.fill();

  ctx.shadowColor = "transparent";
  roundRectPath(ctx, -size / 2, -size / 2, size, size, r);
  ctx.fillStyle =
    style === "starburst_orange"
      ? "#ea6a38"
      : style === "starburst_cream"
      ? "#f3ebd9"
      : "#ffffff";
  ctx.fill();

  if (style === "openai_knot") {
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = Math.max(2.6, size * 0.042);
    const rr = size * 0.17;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * rr * 0.72, Math.sin(a) * rr * 0.72, rr * 0.78, a, a + Math.PI * 1.15);
      ctx.stroke();
    }
  } else {
    // 10-ray Claude-style starburst glyph
    ctx.fillStyle = style === "starburst_orange" ? "#ffffff" : "#e36938";
    const rays = 10;
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.roundRect(-size * 0.032, -size * 0.34, size * 0.064, size * 0.25, 4);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

function renderKineticContent(input: RenderFaceless2DInput, w: number, h: number) {
  const { ctx, scene, tNorm, isRtl } = input;
  const kp = scene.kineticProps;

  if (kp.layout === "metric_cards") {
    renderMetricCardsPro(ctx, w, h, scene, tNorm, isRtl);
    return;
  }

  // Standard Swiss Kinetic Typography Layouts
  const themes = {
    obsidian: { bg: "#090d14", fg: "#f8fafc", sub: "#94a3b8", grid: "rgba(148,163,184,0.08)" },
    paper_light: { bg: "#f6f5f0", fg: "#0f172a", sub: "#475569", grid: "rgba(15,23,42,0.07)" },
    crimson_noir: { bg: "#14070a", fg: "#fff1f2", sub: "#fda4af", grid: "rgba(251,113,133,0.09)" },
    cobalt_studio: { bg: "#081226", fg: "#f0f9ff", sub: "#7dd3fc", grid: "rgba(56,189,248,0.09)" },
  }[kp.bgTone];

  ctx.fillStyle = themes.bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = themes.grid;
  ctx.lineWidth = 1;
  for (let gx = w * 0.1; gx < w; gx += w * 0.16) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }

  const accent = scene.accentColor || "#f97316";
  ctx.save();
  ctx.fillStyle = accent;
  ctx.font = `800 ${Math.round(h * 0.025)}px "IBM Plex Mono", "Cairo", sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText(`${scene.statBadge}  ·  ${kp.subTag}`, w * 0.5, h * 0.16);
  ctx.restore();

  const words = scene.headline.trim().split(/\s+/).filter(Boolean);
  const wordSize = Math.round(clamp(h * 0.095, 36, 72));
  ctx.font = `900 ${wordSize}px "Cairo", "Plus Jakarta Sans", sans-serif`;
  ctx.textBaseline = "middle";

  const rows: string[][] = [];
  let rowBuf: string[] = [];
  let rowWidth = 0;
  for (const word of words) {
    const ww = ctx.measureText(word).width + 32;
    if (rowWidth + ww > w * 0.8 && rowBuf.length > 0) {
      rows.push(rowBuf);
      rowBuf = [word];
      rowWidth = ww;
    } else {
      rowBuf.push(word);
      rowWidth += ww;
    }
  }
  if (rowBuf.length) rows.push(rowBuf);

  const rowHeight = wordSize * 1.42;
  const startY = h * 0.45 - ((rows.length - 1) * rowHeight) / 2;
  let globalIdx = 0;
  const totalWords = Math.max(1, words.length);

  rows.forEach((rowWords, rIdx) => {
    const ordered = isRtl ? [...rowWords].reverse() : rowWords;
    const widths = ordered.map((wd) => ctx.measureText(wd).width + 32);
    const totalRowW = widths.reduce((s, v) => s + v, 0);
    let cursorX = (w - totalRowW) / 2;

    ordered.forEach((word, wIdx) => {
      const logicalIdx = isRtl ? globalIdx + (ordered.length - 1 - wIdx) : globalIdx + wIdx;
      const pop = easeOutBack(clamp((tNorm - (logicalIdx / totalWords) * 0.45) * 4, 0, 1));
      const wordW = widths[wIdx];
      const cx = cursorX + wordW / 2;
      const cy =
        startY +
        rIdx * rowHeight +
        (kp.layout === "diagonal_cascade" ? (wIdx - 1) * 12 : 0);

      const isEmph =
        kp.emphasisWord && word.toLowerCase().includes(kp.emphasisWord.trim().toLowerCase());

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(pop, pop);
      ctx.globalAlpha = clamp(pop, 0, 1);

      if (isEmph) {
        roundRectPath(ctx, -wordW / 2 + 4, -wordSize * 0.58, wordW - 8, wordSize * 1.16, 14);
        ctx.fillStyle = accent;
        ctx.fill();
        ctx.fillStyle = "#ffffff";
      } else {
        ctx.fillStyle = themes.fg;
      }
      ctx.textAlign = "center";
      ctx.fillText(word, 0, 2);
      ctx.restore();
      cursorX += wordW;
    });
    globalIdx += rowWords.length;
  });
}

function renderInnerStyleContent(input: RenderFaceless2DInput, w: number, h: number) {
  const { scene } = input;
  if (scene.styleId === "motion_collage") {
    renderMotionCollageContent(input, w, h);
  } else if (scene.styleId === "doodle_animation") {
    renderDoodleContent(input, w, h);
  } else if (scene.styleId === "motion_comics") {
    renderMotionComicsContent(input, w, h);
  } else {
    renderKineticContent(input, w, h);
  }
  drawStyleMatchedAssets(input.ctx, w, h, scene, input.tNorm, input.isRtl);
}

export function renderFaceless2DFrame(input: RenderFaceless2DInput) {
  const { ctx, width: w, height: h, scene, tNorm, transitionFade = 0 } = input;
  ctx.clearRect(0, 0, w, h);

  const graphicType: GraphicLookType = scene.graphicType || "mutqin_pro";

  const isLightOutside =
    graphicType === "editorial_grid" ||
    (graphicType === "mutqin_pro" && scene.styleId === "doodle_animation") ||
    (scene.styleId === "kinetic_typography" && scene.kineticProps.layout === "metric_cards");

  const useFloatingCard =
    graphicType === "mutqin_pro" &&
    !(scene.styleId === "motion_comics" && scene.comicProps.layout === "cards_showcase") &&
    !(scene.styleId === "kinetic_typography" && scene.kineticProps.layout === "metric_cards");

  if (useFloatingCard) {
    // 1. Clean Graph Grid Outer Backdrop (matching Screenshots #2, #3, #4, #5!)
    drawGraphGridBackdrop(ctx, w, h, !isLightOutside);

    // 2. Tilted Floating Rounded Stage Card
    const cardW = w * 0.86;
    const cardH = h * 0.77;
    const cardX = w * 0.048;
    const cardY = h * 0.042;
    const tilt = scene.styleId === "doodle_animation" ? -0.01 : -0.008;

    ctx.save();
    ctx.translate(cardX + cardW / 2, cardY + cardH / 2);
    ctx.rotate(tilt);
    ctx.translate(-(cardX + cardW / 2), -(cardY + cardH / 2));

    ctx.shadowColor = "rgba(0, 0, 0, 0.44)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 16;
    roundRectPath(ctx, cardX, cardY, cardW, cardH, 22);
    ctx.fillStyle = "#0b0f17";
    ctx.fill();
    ctx.shadowColor = "transparent";

    ctx.save();
    roundRectPath(ctx, cardX, cardY, cardW, cardH, 22);
    ctx.clip();
    ctx.translate(cardX, cardY);
    renderInnerStyleContent({ ...input, width: cardW, height: cardH }, cardW, cardH);
    ctx.restore();

    ctx.strokeStyle = isLightOutside ? "rgba(15, 23, 42, 0.14)" : "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = 2;
    roundRectPath(ctx, cardX, cardY, cardW, cardH, 22);
    ctx.stroke();
    ctx.restore();

    // 3. Signature Orange Overlapping Squircle Corner Badge reflecting actual Scene Number (1, 2, 3, 4...)
    const badgeSize = Math.round(Math.min(w, h) * 0.21);
    drawOrangeCornerBadge(
      ctx,
      cardX + cardW - badgeSize * 0.36,
      cardY + 10,
      badgeSize,
      String(scene.sceneNumber || 1)
    );
  } else {
    // Full-bleed render (editorial_grid, cinematic_dark, studio_viewfinder, or full-bleed cards showcase)
    renderInnerStyleContent(input, w, h);

    if (graphicType === "cinematic_dark") {
      const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.72);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(0,0,0,0.42)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  }

  // Optional Viewfinder REC HUD overlay when user picks "studio_viewfinder" graphic look
  if (graphicType === "studio_viewfinder") {
    drawViewfinderOverlay(ctx, w, h, tNorm * scene.durationSec + 2.25);
  }

  // Mutqin Word-Tile Captions centered at bottom across every frame
  drawWordTileCaptions(
    ctx,
    w,
    h,
    scene.narration,
    tNorm,
    input.isRtl,
    input.isSpeaking,
    input.voiceTimeSec,
    scene.wordTimings,
    scene.kineticProps?.emphasisWord,
    true
  );

  if (transitionFade > 0.01) {
    ctx.save();
    ctx.fillStyle = `rgba(4, 6, 12, ${clamp(transitionFade, 0, 0.9)})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}
