import { computeLipSyncAndWordIndex } from "./subtitleSync";
import {
  detectOpusObjectsFromText,
  drawOpusCustomIcon,
  drawOpusVectorIcon,
  inferSingleIconForText,
  type OpusIconKind,
} from "./opusExplainerIcons";
import { detectDomainItemsAndPeople } from "./opusDomainLibraries";
import { drawPortraitMedallion, drawStoryObjectVisual } from "./opusSpecialDrawers";
import {
  OPUS_THEMES,
  type OpusDiagramNode,
  type OpusExplainerScene,
  type OpusSceneVisualLayers,
  type OpusStoryObject,
  type OpusThemeId,
  type OpusThemePalette,
} from "./opusExplainerTypes";

export interface OpusRenderFrameInput {
  canvas: HTMLCanvasElement;
  scene: OpusExplainerScene;
  themeId: OpusThemeId;
  tNorm: number; // 0..1 within current scene
  elapsedSec: number;
  sceneIndex: number;
  totalScenes: number;
  seriesTitle?: string;
  isRtl: boolean;
  isSpeaking: boolean;
  voiceTimeSec?: number;
}

const FONT_SANS = `"IBM Plex Sans Arabic", "Outfit", system-ui, sans-serif`;
const FONT_DISPLAY = `"Outfit", "IBM Plex Sans Arabic", Georgia, serif`;
const FONT_MONO = `"JetBrains Mono", ui-monospace, monospace`;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function stagger(tNorm: number, start: number, span = 0.22): number {
  return easeOutCubic((tNorm - start) / Math.max(0.01, span));
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const words = text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) {
        // pack remaining words gently or truncate cleanly
        break;
      }
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

/**
 * Anthropic / Claude-inspired geometric editorial starburst mark.
 */
function drawClaudeStarburst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rotation: number,
  color: string,
  alpha = 1
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  const rays = 12;
  for (let i = 0; i < rays; i++) {
    const angle = (i / rays) * Math.PI * 2;
    const isMajor = i % 2 === 0;
    const innerR = radius * (isMajor ? 0.16 : 0.28);
    const outerR = radius * (isMajor ? 1.0 : 0.72);
    ctx.lineWidth = Math.max(1.5, radius * (isMajor ? 0.12 : 0.08));
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * innerR, Math.sin(angle) * innerR);
    ctx.lineTo(Math.cos(angle) * outerR, Math.sin(angle) * outerR);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Renders the theme's signature geometric brand emblem:
 * - ChatGPT 6.3 Astra: precision 6-loop rosette knot with emerald core
 * - Gemini Carbon: prismatic 4-point concave diamond spark
 * - Claude Opus themes: editorial starburst
 */
function drawThemeBrandMark(
  ctx: CanvasRenderingContext2D,
  themeId: OpusThemeId,
  cx: number,
  cy: number,
  radius: number,
  rotation: number,
  color: string,
  alpha = 1
) {
  if (themeId === "chatgpt_astra") {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation * 0.45);
    ctx.globalAlpha *= alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.6, radius * 0.14);
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.beginPath();
      ctx.ellipse(0, -radius * 0.36, radius * 0.31, radius * 0.56, 0.34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
    return;
  }

  if (themeId === "gemini_carbon") {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation * 0.2);
    ctx.globalAlpha *= alpha;
    const ctrl = radius * 0.22;
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.quadraticCurveTo(ctrl, -ctrl, radius, 0);
    ctx.quadraticCurveTo(ctrl, ctrl, 0, radius);
    ctx.quadraticCurveTo(-ctrl, ctrl, -radius, 0);
    ctx.quadraticCurveTo(-ctrl, -ctrl, 0, -radius);
    ctx.closePath();
    const grad = ctx.createLinearGradient(-radius, -radius, radius, radius);
    grad.addColorStop(0, "#22D3EE");
    grad.addColorStop(0.5, "#4285F4");
    grad.addColorStop(1, "#A855F7");
    ctx.fillStyle = grad;
    ctx.shadowColor = "rgba(96, 165, 250, 0.55)";
    ctx.shadowBlur = radius * 0.7;
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.16, 0, Math.PI * 2);
    ctx.fillStyle = "#F8FAFC";
    ctx.fill();
    ctx.restore();
    return;
  }

  drawClaudeStarburst(ctx, cx, cy, radius, rotation, color, alpha);
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }
  return `rgba(217, 119, 87, ${alpha})`;
}

function resolveEffectiveScenePalette(
  base: OpusThemePalette,
  layers?: OpusSceneVisualLayers
): OpusThemePalette {
  const shift = layers?.accentShift ?? "primary";
  if (shift === "secondary") {
    return {
      ...base,
      accent: base.secondaryAccent,
      secondaryAccent: base.accent,
      accentSoft: hexToRgba(base.secondaryAccent, base.isDark ? 0.2 : 0.14),
    };
  }
  if (shift === "tertiary") {
    return {
      ...base,
      accent: base.tertiaryAccent,
      secondaryAccent: base.accent,
      tertiaryAccent: base.secondaryAccent,
      accentSoft: hexToRgba(base.tertiaryAccent, base.isDark ? 0.2 : 0.14),
    };
  }
  return base;
}

function drawItemIconOrCustom(
  ctx: CanvasRenderingContext2D,
  item: OpusDiagramNode,
  cx: number,
  cy: number,
  size: number,
  primaryColor: string,
  secondaryColor: string,
  softFillColor: string,
  fallbackIcon: OpusIconKind
) {
  if (item.customIconSpec && Array.isArray(item.customIconSpec.shapes) && item.customIconSpec.shapes.length > 0) {
    drawOpusCustomIcon(ctx, item.customIconSpec, cx, cy, size, primaryColor, secondaryColor, softFillColor);
    return;
  }
  const resolvedIcon =
    item.icon ?? inferSingleIconForText(`${item.title} ${item.subtitle ?? ""}`, fallbackIcon);
  drawOpusVectorIcon(ctx, resolvedIcon, cx, cy, size, primaryColor, secondaryColor, softFillColor);
}

function drawLayeredCardSurface(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  palette: OpusThemePalette,
  depthLayer: NonNullable<OpusSceneVisualLayers["depthLayer"]>,
  highlight = false
) {
  if (depthLayer === "layered_cards") {
    ctx.save();
    ctx.fillStyle = highlight ? palette.accentSoft : palette.surface;
    ctx.strokeStyle = highlight ? palette.accent : palette.border;
    ctx.globalAlpha *= 0.55;
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, x + 6, y + 6, w, h, r);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (depthLayer === "glass_depth") {
    ctx.save();
    ctx.fillStyle = palette.accentSoft;
    ctx.globalAlpha *= highlight ? 0.45 : 0.22;
    drawRoundedRect(ctx, x - 3, y - 3, w + 6, h + 6, r + 3);
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = highlight ? palette.surfaceAlt : palette.surface;
  ctx.strokeStyle = highlight ? palette.accent : palette.border;
  ctx.lineWidth = highlight ? 2.1 : 1.25;
  drawRoundedRect(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.stroke();

  if (depthLayer === "glass_depth") {
    ctx.save();
    ctx.strokeStyle = palette.isDark ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.75)";
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, x + 1.5, y + 1.5, Math.max(4, w - 3), Math.max(4, h - 3), Math.max(2, r - 1.5));
    ctx.stroke();
    ctx.restore();
  }
}

