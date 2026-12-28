import {
  BgmMood,
  CartoonCharacterBlocking,
  CartoonCharacterSpec,
  CartoonDialogueLine,
  CartoonEnvTheme,
  CartoonSceneProduction,
  CartoonStoryProject,
  SfxKey,
} from "./cartoonStoryData";
import type { WordTiming } from "./stickmanEngine";

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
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

export interface TimelineSceneTiming {
  scene: CartoonSceneProduction;
  index: number;
  startSec: number;
  endSec: number;
}

export function computeCartoonSchedule(story: CartoonStoryProject): {
  entries: TimelineSceneTiming[];
  totalSec: number;
} {
  let cursor = 0;
  const entries = story.scenes.map((scene, index) => {
    const startSec = cursor;
    const endSec = cursor + Math.max(2, scene.durationSec);
    cursor = endSec;
    return { scene, index, startSec, endSec };
  });
  return { entries, totalSec: Math.max(1, cursor) };
}

export function getActiveDialogueAtTime(
  scene: CartoonSceneProduction,
  sceneProgress: number
): CartoonDialogueLine | null {
  return (
    scene.dialogueLines.find(
      (d) => sceneProgress >= d.startFrac && sceneProgress <= d.endFrac
    ) ?? null
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// LOCKED CARTOON CHARACTER RIG RENDERER (Walking, Running, Lip-Sync, Blink)
// ═══════════════════════════════════════════════════════════════════════════

export function drawLockedCartoonCharacter(
  ctx: CanvasRenderingContext2D,
  spec: CartoonCharacterSpec,
  blocking: CartoonCharacterBlocking,
  opts: {
    x: number;
    y: number;
    scalePx: number; // height reference (~210px at 1080p)
    globalTime: number;
    sceneProgress: number;
    isSpeaking: boolean;
    mouthOpen: number; // 0..1
  }
) {
  const { x, y, scalePx, globalTime, isSpeaking, mouthOpen } = opts;
  const dir = blocking.facing === "left" ? -1 : 1;
  const rig = spec.rig;

  ctx.save();
  ctx.translate(x, y);

  // Soft ground shadow oval
  ctx.fillStyle = "rgba(2, 6, 23, 0.36)";
  ctx.beginPath();
  ctx.ellipse(0, 4, scalePx * 0.23, scalePx * 0.055, 0, 0, Math.PI * 2);
  ctx.fill();

  // Companion Bot (Pip) specialized expressive floating rig
  if (spec.kind === "companion_bot") {
    const hoverY = -scalePx * 0.42 + Math.sin(globalTime * 4.2) * scalePx * 0.06;
    const tilt = Math.sin(globalTime * 3.1) * 0.08 * dir;
    ctx.translate(0, hoverY);
    ctx.rotate(tilt);
    ctx.scale(dir, 1);

    const r = scalePx * 0.22;

    // Brass spinning wind-up key on back
    ctx.save();
    ctx.translate(-r * 1.12, 0);
    ctx.fillStyle = rig.accentColor;
    ctx.fillRect(-r * 0.22, -r * 0.08, r * 0.32, r * 0.16);
    const spin = Math.cos(globalTime * (blocking.action === "excited" ? 12 : 5));
    ctx.strokeStyle = "#B45309";
    ctx.lineWidth = 3;
    ctx.fillStyle = "#FDE047";
    ctx.beginPath();
    ctx.ellipse(-r * 0.3, -r * 0.26 * spin, r * 0.16, Math.max(2, Math.abs(r * 0.22 * spin)), 0, 0, Math.PI * 2);
    ctx.ellipse(-r * 0.3, r * 0.26 * spin, r * 0.16, Math.max(2, Math.abs(r * 0.22 * spin)), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Articulated side flapping wing
    const flap = Math.sin(globalTime * (blocking.action === "excited" ? 16 : 9)) * 0.45;
    ctx.save();
    ctx.translate(-r * 0.2, 0);
    ctx.rotate(flap);
    ctx.fillStyle = rig.pantsColor;
    ctx.strokeStyle = "#042F2E";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-r * 0.3, r * 0.18, r * 0.38, r * 0.18, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Main spherical enamel shell with 3D rim shading
    const shellGrad = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
    shellGrad.addColorStop(0, "#5EEAD4");
    shellGrad.addColorStop(0.55, rig.primaryColor);
    shellGrad.addColorStop(1, rig.pantsColor);
    ctx.fillStyle = shellGrad;
    ctx.strokeStyle = "#042F2E";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ivory belly chest dial
    ctx.fillStyle = rig.secondaryColor;
    ctx.beginPath();
    ctx.arc(r * 0.12, r * 0.25, r * 0.56, 0, Math.PI * 2);
    ctx.fill();

    // Miniature top radar antenna
    ctx.strokeStyle = "#D97706";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(0, -r * 1.42);
    ctx.stroke();
    ctx.fillStyle = blocking.expression === "surprised" ? "#FB7185" : "#FDE047";
    ctx.beginPath();
    ctx.arc(0, -r * 1.48, r * 0.14, 0, Math.PI * 2);
    ctx.fill();

    // Expressive glowing golden visor eyes (with blinking!)
    const blinkCycle = (globalTime * 1.1) % 3.6;
    const isBlink = blinkCycle > 3.46;
    [-r * 0.18, r * 0.38].forEach((ex) => {
      ctx.fillStyle = "#0F172A";
      ctx.beginPath();
      ctx.arc(ex, -r * 0.22, r * 0.24, 0, Math.PI * 2);
      ctx.fill();
      if (!isBlink) {
        ctx.fillStyle = blocking.expression === "surprised" ? "#38BDF8" : rig.eyeColor;
        ctx.beginPath();
        if (blocking.expression === "happy" || blocking.expression === "laughing") {
          ctx.arc(ex, -r * 0.16, r * 0.16, Math.PI, Math.PI * 2);
        } else {
          ctx.arc(ex, -r * 0.22, r * 0.15, 0, Math.PI * 2);
        }
        ctx.fill();
      } else {
        ctx.strokeStyle = rig.eyeColor;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(ex - r * 0.15, -r * 0.22);
        ctx.lineTo(ex + r * 0.15, -r * 0.22);
        ctx.stroke();
      }
    });

    // Little animated brass beak for lip-sync
    const beakGap = isSpeaking ? mouthOpen * r * 0.14 : 0;
    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.moveTo(r * 0.1, -r * 0.02);
    ctx.lineTo(r * 0.26, r * 0.05 - beakGap);
    ctx.lineTo(r * 0.1, r * 0.09 + beakGap);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
    return;
  }

  // ─── HUMAN CHARACTER FULL ARTICULATED RIG (Leo & Maya) ───
  const H = scalePx * rig.heightScale;
  const isWalking = blocking.action === "walk";
  const isRunning = blocking.action === "run";
  const isKneeling = blocking.action === "kneel";
  const strideFreq = isRunning ? 13 : isWalking ? 7.5 : 2.2;
  const strideAmp = isRunning ? 0.65 : isWalking ? 0.42 : 0;
  const phase = globalTime * strideFreq;

  const bounce =
    isRunning
      ? Math.abs(Math.sin(phase)) * H * 0.045
      : isWalking
      ? Math.abs(Math.sin(phase)) * H * 0.022
      : isKneeling
      ? -H * 0.12
      : Math.sin(globalTime * 2.4) * H * 0.008;

  const lean = isRunning ? 0.16 * dir : blocking.action === "gesture" ? 0.05 * dir : 0;

  ctx.translate(0, -bounce);
  ctx.rotate(lean);
  ctx.scale(dir, 1);

  const hipY = -H * 0.34;
  const shoulderY = -H * 0.60;
  const headY = -H * 0.77;
  const headR = H * 0.155;

  // Back leg & Front leg articulated walk/run cycle
  const legAngles = [
    Math.sin(phase) * strideAmp,
    Math.sin(phase + Math.PI) * strideAmp,
  ];
  legAngles.forEach((ang, li) => {
    ctx.save();
    ctx.translate(li === 0 ? -H * 0.045 : H * 0.045, hipY);
    ctx.rotate(isKneeling && li === 1 ? -0.9 : ang);
    // Pants thigh + shin
    ctx.fillStyle = rig.pantsColor;
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2;
    drawRoundRect(ctx, -H * 0.045, 0, H * 0.09, H * 0.27, 6);
    ctx.fill();
    ctx.stroke();

    // Sneakers / Boots
    ctx.fillStyle = rig.shoeColor;
    drawRoundRect(ctx, -H * 0.045, H * 0.25, H * 0.13, H * 0.075, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // Optional Backpack behind torso (Leo)
  if (rig.hasBackpack) {
    ctx.fillStyle = "#78350F";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2;
    drawRoundRect(ctx, -H * 0.15, shoulderY + H * 0.03, H * 0.10, H * 0.21, 6);
    ctx.fill();
    ctx.stroke();
  }

  // Torso (Hoodie or Utility Vest over Shirt)
  ctx.save();
  const torsoW = H * 0.24;
  const torsoH = H * 0.29;
  const torsoGrad = ctx.createLinearGradient(-torsoW / 2, shoulderY, torsoW / 2, hipY);
  torsoGrad.addColorStop(0, rig.primaryColor);
  torsoGrad.addColorStop(1, rig.secondaryColor);
  ctx.fillStyle = rig.primaryColor;
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 2.2;
  drawRoundRect(ctx, -torsoW / 2, shoulderY, torsoW, torsoH, 10);
  ctx.fill();
  ctx.stroke();

  // Inner shirt stripe / vest placket
  ctx.fillStyle = rig.secondaryColor;
  ctx.fillRect(-torsoW * 0.16, shoulderY + 3, torsoW * 0.32, torsoH - 8);
  ctx.restore();

  // Neck & Crimson Scarf (Maya)
  ctx.fillStyle = rig.skinTone;
  ctx.fillRect(-H * 0.035, shoulderY - H * 0.04, H * 0.07, H * 0.06);
  if (rig.hasScarf) {
    ctx.fillStyle = rig.accentColor;
    ctx.strokeStyle = "#7F1D1D";
    ctx.lineWidth = 1.6;
    drawRoundRect(ctx, -H * 0.10, shoulderY - H * 0.03, H * 0.20, H * 0.065, 5);
    ctx.fill();
    ctx.stroke();
    // Fluttering scarf tail
    const flutter = Math.sin(globalTime * 6) * 0.18;
    ctx.save();
    ctx.translate(-H * 0.08, shoulderY);
    ctx.rotate(flutter);
    drawRoundRect(ctx, -H * 0.09, 0, H * 0.08, H * 0.12, 4);
    ctx.fill();
    ctx.restore();
  }

  // Front Articulated Arm (Gesturing / Pointing / Celebrating / Swinging)
  let armRot = -Math.sin(phase) * strideAmp * 0.9;
  if (blocking.action === "point") armRot = -1.35;
  else if (blocking.action === "celebrate") armRot = -2.45 + Math.sin(globalTime * 9) * 0.22;
  else if (blocking.action === "gesture" || isSpeaking) armRot = -0.65 + Math.sin(globalTime * 5.2) * 0.28;

  ctx.save();
  ctx.translate(H * 0.05, shoulderY + H * 0.04);
  ctx.rotate(armRot);
  ctx.fillStyle = rig.secondaryColor;
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 2;
  drawRoundRect(ctx, -H * 0.032, 0, H * 0.064, H * 0.22, 6);
  ctx.fill();
  ctx.stroke();
  // Hand
  ctx.fillStyle = rig.skinTone;
  ctx.beginPath();
  ctx.arc(0, H * 0.23, H * 0.036, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // ─── HEAD, HAIR, BLINKING EYES, GLASSES/GOGGLES, & LIP-SYNC MOUTH ───
  ctx.save();
  ctx.translate(0, headY);
  const headNod = isSpeaking ? Math.sin(globalTime * 7.5) * 0.04 : Math.sin(globalTime * 2) * 0.02;
  ctx.rotate(headNod);

  // Back hair bun (Maya)
  if (rig.hairStyle === "braided_bun") {
    ctx.fillStyle = rig.hairColor;
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-headR * 0.92, -headR * 0.2, headR * 0.44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Head base with warm cel highlight
  const faceGrad = ctx.createRadialGradient(-headR * 0.25, -headR * 0.3, headR * 0.1, 0, 0, headR);
  faceGrad.addColorStop(0, "#FFE4CE");
  faceGrad.addColorStop(0.5, rig.skinTone);
  faceGrad.addColorStop(1, rig.skinTone);
  ctx.fillStyle = faceGrad;
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cheek blush warmth
  ctx.fillStyle = "rgba(244, 63, 94, 0.20)";
  ctx.beginPath();
  ctx.ellipse(headR * 0.46, headR * 0.22, headR * 0.16, headR * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair cap
  ctx.fillStyle = rig.hairColor;
  ctx.beginPath();
  ctx.arc(0, -headR * 0.14, headR * 1.03, Math.PI * 0.92, Math.PI * 2.08);
  if (rig.hairStyle === "messy_curl") {
    ctx.lineTo(headR * 0.9, -headR * 0.35);
    ctx.quadraticCurveTo(headR * 0.4, -headR * 0.72, 0, -headR * 0.48);
    ctx.quadraticCurveTo(-headR * 0.5, -headR * 0.78, -headR * 0.98, -headR * 0.2);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Eyes (with natural 3.4s blinking cycle + facial expression shapes)
  const blinkMod = (globalTime + spec.name.length * 0.7) % 3.4;
  const isBlinking = blinkMod > 3.26 || blocking.expression === "laughing";
  const eyeXOffsets = [-headR * 0.06, headR * 0.42];
  const eyeY = -headR * 0.02;

  eyeXOffsets.forEach((ex, ei) => {
    const er = ei === 1 ? headR * 0.17 : headR * 0.19;
    // Expressive eyebrow
    ctx.strokeStyle = rig.hairColor;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    const browTilt =
      blocking.expression === "worried"
        ? -0.25
        : blocking.expression === "determined"
        ? 0.25
        : 0;
    ctx.moveTo(ex - er, eyeY - er * 1.45 - browTilt * 6);
    ctx.quadraticCurveTo(ex, eyeY - er * 1.7, ex + er, eyeY - er * 1.45 + browTilt * 6);
    ctx.stroke();

    if (isBlinking) {
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(ex, eyeY, er * 0.85, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, er * 0.92, er * 1.08, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rig.eyeColor;
      ctx.beginPath();
      ctx.arc(ex + er * 0.15, eyeY, er * 0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0F172A";
      ctx.beginPath();
      ctx.arc(ex + er * 0.18, eyeY, er * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(ex + er * 0.34, eyeY - er * 0.25, er * 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Round glasses (Maya)
  if (rig.hasGlasses) {
    ctx.strokeStyle = "#78350F";
    ctx.lineWidth = 2.4;
    eyeXOffsets.forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, eyeY, headR * 0.25, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(eyeXOffsets[0] + headR * 0.25, eyeY);
    ctx.lineTo(eyeXOffsets[1] - headR * 0.25, eyeY);
    ctx.stroke();
  }

  // Brass aviator goggles on forehead (Leo)
  if (rig.hasGoggles) {
    ctx.fillStyle = rig.accentColor;
    ctx.strokeStyle = "#78350F";
    ctx.lineWidth = 2;
    drawRoundRect(ctx, -headR * 0.45, -headR * 0.78, headR * 1.05, headR * 0.32, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#38BDF8";
    ctx.beginPath();
    ctx.arc(headR * 0.02, -headR * 0.62, headR * 0.13, 0, Math.PI * 2);
    ctx.arc(headR * 0.42, -headR * 0.62, headR * 0.13, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lip-synced Expressive Mouth
  const mouthX = headR * 0.22;
  const mouthY = headR * 0.42;
  if (isSpeaking && mouthOpen > 0.12) {
    ctx.fillStyle = "#7F1D1D";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(mouthX, mouthY, headR * 0.19, headR * (0.07 + mouthOpen * 0.16), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(mouthX - headR * 0.12, mouthY - headR * 0.06, headR * 0.24, headR * 0.05);
  } else {
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    if (blocking.expression === "worried" || blocking.expression === "surprised") {
      ctx.arc(mouthX, mouthY + headR * 0.08, headR * 0.14, Math.PI * 1.15, Math.PI * 1.85);
    } else {
      ctx.arc(mouthX, mouthY - headR * 0.05, headR * 0.19, Math.PI * 0.15, Math.PI * 0.85);
    }
    ctx.stroke();
  }

  ctx.restore(); // end head
  ctx.restore(); // end character root
}

// ═══════════════════════════════════════════════════════════════════════════
// MULTI-PLANE CINEMATIC CARTOON ENVIRONMENTS (Parallax + Lighting + Effects)
// ═══════════════════════════════════════════════════════════════════════════

function drawEnvironmentBackdrop(
  ctx: CanvasRenderingContext2D,
  theme: CartoonEnvTheme,
  w: number,
  h: number,
  t: number,
  camPanNorm: number,
  sceneProgress: number
) {
  ctx.save();
  // Sky Gradient tailored per scene mood
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  if (theme === "observatory_hill" || theme === "town_plaza") {
    sky.addColorStop(0, "#1D4ED8");
    sky.addColorStop(0.55, "#60A5FA");
    sky.addColorStop(1, "#FDE68A");
  } else if (theme === "clockwork_workshop" || theme === "starlight_core") {
    sky.addColorStop(0, "#1E1B4B");
    sky.addColorStop(0.6, "#312E81");
    sky.addColorStop(1, "#78350F");
  } else if (theme === "storm_valley" || theme === "sky_lighthouse") {
    const clearOut = theme === "sky_lighthouse" && sceneProgress > 0.4 ? (sceneProgress - 0.4) * 1.6 : 0;
    sky.addColorStop(0, clearOut > 0.5 ? "#1E3A8A" : "#0F172A");
    sky.addColorStop(0.5, clearOut > 0.5 ? "#0284C7" : "#312E81");
    sky.addColorStop(1, clearOut > 0.5 ? "#F59E0B" : "#1E293B");
  } else if (theme === "crystal_bridge") {
    sky.addColorStop(0, "#0F172A");
    sky.addColorStop(0.5, "#155E75");
    sky.addColorStop(1, "#67E8F9");
  } else {
    // whispering_woods
    sky.addColorStop(0, "#064E3B");
    sky.addColorStop(0.6, "#047857");
    sky.addColorStop(1, "#34D399");
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Drifting stylized cel clouds
  if (theme !== "clockwork_workshop" && theme !== "starlight_core") {
    ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
    for (let i = 0; i < 6; i++) {
      const cx = ((w * 0.22 * i + t * 18 - camPanNorm * 40) % (w + 260)) - 130;
      const cy = h * (0.12 + (i % 3) * 0.08);
      ctx.beginPath();
      ctx.arc(cx, cy, w * 0.045, 0, Math.PI * 2);
      ctx.arc(cx + w * 0.035, cy - w * 0.015, w * 0.038, 0, Math.PI * 2);
      ctx.arc(cx + w * 0.07, cy, w * 0.035, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Far parallax mountains
  ctx.fillStyle = theme === "whispering_woods" ? "rgba(6, 78, 59, 0.6)" : "rgba(15, 23, 42, 0.35)";
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let px = 0; px <= w + 60; px += w * 0.16) {
    const peak = h * (0.50 + Math.sin(px * 0.008 + 1.2) * 0.08);
    ctx.lineTo(px - camPanNorm * 55, peak);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Environment-specific landmarks
  if (theme === "observatory_hill") {
    // Rotating wooden hillside windmill
    const mx = w * 0.78 - camPanNorm * 90;
    const my = h * 0.56;
    ctx.fillStyle = "#92400E";
    ctx.beginPath();
    ctx.moveTo(mx - 22, my + 120);
    ctx.lineTo(mx - 10, my);
    ctx.lineTo(mx + 10, my);
    ctx.lineTo(mx + 22, my + 120);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.translate(mx, my + 10);
    ctx.rotate(t * 0.9);
    ctx.fillStyle = "#FEF3C7";
    for (let b = 0; b < 4; b++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillRect(-5, 0, 10, 72);
    }
    ctx.restore();
  } else if (theme === "town_plaza" || theme === "sky_lighthouse") {
    // Towering Turquoise Weather Lighthouse
    const lx = w * 0.75 - camPanNorm * 80;
    const ly = h * 0.28;
    ctx.fillStyle = "#0F766E";
    ctx.beginPath();
    ctx.moveTo(lx - 44, h * 0.78);
    ctx.lineTo(lx - 20, ly);
    ctx.lineTo(lx + 20, ly);
    ctx.lineTo(lx + 44, h * 0.78);
    ctx.closePath();
    ctx.fill();

    // Glowing lantern dome & sweeping beam
    const beamOn = theme === "sky_lighthouse" && sceneProgress > 0.35;
    if (beamOn) {
      ctx.save();
      const beamGrad = ctx.createLinearGradient(lx, ly, 0, h * 0.15);
      beamGrad.addColorStop(0, "rgba(0, 229, 255, 0.85)");
      beamGrad.addColorStop(1, "rgba(253, 224, 71, 0)");
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(0, h * 0.05);
      ctx.lineTo(0, h * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = theme === "town_plaza" && Math.sin(t * 16) > 0 ? "#FB7185" : "#2DD4BF";
    ctx.beginPath();
    ctx.arc(lx, ly - 8, 20, 0, Math.PI * 2);
    ctx.fill();
  } else if (theme === "clockwork_workshop") {
    // Rotating Workshop Brass Wall Gears
    [
      [w * 0.22, h * 0.34, 78, 0.4],
      [w * 0.33, h * 0.45, 52, -0.6],
      [w * 0.78, h * 0.30, 68, 0.5],
    ].forEach(([gx, gy, gr, spd]) => {
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(t * spd);
      ctx.strokeStyle = "rgba(245, 158, 11, 0.42)";
      ctx.lineWidth = 10;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, gr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });
  } else if (theme === "whispering_woods") {
    // Volumetric diagonal sunbeams
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const rx = w * (0.15 + i * 0.22);
      const beam = ctx.createLinearGradient(rx, 0, rx + 120, h);
      beam.addColorStop(0, "rgba(253, 224, 71, 0.16)");
      beam.addColorStop(1, "rgba(52, 211, 153, 0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx + 90, 0);
      ctx.lineTo(rx + 260, h);
      ctx.lineTo(rx + 120, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  } else if (theme === "storm_valley") {
    // Diagonal storm rain streaks
    ctx.save();
    ctx.strokeStyle = "rgba(186, 230, 253, 0.35)";
    ctx.lineWidth = 1.6;
    for (let r = 0; r < 55; r++) {
      const rx = ((r * 73 + t * 480) % (w + 160)) - 80;
      const ry = (r * 97 + t * 620) % h;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 18, ry + 34);
      ctx.stroke();
    }
    ctx.restore();
  } else if (theme === "starlight_core") {
    // Floating radiant golden Clockwork Core orb
    const cx = w * 0.5;
    const cy = h * 0.54 + Math.sin(t * 2.5) * 10;
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, w * 0.18);
    glow.addColorStop(0, "#FFFBEB");
    glow.addColorStop(0.25, "#F59E0B");
    glow.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, w * 0.18, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ground Foreground Terrain Plane
  const gY = h * 0.74;
  const groundGrad = ctx.createLinearGradient(0, gY, 0, h);
  if (theme === "whispering_woods" || theme === "observatory_hill") {
    groundGrad.addColorStop(0, "#15803D");
    groundGrad.addColorStop(1, "#052E16");
  } else if (theme === "clockwork_workshop") {
    groundGrad.addColorStop(0, "#78350F");
    groundGrad.addColorStop(1, "#451A03");
  } else {
    groundGrad.addColorStop(0, "#1E293B");
    groundGrad.addColorStop(1, "#090D16");
  }
  ctx.fillStyle = groundGrad;
  ctx.beginPath();
  ctx.moveTo(0, gY + 12);
  ctx.quadraticCurveTo(w * 0.5, gY - 22, w, gY + 14);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

// ═══════════════════════════════════════════════════════════════════════════
// MASTER 60 FPS CARTOON FILM RENDERER (Camera, Rig, Subtitles & Transitions)
// ═══════════════════════════════════════════════════════════════════════════

export function renderCartoonFilmFrame(
  ctx: CanvasRenderingContext2D,
  story: CartoonStoryProject,
  opts: {
    timeSec: number;
    width: number;
    height: number;
    wordTimingsByLineId?: Map<string, WordTiming[]>;
  }
) {
  const { width: w, height: h, timeSec } = opts;
  const { entries } = computeCartoonSchedule(story);
  let active = entries.find((e) => timeSec >= e.startSec && timeSec < e.endSec);
  if (!active) active = entries[entries.length - 1];
  if (!active) return;

  const { scene, startSec, endSec } = active;
  const dur = Math.max(0.1, endSec - startSec);
  const localSec = clamp(timeSec - startSec, 0, dur);
  const p = clamp(localSec / dur, 0, 1);

  // Camera choreography (Zoom / Pan / Dolly / Tracking / Crane)
  let camScale = 1.0;
  let camOffsetX = 0;
  let camOffsetY = 0;
  if (scene.cameraMove === "zoom_in" || scene.cameraMove === "dolly_push") {
    camScale = lerp(1.0, 1.14, easeInOutCubic(p));
  } else if (scene.cameraMove === "zoom_out") {
    camScale = lerp(1.16, 1.0, easeInOutCubic(p));
  } else if (scene.cameraMove === "pan_right" || scene.cameraMove === "tracking_follow") {
    camOffsetX = lerp(w * 0.04, -w * 0.05, easeInOutCubic(p));
  } else if (scene.cameraMove === "pan_left") {
    camOffsetX = lerp(-w * 0.04, w * 0.04, easeInOutCubic(p));
  } else if (scene.cameraMove === "crane_up") {
    camOffsetY = lerp(h * 0.05, -h * 0.02, easeInOutCubic(p));
  }

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w * 0.5 + camOffsetX, h * 0.5 + camOffsetY);
  ctx.scale(camScale, camScale);
  ctx.translate(-w * 0.5, -h * 0.5);

  drawEnvironmentBackdrop(
    ctx,
    scene.envTheme,
    w,
    h,
    timeSec,
    camOffsetX / w,
    p
  );

  // Active speaking character + phonetic lip-sync aperture
  const activeLine = getActiveDialogueAtTime(scene, p);
  const activeLineElapsed = activeLine
    ? localSec - activeLine.startFrac * dur
    : 0;
  const mouthPulse = activeLine
    ? 0.25 + 0.72 * Math.abs(Math.sin(activeLineElapsed * 15))
    : 0;

  // Draw every blocked character with smooth interpolation between start & end positions
  const charMap = new Map(story.characters.map((c) => [c.id, c]));
  scene.blocking.forEach((blk) => {
    const spec = charMap.get(blk.characterId);
    if (!spec) return;
    const moveT = easeInOutCubic(p);
    const cx = lerp(blk.startX, blk.endX, moveT) * w;
    const cy = lerp(blk.startY, blk.endY, moveT) * h;
    const isSpeaking = activeLine?.speakerId === blk.characterId;

    drawLockedCartoonCharacter(ctx, spec, blk, {
      x: cx,
      y: cy,
      scalePx: h * 0.26 * blk.scale,
      globalTime: timeSec,
      sceneProgress: p,
      isSpeaking,
      mouthOpen: isSpeaking ? mouthPulse : 0,
    });
  });

  ctx.restore();

  // Dynamic Scene Transition Overlay (first 0.45s entry fade/wipe)
  if (localSec < 0.45 && active.index > 0) {
    const fade = 1 - localSec / 0.45;
    if (scene.transitionToNext === "flash_dissolve") {
      ctx.fillStyle = `rgba(254, 243, 199, ${(fade * 0.75).toFixed(2)})`;
      ctx.fillRect(0, 0, w, h);
    } else if (scene.transitionToNext === "iris_wipe") {
      ctx.save();
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = Math.max(w, h) * fade;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, Math.max(w, h) * 0.75, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.fillStyle = `rgba(2, 6, 23, ${(fade * 0.7).toFixed(2)})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  // Cinematic Spoken Dialogue Subtitle Card + Scene Badge
  ctx.save();
  ctx.fillStyle = "rgba(2, 6, 23, 0.78)";
  ctx.fillRect(0, 0, w, h * 0.044);
  ctx.fillStyle = "#38BDF8";
  ctx.font = `700 ${Math.round(w * 0.0088)}px "JetBrains Mono", monospace`;
  ctx.textAlign = "left";
  ctx.fillText(
    `SCENE ${String(scene.sceneNumber).padStart(2, "0")}/${story.scenes.length}  ·  ${scene.title.toUpperCase()}`,
    w * 0.025,
    h * 0.029
  );
  ctx.textAlign = "right";
  ctx.fillStyle = "#F59E0B";
  ctx.fillText(scene.cameraMove.replace("_", " ").toUpperCase(), w * 0.975, h * 0.029);

  if (activeLine) {
    const spkSpec = charMap.get(activeLine.speakerId);
    const boxW = w * 0.72;
    const boxH = h * 0.085;
    const bx = (w - boxW) * 0.5;
    const by = h * 0.875;
    drawRoundRect(ctx, bx, by, boxW, boxH, 10);
    ctx.fillStyle = "rgba(8, 15, 32, 0.84)";
    ctx.fill();
    ctx.strokeStyle = spkSpec?.rig.primaryColor ?? "#38BDF8";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = spkSpec?.rig.accentColor ?? "#FBBF24";
    ctx.font = `700 ${Math.round(w * 0.0095)}px "Outfit", sans-serif`;
    ctx.fillText(activeLine.speakerName.toUpperCase(), w * 0.5, by + boxH * 0.36);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `600 ${Math.round(w * 0.012)}px "Outfit", sans-serif`;
    ctx.fillText(`"${activeLine.text}"`, w * 0.5, by + boxH * 0.74);
  }
  ctx.restore();
}

// ═══════════════════════════════════════════════════════════════════════════
// WEBAUDIO CARTOON BGM + SFX + MULTI-CHARACTER VOICE MIXER
// ═══════════════════════════════════════════════════════════════════════════

export class CartoonFilmAudioMixer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private voiceGain: GainNode | null = null;
  private recDest: MediaStreamAudioDestinationNode | null = null;
  private bgmTimer: number | null = null;
  private activeMood: BgmMood = "playful_wonder";
  private voiceSources: AudioBufferSourceNode[] = [];
  private beat = 0;

  private ensure(): AudioContext {
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.92;
      this.masterGain.connect(this.ctx.destination);

      this.recDest = this.ctx.createMediaStreamDestination();
      this.masterGain.connect(this.recDest);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.22;
      this.bgmGain.connect(this.masterGain);

      this.voiceGain = this.ctx.createGain();
      this.voiceGain.gain.value = 1.0;
      this.voiceGain.connect(this.masterGain);
    }
    return this.ctx;
  }

  public async resume(): Promise<void> {
    const ctx = this.ensure();
    if (ctx.state === "suspended") await ctx.resume();
  }

  public getRecordingTrack(): MediaStreamTrack | null {
    this.ensure();
    return this.recDest?.stream.getAudioTracks()[0] ?? null;
  }

  public async decodeAudio(buf: ArrayBuffer): Promise<AudioBuffer> {
    const ctx = this.ensure();
    return await ctx.decodeAudioData(buf.slice(0));
  }

  public setMood(mood: BgmMood) {
    this.activeMood = mood;
  }

  public startMusic() {
    this.stopMusic();
    const ctx = this.ensure();
    if (!this.bgmGain) return;

    const scaleMap: Record<BgmMood, number[]> = {
      playful_wonder: [261.63, 329.63, 392.0, 523.25],
      curious_mystery: [220.0, 261.63, 311.13, 392.0],
      adventurous_stride: [293.66, 369.99, 440.0, 587.33],
      tense_storm: [146.83, 174.61, 220.0, 261.63],
      heartfelt_warmth: [261.63, 329.63, 392.0, 493.88],
      triumphant_finale: [349.23, 440.0, 523.25, 698.46],
    };

    const tickNote = () => {
      if (!this.ctx || !this.bgmGain) return;
      const now = ctx.currentTime;
      const notes = scaleMap[this.activeMood] ?? scaleMap.playful_wonder;
      const freq = notes[this.beat % notes.length];

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = this.activeMood === "tense_storm" ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(freq, now);

      const filt = ctx.createBiquadFilter();
      filt.type = "lowpass";
      filt.frequency.setValueAtTime(this.activeMood === "tense_storm" ? 560 : 1200, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(filt).connect(gain).connect(this.bgmGain);
      osc.start(now);
      osc.stop(now + 0.45);
      this.beat += 1;
    };

    tickNote();
    this.bgmTimer = window.setInterval(tickNote, 420);
  }

  public stopMusic() {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  public playSfx(key: SfxKey) {
    const ctx = this.ensure();
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    if (key === "success_chime" || key === "wind_chime") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(784, now);
      osc.frequency.exponentialRampToValueAtTime(1174, now + 0.25);
      g.gain.setValueAtTime(0.12, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    } else if (key === "thunder_rumble") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(92, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.8);
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
    } else {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.16);
      g.gain.setValueAtTime(0.1, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    }
    osc.connect(g).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.9);
  }

  public startDialogueSchedule(
    story: CartoonStoryProject,
    buffersByLineId: Map<string, AudioBuffer>,
    offsetSec: number
  ) {
    this.stopDialogue();
    const ctx = this.ensure();
    if (!this.voiceGain) return;
    const now = ctx.currentTime;
    const { entries } = computeCartoonSchedule(story);

    entries.forEach(({ scene, startSec, endSec }) => {
      const dur = endSec - startSec;
      scene.dialogueLines.forEach((line) => {
        const buf = buffersByLineId.get(line.id);
        if (!buf) return;
        const absStart = startSec + line.startFrac * dur;
        const relStart = absStart - offsetSec;
        const maxWindow = (line.endFrac - line.startFrac) * dur + 0.3;
        if (relStart + buf.duration <= 0) return;

        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this.voiceGain!);
        if (relStart >= 0) {
          src.start(now + relStart, 0, Math.min(buf.duration, maxWindow));
        } else {
          const skip = -relStart;
          if (skip < buf.duration) {
            src.start(now, skip, Math.min(buf.duration - skip, maxWindow - skip));
          }
        }
        this.voiceSources.push(src);
      });
    });
  }

  public stopDialogue() {
    this.voiceSources.forEach((s) => {
      try {
        s.stop();
      } catch {
        // ignore
      }
    });
    this.voiceSources = [];
  }

  public dispose() {
    this.stopMusic();
    this.stopDialogue();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
