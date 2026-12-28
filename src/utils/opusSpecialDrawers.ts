import { drawOpusCustomIcon, drawOpusVectorIcon } from "./opusExplainerIcons";
import { OPUS_LIBRARY_ITEM_BY_ID } from "./opusDomainLibraries";
import type { OpusStoryObject, OpusThemePalette } from "./opusExplainerTypes";

interface CachedCanvasImg {
  status: "loading" | "ready" | "error";
  img: HTMLImageElement;
}

const IMAGE_CACHE = new Map<string, CachedCanvasImg>();
const LAZY_PORTRAIT_URL_MAP = new Map<string, string>();
const LAZY_LOOKUP_INFLIGHT = new Set<string>();

export function getOrLoadCanvasImage(url: string): HTMLImageElement | null {
  if (!url) return null;
  const existing = IMAGE_CACHE.get(url);
  if (existing) {
    return existing.status === "ready" ? existing.img : null;
  }
  const img = new Image();
  img.crossOrigin = "anonymous";
  const rec: CachedCanvasImg = { status: "loading", img };
  IMAGE_CACHE.set(url, rec);
  img.onload = () => {
    if (img.naturalWidth > 0) {
      rec.status = "ready";
    } else {
      rec.status = "error";
    }
  };
  img.onerror = () => {
    rec.status = "error";
  };
  img.src = url;
  return null;
}

