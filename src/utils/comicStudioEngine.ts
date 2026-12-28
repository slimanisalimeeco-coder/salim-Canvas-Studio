import { computeLipSyncAndWordIndex } from "./subtitleSync";
import type { WordTiming } from "./stickmanEngine";
import {
  COMIC_SFX_LIST,
  getComicStyleDef,
  type ComicBubbleKind,
  type ComicCharacterRole,
  type ComicEmotionId,
  type ComicPoseId,
  type ComicPropId,
  type ComicScene,
  type ComicSettingId,
  type ComicSfxId,
  type ComicStyleDef,
} from "./comicStudioTypes";
import { UNIVERSAL_ICON_ATLAS, drawUniversalIcon } from "./universalIconAtlas";
import {
  getMotionPhysicsOffsets,
  resolveSmartSceneMotion,
  type MotionPhysicsOffsets,
} from "./smartMotionChoreographer";

const FONT_COMIC = `"Cairo", "IBM Plex Sans Arabic", "Outfit", system-ui, sans-serif`;
const FONT_DISPLAY = `"Outfit", "Cairo", "IBM Plex Sans Arabic", Impact, sans-serif`;
const FONT_MONO = `"JetBrains Mono", ui-monospace, monospace`;

export interface ComicRenderInput {
  canvas: HTMLCanvasElement;
  scene: ComicScene;
  issueTitle: string;
  issueNumber: number;
  sceneIndex: number;
  totalScenes: number;
  tNorm: number; // 0..1 within current scene
  elapsedSec: number;
  isRtl: boolean;
  isSpeaking: boolean;
  voiceTimeSec?: number;
  wordTimings?: WordTiming[];
  showSubtitles: boolean;
  showBubbles: boolean;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function easeOutCubic(x: number) {
  const t = clamp(x, 0, 1);
  return 1 - Math.pow(1 - t, 3);
}

function easeSpring(x: number) {
  const t = clamp(x, 0, 1);
  const c1 = 1.65;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function sanitizeComicDisplayText(raw: string): string {
  if (!raw) return "";
  return raw
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter(
      (line) =>
        line &&
        !/^(?:SOURCE\s*TYPE|URL|VIDEO\s*TITLE|SOURCE\s*TITLE|TITLE\s*\/\s*FOCUS|USER\s*FOCUS(?:\s*\/\s*ANGLE)?|USER\s*ANGLE(?:\s*\/\s*(?:FOCUS|INSTRUCTION))?|VIDEO\s*DESCRIPTION|EXTRACTED\s+(?:VIDEO\s+)?(?:TRANSCRIPT|CONTENT)|USER-PROVIDED\s+TRANSCRIPT\s+OR\s+NOTES|NOTE|FILE|CONTENT)\s*:/i.test(
          line
        )
    )
    .join(" ")
    .replace(
      /\b(?:SOURCE\s*TYPE|VIDEO\s*TITLE|SOURCE\s*TITLE|USER\s*FOCUS(?:\s*\/\s*ANGLE)?|USER\s*ANGLE(?:\s*\/\s*(?:FOCUS|INSTRUCTION))?|EXTRACTED\s+(?:VIDEO\s+)?(?:TRANSCRIPT|CONTENT)|VIDEO\s*DESCRIPTION|USER-PROVIDED\s+TRANSCRIPT\s+OR\s+NOTES|TITLE\s*\/\s*FOCUS)\s*:[^.!؟\n]*/gi,
      " "
    )
    .replace(/\b(?:URL|FILE|NOTE|CONTENT)\s*:\s*\S+/gi, " ")
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/\bwww\.\S+/gi, " ")
    .replace(/\b(?:m\.)?(?:youtube\.com|youtu\.be)\/\S*/gi, " ")
    .replace(/\bwatch\?v=[A-Za-z0-9_-]+/gi, " ")
    .replace(/\bv=[A-Za-z0-9_-]{6,}\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hasArabicDominant(text: string): boolean {
  const arCount = (text.match(/[\u0600-\u06FF]/g) || []).length;
  const latinCount = (text.match(/[A-Za-z]/g) || []).length;
  return arCount > 0 && arCount >= latinCount;
}

function wrapTextLines(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxLines = 3): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(next).width <= maxW || !cur) {
      cur = next;
    } else {
      lines.push(cur);
      cur = w;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines);
}

function drawFourPointStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx + r * 0.14, cy - r * 0.14, cx + r, cy);
  ctx.quadraticCurveTo(cx + r * 0.14, cy + r * 0.14, cx, cy + r);
  ctx.quadraticCurveTo(cx - r * 0.14, cy + r * 0.14, cx - r, cy);
  ctx.quadraticCurveTo(cx - r * 0.14, cy - r * 0.14, cx, cy - r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Subtle Ben-Day / Manga halftone print texture */
function drawHalftoneOverlay(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  style: ComicStyleDef
) {
  if (style.halftoneAlpha <= 0.01) return;
  ctx.save();
  const step = style.id === "manga_bw" || style.id === "bleach_shinigami" ? 11 : 16;
  ctx.fillStyle = style.isDark ? "rgba(255,255,255,0.42)" : style.ink;
  ctx.globalAlpha = style.halftoneAlpha;
  for (let row = 0, py = y; py < y + h + step; row++, py += step) {
    const off = (row % 2) * (step * 0.5);
    const vDist = Math.abs((py - (y + h * 0.5)) / Math.max(1, h * 0.5));
    const r = (0.85 + vDist * 1.9) * (style.id === "spiderverse_pop" ? 1.25 : 1.0);
    for (let px = x + off; px < x + w + step; px += step) {
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Dramatic converging anime / comic speed lines */
function drawSpeedLines(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  cx: number,
  cy: number,
  elapsedSec: number,
  style: ComicStyleDef
) {
  ctx.save();
  const count = style.id === "manga_bw" || style.id === "bleach_shinigami" ? 44 : 28;
  const maxR = Math.hypot(w, h) * 0.85;
  ctx.strokeStyle =
    style.id === "manga_bw"
      ? "#09090B"
      : style.id === "bleach_shinigami"
      ? "#F97316"
      : style.isDark
      ? style.primary
      : "rgba(255,255,255,0.68)";
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.sin(elapsedSec * 2.2 + i) * 0.015;
    const inner = Math.min(w, h) * (0.28 + ((i * 37) % 10) * 0.024);
    ctx.lineWidth = i % 3 === 0 ? 3.2 : 1.4;
    ctx.globalAlpha = style.id === "manga_bw" ? (i % 2 === 0 ? 0.48 : 0.2) : 0.22;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
    ctx.stroke();
  }
  ctx.restore();
}

/** Signature artistic overlays tailored to each iconic style */
function drawStyleOverlay(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  style: ComicStyleDef,
  elapsedSec: number
) {
  ctx.save();
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;

  if (style.overlay === "bullseye") {
    // Looney Tunes / Warner Bros concentric studio rings
    const maxR = Math.hypot(w, h) * 0.65;
    const rings = 7;
    for (let i = rings; i >= 1; i--) {
      const r = (i / rings) * maxR * (1 + Math.sin(elapsedSec * 1.4 + i) * 0.01);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? style.primary : style.secondary;
      ctx.globalAlpha = 0.28;
      ctx.fill();
    }
  } else if (style.overlay === "rain_noir") {
    // Sweeping golden/cyan searchlight cone
    const angle = -0.35 + Math.sin(elapsedSec * 0.8) * 0.25;
    const grad = ctx.createRadialGradient(x + w * 0.72, y + h * 0.22, 10, x + w * 0.72, y + h * 0.22, Math.max(w, h) * 0.65);
    grad.addColorStop(0, style.id === "batman_gotham" ? "rgba(250,204,21,0.34)" : "rgba(56,189,248,0.2)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.15, y + h);
    ctx.lineTo(x + w * (0.58 + Math.sin(angle) * 0.22), y);
    ctx.lineTo(x + w * (0.9 + Math.sin(angle) * 0.22), y);
    ctx.closePath();
    ctx.fill();
  } else if (style.overlay === "ukiyo_wave") {
    // Stylized elemental flames / water ribbon arcs
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = i % 2 === 0 ? style.primary : style.secondary;
      ctx.lineWidth = 6 - i;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      const baseY = y + h * (0.76 - i * 0.08);
      ctx.moveTo(x - 10, baseY);
      ctx.bezierCurveTo(
        x + w * 0.3,
        baseY - 40 + Math.sin(elapsedSec * 3 + i) * 18,
        x + w * 0.7,
        baseY + 35 - Math.cos(elapsedSec * 2.5 + i) * 16,
        x + w + 10,
        baseY - 22
      );
      ctx.stroke();
    }
    // Floating embers
    for (let i = 0; i < 18; i++) {
      const ex = x + ((i * 67 + elapsedSec * 26) % w);
      const ey = y + h - ((i * 53 + elapsedSec * 48) % h);
      ctx.fillStyle = i % 2 === 0 ? "#FDE047" : "#F97316";
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.arc(ex, ey, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style.overlay === "pastel_sparkle") {
    for (let i = 0; i < 14; i++) {
      const sx = x + ((i * 89 + 24) % Math.max(10, Math.round(w)));
      const sy = y + ((i * 59 + Math.sin(elapsedSec * 2 + i) * 12) % Math.max(10, Math.round(h * 0.85)));
      const sr = 6 + (i % 4) * 4 + Math.sin(elapsedSec * 3.5 + i) * 1.5;
      ctx.globalAlpha = 0.72;
      drawFourPointStar(ctx, sx, sy, sr, i % 2 === 0 ? "#FFFFFF" : style.accent);
    }
  } else if (style.overlay === "glam_bokeh") {
    for (let i = 0; i < 16; i++) {
      const bx = x + ((i * 77 + Math.sin(elapsedSec + i) * 14) % Math.max(10, w));
      const by = y + ((i * 47 + Math.cos(elapsedSec * 0.8 + i) * 12) % Math.max(10, h));
      const br = 12 + (i % 4) * 11;
      const g = ctx.createRadialGradient(bx, by, 1, bx, by, br);
      g.addColorStop(0, "rgba(255,255,255,0.65)");
      g.addColorStop(0.6, i % 2 === 0 ? "rgba(244,114,182,0.22)" : "rgba(253,224,71,0.2)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style.overlay === "hud_grid" || style.overlay === "mecha_grid") {
    // Iron Man / Cyber / Mecha glowing tactical reticle
    ctx.strokeStyle = style.accent;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 1.5;
    const step = 48;
    for (let gx = x; gx < x + w; gx += step) {
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx, y + h);
      ctx.stroke();
    }
    for (let gy = y; gy < y + h; gy += step) {
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.lineTo(x + w, gy);
      ctx.stroke();
    }
    // Rotating corner arc ring
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(w, h) * 0.36, elapsedSec * 0.7, elapsedSec * 0.7 + Math.PI * 0.65);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(w, h) * 0.42, -elapsedSec * 0.5, -elapsedSec * 0.5 + Math.PI * 0.55);
    ctx.stroke();
  } else if (style.overlay === "painted_clouds") {
    // Lush layered sunlit clouds + soft lens glow (Ghibli / Shinkai / Superman / Mario)
    ctx.globalAlpha = 0.78;
    const drawCloud = (ox: number, oy: number, s: number) => {
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.beginPath();
      ctx.arc(ox, oy, 26 * s, 0, Math.PI * 2);
      ctx.arc(ox + 26 * s, oy - 12 * s, 32 * s, 0, Math.PI * 2);
      ctx.arc(ox + 58 * s, oy, 24 * s, 0, Math.PI * 2);
      ctx.arc(ox - 24 * s, oy + 4 * s, 20 * s, 0, Math.PI * 2);
      ctx.fill();
    };
    const drift = (elapsedSec * 10) % (w + 180);
    drawCloud(x + ((drift) % (w + 120)) - 60, y + h * 0.22, 0.95);
    drawCloud(x + ((drift * 0.6 + w * 0.55) % (w + 140)) - 60, y + h * 0.32, 0.75);
    // Warm sunlit lens glow corner
    const sunG = ctx.createRadialGradient(x + w * 0.85, y + h * 0.12, 8, x + w * 0.85, y + h * 0.12, w * 0.45);
    sunG.addColorStop(0, "rgba(254,249,195,0.45)");
    sunG.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sunG;
    ctx.fillRect(x, y, w, h);
  } else if (style.overlay === "rubberhose") {
    // 1930s Vintage cinema reel grain & scratches
    ctx.strokeStyle = "rgba(30,22,12,0.16)";
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      const lx = x + ((i * 197 + elapsedSec * 140) % w);
      ctx.beginPath();
      ctx.moveTo(lx, y);
      ctx.lineTo(lx + (i % 2 === 0 ? 4 : -4), y + h);
      ctx.stroke();
    }
    const vig = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.25, cx, cy, Math.hypot(w, h) * 0.58);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(28,18,8,0.42)");
    ctx.fillStyle = vig;
    ctx.fillRect(x, y, w, h);
  } else if (style.overlay === "court_lines") {
    ctx.strokeStyle = "rgba(254,240,138,0.32)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, y + h * 0.82, Math.min(w, h) * 0.28, Math.PI, Math.PI * 2);
    ctx.stroke();
  } else if (style.overlay === "mixed_media") {
    // Playful floating geometric confetti triangles / rings
    for (let i = 0; i < 8; i++) {
      const mx = x + ((i * 113 + 30) % Math.max(10, w));
      const my = y + ((i * 67 + Math.sin(elapsedSec * 2 + i) * 10) % Math.max(10, h * 0.72));
      ctx.fillStyle = i % 3 === 0 ? style.primary : i % 3 === 1 ? style.secondary : style.accent;
      ctx.strokeStyle = style.ink;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.65;
      if (i % 2 === 0) {
        ctx.beginPath();
        ctx.arc(mx, my, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(mx, my - 10);
        ctx.lineTo(mx + 10, my + 8);
        ctx.lineTo(mx - 10, my + 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

/** Rich procedural comic backgrounds covering all 26 iconic worlds */
function drawComicSetting(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  setting: ComicSettingId,
  style: ComicStyleDef,
  elapsedSec: number
) {
  const isMono = style.id === "manga_bw";
  const sky = ctx.createLinearGradient(x, y, x, y + h);

  if (isMono) {
    sky.addColorStop(0, setting === "gotham_rain" || setting === "castle_storm" ? "#3F3F46" : "#FFFFFF");
    sky.addColorStop(1, setting === "dojo_sunset" ? "#D4D4D8" : "#E4E4E7");
  } else if (setting === "gotham_batlight" || setting === "gotham_rain" || style.id === "batman_gotham") {
    sky.addColorStop(0, "#02040A");
    sky.addColorStop(0.55, "#111A2E");
    sky.addColorStop(1, "#2A344D");
  } else if (setting === "metropolis_sun") {
    sky.addColorStop(0, "#0369A1");
    sky.addColorStop(0.55, "#38BDF8");
    sky.addColorStop(1, "#FEF08A");
  } else if (setting === "mushroom_kingdom") {
    sky.addColorStop(0, "#2563EB");
    sky.addColorStop(0.65, "#60A5FA");
    sky.addColorStop(1, "#BBF7D0");
  } else if (setting === "pastel_cafe") {
    sky.addColorStop(0, "#FCE7F3");
    sky.addColorStop(0.55, "#FFF1F2");
    sky.addColorStop(1, "#E0F2FE");
  } else if (setting === "dream_palace") {
    sky.addColorStop(0, "#BE185D");
    sky.addColorStop(0.5, "#F472B6");
    sky.addColorStop(1, "#FDE68A");
  } else if (setting === "vintage_stage") {
    sky.addColorStop(0, "#7C2D12");
    sky.addColorStop(0.5, "#F59E0B");
    sky.addColorStop(1, "#FDE68A");
  } else if (setting === "acme_studio") {
    sky.addColorStop(0, "#B91C1C");
    sky.addColorStop(0.6, "#EA580C");
    sky.addColorStop(1, "#FDE047");
  } else if (setting === "basketball_court") {
    sky.addColorStop(0, "#1C1917");
    sky.addColorStop(0.55, "#78350F");
    sky.addColorStop(1, "#D97706");
  } else if (setting === "detective_office") {
    sky.addColorStop(0, "#0F172A");
    sky.addColorStop(0.6, "#1E293B");
    sky.addColorStop(1, "#334155");
  } else if (setting === "ooo_meadow" || setting === "ghibli_hills") {
    sky.addColorStop(0, "#0EA5E9");
    sky.addColorStop(0.55, "#7DD3FC");
    sky.addColorStop(1, "#86EFAC");
  } else if (setting === "london_park") {
    sky.addColorStop(0, "#38BDF8");
    sky.addColorStop(0.55, "#BAE6FD");
    sky.addColorStop(1, "#DCFCE7");
  } else if (setting === "demon_forest") {
    sky.addColorStop(0, "#022C22");
    sky.addColorStop(0.55, "#065F46");
    sky.addColorStop(1, "#134E4A");
  } else if (setting === "soul_shrine") {
    sky.addColorStop(0, "#18181B");
    sky.addColorStop(0.55, "#3F3F46");
    sky.addColorStop(1, "#FAFAFA");
  } else if (setting === "dojo_sunset") {
    sky.addColorStop(0, "#7C2D12");
    sky.addColorStop(0.45, "#EA580C");
    sky.addColorStop(1, "#FDE047");
  } else if (setting === "slime_studio") {
    sky.addColorStop(0, "#7C3AED");
    sky.addColorStop(0.55, "#F97316");
    sky.addColorStop(1, "#84CC16");
  } else if (setting === "cyber_alley" || setting === "neon_arena") {
    sky.addColorStop(0, "#06081A");
    sky.addColorStop(0.6, "#1E1148");
    sky.addColorStop(1, "#0D3B4C");
  } else if (setting === "space_station") {
    sky.addColorStop(0, "#020617");
    sky.addColorStop(0.6, "#0F172A");
    sky.addColorStop(1, "#1E1B4B");
  } else {
    sky.addColorStop(0, style.bg1);
    sky.addColorStop(1, style.bg2);
  }
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  const baseLine = y + h * 0.78;
  ctx.save();

  // Signature architectural / scenic backdrop elements
  if (setting === "gotham_batlight") {
    // Glowing golden bat beacon orb in stormy sky
    const bx = x + w * 0.62;
    const by = y + h * 0.25;
    const g = ctx.createRadialGradient(bx, by, 10, bx, by, Math.min(w, h) * 0.22);
    g.addColorStop(0, "rgba(254,240,138,0.95)");
    g.addColorStop(0.6, "rgba(250,204,21,0.45)");
    g.addColorStop(1, "rgba(250,204,21,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, Math.min(w, h) * 0.22, 0, Math.PI * 2);
    ctx.fill();
    // Stylized winged crest silhouette inside beacon
    ctx.fillStyle = "#090B10";
    ctx.beginPath();
    ctx.moveTo(bx, by - 8);
    ctx.quadraticCurveTo(bx + 18, by - 18, bx + 42, by - 4);
    ctx.quadraticCurveTo(bx + 20, by + 12, bx + 8, by + 14);
    ctx.lineTo(bx, by + 6);
    ctx.lineTo(bx - 8, by + 14);
    ctx.quadraticCurveTo(bx - 20, by + 12, bx - 42, by - 4);
    ctx.quadraticCurveTo(bx - 18, by - 18, bx, by - 8);
    ctx.fill();
  }

  if (
    setting === "city_rooftops" ||
    setting === "gotham_rain" ||
    setting === "gotham_batlight" ||
    setting === "metropolis_sun" ||
    setting === "cyber_alley" ||
    setting === "neon_arena"
  ) {
    const bCount = 13;
    const bw = w / bCount;
    for (let i = 0; i < bCount; i++) {
      const bh = h * (0.24 + ((i * 37) % 42) * 0.0085);
      const bx = x + i * bw;
      const by = y + h - bh;
      const isMetropolis = setting === "metropolis_sun";
      ctx.fillStyle = isMono
        ? i % 2 === 0
          ? "#18181B"
          : "#3F3F46"
        : isMetropolis
        ? i % 2 === 0
          ? "#1E3A8A"
          : "#2563EB"
        : i % 2 === 0
        ? "#070B14"
        : "#111A2E";
      ctx.fillRect(bx - 1, by, bw + 2, bh + 2);
      // Gothic spire roofs
      if ((setting === "gotham_batlight" || isMetropolis) && i % 3 === 0) {
        ctx.beginPath();
        ctx.moveTo(bx + bw * 0.15, by);
        ctx.lineTo(bx + bw * 0.5, by - 36);
        ctx.lineTo(bx + bw * 0.85, by);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = style.ink;
      ctx.lineWidth = 1.8;
      ctx.strokeRect(bx, by, bw, bh);

      // Glowing lit windows
      ctx.fillStyle = isMono
        ? "#F4F4F5"
        : setting === "cyber_alley"
        ? i % 2 === 0
          ? "#00F5D4"
          : "#F72585"
        : isMetropolis
        ? "#FEF9C3"
        : "#FDE047";
      const rows = Math.floor(bh / 26);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < 3; c++) {
          if ((i + r * 3 + c * 5) % 4 !== 0) continue;
          ctx.globalAlpha = 0.78;
          ctx.fillRect(bx + 10 + c * (bw * 0.27), by + 12 + r * 24, Math.max(6, bw * 0.13), 9);
        }
      }
      ctx.globalAlpha = 1;
    }
  } else if (setting === "mushroom_kingdom") {
    // Classic rolling green hills with eyes & ground bricks
    const hill = (hx: number, hr: number, col: string) => {
      ctx.fillStyle = col;
      ctx.strokeStyle = style.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(hx, baseLine, hr, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };
    hill(x + w * 0.22, Math.min(w, h) * 0.28, "#16A34A");
    hill(x + w * 0.78, Math.min(w, h) * 0.24, "#22C55E");
    // Brick ground strip
    ctx.fillStyle = "#B45309";
    ctx.fillRect(x, baseLine, w, h - (baseLine - y));
    ctx.strokeStyle = "#451A03";
    ctx.lineWidth = 2.5;
    for (let bx = x; bx < x + w; bx += 48) {
      ctx.strokeRect(bx, baseLine, 48, 28);
      ctx.strokeRect(bx + 24, baseLine + 28, 48, 28);
    }
  } else if (setting === "dream_palace") {
    // Fairytale pink spires & arches
    const drawTower = (tx: number, tw: number, th: number, col: string) => {
      ctx.fillStyle = col;
      ctx.strokeStyle = style.ink;
      ctx.lineWidth = 2.5;
      ctx.fillRect(tx - tw / 2, baseLine - th, tw, th);
      ctx.strokeRect(tx - tw / 2, baseLine - th, tw, th);
      ctx.fillStyle = "#F43F5E";
      ctx.beginPath();
      ctx.moveTo(tx - tw * 0.65, baseLine - th);
      ctx.lineTo(tx, baseLine - th - tw * 1.15);
      ctx.lineTo(tx + tw * 0.65, baseLine - th);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };
    drawTower(x + w * 0.22, 48, h * 0.34, "#FBCFE8");
    drawTower(x + w * 0.5, 76, h * 0.5, "#FCE7F3");
    drawTower(x + w * 0.78, 48, h * 0.34, "#FBCFE8");
    ctx.fillStyle = "#F9A8D4";
    ctx.fillRect(x, baseLine, w, h - (baseLine - y));
  } else if (setting === "pastel_cafe") {
    // Cute striped awning at top
    const stripeW = 46;
    for (let sx = x, idx = 0; sx < x + w; sx += stripeW, idx++) {
      ctx.fillStyle = idx % 2 === 0 ? "#F472B6" : "#FFFFFF";
      ctx.fillRect(sx, y, stripeW + 1, h * 0.14);
      ctx.beginPath();
      ctx.arc(sx + stripeW / 2, y + h * 0.14, stripeW / 2, 0, Math.PI);
      ctx.fill();
    }
    // Checkered pastel cafe floor
    ctx.fillStyle = "#FDE2E8";
    ctx.fillRect(x, baseLine, w, h - (baseLine - y));
  } else if (setting === "basketball_court") {
    // Hardwood parquet floor + hoop silhouette
    ctx.fillStyle = "#D97706";
    ctx.fillRect(x, baseLine - h * 0.08, w, h * 0.32);
    ctx.strokeStyle = "#92400E";
    ctx.lineWidth = 2;
    for (let fx = x; fx < x + w; fx += 58) {
      ctx.beginPath();
      ctx.moveTo(fx, baseLine - h * 0.08);
      ctx.lineTo(fx - 34, y + h);
      ctx.stroke();
    }
    // Backboard & hoop
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#09090B";
    ctx.lineWidth = 4;
    rr(ctx, x + w * 0.76, y + h * 0.24, 92, 64, 6);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#EF4444";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(x + w * 0.79, y + h * 0.35, 24, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (setting === "demon_forest") {
    // Tall bamboo stalks + glowing mist
    for (let i = 0; i < 14; i++) {
      const bx = x + (i / 13) * w + Math.sin(i * 5) * 14;
      ctx.fillStyle = i % 2 === 0 ? "#064E3B" : "#042F2E";
      ctx.fillRect(bx, y, 14 + (i % 3) * 6, h);
    }
    const mist = ctx.createLinearGradient(x, y + h * 0.55, x, y + h);
    mist.addColorStop(0, "rgba(167,243,208,0)");
    mist.addColorStop(1, "rgba(167,243,208,0.28)");
    ctx.fillStyle = mist;
    ctx.fillRect(x, y + h * 0.55, w, h * 0.45);
  } else if (setting === "soul_shrine" || setting === "dojo_sunset") {
    // Torii gate silhouette
    const gx = x + w * 0.5;
    const gy = baseLine - h * 0.02;
    const gw = Math.min(w, h) * 0.44;
    const gh = Math.min(w, h) * 0.36;
    ctx.fillStyle = setting === "soul_shrine" ? "#09090B" : "#991B1B";
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = 3;
    ctx.fillRect(gx - gw * 0.42, gy - gh, gw * 0.1, gh);
    ctx.fillRect(gx + gw * 0.32, gy - gh, gw * 0.1, gh);
    ctx.fillRect(gx - gw * 0.56, gy - gh * 1.05, gw * 1.12, gh * 0.14);
    ctx.fillRect(gx - gw * 0.48, gy - gh * 0.72, gw * 0.96, gh * 0.09);
  } else if (setting === "ghibli_hills" || setting === "ooo_meadow" || setting === "london_park") {
    // Lush painted emerald hills
    ctx.fillStyle = "#16A34A";
    ctx.beginPath();
    ctx.moveTo(x, baseLine);
    ctx.quadraticCurveTo(x + w * 0.28, baseLine - h * 0.22, x + w * 0.62, baseLine - h * 0.04);
    ctx.quadraticCurveTo(x + w * 0.85, baseLine - h * 0.16, x + w, baseLine - h * 0.02);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#4ADE80";
    ctx.beginPath();
    ctx.moveTo(x, baseLine + 16);
    ctx.quadraticCurveTo(x + w * 0.45, baseLine - h * 0.08, x + w, baseLine + 10);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
  } else if (setting === "vintage_stage") {
    // Red velvet curtains + wooden spotlight floor
    ctx.fillStyle = "#991B1B";
    ctx.fillRect(x, y, w * 0.14, h);
    ctx.fillRect(x + w * 0.86, y, w * 0.14, h);
    ctx.fillStyle = "#78350F";
    ctx.fillRect(x, baseLine, w, h - (baseLine - y));
  } else if (setting === "detective_office") {
    // Noir venetian blinds light bars
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = "rgba(254,240,138,0.12)";
      ctx.fillRect(x + w * 0.12, y + h * (0.14 + i * 0.065), w * 0.76, 12);
    }
  } else if (setting === "slime_studio") {
    ctx.fillStyle = "#84CC16";
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    for (let i = 9; i >= 0; i--) {
      const dx = x + (i / 9) * w;
      const dy = y + h * (0.09 + (i % 2 === 0 ? 0.07 : 0.025) + Math.sin(elapsedSec * 2 + i) * 0.01);
      ctx.quadraticCurveTo(dx + w / 18, dy + 16, dx, dy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (setting === "space_station") {
    ctx.fillStyle = "#FFFFFF";
    for (let i = 0; i < 36; i++) {
      const sx = x + ((i * 97) % 100) * 0.01 * w;
      const sy = y + ((i * 53) % 72) * 0.01 * h;
      ctx.globalAlpha = 0.55 + Math.sin(elapsedSec * 2.5 + i) * 0.35;
      ctx.beginPath();
      ctx.arc(sx, sy, 1 + (i % 3) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = style.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(x + w * 0.72, y + h * 0.28, Math.min(w, h) * 0.2, Math.min(w, h) * 0.045, -0.25, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = style.isDark ? "rgba(15,23,42,0.75)" : "rgba(255,255,255,0.22)";
    ctx.fillRect(x, baseLine, w, h - (baseLine - y));
  }

  // Horizon floor line
  ctx.strokeStyle = style.ink;
  ctx.globalAlpha = style.isDark ? 0.32 : 0.16;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, baseLine);
  ctx.lineTo(x + w, baseLine);
  ctx.stroke();

  // Rain streaks for noir / rainy settings
  if (setting === "gotham_rain" || setting === "gotham_batlight" || setting === "castle_storm" || style.id === "dc_noir" || style.id === "batman_gotham") {
    ctx.strokeStyle = "rgba(203, 213, 225, 0.34)";
    ctx.lineWidth = 1.4;
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 42; i++) {
      const rx = x + ((i * 83 + elapsedSec * 140) % (w + 60)) - 30;
      const ry = y + ((i * 59 + elapsedSec * 520) % (h + 60)) - 30;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 10, ry + 26);
      ctx.stroke();
    }
  }
  ctx.restore();

  drawHalftoneOverlay(ctx, x, y, w, h, style);
  drawStyleOverlay(ctx, x, y, w, h, style, elapsedSec);

  if (style.speedLines) {
    drawSpeedLines(ctx, x, y, w, h, x + w * 0.5, y + h * 0.52, elapsedSec, style);
  }
}

/** Expressive, cel-shaded procedural renderer for ALL 37 comic/anime/cartoon props */
function drawComicProp(
  ctx: CanvasRenderingContext2D,
  prop: ComicPropId,
  cx: number,
  cy: number,
  scale: number,
  style: ComicStyleDef,
  elapsedSec: number,
  physics?: MotionPhysicsOffsets
) {
  ctx.save();
  const phase = Math.sin(elapsedSec * 2.8 + cx * 0.02);
  const bob = physics
    ? physics.enabled
      ? physics.propFloatY * (0.7 + 0.3 * phase)
      : 0
    : phase * 5;
  ctx.translate(cx, cy + bob);
  if (physics && physics.enabled && physics.propTilt !== 0) {
    ctx.rotate(physics.propTilt * Math.cos(cx * 0.03 + elapsedSec));
  }
  ctx.scale(scale, scale);
  ctx.strokeStyle = style.ink;
  ctx.lineWidth = 3.2;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  if (prop === "bat_beacon") {
    ctx.fillStyle = "#FDE047";
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#090B10";
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.quadraticCurveTo(14, -14, 24, -2);
    ctx.quadraticCurveTo(14, 10, 6, 10);
    ctx.lineTo(0, 4);
    ctx.lineTo(-6, 10);
    ctx.quadraticCurveTo(-14, 10, -24, -2);
    ctx.quadraticCurveTo(-14, -14, 0, -6);
    ctx.fill();
  } else if (prop === "krypton_crystal") {
    ctx.fillStyle = "#22D3EE";
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(18, -6);
    ctx.lineTo(10, 28);
    ctx.lineTo(-10, 28);
    ctx.lineTo(-18, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(8, -6);
    ctx.lineTo(0, 12);
    ctx.closePath();
    ctx.fill();
  } else if (prop === "spider_web") {
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 32, Math.sin(a) * 32);
      ctx.stroke();
    }
    [12, 22, 30].forEach((r) => {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    });
  } else if (prop === "gamma_barrel") {
    ctx.fillStyle = "#16A34A";
    rr(ctx, -20, -26, 40, 52, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#BEF264";
    ctx.fillRect(-18, -6, 36, 12);
    ctx.beginPath();
    ctx.ellipse(0, -26, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (prop === "arc_reactor") {
    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#38BDF8";
    ctx.beginPath();
    ctx.arc(0, 0, 18 + Math.sin(elapsedSec * 5) * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#E0F2FE";
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (prop === "shield_star") {
    [28, 21, 14].forEach((r, idx) => {
      ctx.fillStyle = idx === 1 ? "#FFFFFF" : "#DC2626";
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.fillStyle = "#1D4ED8";
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    drawFourPointStar(ctx, 0, 0, 8, "#FFFFFF");
  } else if (prop === "gold_coin") {
    ctx.fillStyle = "#FACC15";
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#CA8A04";
    rr(ctx, -4, -12, 8, 24, 3);
    ctx.fill();
  } else if (prop === "warp_pipe") {
    ctx.fillStyle = "#22C55E";
    ctx.fillRect(-18, -8, 36, 36);
    ctx.strokeRect(-18, -8, 36, 36);
    rr(ctx, -24, -22, 48, 16, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.4)";
    ctx.fillRect(-12, -6, 6, 32);
  } else if (prop === "power_mushroom") {
    ctx.fillStyle = "#FEF3C7";
    rr(ctx, -12, 0, 24, 24, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#EF4444";
    ctx.beginPath();
    ctx.arc(0, 2, 26, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    [-10, 10].forEach((ox) => {
      ctx.beginPath();
      ctx.arc(ox, -10, 6, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (prop === "star_power") {
    ctx.fillStyle = "#FDE047";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 28 : 12;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (prop === "pink_bow") {
    ctx.fillStyle = "#EF4444";
    [-18, 18].forEach((ox) => {
      ctx.beginPath();
      ctx.ellipse(ox, 0, 16, 12, ox < 0 ? -0.25 : 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (prop === "cupcake") {
    ctx.fillStyle = "#FDE68A";
    ctx.beginPath();
    ctx.moveTo(-18, 2);
    ctx.lineTo(18, 2);
    ctx.lineTo(12, 24);
    ctx.lineTo(-12, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#F472B6";
    ctx.beginPath();
    ctx.arc(0, -2, 20, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#EF4444";
    ctx.beginPath();
    ctx.arc(0, -24, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (prop === "heart_balloon") {
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.quadraticCurveTo(8, 30, -4, 42);
    ctx.stroke();
    ctx.fillStyle = "#EC4899";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.bezierCurveTo(-28, -2, -26, -28, 0, -10);
    ctx.bezierCurveTo(26, -28, 28, -2, 0, 16);
    ctx.fill();
    ctx.stroke();
  } else if (prop === "katana_flame" || prop === "soul_blade") {
    ctx.rotate(-0.6);
    ctx.fillStyle = prop === "katana_flame" ? "#E2E8F0" : "#38BDF8";
    ctx.beginPath();
    ctx.moveTo(-8, 12);
    ctx.lineTo(8, 12);
    ctx.lineTo(4, -40);
    ctx.lineTo(0, -48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (prop === "katana_flame") {
      ctx.strokeStyle = "#F97316";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(6, -8);
      ctx.quadraticCurveTo(16, -26, 2, -44);
      ctx.stroke();
    }
    ctx.fillStyle = "#18181B";
    ctx.fillRect(-12, 10, 24, 6);
    ctx.fillRect(-4, 16, 8, 18);
  } else if (prop === "basketball") {
    ctx.fillStyle = "#EA580C";
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.lineTo(24, 0);
    ctx.moveTo(0, -24);
    ctx.lineTo(0, 24);
    ctx.stroke();
  } else if (prop === "magnifying_glass") {
    ctx.strokeStyle = "#78350F";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(10, 10);
    ctx.lineTo(26, 26);
    ctx.stroke();
    ctx.fillStyle = "rgba(56,189,248,0.45)";
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-2, -2, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (prop === "cheese_wedge") {
    ctx.fillStyle = "#FACC15";
    ctx.beginPath();
    ctx.moveTo(-26, 14);
    ctx.lineTo(26, 14);
    ctx.lineTo(14, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#CA8A04";
    [[-6, 4], [10, 2], [2, -6]].forEach(([hx, hy]) => {
      ctx.beginPath();
      ctx.arc(hx, hy, 4, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (prop === "carrot_bunch") {
    ctx.rotate(0.25);
    ctx.fillStyle = "#F97316";
    ctx.beginPath();
    ctx.moveTo(-10, -14);
    ctx.lineTo(10, -14);
    ctx.lineTo(0, 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#22C55E";
    ctx.beginPath();
    ctx.ellipse(-6, -22, 6, 12, -0.35, 0, Math.PI * 2);
    ctx.ellipse(6, -22, 6, 12, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (prop === "crown_tiara") {
    ctx.fillStyle = "#FACC15";
    ctx.beginPath();
    ctx.moveTo(-24, 14);
    ctx.lineTo(-22, -14);
    ctx.lineTo(-8, 0);
    ctx.lineTo(0, -20);
    ctx.lineTo(8, 0);
    ctx.lineTo(22, -14);
    ctx.lineTo(24, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (prop === "cherry_blossom") {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + elapsedSec * 0.6;
      ctx.fillStyle = "#F9A8D4";
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 14, Math.sin(a) * 14, 9, 12, a, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "#FEF08A";
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (prop === "lantern_paper") {
    ctx.fillStyle = "#EF4444";
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FDE047";
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#18181B";
    ctx.fillRect(-10, -28, 20, 6);
    ctx.fillRect(-10, 22, 20, 6);
  } else if (prop === "ramen_bowl") {
    ctx.fillStyle = "#DC2626";
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FDE047";
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (prop === "mini_car") {
    ctx.fillStyle = "#84CC16";
    rr(ctx, -28, -4, 56, 20, 8);
    ctx.fill();
    ctx.stroke();
    rr(ctx, -18, -18, 36, 16, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#18181B";
    [-16, 16].forEach((wx) => {
      ctx.beginPath();
      ctx.arc(wx, 18, 8, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (prop === "teddy_bear") {
    ctx.fillStyle = "#B45309";
    [-12, 12].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, -20, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.arc(0, 10, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -10, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#18181B";
    [-5, 5].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, -12, 2.2, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    // Clean stylized fallback badge for remaining cartoon/glam/anime props
    const colMap: Partial<Record<ComicPropId, string>> = {
      acme_anvil: "#334155",
      giant_mallet: "#92400E",
      teacup_set: "#FDA4AF",
      vanity_mirror: "#FDE047",
      sunglasses: "#0F172A",
      magic_wand: "#A855F7",
      castle_sparkle: "#60A5FA",
      gift_box: "#F43F5E",
      scoreboard: "#1E293B",
      bow_tie_gadget: "#EF4444",
      mecha_wing: "#60A5FA",
      vintage_film: "#18181B",
    };
    ctx.fillStyle = colMap[prop] || style.accent;
    rr(ctx, -22, -18, 44, 36, 10);
    ctx.fill();
    ctx.stroke();
    drawFourPointStar(ctx, 0, 0, 12, "#FFFFFF");
  }
  ctx.restore();
}

interface CharPalette {
  suit: string;
  trim: string;
  cape?: string;
  skin: string;
  hair: string;
  bulk?: number;
  cute?: boolean;
  ears?: "cat" | "mouse" | "bunny" | "bear_hood" | "bat";
  glasses?: boolean;
  mustache?: boolean;
  bow?: boolean;
  mask?: "domino" | "full_web" | "iron_visor" | "batman" | "ninja";
  checkeredCloak?: boolean;
  headband?: string;
  tie?: string;
  jerseyNum?: string;
}

function getCharSpec(role: ComicCharacterRole, style: ComicStyleDef): CharPalette {
  const specs: Record<ComicCharacterRole, CharPalette> = {
    dark_knight: { suit: "#1E293B", trim: "#FACC15", cape: "#0B0F19", skin: "#F1C9A5", hair: "#0B0F19", mask: "batman", ears: "bat" },
    man_of_steel: { suit: "#1D4ED8", trim: "#FACC15", cape: "#DC2626", skin: "#F3C69F", hair: "#0F172A" },
    web_crawler: { suit: "#EF4444", trim: "#2563EB", skin: "#EF4444", hair: "#EF4444", mask: "full_web" },
    gamma_titan: { suit: "#7E22CE", trim: "#22C55E", skin: "#22C55E", hair: "#14532D", bulk: 1.24 },
    armor_tech: { suit: "#DC2626", trim: "#FACC15", skin: "#FACC15", hair: "#DC2626", mask: "iron_visor" },
    plumber_hero: { suit: "#2563EB", trim: "#EF4444", skin: "#F5CBA7", hair: "#78350F", mustache: true },
    slayer_samurai: { suit: "#111827", trim: "#10B981", cape: "#065F46", skin: "#F4CEB0", hair: "#7F1D1D", checkeredCloak: true },
    soul_reaper: { suit: "#09090B", trim: "#FFFFFF", cape: "#18181B", skin: "#F5D0B5", hair: "#F97316" },
    hoop_star: { suit: "#DC2626", trim: "#FFFFFF", skin: "#F3C69F", hair: "#EF4444", jerseyNum: "10" },
    kid_detective: { suit: "#1D4ED8", trim: "#EF4444", skin: "#F5CBA7", hair: "#0F172A", glasses: true, tie: "#EF4444" },
    school_girl_retro: { suit: "#EF4444", trim: "#FFFFFF", skin: "#FDE2D4", hair: "#1E1B4B", cute: true },
    comedy_gent: { suit: "#65A30D", trim: "#F8FAFC", skin: "#E5BA98", hair: "#292524", tie: "#DC2626" },
    bow_kitten: { suit: "#EC4899", trim: "#FFFFFF", skin: "#FFFFFF", hair: "#FFFFFF", cute: true, ears: "cat", bow: true },
    glam_icon: { suit: "#EC4899", trim: "#FDE047", cape: "#F472B6", skin: "#F9D5BA", hair: "#FDE047", cute: true },
    vintage_mouse: { suit: "#DC2626", trim: "#FACC15", skin: "#18181B", hair: "#18181B", ears: "mouse" },
    clever_bunny: { suit: "#94A3B8", trim: "#FFFFFF", skin: "#CBD5E1", hair: "#94A3B8", ears: "bunny" },
    chase_cat: { suit: "#64748B", trim: "#FFFFFF", skin: "#94A3B8", hair: "#475569", ears: "cat" },
    chase_mouse: { suit: "#B45309", trim: "#FDE68A", skin: "#D97706", hair: "#92400E", ears: "mouse", cute: true },
    blue_cat_toon: { suit: "#0EA5E9", trim: "#F97316", skin: "#38BDF8", hair: "#0EA5E9", ears: "cat", cute: true },
    sword_adventurer: { suit: "#0EA5E9", trim: "#22C55E", skin: "#F5CBA7", hair: "#FFFFFF", ears: "bear_hood" },
    fairy_princess: { suit: "#3B82F6", trim: "#FDE047", cape: "#60A5FA", skin: "#FCE0CE", hair: "#F59E0B", cute: true },
    hero_cape: { suit: style.secondary, trim: style.accent, cape: style.primary, skin: "#F3C69F", hair: "#111827", mask: "domino" },
    ninja_shadow: { suit: "#111827", trim: style.primary, cape: "#DC2626", skin: "#F1C9A5", hair: "#111827", mask: "ninja", headband: "#EF4444" },
    detective_noir: { suit: "#334155", trim: "#F59E0B", cape: "#1E293B", skin: "#E5BA98", hair: "#1E293B" },
    speedster: { suit: style.primary, trim: "#FACC15", skin: "#F3C69F", hair: "#FACC15", mask: "domino" },
    mage_mystic: { suit: "#4C1D95", trim: "#22D3EE", cape: "#7C3AED", skin: "#F4CEB0", hair: "#312E81" },
    mecha_bot: { suit: "#0EA5E9", trim: "#FFE600", skin: "#CBD5E1", hair: "#0EA5E9" },
    kid_spark: { suit: "#84CC16", trim: "#F97316", skin: "#F5CBA7", hair: "#F97316", cute: true },
    villain_boss: { suit: "#1E1B4B", trim: "#EC4899", cape: "#581C87", skin: "#D6C5F0", hair: "#581C87" },
    cat_sidekick: { suit: "#F472B6", trim: "#FFFFFF", skin: "#FDE68A", hair: "#F472B6", ears: "cat", cute: true },
    reporter_host: { suit: "#0F766E", trim: "#F8FAFC", skin: "#F3C69F", hair: "#1E293B" },
  };
  return specs[role] ?? specs.hero_cape;
}

/** High-beauty cel-shaded comic/anime/cartoon character renderer for all 31 roles */
function drawComicCharacter(
  ctx: CanvasRenderingContext2D,
  role: ComicCharacterRole,
  pose: ComicPoseId,
  cx: number,
  cy: number,
  scale: number,
  style: ComicStyleDef,
  elapsedSec: number,
  isSpeaking: boolean,
  flipX = false,
  emotion: ComicEmotionId = "heroic",
  physics?: MotionPhysicsOffsets
) {
  ctx.save();
  const isMono = style.id === "manga_bw";
  const spec = getCharSpec(role, style);
  const bulk = spec.bulk ?? 1;
  const motionEnabled = physics ? physics.enabled : true;

  const breath = motionEnabled
    ? Math.sin(elapsedSec * 3.1) * 3.5
    : Math.sin(elapsedSec * 1.4) * 1.0;
  const poseOffsetY = physics
    ? physics.bobY
    : pose === "jump"
    ? -20 + Math.sin(elapsedSec * 4) * 6
    : pose === "dash"
    ? Math.sin(elapsedSec * 9) * 3
    : pose === "celebrate"
    ? -Math.abs(Math.sin(elapsedSec * 5.6)) * 11
    : pose === "sad_slump"
    ? 6
    : 0;
  const driftX = physics ? physics.driftX * (flipX ? -1 : 1) : 0;
  const pulse = physics ? physics.scalePulse : 1;

  ctx.translate(cx + driftX, cy + (physics ? poseOffsetY : breath + poseOffsetY));
  const roleScale = role === "chase_mouse" ? 0.78 : 1;
  ctx.scale((flipX ? -scale : scale) * roleScale * pulse, scale * roleScale * pulse);

  if (physics) {
    if (physics.tiltRad !== 0) ctx.rotate(physics.tiltRad);
  } else {
    if (pose === "dash") ctx.rotate(0.16);
    if (pose === "punch") ctx.rotate(0.07);
    if (pose === "sad_slump") ctx.rotate(-0.05);
  }

  const ink = style.ink;
  const lw = Math.max(2.6, style.outlineWidth * 0.85);
  const suit = isMono ? "#3F3F46" : spec.suit;
  const trim = isMono ? "#FFFFFF" : spec.trim;
  const cape = spec.cape ? (isMono ? "#18181B" : spec.cape) : undefined;
  const skin = isMono ? "#F4F4F5" : spec.skin;

  // Soft volumetric ground shadow
  ctx.fillStyle = "rgba(0,0,0,0.34)";
  ctx.beginPath();
  ctx.ellipse(0, 110 - Math.min(0, poseOffsetY) * 0.38, 54 * bulk, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Back glow halo for dramatic superheroes & anime leads
  if (!isMono && (role === "armor_tech" || role === "slayer_samurai" || role === "man_of_steel" || role === "gamma_titan" || role === "dark_knight")) {
    const aura = ctx.createRadialGradient(0, -10, 16, 0, -10, 118 * bulk);
    aura.addColorStop(0, `${trim}44`);
    aura.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -10, 118 * bulk, 0, Math.PI * 2);
    ctx.fill();
  }

  // Flowing comic cape / haori cloak
  if (cape) {
    const wave = motionEnabled ? Math.sin(elapsedSec * 5.2) * 14 : 4;
    ctx.fillStyle = cape;
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(-26 * bulk, -18);
    ctx.quadraticCurveTo(-82 * bulk, 22 + wave, -96 * bulk, 88 + wave * 0.7);
    if (role === "dark_knight") {
      // Scalloped bat-cape edge!
      ctx.quadraticCurveTo(-60, 74, -44, 88);
      ctx.quadraticCurveTo(-24, 72, -10, 82);
    } else {
      ctx.lineTo(-16, 74);
    }
    ctx.quadraticCurveTo(4, 34, 24 * bulk, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (spec.checkeredCloak) {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = "#111827";
      for (let gx = -100; gx < 30; gx += 20) {
        for (let gy = -20; gy < 90; gy += 20) {
          if (((gx + gy) / 20) % 2 === 0) ctx.fillRect(gx, gy, 20, 20);
        }
      }
      ctx.restore();
    }
  }

  // Legs
  ctx.fillStyle = suit;
  ctx.strokeStyle = ink;
  ctx.lineWidth = lw;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const legSpread =
    pose === "hero_stance"
      ? 22
      : pose === "dash"
      ? 36
      : pose === "guard"
      ? 28
      : pose === "celebrate"
      ? 24
      : pose === "dance"
      ? 20 + (motionEnabled ? Math.sin(elapsedSec * 6.4) * 8 : 6)
      : pose === "sad_slump"
      ? 12
      : pose === "examine"
      ? 21
      : 16;
  const drawLeg = (xTop: number, xBot: number) => {
    ctx.beginPath();
    ctx.moveTo(xTop - 10 * bulk, 44);
    ctx.lineTo(xBot - 11 * bulk, 98);
    ctx.lineTo(xBot + 11 * bulk, 100);
    ctx.lineTo(xTop + 10 * bulk, 46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };
  drawLeg(-10 * bulk, -legSpread - 2);
  drawLeg(10 * bulk, legSpread + 2);

  // Boots with glossy highlight
  ctx.fillStyle = role === "vintage_mouse" ? "#FACC15" : role === "plumber_hero" ? "#78350F" : trim;
  rr(ctx, -legSpread - 16 * bulk, 92, 29 * bulk, 15, 7);
  ctx.fill();
  ctx.stroke();
  rr(ctx, legSpread - 6 * bulk, 92, 29 * bulk, 15, 7);
  ctx.fill();
  ctx.stroke();

  // Cel-shaded Torso
  const tGrad = ctx.createLinearGradient(-36 * bulk, -18, 36 * bulk, 50);
  tGrad.addColorStop(0, suit);
  tGrad.addColorStop(0.75, suit);
  tGrad.addColorStop(1, "rgba(0,0,0,0.22)");
  ctx.fillStyle = role === "gamma_titan" ? skin : suit;
  ctx.beginPath();
  ctx.moveTo(-36 * bulk, -18);
  ctx.lineTo(36 * bulk, -18);
  ctx.lineTo(24 * bulk, 50);
  ctx.lineTo(-24 * bulk, 50);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = tGrad;
  ctx.globalAlpha = 0.25;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.stroke();

  // Signature chest emblems / outfits
  if (role === "armor_tech") {
    // Glowing Iron Man Arc Reactor chest core!
    ctx.fillStyle = "#38BDF8";
    ctx.beginPath();
    ctx.arc(0, 8, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#E0F2FE";
    ctx.beginPath();
    ctx.arc(0, 8, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (role === "dark_knight") {
    ctx.fillStyle = "#FACC15";
    ctx.beginPath();
    ctx.ellipse(0, 8, 18, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#090B10";
    ctx.fillRect(-10, 5, 20, 6);
  } else if (role === "man_of_steel" || role === "hero_cape") {
    ctx.fillStyle = "#FACC15";
    ctx.beginPath();
    ctx.moveTo(-14, -4);
    ctx.lineTo(14, -4);
    ctx.lineTo(18, 10);
    ctx.lineTo(0, 26);
    ctx.lineTo(-18, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#DC2626";
    ctx.font = `900 16px ${FONT_DISPLAY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(role === "man_of_steel" ? "S" : "★", 0, 10);
  } else if (role === "hoop_star" && spec.jerseyNum) {
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `900 22px ${FONT_DISPLAY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(spec.jerseyNum, 0, 14);
  } else if (role === "plumber_hero") {
    ctx.fillStyle = "#EF4444";
    ctx.fillRect(-30, -18, 60, 20);
    ctx.fillStyle = "#FACC15";
    [-14, 14].forEach((bx) => {
      ctx.beginPath();
      ctx.arc(bx, 10, 5, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (role === "gamma_titan") {
    ctx.fillStyle = "#7E22CE";
    ctx.fillRect(-26, 26, 52, 26);
    ctx.strokeRect(-26, 26, 52, 26);
  } else if (spec.tie) {
    ctx.fillStyle = spec.tie;
    if (role === "kid_detective") {
      // Classic red bow tie
      ctx.beginPath();
      ctx.moveTo(-14, -12);
      ctx.lineTo(0, -5);
      ctx.lineTo(14, -12);
      ctx.lineTo(14, 0);
      ctx.lineTo(0, -5);
      ctx.lineTo(-14, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-5, -14);
      ctx.lineTo(5, -14);
      ctx.lineTo(7, 22);
      ctx.lineTo(0, 30);
      ctx.lineTo(-7, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (role === "web_crawler") {
    ctx.strokeStyle = "#090B10";
    ctx.lineWidth = 1.6;
    for (let wy = -12; wy <= 38; wy += 12) {
      ctx.beginPath();
      ctx.moveTo(-30, wy);
      ctx.lineTo(30, wy);
      ctx.stroke();
    }
  }

  // Arms with dynamic shading
  const drawArm = (x1: number, y1: number, x2: number, y2: number, handR = 11) => {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 22 * bulk;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.strokeStyle = role === "gamma_titan" ? skin : suit;
    ctx.lineWidth = 14 * bulk;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    const glove =
      role === "vintage_mouse" || role === "clever_bunny" || role === "plumber_hero"
        ? "#FFFFFF"
        : role === "armor_tech"
        ? "#38BDF8"
        : skin;
    ctx.fillStyle = glove;
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw * 0.85;
    ctx.beginPath();
    ctx.arc(x2, y2, handR * bulk, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };

  if (pose === "punch") {
    drawArm(-32 * bulk, -8, -58 * bulk, 20);
    drawArm(32 * bulk, -8, 88 * bulk, -12, 16);
  } else if (pose === "point") {
    drawArm(-32 * bulk, -8, -48 * bulk, 28);
    drawArm(32 * bulk, -8, 78 * bulk, -34, 12);
  } else if (pose === "wave") {
    const wSwing = motionEnabled ? Math.sin(elapsedSec * 7) * 14 : 6;
    drawArm(-32 * bulk, -8, -50 * bulk, 26);
    drawArm(32 * bulk, -8, 62 * bulk + wSwing, -58, 12);
  } else if (pose === "shock") {
    drawArm(-32 * bulk, -8, -60 * bulk, -48);
    drawArm(32 * bulk, -8, 60 * bulk, -48);
  } else if (pose === "think") {
    drawArm(-32 * bulk, -8, -46 * bulk, 30);
    drawArm(32 * bulk, -8, 18, -32, 11);
  } else if (pose === "dash") {
    drawArm(-32 * bulk, -8, -68 * bulk, 24);
    drawArm(32 * bulk, -8, 66 * bulk, 2);
  } else if (pose === "celebrate") {
    const cPulse = motionEnabled ? Math.sin(elapsedSec * 7) * 7 : 0;
    drawArm(-32 * bulk, -10, -64 * bulk, -64 + cPulse, 13);
    drawArm(32 * bulk, -10, 64 * bulk, -64 - cPulse, 13);
  } else if (pose === "sad_slump") {
    drawArm(-30 * bulk, -2, -32 * bulk, 40, 10);
    drawArm(30 * bulk, -2, 32 * bulk, 40, 10);
  } else if (pose === "examine") {
    drawArm(-32 * bulk, -8, -48 * bulk, 28);
    drawArm(32 * bulk, -8, 62 * bulk, -22, 12);
  } else if (pose === "guard") {
    drawArm(-32 * bulk, -8, -8 * bulk, -24, 13);
    drawArm(32 * bulk, -8, 42 * bulk, -32, 14);
  } else if (pose === "dance") {
    const dSwing = motionEnabled ? Math.sin(elapsedSec * 6.4) * 18 : 12;
    drawArm(-32 * bulk, -8, -58 * bulk, -28 + dSwing, 12);
    drawArm(32 * bulk, -8, 58 * bulk, -28 - dSwing, 12);
  } else if (pose === "present") {
    const pBob = motionEnabled ? Math.sin(elapsedSec * 3.5) * 4 : 0;
    drawArm(-32 * bulk, -8, -46 * bulk, 24);
    drawArm(32 * bulk, -8, 72 * bulk, -16 + pBob, 12);
  } else {
    drawArm(-32 * bulk, -8, -48 * bulk, 30);
    drawArm(32 * bulk, -8, 48 * bulk, 30);
  }

  // Head
  const headR = spec.cute ? 35 : role === "gamma_titan" ? 33 : 30;

  // Back ears (Mickey, Bunny, Cat, Batman)
  if (spec.ears === "mouse") {
    ctx.fillStyle = role === "vintage_mouse" ? "#18181B" : skin;
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;
    [-28, 28].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, -84, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  } else if (spec.ears === "bunny") {
    ctx.fillStyle = skin;
    [-14, 14].forEach((ex, idx) => {
      ctx.beginPath();
      ctx.ellipse(ex, -104, 10, 32, idx === 0 ? -0.14 : 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FDA4AF";
      ctx.beginPath();
      ctx.ellipse(ex, -104, 5, 22, idx === 0 ? -0.14 : 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = skin;
    });
  } else if (spec.ears === "cat" || spec.ears === "bat") {
    ctx.fillStyle = spec.ears === "bat" ? "#1E293B" : skin;
    [-22, 22].forEach((ex) => {
      ctx.beginPath();
      ctx.moveTo(ex - 11, -76);
      ctx.lineTo(ex * 1.15, spec.ears === "bat" ? -112 : -106);
      ctx.lineTo(ex + 11, -76);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  }

  // Head shape
  ctx.fillStyle = role === "mecha_bot" ? suit : role === "ninja_shadow" ? "#111827" : skin;
  ctx.strokeStyle = ink;
  ctx.lineWidth = lw;
  if (role === "mecha_bot" || role === "armor_tech") {
    rr(ctx, -30, -84, 60, 58, role === "armor_tech" ? 20 : 12);
    ctx.fill();
    ctx.stroke();
    if (role === "mecha_bot") {
      ctx.beginPath();
      ctx.moveTo(0, -84);
      ctx.lineTo(0, -106);
      ctx.stroke();
      ctx.fillStyle = trim;
      ctx.beginPath();
      ctx.arc(0, -108, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    ctx.beginPath();
    ctx.arc(0, -54, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Hair / Helmets / Masks
  if (spec.bow) {
    ctx.fillStyle = "#EF4444";
    [-10, 10].forEach((ox) => {
      ctx.beginPath();
      ctx.ellipse(-20 + ox, -84, 9, 6, ox < 0 ? -0.3 : 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.arc(-20, -84, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (role === "plumber_hero") {
    ctx.fillStyle = "#EF4444";
    ctx.beginPath();
    ctx.arc(0, -64, headR + 2, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(18, -64, 24, 7, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(0, -78, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (role === "dark_knight") {
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.arc(0, -56, headR + 1, Math.PI * 0.9, Math.PI * 2.1);
    ctx.lineTo(14, -46);
    ctx.lineTo(-14, -46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (role === "web_crawler") {
    ctx.strokeStyle = "#090B10";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -84);
    ctx.lineTo(0, -24);
    ctx.moveTo(-28, -54);
    ctx.lineTo(28, -54);
    ctx.stroke();
  } else if (role === "armor_tech") {
    ctx.fillStyle = "#FACC15";
    rr(ctx, -20, -76, 40, 40, 10);
    ctx.fill();
    ctx.stroke();
  } else if (role === "glam_icon" || role === "fairy_princess") {
    ctx.fillStyle = spec.hair;
    ctx.beginPath();
    ctx.arc(0, -64, headR + 4, Math.PI * 0.92, Math.PI * 2.08);
    ctx.lineTo(headR + 8, -16);
    ctx.lineTo(headR - 8, -40);
    ctx.lineTo(-headR + 8, -40);
    ctx.lineTo(-headR - 8, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Sparkling tiara crown
    ctx.fillStyle = "#FDE047";
    ctx.beginPath();
    ctx.moveTo(-16, -86);
    ctx.lineTo(-10, -104);
    ctx.lineTo(0, -94);
    ctx.lineTo(10, -104);
    ctx.lineTo(16, -86);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (role === "soul_reaper" || role === "slayer_samurai" || role === "hoop_star" || role === "man_of_steel" || role === "kid_detective") {
    ctx.fillStyle = spec.hair;
    ctx.beginPath();
    ctx.moveTo(-headR, -58);
    ctx.lineTo(-headR - 8, -80);
    ctx.lineTo(-12, -98);
    ctx.lineTo(2, -84);
    ctx.lineTo(18, -100);
    ctx.lineTo(headR + 6, -74);
    ctx.lineTo(headR, -58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (role === "school_girl_retro") {
    ctx.fillStyle = "#1E1B4B";
    ctx.beginPath();
    ctx.arc(0, -58, headR + 4, Math.PI * 0.85, Math.PI * 2.15);
    ctx.lineTo(headR + 4, -36);
    ctx.lineTo(-headR - 4, -36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (role === "detective_noir") {
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.ellipse(0, -74, 46, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    rr(ctx, -26, -102, 52, 28, 8);
    ctx.fill();
    ctx.stroke();
  } else if (spec.mask === "ninja") {
    ctx.fillStyle = "#EF4444";
    ctx.fillRect(-headR, -68, headR * 2, 10);
    ctx.strokeRect(-headR, -68, headR * 2, 10);
  }

  // Eyes & Emotion-responsive Eyebrows / Mouth!
  const blink = motionEnabled && Math.sin(elapsedSec * 1.45) > 0.96;
  const whiteEyes =
    role === "hero_cape" ||
    role === "dark_knight" ||
    role === "web_crawler" ||
    role === "armor_tech" ||
    role === "mecha_bot" ||
    role === "ninja_shadow";
  const isSadMood = emotion === "sad" || pose === "sad_slump";
  const isAngryMood = emotion === "angry" || pose === "punch" || pose === "guard";
  const isShockedMood = emotion === "shocked" || pose === "shock";
  const isHappyMood = emotion === "happy" || emotion === "excited" || pose === "celebrate" || pose === "dance";
  const isCuriousMood = emotion === "curious" || pose === "examine" || pose === "think";

  if (blink) {
    ctx.strokeStyle = whiteEyes ? "#FFFFFF" : ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-16, -58);
    ctx.lineTo(-4, -58);
    ctx.moveTo(4, -58);
    ctx.lineTo(16, -58);
    ctx.stroke();
  } else {
    ctx.fillStyle = whiteEyes ? (role === "armor_tech" ? "#38BDF8" : "#FFFFFF") : ink;
    if (role === "web_crawler" || role === "dark_knight") {
      // Iconic angular superhero lenses
      ctx.beginPath();
      ctx.moveTo(-19, -62);
      ctx.lineTo(-5, -56);
      ctx.lineTo(-17, -50);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(19, -62);
      ctx.lineTo(5, -56);
      ctx.lineTo(17, -50);
      ctx.closePath();
      ctx.fill();
    } else {
      const eyeRy = isShockedMood ? 8.5 : isSadMood ? 4.4 : 5.8;
      ctx.beginPath();
      ctx.ellipse(-11, -58, 6.2, eyeRy, 0, 0, Math.PI * 2);
      ctx.ellipse(11, -58, 6.2, eyeRy, 0, 0, Math.PI * 2);
      ctx.fill();
      if (!whiteEyes) {
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(-9.2, -60.2, 2.2, 0, Math.PI * 2);
        ctx.arc(12.8, -60.2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle expressive eyebrows for emotional clarity
      if (!whiteEyes) {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        if (isAngryMood) {
          ctx.moveTo(-18, -70);
          ctx.lineTo(-5, -65);
          ctx.moveTo(18, -70);
          ctx.lineTo(5, -65);
        } else if (isSadMood) {
          ctx.moveTo(-18, -64);
          ctx.lineTo(-5, -69);
          ctx.moveTo(18, -64);
          ctx.lineTo(5, -69);
        } else if (isCuriousMood) {
          ctx.moveTo(-18, -67);
          ctx.lineTo(-5, -67);
          ctx.moveTo(5, -66);
          ctx.lineTo(18, -72);
        }
        ctx.stroke();
      }
    }
  }

  // Detective Conan round glasses
  if (spec.glasses) {
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(-11, -58, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(11, -58, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2, -58);
    ctx.lineTo(2, -58);
    ctx.stroke();
  }

  // Rosy kawaii cheek blush
  if (spec.cute && !isMono) {
    ctx.fillStyle = "rgba(244,114,182,0.52)";
    ctx.beginPath();
    ctx.ellipse(-20, -45, 7, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(20, -45, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mario mustache
  if (spec.mustache) {
    ctx.fillStyle = "#451A03";
    ctx.beginPath();
    ctx.ellipse(-8, -42, 10, 5, -0.15, 0, Math.PI * 2);
    ctx.ellipse(8, -42, 10, 5, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mouth with live lip-sync + emotion expression!
  const mouthOpen = isSpeaking ? 4 + Math.abs(Math.sin(elapsedSec * 16)) * 8 : isShockedMood ? 9 : 2.5;
  if (role !== "ninja_shadow" && role !== "web_crawler" && role !== "armor_tech") {
    ctx.fillStyle = "#18181B";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    if (!isSpeaking && isSadMood) {
      ctx.beginPath();
      ctx.arc(0, -34, 8, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else if (!isSpeaking && isHappyMood) {
      ctx.beginPath();
      ctx.arc(0, -42, 9, Math.PI * 0.12, Math.PI * 0.88);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(0, -39, isShockedMood ? 8 : 9, mouthOpen * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      if (mouthOpen > 4) {
        ctx.fillStyle = "#EF4444";
        ctx.beginPath();
        ctx.arc(0, -37, 4, 0, Math.PI);
        ctx.fill();
      }
    }
  }

  // Luminous rim arc on modern anime & superhero styles
  if (!isMono) {
    ctx.strokeStyle = style.accent;
    ctx.lineWidth = 2.6;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.arc(0, -54, headR + 3, -Math.PI * 0.85, Math.PI * 0.12);
    ctx.stroke();
  }

  ctx.restore();
}

/** Draws spiky animated SFX comic word burst with proper RTL/LTR direction */
function drawComicSfxBurst(
  ctx: CanvasRenderingContext2D,
  sfx: ComicSfxId,
  cx: number,
  cy: number,
  size: number,
  style: ComicStyleDef,
  popProg: number,
  isRtl: boolean
) {
  if (sfx === "none" || popProg <= 0.02) return;
  const def = COMIC_SFX_LIST.find((s) => s.id === sfx);
  if (!def) return;
  const label = isRtl ? def.ar : def.en;

  ctx.save();
  ctx.translate(cx, cy);
  const s = easeSpring(popProg);
  ctx.scale(s, s);
  ctx.rotate(-0.14);

  const spikes = 13;
  const outer = size * 1.15;
  const inner = size * 0.68;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2;
    const r = i % 2 === 0 ? outer : inner;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r * 0.68;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();

  ctx.save();
  ctx.translate(6, 7);
  ctx.fillStyle = style.ink;
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = style.id === "manga_bw" ? "#FFFFFF" : def.color;
  ctx.fill();
  ctx.strokeStyle = style.ink;
  ctx.lineWidth = Math.max(3, style.outlineWidth);
  ctx.stroke();

  ctx.font = `900 ${Math.round(size * 0.44)}px ${FONT_COMIC}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.direction = hasArabicDominant(label) ? "rtl" : "ltr";
  ctx.lineWidth = 6;
  ctx.strokeStyle = style.ink;
  ctx.strokeText(label, 0, 2);
  ctx.fillStyle = style.id === "manga_bw" ? "#09090B" : "#FFFFFF";
  ctx.fillText(label, 0, 2);
  ctx.restore();
}

/** Draws authentic comic speech bubbles, shout bursts, thought clouds, and narrator boxes */
function drawComicBubble(
  ctx: CanvasRenderingContext2D,
  text: string,
  speaker: string,
  kind: ComicBubbleKind,
  x: number,
  y: number,
  maxW: number,
  style: ComicStyleDef,
  isRtl: boolean,
  appearProg: number
) {
  const cleanText = sanitizeComicDisplayText(text);
  const cleanSpeaker = sanitizeComicDisplayText(speaker);
  if (!cleanText || appearProg <= 0.02) return;
  const bubRtl = hasArabicDominant(cleanText);
  ctx.save();
  const fontSize = Math.round(clamp(maxW * 0.056, 15, 22));
  ctx.font = `800 ${fontSize}px ${FONT_COMIC}`;
  ctx.direction = bubRtl ? "rtl" : "ltr";
  const lines = wrapTextLines(ctx, cleanText, maxW - 36, 3);
  const lineH = fontSize * 1.42;
  const contentW = Math.min(maxW, Math.max(150, ...lines.map((l) => ctx.measureText(l).width)) + 44);
  const contentH = lines.length * lineH + (cleanSpeaker ? 34 : 24);
  const bx = x - contentW / 2;
  const by = y - contentH / 2;

  ctx.translate(x, y);
  const sc = easeSpring(appearProg);
  ctx.scale(sc, sc);
  ctx.translate(-x, -y);

  ctx.fillStyle = style.ink;
  if (kind === "caption") {
    ctx.fillRect(bx + 5, by + 5, contentW, contentH);
    ctx.fillStyle = style.captionBg;
    ctx.fillRect(bx, by, contentW, contentH);
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = Math.max(2.5, style.outlineWidth * 0.8);
    ctx.strokeRect(bx, by, contentW, contentH);
  } else if (kind === "shout") {
    const spikes = 16;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i / (spikes * 2)) * Math.PI * 2;
      const rx = contentW * 0.56 * (i % 2 === 0 ? 1.12 : 0.9);
      const ry = contentH * 0.64 * (i % 2 === 0 ? 1.18 : 0.88);
      const px = x + Math.cos(a) * rx;
      const py = y + Math.sin(a) * ry;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = style.accent;
    ctx.fill();
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = Math.max(2.8, style.outlineWidth * 0.85);
    ctx.stroke();
  } else {
    rr(ctx, bx + 4, by + 5, contentW, contentH, kind === "thought" ? 32 : 20);
    ctx.fill();
    rr(ctx, bx, by, contentW, contentH, kind === "thought" ? 32 : 20);
    ctx.fillStyle = style.bubbleBg;
    ctx.fill();
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = Math.max(2.4, style.outlineWidth * 0.72);
    if (kind === "whisper") ctx.setLineDash([7, 6]);
    ctx.stroke();
    ctx.setLineDash([]);

    if (kind === "speech" || kind === "whisper") {
      ctx.fillStyle = style.bubbleBg;
      ctx.beginPath();
      ctx.moveTo(x - 10, by + contentH - 2);
      ctx.lineTo(x + (isRtl ? 20 : -20), by + contentH + 20);
      ctx.lineTo(x + 12, by + contentH - 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (kind === "thought") {
      [10, 6].forEach((r, idx) => {
        ctx.beginPath();
        ctx.arc(x + idx * (isRtl ? 14 : -14), by + contentH + 10 + idx * 14, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }
  }

  if (cleanSpeaker && kind !== "caption") {
    ctx.font = `800 ${Math.max(10, Math.round(fontSize * 0.6))}px ${FONT_COMIC}`;
    ctx.fillStyle = style.primary;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = hasArabicDominant(cleanSpeaker) ? "rtl" : "ltr";
    const speakerLabel = hasArabicDominant(cleanSpeaker) ? cleanSpeaker : cleanSpeaker.toUpperCase();
    ctx.fillText(speakerLabel, x, by + 13);
  }

  ctx.font = `800 ${fontSize}px ${FONT_COMIC}`;
  ctx.fillStyle = kind === "caption" ? style.captionText : kind === "shout" ? "#090B10" : style.bubbleText;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const startY = by + (cleanSpeaker && kind !== "caption" ? 28 : 14) + lineH / 2;
  lines.forEach((line, i) => {
    ctx.direction = hasArabicDominant(line) ? "rtl" : "ltr";
    ctx.fillText(line, x, startY + i * lineH, contentW - 22);
  });
  ctx.restore();
}

interface PanelRect {
  x: number;
  y: number;
  w: number;
  h: number;
  role: "hero" | "secondary" | "inset" | "cover";
}

function getLayoutPanels(
  layoutId: ComicScene["layoutId"],
  x: number,
  y: number,
  w: number,
  h: number,
  gap: number
): PanelRect[] {
  if (layoutId === "split_2") {
    const pw = (w - gap) / 2;
    return [
      { x, y, w: pw, h, role: "hero" },
      { x: x + pw + gap, y, w: pw, h, role: "secondary" },
    ];
  }
  if (layoutId === "classic_3") {
    const topH = h * 0.56;
    const botH = h - topH - gap;
    const bw = (w - gap) / 2;
    return [
      { x, y, w, h: topH, role: "hero" },
      { x, y: y + topH + gap, w: bw, h: botH, role: "secondary" },
      { x: x + bw + gap, y: y + topH + gap, w: bw, h: botH, role: "inset" },
    ];
  }
  if (layoutId === "manga_grid_4") {
    const hw = (w - gap) / 2;
    const hh = (h - gap) / 2;
    return [
      { x, y, w: hw, h: hh, role: "hero" },
      { x: x + hw + gap, y, w: hw, h: hh, role: "secondary" },
      { x, y: y + hh + gap, w: hw, h: hh, role: "inset" },
      { x: x + hw + gap, y: y + hh + gap, w: hw, h: hh, role: "cover" },
    ];
  }
  return [{ x, y, w, h, role: layoutId === "splash_cover" ? "cover" : "hero" }];
}

/** Renders a complete high-beauty animated Comic Book frame at canvas resolution */
export function renderComicStudioFrame(input: ComicRenderInput) {
  const {
    canvas,
    scene,
    issueTitle,
    issueNumber,
    sceneIndex,
    totalScenes,
    tNorm,
    elapsedSec,
    isRtl,
    isSpeaking,
    voiceTimeSec,
    wordTimings,
    showSubtitles,
    showBubbles,
  } = input;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const style = getComicStyleDef(scene.styleId);
  const margin = Math.round(Math.min(w, h) * 0.03);
  const headerH = Math.round(Math.min(62, h * 0.088));
  const subBarH = showSubtitles ? Math.round(Math.min(78, h * 0.125)) : 12;
  const gap = Math.round(Math.min(w, h) * 0.018);

  ctx.fillStyle = style.paper;
  ctx.fillRect(0, 0, w, h);

  if (style.id === "cartoon_network") {
    const sq = 18;
    for (let cx = 0; cx < w; cx += sq) {
      ctx.fillStyle = Math.floor(cx / sq) % 2 === 0 ? "#000000" : "#FFFFFF";
      ctx.fillRect(cx, 0, sq, 10);
      ctx.fillRect(cx, h - 10, sq, 10);
    }
  } else if (style.id === "spiderverse_pop") {
    ctx.strokeStyle = "#22D3EE";
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.strokeStyle = "#EC4899";
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, w - 20, h - 20);
  }

  const px = margin;
  const py = headerH + 6;
  const pw = w - margin * 2;
  const ph = Math.max(200, h - py - subBarH - 10);
  const activeProps = (scene.props && scene.props.length > 0 ? scene.props : style.defaultProps).slice(0, 4);

  const panels = getLayoutPanels(scene.layoutId, px, py, pw, ph, gap);
  const physics = getMotionPhysicsOffsets(scene, tNorm, elapsedSec);
  const smartMotion = resolveSmartSceneMotion({
    headline: scene.headline,
    narration: scene.narration,
    dialogue: scene.dialogue,
    emotion: scene.emotion,
    character: scene.character,
    secondCharacter: scene.secondCharacter,
    props: activeProps,
    settingId: scene.settingId,
    syncBy: scene.motion?.syncBy,
    sceneIndex,
  });
  const activeEmotion: ComicEmotionId = scene.emotion || smartMotion.emotion;
  const coStarPose: ComicPoseId = physics.enabled ? smartMotion.secondPose : "hero_stance";
  const settingElapsed = elapsedSec * physics.ambientSpeed;

  const zoom = 1 + (scene.cameraZoom - 1) * physics.cameraFactor * easeOutCubic(clamp(tNorm * 1.1, 0, 1));
  const activeSubIdx = Math.min(panels.length - 1, Math.floor(tNorm * panels.length));

  if (scene.layoutId === "diagonal_action") {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + pw * 0.62, py);
    ctx.lineTo(px + pw * 0.44, py + ph);
    ctx.lineTo(px, py + ph);
    ctx.closePath();
    ctx.clip();
    drawComicSetting(ctx, px, py, pw, ph, scene.settingId, style, settingElapsed);
    drawComicCharacter(
      ctx,
      scene.character,
      scene.pose,
      px + pw * 0.27,
      py + ph * 0.62,
      (Math.min(w, h) / 470) * zoom,
      style,
      elapsedSec,
      isSpeaking,
      false,
      activeEmotion,
      physics
    );
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(px + pw * 0.64, py);
    ctx.lineTo(px + pw, py);
    ctx.lineTo(px + pw, py + ph);
    ctx.lineTo(px + pw * 0.46, py + ph);
    ctx.closePath();
    ctx.clip();
    drawComicSetting(ctx, px, py, pw, ph, scene.settingId, style, settingElapsed + 1.5);
    const secondRole = scene.secondCharacter && scene.secondCharacter !== "none" ? scene.secondCharacter : "villain_boss";
    drawComicCharacter(
      ctx,
      secondRole,
      coStarPose,
      px + pw * 0.74,
      py + ph * 0.62,
      (Math.min(w, h) / 480) * zoom,
      style,
      elapsedSec + 0.8,
      false,
      true,
      activeEmotion,
      physics
    );
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = Math.max(8, style.outlineWidth * 2.2);
    ctx.beginPath();
    ctx.moveTo(px + pw * 0.63, py - 4);
    ctx.lineTo(px + pw * 0.45, py + ph + 4);
    ctx.stroke();
    ctx.strokeStyle = style.accent;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = style.outlineWidth + 1;
    ctx.strokeRect(px, py, pw, ph);
    ctx.restore();
  } else {
    panels.forEach((panel, idx) => {
      const enter = easeOutCubic(clamp((tNorm - idx * 0.06) / 0.2, 0, 1));
      ctx.save();
      ctx.fillStyle = style.ink;
      ctx.fillRect(panel.x + 5, panel.y + 6, panel.w, panel.h);

      ctx.beginPath();
      ctx.rect(panel.x, panel.y, panel.w, panel.h);
      ctx.clip();

      const pCx = panel.x + panel.w * 0.5;
      const pCy = panel.y + panel.h * 0.5;
      const localZoom = idx === activeSubIdx ? zoom : 1 + (zoom - 1) * 0.35;
      ctx.translate(pCx, pCy);
      ctx.scale(localZoom, localZoom);
      ctx.translate(-pCx, -pCy);

      drawComicSetting(ctx, panel.x, panel.y, panel.w, panel.h, scene.settingId, style, settingElapsed + idx * 0.7);

      const charScale = (Math.min(panel.w, panel.h) / 300) * (0.9 + 0.1 * enter);
      const hasSecond = scene.secondCharacter && scene.secondCharacter !== "none";

      if (idx === 0) {
        if (hasSecond && panel.w > panel.h * 1.15) {
          drawComicCharacter(
            ctx,
            scene.character,
            scene.pose,
            panel.x + panel.w * (isRtl ? 0.65 : 0.35),
            panel.y + panel.h * 0.64,
            charScale,
            style,
            elapsedSec,
            isSpeaking,
            isRtl,
            activeEmotion,
            physics
          );
          drawComicCharacter(
            ctx,
            scene.secondCharacter as ComicCharacterRole,
            coStarPose,
            panel.x + panel.w * (isRtl ? 0.33 : 0.67),
            panel.y + panel.h * 0.65,
            charScale * 0.94,
            style,
            elapsedSec + 0.9,
            false,
            !isRtl,
            activeEmotion,
            physics
          );
        } else {
          drawComicCharacter(
            ctx,
            scene.character,
            scene.pose,
            panel.x + panel.w * 0.5,
            panel.y + panel.h * 0.64,
            charScale,
            style,
            elapsedSec,
            isSpeaking,
            false,
            activeEmotion,
            physics
          );
        }
      } else if (idx === 1) {
        drawComicCharacter(
          ctx,
          (hasSecond ? scene.secondCharacter : scene.character) as ComicCharacterRole,
          hasSecond ? coStarPose : scene.pose,
          panel.x + panel.w * 0.5,
          panel.y + panel.h * 0.65,
          charScale * 0.98,
          style,
          elapsedSec + 1.1,
          false,
          true,
          activeEmotion,
          physics
        );
      } else {
        const panelPose: ComicPoseId = idx === 2 ? scene.pose : physics.enabled ? coStarPose : "hero_stance";
        drawComicCharacter(
          ctx,
          idx % 2 === 0 ? scene.character : ((hasSecond ? scene.secondCharacter : scene.character) as ComicCharacterRole),
          panelPose,
          panel.x + panel.w * 0.5,
          panel.y + panel.h * 0.66,
          charScale * 0.95,
          style,
          elapsedSec + idx,
          idx === activeSubIdx && isSpeaking,
          idx % 2 === 1,
          activeEmotion,
          physics
        );
      }

      // Soft inner glossy edge sheen
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 4;
      ctx.strokeRect(panel.x + 2, panel.y + 2, panel.w - 4, panel.h - 4);
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = idx === activeSubIdx && panels.length > 1 ? style.accent : style.ink;
      ctx.lineWidth = idx === activeSubIdx && panels.length > 1 ? style.outlineWidth + 2 : style.outlineWidth + 1;
      ctx.strokeRect(panel.x, panel.y, panel.w, panel.h);
      ctx.restore();
    });
  }

  // Animated Style-Matched Props positioned cleanly in side pockets
  const propAnchors: Array<{ x: number; y: number }> = [
    { x: px + pw * 0.1, y: py + ph * 0.72 },
    { x: px + pw * 0.9, y: py + ph * 0.72 },
    { x: px + pw * 0.12, y: py + ph * 0.42 },
    { x: px + pw * 0.88, y: py + ph * 0.42 },
  ];
  activeProps.forEach((propId, idx) => {
    const pos = propAnchors[idx % propAnchors.length];
    const pScale = clamp(Math.min(w, h) / 760, 0.72, 1.15);
    drawComicProp(ctx, propId, pos.x, pos.y, pScale, style, elapsedSec, physics);
  });

  // Real Photo & Scientific Graphic Overlays (loaded through CORS-safe /api/graphics/proxy so video export never taints!)
  if (scene.graphicOverlays && scene.graphicOverlays.length > 0) {
    const overlayCache: Map<string, HTMLImageElement> =
      ((globalThis as any).__comicOverlayImgCache ||= new Map<string, HTMLImageElement>());
    const loadOverlayImg = (url: string): HTMLImageElement | null => {
      if (!url) return null;
      const existing = overlayCache.get(url);
      if (existing) return existing.complete && existing.naturalWidth > 0 ? existing : null;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = url;
      overlayCache.set(url, img);
      return null;
    };

    scene.graphicOverlays.forEach((ov, oIdx) => {
      const img = loadOverlayImg(ov.proxyUrl || ov.imageUrl);
      if (!img) return;
      const enterProg = clamp((tNorm - 0.05 - oIdx * 0.06) / 0.22, 0, 1);
      const easeOut = 1 - Math.pow(1 - enterProg, 3);
      const boxBase = Math.min(pw, ph) * 0.36 * clamp(ov.scale || 0.72, 0.3, 1.5);
      const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      const drawW = aspect >= 1 ? boxBase : boxBase * aspect;
      const drawH = aspect >= 1 ? boxBase / aspect : boxBase;
      const cx = px + pw * clamp(ov.x ?? 0.78, 0.1, 0.9);
      const cy = py + ph * clamp(ov.y ?? 0.36, 0.12, 0.85);
      const bob = physics.enabled ? Math.sin(elapsedSec * 2 + oIdx) * 2.5 : 0;

      ctx.save();
      ctx.globalAlpha = clamp(ov.opacity ?? 1, 0.15, 1) * easeOut;
      ctx.translate(cx, cy + bob);
      ctx.rotate(((ov.rotation || 0) * Math.PI) / 180);
      ctx.scale(0.8 + 0.2 * easeOut, 0.8 + 0.2 * easeOut);

      if (ov.frame === "circle") {
        const r = Math.min(drawW, drawH) * 0.54;
        ctx.shadowColor = "rgba(0,0,0,0.45)";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
        ctx.fillStyle = style.accent;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(img, -r, -r, r * 2, r * 2);
        ctx.restore();
      } else if (ov.frame === "polaroid") {
        const pad = 10;
        const botPad = ov.showLabel ? 30 : 20;
        ctx.shadowColor = "rgba(0,0,0,0.45)";
        ctx.shadowBlur = 16;
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(-drawW / 2 - pad, -drawH / 2 - pad, drawW + pad * 2, drawH + pad + botPad);
        ctx.shadowBlur = 0;
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      } else if (ov.frame === "card") {
        const pad = 7;
        ctx.shadowColor = "rgba(0,0,0,0.5)";
        ctx.shadowBlur = 18;
        ctx.fillStyle = "#0b1220";
        ctx.strokeStyle = style.accent;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-drawW / 2 - pad, -drawH / 2 - pad, drawW + pad * 2, drawH + pad * 2, 12);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(-drawW / 2, -drawH / 2, drawW, drawH, 7);
        ctx.clip();
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.restore();
      } else if (ov.frame === "sticker") {
        const pad = 8;
        ctx.shadowColor = "rgba(0,0,0,0.5)";
        ctx.shadowBlur = 12;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.roundRect(-drawW / 2 - pad, -drawH / 2 - pad, drawW + pad * 2, drawH + pad * 2, 14);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      } else {
        ctx.shadowColor = "rgba(0,0,0,0.45)";
        ctx.shadowBlur = 14;
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.shadowBlur = 0;
      }

      if (ov.showLabel && ov.title.trim()) {
        const lbl = ov.title.trim();
        ctx.font = `700 ${Math.round(clamp(h * 0.022, 12, 18))}px ${FONT_DISPLAY}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const isLblRtl = hasArabicDominant(lbl);
        ctx.direction = isLblRtl ? "rtl" : "ltr";
        const labelY =
          ov.frame === "circle"
            ? Math.min(drawW, drawH) * 0.54 + 18
            : ov.frame === "polaroid"
            ? drawH / 2 + 15
            : drawH / 2 + 18;
        const tw = Math.min(drawW + 24, ctx.measureText(lbl).width + 20);
        if (ov.frame !== "polaroid") {
          ctx.fillStyle = "rgba(9,13,22,0.88)";
          ctx.beginPath();
          ctx.roundRect(-tw / 2, labelY - 12, tw, 24, 6);
          ctx.fill();
          ctx.fillStyle = "#f8fafc";
        } else {
          ctx.fillStyle = "#0f172a";
        }
        ctx.fillText(lbl, 0, labelY, tw - 10);
      }
      ctx.restore();
    });
  }

  // Vector Icon Atlas Overlays (310+ museum-grade Canvas 2D icons — zero CORS taint!)
  if (scene.iconOverlays && scene.iconOverlays.length > 0) {
    scene.iconOverlays.forEach((ico, iIdx) => {
      const iconItem = UNIVERSAL_ICON_ATLAS.find((x) => x.id === ico.iconId);
      if (!iconItem) return;
      const enterProg = clamp((tNorm - 0.08 - iIdx * 0.06) / 0.22, 0, 1);
      const easeOut = 1 - Math.pow(1 - enterProg, 3);
      const iconSize = Math.round(clamp(Math.min(pw, ph) * 0.14 * clamp(ico.scale || 0.92, 0.45, 1.7), 44, 150));
      const cx = px + pw * clamp(ico.x ?? 0.14, 0.08, 0.92);
      const cy = py + ph * clamp(ico.y ?? 0.68, 0.12, 0.85);
      const floatY = physics.enabled ? Math.sin(elapsedSec * 2.4 + iIdx * 1.3) * 3 : 0;

      ctx.save();
      ctx.globalAlpha = easeOut;
      ctx.translate(cx, cy + floatY);
      ctx.scale(0.7 + 0.3 * easeOut, 0.7 + 0.3 * easeOut);
      drawUniversalIcon(ctx, iconItem, 0, 0, iconSize, ico.styleMode || "glass_carbon");

      if (ico.showLabel && ico.label.trim()) {
        const lbl = ico.label.trim();
        ctx.font = `700 ${Math.round(clamp(h * 0.019, 11, 15))}px ${FONT_DISPLAY}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.direction = hasArabicDominant(lbl) ? "rtl" : "ltr";
        const ly = iconSize * 0.56 + 10;
        const tw = Math.min(iconSize + 56, ctx.measureText(lbl).width + 18);
        ctx.fillStyle = "rgba(9,13,22,0.88)";
        ctx.beginPath();
        ctx.roundRect(-tw / 2, ly - 10, tw, 20, 6);
        ctx.fill();
        ctx.fillStyle = "#f8fafc";
        ctx.fillText(lbl, 0, ly, tw - 8);
      }
      ctx.restore();
    });
  }

  // Animated SFX burst
  if (scene.sfx !== "none") {
    const popStart = 0.14;
    const popProg = clamp((tNorm - popStart) / 0.22, 0, 1);
    drawComicSfxBurst(
      ctx,
      scene.sfx,
      isRtl ? px + pw * 0.2 : px + pw * 0.8,
      py + ph * 0.24,
      Math.min(w, h) * 0.11,
      style,
      popProg,
      isRtl
    );
  }

  // Speech / Shout / Thought / Caption Bubble
  if (showBubbles && scene.dialogue.trim()) {
    const bubProg = clamp((tNorm - 0.1) / 0.2, 0, 1);
    drawComicBubble(
      ctx,
      scene.dialogue,
      scene.speaker,
      scene.bubbleKind,
      isRtl ? px + pw * 0.72 : px + pw * 0.28,
      py + ph * 0.24,
      Math.min(390, pw * 0.42),
      style,
      isRtl,
      bubProg
    );
  }

  // Splash Cover Bold Issue Title Banner
  if (scene.layoutId === "splash_cover") {
    const bannerText = sanitizeComicDisplayText(issueTitle || scene.headline);
    if (bannerText) {
      ctx.save();
      ctx.fillStyle = style.ink;
      ctx.font = `900 ${Math.round(clamp(h * 0.085, 38, 66))}px ${FONT_DISPLAY}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.direction = hasArabicDominant(bannerText) ? "rtl" : "ltr";
      ctx.lineWidth = 12;
      ctx.strokeStyle = style.ink;
      ctx.strokeText(bannerText, w * 0.5, py + ph * 0.82, w * 0.88);
      ctx.fillStyle = style.accent;
      ctx.fillText(bannerText, w * 0.5, py + ph * 0.82, w * 0.88);
      ctx.restore();
    }
  }

  // Top Issue Header Ribbon
  ctx.save();
  ctx.fillStyle = style.gutter;
  ctx.fillRect(0, 0, w, headerH);
  ctx.fillStyle = style.primary;
  ctx.fillRect(0, headerH - 4, w, 4);

  const badgeText = `#${String(issueNumber).padStart(2, "0")}`;
  ctx.fillStyle = style.accent;
  rr(ctx, isRtl ? w - margin - 64 : margin, 10, 64, headerH - 22, 6);
  ctx.fill();
  ctx.strokeStyle = style.ink;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = "#090B10";
  ctx.font = `900 18px ${FONT_MONO}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.direction = "ltr";
  ctx.fillText(badgeText, isRtl ? w - margin - 32 : margin + 32, 10 + (headerH - 22) / 2);

  const headerHeadline =
    sanitizeComicDisplayText(scene.headline) ||
    sanitizeComicDisplayText(issueTitle) ||
    (isRtl ? "مشهد القصة" : "Story Scene");
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `900 ${Math.round(clamp(headerH * 0.36, 16, 22))}px ${FONT_COMIC}`;
  ctx.textAlign = isRtl ? "right" : "left";
  ctx.direction = hasArabicDominant(headerHeadline) ? "rtl" : "ltr";
  ctx.fillText(
    headerHeadline,
    isRtl ? w - margin - 78 : margin + 78,
    headerH * 0.46,
    w * 0.54
  );

  const styleTag = isRtl ? style.ar.split("(")[0].trim() : style.en;
  ctx.font = `800 12px ${FONT_COMIC}`;
  ctx.textAlign = isRtl ? "left" : "right";
  ctx.direction = hasArabicDominant(styleTag) ? "rtl" : "ltr";
  ctx.fillStyle = style.accent;
  ctx.fillText(
    `${styleTag}  •  ${sceneIndex + 1}/${Math.max(1, totalScenes)}`,
    isRtl ? margin + 4 : w - margin - 4,
    headerH * 0.48
  );
  ctx.restore();

  // Bottom Karaoke Narration Caption Bar (synced to voiceover + BiDi-safe!)
  const cleanNarration = sanitizeComicDisplayText(scene.narration);
  if (showSubtitles && cleanNarration) {
    const words = cleanNarration.split(/\s+/).filter(Boolean);
    const syncState = computeLipSyncAndWordIndex({
      words,
      tNorm,
      wordTimings,
      voiceTimeSec,
      speakingNow: isSpeaking,
    });
    const activeWordIdx = syncState.activeWordIdx;
    const barY = h - subBarH - 6;
    ctx.save();
    rr(ctx, margin, barY, w - margin * 2, subBarH - 4, 12);
    ctx.fillStyle = style.captionBg;
    ctx.fill();
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = Math.max(3, style.outlineWidth * 0.85);
    ctx.stroke();

    const chunkSize = isRtl ? 9 : 11;
    const chunkStart = Math.max(0, Math.floor(Math.max(0, activeWordIdx) / chunkSize) * chunkSize);
    const slice = words.slice(chunkStart, chunkStart + chunkSize);
    const chunkText = slice.join(" ");
    const chunkRtl = hasArabicDominant(chunkText);

    ctx.font = `800 ${Math.round(clamp(subBarH * 0.3, 16, 22))}px ${FONT_COMIC}`;
    ctx.textBaseline = "middle";
    ctx.direction = chunkRtl ? "rtl" : "ltr";
    const totalW = slice.reduce((acc, wd) => acc + ctx.measureText(wd + " ").width, 0);
    let cursorX = chunkRtl ? w * 0.5 + totalW / 2 : w * 0.5 - totalW / 2;
    const midY = barY + (subBarH - 4) / 2;

    slice.forEach((wd, i) => {
      const globalIdx = chunkStart + i;
      const isActive = globalIdx === activeWordIdx;
      const ww = ctx.measureText(wd + " ").width;
      const drawX = chunkRtl ? cursorX - ww / 2 : cursorX + ww / 2;
      if (isActive) {
        ctx.fillStyle = style.primary;
        rr(ctx, drawX - ww / 2 - 4, midY - 17, ww + 8, 34, 8);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
      } else {
        ctx.fillStyle = style.captionText;
      }
      ctx.textAlign = "center";
      ctx.direction = hasArabicDominant(wd) ? "rtl" : "ltr";
      ctx.fillText(wd, drawX, midY + 1);
      cursorX += chunkRtl ? -ww : ww;
    });
    ctx.restore();
  }
}
