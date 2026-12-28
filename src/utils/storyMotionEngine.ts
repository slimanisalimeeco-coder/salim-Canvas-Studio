import {
  CARTOON_ANIMATION_STYLES,
  CartoonStyleDef,
  CartoonStyleId,
  STORYMOTION_LANGUAGES,
  StoryMotionCharacter,
  StoryMotionProject,
  StoryMotionScene,
} from "./storyMotionTypes";

export interface StoryMotionRenderOptions {
  project: StoryMotionProject;
  scene: StoryMotionScene;
  sceneTimeSec: number;
  totalProjectTimeSec: number;
  isSpeaking?: boolean;
  showSubtitles?: boolean;
  imageCache?: Map<string, HTMLImageElement>;
}

function getStyleDef(styleId: CartoonStyleId): CartoonStyleDef {
  return CARTOON_ANIMATION_STYLES.find((s) => s.id === styleId) ?? CARTOON_ANIMATION_STYLES[4];
}

function getCachedImage(src: string | undefined, cache?: Map<string, HTMLImageElement>): HTMLImageElement | null {
  if (!src) return null;
  if (cache?.has(src)) {
    const img = cache.get(src)!;
    return img.complete && img.naturalWidth > 0 ? img : null;
  }
  const img = new Image();
  if (/^https?:\/\//i.test(src)) {
    img.crossOrigin = "anonymous";
  }
  img.src = src;
  cache?.set(src, img);
  return img.complete && img.naturalWidth > 0 ? img : null;
}