export function resolvePortraitUrlForObject(obj: OpusStoryObject): string {
  if (obj.portraitUrl) return obj.portraitUrl;
  const key = obj.label.trim().toLowerCase();
  if (LAZY_PORTRAIT_URL_MAP.has(key)) {
    return LAZY_PORTRAIT_URL_MAP.get(key) || "";
  }
  if (!LAZY_LOOKUP_INFLIGHT.has(key) && key.length >= 3) {
    LAZY_LOOKUP_INFLIGHT.add(key);
    const isAscii = /^[a-z0-9\s.-]+$/i.test(obj.label);
    const qs = isAscii
      ? `nameEn=${encodeURIComponent(obj.label)}`
      : `nameAr=${encodeURIComponent(obj.label)}`;
    fetch(`/api/opus/wiki-lookup?${qs}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.proxiedThumbUrl) {
          LAZY_PORTRAIT_URL_MAP.set(key, d.proxiedThumbUrl);
          getOrLoadCanvasImage(d.proxiedThumbUrl);
        } else {
          LAZY_PORTRAIT_URL_MAP.set(key, "");
        }
      })
      .catch(() => {
        LAZY_PORTRAIT_URL_MAP.set(key, "");
      });
  }
  return "";
}

export function drawPortraitMedallion(
  ctx: CanvasRenderingContext2D,
  obj: OpusStoryObject,
  cx: number,
  cy: number,
  radius: number,
  palette: OpusThemePalette
) {
  const url = resolvePortraitUrlForObject(obj);
  const img = url ? getOrLoadCanvasImage(url) : null;

  ctx.save();
  // Outer rim
  ctx.fillStyle = palette.surfaceAlt;
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = Math.max(2, radius * 0.085);
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(2, radius - ctx.lineWidth * 0.6), 0, Math.PI * 2);
  ctx.clip();

  if (img) {
    // Draw portrait image cover-cropped centered slightly above mid for faces
    const iw = img.naturalWidth || 1;
    const ih = img.naturalHeight || 1;
    const d = radius * 2;
    const scale = Math.max(d / iw, d / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = cx - dw / 2;
    const dy = cy - dh * 0.42;
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    // Refined editorial silhouette bust while loading / fallback
    const grad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
    grad.addColorStop(0, palette.accent);
    grad.addColorStop(1, palette.secondaryAccent);
    ctx.fillStyle = grad;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.beginPath();
    ctx.arc(cx, cy - radius * 0.16, radius * 0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy + radius * 0.68, radius * 0.56, Math.PI * 1.08, Math.PI * 1.92);
    ctx.fill();
  }
  ctx.restore();

  // Crisp stroke ring over clipped image
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawFlagVector(
  ctx: CanvasRenderingContext2D,
  flagCode: string,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const code = flagCode.toUpperCase();
  ctx.save();
  // Clip to rounded rectangle
  const rad = Math.max(2, Math.min(6, h * 0.16));
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, rad);
  ctx.clip();

  const hBand = (colors: string[]) => {
    const bh = h / colors.length;
    colors.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y + i * bh, w, bh + 0.5);
    });
  };
  const vBand = (colors: string[]) => {
    const bw = w / colors.length;
    colors.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(x + i * bw, y, bw + 0.5, h);
    });
  };
  const drawStar = (cx: number, cy: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const radPt = i % 2 === 0 ? r : r * 0.42;
      if (i === 0) ctx.moveTo(cx + Math.cos(a) * radPt, cy + Math.sin(a) * radPt);
      else ctx.lineTo(cx + Math.cos(a) * radPt, cy + Math.sin(a) * radPt);
    }
    ctx.closePath();
    ctx.fill();
  };
  const drawCrescent = (cx: number, cy: number, r: number, color: string, bg: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(cx + r * 0.3, cy, r * 0.78, 0, Math.PI * 2);
    ctx.fill();
  };

  switch (code) {
    case "SA": {
      ctx.fillStyle = "#006C35";
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(x + w * 0.22, y + h * 0.34, w * 0.56, h * 0.14);
      ctx.fillRect(x + w * 0.24, y + h * 0.62, w * 0.52, h * 0.08);
      break;
    }
    case "EG": {
      hBand(["#CE1126", "#FFFFFF", "#000000"]);
      ctx.fillStyle = "#C09300";
      ctx.beginPath();
      ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.11, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "AE": {
      hBand(["#00732F", "#FFFFFF", "#000000"]);
      ctx.fillStyle = "#FF0000";
      ctx.fillRect(x, y, w * 0.26, h);
      break;
    }
    case "KW": {
      hBand(["#007A3D", "#FFFFFF", "#CE1126"]);
      ctx.fillStyle = "#000000";
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.lineTo(x + w * 0.28, y + h * 0.33); ctx.lineTo(x + w * 0.28, y + h * 0.67); ctx.lineTo(x, y + h);
      ctx.closePath(); ctx.fill();
      break;
    }
    case "QA": {
      ctx.fillStyle = "#8D1B3D";
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.lineTo(x + w * 0.28, y);
      for (let i = 0; i < 9; i++) {
        const yy = y + (i + 0.5) * (h / 9);
        ctx.lineTo(x + w * (i % 2 === 0 ? 0.36 : 0.28), yy);
      }
      ctx.lineTo(x + w * 0.28, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
      break;
    }
    case "BH": {
      ctx.fillStyle = "#CE1126";
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.lineTo(x + w * 0.25, y);
      for (let i = 0; i < 5; i++) {
        ctx.lineTo(x + w * 0.37, y + (i + 0.5) * (h / 5));
        ctx.lineTo(x + w * 0.25, y + (i + 1) * (h / 5));
      }
      ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
      break;
    }
    case "JO":
    case "PS":
    case "SD": {
      hBand(code === "SD" ? ["#D21034", "#FFFFFF", "#000000"] : ["#000000", "#FFFFFF", "#007A3D"]);
      ctx.fillStyle = code === "SD" ? "#007229" : "#CE1126";
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.lineTo(x + w * 0.44, y + h / 2); ctx.lineTo(x, y + h);
      ctx.closePath(); ctx.fill();
      if (code === "JO") drawStar(x + w * 0.14, y + h * 0.5, h * 0.11, "#FFFFFF");
      break;
    }
    case "MA": {
      ctx.fillStyle = "#C1272D";
      ctx.fillRect(x, y, w, h);
      drawStar(x + w * 0.5, y + h * 0.5, h * 0.24, "#006233");
      break;
    }
    case "DZ": {
      vBand(["#006233", "#FFFFFF"]);
      drawCrescent(x + w * 0.5, y + h * 0.5, h * 0.25, "#D21034", "transparent");
      ctx.fillStyle = "#D21034";
      ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.24, 0.55, Math.PI * 2 - 0.55); ctx.fill();
      drawStar(x + w * 0.56, y + h * 0.5, h * 0.11, "#D21034");
      break;
    }
    case "TN": {
      ctx.fillStyle = "#E70013";
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.28, 0, Math.PI * 2); ctx.fill();
      drawCrescent(x + w * 0.48, y + h * 0.5, h * 0.18, "#E70013", "#FFFFFF");
      drawStar(x + w * 0.54, y + h * 0.5, h * 0.09, "#E70013");
      break;
    }
    case "LB": {
      ctx.fillStyle = "#ED1C24"; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#FFFFFF"; ctx.fillRect(x, y + h * 0.25, w, h * 0.5);
      ctx.fillStyle = "#00A651";
      ctx.beginPath();
      ctx.moveTo(x + w * 0.5, y + h * 0.3); ctx.lineTo(x + w * 0.62, y + h * 0.68); ctx.lineTo(x + w * 0.38, y + h * 0.68);
      ctx.closePath(); ctx.fill();
      break;
    }
    case "IQ": {
      hBand(["#CE1126", "#FFFFFF", "#000000"]);
      ctx.fillStyle = "#007A3D";
      ctx.fillRect(x + w * 0.3, y + h * 0.43, w * 0.4, h * 0.14);
      break;
    }
    case "SY": {
      hBand(["#CE1126", "#FFFFFF", "#000000"]);
      drawStar(x + w * 0.38, y + h * 0.5, h * 0.09, "#007A3D");
      drawStar(x + w * 0.62, y + h * 0.5, h * 0.09, "#007A3D");
      break;
    }
    case "OM": {
      hBand(["#FFFFFF", "#DB161B", "#008000"]);
      ctx.fillStyle = "#DB161B";
      ctx.fillRect(x, y, w * 0.26, h);
      break;
    }
    case "YE": { hBand(["#CE1126", "#FFFFFF", "#000000"]); break; }
    case "LY": {
      hBand(["#E70013", "#000000", "#000000", "#239E46"]);
      drawCrescent(x + w * 0.48, y + h * 0.5, h * 0.15, "#FFFFFF", "#000000");
      drawStar(x + w * 0.56, y + h * 0.5, h * 0.08, "#FFFFFF");
      break;
    }
    case "FR": { vBand(["#0055A4", "#FFFFFF", "#EF4135"]); break; }
    case "IT": { vBand(["#009246", "#FFFFFF", "#CE2B37"]); break; }
    case "DE": { hBand(["#000000", "#DD0000", "#FFCE00"]); break; }
    case "RU": { hBand(["#FFFFFF", "#0039A6", "#D52B1E"]); break; }
    case "ES": {
      ctx.fillStyle = "#AA151B"; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#F1BF00"; ctx.fillRect(x, y + h * 0.25, w, h * 0.5);
      break;
    }
    case "JP": {
      ctx.fillStyle = "#FFFFFF"; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#BC002D";
      ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.28, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "CN": {
      ctx.fillStyle = "#DE2910"; ctx.fillRect(x, y, w, h);
      drawStar(x + w * 0.22, y + h * 0.3, h * 0.15, "#FFDE00");
      drawStar(x + w * 0.38, y + h * 0.18, h * 0.06, "#FFDE00");
      drawStar(x + w * 0.42, y + h * 0.32, h * 0.06, "#FFDE00");
      break;
    }
    case "TR": {
      ctx.fillStyle = "#E30A17"; ctx.fillRect(x, y, w, h);
      drawCrescent(x + w * 0.42, y + h * 0.5, h * 0.24, "#FFFFFF", "#E30A17");
      drawStar(x + w * 0.62, y + h * 0.5, h * 0.11, "#FFFFFF");
      break;
    }
    case "US": {
      for (let i = 0; i < 7; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#B22234" : "#FFFFFF";
        ctx.fillRect(x, y + (i * h) / 7, w, h / 7 + 0.5);
      }
      ctx.fillStyle = "#3C3B6E";
      ctx.fillRect(x, y, w * 0.44, h * 0.55);
      break;
    }
    case "GB": {
      ctx.fillStyle = "#012169"; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = h * 0.22;
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.lineTo(x + w, y + h);
      ctx.moveTo(x + w, y); ctx.lineTo(x, y + h);
      ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
      ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
      ctx.stroke();
      ctx.strokeStyle = "#C8102E"; ctx.lineWidth = h * 0.13;
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
      ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
      ctx.stroke();
      break;
    }
    case "KR": {
      ctx.fillStyle = "#FFFFFF"; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#CD2E3A";
      ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.26, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#0047A0";
      ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.26, 0, Math.PI); ctx.fill();
      break;
    }
    case "IN": {
      hBand(["#FF9933", "#FFFFFF", "#138808"]);
      ctx.strokeStyle = "#000080"; ctx.lineWidth = Math.max(1, h * 0.06);
      ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.12, 0, Math.PI * 2); ctx.stroke();
      break;
    }
    case "BR": {
      ctx.fillStyle = "#009C3B"; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#FFDF00";
      ctx.beginPath();
      ctx.moveTo(x + w * 0.5, y + h * 0.14); ctx.lineTo(x + w * 0.86, y + h * 0.5);
      ctx.lineTo(x + w * 0.5, y + h * 0.86); ctx.lineTo(x + w * 0.14, y + h * 0.5);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#002776";
      ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.18, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "CA": {
      vBand(["#FF0000", "#FFFFFF", "#FFFFFF", "#FF0000"]);
      ctx.fillStyle = "#FF0000";
      ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.2, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "CH": {
      ctx.fillStyle = "#D52B1E"; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(x + w * 0.42, y + h * 0.22, w * 0.16, h * 0.56);
      ctx.fillRect(x + w * 0.28, y + h * 0.4, w * 0.44, h * 0.2);
      break;
    }
    case "AU": {
      ctx.fillStyle = "#00008B"; ctx.fillRect(x, y, w, h);
      drawStar(x + w * 0.28, y + h * 0.65, h * 0.14, "#FFFFFF");
      drawStar(x + w * 0.72, y + h * 0.35, h * 0.1, "#FFFFFF");
      drawStar(x + w * 0.78, y + h * 0.68, h * 0.08, "#FFFFFF");
      break;
    }
    default: {
      hBand(["#2B5B84", "#FAF7F2", "#D97757"]);
      break;
    }
  }

  ctx.strokeStyle = "rgba(0,0,0,0.22)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, rad);
  ctx.stroke();
  ctx.restore();
}

export function drawDomainItemArtwork(
  ctx: CanvasRenderingContext2D,
  itemId: string,
  fallbackIcon: OpusStoryObject["icon"],
  cx: number,
  cy: number,
  size: number,
  palette: OpusThemePalette
) {
  const item = OPUS_LIBRARY_ITEM_BY_ID.get(itemId);
  const c1 = item?.colorHex || palette.accent;
  const c2 = item?.accentHex || palette.secondaryAccent;
  const r = size * 0.44;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  switch (itemId) {
    case "fruit-apple":
    case "veg-tomato": {
      ctx.fillStyle = c1;
      ctx.beginPath(); ctx.arc(0, r * 0.12, r * 0.66, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath(); ctx.ellipse(r * 0.2, -r * 0.6, r * 0.26, r * 0.12, -0.5, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "fruit-banana": {
      ctx.strokeStyle = c1; ctx.lineWidth = Math.max(3, size * 0.18);
      ctx.beginPath(); ctx.arc(-r * 0.15, -r * 0.1, r * 0.72, 0.2, Math.PI * 0.78); ctx.stroke();
      break;
    }
    case "veg-carrot": {
      ctx.fillStyle = c1;
      ctx.beginPath(); ctx.moveTo(-r * 0.28, -r * 0.35); ctx.lineTo(r * 0.38, -r * 0.2); ctx.lineTo(-r * 0.32, r * 0.84); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = c2; ctx.lineWidth = Math.max(2, size * 0.08);
      ctx.beginPath(); ctx.moveTo(0, -r * 0.32); ctx.lineTo(r * 0.15, -r * 0.8); ctx.moveTo(0, -r * 0.32); ctx.lineTo(r * 0.42, -r * 0.68); ctx.stroke();
      break;
    }
    case "fruit-orange":
    case "fruit-lemon": {
      ctx.fillStyle = c1;
      ctx.beginPath(); ctx.arc(0, r * 0.06, r * 0.68, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath(); ctx.arc(r * 0.18, -r * 0.66, r * 0.16, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "fruit-watermelon": {
      ctx.fillStyle = c2;
      ctx.beginPath(); ctx.arc(0, -r * 0.2, r * 0.78, 0, Math.PI); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c1;
      ctx.beginPath(); ctx.arc(0, -r * 0.2, r * 0.62, 0, Math.PI); ctx.closePath(); ctx.fill();
      break;
    }
    case "fruit-grapes": {
      ctx.fillStyle = c1;
      [[-0.28, -0.2], [0.05, -0.2], [0.35, -0.2], [-0.14, 0.15], [0.18, 0.15], [0.02, 0.5]].forEach(([gx, gy]) => {
        ctx.beginPath(); ctx.arc(gx * r, gy * r, r * 0.2, 0, Math.PI * 2); ctx.fill();
      });
      break;
    }
    case "food-coffee": {
      ctx.fillStyle = c1;
      ctx.beginPath(); ctx.roundRect(-r * 0.45, -r * 0.2, r * 0.9, r * 0.85, 5); ctx.fill();
      ctx.strokeStyle = c1; ctx.lineWidth = Math.max(2, size * 0.07);
      ctx.beginPath(); ctx.arc(r * 0.48, r * 0.18, r * 0.22, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      ctx.strokeStyle = c2;
      ctx.beginPath(); ctx.moveTo(-r * 0.18, -r * 0.42); ctx.lineTo(-r * 0.1, -r * 0.74); ctx.moveTo(r * 0.16, -r * 0.42); ctx.lineTo(r * 0.22, -r * 0.74); ctx.stroke();
      break;
    }
    case "food-bread": {
      ctx.fillStyle = c1;
      ctx.beginPath(); ctx.arc(0, r * 0.15, r * 0.72, Math.PI, 0); ctx.lineTo(r * 0.72, r * 0.52); ctx.lineTo(-r * 0.72, r * 0.52); ctx.closePath(); ctx.fill();
      break;
    }
    default: {
      drawOpusVectorIcon(
        ctx,
        item?.icon || fallbackIcon,
        0,
        0,
        size,
        c1,
        c2,
        `${c1}26`
      );
      break;
    }
  }
  ctx.restore();
}

export function drawStoryObjectVisual(
  ctx: CanvasRenderingContext2D,
  obj: OpusStoryObject,
  cx: number,
  cy: number,
  size: number,
  palette: OpusThemePalette
) {
  if (obj.visualKind === "person" || obj.portraitUrl) {
    drawPortraitMedallion(ctx, obj, cx, cy, size * 0.48, palette);
    return;
  }
  if (obj.visualKind === "flag" && obj.flagCode) {
    const fw = size * 1.15;
    const fh = size * 0.76;
    drawFlagVector(ctx, obj.flagCode, cx - fw / 2, cy - fh / 2, fw, fh);
    return;
  }
  if (obj.itemId) {
    drawDomainItemArtwork(ctx, obj.itemId, obj.icon, cx, cy, size, palette);
    return;
  }
  if (obj.customIconSpec && Array.isArray(obj.customIconSpec.shapes) && obj.customIconSpec.shapes.length > 0) {
    drawOpusCustomIcon(
      ctx,
      obj.customIconSpec,
      cx,
      cy,
      size,
      palette.accent,
      palette.secondaryAccent,
      palette.accentSoft
    );
    return;
  }
  drawOpusVectorIcon(
    ctx,
    obj.icon,
    cx,
    cy,
    size,
    palette.accent,
    palette.secondaryAccent,
    palette.accentSoft
  );
}
