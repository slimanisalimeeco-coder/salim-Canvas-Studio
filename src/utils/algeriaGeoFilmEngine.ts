import {
  ALGERIA_BORDER_POLY,
  ALGERIA_CITIES,
  ALGERIA_TERRAIN_RINGS,
  FILM_SCENES,
  FILM_TOTAL_DURATION_SEC,
  FilmSceneDef,
  GeoPoint,
  SEVEN_AI_AGENTS,
  STRATEGIC_SECTORS,
} from "./algeriaGeoData";

export type FilmLanguage = "en" | "ar" | "fr";

export interface FilmRenderOptions {
  timeSec: number;
  width: number;
  height: number;
  lang: FilmLanguage;
  activeSceneOverride?: number | null;
}

interface ProjectedPoint {
  x: number;
  y: number;
  depth: number;
  scale: number;
}

interface BlendedCam {
  pitch: number;
  yaw: number;
  zoom: number;
  panX: number;
  panY: number;
  extrusion: number;
}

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

function easeOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

/** Find current scene & blended camera across smooth 1.4s transitions */
export function getFilmStateAtTime(timeSec: number): {
  scene: FilmSceneDef;
  sceneIdx: number;
  sceneLocalSec: number;
  sceneProgress: number;
  cam: BlendedCam;
} {
  const t = clamp(timeSec, 0, FILM_TOTAL_DURATION_SEC);
  let idx = FILM_SCENES.findIndex((s) => t >= s.startSec && t < s.endSec);
  if (idx < 0) idx = FILM_SCENES.length - 1;
  const scene = FILM_SCENES[idx];
  const dur = Math.max(0.1, scene.endSec - scene.startSec);
  const localSec = clamp(t - scene.startSec, 0, dur);
  const progress = clamp(localSec / dur, 0, 1);

  // Smoothly interpolate camera from previous scene over first 1.5s of current scene
  const blendWindow = 1.5;
  const prev = FILM_SCENES[Math.max(0, idx - 1)];
  const blendT = idx === 0 ? 1 : easeInOutCubic(clamp(localSec / blendWindow, 0, 1));

  // Subtle living orbital drift inside every scene so motion is continuously fluid
  const driftYaw = Math.sin(t * 0.24) * 0.045;
  const driftPitch = Math.cos(t * 0.19) * 0.02;

  const cam: BlendedCam = {
    pitch: lerp(prev.camPitch, scene.camPitch, blendT) + driftPitch,
    yaw: lerp(prev.camYaw, scene.camYaw, blendT) + driftYaw,
    zoom: lerp(prev.camZoom, scene.camZoom, blendT),
    panX: lerp(prev.camPanX, scene.camPanX, blendT),
    panY: lerp(prev.camPanY, scene.camPanY, blendT),
    extrusion: lerp(prev.extrusion, scene.extrusion, blendT),
  };

  return { scene, sceneIdx: idx, sceneLocalSec: localSec, sceneProgress: progress, cam };
}

/** 3D Perspective Projection for Algeria lon/lat coordinates */
function projectGeo3D(
  lon: number,
  lat: number,
  elev: number,
  cam: BlendedCam,
  w: number,
  h: number
): ProjectedPoint {
  // Geographic centroid of Algeria ~ (2.6°E, 28.0°N)
  const centerLon = 2.6;
  const centerLat = 28.1;
  const cosLat = Math.cos((centerLat * Math.PI) / 180);

  // Normalized map space (-1..+1 roughly)
  const nx = ((lon - centerLon) * cosLat) / 10.2;
  const ny = -(lat - centerLat) / 9.8; // North up -> negative Y before pitch
  const nz = elev * 0.26 * cam.extrusion;

  // Rotate around Z (yaw)
  const cy = Math.cos(cam.yaw);
  const sy = Math.sin(cam.yaw);
  const rx = nx * cy - ny * sy;
  const ry = nx * sy + ny * cy;

  // Tilt around X (pitch): 0 = top-down, ~0.8 = dramatic tilted 3D table
  const cp = Math.cos(cam.pitch);
  const sp = Math.sin(cam.pitch);
  const ty = ry * cp - nz * sp;
  const tz = ry * sp + nz * cp;

  // Perspective camera distance
  const fov = 3.1;
  const persp = fov / Math.max(0.85, fov + tz * 0.65);

  const baseScale = Math.min(w, h) * 0.36 * cam.zoom;
  const px = w * (0.5 + cam.panX) + rx * baseScale * persp;
  const py = h * (0.51 + cam.panY) + ty * baseScale * persp;

  return { x: px, y: py, depth: tz, scale: persp };
}