function drawBackgroundField(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  palette: OpusThemePalette,
  elapsedSec: number,
  visualLayers?: OpusSceneVisualLayers
) {
  const backdrop = visualLayers?.backdropStyle ?? "dot_grid";
  const depthLayer = visualLayers?.depthLayer ?? "layered_cards";

  // Layer 0: Base surface
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle editorial radial warmth in upper corner
  const glow = ctx.createRadialGradient(
    w * 0.82,
    h * 0.14,
    20,
    w * 0.82,
    h * 0.14,
    Math.max(w, h) * 0.72
  );
  glow.addColorStop(0, palette.accentSoft);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  if (depthLayer !== "subtle") {
    const glow2 = ctx.createRadialGradient(
      w * 0.16,
      h * 0.84,
      10,
      w * 0.16,
      h * 0.84,
      Math.max(w, h) * 0.56
    );
    glow2.addColorStop(0, hexToRgba(palette.secondaryAccent, palette.isDark ? 0.12 : 0.08));
    glow2.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, w, h);
  }

  // Signature theme textures for ChatGPT 6.3 Astra & Gemini Carbon
  if (palette.id === "chatgpt_astra") {
    ctx.save();
    ctx.strokeStyle = hexToRgba(palette.accent, 0.11);
    ctx.lineWidth = 1.2;
    for (let i = 1; i <= 4; i++) {
      ctx.setLineDash(i % 2 === 0 ? [5, 9] : []);
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, Math.min(w, h) * (0.24 + i * 0.17) + Math.sin(elapsedSec * 0.4 + i) * 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  } else if (palette.id === "gemini_carbon") {
    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.028)";
    ctx.lineWidth = 1;
    const weave = 16;
    for (let x = -h; x < w + h; x += weave) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h * 0.52, h);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(96, 165, 250, 0.025)";
    for (let x = -h; x < w + h; x += weave * 2) {
      ctx.beginPath();
      ctx.moveTo(x + h * 0.52, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Layer 1: Geometric Architectural Backdrop Pattern
  ctx.save();
  if (backdrop === "dot_grid") {
    ctx.fillStyle = palette.ink;
    ctx.globalAlpha = palette.isDark ? 0.075 : 0.055;
    const step = Math.round(Math.min(w, h) * 0.05);
    const driftX = ((elapsedSec * 4) % step) - step * 0.5;
    const driftY = ((elapsedSec * 2) % step) - step * 0.5;
    for (let x = step * 0.5 + driftX; x < w; x += step) {
      for (let y = step * 0.5 + driftY; y < h; y += step) {
        ctx.beginPath();
        ctx.arc(x, y, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (backdrop === "editorial_lines") {
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1;
    ctx.globalAlpha = palette.isDark ? 0.25 : 0.45;
    const rowStep = Math.round(Math.min(w, h) * 0.065);
    const driftY = (elapsedSec * 3) % rowStep;
    for (let y = rowStep + driftY; y < h; y += rowStep) {
      ctx.beginPath();
      ctx.moveTo(w * 0.04, y);
      ctx.lineTo(w * 0.96, y);
      ctx.stroke();
    }
    ctx.strokeStyle = palette.accent;
    ctx.globalAlpha = 0.2;
    ctx.beginPath();
    ctx.moveTo(w * 0.055, h * 0.04);
    ctx.lineTo(w * 0.055, h * 0.96);
    ctx.stroke();
  } else if (backdrop === "blueprint_mesh") {
    ctx.strokeStyle = palette.secondaryAccent;
    ctx.lineWidth = 0.85;
    ctx.globalAlpha = palette.isDark ? 0.12 : 0.09;
    const step = Math.round(Math.min(w, h) * 0.062);
    for (let x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = step; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  } else if (backdrop === "contour_waves") {
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1.25;
    for (let band = 0; band < 5; band++) {
      ctx.globalAlpha = 0.05 + band * 0.015;
      ctx.beginPath();
      const baseY = h * (0.24 + band * 0.15);
      for (let x = 0; x <= w; x += 24) {
        const y = baseY + Math.sin(x * 0.006 + elapsedSec * 0.45 + band * 0.9) * (18 + band * 4);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (backdrop === "topographic_rings") {
    const rcx = w * 0.85;
    const rcy = h * 0.22;
    ctx.strokeStyle = palette.secondaryAccent;
    ctx.lineWidth = 1.2;
    for (let ri = 1; ri <= 6; ri++) {
      ctx.globalAlpha = Math.max(0.03, 0.14 - ri * 0.018);
      ctx.setLineDash(ri % 2 === 0 ? [6, 8] : []);
      ctx.beginPath();
      ctx.arc(rcx, rcy, Math.min(w, h) * (0.14 * ri) + Math.sin(elapsedSec * 0.6 + ri) * 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  ctx.restore();

  // Layer 2: Faint editorial framing hairline + subtle architectural corner registration ticks
  const pad = Math.round(Math.min(w, h) * 0.032);
  ctx.save();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.65;
  drawRoundedRect(ctx, pad, pad, w - pad * 2, h - pad * 2, 16);
  ctx.stroke();

  if (depthLayer !== "subtle") {
    ctx.strokeStyle = palette.accent;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1.6;
    const tick = 10;
    // Top-left & bottom-right hairline ticks
    ctx.beginPath();
    ctx.moveTo(pad - 4, pad + tick); ctx.lineTo(pad - 4, pad - 4); ctx.lineTo(pad + tick, pad - 4);
    ctx.moveTo(w - pad - tick, h - pad + 4); ctx.lineTo(w - pad + 4, h - pad + 4); ctx.lineTo(w - pad + 4, h - pad - tick);
    ctx.stroke();
  }
  ctx.restore();
}

function drawEditorialHeader(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  palette: OpusThemePalette,
  input: OpusRenderFrameInput,
  enterProg: number
): number {
  const { scene, sceneIndex, totalScenes, seriesTitle, isRtl, elapsedSec, tNorm } = input;
  const isPortrait = h > w;
  const marginX = Math.round(w * (isPortrait ? 0.07 : 0.065));
  const topY = Math.round(h * (isPortrait ? 0.065 : 0.075));
  const contentW = w - marginX * 2;

  // Top progress ribbon inside outer frame
  const totalFrac = clamp01((sceneIndex + tNorm) / Math.max(1, totalScenes));
  ctx.save();
  ctx.fillStyle = palette.border;
  ctx.fillRect(marginX, topY - 18, contentW, 2.5);
  ctx.fillStyle = palette.accent;
  ctx.fillRect(
    isRtl ? marginX + contentW * (1 - totalFrac) : marginX,
    topY - 18,
    contentW * totalFrac,
    2.5
  );
  ctx.restore();

  // Theme-matched Geometric Brand Mark + Kicker + Scene Counter
  const starR = Math.round(Math.min(w, h) * 0.019);
  const starX = isRtl ? w - marginX - starR : marginX + starR;
  const starY = topY + starR * 0.9;
  drawThemeBrandMark(
    ctx,
    palette.id,
    starX,
    starY,
    starR,
    elapsedSec * 0.35,
    palette.accent,
    enterProg
  );

  ctx.save();
  ctx.globalAlpha = enterProg;
  ctx.font = `600 ${Math.round(Math.min(w, h) * 0.022)}px ${FONT_MONO}`;
  ctx.fillStyle = palette.accent;
  ctx.textBaseline = "middle";
  ctx.textAlign = isRtl ? "right" : "left";
  ctx.direction = isRtl ? "rtl" : "ltr";
  const kickerText = scene.kicker || `${String(sceneIndex + 1).padStart(2, "0")}`;
  ctx.fillText(
    kickerText,
    isRtl ? starX - starR * 2.1 : starX + starR * 2.1,
    starY
  );

  // Right-side (or left-side in RTL) clean unboxed chapter counter + series name
  ctx.font = `500 ${Math.round(Math.min(w, h) * 0.02)}px ${FONT_MONO}`;
  ctx.fillStyle = palette.mutedInk;
  ctx.textAlign = isRtl ? "left" : "right";
  const counterLabel = `${String(sceneIndex + 1).padStart(2, "0")} / ${String(totalScenes).padStart(2, "0")}`;
  const headerRightText = seriesTitle
    ? `${counterLabel}  ·  ${seriesTitle.slice(0, 36)}`
    : counterLabel;
  ctx.fillText(headerRightText, isRtl ? marginX : w - marginX, starY);
  ctx.restore();

  // Headline + Animated Terracotta Underline Sweep
  const headlineY = topY + Math.round(Math.min(w, h) * 0.068);
  const headlineSize = Math.round(
    Math.min(w, h) * (isPortrait ? 0.042 : 0.046)
  );
  ctx.save();
  const slideOffset = (1 - enterProg) * 14;
  ctx.globalAlpha = enterProg;
  ctx.font = `700 ${headlineSize}px ${FONT_DISPLAY}`;
  ctx.fillStyle = palette.ink;
  ctx.textBaseline = "top";
  ctx.textAlign = isRtl ? "right" : "left";
  ctx.direction = isRtl ? "rtl" : "ltr";

  const headLines = wrapLines(ctx, scene.headline, contentW, 2);
  let curY = headlineY + slideOffset;
  headLines.forEach((line, i) => {
    ctx.fillText(line, isRtl ? w - marginX : marginX, curY);
    if (i === 0) {
      const lw = Math.min(contentW * 0.72, ctx.measureText(line).width);
      const underProg = stagger(tNorm, 0.08, 0.25);
      const ux = isRtl ? w - marginX - lw * underProg : marginX;
      ctx.fillStyle = palette.accent;
      ctx.globalAlpha = 0.26 * enterProg;
      ctx.fillRect(ux, curY + headlineSize * 0.84, lw * underProg, Math.max(4, headlineSize * 0.14));
      ctx.fillStyle = palette.ink;
      ctx.globalAlpha = enterProg;
    }
    curY += headlineSize * 1.24;
  });

  // Subheadline
  if (scene.subheadline) {
    const subProg = stagger(tNorm, 0.06, 0.22);
    const subSize = Math.round(Math.min(w, h) * (isPortrait ? 0.025 : 0.024));
    ctx.globalAlpha = subProg * 0.92;
    ctx.font = `400 ${subSize}px ${FONT_SANS}`;
    ctx.fillStyle = palette.mutedInk;
    const subLines = wrapLines(ctx, scene.subheadline, contentW * 0.95, 2);
    curY += 6;
    for (const sLine of subLines) {
      ctx.fillText(sLine, isRtl ? w - marginX : marginX, curY);
      curY += subSize * 1.38;
    }
  }
  ctx.restore();

  return curY + Math.round(h * 0.022);
}

function drawConceptHero(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  palette: OpusThemePalette,
  scene: OpusExplainerScene,
  tNorm: number,
  elapsedSec: number,
  isRtl: boolean
) {
  const items = scene.items.slice(0, 3);
  const isPortrait = h > w;

  // Left/Center Visual Orbit Seal + 3 Pillar Cards
  const stagePad = Math.round(w * 0.015);
  const visualZoneW = isPortrait ? w : w * 0.34;
  const visualCenterX = isPortrait
    ? x + w / 2
    : isRtl
    ? x + w - visualZoneW / 2
    : x + visualZoneW / 2;
  const visualCenterY = isPortrait ? y + h * 0.22 : y + h * 0.45;
  const orbitR = Math.min(visualZoneW, h) * (isPortrait ? 0.38 : 0.34);

  const ringProg = stagger(tNorm, 0.06, 0.28);
  ctx.save();
  ctx.globalAlpha = ringProg;
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 6]);
  ctx.beginPath();
  ctx.arc(visualCenterX, visualCenterY, orbitR * 0.92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Rotating subtle satellite node on outer ring
  const satAngle = elapsedSec * 0.85;
  const satX = visualCenterX + Math.cos(satAngle) * (orbitR * 0.92);
  const satY = visualCenterY + Math.sin(satAngle) * (orbitR * 0.92);
  ctx.fillStyle = palette.secondaryAccent;
  ctx.beginPath();
  ctx.arc(satX, satY, 5, 0, Math.PI * 2);
  ctx.fill();

  const storyCombinedText = `${scene.headline} ${scene.subheadline} ${scene.narration}`;
  const resolvedObjects: OpusStoryObject[] =
    scene.storyObjects && scene.storyObjects.length > 0
      ? scene.storyObjects
      : [
          ...detectDomainItemsAndPeople(storyCombinedText, isRtl, 2),
          ...detectOpusObjectsFromText(storyCombinedText, isRtl, 2),
        ].slice(0, 3);
  const focalObj = resolvedObjects[0];

  // Inner soft circle with focal story object (portrait, flag, domain item, or Opus icon)
  ctx.fillStyle = palette.surface;
  ctx.beginPath();
  ctx.arc(visualCenterX, visualCenterY, orbitR * 0.64, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 2;
  ctx.stroke();

  if (focalObj && (focalObj.visualKind === "person" || focalObj.portraitUrl)) {
    drawPortraitMedallion(ctx, focalObj, visualCenterX, visualCenterY, orbitR * 0.62, palette);
    // Clean unboxed caption underneath the portrait ring
    ctx.fillStyle = palette.ink;
    ctx.font = `700 ${Math.round(Math.max(13, orbitR * 0.14))}px ${FONT_SANS}`;
    ctx.textAlign = "center";
    ctx.direction = isRtl ? "rtl" : "ltr";
    ctx.fillText(focalObj.label, visualCenterX, visualCenterY + orbitR * 0.82, visualZoneW * 0.86);
  } else if (focalObj) {
    drawStoryObjectVisual(ctx, focalObj, visualCenterX, visualCenterY, orbitR * 0.82, palette);
  } else {
    drawOpusVectorIcon(
      ctx,
      "claude_spark",
      visualCenterX,
      visualCenterY,
      orbitR * 0.78,
      palette.accent,
      palette.secondaryAccent,
      palette.accentSoft
    );
  }

  // Story-triggered satellite object medallions orbiting at their appearAtNorm cue
  resolvedObjects.slice(1, 3).forEach((obj, oi) => {
    const op = stagger(tNorm, obj.appearAtNorm, 0.2);
    if (op <= 0.02) return;
    const ang = elapsedSec * 0.5 + (oi === 0 ? -Math.PI * 0.22 : Math.PI * 0.78);
    const ox = visualCenterX + Math.cos(ang) * (orbitR * 0.92);
    const oy = visualCenterY + Math.sin(ang) * (orbitR * 0.92);
    const mr = Math.max(20, orbitR * 0.26) * easeOutBack(op);
    ctx.save();
    ctx.globalAlpha = op;
    ctx.fillStyle = palette.surfaceAlt;
    ctx.strokeStyle = palette.secondaryAccent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(ox, oy, mr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawStoryObjectVisual(ctx, obj, ox, oy, mr * 1.24, palette);
    ctx.restore();
  });
  ctx.restore();

  // Pillar Cards Stack
  const cardsX = isPortrait
    ? x
    : isRtl
    ? x
    : x + visualZoneW + stagePad;
  const cardsW = isPortrait ? w : w - visualZoneW - stagePad;
  const cardsTopY = isPortrait ? y + h * 0.44 : y + stagePad;
  const cardsAvailH = isPortrait ? h * 0.52 : h - stagePad * 2;
  const count = Math.max(1, items.length);
  const gap = 14;
  const cardH = Math.min(106, (cardsAvailH - gap * (count - 1)) / count);

  const depthLayer = scene.visualLayers?.depthLayer ?? "layered_cards";
  items.forEach((item, idx) => {
    const p = stagger(tNorm, 0.14 + idx * 0.14, 0.24);
    if (p <= 0.01) return;
    const cy = cardsTopY + idx * (cardH + gap) + (1 - p) * 18;
    ctx.save();
    ctx.globalAlpha = p;
    drawLayeredCardSurface(ctx, cardsX, cy, cardsW, cardH, 14, palette, depthLayer, Boolean(item.highlight));

    // Claude Opus Icon Medallion
    const badgeR = Math.min(22, cardH * 0.3);
    const badgeX = isRtl ? cardsX + cardsW - 22 - badgeR : cardsX + 22 + badgeR;
    const badgeY = cy + cardH / 2;
    ctx.fillStyle = item.highlight ? palette.accentSoft : palette.surface;
    ctx.strokeStyle = item.highlight ? palette.accent : palette.secondaryAccent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(badgeX, badgeY, badgeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawItemIconOrCustom(
      ctx,
      item,
      badgeX,
      badgeY,
      badgeR * 1.18,
      item.highlight ? palette.accent : palette.secondaryAccent,
      palette.ink,
      palette.accentSoft,
      "layers"
    );

    const textStartX = isRtl
      ? badgeX - badgeR - 16
      : badgeX + badgeR + 16;
    const textMaxW = cardsW - badgeR * 2 - 58;
    ctx.textAlign = isRtl ? "right" : "left";
    ctx.direction = isRtl ? "rtl" : "ltr";

    ctx.fillStyle = palette.ink;
    ctx.font = `700 ${Math.round(Math.min(22, cardH * 0.26))}px ${FONT_SANS}`;
    ctx.textBaseline = "bottom";
    ctx.fillText(
      item.title,
      textStartX,
      item.subtitle ? cy + cardH * 0.48 : cy + cardH * 0.56,
      textMaxW
    );

    if (item.subtitle) {
      ctx.fillStyle = palette.mutedInk;
      ctx.font = `400 ${Math.round(Math.min(16, cardH * 0.2))}px ${FONT_SANS}`;
      ctx.textBaseline = "top";
      ctx.fillText(item.subtitle, textStartX, cy + cardH * 0.55, textMaxW);
    }
    ctx.restore();
  });
}

function drawStepFlow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  palette: OpusThemePalette,
  scene: OpusExplainerScene,
  tNorm: number,
  elapsedSec: number,
  isRtl: boolean
) {
  const items = scene.items.slice(0, 4);
  if (items.length === 0) return;
  const isPortrait = h > w;

  if (isPortrait) {
    // Vertical stack with downward flow arrows
    const count = items.length;
    const gap = Math.round(h * 0.055);
    const cardH = Math.min(115, (h * 0.88 - gap * (count - 1)) / count);
    const totalStackH = count * cardH + (count - 1) * gap;
    const startY = y + (h - totalStackH) / 2;

    items.forEach((item, idx) => {
      const p = stagger(tNorm, 0.08 + idx * 0.16, 0.22);
      const cy = startY + idx * (cardH + gap);
      drawFlowNodeCard(ctx, x, cy, w, cardH, item, idx, p, palette, isRtl);

      if (idx < count - 1) {
        const arrowProg = stagger(tNorm, 0.16 + idx * 0.16, 0.18);
        const ax = x + w / 2;
        const ay1 = cy + cardH + 4;
        const ay2 = cy + cardH + gap - 4;
        drawAnimatedConnector(ctx, ax, ay1, ax, ay2, arrowProg, elapsedSec, palette);
      }
    });
    return;
  }

  // Horizontal directional flow (Right-to-Left when Arabic RTL, Left-to-Right otherwise!)
  const count = items.length;
  const gap = Math.round(w * 0.045);
  const cardW = (w - gap * (count - 1)) / count;
  const cardH = Math.min(h * 0.68, 260);
  const cardY = y + (h - cardH) * 0.42;

  items.forEach((item, idx) => {
    const slotIdx = isRtl ? count - 1 - idx : idx;
    const cx = x + slotIdx * (cardW + gap);
    const p = stagger(tNorm, 0.08 + idx * 0.15, 0.22);
    drawFlowNodeCard(ctx, cx, cardY, cardW, cardH, item, idx, p, palette, isRtl);

    if (idx < count - 1) {
      const nextSlotIdx = isRtl ? count - 2 - idx : idx + 1;
      const nextX = x + nextSlotIdx * (cardW + gap);
      const arrowProg = stagger(tNorm, 0.16 + idx * 0.15, 0.18);
      const fromX = isRtl ? cx - 6 : cx + cardW + 6;
      const toX = isRtl ? nextX + cardW + 6 : nextX - 6;
      const midY = cardY + cardH * 0.5;
      drawAnimatedConnector(ctx, fromX, midY, toX, midY, arrowProg, elapsedSec, palette);
    }
  });
}

function drawFlowNodeCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  item: OpusDiagramNode,
  idx: number,
  prog: number,
  palette: OpusThemePalette,
  isRtl: boolean
) {
  if (prog <= 0.01) return;
  const scale = 0.92 + 0.08 * easeOutBack(prog);
  const cx = x + w / 2;
  const cy = y + h / 2;

  ctx.save();
  ctx.globalAlpha = clamp01(prog);
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.translate(-cx, -cy);

  ctx.fillStyle = item.highlight ? palette.surfaceAlt : palette.surface;
  ctx.strokeStyle = item.highlight ? palette.accent : palette.border;
  ctx.lineWidth = item.highlight ? 2.4 : 1.4;
  drawRoundedRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();

  // Top accent bar on highlighted node
  if (item.highlight) {
    ctx.fillStyle = palette.accent;
    drawRoundedRect(ctx, x + 16, y + 12, Math.min(48, w * 0.28), 4, 2);
    ctx.fill();
  }

  const badgeSize = Math.min(38, h * 0.24);
  const bx = isRtl ? x + w - 20 - badgeSize / 2 : x + 20 + badgeSize / 2;
  const by = y + 24 + badgeSize / 2;

  ctx.fillStyle = item.highlight ? palette.accentSoft : palette.surfaceAlt;
  ctx.strokeStyle = item.highlight ? palette.accent : palette.secondaryAccent;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(bx, by, badgeSize / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const nodeIcon =
    item.icon ?? inferSingleIconForText(`${item.title} ${item.subtitle ?? ""}`, "layers");
  drawOpusVectorIcon(
    ctx,
    nodeIcon,
    bx,
    by,
    badgeSize * 0.62,
    item.highlight ? palette.accent : palette.secondaryAccent,
    palette.ink,
    palette.accentSoft
  );

  // Clean step number beside icon medallion
  const stepNumX = isRtl ? bx - badgeSize / 2 - 10 : bx + badgeSize / 2 + 10;
  ctx.fillStyle = palette.mutedInk;
  ctx.font = `700 12px ${FONT_MONO}`;
  ctx.textAlign = isRtl ? "right" : "left";
  ctx.textBaseline = "middle";
  ctx.fillText(item.badge || `0${idx + 1}`, stepNumX, by);

  // Title & Subtitle inside node
  const innerX = isRtl ? x + w - 18 : x + 18;
  const innerMaxW = w - 36;
  ctx.textAlign = isRtl ? "right" : "left";
  ctx.direction = isRtl ? "rtl" : "ltr";
  ctx.fillStyle = palette.ink;
  const titleFont = Math.round(Math.min(22, Math.max(15, w * 0.088)));
  ctx.font = `700 ${titleFont}px ${FONT_SANS}`;
  ctx.textBaseline = "top";
  const tLines = wrapLines(ctx, item.title, innerMaxW, 2);
  let ty = by + badgeSize / 2 + 16;
  for (const tl of tLines) {
    ctx.fillText(tl, innerX, ty);
    ty += titleFont * 1.28;
  }

  if (item.subtitle) {
    const subFont = Math.round(Math.min(16, Math.max(12, w * 0.065)));
    ctx.fillStyle = palette.mutedInk;
    ctx.font = `400 ${subFont}px ${FONT_SANS}`;
    const sLines = wrapLines(ctx, item.subtitle, innerMaxW, 3);
    ty += 6;
    for (const sl of sLines) {
      if (ty + subFont > y + h - 10) break;
      ctx.fillText(sl, innerX, ty);
      ty += subFont * 1.32;
    }
  }
  ctx.restore();
}

function drawAnimatedConnector(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  prog: number,
  elapsedSec: number,
  palette: OpusThemePalette
) {
  if (prog <= 0.02) return;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const curX = x1 + dx * prog;
  const curY = y1 + dy * prog;

  ctx.save();
  ctx.globalAlpha = prog;
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 2.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(curX, curY);
  ctx.stroke();

  if (prog > 0.75) {
    const ang = Math.atan2(dy, dx);
    const headLen = 9;
    ctx.beginPath();
    ctx.moveTo(curX, curY);
    ctx.lineTo(
      curX - headLen * Math.cos(ang - Math.PI / 6),
      curY - headLen * Math.sin(ang - Math.PI / 6)
    );
    ctx.moveTo(curX, curY);
    ctx.lineTo(
      curX - headLen * Math.cos(ang + Math.PI / 6),
      curY - headLen * Math.sin(ang + Math.PI / 6)
    );
    ctx.stroke();

    // Moving signal pulse packet along completed line
    const pulseT = (elapsedSec * 0.9) % 1;
    const px = x1 + dx * pulseT;
    const py = y1 + dy * pulseT;
    ctx.fillStyle = palette.accent;
    ctx.beginPath();
    ctx.arc(px, py, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawComparisonChart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  palette: OpusThemePalette,
  scene: OpusExplainerScene,
  tNorm: number,
  isRtl: boolean
) {
  const items = scene.items.slice(0, 5);
  if (items.length === 0) return;

  // Frame card around chart
  const pad = 24;
  ctx.save();
  ctx.fillStyle = palette.surface;
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1.3;
  drawRoundedRect(ctx, x, y, w, h * 0.92, 18);
  ctx.fill();
  ctx.stroke();

  const innerX = x + pad;
  const innerW = w - pad * 2;
  const innerY = y + pad;
  const innerH = h * 0.92 - pad * 2;

  const maxVal = Math.max(
    100,
    ...items.map((it) => (typeof it.value === "number" ? it.value : 50))
  );

  const rowGap = Math.min(18, innerH * 0.06);
  const rowH = Math.min(68, (innerH - rowGap * (items.length - 1)) / items.length);

  items.forEach((item, idx) => {
    const p = stagger(tNorm, 0.1 + idx * 0.12, 0.28);
    const ry = innerY + idx * (rowH + rowGap);
    const val = clamp01((typeof item.value === "number" ? item.value : 65) / maxVal);
    const animatedVal = val * p;

    const iconSlot = 32;
    const labelW = Math.min(270, innerW * 0.36);
    const valBoxW = 76;
    const trackW = innerW - labelW - valBoxW - 24;

    ctx.globalAlpha = clamp01(p * 1.4);

    // Chart row icon
    const rowIcon =
      item.icon ?? inferSingleIconForText(`${item.title} ${item.subtitle ?? ""}`, "chart_up");
    const ix = isRtl ? innerX + innerW - 14 : innerX + 14;
    drawOpusVectorIcon(
      ctx,
      rowIcon,
      ix,
      ry + rowH * 0.5,
      24,
      item.highlight ? palette.accent : palette.secondaryAccent,
      palette.ink,
      palette.accentSoft
    );

    // Label on start side
    ctx.font = `600 ${Math.round(Math.min(19, rowH * 0.34))}px ${FONT_SANS}`;
    ctx.fillStyle = item.highlight ? palette.ink : palette.mutedInk;
    ctx.textBaseline = "middle";
    ctx.textAlign = isRtl ? "right" : "left";
    ctx.direction = isRtl ? "rtl" : "ltr";
    const labelX = isRtl ? innerX + innerW - iconSlot - 4 : innerX + iconSlot + 4;
    ctx.fillText(item.title, labelX, ry + rowH * 0.36, labelW - iconSlot - 10);

    if (item.subtitle) {
      ctx.font = `400 ${Math.round(Math.min(13.5, rowH * 0.24))}px ${FONT_SANS}`;
      ctx.fillStyle = palette.mutedInk;
      ctx.fillText(item.subtitle, labelX, ry + rowH * 0.72, labelW - iconSlot - 10);
    }

    // Track bar
    const barH = Math.max(18, rowH * 0.48);
    const barY = ry + (rowH - barH) / 2;
    const trackX = isRtl ? innerX + valBoxW + 12 : innerX + labelW + 12;

    ctx.fillStyle = palette.surfaceAlt;
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, trackX, barY, trackW, barH, barH / 2);
    ctx.fill();
    ctx.stroke();

    const fillW = Math.max(barH, trackW * animatedVal);
    const fillX = isRtl ? trackX + trackW - fillW : trackX;
    ctx.fillStyle = item.highlight ? palette.accent : palette.secondaryAccent;
    drawRoundedRect(ctx, fillX, barY, fillW, barH, barH / 2);
    ctx.fill();

    // Numeric readout
    const numeric = Math.round((typeof item.value === "number" ? item.value : 65) * p);
    const unit = item.unit ?? "%";
    ctx.font = `700 ${Math.round(Math.min(22, rowH * 0.38))}px ${FONT_MONO}`;
    ctx.fillStyle = item.highlight ? palette.accent : palette.ink;
    ctx.textAlign = isRtl ? "left" : "right";
    ctx.fillText(`${numeric}${unit}`, isRtl ? innerX : innerX + innerW, ry + rowH / 2);
  });

  ctx.restore();
}

function drawProsConsSplit(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  palette: OpusThemePalette,
  scene: OpusExplainerScene,
  tNorm: number,
  isRtl: boolean
) {
  const isPortrait = h > w;
  const colA = scene.leftColumn ?? {
    heading: isRtl ? "الأسلوب التقليدي" : "Conventional Approach",
    tone: "neutral" as const,
    points: scene.items.slice(0, 2).map((i) => i.title),
  };
  const colB = scene.rightColumn ?? {
    heading: isRtl ? "النموذج الذكي الحديث" : "Opus Structured Clarity",
    tone: "accent" as const,
    points: scene.items.slice(2, 4).map((i) => i.title),
  };

  const gap = 22;
  const boxW = isPortrait ? w : (w - gap) / 2;
  const boxH = isPortrait ? (h * 0.9 - gap) / 2 : h * 0.88;

  const drawCol = (
    col: typeof colA,
    bx: number,
    by: number,
    isAccent: boolean,
    delayOffset: number
  ) => {
    const p = stagger(tNorm, 0.08 + delayOffset, 0.25);
    if (p <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = p;
    ctx.fillStyle = isAccent ? palette.surfaceAlt : palette.surface;
    ctx.strokeStyle = isAccent ? palette.accent : palette.border;
    ctx.lineWidth = isAccent ? 2.2 : 1.3;
    drawRoundedRect(ctx, bx, by + (1 - p) * 16, boxW, boxH, 16);
    ctx.fill();
    ctx.stroke();

    const headerY = by + (1 - p) * 16 + 26;
    ctx.textAlign = isRtl ? "right" : "left";
    ctx.direction = isRtl ? "rtl" : "ltr";
    ctx.font = `700 ${Math.round(Math.min(24, boxH * 0.11))}px ${FONT_SANS}`;
    ctx.fillStyle = isAccent ? palette.accent : palette.ink;
    const textX = isRtl ? bx + boxW - 24 : bx + 24;
    ctx.textBaseline = "top";
    ctx.fillText(col.heading, textX, headerY, boxW - 48);

    // Hairline rule under heading
    ctx.strokeStyle = isAccent ? palette.accent : palette.border;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(bx + 24, headerY + 36);
    ctx.lineTo(bx + boxW - 24, headerY + 36);
    ctx.stroke();

    // Points
    const pts = col.points.slice(0, 4);
    const pointStartY = headerY + 54;
    const stepY = Math.min(54, (boxH - 86) / Math.max(1, pts.length));
    pts.forEach((pt, pi) => {
      const pp = stagger(tNorm, 0.16 + delayOffset + pi * 0.11, 0.2);
      if (pp <= 0.01) return;
      ctx.globalAlpha = pp;
      const py = pointStartY + pi * stepY;

      // Clean geometric marker
      const markerX = isRtl ? bx + boxW - 30 : bx + 30;
      ctx.fillStyle = isAccent ? palette.accent : palette.mutedInk;
      if (isAccent) {
        ctx.beginPath();
        ctx.arc(markerX, py + 9, 5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(markerX - 4, py + 6, 8, 5);
      }

      ctx.font = `500 ${Math.round(Math.min(18, boxH * 0.082))}px ${FONT_SANS}`;
      ctx.fillStyle = palette.ink;
      const ptLines = wrapLines(ctx, pt, boxW - 80, 2);
      ptLines.forEach((line, li) => {
        ctx.fillText(
          line,
          isRtl ? bx + boxW - 46 : bx + 46,
          py + li * 21
        );
      });
    });
    ctx.restore();
  };

  if (isPortrait) {
    drawCol(colA, x, y, colA.tone === "accent", 0);
    drawCol(colB, x, y + boxH + gap, colB.tone !== "neutral", 0.14);
  } else {
    const firstX = isRtl ? x + boxW + gap : x;
    const secondX = isRtl ? x : x + boxW + gap;
    drawCol(colA, firstX, y, colA.tone === "accent", 0);
    drawCol(colB, secondX, y, colB.tone !== "neutral", 0.14);
  }
}

function drawTimeline(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  palette: OpusThemePalette,
  scene: OpusExplainerScene,
  tNorm: number,
  isRtl: boolean
) {
  const items = scene.items.slice(0, 4);
  if (items.length === 0) return;
  const count = items.length;
  const axisY = y + h * 0.44;
  const padX = Math.round(w * 0.08);
  const lineStartX = isRtl ? x + w - padX : x + padX;
  const lineEndX = isRtl ? x + padX : x + w - padX;
  const lineProg = stagger(tNorm, 0.06, 0.55);

  ctx.save();
  // Base muted track
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(lineStartX, axisY);
  ctx.lineTo(lineEndX, axisY);
  ctx.stroke();

  // Animated terracotta track
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(lineStartX, axisY);
  ctx.lineTo(lineStartX + (lineEndX - lineStartX) * lineProg, axisY);
  ctx.stroke();

  const cardW = Math.min(250, (w - 40) / count - 14);
  const cardH = Math.min(138, h * 0.36);

  items.forEach((item, idx) => {
    const frac = count === 1 ? 0.5 : idx / (count - 1);
    const nx = lineStartX + (lineEndX - lineStartX) * frac;
    const p = stagger(tNorm, 0.12 + idx * 0.15, 0.22);
    if (p <= 0.01) return;

    const above = idx % 2 === 0;
    const cardY = above ? axisY - 26 - cardH : axisY + 26;
    const cardX = Math.max(x, Math.min(x + w - cardW, nx - cardW / 2));

    ctx.globalAlpha = p;

    // Stem
    ctx.strokeStyle = item.highlight ? palette.accent : palette.border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(nx, axisY);
    ctx.lineTo(nx, above ? cardY + cardH : cardY);
    ctx.stroke();

    // Node dot
    ctx.fillStyle = item.highlight ? palette.accent : palette.surfaceAlt;
    ctx.strokeStyle = item.highlight ? palette.accent : palette.secondaryAccent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(nx, axisY, 10 * easeOutBack(p), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Card
    ctx.fillStyle = item.highlight ? palette.surfaceAlt : palette.surface;
    ctx.strokeStyle = item.highlight ? palette.accent : palette.border;
    ctx.lineWidth = item.highlight ? 2 : 1.2;
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 14);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = isRtl ? "right" : "left";
    ctx.direction = isRtl ? "rtl" : "ltr";
    const tx = isRtl ? cardX + cardW - 14 : cardX + 14;
    const iconCenterX = isRtl ? cardX + 22 : cardX + cardW - 22;
    const tlIcon =
      item.icon ?? inferSingleIconForText(`${item.title} ${item.subtitle ?? ""}`, "clock");
    drawOpusVectorIcon(
      ctx,
      tlIcon,
      iconCenterX,
      cardY + 20,
      20,
      item.highlight ? palette.accent : palette.secondaryAccent,
      palette.ink,
      palette.accentSoft
    );
    ctx.fillStyle = palette.accent;
    ctx.font = `700 12px ${FONT_MONO}`;
    ctx.textBaseline = "top";
    ctx.fillText(item.badge || `T${idx + 1}`, tx, cardY + 12);

    ctx.fillStyle = palette.ink;
    ctx.font = `700 ${Math.round(Math.min(18, cardW * 0.085))}px ${FONT_SANS}`;
    const tLines = wrapLines(ctx, item.title, cardW - 44, 2);
    let ty = cardY + 34;
    for (const tl of tLines) {
      ctx.fillText(tl, tx, ty);
      ty += 21;
    }

    if (item.subtitle) {
      ctx.fillStyle = palette.mutedInk;
      ctx.font = `400 13px ${FONT_SANS}`;
      const sLines = wrapLines(ctx, item.subtitle, cardW - 28, 2);
      for (const sl of sLines) {
        if (ty > cardY + cardH - 16) break;
        ctx.fillText(sl, tx, ty);
        ty += 17;
      }
    }
  });
  ctx.restore();
}

function drawCodeFormula(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  palette: OpusThemePalette,
  scene: OpusExplainerScene,
  tNorm: number,
  elapsedSec: number,
  isRtl: boolean
) {
  const isPortrait = h > w;
  const sideItems = scene.items.slice(0, 3);
  const hasSide = sideItems.length > 0 && !isPortrait;
  const codeW = hasSide ? w * 0.62 : w;
  const codeH = isPortrait && sideItems.length > 0 ? h * 0.56 : h * 0.88;
  const codeX = isRtl && hasSide ? x + w - codeW : x;

  const p = stagger(tNorm, 0.06, 0.22);
  ctx.save();
  ctx.globalAlpha = p;

  // Formula spotlight banner at top of code box if provided
  let codeBoxY = y;
  let innerCodeH = codeH;
  if (scene.formulaLine) {
    const fH = 54;
    ctx.fillStyle = palette.surfaceAlt;
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1.8;
    drawRoundedRect(ctx, codeX, y, codeW, fH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = palette.ink;
    ctx.font = `600 ${Math.round(Math.min(20, codeW * 0.032))}px ${FONT_MONO}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = "ltr";
    ctx.fillText(scene.formulaLine, codeX + codeW / 2, y + fH / 2, codeW - 28);
    codeBoxY += fH + 14;
    innerCodeH -= fH + 14;
  }

  // Dark editorial code terminal block
  ctx.fillStyle = palette.codeBg;
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1.2;
  drawRoundedRect(ctx, codeX, codeBoxY, codeW, innerCodeH, 16);
  ctx.fill();
  ctx.stroke();

  // Window dots bar
  const dotColors = ["#E08667", "#D9A84E", "#62B58F"];
  dotColors.forEach((c, di) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(codeX + 20 + di * 16, codeBoxY + 20, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Typewriter code lines
  const lines =
    scene.codeSnippet && scene.codeSnippet.length > 0
      ? scene.codeSnippet
      : [
          "// Structured Explanation Pipeline",
          "const insight = synthesize(context);",
          "return verifyAndFormat(insight);",
        ];
  const fontSize = Math.round(Math.min(18, Math.max(13, codeW * 0.024)));
  ctx.font = `500 ${fontSize}px ${FONT_MONO}`;
  ctx.textAlign = "left";
  ctx.direction = "ltr";
  ctx.textBaseline = "top";

  const totalChars = lines.reduce((acc, l) => acc + l.length, 0);
  const typedChars = Math.floor(totalChars * stagger(tNorm, 0.14, 0.65));
  let remaining = typedChars;
  let lineY = codeBoxY + 46;

  lines.forEach((rawLine, li) => {
    if (remaining <= 0 || lineY > codeBoxY + innerCodeH - 22) return;
    const vis = rawLine.slice(0, remaining);
    remaining -= rawLine.length;

    // Line number
    ctx.fillStyle = "#6C6A64";
    ctx.fillText(String(li + 1).padStart(2, " "), codeX + 18, lineY);

    // Syntax tinting
    const trimmed = vis.trimStart();
    if (trimmed.startsWith("#") || trimmed.startsWith("//")) {
      ctx.fillStyle = "#7EA88D";
    } else if (vis.includes("def ") || vis.includes("from ") || vis.includes("const ") || vis.includes("return ")) {
      ctx.fillStyle = "#E08667";
    } else {
      ctx.fillStyle = palette.codeInk;
    }
    ctx.fillText(vis, codeX + 52, lineY, codeW - 72);

    // Cursor at tip of active line
    if (remaining <= 0 && Math.floor(elapsedSec * 2.4) % 2 === 0) {
      const tipX = codeX + 52 + ctx.measureText(vis).width + 3;
      ctx.fillStyle = palette.accent;
      ctx.fillRect(tipX, lineY + 2, 8, fontSize);
    }

    lineY += fontSize * 1.62;
  });

  // Explanatory annotation cards on side or bottom
  if (sideItems.length > 0) {
    const sideX = hasSide ? (isRtl ? x : x + codeW + 18) : x;
    const sideW = hasSide ? w - codeW - 18 : w;
    const sideYStart = hasSide ? y : y + codeH + 16;
    const sideAvailH = hasSide ? h * 0.88 : h * 0.92 - codeH - 16;
    const cardGap = 12;
    const scH = Math.min(100, (sideAvailH - cardGap * (sideItems.length - 1)) / sideItems.length);

    sideItems.forEach((it, idx) => {
      const sp = stagger(tNorm, 0.22 + idx * 0.14, 0.22);
      if (sp <= 0.01) return;
      const sy = sideYStart + idx * (scH + cardGap);
      ctx.globalAlpha = sp;
      ctx.fillStyle = it.highlight ? palette.surfaceAlt : palette.surface;
      ctx.strokeStyle = it.highlight ? palette.accent : palette.border;
      ctx.lineWidth = it.highlight ? 2 : 1.2;
      drawRoundedRect(ctx, sideX, sy, sideW, scH, 14);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = isRtl ? "right" : "left";
      ctx.direction = isRtl ? "rtl" : "ltr";
      const tx = isRtl ? sideX + sideW - 16 : sideX + 16;
      const sideIconX = isRtl ? sideX + 24 : sideX + sideW - 24;
      const sideIcon =
        it.icon ?? inferSingleIconForText(`${it.title} ${it.subtitle ?? ""}`, "code_brackets");
      drawOpusVectorIcon(
        ctx,
        sideIcon,
        sideIconX,
        sy + 22,
        22,
        it.highlight ? palette.accent : palette.secondaryAccent,
        palette.ink,
        palette.accentSoft
      );

      ctx.fillStyle = palette.accent;
      ctx.font = `700 12px ${FONT_MONO}`;
      ctx.textBaseline = "top";
      ctx.fillText(it.badge || `0${idx + 1}`, tx, sy + 12);

      ctx.fillStyle = palette.ink;
      ctx.font = `700 ${Math.round(Math.min(18, scH * 0.24))}px ${FONT_SANS}`;
      ctx.fillText(it.title, tx, sy + 32, sideW - 54);

      if (it.subtitle) {
        ctx.fillStyle = palette.mutedInk;
        ctx.font = `400 ${Math.round(Math.min(14, scH * 0.18))}px ${FONT_SANS}`;
        ctx.fillText(it.subtitle, tx, sy + 58, sideW - 36);
      }
    });
  }
  ctx.restore();
}

function drawSummaryCallout(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  palette: OpusThemePalette,
  scene: OpusExplainerScene,
  tNorm: number,
  elapsedSec: number,
  isRtl: boolean
) {
  const items = scene.items.slice(0, 3);
  const gap = 14;
  const takeawayH = scene.takeaway ? Math.min(92, h * 0.24) : 0;
  const listH = h * 0.88 - takeawayH - (takeawayH > 0 ? 18 : 0);
  const count = Math.max(1, items.length);
  const cardH = Math.min(96, (listH - gap * (count - 1)) / count);

  items.forEach((it, idx) => {
    const p = stagger(tNorm, 0.08 + idx * 0.14, 0.22);
    if (p <= 0.01) return;
    const cy = y + idx * (cardH + gap) + (1 - p) * 14;
    ctx.save();
    ctx.globalAlpha = p;
    ctx.fillStyle = it.highlight ? palette.surfaceAlt : palette.surface;
    ctx.strokeStyle = it.highlight ? palette.accent : palette.border;
    ctx.lineWidth = it.highlight ? 2.2 : 1.2;
    drawRoundedRect(ctx, x, cy, w, cardH, 14);
    ctx.fill();
    ctx.stroke();

    const bx = isRtl ? x + w - 32 : x + 32;
    const by = cy + cardH / 2;
    ctx.fillStyle = it.highlight ? palette.accentSoft : palette.surfaceAlt;
    ctx.strokeStyle = it.highlight ? palette.accent : palette.secondaryAccent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(bx, by, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const sumIcon =
      it.icon ?? inferSingleIconForText(`${it.title} ${it.subtitle ?? ""}`, "lightbulb");
    drawOpusVectorIcon(
      ctx,
      sumIcon,
      bx,
      by,
      20,
      it.highlight ? palette.accent : palette.secondaryAccent,
      palette.ink,
      palette.accentSoft
    );

    ctx.textAlign = isRtl ? "right" : "left";
    ctx.direction = isRtl ? "rtl" : "ltr";
    const tx = isRtl ? x + w - 58 : x + 58;
    ctx.fillStyle = palette.ink;
    ctx.font = `700 ${Math.round(Math.min(20, cardH * 0.28))}px ${FONT_SANS}`;
    ctx.textBaseline = "bottom";
    ctx.fillText(it.title, tx, it.subtitle ? cy + cardH * 0.48 : cy + cardH * 0.56, w - 82);

    if (it.subtitle) {
      ctx.fillStyle = palette.mutedInk;
      ctx.font = `400 ${Math.round(Math.min(15, cardH * 0.21))}px ${FONT_SANS}`;
      ctx.textBaseline = "top";
      ctx.fillText(it.subtitle, tx, cy + cardH * 0.54, w - 82);
    }
    ctx.restore();
  });

  if (scene.takeaway && takeawayH > 0) {
    const tp = stagger(tNorm, 0.42, 0.25);
    if (tp > 0.01) {
      const ty = y + count * (cardH + gap) + 6;
      ctx.save();
      ctx.globalAlpha = tp;
      ctx.fillStyle = palette.accentSoft;
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, x, ty, w, takeawayH, 16);
      ctx.fill();
      ctx.stroke();

      const starX = isRtl ? x + w - 34 : x + 34;
      drawThemeBrandMark(
        ctx,
        palette.id,
        starX,
        ty + takeawayH / 2,
        14,
        elapsedSec * 0.5,
        palette.accent,
        tp
      );

      ctx.fillStyle = palette.ink;
      ctx.font = `700 ${Math.round(Math.min(21, takeawayH * 0.28))}px ${FONT_SANS}`;
      ctx.textAlign = isRtl ? "right" : "left";
      ctx.direction = isRtl ? "rtl" : "ltr";
      ctx.textBaseline = "middle";
      ctx.fillText(
        scene.takeaway,
        isRtl ? x + w - 62 : x + 62,
        ty + takeawayH / 2,
        w - 86
      );
      ctx.restore();
    }
  }
}

function drawRadialHub(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  palette: OpusThemePalette,
  scene: OpusExplainerScene,
  tNorm: number,
  elapsedSec: number,
  isRtl: boolean
) {
  const items = scene.items.slice(0, 4);
  const depthLayer = scene.visualLayers?.depthLayer ?? "layered_cards";
  const isPortrait = h > w;

  const hubX = x + w / 2;
  const hubY = y + h * (isPortrait ? 0.34 : 0.48);
  const hubR = Math.min(w, h) * (isPortrait ? 0.13 : 0.16);

  const storyCombinedText = `${scene.headline} ${scene.subheadline} ${scene.narration}`;
  const resolvedObjects: OpusStoryObject[] =
    scene.storyObjects && scene.storyObjects.length > 0
      ? scene.storyObjects
      : [...detectDomainItemsAndPeople(storyCombinedText, isRtl, 1), ...detectOpusObjectsFromText(storyCombinedText, isRtl, 1)];
  const focalObj = resolvedObjects[0];

  const spokeOffsets: Array<[number, number]> = isPortrait
    ? [
        [-w * 0.27, -h * 0.21],
        [w * 0.27, -h * 0.21],
        [-w * 0.27, h * 0.31],
        [w * 0.27, h * 0.31],
      ]
    : [
        [-w * 0.31, -h * 0.24],
        [w * 0.31, -h * 0.24],
        [-w * 0.31, h * 0.24],
        [w * 0.31, h * 0.24],
      ];

  const nodeW = Math.min(isPortrait ? w * 0.44 : w * 0.31, 320);
  const nodeH = Math.min(isPortrait ? h * 0.19 : h * 0.34, 112);

  // Orbit halo around hub
  const hubProg = stagger(tNorm, 0.04, 0.22);
  ctx.save();
  ctx.globalAlpha = hubProg;
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1.4;
  ctx.setLineDash([5, 6]);
  ctx.beginPath();
  ctx.arc(hubX, hubY, hubR * (1.34 + Math.sin(elapsedSec * 1.4) * 0.04), 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Spokes + animated pulses first (underneath hub & cards)
  items.forEach((it, idx) => {
    const off = spokeOffsets[idx % spokeOffsets.length];
    const targetCx = hubX + off[0];
    const targetCy = hubY + off[1];
    const p = stagger(tNorm, 0.1 + idx * 0.12, 0.24);
    if (p <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = p * 0.88;
    ctx.strokeStyle = it.highlight ? palette.accent : palette.secondaryAccent;
    ctx.lineWidth = it.highlight ? 2.2 : 1.5;
    const ctrlX = (hubX + targetCx) * 0.5;
    const ctrlY = hubY;
    ctx.beginPath();
    ctx.moveTo(hubX, hubY);
    ctx.quadraticCurveTo(ctrlX, ctrlY, hubX + (targetCx - hubX) * p, hubY + (targetCy - hubY) * p);
    ctx.stroke();

    if (p > 0.7) {
      const pulseT = (elapsedSec * 0.55 + idx * 0.25) % 1;
      const omt = 1 - pulseT;
      const px = omt * omt * hubX + 2 * omt * pulseT * ctrlX + pulseT * pulseT * targetCx;
      const py = omt * omt * hubY + 2 * omt * pulseT * ctrlY + pulseT * pulseT * targetCy;
      ctx.fillStyle = it.highlight ? palette.accent : palette.secondaryAccent;
      ctx.beginPath();
      ctx.arc(px, py, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });

  // Central Hub Medallion
  ctx.save();
  ctx.globalAlpha = hubProg;
  ctx.fillStyle = palette.surfaceAlt;
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(hubX, hubY, hubR * easeOutBack(hubProg), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (focalObj) {
    drawStoryObjectVisual(ctx, focalObj, hubX, hubY, hubR * 1.15, palette);
  } else {
    drawOpusVectorIcon(ctx, "claude_spark", hubX, hubY, hubR * 1.1, palette.accent, palette.secondaryAccent, palette.accentSoft);
  }
  ctx.restore();

  // Peripheral Cards
  items.forEach((item, idx) => {
    const off = spokeOffsets[idx % spokeOffsets.length];
    const p = stagger(tNorm, 0.14 + idx * 0.13, 0.22);
    if (p <= 0.01) return;
    const cx = Math.max(x, Math.min(x + w - nodeW, hubX + off[0] - nodeW / 2));
    const cy = Math.max(y, Math.min(y + h - nodeH, hubY + off[1] - nodeH / 2 + (1 - p) * 10));

    ctx.save();
    ctx.globalAlpha = p;
    drawLayeredCardSurface(ctx, cx, cy, nodeW, nodeH, 14, palette, depthLayer, Boolean(item.highlight));

    const ix = isRtl ? cx + nodeW - 24 : cx + 24;
    const iy = cy + nodeH / 2;
    ctx.fillStyle = item.highlight ? palette.accentSoft : palette.surfaceAlt;
    ctx.strokeStyle = item.highlight ? palette.accent : palette.secondaryAccent;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(ix, iy, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawItemIconOrCustom(
      ctx,
      item,
      ix,
      iy,
      19,
      item.highlight ? palette.accent : palette.secondaryAccent,
      palette.ink,
      palette.accentSoft,
      "network_nodes"
    );

    const tx = isRtl ? cx + nodeW - 48 : cx + 48;
    ctx.textAlign = isRtl ? "right" : "left";
    ctx.direction = isRtl ? "rtl" : "ltr";
    ctx.fillStyle = palette.ink;
    ctx.font = `700 ${Math.round(Math.min(18, nodeH * 0.23))}px ${FONT_SANS}`;
    ctx.textBaseline = "bottom";
    ctx.fillText(item.title, tx, item.subtitle ? cy + nodeH * 0.48 : cy + nodeH * 0.56, nodeW - 60);

    if (item.subtitle) {
      ctx.fillStyle = palette.mutedInk;
      ctx.font = `400 ${Math.round(Math.min(13.5, nodeH * 0.17))}px ${FONT_SANS}`;
      ctx.textBaseline = "top";
      ctx.fillText(item.subtitle, tx, cy + nodeH * 0.54, nodeW - 60);
    }
    ctx.restore();
  });
  ctx.restore();
}

function drawMatrixGrid(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  palette: OpusThemePalette,
  scene: OpusExplainerScene,
  tNorm: number,
  isRtl: boolean
) {
  const items = scene.items.slice(0, 4);
  if (items.length === 0) return;
  const depthLayer = scene.visualLayers?.depthLayer ?? "layered_cards";
  const isPortrait = h > w;

  const cols = isPortrait ? 1 : 2;
  const rows = isPortrait ? items.length : 2;
  const gapX = 20;
  const gapY = 18;
  const cellW = (w - gapX * (cols - 1)) / cols;
  const availH = h * 0.92;
  const cellH = Math.min(isPortrait ? 112 : 165, (availH - gapY * (rows - 1)) / rows);

  // Architectural crosshair axes behind 2x2 grid in landscape
  if (!isPortrait && items.length >= 3) {
    const crossProg = stagger(tNorm, 0.05, 0.25);
    const midX = x + w / 2;
    const midY = y + cellH + gapY / 2;
    ctx.save();
    ctx.globalAlpha = crossProg * 0.55;
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(x + 12, midY);
    ctx.lineTo(x + w - 12, midY);
    ctx.moveTo(midX, y + 6);
    ctx.lineTo(midX, y + rows * cellH + gapY - 6);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = palette.accent;
    ctx.beginPath();
    ctx.arc(midX, midY, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  items.forEach((item, idx) => {
    const row = isPortrait ? idx : Math.floor(idx / 2);
    const rawCol = isPortrait ? 0 : idx % 2;
    const col = !isPortrait && isRtl ? 1 - rawCol : rawCol;
    const cx = x + col * (cellW + gapX);
    const cy = y + row * (cellH + gapY);

    const p = stagger(tNorm, 0.1 + idx * 0.12, 0.22);
    if (p <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = p;
    drawLayeredCardSurface(ctx, cx, cy + (1 - p) * 12, cellW, cellH, 16, palette, depthLayer, Boolean(item.highlight));

    const offY = (1 - p) * 12;
    const ix = isRtl ? cx + cellW - 30 : cx + 30;
    const iy = cy + offY + 30;
    ctx.fillStyle = item.highlight ? palette.accentSoft : palette.surfaceAlt;
    ctx.strokeStyle = item.highlight ? palette.accent : palette.secondaryAccent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(ix, iy, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawItemIconOrCustom(
      ctx,
      item,
      ix,
      iy,
      21,
      item.highlight ? palette.accent : palette.secondaryAccent,
      palette.ink,
      palette.accentSoft,
      "layers"
    );

    ctx.fillStyle = palette.accent;
    ctx.font = `700 12px ${FONT_MONO}`;
    ctx.textAlign = isRtl ? "left" : "right";
    ctx.textBaseline = "middle";
    ctx.fillText(item.badge || `Q${idx + 1}`, isRtl ? cx + 18 : cx + cellW - 18, iy);

    const tx = isRtl ? cx + cellW - 20 : cx + 20;
    ctx.textAlign = isRtl ? "right" : "left";
    ctx.direction = isRtl ? "rtl" : "ltr";
    ctx.fillStyle = palette.ink;
    ctx.font = `700 ${Math.round(Math.min(20, cellH * 0.22))}px ${FONT_SANS}`;
    ctx.textBaseline = "top";
    ctx.fillText(item.title, tx, cy + offY + 58, cellW - 40);

    if (item.subtitle) {
      ctx.fillStyle = palette.mutedInk;
      ctx.font = `400 ${Math.round(Math.min(15, cellH * 0.16))}px ${FONT_SANS}`;
      const subLines = wrapLines(ctx, item.subtitle, cellW - 40, 2);
      subLines.forEach((sl, si) => {
        ctx.fillText(sl, tx, cy + offY + 86 + si * 20, cellW - 40);
      });
    }
    ctx.restore();
  });
}

function drawQuoteSpotlight(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  palette: OpusThemePalette,
  scene: OpusExplainerScene,
  tNorm: number,
  isRtl: boolean
) {
  const depthLayer = scene.visualLayers?.depthLayer ?? "layered_cards";
  const quoteText = scene.takeaway?.trim() || scene.subheadline?.trim() || scene.headline;
  const items = scene.items.slice(0, 3);
  const heroH = items.length > 0 ? h * 0.62 : h * 0.88;

  const p = stagger(tNorm, 0.06, 0.24);
  ctx.save();
  ctx.globalAlpha = p;
  drawLayeredCardSurface(ctx, x, y, w, heroH, 20, palette, depthLayer, true);

  // Oversized quotation accent glyph
  ctx.fillStyle = palette.accent;
  ctx.globalAlpha = p * 0.28;
  ctx.font = `700 ${Math.round(Math.min(82, heroH * 0.36))}px ${FONT_DISPLAY}`;
  ctx.textAlign = isRtl ? "right" : "left";
  ctx.textBaseline = "top";
  ctx.fillText("“", isRtl ? x + w - 28 : x + 28, y + 6);

  // Central focal emblem or portrait in upper spotlight
  ctx.globalAlpha = p;
  const focalObj = (scene.storyObjects || [])[0];
  const badgeY = y + heroH * 0.24;
  if (focalObj) {
    drawStoryObjectVisual(ctx, focalObj, x + w / 2, badgeY, Math.min(54, heroH * 0.28), palette);
  } else {
    drawOpusVectorIcon(ctx, "claude_spark", x + w / 2, badgeY, 44, palette.accent, palette.secondaryAccent, palette.accentSoft);
  }

  // Quote spotlight text centered
  const qFontSize = Math.round(Math.min(28, Math.max(18, heroH * 0.13)));
  ctx.fillStyle = palette.ink;
  ctx.font = `700 ${qFontSize}px ${FONT_DISPLAY}`;
  ctx.textAlign = "center";
  ctx.direction = isRtl ? "rtl" : "ltr";
  ctx.textBaseline = "top";
  const qLines = wrapLines(ctx, quoteText, w - 76, 3);
  let qy = y + heroH * 0.44;
  for (const ql of qLines) {
    ctx.fillText(ql, x + w / 2, qy);
    qy += qFontSize * 1.38;
  }
  ctx.restore();

  // Bottom supporting mini-cards
  if (items.length > 0) {
    const stripY = y + heroH + 14;
    const stripH = Math.min(86, h * 0.92 - heroH - 14);
    const gap = 14;
    const cw = (w - gap * (items.length - 1)) / items.length;
    items.forEach((it, idx) => {
      const slotIdx = isRtl ? items.length - 1 - idx : idx;
      const cx = x + slotIdx * (cw + gap);
      const ip = stagger(tNorm, 0.24 + idx * 0.12, 0.2);
      if (ip <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = ip;
      drawLayeredCardSurface(ctx, cx, stripY, cw, stripH, 12, palette, depthLayer, Boolean(it.highlight));
      const ix = isRtl ? cx + cw - 22 : cx + 22;
      drawItemIconOrCustom(
        ctx,
        it,
        ix,
        stripY + stripH / 2,
        22,
        it.highlight ? palette.accent : palette.secondaryAccent,
        palette.ink,
        palette.accentSoft,
        "lightbulb"
      );
      ctx.fillStyle = palette.ink;
      ctx.textAlign = isRtl ? "right" : "left";
      ctx.direction = isRtl ? "rtl" : "ltr";
      ctx.font = `700 ${Math.round(Math.min(16, stripH * 0.28))}px ${FONT_SANS}`;
      ctx.textBaseline = "middle";
      ctx.fillText(it.title, isRtl ? cx + cw - 42 : cx + 42, stripY + stripH / 2, cw - 54);
      ctx.restore();
    });
  }
}

function drawKineticCaptions(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  palette: OpusThemePalette,
  scene: OpusExplainerScene,
  tNorm: number,
  isRtl: boolean,
  isSpeaking: boolean,
  voiceTimeSec?: number
) {
  const text = scene.narration.trim();
  if (!text) return;

  const words = text.split(/\s+/).filter(Boolean);
  const { activeWordIdx } = computeLipSyncAndWordIndex({
    words,
    wordTimings: scene.wordTimings,
    voiceTimeSec,
    tNorm,
    speakingNow: isSpeaking,
  });

  const barH = Math.round(Math.min(76, h * 0.115));
  const marginX = Math.round(w * 0.065);
  const barW = w - marginX * 2;
  const barY = h - barH - Math.round(h * 0.045);

  ctx.save();
  ctx.fillStyle = palette.isDark ? "rgba(31, 30, 28, 0.92)" : "rgba(255, 255, 255, 0.9)";
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1.2;
  drawRoundedRect(ctx, marginX, barY, barW, barH, 12);
  ctx.fill();
  ctx.stroke();

  const fontSize = Math.round(Math.min(21, Math.max(14, barH * 0.28)));
  ctx.font = `600 ${fontSize}px ${FONT_SANS}`;
  ctx.textBaseline = "middle";

  // Split words into centered display lines inside caption bar
  const maxTextW = barW - 36;
  const lines: Array<Array<{ word: string; idx: number; width: number }>> = [[]];
  let curLineW = 0;
  const spaceW = ctx.measureText(" ").width * 1.15;

  words.forEach((word, idx) => {
    const ww = ctx.measureText(word).width;
    const current = lines[lines.length - 1];
    if (current.length > 0 && curLineW + spaceW + ww > maxTextW) {
      if (lines.length < 2) {
        lines.push([{ word, idx, width: ww }]);
        curLineW = ww;
      }
    } else {
      current.push({ word, idx, width: ww });
      curLineW += (current.length > 1 ? spaceW : 0) + ww;
    }
  });

  const lineGap = fontSize * 1.32;
  const blockStartY =
    lines.length === 1 ? barY + barH / 2 : barY + barH / 2 - lineGap * 0.45;

  lines.forEach((line, li) => {
    const totalLineW =
      line.reduce((acc, item) => acc + item.width, 0) +
      Math.max(0, line.length - 1) * spaceW;
    const ly = blockStartY + li * lineGap;
    ctx.direction = isRtl ? "rtl" : "ltr";

    if (isRtl) {
      let cursorX = w / 2 + totalLineW / 2;
      ctx.textAlign = "right";
      for (const tok of line) {
        const isActive = tok.idx === activeWordIdx;
        const isPast = activeWordIdx >= 0 && tok.idx < activeWordIdx;
        ctx.fillStyle = isActive
          ? palette.accent
          : isPast
          ? palette.ink
          : palette.mutedInk;
        ctx.font = `${isActive ? 700 : 500} ${fontSize}px ${FONT_SANS}`;
        ctx.fillText(tok.word, cursorX, ly);
        cursorX -= tok.width + spaceW;
      }
    } else {
      let cursorX = w / 2 - totalLineW / 2;
      ctx.textAlign = "left";
      for (const tok of line) {
        const isActive = tok.idx === activeWordIdx;
        const isPast = activeWordIdx >= 0 && tok.idx < activeWordIdx;
        ctx.fillStyle = isActive
          ? palette.accent
          : isPast
          ? palette.ink
          : palette.mutedInk;
        ctx.font = `${isActive ? 700 : 500} ${fontSize}px ${FONT_SANS}`;
        ctx.fillText(tok.word, cursorX, ly);
        cursorX += tok.width + spaceW;
      }
    }
  });

  ctx.restore();
}

/**
 * Renders story-driven visual objects sequentially as the narrative reaches each
 * object's appearAtNorm timestamp, giving viewers tangible animated story props.
 */
function drawStoryObjectsStrip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  palette: OpusThemePalette,
  scene: OpusExplainerScene,
  tNorm: number,
  elapsedSec: number,
  isRtl: boolean
) {
  const combinedText = `${scene.headline} ${scene.subheadline} ${scene.narration}`;
  const objects: OpusStoryObject[] =
    scene.storyObjects && scene.storyObjects.length > 0
      ? scene.storyObjects
      : [
          ...detectDomainItemsAndPeople(combinedText, isRtl, 2),
          ...detectOpusObjectsFromText(combinedText, isRtl, 2),
        ].slice(0, 4);
  if (objects.length === 0) return;

  const shown = objects.slice(0, 4);
  const gap = 12;
  const itemW = Math.min(265, (w - gap * (shown.length - 1)) / shown.length);
  const totalW = shown.length * itemW + (shown.length - 1) * gap;
  const startX = x + (w - totalW) / 2;

  shown.forEach((obj, idx) => {
    const p = stagger(tNorm, obj.appearAtNorm, 0.22);
    if (p <= 0.02) return;
    const slotIdx = isRtl ? shown.length - 1 - idx : idx;
    const ox = startX + slotIdx * (itemW + gap);
    const bob = Math.sin(elapsedSec * 2.2 + idx * 1.4) * 1.8;
    const oy = y + (1 - easeOutBack(p)) * 14 + bob;
    const isFresh = tNorm >= obj.appearAtNorm && tNorm <= obj.appearAtNorm + 0.18;

    ctx.save();
    ctx.globalAlpha = clamp01(p);
    ctx.fillStyle = isFresh ? palette.surfaceAlt : palette.surface;
    ctx.strokeStyle = isFresh
      ? palette.accent
      : obj.role === "focal"
      ? palette.secondaryAccent
      : palette.border;
    ctx.lineWidth = isFresh ? 2 : 1.15;
    drawRoundedRect(ctx, ox, oy, itemW, h, 11);
    ctx.fill();
    ctx.stroke();

    const ix = isRtl ? ox + itemW - 24 : ox + 24;
    const iy = oy + h / 2;
    drawStoryObjectVisual(ctx, obj, ix, iy, Math.min(28, h * 0.72), palette);

    ctx.fillStyle = palette.ink;
    ctx.font = `600 ${Math.round(Math.min(14, h * 0.34))}px ${FONT_SANS}`;
    ctx.textBaseline = "middle";
    ctx.textAlign = isRtl ? "right" : "left";
    ctx.direction = isRtl ? "rtl" : "ltr";
    ctx.fillText(
      obj.label,
      isRtl ? ox + itemW - 46 : ox + 46,
      iy,
      itemW - 58
    );
    ctx.restore();
  });
}

function drawPersonCornerSpotlight(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  palette: OpusThemePalette,
  scene: OpusExplainerScene,
  tNorm: number,
  isRtl: boolean
) {
  if (scene.layout === "concept_hero") return;
  const people = (scene.storyObjects || []).filter(
    (o) => o.visualKind === "person" || Boolean(o.portraitUrl)
  );
  if (people.length === 0) return;

  const person = people[0];
  const p = stagger(tNorm, person.appearAtNorm, 0.22);
  if (p <= 0.02) return;

  const marginX = Math.round(w * 0.065);
  const topY = Math.round(h * 0.13);
  const cardW = Math.min(248, w * 0.26);
  const cardH = 56;
  const cx = isRtl ? marginX : w - marginX - cardW;
  const cy = topY + (1 - easeOutBack(p)) * -10;

  ctx.save();
  ctx.globalAlpha = clamp01(p);
  ctx.fillStyle = palette.surfaceAlt;
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 1.6;
  drawRoundedRect(ctx, cx, cy, cardW, cardH, 28);
  ctx.fill();
  ctx.stroke();

  const avR = 22;
  const avX = isRtl ? cx + cardW - avR - 6 : cx + avR + 6;
  const avY = cy + cardH / 2;
  drawPortraitMedallion(ctx, person, avX, avY, avR, palette);

  ctx.fillStyle = palette.ink;
  ctx.font = `700 13.5px ${FONT_SANS}`;
  ctx.textBaseline = "bottom";
  ctx.textAlign = isRtl ? "right" : "left";
  ctx.direction = isRtl ? "rtl" : "ltr";
  const tx = isRtl ? avX - avR - 10 : avX + avR + 10;
  ctx.fillText(person.label, tx, cy + cardH * 0.54, cardW - 64);

  if (person.subtitle) {
    ctx.fillStyle = palette.mutedInk;
    ctx.font = `400 11px ${FONT_SANS}`;
    ctx.textBaseline = "top";
    ctx.fillText(person.subtitle, tx, cy + cardH * 0.58, cardW - 64);
  }
  ctx.restore();
}

export function renderOpusExplainerFrame(input: OpusRenderFrameInput) {
  const { canvas, scene, themeId, tNorm, elapsedSec, isRtl, isSpeaking, voiceTimeSec } = input;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const basePalette = OPUS_THEMES[themeId] ?? OPUS_THEMES.warm_alabaster;
  const palette = resolveEffectiveScenePalette(basePalette, scene.visualLayers);

  // Smooth fade-in on scene start
  const enterProg = easeOutCubic(Math.min(1, tNorm / 0.14));

  drawBackgroundField(ctx, w, h, palette, elapsedSec, scene.visualLayers);
  const bodyTopY = drawEditorialHeader(ctx, w, h, palette, input, enterProg);

  const isPortrait = h > w;
  const marginX = Math.round(w * (isPortrait ? 0.07 : 0.065));
  const captionBarH = Math.round(Math.min(76, h * 0.115));
  const storyStripH = Math.round(Math.min(48, h * 0.066));
  const storyStripY = h - captionBarH - Math.round(h * 0.045) - storyStripH - 10;
  const bodyW = w - marginX * 2;
  const bodyH = Math.max(150, storyStripY - bodyTopY - 12);

  switch (scene.layout) {
    case "concept_hero":
      drawConceptHero(ctx, marginX, bodyTopY, bodyW, bodyH, palette, scene, tNorm, elapsedSec, isRtl);
      break;
    case "radial_hub":
      drawRadialHub(ctx, marginX, bodyTopY, bodyW, bodyH, palette, scene, tNorm, elapsedSec, isRtl);
      break;
    case "matrix_grid":
      drawMatrixGrid(ctx, marginX, bodyTopY, bodyW, bodyH, palette, scene, tNorm, isRtl);
      break;
    case "quote_spotlight":
      drawQuoteSpotlight(ctx, marginX, bodyTopY, bodyW, bodyH, palette, scene, tNorm, isRtl);
      break;
    case "step_flow":
      drawStepFlow(ctx, marginX, bodyTopY, bodyW, bodyH, palette, scene, tNorm, elapsedSec, isRtl);
      break;
    case "comparison_chart":
      drawComparisonChart(ctx, marginX, bodyTopY, bodyW, bodyH, palette, scene, tNorm, isRtl);
      break;
    case "pros_cons_split":
      drawProsConsSplit(ctx, marginX, bodyTopY, bodyW, bodyH, palette, scene, tNorm, isRtl);
      break;
    case "timeline":
      drawTimeline(ctx, marginX, bodyTopY, bodyW, bodyH, palette, scene, tNorm, isRtl);
      break;
    case "code_formula":
      drawCodeFormula(ctx, marginX, bodyTopY, bodyW, bodyH, palette, scene, tNorm, elapsedSec, isRtl);
      break;
    case "summary_callout":
    default:
      drawSummaryCallout(ctx, marginX, bodyTopY, bodyW, bodyH, palette, scene, tNorm, elapsedSec, isRtl);
      break;
  }

  drawPersonCornerSpotlight(ctx, w, h, palette, scene, tNorm, isRtl);

  drawStoryObjectsStrip(
    ctx,
    marginX,
    storyStripY,
    bodyW,
    storyStripH,
    palette,
    scene,
    tNorm,
    elapsedSec,
    isRtl
  );
  drawKineticCaptions(ctx, w, h, palette, scene, tNorm, isRtl, isSpeaking, voiceTimeSec);
}
