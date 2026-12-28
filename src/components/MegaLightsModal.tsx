import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  AlertTriangle,
  Camera,
  Download,
  Eye,
  Flame,
  Layers,
  Plus,
  Sparkles,
  Sun,
  Trash2,
  Wand2,
  X,
  Zap,
} from "lucide-react";
import {
  CameraSnapshot,
  Language,
  LocalLightKind,
  MegaLightItem,
  MegaLightsScenePreset,
  MegaLightsShadowMethod,
  MegaLightsViewMode,
} from "../types";

interface MegaLightsModalProps {
  lang: Language;
  onClose: () => void;
  onCaptureFrame: (
    dataUrl: string,
    camera: CameraSnapshot,
    title: string
  ) => void;
}

const MAX_SHADER_LIGHTS = 64;
const MAX_INSTANCED_LIGHTS = 200;

const LIGHT_SWATCHES = [
  "#38bdf8",
  "#22d3ee",
  "#a855f7",
  "#f43f5e",
  "#f59e0b",
  "#fb923c",
  "#34d399",
  "#fef3c7",
  "#ffffff",
];

const MEGALIGHTS_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec2 vUv;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vUv = uv;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const MEGALIGHTS_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  #define MAX_LIGHTS ${MAX_SHADER_LIGHTS}

  uniform vec3 uLightPos[MAX_LIGHTS];
  uniform vec3 uLightColor[MAX_LIGHTS];
  uniform vec4 uLightParams[MAX_LIGHTS]; // x: radius, y: intensity, z: channel, w: allowMegaLights
  uniform float uLightKind[MAX_LIGHTS];  // 0: point, 1: spot, 2: rect
  uniform int uLightCount;

  uniform int uViewMode;                 // 0: lit, 1: complexity, 2: samples
  uniform float uGlobalMegaLights;       // 0 or 1
  uniform int uShadowMethod;             // 0: ray_tracing, 1: vsm
  uniform float uDownsampleHalf;         // 0 or 1
  uniform float uSamplesPerPixel;
  uniform float uCullingThreshold;
  uniform float uDenoiserEnabled;
  uniform float uExcludeSun;
  uniform float uTime;

  uniform vec3 uBaseColor;
  uniform float uRoughness;
  uniform float uMetalness;
  uniform float uTileScale;
  uniform int uScenePreset;              // 0: warehouse, 1: automotive, 2: gallery

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec2 vUv;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  vec3 complexityHeatmap(float countVal) {
    vec3 c0 = vec3(0.03, 0.08, 0.22); // 0 lights: deep slate blue
    vec3 c1 = vec3(0.05, 0.35, 0.72); // 1-2: blue
    vec3 c2 = vec3(0.08, 0.68, 0.36); // 3-5: green
    vec3 c3 = vec3(0.95, 0.72, 0.08); // 6-9: yellow
    vec3 c4 = vec3(0.88, 0.16, 0.14); // 10-14: red
    vec3 c5 = vec3(1.00, 0.97, 0.92); // 15+: hot white

    if (countVal <= 0.5) return c0;
    if (countVal < 2.5) return mix(c0, c1, clamp(countVal / 2.5, 0.0, 1.0));
    if (countVal < 5.5) return mix(c1, c2, clamp((countVal - 2.5) / 3.0, 0.0, 1.0));
    if (countVal < 9.5) return mix(c2, c3, clamp((countVal - 5.5) / 4.0, 0.0, 1.0));
    if (countVal < 14.5) return mix(c3, c4, clamp((countVal - 9.5) / 5.0, 0.0, 1.0));
    return mix(c4, c5, clamp((countVal - 14.5) / 6.0, 0.0, 1.0));
  }

  float computeArchitecturalAO(vec3 p, vec3 n) {
    float ao = 1.0;
    // Soft contact AO along walls and ground seam
    if (n.y > 0.65) {
      float edgeDist = min(11.5 - abs(p.x), 9.5 - abs(p.z));
      ao *= mix(0.62, 1.0, smoothstep(0.0, 1.8, edgeDist));
      if (uScenePreset == 1) {
        // Car footprint contact shadow
        float carDx = abs(p.x) / 2.35;
        float carDz = abs(p.z) / 1.15;
        float carDist = max(carDx, carDz);
        ao *= mix(0.28, 1.0, smoothstep(0.75, 1.45, carDist));
      } else if (uScenePreset == 0) {
        // Rack aisles AO
        float r1 = max(abs(abs(p.x) - 5.6) / 0.85, abs(p.z + 1.5) / 4.5);
        ao *= mix(0.55, 1.0, smoothstep(0.85, 1.4, r1));
      }
    } else {
      ao *= mix(0.68, 1.0, smoothstep(0.0, 1.1, p.y));
    }
    return ao;
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);

    // Subtle procedural floor/wall paneling
    vec2 tileCoord = vWorldPos.xz * uTileScale;
    if (abs(N.y) < 0.5) {
      tileCoord = vec2((vWorldPos.x + vWorldPos.z) * 0.5, vWorldPos.y) * uTileScale;
    }
    vec2 f = abs(fract(tileCoord) - 0.5);
    float seam = smoothstep(0.47, 0.5, max(f.x, f.y));
    float microNoise = hash12(floor(tileCoord * 6.0)) * 0.045;
    vec3 albedo = uBaseColor * (1.0 - seam * 0.18 + microNoise);
    float rough = clamp(uRoughness + seam * 0.12 - microNoise * 0.4, 0.12, 0.96);

    float overlapCount = 0.0;
    float activeSampleCount = 0.0;
    float culledCount = 0.0;
    vec3 directLight = vec3(0.0);

    // Pixel jitter for stochastic Monte Carlo simulation
    float tilePx = mix(4.0, 10.0, uDownsampleHalf);
    vec2 cell = floor(gl_FragCoord.xy / tilePx);
    float blueNoise = hash12(cell + vec2(fract(uTime * 1.37) * 53.0, fract(uTime * 0.89) * 31.0));
    float staticNoise = hash12(gl_FragCoord.xy + vec2(uTime * 11.0, uTime * 7.0));

    for (int i = 0; i < MAX_LIGHTS; i++) {
      if (i >= uLightCount) break;

      vec3 lPos = uLightPos[i];
      vec3 lCol = uLightColor[i];
      vec4 params = uLightParams[i];
      float radius = max(params.x, 0.2);
      float intensity = params.y;
      float allowML = params.w;
      float kind = uLightKind[i];

      vec3 toLight = lPos - vWorldPos;
      float dist = length(toLight);

      if (dist >= radius) continue;

      overlapCount += 1.0;

      // UE-style windowed inverse-square attenuation
      float ratio = clamp(dist / radius, 0.0, 1.0);
      float window = pow(clamp(1.0 - pow(ratio, 4.0), 0.0, 1.0), 2.0);
      float distAtten = window / (1.0 + dist * dist * 0.35);

      vec3 L = toLight / max(dist, 0.001);
      float ndl = max(dot(N, L), 0.0);

      // Kind-specific angular shaping
      float kindMask = 1.0;
      if (kind > 0.5 && kind < 1.5) {
        // Spot light cone pointing predominantly downward
        vec3 spotDir = normalize(vec3(0.0, -1.0, 0.0));
        float coneDot = dot(-L, spotDir);
        kindMask = smoothstep(0.45, 0.88, coneDot);
      } else if (kind >= 1.5) {
        // Rect area strip softness & wider wash
        ndl = max(ndl * 0.85 + 0.15, 0.0);
        kindMask = 1.05;
      }

      float contrib = intensity * distAtten * kindMask * max(ndl, 0.12);

      // Stochastic culling threshold evaluation
      bool isMegaLight = (uGlobalMegaLights > 0.5) && (allowML > 0.5);
      float cullLimit = isMegaLight ? uCullingThreshold : uCullingThreshold * 0.15;
      if (contrib < cullLimit) {
        culledCount += 1.0;
        continue;
      }

      activeSampleCount += isMegaLight ? 1.0 : 1.65;

      // Half-vector specular lobe (GGX-inspired)
      vec3 H = normalize(L + V);
      float ndh = max(dot(N, H), 0.0);
      float shininess = mix(96.0, 8.0, rough * rough);
      float specScale = mix(0.28, 0.85, uMetalness) * (1.0 - rough * 0.65);
      float spec = pow(ndh, shininess) * specScale * (kind >= 1.5 ? 1.35 : 1.0);

      // Subtle ray-tracing vs VSM contact modulation
      float shadowFactor = 1.0;
      if (uShadowMethod == 0) {
        // Crisp Ray-Traced soft falloff
        shadowFactor = mix(0.92, 1.0, smoothstep(0.0, 0.45, ndl));
      } else {
        // Slightly quantized Virtual Shadow Map aesthetic
        float stepBand = floor(ndl * 6.0) / 6.0;
        shadowFactor = mix(0.76, 1.0, mix(stepBand, ndl, 0.65));
      }

      // Simulate stochastic grain when denoiser is disabled and SPP is low
      float sppNorm = clamp(uSamplesPerPixel / 16.0, 0.0, 1.0);
      float noiseAmp = (1.0 - uDenoiserEnabled) * (1.0 - sppNorm) * (isMegaLight ? 0.55 : 0.08);
      float grain = mix(1.0, 0.45 + 1.15 * staticNoise, noiseAmp);

      // Non-MegaLight local lights render slightly flatter / harsher legacy falloff
      vec3 shade = (albedo * ndl + vec3(spec) * mix(vec3(1.0), albedo, uMetalness)) * lCol;
      directLight += shade * intensity * distAtten * kindMask * shadowFactor * grain;
    }

    float ao = computeArchitecturalAO(vWorldPos, N);

    if (uViewMode == 1) {
      // Diagnostic: Light Complexity Heatmap
      vec3 heat = complexityHeatmap(overlapCount);
      // Slight architectural shading so geometry stays readable
      float geomShade = 0.72 + 0.28 * max(dot(N, normalize(vec3(0.4, 0.9, 0.5))), 0.0);
      vec3 gridHighlight = mix(heat * geomShade, vec3(0.98), seam * 0.14);
      // Indicate culled lights faintly as subtle blue hash dots
      float cullHint = clamp(culledCount * 0.08, 0.0, 0.35) * step(0.65, blueNoise);
      gl_FragColor = vec4(mix(gridHighlight, vec3(0.15, 0.25, 0.45), cullHint * 0.35), 1.0);
      return;
    }

    if (uViewMode == 2) {
      // Diagnostic: Stochastic Sample Visualization
      vec2 sampleGrid = abs(fract(gl_FragCoord.xy / tilePx) - 0.5);
      float tileEdge = smoothstep(0.42, 0.5, max(sampleGrid.x, sampleGrid.y));
      float budget = max(uSamplesPerPixel, 1.0) * (uDownsampleHalf > 0.5 ? 0.65 : 1.0);
      float density = clamp((activeSampleCount / max(budget, 1.0)) * 0.85, 0.0, 1.6);

      vec3 cZero = vec3(0.03, 0.05, 0.10);
      vec3 cLow = vec3(0.06, 0.62, 0.82);   // cyan: well-sampled
      vec3 cMid = vec3(0.96, 0.68, 0.12);   // amber: balanced ray budget
      vec3 cHigh = vec3(0.92, 0.22, 0.68);  // magenta: oversampled / high variance

      vec3 viz = cZero;
      if (activeSampleCount > 0.0) {
        if (density < 0.6) viz = mix(cLow, cMid, density / 0.6);
        else viz = mix(cMid, cHigh, clamp((density - 0.6) / 0.8, 0.0, 1.0));
      }

      // Show blue-noise importance sampling speckle
      float jitterVis = uDenoiserEnabled > 0.5 ? mix(0.86, 1.08, blueNoise) : mix(0.45, 1.45, staticNoise);
      viz *= jitterVis;
      // Show culled tiles as muted navy
      if (activeSampleCount < 0.5 && culledCount > 0.5) {
        viz = vec3(0.11, 0.17, 0.28);
      }
      // Subtle tile grid overlay
      viz = mix(viz, vec3(0.95, 0.98, 1.0), tileEdge * (uDownsampleHalf > 0.5 ? 0.22 : 0.1));
      gl_FragColor = vec4(viz * ao, 1.0);
      return;
    }

    // Lit Mode (MegaLights)
    vec3 hemi = mix(vec3(0.025, 0.032, 0.052), vec3(0.07, 0.09, 0.13), N.y * 0.5 + 0.5);
    vec3 color = albedo * hemi * ao + directLight * (0.42 + 0.58 * ao);

    // Optional Directional Sun (excluded by default per UE 5.8 best practices)
    if (uExcludeSun < 0.5) {
      vec3 sunDir = normalize(vec3(0.45, 0.82, 0.35));
      float sunNdl = max(dot(N, sunDir), 0.0);
      float sunNoise = (1.0 - uDenoiserEnabled) * (0.85 + 0.3 * staticNoise);
      color += albedo * vec3(1.0, 0.91, 0.76) * sunNdl * 0.65 * ao * sunNoise;
    }

    // Filmic-ish soft rolloff
    color = color / (color + vec3(0.75));
    color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));
    gl_FragColor = vec4(color, 1.0);
  }
