import * as THREE from "three";
import { GaussianSplatSpec } from "../types";

let cachedSplatTexture: THREE.CanvasTexture | null = null;

function getGaussianSpriteTexture(): THREE.CanvasTexture {
  if (cachedSplatTexture) return cachedSplatTexture;
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255, 255, 255, 1.0)");
  grad.addColorStop(0.38, "rgba(255, 255, 255, 0.72)");
  grad.addColorStop(0.72, "rgba(255, 255, 255, 0.18)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  cachedSplatTexture = new THREE.CanvasTexture(canvas);
  return cachedSplatTexture;
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function gaussianRand(rand: () => number): number {
  const u1 = Math.max(1e-5, rand());
  const u2 = rand();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

export function buildGaussianSplatPoints(
  spec: GaussianSplatSpec,
  pointScaleOverride?: number,
  invertToneCurve?: boolean
): THREE.Points {
  const positions: number[] = [];
  const colors: number[] = [];
  const rand = seededRand(
    spec.name.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 17)
  );

  const invert = invertToneCurve ?? spec.toneCurveInvert;

  for (const cluster of spec.clusters) {
    const c1 = new THREE.Color(cluster.color);
    const c2 = new THREE.Color(cluster.accentColor || cluster.color);
    const cnt = Math.min(6000, Math.max(40, cluster.count));

    for (let i = 0; i < cnt; i++) {
      const gx = cluster.center[0] + gaussianRand(rand) * cluster.spread[0] * 0.48;
      const gy = Math.max(
        0.04,
        cluster.center[1] + gaussianRand(rand) * cluster.spread[1] * 0.48
      );
      const gz = cluster.center[2] + gaussianRand(rand) * cluster.spread[2] * 0.48;
      positions.push(gx, gy, gz);

      const mix = rand();
      const col = c1.clone().lerp(c2, mix);
      if (invert) {
        col.setRGB(
          Math.pow(col.r, 0.72),
          Math.pow(col.g, 0.72),
          Math.pow(col.b, 0.72)
        );
      }
      colors.push(col.r, col.g, col.b);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));

  const size = Math.max(0.06, Math.min(0.45, (pointScaleOverride ?? spec.pointScale) * 0.14));
  const material = new THREE.PointsMaterial({
    size,
    map: getGaussianSpriteTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });

  const points = new THREE.Points(geometry, material);
  points.name = spec.name;
  return points;
}

export function exportGaussianSplatAsPly(spec: GaussianSplatSpec) {
  const rand = seededRand(42);
  const rows: string[] = [];

  for (const cluster of spec.clusters) {
    const c1 = new THREE.Color(cluster.color);
    const c2 = new THREE.Color(cluster.accentColor || cluster.color);
    const cnt = Math.min(3000, Math.max(20, cluster.count));
    for (let i = 0; i < cnt; i++) {
      const x = cluster.center[0] + gaussianRand(rand) * cluster.spread[0] * 0.48;
      const y = Math.max(0.04, cluster.center[1] + gaussianRand(rand) * cluster.spread[1] * 0.48);
      const z = cluster.center[2] + gaussianRand(rand) * cluster.spread[2] * 0.48;
      const col = c1.clone().lerp(c2, rand());
      rows.push(
        `${x.toFixed(4)} ${y.toFixed(4)} ${z.toFixed(4)} ${Math.round(col.r * 255)} ${Math.round(
          col.g * 255
        )} ${Math.round(col.b * 255)}`
      );
    }
  }

  const header = [
    "ply",
    "format ascii 1.0",
    `comment Exported by RustCanvas Studio (UE 5.9 Gaussian Splat)`,
    `element vertex ${rows.length}`,
    "property float x",
    "property float y",
    "property float z",
    "property uchar red",
    "property uchar green",
    "property uchar blue",
    "end_header",
  ].join("\n");

  const blob = new Blob([`${header}\n${rows.join("\n")}\n`], {
    type: "text/plain;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${(spec.name || "splat_volume").replace(/[^a-zA-Z0-9_-]+/g, "_")}.ply`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