function drawRoundedRect(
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

/** Deterministic pseudo-random stars / data particles */
const DATA_PARTICLES = Array.from({ length: 240 }, (_, i) => {
  const a = (i * 137.508) % 360;
  const r = ((i * 73) % 100) / 100;
  const s = ((i * 29) % 100) / 100;
  return {
    lon: -8.5 + ((i * 1.73) % 20.2),
    lat: 19.2 + ((i * 1.19) % 17.8),
    phase: (a * Math.PI) / 180,
    speed: 0.4 + r * 1.2,
    size: 1.0 + s * 2.1,
    isGold: i % 7 === 0,
  };
});

function drawPerspectiveFloorGrid(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cam: BlendedCam,
  t: number
) {
  ctx.save();
  // Deep Navy Documentary Backdrop
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.06, w * 0.5, h * 0.5, w * 0.85);
  bg.addColorStop(0, "#0A1B3D");
  bg.addColorStop(0.5, "#050D21");
  bg.addColorStop(1, "#02050D");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Perspective geographic lat/lon holographic grid on elevation z = -0.18
  ctx.lineWidth = 1;
  for (let lon = -12; lon <= 16; lon += 2) {
    ctx.strokeStyle = lon % 4 === 0 ? "rgba(0, 229, 255, 0.12)" : "rgba(37, 99, 235, 0.07)";
    ctx.beginPath();
    for (let lat = 16; lat <= 40; lat += 2) {
      const p = projectGeo3D(lon, lat, -0.35, cam, w, h);
      if (lat === 16) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }
  for (let lat = 16; lat <= 40; lat += 2) {
    ctx.strokeStyle = lat % 4 === 0 ? "rgba(0, 229, 255, 0.12)" : "rgba(37, 99, 235, 0.07)";
    ctx.beginPath();
    for (let lon = -12; lon <= 16; lon += 2) {
      const p = projectGeo3D(lon, lat, -0.35, cam, w, h);
      if (lon === -12) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }

  // Subtle ambient telemetry ring on floor
  const c0 = projectGeo3D(2.6, 28.1, -0.35, cam, w, h);
  const pulseR = Math.min(w, h) * (0.28 + ((t * 0.06) % 0.25));
  const ringAlpha = Math.max(0, 0.16 * (1 - ((t * 0.06) % 0.25) / 0.25));
  ctx.strokeStyle = `rgba(0, 229, 255, ${ringAlpha.toFixed(3)})`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(c0.x, c0.y, pulseR * 1.45, pulseR * Math.cos(cam.pitch) * 1.25, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function tracePolyPath(
  ctx: CanvasRenderingContext2D,
  pts: GeoPoint[],
  elev: number,
  cam: BlendedCam,
  w: number,
  h: number,
  fraction = 1
) {
  const maxIdx = Math.max(2, Math.floor(pts.length * clamp(fraction, 0.02, 1)));
  ctx.beginPath();
  for (let i = 0; i < maxIdx; i++) {
    const p = projectGeo3D(pts[i].lon, pts[i].lat, elev, cam, w, h);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  if (fraction >= 0.99) ctx.closePath();
}

function drawAlgeria3DMesh(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cam: BlendedCam,
  t: number,
  opts: {
    borderReveal?: number;
    emergeLift?: number;
    goldGlow?: number;
    scanBeamPct?: number | null;
    heatmapCities?: boolean;
  }
) {
  const reveal = opts.borderReveal ?? 1;
  const lift = opts.emergeLift ?? 1;
  const goldGlow = opts.goldGlow ?? 0.35;

  // 1) Ground drop shadow slab
  ctx.save();
  tracePolyPath(ctx, ALGERIA_BORDER_POLY, -0.34, cam, w, h, reveal);
  ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.14)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // 2) Multi-layer 3D vertical extrusion strata
  const strata = [0.0, 0.09 * lift, 0.18 * lift];
  strata.forEach((z, idx) => {
    ctx.save();
    tracePolyPath(ctx, ALGERIA_BORDER_POLY, z, cam, w, h, reveal);
    ctx.strokeStyle =
      idx === strata.length - 1
        ? "rgba(0, 229, 255, 0.38)"
        : "rgba(37, 99, 235, 0.22)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  });

  // Vertical wireframe ribs connecting base slab to top surface every 3 vertices
  ctx.save();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.16)";
  ctx.lineWidth = 1;
  const step = 2;
  const maxRib = Math.floor(ALGERIA_BORDER_POLY.length * reveal);
  for (let i = 0; i < maxRib; i += step) {
    const pt = ALGERIA_BORDER_POLY[i];
    const pBot = projectGeo3D(pt.lon, pt.lat, 0, cam, w, h);
    const pTop = projectGeo3D(pt.lon, pt.lat, 0.24 * lift, cam, w, h);
    ctx.beginPath();
    ctx.moveTo(pBot.x, pBot.y);
    ctx.lineTo(pTop.x, pTop.y);
    ctx.stroke();
  }
  ctx.restore();

  // 3) Top extruded Algeria map body
  const topElev = 0.24 * lift;
  ctx.save();
  tracePolyPath(ctx, ALGERIA_BORDER_POLY, topElev, cam, w, h, reveal);
  const topCenter = projectGeo3D(2.6, 29.0, topElev, cam, w, h);
  const fillGrad = ctx.createRadialGradient(
    topCenter.x,
    topCenter.y,
    w * 0.02,
    topCenter.x,
    topCenter.y,
    w * 0.38
  );
  fillGrad.addColorStop(0, "rgba(18, 68, 128, 0.78)");
  fillGrad.addColorStop(0.6, "rgba(9, 32, 74, 0.74)");
  fillGrad.addColorStop(1, "rgba(5, 18, 46, 0.82)");
  ctx.fillStyle = fillGrad;
  ctx.fill();

  // Glowing outer rim (cyan + subtle gold sheen)
  ctx.shadowColor = goldGlow > 0.6 ? "#F5C451" : "#00E5FF";
  ctx.shadowBlur = 18;
  ctx.strokeStyle = goldGlow > 0.6 ? "rgba(245, 196, 81, 0.95)" : "rgba(0, 229, 255, 0.92)";
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Inner sharp accent border
  ctx.strokeStyle = `rgba(245, 196, 81, ${(0.25 + goldGlow * 0.55).toFixed(2)})`;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // 4) Topographic elevation rings (Tell Atlas, High Plateaus, Hoggar)
  ALGERIA_TERRAIN_RINGS.forEach((ring, ri) => {
    ctx.save();
    const ringZ = topElev + ring.elev * 0.32 * lift;
    tracePolyPath(ctx, ring.points, ringZ, cam, w, h, reveal);
    ctx.fillStyle = ri === 2 ? "rgba(245, 196, 81, 0.09)" : "rgba(0, 229, 255, 0.08)";
    ctx.fill();
    ctx.strokeStyle = ri === 2 ? "rgba(245, 196, 81, 0.42)" : "rgba(56, 189, 248, 0.40)";
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.restore();
  });

  // 5) Optional spatial volumetric laser scanline sweeping North -> South
  if (opts.scanBeamPct !== null && opts.scanBeamPct !== undefined) {
    const scanLat = lerp(37.2, 19.0, opts.scanBeamPct % 1);
    const leftP = projectGeo3D(-9.2, scanLat, topElev + 0.04, cam, w, h);
    const rightP = projectGeo3D(12.2, scanLat, topElev + 0.04, cam, w, h);
    ctx.save();
    ctx.shadowColor = "#00E5FF";
    ctx.shadowBlur = 14;
    ctx.strokeStyle = "rgba(0, 229, 255, 0.85)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(leftP.x, leftP.y);
    ctx.lineTo(rightP.x, rightP.y);
    ctx.stroke();
    ctx.restore();
  }

  // 6) Optional Spatial Heatmap Plumes around major cities
  if (opts.heatmapCities) {
    ALGERIA_CITIES.forEach((c, idx) => {
      const p = projectGeo3D(c.lon, c.lat, topElev + c.elev * 0.25, cam, w, h);
      const pulse = 1 + 0.14 * Math.sin(t * 2.4 + idx);
      const r = (22 + c.populationM * 9) * p.scale * pulse * cam.zoom;
      const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r);
      if (c.riskScore > 0.45) {
        g.addColorStop(0, "rgba(251, 113, 133, 0.65)");
        g.addColorStop(0.5, "rgba(245, 158, 11, 0.28)");
        g.addColorStop(1, "rgba(245, 158, 11, 0)");
      } else {
        g.addColorStop(0, "rgba(0, 229, 255, 0.65)");
        g.addColorStop(0.5, "rgba(37, 99, 235, 0.26)");
        g.addColorStop(1, "rgba(37, 99, 235, 0)");
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

function drawCityNodes(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cam: BlendedCam,
  t: number,
  lift = 1,
  highlightIds?: Set<string>,
  showLabels = true
) {
  const topElev = 0.24 * lift;
  ALGERIA_CITIES.forEach((city, idx) => {
    const isHot = highlightIds ? highlightIds.has(city.id) : city.id === "algiers" || city.id === "oran" || city.id === "tamanrasset" || city.id === "ouargla" || city.id === "constantine";
    const baseP = projectGeo3D(city.lon, city.lat, topElev, cam, w, h);
    const tipZ = topElev + (isHot ? 0.32 : 0.14) * lift;
    const tipP = projectGeo3D(city.lon, city.lat, tipZ, cam, w, h);

    ctx.save();
    // Vertical glowing data pillar
    ctx.strokeStyle = isHot ? "rgba(245, 196, 81, 0.88)" : "rgba(0, 229, 255, 0.52)";
    ctx.lineWidth = isHot ? 2.1 : 1.2;
    ctx.beginPath();
    ctx.moveTo(baseP.x, baseP.y);
    ctx.lineTo(tipP.x, tipP.y);
    ctx.stroke();

    // Pulse beacon ring at base
    const rPulse = 4 + ((t * 14 + idx * 5) % 14);
    ctx.strokeStyle = isHot
      ? `rgba(245, 196, 81, ${Math.max(0, 0.7 - rPulse / 24).toFixed(2)})`
      : `rgba(0, 229, 255, ${Math.max(0, 0.45 - rPulse / 24).toFixed(2)})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(baseP.x, baseP.y, rPulse, rPulse * 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Core glowing node
    ctx.fillStyle = isHot ? "#FFD166" : "#00E5FF";
    ctx.beginPath();
    ctx.arc(tipP.x, tipP.y, isHot ? 4.4 : 2.6, 0, Math.PI * 2);
    ctx.fill();

    if (showLabels && (isHot || idx < 8)) {
      ctx.font = `600 ${Math.round(w * 0.0085)}px "Outfit", sans-serif`;
      ctx.fillStyle = isHot ? "#FDE68A" : "rgba(203, 213, 225, 0.86)";
      ctx.textAlign = "left";
      ctx.fillText(city.nameEn, tipP.x + 8, tipP.y + 3);
    }
    ctx.restore();
  });
}

function drawDataParticles(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cam: BlendedCam,
  t: number,
  convergePct = 0
) {
  ctx.save();
  DATA_PARTICLES.forEach((pt, idx) => {
    const floatZ = 0.28 + Math.sin(t * pt.speed + pt.phase) * 0.35 + (1 - convergePct) * 0.85;
    const p = projectGeo3D(pt.lon, pt.lat, floatZ, cam, w, h);
    if (p.x < -30 || p.x > w + 30 || p.y < -30 || p.y > h + 30) return;
    const alpha = 0.28 + 0.55 * Math.abs(Math.sin(t * pt.speed + idx));
    ctx.fillStyle = pt.isGold
      ? `rgba(245, 196, 81, ${alpha.toFixed(2)})`
      : `rgba(0, 229, 255, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, pt.size * clamp(p.scale, 0.6, 1.5), 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

/** Curved glowing telemetry arc with moving packet bead */
function drawTelemetryArc(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  t: number,
  speed = 0.65,
  arcLift = 80
) {
  const mx = (x1 + x2) * 0.5;
  const my = (y1 + y2) * 0.5 - arcLift;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.34;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx, my, x2, y2);
  ctx.stroke();

  // Animated packet bead along curve
  const u = (t * speed) % 1;
  const bx = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2;
  const by = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2;
  ctx.globalAlpha = 0.95;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ═══════════════════════════════════════════════════════════════════════════
// SCENE-SPECIFIC OVERLAY CHOREOGRAPHERS (Scenes 1 – 9)
// ═══════════════════════════════════════════════════════════════════════════

function renderScene1DigitalTransformation(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cam: BlendedCam,
  t: number,
  localSec: number,
  progress: number
) {
  const emerge = easeOutCubic(clamp(localSec / 3.2, 0, 1));
  const borderReveal = easeOutCubic(clamp(localSec / 2.6, 0, 1));
  drawDataParticles(ctx, w, h, cam, t, emerge);
  drawAlgeria3DMesh(ctx, w, h, cam, t, {
    borderReveal,
    emergeLift: emerge,
    goldGlow: 0.45,
    scanBeamPct: (t * 0.28) % 1,
  });
  if (localSec > 1.8) {
    drawCityNodes(ctx, w, h, cam, t, emerge, undefined, localSec > 3.2);
  }

  // Hero Kinetic Film Title Lockup
  const titleAlpha = easeOutCubic(clamp((localSec - 1.0) / 1.5, 0, 1));
  ctx.save();
  ctx.globalAlpha = titleAlpha;
  ctx.textAlign = "left";
  const padX = w * 0.055;
  const baseY = h * 0.20;

  ctx.fillStyle = "#00E5FF";
  ctx.font = `600 ${Math.round(w * 0.0115)}px "JetBrains Mono", monospace`;
  ctx.fillText("NATIONAL GEOSPATIAL PLATFORM · HORIZON 2030", padX, baseY - h * 0.045);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = `700 ${Math.round(w * 0.042)}px "Outfit", sans-serif`;
  ctx.fillText("GIS MAP", padX, baseY + h * 0.01);

  ctx.fillStyle = "#F5C451";
  ctx.font = `600 ${Math.round(w * 0.018)}px "Outfit", sans-serif`;
  ctx.fillText("GEO-INTELLIGENCE FOR ALGERIA", padX, baseY + h * 0.052);

  // Subtle animated divider line
  const lineW = w * 0.26 * easeOutCubic(clamp((localSec - 1.6) / 1.2, 0, 1));
  ctx.fillStyle = "rgba(0, 229, 255, 0.75)";
  ctx.fillRect(padX, baseY + h * 0.072, lineW, 2);

  ctx.fillStyle = "#CBD5E1";
  ctx.font = `500 ${Math.round(w * 0.0125)}px "JetBrains Mono", monospace`;
  ctx.fillText("AI + GIS + QUANTITATIVE FORECASTING", padX, baseY + h * 0.105);

  // Clean territorial stats lower-left
  if (progress > 0.35) {
    const subA = easeOutCubic(clamp((progress - 0.35) / 0.25, 0, 1));
    ctx.globalAlpha = subA;
    ctx.fillStyle = "rgba(148, 163, 184, 0.9)";
    ctx.font = `500 ${Math.round(w * 0.0105)}px "JetBrains Mono", monospace`;
    ctx.fillText("58 WILAYAS  ·  2,381,741 KM²  ·  REAL-TIME FORECASTING", padX, h * 0.80);
  }
  ctx.restore();
}

function renderScene2NationalDataNetwork(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cam: BlendedCam,
  t: number,
  localSec: number
) {
  drawDataParticles(ctx, w, h, cam, t, 1);
  drawAlgeria3DMesh(ctx, w, h, cam, t, {
    borderReveal: 1,
    emergeLift: 1,
    goldGlow: 0.35,
    scanBeamPct: (t * 0.36) % 1,
  });
  drawCityNodes(ctx, w, h, cam, t, 1, undefined, true);

  // Orbiting Satellite Arcs above Algeria
  const hub = projectGeo3D(2.8, 30.2, 0.42, cam, w, h);
  ctx.save();
  const satAngle = t * 0.65;
  const satX = hub.x + Math.cos(satAngle) * w * 0.23;
  const satY = hub.y - h * 0.28 + Math.sin(satAngle) * h * 0.06;

  // Satellite orbit ellipse
  ctx.strokeStyle = "rgba(0, 229, 255, 0.26)";
  ctx.setLineDash([6, 6]);
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(hub.x, hub.y - h * 0.28, w * 0.23, h * 0.06, -0.09, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Scanning beam cone from satellite down onto Algeria
  const groundScan = projectGeo3D(2.8 + Math.cos(satAngle) * 4.5, 29.0 + Math.sin(satAngle) * 3.0, 0.24, cam, w, h);
  const coneGrad = ctx.createLinearGradient(satX, satY, groundScan.x, groundScan.y);
  coneGrad.addColorStop(0, "rgba(0, 229, 255, 0.55)");
  coneGrad.addColorStop(1, "rgba(0, 229, 255, 0.04)");
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(satX, satY);
  ctx.lineTo(groundScan.x - 36, groundScan.y);
  ctx.lineTo(groundScan.x + 36, groundScan.y);
  ctx.closePath();
  ctx.fill();

  // Satellite icon marker
  ctx.fillStyle = "#F5C451";
  ctx.fillRect(satX - 10, satY - 3, 20, 6);
  ctx.fillStyle = "#00E5FF";
  ctx.fillRect(satX - 4, satY - 6, 8, 12);
  ctx.font = `600 ${Math.round(w * 0.0085)}px "JetBrains Mono", monospace`;
  ctx.fillStyle = "#E2E8F0";
  ctx.fillText("ALSAT-2 / SENTINEL-2", satX + 14, satY + 3);
  ctx.restore();

  // 5 Flowing Data Pillars converging into Algeria Central Hub
  const streams = [
    { label: "STATISTICAL CENSUS", sub: "58 Wilayas · ONS", x: w * 0.12, y: h * 0.28, color: "#00E5FF" },
    { label: "MACRO-ECONOMIC", sub: "GDP · Trade · Credit", x: w * 0.12, y: h * 0.50, color: "#F5C451" },
    { label: "ENVIRONMENTAL", sub: "Rainfall · Dams · Soil", x: w * 0.12, y: h * 0.72, color: "#34D399" },
    { label: "SATELLITE TELEMETRY", sub: "NDVI · Nightlight · SAR", x: w * 0.88, y: h * 0.34, color: "#38BDF8" },
    { label: "GEOGRAPHIC GIS", sub: "Parcels · Cadastre · Grid", x: w * 0.88, y: h * 0.62, color: "#A78BFA" },
  ];

  const cardW = w * 0.17;
  const cardH = h * 0.078;
  streams.forEach((st, idx) => {
    const enter = easeOutCubic(clamp((localSec - idx * 0.35) / 0.9, 0, 1));
    ctx.save();
    ctx.globalAlpha = enter;
    const isLeft = st.x < w * 0.5;
    const cx = isLeft ? st.x : st.x - cardW;
    const cy = st.y - cardH / 2;
    drawRoundedRect(ctx, cx, cy, cardW, cardH, 8);
    ctx.fillStyle = "rgba(7, 17, 36, 0.84)";
    ctx.fill();
    ctx.strokeStyle = st.color;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.fillStyle = st.color;
    ctx.font = `700 ${Math.round(w * 0.0092)}px "Outfit", sans-serif`;
    ctx.fillText(st.label, cx + 14, cy + cardH * 0.44);
    ctx.fillStyle = "#94A3B8";
    ctx.font = `400 ${Math.round(w * 0.0082)}px "JetBrains Mono", monospace`;
    ctx.fillText(st.sub, cx + 14, cy + cardH * 0.76);
    ctx.restore();

    const anchorX = isLeft ? cx + cardW : cx;
    const anchorY = st.y;
    drawTelemetryArc(ctx, anchorX, anchorY, hub.x, hub.y, st.color, t + idx * 0.4, 0.55, 65);
  });

  // Glowing platform fusion hub halo
  ctx.save();
  ctx.shadowColor = "#00E5FF";
  ctx.shadowBlur = 24;
  ctx.strokeStyle = "#F5C451";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(hub.x, hub.y, 14 + Math.sin(t * 4) * 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function renderScene3AIAgents(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cam: BlendedCam,
  t: number,
  localSec: number
) {
  drawDataParticles(ctx, w, h, cam, t, 1);
  drawAlgeria3DMesh(ctx, w, h, cam, t, {
    borderReveal: 1,
    emergeLift: 1,
    goldGlow: 0.4,
    scanBeamPct: null,
  });
  drawCityNodes(ctx, w, h, cam, t, 1, undefined, false);

  const hub = projectGeo3D(2.6, 28.5, 0.35, cam, w, h);
  const rx = w * 0.35;
  const ry = h * 0.30;

  // Holographic orbital ellipse connecting all 7 agents
  ctx.save();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.25)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.48, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  SEVEN_AI_AGENTS.forEach((ag, idx) => {
    const enter = easeOutCubic(clamp((localSec - idx * 0.38) / 0.8, 0, 1));
    const angle = -Math.PI / 2 + (idx / SEVEN_AI_AGENTS.length) * Math.PI * 2 + t * 0.08;
    const ax = w * 0.5 + Math.cos(angle) * rx;
    const ay = h * 0.48 + Math.sin(angle) * ry;

    // Interconnected neural beam to Algeria hub
    drawTelemetryArc(ctx, ax, ay, hub.x, hub.y, ag.color, t + idx * 0.31, 0.72, 42);

    // Holographic Agent Interface Card
    const cardW = w * 0.165;
    const cardH = h * 0.088;
    const cx = ax - cardW / 2;
    const cy = ay - cardH / 2;
    ctx.save();
    ctx.globalAlpha = enter;
    drawRoundedRect(ctx, cx, cy, cardW, cardH, 8);
    ctx.fillStyle = "rgba(4, 11, 26, 0.88)";
    ctx.fill();
    ctx.strokeStyle = ag.color;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = ag.color;
    ctx.font = `700 ${Math.round(w * 0.0085)}px "JetBrains Mono", monospace`;
    ctx.fillText(`${ag.code} · ${Math.round(ag.confidence * 100)}%`, cx + 12, cy + cardH * 0.32);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 ${Math.round(w * 0.0098)}px "Outfit", sans-serif`;
    ctx.fillText(ag.nameEn, cx + 12, cy + cardH * 0.62);

    ctx.fillStyle = "#94A3B8";
    ctx.font = `400 ${Math.round(w * 0.0076)}px "JetBrains Mono", monospace`;
    ctx.fillText(ag.domainEn.slice(0, 31), cx + 12, cy + cardH * 0.86);
    ctx.restore();
  });
}

function renderScene4QuantitativeForecasting(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cam: BlendedCam,
  t: number,
  localSec: number
) {
  drawDataParticles(ctx, w, h, cam, t, 1);
  drawAlgeria3DMesh(ctx, w, h, cam, t, {
    borderReveal: 1,
    emergeLift: 0.9,
    goldGlow: 0.45,
    scanBeamPct: (t * 0.22) % 1,
  });
  drawCityNodes(ctx, w, h, cam, t, 0.9, new Set(["algiers", "oran", "ouargla", "tindouf"]), false);

  // Right-side Quantitative Analytics Holographic Console
  const panelX = w * 0.48;
  const panelY = h * 0.14;
  const panelW = w * 0.47;
  const panelH = h * 0.70;
  const reveal = easeOutCubic(clamp(localSec / 1.4, 0, 1));

  ctx.save();
  ctx.globalAlpha = reveal;
  drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 12);
  ctx.fillStyle = "rgba(4, 11, 26, 0.86)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Header & Equations Row
  ctx.fillStyle = "#00E5FF";
  ctx.font = `600 ${Math.round(w * 0.0098)}px "JetBrains Mono", monospace`;
  ctx.fillText("QUANTITATIVE ENGINE · REGRESSION + ARIMA(2,1,2) + MONTE CARLO", panelX + 24, panelY + 34);

  const eqs = [
    "OLS Spatial:  Y_i = β₀ + β₁·X_i + ρ·W·Y + ε_i   (R² = 0.942)",
    "ARIMA(2,1,2): φ(B)(1 - B) y_t = θ(B) ε_t   (AIC = 118.4)",
    "Monte Carlo:  E[S_2030] = (1/N) Σ_{k=1}^{10000} S_T^{(k)}",
  ];
  eqs.forEach((eq, i) => {
    const eqA = easeOutCubic(clamp((localSec - 0.5 - i * 0.45) / 0.8, 0, 1));
    ctx.save();
    ctx.globalAlpha = eqA;
    ctx.fillStyle = i === 2 ? "#F5C451" : "#E2E8F0";
    ctx.font = `500 ${Math.round(w * 0.0102)}px "JetBrains Mono", monospace`;
    ctx.fillText(eq, panelX + 24, panelY + 68 + i * 28);
    ctx.restore();
  });

  // Top-right mini OLS Regression Scatter + Fitted Line
  const regX = panelX + 24;
  const regY = panelY + 172;
  const regW = panelW * 0.43;
  const regH = panelH * 0.30;
  ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
  ctx.strokeRect(regX, regY, regW, regH);
  ctx.fillStyle = "#94A3B8";
  ctx.font = `600 ${Math.round(w * 0.0082)}px "JetBrains Mono", monospace`;
  ctx.fillText("SPATIAL REGRESSION FIT", regX + 10, regY + 18);

  const regProgress = easeOutCubic(clamp((localSec - 1.4) / 2.2, 0, 1));
  for (let i = 0; i < 22; i++) {
    const px = regX + 18 + (i / 21) * (regW - 36);
    const jitter = Math.sin(i * 3.7) * 18;
    const py = regY + regH - 22 - (i / 21) * (regH - 52) + jitter;
    ctx.fillStyle = "rgba(0, 229, 255, 0.85)";
    ctx.beginPath();
    ctx.arc(px, py, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#F5C451";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(regX + 18, regY + regH - 24);
  ctx.lineTo(
    regX + 18 + (regW - 36) * regProgress,
    regY + regH - 24 - (regH - 52) * regProgress
  );
  ctx.stroke();

  // Top-right ML Feature Importance Bars
  const mlX = panelX + panelW * 0.50;
  const mlW = panelW * 0.46;
  ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
  ctx.strokeRect(mlX, regY, mlW, regH);
  ctx.fillStyle = "#94A3B8";
  ctx.fillText("XGBOOST FEATURE WEIGHTS", mlX + 10, regY + 18);
  const features = [
    { name: "NDVI Satellite", v: 0.88, c: "#34D399" },
    { name: "Hydro Balance", v: 0.76, c: "#00E5FF" },
    { name: "Rail / Ports", v: 0.68, c: "#F5C451" },
    { name: "Urban Density", v: 0.59, c: "#60A5FA" },
  ];
  features.forEach((f, fi) => {
    const barP = easeOutCubic(clamp((localSec - 1.8 - fi * 0.25) / 1.2, 0, 1));
    const fy = regY + 34 + fi * 28;
    ctx.fillStyle = "#CBD5E1";
    ctx.font = `500 ${Math.round(w * 0.0078)}px "Outfit", sans-serif`;
    ctx.fillText(f.name, mlX + 12, fy + 10);
    ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
    ctx.fillRect(mlX + 115, fy + 1, mlW - 135, 11);
    ctx.fillStyle = f.c;
    ctx.fillRect(mlX + 115, fy + 1, (mlW - 135) * f.v * barP, 11);
  });

  // Lower Main Chart: Historical ARIMA + Monte Carlo 2030 Stochastic Paths
  const mcX = panelX + 24;
  const mcY = panelY + panelH * 0.59;
  const mcW = panelW - 48;
  const mcH = panelH * 0.35;
  ctx.strokeStyle = "rgba(0, 229, 255, 0.28)";
  ctx.strokeRect(mcX, mcY, mcW, mcH);

  ctx.fillStyle = "#F5C451";
  ctx.font = `600 ${Math.round(w * 0.0086)}px "JetBrains Mono", monospace`;
  ctx.fillText("MONTE CARLO 10,000-PATH TRAJECTORY -> HORIZON 2030", mcX + 12, mcY + 20);

  const histEndX = mcX + mcW * 0.42;
  const baseStartY = mcY + mcH * 0.72;
  const splitY = mcY + mcH * 0.52;

  // Historical curve (2018 -> 2025)
  ctx.strokeStyle = "#00E5FF";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let s = 0; s <= 16; s++) {
    const u = s / 16;
    const x = lerp(mcX + 16, histEndX, u);
    const y = lerp(baseStartY, splitY, u) + Math.sin(u * 9) * 8;
    if (s === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Monte Carlo Stochastic Fan (2025 -> 2030)
  const mcProg = easeOutCubic(clamp((localSec - 2.4) / 3.4, 0, 1));
  const targetEndX = lerp(histEndX, mcX + mcW - 22, mcProg);
  for (let p = 0; p < 18; p++) {
    const bias = (p - 8.5) / 8.5;
    ctx.strokeStyle =
      Math.abs(bias) < 0.28 ? "rgba(245, 196, 81, 0.72)" : "rgba(0, 229, 255, 0.24)";
    ctx.lineWidth = Math.abs(bias) < 0.28 ? 1.8 : 1.0;
    ctx.beginPath();
    ctx.moveTo(histEndX, splitY);
    for (let s = 1; s <= 18; s++) {
      const u = s / 18;
      const x = lerp(histEndX, targetEndX, u);
      const wave = Math.sin(u * 7 + p * 1.4) * 9 * u;
      const y = splitY - u * mcH * 0.26 + bias * u * mcH * 0.28 + wave;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Year axis markers
  ctx.fillStyle = "#94A3B8";
  ctx.font = `500 ${Math.round(w * 0.008)}px "JetBrains Mono", monospace`;
  ctx.fillText("2018", mcX + 16, mcY + mcH - 8);
  ctx.fillText("2025 NOW", histEndX - 24, mcY + mcH - 8);
  ctx.fillStyle = "#F5C451";
  ctx.fillText("2030 TARGET", mcX + mcW - 92, mcY + mcH - 8);

  ctx.restore();
}

function renderScene5GisSpatialIntelligence(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cam: BlendedCam,
  t: number,
  localSec: number
) {
  drawDataParticles(ctx, w, h, cam, t, 1);
  drawAlgeria3DMesh(ctx, w, h, cam, t, {
    borderReveal: 1,
    emergeLift: 1.1,
    goldGlow: 0.35,
    scanBeamPct: (t * 0.32) % 1,
    heatmapCities: true,
  });

  // Spatial Cluster Polygons connecting Regional Growth Zones
  const clusterLinks: Array<[string, string, string]> = [
    ["oran", "algiers", "#00E5FF"],
    ["algiers", "setif", "#00E5FF"],
    ["setif", "constantine", "#00E5FF"],
    ["constantine", "annaba", "#00E5FF"],
    ["setif", "biskra", "#34D399"],
    ["biskra", "ouargla", "#F5C451"],
    ["ouargla", "ghardaia", "#F5C451"],
    ["bechar", "tindouf", "#FB7185"],
    ["adrar", "tamanrasset", "#FB7185"],
  ];

  const byId = new Map(ALGERIA_CITIES.map((c) => [c.id, c]));
  clusterLinks.forEach(([a, b, col], idx) => {
    const ca = byId.get(a);
    const cb = byId.get(b);
    if (!ca || !cb) return;
    const pa = projectGeo3D(ca.lon, ca.lat, 0.28, cam, w, h);
    const pb = projectGeo3D(cb.lon, cb.lat, 0.28, cam, w, h);
    drawTelemetryArc(ctx, pa.x, pa.y, pb.x, pb.y, col, t + idx * 0.2, 0.85, 22);
  });

  drawCityNodes(
    ctx,
    w,
    h,
    cam,
    t,
    1.1,
    new Set(["algiers", "oran", "setif", "biskra", "ouargla", "tindouf", "tamanrasset"]),
    true
  );

  // Left-side Spatial Telemetry Panel (Clusters, Hotspots, Disparities, Risk Zones)
  const enter = easeOutCubic(clamp(localSec / 1.1, 0, 1));
  const boxX = w * 0.045;
  const boxY = h * 0.16;
  const boxW = w * 0.24;
  const boxH = h * 0.56;
  ctx.save();
  ctx.globalAlpha = enter;
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 10);
  ctx.fillStyle = "rgba(4, 11, 26, 0.86)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.42)";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = "#00E5FF";
  ctx.font = `700 ${Math.round(w * 0.0095)}px "JetBrains Mono", monospace`;
  ctx.fillText("SPATIAL INTELLIGENCE · MORAN'S I", boxX + 18, boxY + 32);

  const metrics = [
    { label: "Coastal Growth Cluster", val: "I = 0.74 (High-High)", c: "#00E5FF" },
    { label: "High Plateaus Industrial Belt", val: "+5.6% Convergence", c: "#34D399" },
    { label: "Saharan Oasis & Solar Hubs", val: "High Yield Potential", c: "#F5C451" },
    { label: "Hydrological Stress Zones", val: "Steppe / Chott Alert", c: "#FB7185" },
  ];
  metrics.forEach((m, i) => {
    const my = boxY + 64 + i * 74;
    ctx.fillStyle = "#E2E8F0";
    ctx.font = `600 ${Math.round(w * 0.0102)}px "Outfit", sans-serif`;
    ctx.fillText(m.label, boxX + 18, my);
    ctx.fillStyle = m.c;
    ctx.font = `500 ${Math.round(w * 0.0092)}px "JetBrains Mono", monospace`;
    ctx.fillText(m.val, boxX + 18, my + 20);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(boxX + 18, my + 30, boxW - 36, 4);
    ctx.fillStyle = m.c;
    ctx.fillRect(boxX + 18, my + 30, (boxW - 36) * (0.9 - i * 0.12), 4);
  });
  ctx.restore();
}

function renderScene6AICouncil(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cam: BlendedCam,
  t: number,
  localSec: number,
  progress: number
) {
  drawDataParticles(ctx, w, h, cam, t, 1);
  drawAlgeria3DMesh(ctx, w, h, cam, t, {
    borderReveal: 1,
    emergeLift: 0.95,
    goldGlow: 0.55 + progress * 0.35,
  });

  // Central Decision Synthesis Prism floating above Algeria
  const prism = projectGeo3D(2.6, 28.5, 0.72, cam, w, h);
  const consensusLevel = easeInOutCubic(clamp((localSec - 2.2) / 4.2, 0, 1));

  // Ring of 7 Council Agents debating & converging
  const ringRx = w * 0.34;
  const ringRy = h * 0.25;
  const nodePositions: Array<{ x: number; y: number; color: string }> = [];

  SEVEN_AI_AGENTS.forEach((ag, idx) => {
    const a = -Math.PI / 2 + (idx / SEVEN_AI_AGENTS.length) * Math.PI * 2;
    const nx = prism.x + Math.cos(a) * ringRx;
    const ny = prism.y - h * 0.06 + Math.sin(a) * ringRy;
    nodePositions.push({ x: nx, y: ny, color: ag.color });

    // Phase 1 (< 40%): Cross-agent analytical tension & comparison chords
    if (progress < 0.65) {
      const peerIdx = (idx + 2) % SEVEN_AI_AGENTS.length;
      const peerA = -Math.PI / 2 + (peerIdx / SEVEN_AI_AGENTS.length) * Math.PI * 2;
      const px = prism.x + Math.cos(peerA) * ringRx;
      const py = prism.y - h * 0.06 + Math.sin(peerA) * ringRy;
      ctx.save();
      ctx.strokeStyle =
        idx % 2 === 0 ? "rgba(251, 113, 133, 0.36)" : "rgba(0, 229, 255, 0.32)";
      ctx.setLineDash([4, 5]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(nx, ny);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.restore();
    }

    // Phase 2: Golden Consensus Beam locking into Synthesis Prism
    const beamColor = consensusLevel > 0.45 ? "#F5C451" : ag.color;
    drawTelemetryArc(ctx, nx, ny, prism.x, prism.y, beamColor, t + idx * 0.2, 0.9, 18);

    // Compact Council Node badge
    ctx.save();
    const bw = w * 0.12;
    const bh = h * 0.056;
    drawRoundedRect(ctx, nx - bw / 2, ny - bh / 2, bw, bh, 7);
    ctx.fillStyle = "rgba(4, 11, 26, 0.90)";
    ctx.fill();
    ctx.strokeStyle = consensusLevel > 0.6 ? "#F5C451" : ag.color;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = consensusLevel > 0.6 ? "#FDE68A" : ag.color;
    ctx.font = `700 ${Math.round(w * 0.008)}px "JetBrains Mono", monospace`;
    ctx.textAlign = "center";
    ctx.fillText(ag.code, nx, ny - 3);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `600 ${Math.round(w * 0.0085)}px "Outfit", sans-serif`;
    ctx.fillText(ag.nameEn.replace(" Agent", ""), nx, ny + 12);
    ctx.restore();
  });

  // Central AI Council Consensus Core
  ctx.save();
  const rCore = 24 + consensusLevel * 12;
  ctx.shadowColor = "#F5C451";
  ctx.shadowBlur = 28;
  ctx.fillStyle = consensusLevel > 0.5 ? "rgba(245, 196, 81, 0.25)" : "rgba(0, 229, 255, 0.22)";
  ctx.beginPath();
  ctx.arc(prism.x, prism.y, rCore, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#F5C451";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.textAlign = "center";
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `700 ${Math.round(w * 0.011)}px "Outfit", sans-serif`;
  ctx.fillText(
    consensusLevel > 0.55 ? "UNIFIED DECISION · 96.4% CONSENSUS" : "RESOLVING EVIDENCE CONFLICTS...",
    prism.x,
    prism.y + rCore + 24
  );
  ctx.restore();
}

function renderScene7StrategicSectors(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cam: BlendedCam,
  t: number,
  localSec: number
) {
  const sectorDur = 14 / STRATEGIC_SECTORS.length; // ~2.8s each across 14s
  const sectorIdx = clamp(Math.floor(localSec / sectorDur), 0, STRATEGIC_SECTORS.length - 1);
  const sector = STRATEGIC_SECTORS[sectorIdx];
  const focusSet = new Set(sector.focusNodes);

  drawDataParticles(ctx, w, h, cam, t, 1);
  drawAlgeria3DMesh(ctx, w, h, cam, t, {
    borderReveal: 1,
    emergeLift: 1.0,
    goldGlow: 0.42,
    scanBeamPct: null,
  });

  // Connect the active sector's cities across Algeria
  const byId = new Map(ALGERIA_CITIES.map((c) => [c.id, c]));
  for (let i = 0; i < sector.focusNodes.length - 1; i++) {
    const ca = byId.get(sector.focusNodes[i]);
    const cb = byId.get(sector.focusNodes[i + 1]);
    if (!ca || !cb) continue;
    const pa = projectGeo3D(ca.lon, ca.lat, 0.34, cam, w, h);
    const pb = projectGeo3D(cb.lon, cb.lat, 0.34, cam, w, h);
    drawTelemetryArc(ctx, pa.x, pa.y, pb.x, pb.y, sector.color, t + i * 0.3, 1.0, 48);
  }
  drawCityNodes(ctx, w, h, cam, t, 1.0, focusSet, true);

  // Left-side 5 Sector Vertical Index + Spotlight Panel
  const cardX = w * 0.045;
  const cardY = h * 0.16;
  const cardW = w * 0.27;
  const rowH = h * 0.105;

  STRATEGIC_SECTORS.forEach((sec, idx) => {
    const isAct = idx === sectorIdx;
    const ry = cardY + idx * (rowH + 8);
    ctx.save();
    drawRoundedRect(ctx, cardX, ry, cardW, rowH, 8);
    ctx.fillStyle = isAct ? "rgba(10, 27, 61, 0.94)" : "rgba(4, 11, 26, 0.72)";
    ctx.fill();
    ctx.strokeStyle = isAct ? sec.color : "rgba(51, 65, 85, 0.6)";
    ctx.lineWidth = isAct ? 2 : 1;
    ctx.stroke();

    ctx.fillStyle = isAct ? sec.color : "#94A3B8";
    ctx.font = `700 ${Math.round(w * 0.0085)}px "JetBrains Mono", monospace`;
    ctx.fillText(`0${idx + 1} · ${sec.growthDelta}`, cardX + 14, ry + rowH * 0.34);

    ctx.fillStyle = isAct ? "#FFFFFF" : "#CBD5E1";
    ctx.font = `700 ${Math.round(w * 0.0112)}px "Outfit", sans-serif`;
    ctx.fillText(sec.nameEn, cardX + 14, ry + rowH * 0.66);

    if (isAct) {
      ctx.fillStyle = "#F5C451";
      ctx.textAlign = "right";
      ctx.font = `700 ${Math.round(w * 0.0105)}px "JetBrains Mono", monospace`;
      ctx.fillText(sec.kpiValue2030, cardX + cardW - 14, ry + rowH * 0.66);
      ctx.textAlign = "left";
    }
    ctx.restore();
  });
}

function renderScene8Algeria2030(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cam: BlendedCam,
  t: number,
  localSec: number
) {
  drawDataParticles(ctx, w, h, cam, t, 1);
  drawAlgeria3DMesh(ctx, w, h, cam, t, {
    borderReveal: 1,
    emergeLift: 1.25,
    goldGlow: 0.85,
    scanBeamPct: (t * 0.25) % 1,
  });

  // National 2030 Strategic Development Corridors
  const corridors: Array<[string, string, string]> = [
    ["algiers", "ghardaia", "#F5C451"],
    ["ghardaia", "tamanrasset", "#F5C451"],
    ["oran", "bechar", "#00E5FF"],
    ["bechar", "tindouf", "#00E5FF"],
    ["annaba", "constantine", "#34D399"],
    ["constantine", "ouargla", "#34D399"],
    ["ouargla", "djanet", "#38BDF8"],
  ];
  const byId = new Map(ALGERIA_CITIES.map((c) => [c.id, c]));
  corridors.forEach(([a, b, col], idx) => {
    const ca = byId.get(a);
    const cb = byId.get(b);
    if (!ca || !cb) return;
    const pa = projectGeo3D(ca.lon, ca.lat, 0.31, cam, w, h);
    const pb = projectGeo3D(cb.lon, cb.lat, 0.31, cam, w, h);
    drawTelemetryArc(ctx, pa.x, pa.y, pb.x, pb.y, col, t + idx * 0.25, 0.9, 34);
  });

  drawCityNodes(
    ctx,
    w,
    h,
    cam,
    t,
    1.25,
    new Set(["algiers", "oran", "constantine", "ouargla", "tindouf", "tamanrasset", "adrar"]),
    true
  );

  // Horizon 2030 Predictive Scenarios & Indicators HUD
  const enter = easeOutCubic(clamp(localSec / 1.2, 0, 1));
  ctx.save();
  ctx.globalAlpha = enter;

  // Top-left Horizon Title
  ctx.fillStyle = "#F5C451";
  ctx.font = `700 ${Math.round(w * 0.032)}px "Outfit", sans-serif`;
  ctx.fillText("ALGERIA 2030", w * 0.05, h * 0.16);
  ctx.fillStyle = "#00E5FF";
  ctx.font = `600 ${Math.round(w * 0.0105)}px "JetBrains Mono", monospace`;
  ctx.fillText("STRATEGIC PATHWAY SIMULATION · PREDICTIVE DASHBOARD", w * 0.05, h * 0.205);

  // 3 KPI Horizon Tiles on right
  const cards = [
    { label: "NON-OIL GDP GROWTH", val: "+6.4% / YR", sub: "Accelerated AI Pathway", c: "#F5C451" },
    { label: "DESALINATION + WATER", val: "3.7B m³", sub: "100% Coastal Resilience", c: "#00E5FF" },
    { label: "SAHARAN AGRI & SOLAR", val: "+41.2% YIELD", sub: "High Plateaus + South Grid", c: "#34D399" },
  ];
  cards.forEach((c, i) => {
    const cx = w * 0.72;
    const cy = h * 0.22 + i * (h * 0.145);
    const cw = w * 0.23;
    const ch = h * 0.12;
    drawRoundedRect(ctx, cx, cy, cw, ch, 10);
    ctx.fillStyle = "rgba(4, 11, 26, 0.86)";
    ctx.fill();
    ctx.strokeStyle = c.c;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = c.c;
    ctx.font = `700 ${Math.round(w * 0.0086)}px "JetBrains Mono", monospace`;
    ctx.fillText(c.label, cx + 16, cy + 28);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 ${Math.round(w * 0.02)}px "Outfit", sans-serif`;
    ctx.fillText(c.val, cx + 16, cy + 62);
    ctx.fillStyle = "#94A3B8";
    ctx.font = `400 ${Math.round(w * 0.0085)}px "Outfit", sans-serif`;
    ctx.fillText(c.sub, cx + 16, cy + 86);
  });
  ctx.restore();
}

function renderScene9FinalVision(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cam: BlendedCam,
  t: number,
  localSec: number
) {
  drawDataParticles(ctx, w, h, cam, t, 1);
  // Subtle serene gold silhouette of Algeria in lower background
  ctx.save();
  ctx.globalAlpha = 0.58;
  drawAlgeria3DMesh(ctx, w, h, cam, t, {
    borderReveal: 1,
    emergeLift: 0.9,
    goldGlow: 0.95,
  });
  ctx.restore();

  // Dark gradient veil to give monumental typography contrast
  const veil = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.05, w * 0.5, h * 0.5, w * 0.72);
  veil.addColorStop(0, "rgba(3, 8, 22, 0.80)");
  veil.addColorStop(1, "rgba(2, 5, 13, 0.65)");
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, w, h);

  const l1 = easeOutCubic(clamp((localSec - 0.5) / 1.4, 0, 1));
  const l2 = easeOutCubic(clamp((localSec - 2.3) / 1.4, 0, 1));
  const l3 = easeOutCubic(clamp((localSec - 4.1) / 1.4, 0, 1));
  const brand = easeOutCubic(clamp((localSec - 5.4) / 1.4, 0, 1));

  ctx.save();
  ctx.textAlign = "center";

  ctx.globalAlpha = l1;
  ctx.fillStyle = "#E2E8F0";
  ctx.font = `600 ${Math.round(w * 0.024)}px "Outfit", sans-serif`;
  ctx.fillText("From Geographic Data to Strategic Intelligence.", w * 0.5, h * 0.35);

  ctx.globalAlpha = l2;
  ctx.fillStyle = "#00E5FF";
  ctx.font = `600 ${Math.round(w * 0.024)}px "Outfit", sans-serif`;
  ctx.fillText("From Analysis to Forecasting.", w * 0.5, h * 0.44);

  ctx.globalAlpha = l3;
  ctx.fillStyle = "#F5C451";
  ctx.font = `700 ${Math.round(w * 0.027)}px "Outfit", sans-serif`;
  ctx.fillText("From Forecasting to Better Decisions.", w * 0.5, h * 0.53);

  ctx.globalAlpha = brand;
  ctx.fillStyle = "rgba(245, 196, 81, 0.7)";
  ctx.fillRect(w * 0.38, h * 0.61, w * 0.24, 1.5);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `700 ${Math.round(w * 0.017)}px "Outfit", sans-serif`;
  ctx.fillText("GIS MAP – GEO-INTELLIGENCE FOR ALGERIA", w * 0.5, h * 0.665);
  ctx.fillStyle = "#94A3B8";
  ctx.font = `500 ${Math.round(w * 0.0105)}px "JetBrains Mono", monospace`;
  ctx.fillText("AI + GIS + QUANTITATIVE FORECASTING · 2030", w * 0.5, h * 0.705);
  ctx.restore();
}

/** Cinematic Lower-Third Documentary Caption & Progress Telemetry Bar */
function renderCinematicHUD(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: FilmSceneDef,
  t: number,
  lang: FilmLanguage
) {
  // Subtle widescreen letterbox bars (top + bottom thin cinema matte)
  const matteH = h * 0.042;
  ctx.fillStyle = "rgba(2, 5, 13, 0.88)";
  ctx.fillRect(0, 0, w, matteH);
  ctx.fillRect(0, h - matteH, w, matteH);

  // Top quiet documentary telemetry header
  ctx.save();
  ctx.fillStyle = "rgba(0, 229, 255, 0.85)";
  ctx.font = `600 ${Math.round(w * 0.0085)}px "JetBrains Mono", monospace`;
  ctx.textAlign = "left";
  ctx.fillText(
    `GIS MAP ALGERIA  ·  ACT 0${scene.index + 1}/09`,
    w * 0.03,
    matteH * 0.64
  );

  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(245, 196, 81, 0.9)";
  ctx.fillText(
    `${t.toFixed(1)}s / ${FILM_TOTAL_DURATION_SEC.toFixed(0)}s`,
    w * 0.97,
    matteH * 0.64
  );
  ctx.restore();

  // Bottom scene subtitle bar above matte (except Scene 9 final vision so center stays pure)
  if (scene.index < 8) {
    ctx.save();
    const isAr = lang === "ar";
    ctx.direction = isAr ? "rtl" : "ltr";
    const subY = h - matteH - h * 0.055;
    drawRoundedRect(ctx, w * 0.14, subY - h * 0.022, w * 0.72, h * 0.056, 8);
    ctx.fillStyle = "rgba(3, 8, 22, 0.76)";
    ctx.fill();
    ctx.strokeStyle = "rgba(0, 229, 255, 0.24)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#F8FAFC";
    ctx.font = `600 ${Math.round(w * 0.0112)}px ${
      isAr ? '"IBM Plex Sans Arabic", sans-serif' : '"Outfit", sans-serif'
    }`;
    const line =
      lang === "ar"
        ? scene.subtitleAr
        : scene.subtitleEn;
    ctx.fillText(line, w * 0.5, subY + h * 0.014);
    ctx.direction = "ltr";
    ctx.restore();
  }

  // Ultra-thin glowing timeline progress needle at bottom edge
  const pct = clamp(t / FILM_TOTAL_DURATION_SEC, 0, 1);
  ctx.fillStyle = "rgba(30, 41, 59, 0.6)";
  ctx.fillRect(0, h - 3, w, 3);
  ctx.fillStyle = "#00E5FF";
  ctx.fillRect(0, h - 3, w * pct, 3);
}

/** Master Per-Frame Renderer for GIS MAP – Geo-Intelligence for Algeria */
export function renderAlgeriaGeoFilmFrame(
  ctx: CanvasRenderingContext2D,
  opts: FilmRenderOptions
) {
  const { width: w, height: h, timeSec, lang } = opts;
  const { scene, sceneIdx, sceneLocalSec, sceneProgress, cam } = getFilmStateAtTime(timeSec);

  ctx.clearRect(0, 0, w, h);
  drawPerspectiveFloorGrid(ctx, w, h, cam, timeSec);

  switch (sceneIdx) {
    case 0:
      renderScene1DigitalTransformation(ctx, w, h, cam, timeSec, sceneLocalSec, sceneProgress);
      break;
    case 1:
      renderScene2NationalDataNetwork(ctx, w, h, cam, timeSec, sceneLocalSec);
      break;
    case 2:
      renderScene3AIAgents(ctx, w, h, cam, timeSec, sceneLocalSec);
      break;
    case 3:
      renderScene4QuantitativeForecasting(ctx, w, h, cam, timeSec, sceneLocalSec);
      break;
    case 4:
      renderScene5GisSpatialIntelligence(ctx, w, h, cam, timeSec, sceneLocalSec);
      break;
    case 5:
      renderScene6AICouncil(ctx, w, h, cam, timeSec, sceneLocalSec, sceneProgress);
      break;
    case 6:
      renderScene7StrategicSectors(ctx, w, h, cam, timeSec, sceneLocalSec);
      break;
    case 7:
      renderScene8Algeria2030(ctx, w, h, cam, timeSec, sceneLocalSec);
      break;
    case 8:
    default:
      renderScene9FinalVision(ctx, w, h, cam, timeSec, sceneLocalSec);
      break;
  }

  renderCinematicHUD(ctx, w, h, scene, timeSec, lang);
}

// ═══════════════════════════════════════════════════════════════════════════
// WEBAUDIO DOCUMENTARY SCORE + NEURAL VOICEOVER SYNC + STREAM CAPTURE
// ═══════════════════════════════════════════════════════════════════════════

export class AlgeriaFilmAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private voiceGain: GainNode | null = null;
  private recDest: MediaStreamAudioDestinationNode | null = null;
  private musicTimer: number | null = null;
  private scheduledVoiceSources: AudioBufferSourceNode[] = [];
  private stepIdx = 0;

  private ensureContext(): AudioContext {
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

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.24;
      this.musicGain.connect(this.masterGain);

      this.voiceGain = this.ctx.createGain();
      this.voiceGain.gain.value = 1.0;
      this.voiceGain.connect(this.masterGain);
    }
    return this.ctx;
  }

  public async resume(): Promise<void> {
    const ctx = this.ensureContext();
    if (ctx.state === "suspended") {
      await ctx.resume();
    }
  }

  public getRecordingTrack(): MediaStreamTrack | null {
    this.ensureContext();
    return this.recDest?.stream.getAudioTracks()[0] ?? null;
  }

  public async decodeAudio(arrayBuf: ArrayBuffer): Promise<AudioBuffer> {
    const ctx = this.ensureContext();
    return await ctx.decodeAudioData(arrayBuf.slice(0));
  }

  public startAmbientScore(): void {
    this.stopAmbientScore();
    const ctx = this.ensureContext();
    if (!this.musicGain) return;

    // Futuristic Scientific Documentary Dorian Chord Progression (C minor9 -> Ab maj7 -> Eb maj9 -> G sus4)
    const chords = [
      [130.81, 196.0, 233.08, 293.66], // Cm9
      [103.83, 155.56, 207.65, 246.94], // Ab
      [155.56, 233.08, 293.66, 349.23], // Eb
      [146.83, 196.0, 261.63, 329.63],  // Gm/D
    ];

    const triggerPulse = () => {
      if (!this.ctx || !this.musicGain) return;
      const now = ctx.currentTime;
      const chord = chords[Math.floor(this.stepIdx / 4) % chords.length];

      // Warm sub-pad every 4 beats
      if (this.stepIdx % 4 === 0) {
        chord.slice(0, 2).forEach((freq) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const filt = ctx.createBiquadFilter();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq * 0.5, now);
          filt.type = "lowpass";
          filt.frequency.setValueAtTime(420, now);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.24, now + 0.45);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
          osc.connect(filt).connect(gain).connect(this.musicGain!);
          osc.start(now);
          osc.stop(now + 2.5);
        });
      }

      // Delicate crystalline telemetry arpeggio note on each step
      const arpFreq = chord[this.stepIdx % chord.length] * 2;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(arpFreq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);
      osc.connect(gain).connect(this.musicGain!);
      osc.start(now);
      osc.stop(now + 0.6);

      this.stepIdx += 1;
    };

    triggerPulse();
    this.musicTimer = window.setInterval(triggerPulse, 520);
  }

  public stopAmbientScore(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public startVoiceTimeline(clipsByScene: Map<number, AudioBuffer>, offsetSec: number): void {
    this.stopVoiceTimeline();
    const ctx = this.ensureContext();
    if (!this.voiceGain) return;
    const now = ctx.currentTime;

    FILM_SCENES.forEach((sc, idx) => {
      const buf = clipsByScene.get(idx);
      if (!buf) return;
      const relStart = sc.startSec + 0.35 - offsetSec;
      const maxDur = sc.endSec - sc.startSec - 0.35;
      if (relStart + buf.duration <= 0) return;

      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this.voiceGain!);

      if (relStart >= 0) {
        src.start(now + relStart, 0, Math.min(buf.duration, maxDur));
      } else {
        const skip = -relStart;
        if (skip < buf.duration) {
          src.start(now, skip, Math.min(buf.duration - skip, maxDur - skip));
        }
      }
      this.scheduledVoiceSources.push(src);
    });
  }

  public stopVoiceTimeline(): void {
    this.scheduledVoiceSources.forEach((s) => {
      try {
        s.stop();
      } catch {
        // ignore stopped source
      }
    });
    this.scheduledVoiceSources = [];
  }

  public dispose(): void {
    this.stopAmbientScore();
    this.stopVoiceTimeline();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