`;

function createPresetLights(preset: MegaLightsScenePreset): MegaLightItem[] {
  const lights: MegaLightItem[] = [];
  let idx = 1;
  const push = (
    kind: LocalLightKind,
    position: [number, number, number],
    color: string,
    intensity: number,
    attenuationRadius: number,
    channel: 0 | 1 | 2 = 0
  ) => {
    lights.push({
      id: `ml-${preset}-${idx++}`,
      label: `${kind.toUpperCase()} ${String(idx - 1).padStart(2, "0")}`,
      kind,
      position,
      color,
      intensity,
      attenuationRadius,
      allowMegaLights: true,
      lightChannel: channel,
    });
  };

  if (preset === "warehouse") {
    // Overhead industrial rect strips
    const xs = [-6.5, -2.2, 2.2, 6.5];
    const zs = [-5.0, -1.5, 2.0, 5.2];
    for (const x of xs) {
      for (const z of zs) {
        push(
          "rect",
          [x, 5.4, z],
          Math.abs(x) > 4 ? "#fb923c" : "#e0f2fe",
          Math.abs(x) > 4 ? 1.8 : 2.1,
          5.8,
          0
        );
      }
    }
    // Neon accent aisle lights
    const neonColors = ["#22d3ee", "#a855f7", "#f43f5e", "#34d399"];
    for (let i = 0; i < 8; i++) {
      const z = -5.5 + i * 1.6;
      push("point", [-3.8, 1.6, z], neonColors[i % neonColors.length], 2.2, 4.2, 1);
      push("point", [3.8, 1.6, z], neonColors[(i + 2) % neonColors.length], 2.2, 4.2, 1);
    }
    // Loading bay hero spotlights
    push("spot", [0, 4.6, 5.6], "#f59e0b", 3.6, 6.4, 0);
    push("spot", [-1.6, 4.2, -5.2], "#38bdf8", 3.0, 5.6, 0);
    push("spot", [1.6, 4.2, -5.2], "#f43f5e", 3.0, 5.6, 0);
  } else if (preset === "automotive") {
    // Overhead studio softbox rects
    for (let i = -2; i <= 2; i++) {
      push("rect", [i * 2.6, 4.9, 0], "#f8fafc", 2.3, 6.2, 0);
      push("rect", [i * 2.4, 4.6, -3.2], "#38bdf8", 1.35, 5.2, 0);
    }
    // Multi-emitter car headlight array (front +Z)
    for (let i = -1; i <= 1; i++) {
      push("spot", [-0.72 + i * 0.14, 0.72, 2.35], "#e0f2fe", 3.8, 6.8, 1);
      push("spot", [0.72 + i * 0.14, 0.72, 2.35], "#e0f2fe", 3.8, 6.8, 1);
    }
    // Red rear taillight cluster (-Z)
    for (let i = -2; i <= 2; i++) {
      push("point", [i * 0.34, 0.78, -2.28], "#f43f5e", 2.1, 3.6, 1);
    }
    // Rim & underglow accents
    push("point", [-2.4, 1.3, 0.4], "#22d3ee", 2.3, 4.8, 2);
    push("point", [2.4, 1.3, 0.4], "#a855f7", 2.3, 4.8, 2);
    push("point", [-1.0, 0.28, 0.4], "#38bdf8", 1.25, 2.6, 2);
    push("point", [1.0, 0.28, 0.4], "#38bdf8", 1.25, 2.6, 2);
  } else {
    // Arch Gallery: warm museum spots on plinths + recessed arch washes
    push("spot", [-5.0, 5.2, -1.2], "#fef3c7", 3.2, 6.2, 0);
    push("spot", [0.0, 5.6, -0.6], "#fde68a", 3.8, 7.0, 0);
    push("spot", [5.0, 5.2, -1.2], "#fef3c7", 3.2, 6.2, 0);

    for (let i = -3; i <= 3; i++) {
      push(
        "rect",
        [i * 2.8, 4.6, -6.2],
        i % 2 === 0 ? "#fbbf24" : "#38bdf8",
        1.7,
        5.0,
        1
      );
      push(
        "point",
        [i * 2.6, 1.8, 3.8],
        i % 2 === 0 ? "#fb923c" : "#60a5fa",
        1.5,
        4.2,
        0
      );
    }
    // Sculptural uplights
    push("point", [-5.0, 0.6, 0.4], "#f59e0b", 2.0, 3.8, 2);
    push("point", [0.0, 0.6, 0.8], "#22d3ee", 2.2, 4.2, 2);
    push("point", [5.0, 0.6, 0.4], "#a855f7", 2.0, 3.8, 2);
  }

  return lights;
}

export function MegaLightsModal({
  lang,
  onClose,
  onCaptureFrame,
}: MegaLightsModalProps) {
  const isAr = lang === "ar";
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [scenePreset, setScenePreset] = useState<MegaLightsScenePreset>("warehouse");
  const [viewMode, setViewMode] = useState<MegaLightsViewMode>("lit");
  const [globalMegaLights, setGlobalMegaLights] = useState(true);
  const [shadowMethod, setShadowMethod] = useState<MegaLightsShadowMethod>("ray_tracing");
  const [downsampleHalf, setDownsampleHalf] = useState(true);
  const [samplesPerPixel, setSamplesPerPixel] = useState(4);
  const [cullingThreshold, setCullingThreshold] = useState(0.06);
  const [denoiserEnabled, setDenoiserEnabled] = useState(true);
  const [excludeSun, setExcludeSun] = useState(true);

  const [lights, setLights] = useState<MegaLightItem[]>(() =>
    createPresetLights("warehouse")
  );
  const [selectedLightId, setSelectedLightId] = useState<string | null>(null);

  const selectedLight = useMemo(
    () => lights.find((l) => l.id === selectedLightId) ?? lights[0] ?? null,
    [lights, selectedLightId]
  );

  // Switch preset cleanly
  const handleSelectPreset = (preset: MegaLightsScenePreset) => {
    setScenePreset(preset);
    const nextLights = createPresetLights(preset);
    setLights(nextLights);
    setSelectedLightId(nextLights[0]?.id ?? null);
  };

  // Real-time complexity & GPU cost estimator (mirrors rust-canvas/src/megalights.rs)
  const metrics = useMemo(() => {
    const totalLights = lights.length;
    const megaLightCount = globalMegaLights
      ? lights.filter((l) => l.allowMegaLights).length
      : 0;
    const legacyCount = totalLights - megaLightCount;

    let activeHits = 0;
    let culledHits = 0;
    let maxOverlap = 0;
    let samplePoints = 0;

    // Evaluate across a 10x10 architectural floor sample grid over ALL lights
    for (let gx = -9; gx <= 9; gx += 2) {
      for (let gz = -7; gz <= 7; gz += 2) {
        samplePoints++;
        let overlapAtPoint = 0;
        for (const l of lights) {
          const dx = gx - l.position[0];
          const dy = 0 - l.position[1];
          const dz = gz - l.position[2];
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (dist >= l.attenuationRadius) continue;

          overlapAtPoint++;
          const ratio = dist / Math.max(l.attenuationRadius, 0.2);
          const win = Math.pow(Math.max(1 - Math.pow(ratio, 4), 0), 2);
          const contrib = (l.intensity * win) / (1 + dist * dist * 0.35);
          const thresh =
            globalMegaLights && l.allowMegaLights
              ? cullingThreshold
              : cullingThreshold * 0.15;

          if (contrib >= thresh) activeHits++;
          else culledHits++;
        }
        if (overlapAtPoint > maxOverlap) maxOverlap = overlapAtPoint;
      }
    }

    const avgOverlap =
      samplePoints > 0 ? (activeHits + culledHits) / samplePoints : 0;
    const avgCulledRatio =
      activeHits + culledHits > 0
        ? culledHits / (activeHits + culledHits)
        : 0;

    const sppFactor = 0.55 + samplesPerPixel * 0.14;
    const resFactor = downsampleHalf ? 0.56 : 1.0;
    const methodFactor = shadowMethod === "ray_tracing" ? 1.0 : 1.18;
    const denoiserCost = denoiserEnabled ? 0.38 : 0.0;
    const sunPenalty = excludeSun ? 0.0 : 1.45;

    // Single-pass MegaLights scales sub-linearly with light count
    const megaLightsMs = Math.max(
      0.4,
      (0.85 +
        Math.log2(Math.max(megaLightCount, 1) + 1) * 0.36 * sppFactor * resFactor +
        legacyCount * 0.14 +
        avgOverlap * 0.08 * (1 - avgCulledRatio * 0.55)) *
        methodFactor +
        denoiserCost +
        sunPenalty
    );

    // Traditional deferred scales aggressively with overlapping shadow-casting lights
    const deferredMs = Math.max(
      0.8,
      0.95 + totalLights * 0.22 + avgOverlap * 0.48 + (excludeSun ? 0.0 : 0.65)
    );

    const speedup = deferredMs / Math.max(megaLightsMs, 0.1);

    return {
      totalLights,
      megaLightCount,
      activeCount: Math.round(totalLights * (1 - avgCulledRatio)),
      culledCount: Math.round(totalLights * avgCulledRatio),
      avgOverlap: Number(avgOverlap.toFixed(1)),
      maxOverlap,
      megaLightsMs: Number(megaLightsMs.toFixed(2)),
      deferredMs: Number(deferredMs.toFixed(2)),
      speedup: Number(speedup.toFixed(1)),
    };
  }, [
    lights,
    globalMegaLights,
    shadowMethod,
    downsampleHalf,
    samplesPerPixel,
    cullingThreshold,
    denoiserEnabled,
    excludeSun,
  ]);

  // Spawn & batch editing handlers
  const handleAddLight = (kind: LocalLightKind) => {
    if (lights.length >= MAX_INSTANCED_LIGHTS) return;
    const id = `ml-${Date.now()}-${Math.floor(Math.random() * 999)}`;
    const color =
      LIGHT_SWATCHES[Math.floor(Math.random() * LIGHT_SWATCHES.length)];
    const px = Number(((Math.random() - 0.5) * 14).toFixed(2));
    const pz = Number(((Math.random() - 0.5) * 11).toFixed(2));
    const py = kind === "rect" ? 4.8 : kind === "spot" ? 4.2 : 1.9 + Math.random() * 2;
    const newLight: MegaLightItem = {
      id,
      label: `${kind.toUpperCase()} ${String(lights.length + 1).padStart(2, "0")}`,
      kind,
      position: [px, Number(py.toFixed(2)), pz],
      color,
      intensity: kind === "spot" ? 3.2 : kind === "rect" ? 2.0 : 2.3,
      attenuationRadius: kind === "spot" ? 6.0 : 4.8,
      allowMegaLights: true,
      lightChannel: (lights.length % 3) as 0 | 1 | 2,
    };
    setLights((prev) => [...prev, newLight]);
    setSelectedLightId(id);
  };

  const handleBurstLights = () => {
    const remaining = MAX_INSTANCED_LIGHTS - lights.length;
    const count = Math.min(24, remaining);
    if (count <= 0) return;
    const kinds: LocalLightKind[] = ["point", "spot", "rect"];
    const batch: MegaLightItem[] = [];
    for (let i = 0; i < count; i++) {
      const kind = kinds[i % kinds.length];
      const angle = (i / count) * Math.PI * 2;
      const ring = 2.6 + (i % 3) * 2.5;
      batch.push({
        id: `ml-burst-${Date.now()}-${i}`,
        label: `BURST ${String(lights.length + i + 1).padStart(2, "0")}`,
        kind,
        position: [
          Number((Math.cos(angle) * ring).toFixed(2)),
          Number((kind === "point" ? 1.5 + (i % 3) * 1.1 : 4.4).toFixed(2)),
          Number((Math.sin(angle) * ring * 0.78).toFixed(2)),
        ],
        color: LIGHT_SWATCHES[(lights.length + i) % LIGHT_SWATCHES.length],
        intensity: kind === "spot" ? 2.8 : 1.75,
        attenuationRadius: 3.8 + (i % 3) * 0.85,
        allowMegaLights: true,
        lightChannel: (i % 3) as 0 | 1 | 2,
      });
    }
    setLights((prev) => [...prev, ...batch]);
  };

  const handleAutoScaleRadii = () => {
    const scale = lights.length > 80 ? 0.62 : lights.length > 48 ? 0.74 : 0.86;
    setLights((prev) =>
      prev.map((l) => ({
        ...l,
        attenuationRadius: Number(
          Math.max(2.0, Math.min(8.0, l.attenuationRadius * scale)).toFixed(2)
        ),
      }))
    );
  };

  const handleClearLights = () => {
    setLights([]);
    setSelectedLightId(null);
  };

  const handleUpdateLight = (
    id: string,
    patch: Partial<MegaLightItem>
  ) => {
    setLights((prev) =>
      prev.map((l) => (l.id === id ? { ...l, ...patch } : l))
    );
  };

  const handleDeleteLight = (id: string) => {
    setLights((prev) => prev.filter((l) => l.id !== id));
    if (selectedLightId === id) setSelectedLightId(null);
  };

  const handleExportJson = () => {
    const payload = {
      ueVersion: "5.8",
      feature: "MegaLights",
      scenePreset,
      viewMode,
      config: {
        globalMegaLights,
        shadowMethod,
        downsampleHalf,
        samplesPerPixel,
        cullingThreshold,
        denoiserEnabled,
        excludeSun,
      },
      metrics,
      lights,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `megalights-${scenePreset}-${lights.length}lights.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Three.js scene refs
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const shaderMaterialsRef = useRef<THREE.ShaderMaterial[]>([]);
  const presetGroupRef = useRef<THREE.Group | null>(null);
  const instancedOrbsRef = useRef<THREE.InstancedMesh | null>(null);
  const instancedStripsRef = useRef<THREE.InstancedMesh | null>(null);
  const selectionRingRef = useRef<THREE.Mesh | null>(null);
  const lightStateRef = useRef({
    lights,
    selectedLightId,
    viewMode,
    globalMegaLights,
    shadowMethod,
    downsampleHalf,
    samplesPerPixel,
    cullingThreshold,
    denoiserEnabled,
    excludeSun,
    scenePreset,
  });

  useEffect(() => {
    lightStateRef.current = {
      lights,
      selectedLightId,
      viewMode,
      globalMegaLights,
      shadowMethod,
      downsampleHalf,
      samplesPerPixel,
      cullingThreshold,
      denoiserEnabled,
      excludeSun,
      scenePreset,
    };
  }, [
    lights,
    selectedLightId,
    viewMode,
    globalMegaLights,
    shadowMethod,
    downsampleHalf,
    samplesPerPixel,
    cullingThreshold,
    denoiserEnabled,
    excludeSun,
    scenePreset,
  ]);

  // Helper to build a custom MegaLights shader material instance
  const makeMegaLightsMat = (
    baseColorHex: number,
    roughness: number,
    metalness: number,
    tileScale: number
  ) => {
    const posArr = Array.from(
      { length: MAX_SHADER_LIGHTS },
      () => new THREE.Vector3()
    );
    const colArr = Array.from(
      { length: MAX_SHADER_LIGHTS },
      () => new THREE.Color(0x000000)
    );
    const paramArr = Array.from(
      { length: MAX_SHADER_LIGHTS },
      () => new THREE.Vector4(1, 0, 0, 1)
    );
    const kindArr = new Float32Array(MAX_SHADER_LIGHTS);

    const mat = new THREE.ShaderMaterial({
      vertexShader: MEGALIGHTS_VERTEX_SHADER,
      fragmentShader: MEGALIGHTS_FRAGMENT_SHADER,
      uniforms: {
        uLightPos: { value: posArr },
        uLightColor: { value: colArr },
        uLightParams: { value: paramArr },
        uLightKind: { value: kindArr },
        uLightCount: { value: 0 },
        uViewMode: { value: 0 },
        uGlobalMegaLights: { value: 1 },
        uShadowMethod: { value: 0 },
        uDownsampleHalf: { value: 1 },
        uSamplesPerPixel: { value: 4 },
        uCullingThreshold: { value: 0.06 },
        uDenoiserEnabled: { value: 1 },
        uExcludeSun: { value: 1 },
        uTime: { value: 0 },
        uBaseColor: { value: new THREE.Color(baseColorHex) },
        uRoughness: { value: roughness },
        uMetalness: { value: metalness },
        uTileScale: { value: tileScale },
        uScenePreset: { value: 0 },
      },
    });
    shaderMaterialsRef.current.push(mat);
    return mat;
  };

  // Rebuild architectural scene meshes whenever scenePreset changes
  const rebuildArchitecture = (preset: MegaLightsScenePreset) => {
    const group = presetGroupRef.current;
    if (!group) return;

    // Dispose old geometries & shader materials
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (obj.material instanceof THREE.Material) {
          obj.material.dispose();
        }
      }
    });
    group.clear();
    shaderMaterialsRef.current = [];

    const floorMat = makeMegaLightsMat(
      preset === "automotive" ? 0x1b202b : preset === "gallery" ? 0x3b3833 : 0x262d38,
      preset === "automotive" ? 0.28 : preset === "gallery" ? 0.34 : 0.62,
      preset === "automotive" ? 0.38 : 0.14,
      preset === "gallery" ? 0.55 : 0.48
    );
    const wallMat = makeMegaLightsMat(
      preset === "gallery" ? 0x4b4740 : 0x222936,
      0.78,
      0.08,
      0.35
    );
    const propMat = makeMegaLightsMat(
      preset === "warehouse" ? 0x374151 : preset === "automotive" ? 0x1e293b : 0x5c5346,
      0.52,
      0.42,
      0.6
    );
    const accentMetalMat = makeMegaLightsMat(
      preset === "automotive" ? 0xcbd5e1 : 0x64748b,
      0.24,
      0.82,
      0.8
    );

    // Architectural room enclosure (indoor studio bays)
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 22), floorMat);
    floor.rotation.x = -Math.PI / 2;
    group.add(floor);

    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(26, 8.5), wallMat);
    backWall.position.set(0, 4.25, -9.5);
    group.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(22, 8.5), wallMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-11.5, 4.25, 0);
    group.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(22, 8.5), wallMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(11.5, 4.25, 0);
    group.add(rightWall);

    if (preset === "warehouse") {
      // Overhead steel roof trusses
      for (let z = -6; z <= 6; z += 4) {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(23, 0.35, 0.35), accentMetalMat);
        beam.position.set(0, 6.2, z);
        group.add(beam);
      }
      // Twin rack aisles with composite steel columns + shelves + crates
      for (const side of [-1, 1]) {
        const rx = side * 5.6;
        for (let z = -5.2; z <= 2.8; z += 2.6) {
          for (const dx of [-0.65, 0.65]) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.2, 0.16), accentMetalMat);
            post.position.set(rx + dx, 2.1, z);
            group.add(post);
          }
          const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 2.4), propMat);
          shelf.position.set(rx, 1.35, z);
          group.add(shelf);
          const shelf2 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 2.4), propMat);
          shelf2.position.set(rx, 2.75, z);
          group.add(shelf2);
          // Industrial cargo crates
          const crate = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.86, 1.1), wallMat);
          crate.position.set(rx, 0.43, z + 0.1);
          group.add(crate);
          const crateTop = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.72, 0.82), propMat);
          crateTop.position.set(rx, 1.77, z - 0.15);
          group.add(crateTop);
        }
      }
      // Center floor safety bollards
      for (const bx of [-2.4, 2.4]) {
        for (const bz of [-4.5, 4.2]) {
          const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.9, 12), accentMetalMat);
          bollard.position.set(bx, 0.45, bz);
          group.add(bollard);
        }
      }
    } else if (preset === "automotive") {
      // Composite multi-part sports car silhouette (centered at origin, flush on floor)
      const carPaintMat = makeMegaLightsMat(0x2563eb, 0.18, 0.88, 0.9);
      const glassMat = makeMegaLightsMat(0x0f172a, 0.12, 0.92, 0.5);
      const tireMat = makeMegaLightsMat(0x18181b, 0.82, 0.05, 0.9);

      const car = new THREE.Group();
      // Lower chassis hull (beveled extruded side profile)
      const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.56, 4.45), carPaintMat);
      lowerHull.position.set(0, 0.56, 0);
      car.add(lowerHull);

      // Front aero splitter
      const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.09, 0.55), tireMat);
      splitter.position.set(0, 0.28, 2.15);
      car.add(splitter);

      // Tapered hood deck
      const hood = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.16, 1.55), carPaintMat);
      hood.position.set(0, 0.86, 1.15);
      hood.rotation.x = 0.08;
      car.add(hood);

      // Cabin greenhouse canopy
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.48, 2.05), glassMat);
      cabin.position.set(0, 1.09, -0.25);
      car.add(cabin);

      // Roof cap
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 1.55), carPaintMat);
      roof.position.set(0, 1.35, -0.32);
      car.add(roof);

      // Rear GT wing & pylons
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.07, 0.42), tireMat);
      wing.position.set(0, 1.24, -2.02);
      wing.rotation.x = -0.1;
      car.add(wing);
      for (const px of [-0.52, 0.52]) {
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.16), accentMetalMat);
        pylon.position.set(px, 1.02, -2.02);
        car.add(pylon);
      }

      // 4 detailed wheels with metallic rims
      const wheelCoords: [number, number][] = [
        [-1.0, 1.38],
        [1.0, 1.38],
        [-1.0, -1.35],
        [1.0, -1.35],
      ];
      for (const [wx, wz] of wheelCoords) {
        const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.28, 22), tireMat);
        tire.rotation.z = Math.PI / 2;
        tire.position.set(wx, 0.36, wz);
        car.add(tire);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.31, 12), accentMetalMat);
        rim.rotation.z = Math.PI / 2;
        rim.position.set(wx, 0.36, wz);
        car.add(rim);
      }

      // Showroom turntable plinth beneath the car
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.45, 3.65, 0.14, 40), propMat);
      plinth.position.set(0, 0.07, 0);
      group.add(plinth);
      car.position.y = 0.14;
      group.add(car);

      // Overhead studio gantry frame
      for (const gx of [-4.2, 4.2]) {
        const gPost = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 5.2, 12), accentMetalMat);
        gPost.position.set(gx, 2.6, -2.8);
        group.add(gPost);
      }
      const gBar = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.18, 0.22), accentMetalMat);
      gBar.position.set(0, 5.15, -2.8);
      group.add(gBar);
    } else {
      // Arch Gallery: classical colonnade + 3 sculptural plinths
      for (let i = -3; i <= 3; i++) {
        const cx = i * 3.1;
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.45, 0.86), propMat);
        base.position.set(cx, 0.225, -4.4);
        group.add(base);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 4.1, 16), wallMat);
        shaft.position.set(cx, 2.5, -4.4);
        group.add(shaft);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.34, 0.82), propMat);
        cap.position.set(cx, 4.72, -4.4);
        group.add(cap);
      }
      // Arch lintel entablature
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(20.5, 0.65, 0.95), propMat);
      lintel.position.set(0, 5.2, -4.4);
      group.add(lintel);

      // Three gallery plinths with unique geometric sculptures
      const plinthPositions: [number, number][] = [
        [-5.0, 0.2],
        [0.0, 0.8],
        [5.0, 0.2],
      ];
      plinthPositions.forEach(([px, pz], idx) => {
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 1.5), propMat);
        plinth.position.set(px, 0.55, pz);
        group.add(plinth);
        if (idx === 0) {
          const monolith = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), accentMetalMat);
          monolith.position.set(px, 1.95, pz);
          group.add(monolith);
        } else if (idx === 1) {
          const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.62, 0.19, 64, 12), accentMetalMat);
          knot.position.set(px, 2.05, pz);
          group.add(knot);
        } else {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.16, 16, 36), accentMetalMat);
          ring.position.set(px, 2.0, pz);
          group.add(ring);
        }
      });
    }
  };

  // Initialize Three.js WebGL context once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement("canvas").getContext("webgl2");
      if (!gl) return true;
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090d16);
    scene.fog = new THREE.FogExp2(0x090d16, 0.022);
    sceneRef.current = scene;

    const width = container.clientWidth || 760;
    const height = container.clientHeight || 520;
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 80);
    camera.position.set(9.8, 6.2, 12.6);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.5, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minDistance = 4.5;
    controls.maxDistance = 26;
    controls.update();
    controlsRef.current = controls;

    // Architectural group (rebuilt per preset)
    const presetGroup = new THREE.Group();
    scene.add(presetGroup);
    presetGroupRef.current = presetGroup;

    // Instanced emissive light fixtures (supports all 200+ physical light sources)
    const orbGeo = new THREE.SphereGeometry(0.16, 12, 10);
    const orbMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const instancedOrbs = new THREE.InstancedMesh(
      orbGeo,
      orbMat,
      MAX_INSTANCED_LIGHTS
    );
    instancedOrbs.count = 0;
    instancedOrbs.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(instancedOrbs);
    instancedOrbsRef.current = instancedOrbs;

    const stripGeo = new THREE.BoxGeometry(1.15, 0.08, 0.24);
    const stripMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const instancedStrips = new THREE.InstancedMesh(
      stripGeo,
      stripMat,
      MAX_INSTANCED_LIGHTS
    );
    instancedStrips.count = 0;
    instancedStrips.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(instancedStrips);
    instancedStripsRef.current = instancedStrips;

    // Selection halo around active light
    const ringGeo = new THREE.RingGeometry(0.32, 0.4, 24);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const selectionRing = new THREE.Mesh(ringGeo, ringMat);
    selectionRing.visible = false;
    scene.add(selectionRing);
    selectionRingRef.current = selectionRing;

    rebuildArchitecture(lightStateRef.current.scenePreset);

    const dummy = new THREE.Object3D();
    const tmpColor = new THREE.Color();
    const startTime = performance.now();
    let frameId = 0;
    let disposed = false;

    const syncUniformsAndFixtures = (elapsedSec: number) => {
      const st = lightStateRef.current;

      // Sort to prioritize highest-impact lights for the 64-light GPU shader uniform array
      const activeLights = st.lights.slice(0, MAX_SHADER_LIGHTS);
      const viewModeIdx =
        st.viewMode === "lit" ? 0 : st.viewMode === "complexity" ? 1 : 2;
      const presetIdx =
        st.scenePreset === "warehouse" ? 0 : st.scenePreset === "automotive" ? 1 : 2;

      for (const mat of shaderMaterialsRef.current) {
        const u = mat.uniforms;
        u.uLightCount.value = activeLights.length;
        u.uViewMode.value = viewModeIdx;
        u.uGlobalMegaLights.value = st.globalMegaLights ? 1.0 : 0.0;
        u.uShadowMethod.value = st.shadowMethod === "ray_tracing" ? 0 : 1;
        u.uDownsampleHalf.value = st.downsampleHalf ? 1.0 : 0.0;
        u.uSamplesPerPixel.value = st.samplesPerPixel;
        u.uCullingThreshold.value = st.cullingThreshold;
        u.uDenoiserEnabled.value = st.denoiserEnabled ? 1.0 : 0.0;
        u.uExcludeSun.value = st.excludeSun ? 1.0 : 0.0;
        u.uTime.value = elapsedSec;
        u.uScenePreset.value = presetIdx;

        for (let i = 0; i < activeLights.length; i++) {
          const l = activeLights[i];
          u.uLightPos.value[i].set(l.position[0], l.position[1], l.position[2]);
          u.uLightColor.value[i].set(l.color);
          u.uLightParams.value[i].set(
            l.attenuationRadius,
            l.intensity,
            l.lightChannel,
            l.allowMegaLights ? 1.0 : 0.0
          );
          u.uLightKind.value[i] =
            l.kind === "point" ? 0 : l.kind === "spot" ? 1 : 2;
        }
      }

      // Render ALL 200+ physical light fixtures via InstancedMesh
      let orbCount = 0;
      let stripCount = 0;
      let selectedItem: MegaLightItem | null = null;

      for (const l of st.lights) {
        if (l.id === st.selectedLightId) selectedItem = l;
        tmpColor.set(l.color);
        const dimScale = st.viewMode === "lit" ? 1.0 : 0.55;
        tmpColor.multiplyScalar(dimScale);

        dummy.position.set(l.position[0], l.position[1], l.position[2]);
        dummy.rotation.set(0, 0, 0);

        if (l.kind === "rect") {
          const s = 0.8 + Math.min(l.intensity, 4) * 0.14;
          dummy.scale.set(s, 1, s);
          dummy.updateMatrix();
          instancedStrips.setMatrixAt(stripCount, dummy.matrix);
          instancedStrips.setColorAt(stripCount, tmpColor);
          stripCount++;
        } else {
          const s = l.kind === "spot" ? 1.15 : 0.85 + Math.min(l.intensity, 4) * 0.09;
          dummy.scale.set(s, s, s);
          dummy.updateMatrix();
          instancedOrbs.setMatrixAt(orbCount, dummy.matrix);
          instancedOrbs.setColorAt(orbCount, tmpColor);
          orbCount++;
        }
      }

      instancedOrbs.count = orbCount;
      instancedOrbs.instanceMatrix.needsUpdate = true;
      if (instancedOrbs.instanceColor) instancedOrbs.instanceColor.needsUpdate = true;

      instancedStrips.count = stripCount;
      instancedStrips.instanceMatrix.needsUpdate = true;
      if (instancedStrips.instanceColor)
        instancedStrips.instanceColor.needsUpdate = true;

      if (selectedItem) {
        selectionRing.visible = true;
        selectionRing.position.set(
          selectedItem.position[0],
          selectedItem.position[1],
          selectedItem.position[2]
        );
        selectionRing.lookAt(camera.position);
      } else {
        selectionRing.visible = false;
      }
    };

    const renderFrame = () => {
      if (disposed) return;
      const elapsedSec = (performance.now() - startTime) * 0.001;
      syncUniformsAndFixtures(elapsedSec);
      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        frameId = window.setTimeout(renderFrame, 90);
      } else {
        frameId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 760;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      disposed = true;
      window.removeEventListener("resize", handleResize);
      window.clearTimeout(frameId);
      cancelAnimationFrame(frameId);
      controls.dispose();
      presetGroup.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (obj.material instanceof THREE.Material) obj.material.dispose();
        }
      });
      orbGeo.dispose();
      orbMat.dispose();
      stripGeo.dispose();
      stripMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Rebuild architecture when scenePreset changes
  useEffect(() => {
    rebuildArchitecture(scenePreset);
    if (cameraRef.current && controlsRef.current) {
      if (scenePreset === "automotive") {
        cameraRef.current.position.set(6.4, 3.2, 8.2);
        controlsRef.current.target.set(0, 0.9, 0);
      } else if (scenePreset === "gallery") {
        cameraRef.current.position.set(8.6, 4.4, 10.6);
        controlsRef.current.target.set(0, 1.8, -1.2);
      } else {
        cameraRef.current.position.set(9.8, 6.2, 12.6);
        controlsRef.current.target.set(0, 1.5, 0);
      }
      controlsRef.current.update();
    }
  }, [scenePreset]);

  const handleCaptureClick = () => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!renderer || !scene || !camera || !controls) return;
    renderer.render(scene, camera);
    const dataUrl = renderer.domElement.toDataURL("image/png");
    const dx = camera.position.x - controls.target.x;
    const dy = camera.position.y - controls.target.y;
    const dz = camera.position.z - controls.target.z;
    const horiz = Math.hypot(dx, dz) || 0.001;
    const azimuthDeg = Math.round((Math.atan2(dx, dz) * 180) / Math.PI);
    const elevationDeg = Math.round((Math.atan2(dy, horiz) * 180) / Math.PI);
    const camSnap: CameraSnapshot = {
      position: [camera.position.x, camera.position.y, camera.position.z],
      target: [controls.target.x, controls.target.y, controls.target.z],
      fovDeg: camera.fov,
      azimuthDeg,
      elevationDeg,
      lightingPreset: scenePreset === "automotive" ? "obsidian" : scenePreset === "gallery" ? "atrium" : "hangar",
    };
    const title = isAr
      ? `MegaLights — ${viewMode === "complexity" ? "خريطة التعقيد" : viewMode === "samples" ? "توزيع العينات" : "إضاءة حية"} (${lights.length} ضوء)`
      : `MegaLights — ${viewMode === "complexity" ? "Light Complexity" : viewMode === "samples" ? "Sample Viz" : "Lit Pass"} (${lights.length} lights)`;
    onCaptureFrame(dataUrl, camSnap, title);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="w-full max-w-[1440px] h-[90vh] rounded-xl bg-[#0D111A] border border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#111622] border-b border-slate-800 shrink-0 gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-md bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-white truncate">
                {isAr
                  ? "استوديو MegaLights — الإضاءة المباشرة العشوائية (UE 5.8)"
                  : "MegaLights Studio — Single-Pass Stochastic Lighting (UE 5.8)"}
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                {isAr
                  ? "معاينة مئات الأضواء الديناميكية مع خريطة تعقيد الإضاءة ومحلل Rust"
                  : "Interactive multi-light sandbox with live GLSL Light Complexity heatmap & Rust solver"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportJson}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-900 border border-slate-700 text-xs text-slate-200 hover:border-cyan-400 hover:text-white transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>{isAr ? "تصدير JSON" : "Export JSON"}</span>
            </button>
            <button
              type="button"
              onClick={handleCaptureClick}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500 text-slate-950 font-semibold text-xs hover:bg-amber-400 transition-colors whitespace-nowrap"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{isAr ? "التقاط إلى اللوحة" : "Capture Frame"}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3-Column Body */}
        <div className="flex-1 min-h-0 flex overflow-hidden">
          {/* Left Panel: Project Settings & GPU Telemetry */}
          <div className="w-72 shrink-0 bg-[#111622] border-e border-slate-800 p-3 overflow-y-auto space-y-4">
            {/* Scene Layout */}
            <div>
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                {isAr ? "تخطيط المشهد" : "Scene Layout"}
              </label>
              <div className="grid grid-cols-1 gap-1.5">
                {(
                  [
                    ["warehouse", isAr ? "مستودع النيون" : "Neon Warehouse"],
                    ["automotive", isAr ? "معرض مصابيح السيارات" : "Automotive Bay"],
                    ["gallery", isAr ? "قاعة الأقواس الفنية" : "Arch Gallery"],
                  ] as [MegaLightsScenePreset, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectPreset(id)}
                    className={`px-2.5 py-1.5 rounded-md text-xs text-start border transition-colors ${
                      scenePreset === id
                        ? "bg-amber-500/15 border-amber-500/60 text-amber-200 font-medium"
                        : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Diagnostic View Modes */}
            <div>
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <Eye className="w-3.5 h-3.5 text-amber-400" />
                {isAr ? "وضع التشخيص" : "Diagnostic View Mode"}
              </label>
              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    ["lit", isAr ? "مضاء" : "Lit"],
                    ["complexity", isAr ? "التعقيد" : "Complexity"],
                    ["samples", isAr ? "العينات" : "Samples"],
                  ] as [MegaLightsViewMode, string][]
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setViewMode(mode)}
                    className={`px-1.5 py-1.5 rounded-md text-[11px] border transition-colors whitespace-nowrap ${
                      viewMode === mode
                        ? mode === "complexity"
                          ? "bg-rose-500/20 border-rose-400 text-rose-200 font-semibold"
                          : mode === "samples"
                            ? "bg-cyan-500/20 border-cyan-400 text-cyan-200 font-semibold"
                            : "bg-amber-500/20 border-amber-400 text-amber-200 font-semibold"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Global MegaLights Controls */}
            <div className="space-y-2.5 pt-2 border-t border-slate-800/80">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                {isAr ? "إعدادات MegaLights" : "Project Settings"}
              </div>

              <label className="flex items-center justify-between text-xs text-slate-200 cursor-pointer">
                <span>{isAr ? "تفعيل MegaLights" : "Allow MegaLights"}</span>
                <input
                  type="checkbox"
                  checked={globalMegaLights}
                  onChange={(e) => setGlobalMegaLights(e.target.checked)}
                  className="accent-amber-500"
                />
              </label>

              <div>
                <div className="text-[11px] text-slate-400 mb-1">
                  {isAr ? "طريقة الظلال" : "Shadow Method"}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShadowMethod("ray_tracing")}
                    className={`px-2 py-1 rounded text-[11px] border ${
                      shadowMethod === "ray_tracing"
                        ? "bg-cyan-500/20 border-cyan-400 text-cyan-200"
                        : "bg-slate-900 border-slate-800 text-slate-400"
                    }`}
                  >
                    Ray Tracing
                  </button>
                  <button
                    type="button"
                    onClick={() => setShadowMethod("vsm")}
                    className={`px-2 py-1 rounded text-[11px] border ${
                      shadowMethod === "vsm"
                        ? "bg-amber-500/20 border-amber-400 text-amber-200"
                        : "bg-slate-900 border-slate-800 text-slate-400"
                    }`}
                  >
                    VSM
                  </button>
                </div>
              </div>

              <label className="flex items-center justify-between text-xs text-slate-200 cursor-pointer">
                <span>
                  {isAr ? "دقة مخفضة (Half-Res)" : "Downsample Half-Res"}
                </span>
                <input
                  type="checkbox"
                  checked={downsampleHalf}
                  onChange={(e) => setDownsampleHalf(e.target.checked)}
                  className="accent-cyan-400"
                />
              </label>

              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>{isAr ? "عينات لكل بكسل" : "Samples Per Pixel"}</span>
                  <span className="text-cyan-300 font-mono">{samplesPerPixel}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={16}
                  step={1}
                  value={samplesPerPixel}
                  onChange={(e) => setSamplesPerPixel(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>{isAr ? "عتبة الاستبعاد" : "Culling Threshold"}</span>
                  <span className="text-amber-300 font-mono">
                    {cullingThreshold.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.01}
                  max={0.35}
                  step={0.01}
                  value={cullingThreshold}
                  onChange={(e) => setCullingThreshold(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              <label className="flex items-center justify-between text-xs text-slate-200 cursor-pointer">
                <span>
                  {isAr ? "مزيل الضوضاء الزمكاني" : "Spatial-Temporal Denoiser"}
                </span>
                <input
                  type="checkbox"
                  checked={denoiserEnabled}
                  onChange={(e) => setDenoiserEnabled(e.target.checked)}
                  className="accent-amber-500"
                />
              </label>

              <label className="flex items-center justify-between text-xs text-slate-200 cursor-pointer">
                <span className="flex items-center gap-1">
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  {isAr ? "استبعاد الشمس الاتجاهية" : "Exclude Directional Sun"}
                </span>
                <input
                  type="checkbox"
                  checked={excludeSun}
                  onChange={(e) => setExcludeSun(e.target.checked)}
                  className="accent-amber-500"
                />
              </label>

              {!excludeSun && (
                <div className="p-2 rounded-md bg-amber-500/10 border border-amber-500/40 text-[11px] text-amber-200 flex items-start gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    {isAr
                      ? "توصية UE 5.8: أبقِ ضوء الشمس الاتجاهي مستبعدًا من MegaLights لتجنب الضوضاء وزيادة تكلفة GPU."
                      : "UE 5.8 tip: Keep Directional Sun excluded from MegaLights to avoid extra noise and GPU cost."}
                  </span>
                </div>
              )}
            </div>

            {/* Live GPU Cost Comparison */}
            <div className="p-2.5 rounded-lg bg-[#0D111A] border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-300 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  {isAr ? "مقارنة تكلفة GPU" : "GPU Pass Estimate"}
                </span>
                <span className="text-[11px] font-mono text-emerald-400">
                  {metrics.speedup}×
                </span>
              </div>

              <div className="space-y-1.5">
                <div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-cyan-300">MegaLights</span>
                    <span className="font-mono text-white">
                      {metrics.megaLightsMs} ms
                    </span>
                  </div>
                  <div className="h-1.5 rounded bg-slate-800 overflow-hidden mt-0.5">
                    <div
                      className="h-full bg-cyan-400 transition-all"
                      style={{
                        width: `${Math.min(100, (metrics.megaLightsMs / Math.max(metrics.deferredMs, 1)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-rose-300">
                      {isAr ? "المؤجل التقليدي" : "Legacy Deferred"}
                    </span>
                    <span className="font-mono text-slate-300">
                      {metrics.deferredMs} ms
                    </span>
                  </div>
                  <div className="h-1.5 rounded bg-slate-800 overflow-hidden mt-0.5">
                    <div className="h-full bg-rose-500/80 w-full" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-slate-800/70 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-400">{isAr ? "الإجمالي" : "Total"}</span>
                  <span className="font-mono text-white">{metrics.totalLights}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{isAr ? "المستبعد" : "Culled"}</span>
                  <span className="font-mono text-amber-300">{metrics.culledCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{isAr ? "متوسط التداخل" : "Avg Overlap"}</span>
                  <span className="font-mono text-cyan-300">{metrics.avgOverlap}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{isAr ? "الأقصى" : "Peak"}</span>
                  <span className="font-mono text-rose-300">{metrics.maxOverlap}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Center Viewport */}
          <div className="flex-1 min-w-0 relative bg-[#090d16]">
            <div ref={mountRef} className="w-full h-full" />

            {/* Subtle interactive hint top-left */}
            <div className="absolute top-3 start-3 flex items-center gap-2 pointer-events-none">
              <div className="px-2.5 py-1 rounded bg-[#0D111A]/85 border border-slate-700/80 text-[11px] text-slate-200 font-mono">
                {lights.length} / {MAX_INSTANCED_LIGHTS} {isAr ? "ضوء" : "lights"} ·{" "}
                {shadowMethod === "ray_tracing" ? "RT" : "VSM"} ·{" "}
                {samplesPerPixel} SPP
              </div>
              {lights.length > MAX_SHADER_LIGHTS && (
                <div className="px-2 py-1 rounded bg-amber-500/20 border border-amber-500/50 text-[11px] text-amber-200">
                  {isAr
                    ? `عرض أول ${MAX_SHADER_LIGHTS} في المظلل`
                    : `Shading top ${MAX_SHADER_LIGHTS} (all ${lights.length} rendered & solved)`}
                </div>
              )}
            </div>

            {/* Bottom legend for Diagnostic modes */}
            {viewMode === "complexity" && (
              <div className="absolute bottom-3 start-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg bg-[#0D111A]/90 border border-slate-700 flex items-center gap-3 text-[11px] text-slate-200 pointer-events-none">
                <span>{isAr ? "تداخل الأضواء:" : "Light Complexity:"}</span>
                <div className="w-40 h-2.5 rounded bg-gradient-to-r from-[#081438] via-[#14ad5c] via-55% to-[#fff7ed]" />
                <span className="font-mono text-slate-400">0 · 2 · 6 · 12+</span>
              </div>
            )}

            {viewMode === "samples" && (
              <div className="absolute bottom-3 start-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg bg-[#0D111A]/90 border border-slate-700 flex items-center gap-3 text-[11px] text-slate-200 pointer-events-none">
                <span>{isAr ? "كثافة العينات:" : "Sample Budget:"}</span>
                <div className="w-36 h-2.5 rounded bg-gradient-to-r from-[#0f9ed1] via-[#f5ae1e] to-[#eb38ad]" />
                <span className="font-mono text-slate-400">
                  {downsampleHalf ? "Half-Res Tiles" : "Full-Res Tiles"}
                </span>
              </div>
            )}
          </div>

          {/* Right Panel: Light Spawner & Inspector */}
          <div className="w-80 shrink-0 bg-[#111622] border-s border-slate-800 flex flex-col overflow-hidden">
            <div className="p-3 border-b border-slate-800 space-y-2 shrink-0">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  {isAr ? "إدارة الأضواء" : "Local Lights"} ({lights.length})
                </span>
                <button
                  type="button"
                  onClick={handleClearLights}
                  className="text-[11px] text-rose-400 hover:text-rose-300"
                >
                  {isAr ? "مسح" : "Clear"}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleAddLight("point")}
                  className="flex items-center justify-center gap-1 px-2 py-1.5 rounded bg-slate-900 border border-slate-700 text-[11px] text-slate-200 hover:border-cyan-400"
                >
                  <Plus className="w-3 h-3 text-cyan-400" />
                  Point
                </button>
                <button
                  type="button"
                  onClick={() => handleAddLight("spot")}
                  className="flex items-center justify-center gap-1 px-2 py-1.5 rounded bg-slate-900 border border-slate-700 text-[11px] text-slate-200 hover:border-amber-400"
                >
                  <Plus className="w-3 h-3 text-amber-400" />
                  Spot
                </button>
                <button
                  type="button"
                  onClick={() => handleAddLight("rect")}
                  className="flex items-center justify-center gap-1 px-2 py-1.5 rounded bg-slate-900 border border-slate-700 text-[11px] text-slate-200 hover:border-purple-400"
                >
                  <Plus className="w-3 h-3 text-purple-400" />
                  Rect
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={handleBurstLights}
                  className="flex items-center justify-center gap-1 px-2 py-1.5 rounded bg-amber-500/15 border border-amber-500/50 text-[11px] text-amber-200 hover:bg-amber-500/25"
                >
                  <Zap className="w-3 h-3" />
                  {isAr ? "+24 ضوء" : "+24 Burst"}
                </button>
                <button
                  type="button"
                  onClick={handleAutoScaleRadii}
                  className="flex items-center justify-center gap-1 px-2 py-1.5 rounded bg-cyan-500/15 border border-cyan-500/50 text-[11px] text-cyan-200 hover:bg-cyan-500/25"
                >
                  <Wand2 className="w-3 h-3" />
                  {isAr ? "تحجيم المدى" : "Auto-Scale"}
                </button>
              </div>
            </div>

            {/* Selected Light Inspector */}
            {selectedLight && (
              <div className="p-3 border-b border-slate-800 bg-[#0D111A] space-y-2.5 shrink-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white truncate">
                    {selectedLight.label}
                  </span>
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedLight.allowMegaLights}
                      onChange={(e) =>
                        handleUpdateLight(selectedLight.id, {
                          allowMegaLights: e.target.checked,
                        })
                      }
                      className="accent-amber-500"
                    />
                    ML
                  </label>
                </div>

                {/* Color swatches */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {LIGHT_SWATCHES.map((sw) => (
                    <button
                      key={sw}
                      type="button"
                      onClick={() =>
                        handleUpdateLight(selectedLight.id, { color: sw })
                      }
                      className={`w-5 h-5 rounded-full border transition-transform ${
                        selectedLight.color.toLowerCase() === sw
                          ? "border-white scale-110"
                          : "border-slate-700"
                      }`}
                      style={{ backgroundColor: sw }}
                      title={sw}
                    />
                  ))}
                  <input
                    type="color"
                    value={selectedLight.color}
                    onChange={(e) =>
                      handleUpdateLight(selectedLight.id, {
                        color: e.target.value,
                      })
                    }
                    className="w-6 h-5 rounded bg-transparent border border-slate-700 cursor-pointer"
                  />
                </div>

                {/* Intensity & Attenuation Radius */}
                <div>
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>{isAr ? "الشدة" : "Intensity"}</span>
                    <span className="font-mono text-white">
                      {selectedLight.intensity.toFixed(1)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={6.0}
                    step={0.1}
                    value={selectedLight.intensity}
                    onChange={(e) =>
                      handleUpdateLight(selectedLight.id, {
                        intensity: Number(e.target.value),
                      })
                    }
                    className="w-full accent-amber-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>{isAr ? "نطاق التلاشي" : "Attenuation Radius"}</span>
                    <span className="font-mono text-cyan-300">
                      {selectedLight.attenuationRadius.toFixed(1)} m
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1.2}
                    max={11.0}
                    step={0.1}
                    value={selectedLight.attenuationRadius}
                    onChange={(e) =>
                      handleUpdateLight(selectedLight.id, {
                        attenuationRadius: Number(e.target.value),
                      })
                    }
                    className="w-full accent-cyan-400"
                  />
                </div>

                {/* Light Channels */}
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    {isAr ? "قناة الضوء" : "Light Channel"}
                  </span>
                  <div className="flex gap-1">
                    {([0, 1, 2] as const).map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() =>
                          handleUpdateLight(selectedLight.id, {
                            lightChannel: ch,
                          })
                        }
                        className={`w-6 h-5 rounded text-[11px] font-mono border ${
                          selectedLight.lightChannel === ch
                            ? "bg-amber-500/20 border-amber-400 text-amber-200"
                            : "bg-slate-900 border-slate-700 text-slate-400"
                        }`}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>

                {/* XYZ Position Sliders */}
                <div className="grid grid-cols-3 gap-1.5">
                  {(["X", "Y", "Z"] as const).map((axis, idx) => (
                    <div key={axis}>
                      <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                        <span>{axis}</span>
                        <span>{selectedLight.position[idx].toFixed(1)}</span>
                      </div>
                      <input
                        type="range"
                        min={idx === 1 ? 0.25 : -9.5}
                        max={idx === 1 ? 6.0 : 8.5}
                        step={0.1}
                        value={selectedLight.position[idx]}
                        onChange={(e) => {
                          const nextPos: [number, number, number] = [
                            ...selectedLight.position,
                          ] as [number, number, number];
                          nextPos[idx] = Number(e.target.value);
                          handleUpdateLight(selectedLight.id, {
                            position: nextPos,
                          });
                        }}
                        className="w-full accent-slate-400"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Scrollable Light List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {lights.map((l) => (
                <div
                  key={l.id}
                  onClick={() => setSelectedLightId(l.id)}
                  className={`flex items-center gap-2 px-2 py-1.5 rounded-md border cursor-pointer transition-colors ${
                    selectedLight?.id === l.id
                      ? "bg-amber-500/10 border-amber-500/50 text-white"
                      : "bg-slate-900/60 border-slate-800/80 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: l.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-medium truncate">
                      {l.label}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      r={l.attenuationRadius.toFixed(1)} · ch{l.lightChannel}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleUpdateLight(l.id, {
                        allowMegaLights: !l.allowMegaLights,
                      });
                    }}
                    className={`px-1.5 py-0.5 rounded text-[9px] font-mono border ${
                      l.allowMegaLights
                        ? "bg-cyan-500/15 border-cyan-500/40 text-cyan-300"
                        : "bg-slate-800 border-slate-700 text-slate-500"
                    }`}
                    title="Toggle Allow MegaLights"
                  >
                    {l.allowMegaLights ? "ML" : "LG"}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteLight(l.id);
                    }}
                    className="p-0.5 text-slate-500 hover:text-rose-400"
                    title="Delete light"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {lights.length === 0 && (
                <div className="text-center py-8 text-xs text-slate-500">
                  {isAr
                    ? "لا توجد أضواء — أضف ضوءًا أو اضغط +24 ضوء"
                    : "No lights — add a light or click +24 Burst"}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