function applyLightingTint(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  lighting: StoryMotionProject["lightingMode"]
) {
  if (lighting === "studio_warm") {
    const g = ctx.createRadialGradient(w * 0.25, h * 0.2, 20, w * 0.5, h * 0.5, w * 0.85);
    g.addColorStop(0, "rgba(255, 224, 150, 0.14)");
    g.addColorStop(1, "rgba(15, 23, 42, 0.08)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (lighting === "cinematic_dramatic") {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.18, w * 0.5, h * 0.5, w * 0.78);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(2, 6, 23, 0.52)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (lighting === "neon_cyber") {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "rgba(6, 182, 212, 0.16)");
    g.addColorStop(1, "rgba(168, 85, 247, 0.14)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
}

function drawStyleBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  style: CartoonStyleDef,
  t: number,
  intensity: number,
  uploadedImg: HTMLImageElement | null
) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, style.bg1);
  grad.addColorStop(1, style.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const groundY = h * 0.74;

  // Render uploaded scene/reference image as parallax background or floating collage frame
  if (uploadedImg) {
    ctx.save();
    if (style.id === "motion_collage" || style.id === "mixed_media" || style.id === "paper_cutout") {
      // Polaroid cutout frame floating with subtle tilt & drop shadow
      const fw = w * 0.36;
      const fh = h * 0.44;
      const fx = w * 0.73;
      const fy = h * 0.44 + Math.sin(t * 1.1) * 6 * intensity;
      ctx.translate(fx, fy);
      ctx.rotate(Math.sin(t * 0.7) * 0.04 + 0.05);
      ctx.shadowColor = "rgba(0,0,0,0.48)";
      ctx.shadowBlur = 18;
      ctx.fillStyle = "#F8FAFC";
      ctx.fillRect(-fw / 2 - 8, -fh / 2 - 8, fw + 16, fh + 26);
      ctx.shadowBlur = 0;
      ctx.drawImage(uploadedImg, -fw / 2, -fh / 2, fw, fh);
    } else {
      ctx.globalAlpha = style.id === "photo_to_cartoon" ? 0.92 : 0.42;
      const aspect = uploadedImg.naturalWidth / Math.max(1, uploadedImg.naturalHeight);
      const drawW = Math.max(w, h * aspect) * 1.08;
      const drawH = drawW / aspect;
      ctx.drawImage(uploadedImg, (w - drawW) / 2, (h - drawH) / 2, drawW, drawH);
      if (style.id === "photo_to_cartoon") {
        ctx.globalAlpha = 0.16;
        ctx.fillStyle = "#0EA5E9";
        ctx.fillRect(0, 0, w, h);
      }
    }
    ctx.restore();
  }

  if (style.id === "motion_collage" || style.id === "mixed_media") {
    // Architectural grid paper + floating colored cutout planes + torn edge strip + halftone accent
    ctx.strokeStyle = style.id === "mixed_media" ? "rgba(244, 114, 182, 0.14)" : "rgba(56, 189, 248, 0.12)";
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Parallax rotated cutout shapes
    for (let i = 0; i < 3; i++) {
      ctx.save();
      const px = w * (0.22 + i * 0.28) + Math.sin(t * 0.8 + i) * 14 * intensity;
      const py = h * (0.3 + (i % 2) * 0.18);
      ctx.translate(px, py);
      ctx.rotate(Math.sin(t * 0.6 + i) * 0.08);
      ctx.shadowColor = "rgba(0,0,0,0.4)";
      ctx.shadowBlur = 14;
      ctx.fillStyle = i === 0 ? "rgba(56, 189, 248, 0.24)" : i === 1 ? "rgba(139, 92, 246, 0.25)" : "rgba(245, 158, 11, 0.24)";
      ctx.fillRect(-w * 0.09, -h * 0.08, w * 0.18, h * 0.16);
      ctx.strokeStyle = "rgba(248, 250, 252, 0.4)";
      ctx.lineWidth = 2;
      ctx.strokeRect(-w * 0.09, -h * 0.08, w * 0.18, h * 0.16);
      ctx.restore();
    }

    // Torn paper horizon strip
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 14;
    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, groundY);
    for (let x = 0; x <= w; x += 28) {
      ctx.lineTo(x, groundY + Math.sin(x * 0.11 + 1) * 6);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  if (style.id === "vintage_cartoon") {
    // 1930s sepia grain & film frame vignette
    ctx.fillStyle = "rgba(28, 25, 23, 0.28)";
    ctx.fillRect(0, groundY, w, h - groundY);
    ctx.strokeStyle = "rgba(253, 230, 138, 0.2)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(w, groundY);
    ctx.stroke();

    // Film scratch flicker
    const scratchX = ((t * 170) % w);
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(scratchX, 0);
    ctx.lineTo(scratchX, h);
    ctx.stroke();

    const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.72);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(12, 10, 9, 0.68)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
    return;
  }

  if (style.id === "whiteboard") {
    ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
    ctx.lineWidth = 1;
    for (let x = 40; x < w; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 40; y < h; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.strokeStyle = style.outline;
    ctx.lineWidth = Math.max(2, w * 0.003);
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.quadraticCurveTo(w * 0.28, groundY - h * 0.08, w * 0.55, groundY);
    ctx.quadraticCurveTo(w * 0.8, groundY - h * 0.06, w, groundY + h * 0.02);
    ctx.stroke();
    return;
  }

  if (style.id === "motion_infographic") {
    ctx.save();
    ctx.strokeStyle = "rgba(0, 229, 255, 0.2)";
    ctx.lineWidth = 1.5;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + i * (w * 0.05), groundY);
      ctx.lineTo(w * 0.5 + i * (w * 0.22), h);
      ctx.stroke();
    }
    ctx.strokeStyle = style.accent;
    ctx.lineWidth = Math.max(2, w * 0.003);
    ctx.beginPath();
    ctx.arc(w * 0.8, h * 0.34, h * 0.11, t * 0.8, t * 0.8 + Math.PI * 1.45);
    ctx.stroke();
    for (let b = 0; b < 4; b++) {
      const bh = h * (0.04 + 0.05 * Math.abs(Math.sin(t * 1.4 * intensity + b)));
      ctx.fillStyle = b % 2 === 0 ? style.accent : "rgba(255,255,255,0.22)";
      ctx.fillRect(w * 0.12 + b * (w * 0.032), h * 0.38 - bh, w * 0.022, bh);
    }
    ctx.restore();
    return;
  }

  if (style.id === "paper_cutout") {
    const layers = [
      { y: groundY - h * 0.14, color: "#57534E", amp: 0.05 },
      { y: groundY - h * 0.05, color: "#78716C", amp: 0.04 },
      { y: groundY + h * 0.02, color: "#292524", amp: 0.02 },
    ];
    layers.forEach((layer, idx) => {
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = -6;
      ctx.fillStyle = layer.color;
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, layer.y);
      ctx.bezierCurveTo(
        w * 0.33,
        layer.y - h * layer.amp * (idx % 2 === 0 ? 1 : -1),
        w * 0.66,
        layer.y + h * layer.amp,
        w,
        layer.y - h * 0.02
      );
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    return;
  }

  if (style.id === "watercolor") {
    const washes = [
      { x: w * 0.2, y: h * 0.25, r: w * 0.22, c: "rgba(251, 191, 36, 0.22)" },
      { x: w * 0.78, y: h * 0.28, r: w * 0.25, c: "rgba(13, 148, 136, 0.16)" },
      { x: w * 0.52, y: h * 0.62, r: w * 0.35, c: "rgba(245, 158, 11, 0.14)" },
    ];
    washes.forEach((b) => {
      ctx.fillStyle = b.c;
      ctx.beginPath();
      ctx.arc(b.x + Math.sin(t * 0.6) * 8, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "rgba(120, 53, 15, 0.16)";
    ctx.fillRect(0, groundY, w, h - groundY);
    return;
  }

  // Standard sky sun + clouds + horizon for 2D/3D/Anime/Comic/Flat/Clay/StopMotion/Cinematic
  ctx.save();
  const sunX = w * 0.78;
  const sunY = h * 0.24;
  const sunR = h * 0.095;
  if (style.softShading) {
    const sg = ctx.createRadialGradient(sunX, sunY, sunR * 0.1, sunX, sunY, sunR * 2.2);
    sg.addColorStop(0, style.accent);
    sg.addColorStop(0.5, `${style.accent}55`);
    sg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = style.accent;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR * 0.75, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  for (let i = 0; i < 4; i++) {
    const cx = ((w * (0.18 + i * 0.24) + t * 14 * intensity) % (w + 160)) - 80;
    const cy = h * (0.16 + (i % 2) * 0.09);
    ctx.fillStyle = style.id === "flat_minimal" ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.16)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.065, h * 0.032, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + w * 0.03, cy - h * 0.014, w * 0.045, h * 0.026, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = style.id === "flat_minimal" ? "#CBD5E1" : "rgba(15, 23, 42, 0.24)";
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, groundY);
  ctx.quadraticCurveTo(w * 0.3, groundY - h * 0.12, w * 0.65, groundY - h * 0.02);
  ctx.quadraticCurveTo(w * 0.85, groundY + h * 0.03, w, groundY - h * 0.05);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = style.id === "flat_minimal" ? "#94A3B8" : "rgba(2, 6, 23, 0.36)";
  ctx.fillRect(0, groundY + h * 0.02, w, h - groundY);

  if (style.id === "comic_book") {
    ctx.fillStyle = "rgba(0,0,0,0.16)";
    for (let y = 16; y < h * 0.4; y += 18) {
      for (let x = 16; x < w * 0.35; x += 18) {
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function drawCartoonCharacter(
  ctx: CanvasRenderingContext2D,
  char: StoryMotionCharacter,
  style: CartoonStyleDef,
  cx: number,
  groundY: number,
  unit: number,
  scene: StoryMotionScene,
  t: number,
  isSpeaking: boolean,
  isPrimary: boolean
) {
  const isStepped = style.id === "clay_animation" || style.id === "stop_motion" || style.id === "paper_cutout";
  const effectiveT = isStepped ? Math.floor(t * 10) / 10 : t;
  const scale = (isPrimary ? scene.charScale : 0.82) * unit;
  const bounce =
    scene.action === "walk"
      ? Math.abs(Math.sin(effectiveT * 6)) * 0.08 * scale
      : scene.action === "celebrate"
      ? Math.abs(Math.sin(effectiveT * 7)) * 0.14 * scale
      : Math.sin(effectiveT * 2.4) * 0.025 * scale;

  const x = cx + (scene.action === "walk" && isPrimary ? Math.sin(effectiveT * 1.4) * scale * 0.18 : 0);
  const y = groundY - bounce;

  ctx.save();
  ctx.translate(x, y);

  // Sticker rim shadow for Motion Collage / Paper Cutout
  if (style.id === "motion_collage" || style.id === "paper_cutout") {
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 12;
  }

  ctx.fillStyle = "rgba(2, 6, 23, 0.28)";
  ctx.beginPath();
  ctx.ellipse(0, bounce + scale * 0.04, scale * 0.42, scale * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();

  const outlineColor = style.outline === "transparent" ? "rgba(0,0,0,0)" : style.outline;
  const strokeW = style.outline === "transparent" ? 0 : Math.max(2, scale * 0.032);
  const isVintage = style.id === "vintage_cartoon";

  const fillSkin = isVintage ? "#F5E6C8" : style.id === "whiteboard" ? "#FFFFFF" : char.skinTone;
  const fillOutfit = isVintage ? "#292524" : style.id === "whiteboard" ? "#EFF6FF" : char.outfitColor;
  const fillAccent = isVintage ? "#D97706" : char.accentColor;
  const fillHair = isVintage ? "#1C1917" : char.hairColor;

  const legSwing = scene.action === "walk" ? Math.sin(effectiveT * 6) * scale * 0.18 : 0;
  ctx.lineWidth = Math.max(3, scale * 0.14);
  ctx.lineCap = "round";
  ctx.strokeStyle = "#1E293B";
  ctx.beginPath();
  ctx.moveTo(-scale * 0.14, -scale * 0.48);
  ctx.lineTo(-scale * 0.16 + legSwing, -scale * 0.04);
  ctx.moveTo(scale * 0.14, -scale * 0.48);
  ctx.lineTo(scale * 0.16 - legSwing, -scale * 0.04);
  ctx.stroke();

  ctx.fillStyle = fillAccent;
  ctx.beginPath();
  ctx.ellipse(-scale * 0.14 + legSwing, -scale * 0.02, scale * 0.13, scale * 0.06, 0, 0, Math.PI * 2);
  ctx.ellipse(scale * 0.18 - legSwing, -scale * 0.02, scale * 0.13, scale * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.roundRect(-scale * 0.3, -scale * 1.08, scale * 0.6, scale * 0.64, scale * 0.18);
  if (style.softShading && !isVintage) {
    const tg = ctx.createRadialGradient(-scale * 0.1, -scale * 0.9, scale * 0.05, 0, -scale * 0.78, scale * 0.52);
    tg.addColorStop(0, "#FFFFFF44");
    tg.addColorStop(0.25, fillOutfit);
    tg.addColorStop(1, "#020617AA");
    ctx.fillStyle = fillOutfit;
    ctx.fill();
    ctx.fillStyle = tg;
    ctx.fill();
  } else {
    ctx.fillStyle = fillOutfit;
    ctx.fill();
  }
  if (strokeW > 0) {
    ctx.lineWidth = strokeW;
    ctx.strokeStyle = outlineColor;
    ctx.stroke();
  }

  ctx.fillStyle = fillAccent;
  ctx.beginPath();
  ctx.arc(scale * 0.1, -scale * 0.88, scale * 0.075, 0, Math.PI * 2);
  ctx.fill();

  const gestureAng =
    scene.action === "point"
      ? -0.95 + Math.sin(effectiveT * 3) * 0.1
      : scene.action === "celebrate"
      ? -2.2 + Math.sin(effectiveT * 6) * 0.25
      : scene.action === "explain"
      ? -0.5 + Math.sin(effectiveT * 4) * 0.22
      : 0.35 + Math.sin(effectiveT * 2) * 0.08;

  ctx.strokeStyle = fillOutfit;
  ctx.lineWidth = Math.max(3, scale * 0.14);
  ctx.beginPath();
  ctx.moveTo(-scale * 0.28, -scale * 0.96);
  ctx.lineTo(-scale * 0.44, -scale * 0.62 + Math.sin(effectiveT * 2) * scale * 0.06);
  ctx.stroke();

  const handX = scale * 0.28 + Math.cos(gestureAng) * scale * 0.42;
  const handY = -scale * 0.96 + Math.sin(gestureAng) * scale * 0.42;
  ctx.beginPath();
  ctx.moveTo(scale * 0.28, -scale * 0.96);
  ctx.lineTo(handX, handY);
  ctx.stroke();

  ctx.fillStyle = fillSkin;
  ctx.beginPath();
  ctx.arc(handX, handY, scale * 0.085, 0, Math.PI * 2);
  ctx.fill();
  if (strokeW > 0) {
    ctx.lineWidth = strokeW * 0.8;
    ctx.strokeStyle = outlineColor;
    ctx.stroke();
  }

  const headR = scale * 0.36;
  const headY = -scale * 1.44;
  ctx.beginPath();
  ctx.arc(0, headY, headR, 0, Math.PI * 2);
  if (style.softShading && !isVintage) {
    const hg = ctx.createRadialGradient(-headR * 0.3, headY - headR * 0.3, headR * 0.1, 0, headY, headR);
    hg.addColorStop(0, "#FFFFFF55");
    hg.addColorStop(0.5, fillSkin);
    hg.addColorStop(1, "rgba(0,0,0,0.22)");
    ctx.fillStyle = fillSkin;
    ctx.fill();
    ctx.fillStyle = hg;
    ctx.fill();
  } else {
    ctx.fillStyle = fillSkin;
    ctx.fill();
  }
  if (strokeW > 0) {
    ctx.lineWidth = strokeW;
    ctx.strokeStyle = outlineColor;
    ctx.stroke();
  }

  ctx.fillStyle = fillHair;
  ctx.beginPath();
  ctx.arc(0, headY - headR * 0.14, headR * 1.03, Math.PI * 1.04, Math.PI * 1.98);
  ctx.quadraticCurveTo(headR * 0.25, headY - headR * 0.25, -headR * 0.95, headY - headR * 0.1);
  ctx.fill();

  const isBlink = (effectiveT * 0.7) % 3.4 > 3.24;
  const eyeY = headY + headR * 0.04;
  const eyeOffsetX = headR * 0.34;
  const eyeR = style.id === "anime" ? headR * 0.19 : headR * 0.15;

  if (isBlink) {
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = Math.max(2, scale * 0.03);
    ctx.beginPath();
    ctx.moveTo(-eyeOffsetX - eyeR, eyeY);
    ctx.lineTo(-eyeOffsetX + eyeR, eyeY);
    ctx.moveTo(eyeOffsetX - eyeR, eyeY);
    ctx.lineTo(eyeOffsetX + eyeR, eyeY);
    ctx.stroke();
  } else {
    [-1, 1].forEach((dir) => {
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.ellipse(dir * eyeOffsetX, eyeY, eyeR, eyeR * 1.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0F172A";
      ctx.beginPath();
      ctx.arc(dir * eyeOffsetX + scale * 0.015, eyeY, eyeR * 0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(dir * eyeOffsetX - eyeR * 0.2, eyeY - eyeR * 0.25, eyeR * 0.22, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  ctx.strokeStyle = fillHair;
  ctx.lineWidth = Math.max(2, scale * 0.035);
  const browLift = scene.expression === "surprised" ? -headR * 0.14 : scene.expression === "curious" ? -headR * 0.06 : 0;
  const browTilt = scene.expression === "determined" ? 0.22 : -0.06;
  [-1, 1].forEach((dir) => {
    ctx.beginPath();
    ctx.moveTo(dir * eyeOffsetX - eyeR, eyeY - eyeR * 1.45 + browLift - dir * browTilt * headR * 0.25);
    ctx.lineTo(dir * eyeOffsetX + eyeR, eyeY - eyeR * 1.45 + browLift + dir * browTilt * headR * 0.25);
    ctx.stroke();
  });

  const mouthY = headY + headR * 0.45;
  const openAmt = isSpeaking && isPrimary ? (0.35 + 0.65 * Math.abs(Math.sin(t * 14))) * headR * 0.24 : 0;
  ctx.fillStyle = "#991B1B";
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = Math.max(2, scale * 0.03);
  if (openAmt > 1.5) {
    ctx.beginPath();
    ctx.ellipse(0, mouthY, headR * 0.22, openAmt, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    if (scene.expression === "happy") {
      ctx.arc(0, mouthY - headR * 0.06, headR * 0.22, 0.15 * Math.PI, 0.85 * Math.PI);
    } else if (scene.expression === "surprised") {
      ctx.arc(0, mouthY, headR * 0.1, 0, Math.PI * 2);
    } else {
      ctx.moveTo(-headR * 0.18, mouthY);
      ctx.quadraticCurveTo(0, mouthY + headR * 0.08, headR * 0.18, mouthY);
    }
    ctx.stroke();
  }

  ctx.shadowBlur = 0;
  ctx.fillStyle = style.isPaperOrBoard ? "rgba(15, 23, 42, 0.78)" : "rgba(255, 255, 255, 0.82)";
  ctx.font = `600 ${Math.max(10, Math.round(scale * 0.13))}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText(char.name, 0, bounce + scale * 0.2);

  ctx.restore();
}

export function renderStoryMotionFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: StoryMotionRenderOptions
) {
  const { project, scene, sceneTimeSec, totalProjectTimeSec, isSpeaking = false, showSubtitles = true, imageCache } = opts;
  const style = getStyleDef(project.styleId);
  const progress = Math.max(0, Math.min(1, sceneTimeSec / Math.max(0.5, scene.durationSec)));
  const subLangMeta = STORYMOTION_LANGUAGES.find((l) => l.code === project.subtitleLang) ?? STORYMOTION_LANGUAGES[2];
  const storyLangMeta = STORYMOTION_LANGUAGES.find((l) => l.code === project.storyLang) ?? STORYMOTION_LANGUAGES[2];
  const uploadedImg = getCachedImage(scene.customImageDataUrl || project.referenceStyleImageDataUrl, imageCache);

  ctx.save();
  ctx.clearRect(0, 0, w, h);

  let camScale = 1;
  let camTx = 0;
  let camTy = 0;
  let camRot = 0;
  if (scene.cameraMovement === "zoom_in") {
    camScale = 1 + progress * 0.12;
  } else if (scene.cameraMovement === "zoom_out") {
    camScale = 1.12 - progress * 0.12;
  } else if (scene.cameraMovement === "dolly_push") {
    camScale = 1 + progress * 0.16;
    camTy = -progress * h * 0.02;
  } else if (scene.cameraMovement === "pan_left") {
    camScale = 1.08;
    camTx = (0.5 - progress) * w * 0.05;
  } else if (scene.cameraMovement === "pan_right") {
    camScale = 1.08;
    camTx = (progress - 0.5) * w * 0.05;
  } else if (scene.cameraMovement === "rotate_tilt") {
    camScale = 1.08;
    camRot = (progress - 0.5) * 0.04;
  }

  ctx.translate(w / 2 + camTx, h / 2 + camTy);
  ctx.rotate(camRot);
  ctx.scale(camScale, camScale);
  ctx.translate(-w / 2, -h / 2);

  drawStyleBackdrop(ctx, w, h, style, totalProjectTimeSec, project.animationIntensity, uploadedImg);

  const groundY = h * Math.max(0.62, Math.min(0.86, scene.charPosY || 0.78));
  const unit = Math.min(w, h) * 0.24;

  const speakerChar =
    project.characters.find((c) => c.id === scene.speakerCharId || c.name === scene.speakerName) ??
    project.characters[0];

  const secondaryChars = project.characters.filter((c) => c.id !== speakerChar?.id).slice(0, 1);
  secondaryChars.forEach((secChar) => {
    const sx = scene.charPosX > 0.5 ? w * 0.22 : w * 0.78;
    drawCartoonCharacter(ctx, secChar, style, sx, groundY, unit, { ...scene, action: "idle", expression: "calm" }, totalProjectTimeSec, false, false);
  });

  if (speakerChar) {
    drawCartoonCharacter(
      ctx,
      speakerChar,
      style,
      w * (scene.charPosX || 0.5),
      groundY,
      unit,
      scene,
      totalProjectTimeSec,
      isSpeaking,
      true
    );
  }

  applyLightingTint(ctx, w, h, project.lightingMode);
  ctx.restore();

  if (style.id === "cinematic_story") {
    const barH = h * 0.065;
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, w, barH);
    ctx.fillRect(0, h - barH, w, barH);
  }

  // Animated kinetic title overlay (uses Story Language RTL/LTR)
  ctx.save();
  const isStoryRtl = storyLangMeta.rtl;
  const textEntry = Math.min(1, sceneTimeSec / 0.45);
  ctx.globalAlpha = textEntry;
  ctx.direction = isStoryRtl ? "rtl" : "ltr";

  const badgeTitle = scene.overlayText?.trim() || scene.title;
  if (badgeTitle) {
    const padX = w * 0.032;
    const padY = style.id === "cinematic_story" ? h * 0.085 : h * 0.045;
    const fontSize = Math.max(14, Math.round(h * 0.036));
    ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    const measuredW = Math.min(w * 0.78, ctx.measureText(badgeTitle).width + w * 0.045);
    const boxX = isStoryRtl ? w - padX - measuredW : padX;
    ctx.fillStyle = style.isPaperOrBoard ? "rgba(15, 23, 42, 0.88)" : "rgba(2, 6, 23, 0.74)";
    ctx.beginPath();
    ctx.roundRect(boxX, padY, measuredW, fontSize * 1.75, 10);
    ctx.fill();

    ctx.fillStyle = "#F8FAFC";
    ctx.textAlign = isStoryRtl ? "right" : "left";
    ctx.textBaseline = "middle";
    ctx.fillText(badgeTitle, isStoryRtl ? boxX + measuredW - w * 0.02 : boxX + w * 0.02, padY + fontSize * 0.88, measuredW - w * 0.035);
  }

  ctx.direction = "ltr";
  const scTag = `${scene.sceneNumber} / ${project.scenes.length}`;
  ctx.font = `700 ${Math.max(11, Math.round(h * 0.024))}px ui-monospace, monospace`;
  const tagW = ctx.measureText(scTag).width + 20;
  const tagX = isStoryRtl ? w * 0.032 : w - w * 0.032 - tagW;
  const tagY = style.id === "cinematic_story" ? h * 0.085 : h * 0.045;
  ctx.fillStyle = "rgba(15, 23, 42, 0.76)";
  ctx.beginPath();
  ctx.roundRect(tagX, tagY, tagW, Math.max(24, h * 0.045), 6);
  ctx.fill();
  ctx.fillStyle = style.accent;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(scTag, tagX + tagW / 2, tagY + Math.max(12, h * 0.0225));
  ctx.restore();

  // Bottom subtitles bar (uses independent Subtitle Language RTL/LTR!)
  const subtitleText = (scene.dialogue || scene.narration || "").trim();
  if (showSubtitles && subtitleText) {
    ctx.save();
    ctx.direction = subLangMeta.rtl ? "rtl" : "ltr";
    const subSize = Math.max(13, Math.round(h * 0.032));
    ctx.font = `600 ${subSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    const fullLine = `${scene.speakerName}: ${subtitleText}`;
    const maxLineW = w * 0.84;

    const words = fullLine.split(/\s+/);
    const lines: string[] = [];
    let current = "";
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxLineW && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    const shownLines = lines.slice(0, 2);

    const boxH = shownLines.length * (subSize * 1.35) + subSize * 0.75;
    const boxY = h - boxH - (style.id === "cinematic_story" ? h * 0.08 : h * 0.035);
    const widest = Math.min(w * 0.9, Math.max(...shownLines.map((l) => ctx.measureText(l).width)) + 40);
    const boxX = (w - widest) / 2;

    ctx.fillStyle = "rgba(2, 6, 23, 0.82)";
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, widest, boxH, 10);
    ctx.fill();

    ctx.fillStyle = "#F8FAFC";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    shownLines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, boxY + subSize * 0.95 + idx * (subSize * 1.35));
    });
    ctx.restore();
  }

  // Transition veil (fade / iris / slide_left / wipe_mask / morph)
  const fadeDur = 0.4;
  if (sceneTimeSec < fadeDur) {
    const k = 1 - sceneTimeSec / fadeDur;
    ctx.save();
    if (scene.transition === "iris") {
      ctx.fillStyle = "#020617";
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.arc(w / 2, h / 2, Math.max(w, h) * (1 - k) * 0.75, 0, Math.PI * 2, true);
      ctx.fill();
    } else if (scene.transition === "slide_left" || scene.transition === "wipe_mask") {
      ctx.fillStyle = `rgba(2, 6, 23, ${k * 0.88})`;
      ctx.fillRect(0, 0, w * k, h);
    } else {
      ctx.fillStyle = `rgba(2, 6, 23, ${k * 0.92})`;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }
}

export function renderStyleThumbnail(canvas: HTMLCanvasElement, style: CartoonStyleDef) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  drawStyleBackdrop(ctx, w, h, style, 1.2, 1.0, null);

  const demoChar: StoryMotionCharacter = {
    id: "preview",
    name: "",
    role: "Hero",
    personality: "",
    voiceRole: "pro_narrator",
    voiceId: "en-US-BrianMultilingualNeural",
    skinTone: "#F2C49B",
    hairColor: "#1E293B",
    outfitColor: style.accent === "#FACC15" ? "#2563EB" : "#0EA5E9",
    accentColor: style.accent,
    posX: 0.5,
  };
  const demoScene: StoryMotionScene = {
    id: "prev",
    sceneNumber: 1,
    title: style.nameEn,
    durationSec: 5,
    visualDescription: "",
    visualPrompt: "",
    backgroundDesc: "",
    cameraAngle: "wide",
    cameraMovement: "static",
    animationInstructions: "",
    speakerName: "",
    speakerCharId: "preview",
    dialogue: "",
    narration: "",
    overlayText: "",
    sfx: "",
    musicMood: "cinematic",
    transition: style.transitionDefault,
    charPosX: 0.5,
    charPosY: 0.78,
    charScale: 1.05,
    expression: "happy",
    action: "point",
  };
  drawCartoonCharacter(ctx, demoChar, style, w * 0.5, h * 0.82, Math.min(w, h) * 0.25, demoScene, 1.2, false, true);
}

// ═══════════════════════════════════════════════════════════════════════════
// WebAudio Mixer: Neural TTS Clips + External Audio Sync + BGM & SFX
// ═══════════════════════════════════════════════════════════════════════════

export class StoryMotionAudioMixer {
  private ctx: AudioContext | null = null;
  private dest: MediaStreamAudioDestinationNode | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private bgmTimer: number | null = null;
  private activeNodes: AudioNode[] = [];
  private currentVoiceSource: AudioBufferSourceNode | null = null;
  private externalAudioBuffer: AudioBuffer | null = null;
  private externalAudioSource: AudioBufferSourceNode | null = null;

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 1;
      this.masterGain.connect(this.ctx.destination);
      this.dest = this.ctx.createMediaStreamDestination();
      this.masterGain.connect(this.dest);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.22;
      this.bgmGain.connect(this.masterGain);
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  getStream(): MediaStream | null {
    this.ensureContext();
    return this.dest?.stream ?? null;
  }

  async loadExternalAudioFile(file: File): Promise<{ durationSec: number; name: string }> {
    const ctx = this.ensureContext();
    const buf = await file.arrayBuffer();
    const decoded = await ctx.decodeAudioData(buf);
    this.externalAudioBuffer = decoded;
    return { durationSec: decoded.duration, name: file.name };
  }

  hasExternalAudio(): boolean {
    return this.externalAudioBuffer !== null;
  }

  clearExternalAudio() {
    this.externalAudioBuffer = null;
  }

  async decodeBase64Audio(base64: string): Promise<AudioBuffer | null> {
    try {
      const ctx = this.ensureContext();
      const bin = atob(base64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return await ctx.decodeAudioData(bytes.buffer.slice(0));
    } catch {
      return null;
    }
  }

  stopVoice() {
    if (this.currentVoiceSource) {
      try {
        this.currentVoiceSource.stop();
      } catch {
        // ignore already stopped source
      }
      this.currentVoiceSource = null;
    }
  }

  playDecodedBuffer(buffer: AudioBuffer, volume = 0.95): Promise<void> {
    return new Promise((resolve) => {
      const ctx = this.ensureContext();
      if (!this.masterGain) {
        resolve();
        return;
      }
      this.stopVoice();
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const g = ctx.createGain();
      g.gain.value = Math.max(0, Math.min(1.2, volume));
      src.connect(g);
      g.connect(this.masterGain);
      this.currentVoiceSource = src;
      this.activeNodes.push(src);
      src.onended = () => {
        if (this.currentVoiceSource === src) this.currentVoiceSource = null;
        resolve();
      };
      src.start();
    });
  }

  startBackgroundTrack(
    mood: StoryMotionProject["bgmSettings"]["mood"],
    volume: number,
    enabled: boolean,
    startOffsetSec = 0
  ) {
    this.stopBackgroundTrack();
    const ctx = this.ensureContext();
    if (!enabled || !this.bgmGain) return;
    this.bgmGain.gain.value = Math.max(0.02, Math.min(0.8, volume));

    if (this.externalAudioBuffer && this.masterGain) {
      const src = ctx.createBufferSource();
      src.buffer = this.externalAudioBuffer;
      src.loop = true;
      src.connect(this.bgmGain);
      const safeOffset = startOffsetSec % Math.max(0.1, this.externalAudioBuffer.duration);
      src.start(0, safeOffset);
      this.externalAudioSource = src;
      return;
    }

    const scales: Record<string, number[]> = {
      cinematic: [220, 261.63, 329.63, 392, 440],
      upbeat: [261.63, 329.63, 392, 523.25, 440],
      calm: [196, 246.94, 293.66, 392],
      action: [146.83, 220, 293.66, 349.23],
      mystery: [174.61, 207.65, 261.63, 311.13],
    };
    const notes = scales[mood] ?? scales.cinematic;
    let step = 0;

    const triggerNote = () => {
      if (!this.ctx || !this.bgmGain) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = mood === "action" ? "triangle" : "sine";
      osc.frequency.value = notes[step % notes.length];
      step++;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);
      osc.connect(gain);
      gain.connect(this.bgmGain);
      osc.start(now);
      osc.stop(now + 1.4);
    };

    triggerNote();
    this.bgmTimer = window.setInterval(triggerNote, 900);
  }

  playSfx(sfxName: string) {
    const ctx = this.ensureContext();
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = sfxName.includes("whoosh") ? "triangle" : "sine";
    const startFreq = sfxName.includes("spark") ? 660 : sfxName.includes("success") ? 523 : 440;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(startFreq * 1.45, now + 0.18);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  stopBackgroundTrack() {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.externalAudioSource) {
      try {
        this.externalAudioSource.stop();
      } catch {
        // ignore stopped source
      }
      this.externalAudioSource = null;
    }
  }

  stopAll() {
    this.stopVoice();
    this.stopBackgroundTrack();
    for (const node of this.activeNodes) {
      if ("stop" in node && typeof (node as AudioBufferSourceNode).stop === "function") {
        try {
          (node as AudioBufferSourceNode).stop();
        } catch {
          // ignore
        }
      }
    }
    this.activeNodes = [];
  }
}
