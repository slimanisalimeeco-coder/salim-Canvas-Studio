import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  Bot,
  Box,
  Camera,
  Download,
  Grid,
  Move,
  Palette,
  Pause,
  Play,
  Plus,
  Send,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  CameraSnapshot,
  CharacterPosePreset,
  Language,
  ScrapbookSnapItem,
  ToonAgentState,
  ToonCharacterGoal,
  ToonPalettePreset,
  ToonPropItem,
  ToonPropShape,
} from "../types";

interface StylizedSnapStudioModalProps {
  lang: Language;
  onClose: () => void;
  onSendSnapToCanvas: (dataUrl: string, camera: CameraSnapshot, title: string) => void;
}

type RightTab = "characters" | "objects" | "scrapbook";

const SCRAPBOOK_KEY = "rustcanvas_scrapbook_v1";
const YARD_RADIUS = 11.2;
const TREE_POS: [number, number] = [-7.2, 4.6];
const TREE_POS_2: [number, number] = [-0.6, 8.2];

// Multi-level world layout definitions
const TERRACE_POS: [number, number] = [-4.6, -3.4];
const TERRACE_R = 3.8;
const TERRACE_Y = 1.35;

const SUMMIT_POS: [number, number] = [4.9, -4.1];
const SUMMIT_R = 3.5;
const SUMMIT_Y = 2.6;

const PLAYDECK_POS: [number, number] = [4.8, 4.5];
const PLAYDECK_R = 3.4;
const PLAYDECK_Y = 1.1;

interface WorldRamp {
  a: [number, number];
  b: [number, number];
  ya: number;
  yb: number;
  halfWidth: number;
}

const WORLD_RAMPS: WorldRamp[] = [
  { a: [-1.0, -0.4], b: [-2.8, -1.9], ya: 0, yb: TERRACE_Y, halfWidth: 1.0 },
  { a: [-1.2, -3.7], b: [1.8, -4.0], ya: TERRACE_Y, yb: SUMMIT_Y, halfWidth: 0.95 },
  { a: [1.6, 0.0], b: [3.6, -1.9], ya: 0, yb: SUMMIT_Y, halfWidth: 1.0 },
  { a: [1.6, 2.2], b: [3.1, 3.3], ya: 0, yb: PLAYDECK_Y, halfWidth: 0.95 },
];

function getRampHeight(x: number, z: number, r: WorldRamp): number {
  const abx = r.b[0] - r.a[0];
  const abz = r.b[1] - r.a[1];
  const lenSq = abx * abx + abz * abz;
  if (lenSq < 0.001) return -1;
  const apx = x - r.a[0];
  const apz = z - r.a[1];
  const t = (apx * abx + apz * abz) / lenSq;
  if (t < -0.1 || t > 1.1) return -1;
  const tc = Math.max(0, Math.min(1, t));
  const cx = r.a[0] + abx * tc;
  const cz = r.a[1] + abz * tc;
  const perp = Math.hypot(x - cx, z - cz);
  if (perp > r.halfWidth) return -1;
  return r.ya + (r.yb - r.ya) * tc;
}

function getTerrainHeight(x: number, z: number): number {
  let h = 0;
  if (Math.hypot(x - TERRACE_POS[0], z - TERRACE_POS[1]) <= TERRACE_R + 0.1) {
    h = Math.max(h, TERRACE_Y);
  }
  if (Math.hypot(x - SUMMIT_POS[0], z - SUMMIT_POS[1]) <= SUMMIT_R + 0.1) {
    h = Math.max(h, SUMMIT_Y);
  }
  if (Math.hypot(x - PLAYDECK_POS[0], z - PLAYDECK_POS[1]) <= PLAYDECK_R + 0.1) {
    h = Math.max(h, PLAYDECK_Y);
  }
  for (const r of WORLD_RAMPS) {
    const rh = getRampHeight(x, z, r);
    if (rh >= 0) h = Math.max(h, rh);
  }
  return h;
}

const EVOLUTION_LEVELS = [
  { level: 1, xpReq: 3, titleEn: "Explorer", titleAr: "مستكشف", scale: 0.72, speed: 1.85 },
  { level: 2, xpReq: 5, titleEn: "Adventurer", titleAr: "مغامر", scale: 0.8, speed: 2.15 },
  { level: 3, xpReq: 7, titleEn: "Champion", titleAr: "بطل", scale: 0.88, speed: 2.45 },
  { level: 4, xpReq: 10, titleEn: "Sky Hero", titleAr: "بطل السماء", scale: 0.96, speed: 2.75 },
  { level: 5, xpReq: 99, titleEn: "Legend", titleAr: "أسطورة", scale: 1.05, speed: 3.1 },
];

function getEvolutionInfo(level: number) {
  return EVOLUTION_LEVELS[Math.max(0, Math.min(EVOLUTION_LEVELS.length - 1, level - 1))];
}

function makeQuestForGoal(goal: ToonCharacterGoal, lang: Language): { label: string; target: number } {
  switch (goal) {
    case "climb_terrace":
      return { label: lang === "ar" ? "اصعد الشرفة (المستوى 2)" : "Reach Sky Terrace", target: 1 };
    case "climb_summit":
      return { label: lang === "ar" ? "تسلّق القمة (المستوى 3)" : "Ascend Star Summit", target: 1 };
    case "play_deck":
      return { label: lang === "ar" ? "العب في ساحة اللعب" : "Play on Play Deck", target: 2 };
    case "collect_gems":
      return { label: lang === "ar" ? "اجمع جوهرتين" : "Collect 2 Star Gems", target: 2 };
    case "seek_ball":
      return { label: lang === "ar" ? "اركل الكرة 3 مرات" : "Kick Ball 3 Times", target: 3 };
    case "greet_friend":
      return { label: lang === "ar" ? "حيّ صديقين" : "Greet 2 Friends", target: 2 };
    case "inspect_prop":
      return { label: lang === "ar" ? "استكشف شيئين" : "Inspect 2 Props", target: 2 };
    case "rest_tree":
      return { label: lang === "ar" ? "استرح تحت الشجرة" : "Rest at Tree Shade", target: 1 };
    default:
      return { label: lang === "ar" ? "أكمل 3 مهام" : "Complete 3 Actions", target: 3 };
  }
}

const PALETTES: Record<
  ToonPalettePreset,
  {
    label: string;
    sky: string;
    ground: string;
    ink: string;
    tree: string;
  }
> = {
  sunny_brisbane: {
    label: "Sunny Brisbane",
    sky: "#8bd3f7",
    ground: "#7fc96f",
    ink: "#26233d",
    tree: "#50a862",
  },
  backyard_pastel: {
    label: "Backyard Pastel",
    sky: "#c7e9fb",
    ground: "#a8df9f",
    ink: "#3a324d",
    tree: "#76c48c",
  },
  golden_hour: {
    label: "Golden Hour",
    sky: "#f7be85",
    ground: "#9bbf5e",
    ink: "#3d2226",
    tree: "#6a9e52",
  },
  ink_sketch: {
    label: "Ink Sketch",
    sky: "#f4efe6",
    ground: "#e4dccd",
    ink: "#1c1917",
    tree: "#a8b5a0",
  },
};

const STICKER_CHOICES = ["STAR", "SUNNY", "BEST", "WOW", "SNAP", "2D/3D"];
const PROP_COLOR_SWATCHES = [
  "#f43f5e",
  "#f59e0b",
  "#22c55e",
  "#38bdf8",
  "#a855f7",
  "#fb7185",
  "#14b8a6",
  "#fde047",
];

interface PropCatalogItem {
  shape: ToonPropShape;
  labelEn: string;
  labelAr: string;
  color: string;
  bouncy: boolean;
  collectible: boolean;
}

const PROP_CATALOG: PropCatalogItem[] = [
  { shape: "sphere", labelEn: "Ball", labelAr: "كرة", color: "#f43f5e", bouncy: true, collectible: false },
  { shape: "octahedron", labelEn: "Star Gem", labelAr: "جوهرة", color: "#fde047", bouncy: false, collectible: true },
  { shape: "box", labelEn: "Gift Box", labelAr: "صندوق هدية", color: "#a855f7", bouncy: true, collectible: false },
  { shape: "torus", labelEn: "Play Hoop", labelAr: "حلقة", color: "#38bdf8", bouncy: false, collectible: false },
  { shape: "cone", labelEn: "Party Cone", labelAr: "مخروط", color: "#fb923c", bouncy: false, collectible: false },
  { shape: "cylinder", labelEn: "Toy Drum", labelAr: "طبلة", color: "#22c55e", bouncy: false, collectible: false },
];

const EXTRA_CHARACTER_PRESETS = [
  { name: "Pip", coat: "#a855f7", accent: "#fde047", roleGoal: "seek_ball" as ToonCharacterGoal },
  { name: "Coco", coat: "#fb923c", accent: "#fef08a", roleGoal: "collect_gems" as ToonCharacterGoal },
  { name: "Luna", coat: "#6366f1", accent: "#fbcfe8", roleGoal: "greet_friend" as ToonCharacterGoal },
];

const INITIAL_AGENTS: Array<{
  id: string;
  name: string;
  coat: string;
  accent: string;
  roleGoal: ToonCharacterGoal;
  pos: [number, number];
}> = [
  { id: "agent-blue", name: "Blue", coat: "#5b9bd5", accent: "#f4b942", roleGoal: "climb_terrace", pos: [-1.4, 2.2] },
  { id: "agent-sunny", name: "Sunny", coat: "#f59e0b", accent: "#fef3c7", roleGoal: "collect_gems", pos: [1.8, 1.4] },
  { id: "agent-berry", name: "Berry", coat: "#fb7185", accent: "#ffe4e6", roleGoal: "climb_summit", pos: [0.4, 3.8] },
  { id: "agent-minty", name: "Minty", coat: "#2dd4bf", accent: "#ccfbf1", roleGoal: "play_deck", pos: [-2.4, 4.4] },
];

const INITIAL_PROPS: ToonPropItem[] = [
  {
    id: "prop-ball-1",
    label: "Red Ball",
    shape: "sphere",
    color: "#f43f5e",
    scale: 1.0,
    position: [4.6, PLAYDECK_Y + 0.36, 4.4],
    bouncy: true,
    collectible: false,
    interactions: 0,
  },
  {
    id: "prop-gem-1",
    label: "Terrace Gem",
    shape: "octahedron",
    color: "#fde047",
    scale: 1.0,
    position: [-4.8, TERRACE_Y + 0.56, -3.4],
    bouncy: false,
    collectible: true,
    interactions: 0,
  },
  {
    id: "prop-gem-2",
    label: "Summit Star",
    shape: "octahedron",
    color: "#38bdf8",
    scale: 1.15,
    position: [5.0, SUMMIT_Y + 0.65, -4.1],
    bouncy: false,
    collectible: true,
    interactions: 0,
  },
  {
    id: "prop-crate-1",
    label: "Gift Box",
    shape: "box",
    color: "#a855f7",
    scale: 1.0,
    position: [-3.2, 0.42, 3.6],
    bouncy: true,
    collectible: false,
    interactions: 0,
  },
  {
    id: "prop-ring-1",
    label: "Play Hoop",
    shape: "torus",
    color: "#38bdf8",
    scale: 1.1,
    position: [6.0, PLAYDECK_Y + 0.5, 5.2],
    bouncy: false,
    collectible: false,
    interactions: 0,
  },
  {
    id: "prop-drum-1",
    label: "Toy Drum",
    shape: "cylinder",
    color: "#22c55e",
    scale: 1.05,
    position: [-5.6, TERRACE_Y + 0.45, -2.0],
    bouncy: false,
    collectible: false,
    interactions: 0,
  },
];

function makeToonRamp(bands: number): THREE.DataTexture {
  const safeBands = Math.max(2, Math.min(5, Math.round(bands)));
  const data = new Uint8Array(safeBands * 4);
  for (let i = 0; i < safeBands; i++) {
    const shade = Math.round(115 + (i / (safeBands - 1)) * 140);
    data[i * 4] = shade;
    data[i * 4 + 1] = shade;
    data[i * 4 + 2] = shade;
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, safeBands, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

function createConstantOutlineMaterial(inkHex: string): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uInkColor: { value: new THREE.Color(inkHex) },
      uPixelThickness: { value: 2.8 },
      uViewportHeight: { value: 520 },
      uFovRad: { value: THREE.MathUtils.degToRad(45) },
    },
    vertexShader: `
      uniform float uPixelThickness;
      uniform float uViewportHeight;
      uniform float uFovRad;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        float dist = max(0.25, -mvPos.z);
        float worldHeightAtDist = 2.0 * dist * tan(uFovRad * 0.5);
        float extrude = clamp((uPixelThickness * worldHeightAtDist) / max(1.0, uViewportHeight), 0.004, 0.14);
        vec3 extruded = position + normalize(normal) * extrude;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(extruded, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uInkColor;
      void main() {
        gl_FragColor = vec4(uInkColor, 1.0);
      }
    `,
    side: THREE.BackSide,
  });
}

function createPropGeometry(shape: ToonPropShape): THREE.BufferGeometry {
  switch (shape) {
    case "box":
      return new THREE.BoxGeometry(0.68, 0.68, 0.68);
    case "octahedron":
      return new THREE.OctahedronGeometry(0.42, 0);
    case "torus":
      return new THREE.TorusGeometry(0.38, 0.12, 12, 26);
    case "cone":
      return new THREE.ConeGeometry(0.38, 0.85, 16);
    case "cylinder":
      return new THREE.CylinderGeometry(0.34, 0.38, 0.72, 18);
    case "sphere":
    default:
      return new THREE.SphereGeometry(0.36, 20, 16);
  }
}

function createPropDecorGroup(
  shape: ToonPropShape,
  gradientMap: THREE.DataTexture,
  outlineMat: THREE.ShaderMaterial | null,
  propId?: string
): THREE.Group {
  const decor = new THREE.Group();
  decor.name = "propDecor";
  const addAccent = (
    geo: THREE.BufferGeometry,
    colorHex: string,
    pos: [number, number, number],
    rot?: [number, number, number]
  ) => {
    const mat = new THREE.MeshToonMaterial({ color: colorHex, gradientMap });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
    if (propId) mesh.userData.propId = propId;
    if (outlineMat) {
      const ol = new THREE.Mesh(geo, outlineMat);
      ol.renderOrder = -1;
      ol.visible = true;
      mesh.add(ol);
    }
    decor.add(mesh);
  };

  switch (shape) {
    case "box": {
      addAccent(new THREE.BoxGeometry(0.72, 0.72, 0.14), "#fde047", [0, 0, 0]);
      addAccent(new THREE.BoxGeometry(0.14, 0.72, 0.72), "#fde047", [0, 0, 0]);
      addAccent(new THREE.TorusGeometry(0.12, 0.04, 8, 14), "#fde047", [-0.1, 0.4, 0], [0, 0, 0.45]);
      addAccent(new THREE.TorusGeometry(0.12, 0.04, 8, 14), "#fde047", [0.1, 0.4, 0], [0, 0, -0.45]);
      break;
    }
    case "sphere": {
      addAccent(new THREE.TorusGeometry(0.355, 0.036, 8, 24), "#fffbeb", [0, 0, 0], [Math.PI / 2, 0, 0]);
      addAccent(new THREE.SphereGeometry(0.08, 10, 8), "#fde047", [0, 0.34, 0]);
      break;
    }
    case "octahedron": {
      addAccent(new THREE.TorusGeometry(0.49, 0.028, 8, 24), "#ffffff", [0, 0, 0], [Math.PI / 2.4, 0.35, 0]);
      break;
    }
    case "torus": {
      addAccent(new THREE.TorusGeometry(0.28, 0.045, 8, 22), "#fef08a", [0, 0, 0]);
      break;
    }
    case "cone": {
      addAccent(new THREE.TorusGeometry(0.24, 0.04, 8, 18), "#fef08a", [0, -0.05, 0], [Math.PI / 2, 0, 0]);
      addAccent(new THREE.SphereGeometry(0.12, 12, 10), "#fde047", [0, 0.47, 0]);
      break;
    }
    case "cylinder": {
      addAccent(new THREE.CylinderGeometry(0.31, 0.31, 0.06, 18), "#fefce8", [0, 0.36, 0]);
      addAccent(new THREE.TorusGeometry(0.36, 0.035, 8, 20), "#fde047", [0, 0.33, 0], [Math.PI / 2, 0, 0]);
      addAccent(new THREE.TorusGeometry(0.38, 0.035, 8, 20), "#fde047", [0, -0.32, 0], [Math.PI / 2, 0, 0]);
      break;
    }
  }
  return decor;
}

function renderPropThumbnails(paletteKey: ToonPalettePreset, celBands: number): Partial<Record<ToonPropShape, string>> {
  const results: Partial<Record<ToonPropShape, string>> = {};
  const size = 160;
  let renderer: THREE.WebGLRenderer | null = null;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(size, size);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 20);
    camera.position.set(1.55, 1.25, 2.05);
    camera.lookAt(0, 0.02, 0);

    const amb = new THREE.AmbientLight(0xffffff, 0.92);
    const key = new THREE.DirectionalLight(0xfff7e6, 1.35);
    key.position.set(3, 5, 4);
    scene.add(amb, key);

    const grad = makeToonRamp(celBands);
    const outlineMat = createConstantOutlineMaterial(PALETTES[paletteKey].ink);
    outlineMat.uniforms.uPixelThickness.value = 3.2;
    outlineMat.uniforms.uViewportHeight.value = size;
    outlineMat.uniforms.uFovRad.value = THREE.MathUtils.degToRad(36);

    for (const item of PROP_CATALOG) {
      const geo = createPropGeometry(item.shape);
      const mat = new THREE.MeshToonMaterial({ color: item.color, gradientMap: grad });
      const mesh = new THREE.Mesh(geo, mat);
      const outline = new THREE.Mesh(geo, outlineMat);
      outline.renderOrder = -1;
      mesh.add(outline);

      const decor = createPropDecorGroup(item.shape, grad, outlineMat);
      mesh.add(decor);

      // Slight hero tilt so 3D form reads clearly
      mesh.rotation.y = item.shape === "torus" ? 0.45 : -0.45;
      mesh.rotation.x = item.shape === "torus" ? 0.18 : 0.06;
      scene.add(mesh);

      renderer.render(scene, camera);
      results[item.shape] = renderer.domElement.toDataURL("image/png");

      scene.remove(mesh);
      geo.dispose();
      mat.dispose();
      decor.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material !== outlineMat) {
          child.geometry.dispose();
          if (child.material instanceof THREE.Material) child.material.dispose();
        }
      });
    }

    grad.dispose();
    outlineMat.dispose();
  } catch {
    // Graceful empty fallback if WebGL probe fails
  } finally {
    renderer?.dispose();
  }
  return results;
}

function drawFaceCanvas(
  canvas: HTMLCanvasElement,
  params: { blink: number; smile: number; blush: number; ink: string; accent: string }
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = params.accent;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.62, w * 0.34, h * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();

  if (params.blush > 0.02) {
    ctx.fillStyle = `rgba(244, 114, 148, ${Math.min(0.75, params.blush * 0.78)})`;
    ctx.beginPath();
    ctx.ellipse(w * 0.2, h * 0.58, w * 0.1, h * 0.06, 0, 0, Math.PI * 2);
    ctx.ellipse(w * 0.8, h * 0.58, w * 0.1, h * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const eyeOpen = Math.max(0.08, 1 - params.blink);
  const drawEye = (cx: number) => {
    ctx.save();
    ctx.translate(cx, h * 0.37);
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = params.ink;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 32 * eyeOpen, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (eyeOpen > 0.28) {
      ctx.fillStyle = params.ink;
      ctx.beginPath();
      ctx.arc(4, 3, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(8, -2, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };
  drawEye(w * 0.34);
  drawEye(w * 0.66);

  ctx.fillStyle = params.ink;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.54, 18, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = params.ink;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  const mouthY = h * 0.66;
  const curve = 14 + params.smile * 34;
  ctx.moveTo(w * 0.35, mouthY);
  ctx.quadraticCurveTo(w * 0.5, mouthY + curve, w * 0.65, mouthY);
  ctx.stroke();
}

function drawNameTagCanvas(
  canvas: HTMLCanvasElement,
  name: string,
  level: number,
  color: string
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = level >= 4 ? "rgba(69, 26, 3, 0.88)" : "rgba(15, 23, 42, 0.82)";
  ctx.beginPath();
  ctx.roundRect(14, 10, 228, 44, 14);
  ctx.fill();
  ctx.strokeStyle = level >= 3 ? "#fbbf24" : color;
  ctx.lineWidth = level >= 3 ? 5 : 4;
  ctx.stroke();
  ctx.fillStyle = level >= 3 ? "#fef08a" : "#ffffff";
  ctx.font = "bold 23px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`Lv.${level} ★ ${name}`, 128, 33);
}

function createNameTagSprite(name: string, color: string): {
  sprite: THREE.Sprite;
  canvas: HTMLCanvasElement;
  tex: THREE.CanvasTexture;
} {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  drawNameTagCanvas(c, name, 1, color);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.6, 0.4, 1);
  sprite.position.set(0, 2.55, 0);
  return { sprite, canvas: c, tex };
}

interface AgentRuntime {
  id: string;
  name: string;
  coat: string;
  accent: string;
  roleGoal: ToonCharacterGoal;
  activeGoal: ToonCharacterGoal;
  mood: number;
  energy: number;
  score: number;
  level: number;
  xp: number;
  xpToNext: number;
  questLabel: string;
  questProgress: number;
  questTarget: number;
  lastAction: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  phase: number;
  actionCooldown: number;
  celebrateTimer: number;
  levelUpFlash: number;
  wanderTarget: [number, number];
  greetTargetId: string | null;
  group: THREE.Group;
  bodyGroup: THREE.Group;
  leftEar: THREE.Group;
  rightEar: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  evoHalo: THREE.Mesh;
  evoCrown: THREE.Group;
  evoWings: THREE.Group;
  evoStarAura: THREE.Group;
  tagSprite: THREE.Sprite;
  tagCanvas: HTMLCanvasElement;
  tagTex: THREE.CanvasTexture;
  coatMat: THREE.MeshToonMaterial;
  accentMat: THREE.MeshToonMaterial;
  faceCanvas: HTMLCanvasElement;
  faceTex: THREE.CanvasTexture;
  outlineMeshes: THREE.Mesh[];
  lastFaceHash: string;
}

interface PropRuntime {
  id: string;
  label: string;
  shape: ToonPropShape;
  color: string;
  scale: number;
  bouncy: boolean;
  collectible: boolean;
  interactions: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  mesh: THREE.Mesh;
  outline: THREE.Mesh;
  mat: THREE.MeshToonMaterial;
}

function goalLabel(goal: ToonCharacterGoal, lang: Language): string {
  switch (goal) {
    case "seek_ball":
      return lang === "ar" ? "لعب بالكرة" : "Seek Ball";
    case "collect_gems":
      return lang === "ar" ? "جمع الجواهر" : "Collect Gems";
    case "greet_friend":
      return lang === "ar" ? "تحية الأصدقاء" : "Greet Friends";
    case "inspect_prop":
      return lang === "ar" ? "استكشاف الأشياء" : "Inspect Prop";
    case "rest_tree":
      return lang === "ar" ? "راحة تحت الشجرة" : "Rest at Tree";
    case "climb_terrace":
      return lang === "ar" ? "صعود الشرفة (Lv.2)" : "Sky Terrace (Lv.2)";
    case "climb_summit":
      return lang === "ar" ? "تسلّق القمة (Lv.3)" : "Star Summit (Lv.3)";
    case "play_deck":
      return lang === "ar" ? "ساحة اللعب (Lv.2B)" : "Play Deck (Lv.2B)";
    default:
      return lang === "ar" ? "ذكاء تلقائي" : "Auto Brain";
  }
}

export function StylizedSnapStudioModal({
  lang,
  onClose,
  onSendSnapToCanvas,
}: StylizedSnapStudioModalProps) {
  const [rightTab, setRightTab] = useState<RightTab>("characters");
  const [palette, setPalette] = useState<ToonPalettePreset>("sunny_brisbane");
  const [pose, setPose] = useState<CharacterPosePreset>("happy_wave");
  const [outlineEnabled, setOutlineEnabled] = useState(true);
  const [outlinePx, setOutlinePx] = useState(2.8);
  const [celBands, setCelBands] = useState(3);
  const [billboardMode, setBillboardMode] = useState(false);
  const [aiRunning, setAiRunning] = useState(true);
  const [placeMode, setPlaceMode] = useState(false);

  // Control Rig curves (override the currently selected character when adjusted)
  const [blink, setBlink] = useState(0);
  const [smile, setSmile] = useState(0.85);
  const [blush, setBlush] = useState(0.45);
  const [earTiltDeg, setEarTiltDeg] = useState(10);
  const [squashStretch, setSquashStretch] = useState(1.0);
  const [armWave, setArmWave] = useState(0.7);
  const [overrideSelectedRig, setOverrideSelectedRig] = useState(false);

  // Camera viewfinder & scrapbook
  const [showThirds, setShowThirds] = useState(true);
  const [fovDeg, setFovDeg] = useState(46);
  const [flashActive, setFlashActive] = useState(false);
  const [caption, setCaption] = useState("");
  const [sticker, setSticker] = useState("SUNNY");

  // UI snapshots of live world
  const [agentsUi, setAgentsUi] = useState<ToonAgentState[]>(() =>
    INITIAL_AGENTS.map((a) => {
      const q = makeQuestForGoal(a.roleGoal, lang);
      return {
        id: a.id,
        name: a.name,
        coat: a.coat,
        accent: a.accent,
        roleGoal: a.roleGoal,
        activeGoal: a.roleGoal,
        mood: 0.85,
        energy: 0.9,
        score: 0,
        level: 1,
        xp: 0,
        xpToNext: EVOLUTION_LEVELS[0].xpReq,
        evolutionTitle: lang === "ar" ? EVOLUTION_LEVELS[0].titleAr : EVOLUTION_LEVELS[0].titleEn,
        questLabel: q.label,
        questProgress: 0,
        questTarget: q.target,
        lastAction: "Ready to explore!",
      };
    })
  );
  const [selectedAgentId, setSelectedAgentId] = useState<string>(INITIAL_AGENTS[0].id);

  const [propsUi, setPropsUi] = useState<ToonPropItem[]>(INITIAL_PROPS);
  const [selectedPropId, setSelectedPropId] = useState<string | null>(INITIAL_PROPS[0].id);
  const [activityLog, setActivityLog] = useState<string[]>([
    "Blue, Sunny, Berry & Minty joined the yard!",
  ]);

  const [snaps, setSnaps] = useState<ScrapbookSnapItem[]>(() => {
    try {
      const saved = localStorage.getItem(SCRAPBOOK_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(SCRAPBOOK_KEY, JSON.stringify(snaps.slice(0, 12)));
    } catch {
      // ignore quota errors
    }
  }, [snaps]);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const groundRef = useRef<THREE.Mesh | null>(null);
  const gradientMapRef = useRef<THREE.DataTexture | null>(null);
  const outlineMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const agentsRef = useRef<AgentRuntime[]>([]);
  const propsRef = useRef<PropRuntime[]>([]);
  const activityRef = useRef<string[]>(["Blue, Sunny, Berry & Minty joined the yard!"]);
  const [propThumbnails, setPropThumbnails] = useState<Partial<Record<ToonPropShape, string>>>({});
  const [draggingCatalogShape, setDraggingCatalogShape] = useState<ToonPropShape | null>(null);
  const [isDraggingOverScene, setIsDraggingOverScene] = useState(false);

  useEffect(() => {
    setPropThumbnails(renderPropThumbnails(palette, celBands));
  }, [palette, celBands]);

  const spawnAgentFnRef = useRef<
    ((cfg: { id: string; name: string; coat: string; accent: string; roleGoal: ToonCharacterGoal; pos: [number, number] }) => void) | null
  >(null);
  const spawnPropFnRef = useRef<((item: ToonPropItem, dropVy?: number) => void) | null>(null);
  const removePropFnRef = useRef<((id: string) => void) | null>(null);

  // Drag-and-drop & in-scene prop dragging refs
  const dragCatalogItemRef = useRef<PropCatalogItem | null>(null);
  const dragPropRef = useRef<{ id: string; offsetX: number; offsetZ: number } | null>(null);
  const ghostGroupRef = useRef<THREE.Group | null>(null);
  const dropRingRef = useRef<THREE.Mesh | null>(null);
  const ghostShapeRef = useRef<ToonPropShape | null>(null);
  const updateGhostRef = useRef<((item: PropCatalogItem | null, x?: number, z?: number) => void) | null>(null);

  const walkableMeshesRef = useRef<THREE.Object3D[]>([]);
  const awardXpFnRef = useRef<((agentId: string, amount: number, reason: string) => void) | null>(null);

  const orbitRef = useRef({
    azimuth: 18,
    elevation: 25,
    radius: 17.5,
    targetX: 0,
    targetY: 1.0,
    targetZ: -0.5,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  const cfgRef = useRef({
    palette,
    pose,
    outlineEnabled,
    outlinePx,
    celBands,
    billboardMode,
    aiRunning,
    blink,
    smile,
    blush,
    earTiltDeg,
    squashStretch,
    armWave,
    overrideSelectedRig,
    selectedAgentId,
    fovDeg,
  });

  useEffect(() => {
    cfgRef.current = {
      palette,
      pose,
      outlineEnabled,
      outlinePx,
      celBands,
      billboardMode,
      aiRunning,
      blink,
      smile,
      blush,
      earTiltDeg,
      squashStretch,
      armWave,
      overrideSelectedRig,
      selectedAgentId,
      fovDeg,
    };

    if (outlineMatRef.current) {
      outlineMatRef.current.uniforms.uInkColor.value.set(PALETTES[palette].ink);
      outlineMatRef.current.uniforms.uPixelThickness.value = outlinePx;
      outlineMatRef.current.uniforms.uFovRad.value = THREE.MathUtils.degToRad(fovDeg);
    }

    agentsRef.current.forEach((a) => {
      a.outlineMeshes.forEach((m) => {
        m.visible = outlineEnabled;
      });
    });
    propsRef.current.forEach((p) => {
      p.outline.visible = outlineEnabled;
      const decor = p.mesh.getObjectByName("propDecor");
      if (decor && outlineMatRef.current) {
        decor.traverse((o) => {
          if (o instanceof THREE.Mesh && o.material === outlineMatRef.current) {
            o.visible = outlineEnabled;
          }
        });
      }
    });
  }, [
    palette,
    pose,
    outlineEnabled,
    outlinePx,
    celBands,
    billboardMode,
    aiRunning,
    blink,
    smile,
    blush,
    earTiltDeg,
    squashStretch,
    armWave,
    overrideSelectedRig,
    selectedAgentId,
    fovDeg,
  ]);

  const pushLog = (line: string) => {
    activityRef.current = [line, ...activityRef.current].slice(0, 12);
  };

  const updateCam = () => {
    const cam = cameraRef.current;
    if (!cam) return;
    const { azimuth, elevation, radius, targetX, targetY, targetZ } = orbitRef.current;
    const az = THREE.MathUtils.degToRad(azimuth);
    const el = THREE.MathUtils.degToRad(elevation);
    cam.position.set(
      targetX + radius * Math.cos(el) * Math.sin(az),
      targetY + radius * Math.sin(el) + 1.2,
      targetZ + radius * Math.cos(el) * Math.cos(az)
    );
    cam.lookAt(targetX, targetY, targetZ);
  };

  const focusZoneCamera = (zone: "overview" | "terrace" | "summit" | "playdeck") => {
    if (zone === "terrace") {
      orbitRef.current.targetX = TERRACE_POS[0];
      orbitRef.current.targetY = TERRACE_Y + 0.8;
      orbitRef.current.targetZ = TERRACE_POS[1];
      orbitRef.current.radius = 9.5;
      orbitRef.current.elevation = 24;
      orbitRef.current.azimuth = 35;
    } else if (zone === "summit") {
      orbitRef.current.targetX = SUMMIT_POS[0];
      orbitRef.current.targetY = SUMMIT_Y + 0.8;
      orbitRef.current.targetZ = SUMMIT_POS[1];
      orbitRef.current.radius = 9.5;
      orbitRef.current.elevation = 22;
      orbitRef.current.azimuth = -28;
    } else if (zone === "playdeck") {
      orbitRef.current.targetX = PLAYDECK_POS[0];
      orbitRef.current.targetY = PLAYDECK_Y + 0.7;
      orbitRef.current.targetZ = PLAYDECK_POS[1];
      orbitRef.current.radius = 9.2;
      orbitRef.current.elevation = 26;
      orbitRef.current.azimuth = 15;
    } else {
      orbitRef.current.targetX = 0;
      orbitRef.current.targetY = 1.0;
      orbitRef.current.targetZ = -0.5;
      orbitRef.current.radius = 17.5;
      orbitRef.current.elevation = 25;
      orbitRef.current.azimuth = 18;
    }
    updateCam();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(PALETTES.sunny_brisbane.sky);
    sceneRef.current = scene;

    const w = container.clientWidth || 640;
    const h = container.clientHeight || 460;
    const camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 90);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const hemi = new THREE.HemisphereLight("#ffffff", "#93c5fd", 0.92);
    const sun = new THREE.DirectionalLight("#fff7d6", 1.35);
    sun.position.set(6, 10, 7);
    scene.add(hemi, sun);

    let gradientMap = makeToonRamp(3);
    gradientMapRef.current = gradientMap;
    let lastBands = 3;

    const outlineMat = createConstantOutlineMaterial(PALETTES.sunny_brisbane.ink);
    outlineMat.uniforms.uViewportHeight.value = h;
    outlineMatRef.current = outlineMat;
    const envOutlines: THREE.Mesh[] = [];

    const addEnvOutlined = (
      parent: THREE.Object3D,
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      pos: [number, number, number]
    ) => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...pos);
      const hull = new THREE.Mesh(geo, outlineMat);
      hull.renderOrder = -1;
      mesh.add(hull);
      envOutlines.push(hull);
      parent.add(mesh);
      return mesh;
    };

    const groundMat = new THREE.MeshToonMaterial({
      color: PALETTES.sunny_brisbane.ground,
      gradientMap,
    });
    // Outer sweeping horizon meadow
    const outerMeadowMat = new THREE.MeshToonMaterial({
      color: "#69b95f",
      gradientMap,
    });
    const outerMeadow = new THREE.Mesh(new THREE.CircleGeometry(34, 48), outerMeadowMat);
    outerMeadow.rotation.x = -Math.PI / 2;
    outerMeadow.position.y = -0.04;
    scene.add(outerMeadow);

    const ground = new THREE.Mesh(new THREE.CircleGeometry(YARD_RADIUS + 1.6, 56), groundMat);
    ground.rotation.x = -Math.PI / 2;
    groundRef.current = ground;
    scene.add(ground);

    const walkable: THREE.Object3D[] = [ground];

    // Central Meadow plaza stone ring
    const plazaMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(2.15, 2.3, 0.08, 28),
      new THREE.MeshToonMaterial({ color: "#e5e0d5", gradientMap })
    );
    plazaMesh.position.set(0, 0.03, 0.8);
    scene.add(plazaMesh);

    // Subtle yard boundary ring + cute fence posts around expanded island
    const ringGeo = new THREE.RingGeometry(YARD_RADIUS - 0.08, YARD_RADIUS + 0.08, 72);
    const ringMat = new THREE.MeshBasicMaterial({
      color: "#ffffff",
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
    });
    const yardRing = new THREE.Mesh(ringGeo, ringMat);
    yardRing.rotation.x = -Math.PI / 2;
    yardRing.position.y = 0.025;
    scene.add(yardRing);

    const fenceMat = new THREE.MeshToonMaterial({ color: "#f8fafc", gradientMap });
    for (let i = 0; i < 20; i++) {
      const ang = (i / 20) * Math.PI * 2;
      const fx = Math.cos(ang) * (YARD_RADIUS + 0.45);
      const fz = Math.sin(ang) * (YARD_RADIUS + 0.45);
      addEnvOutlined(scene, new THREE.CylinderGeometry(0.11, 0.13, 0.85, 8), fenceMat, [fx, 0.42, fz]);
    }

    // Distant rolling pastel hills framing the horizon
    const hillColors = ["#86d08f", "#73c28d", "#94d99a", "#6bb67f"];
    for (let i = 0; i < 9; i++) {
      const ang = (i / 9) * Math.PI * 2 + 0.3;
      const dist = 21 + (i % 3) * 3.5;
      const hill = new THREE.Mesh(
        new THREE.SphereGeometry(5.5 + (i % 3) * 1.4, 16, 12),
        new THREE.MeshToonMaterial({ color: hillColors[i % hillColors.length], gradientMap })
      );
      hill.scale.set(1.4, 0.52, 1.1);
      hill.position.set(Math.cos(ang) * dist, -0.35, Math.sin(ang) * dist);
      scene.add(hill);
    }

    // Multi-Level Terraces (Sky Terrace Lv.2, Star Summit Lv.3, Play Deck Lv.2B)
    const woodMat = new THREE.MeshToonMaterial({ color: "#d69e66", gradientMap });
    const stoneSideMat = new THREE.MeshToonMaterial({ color: "#c2b8a3", gradientMap });
    const terraceTopMat = new THREE.MeshToonMaterial({ color: "#8ee083", gradientMap });
    const summitTopMat = new THREE.MeshToonMaterial({ color: "#fde68a", gradientMap });
    const playDeckTopMat = new THREE.MeshToonMaterial({ color: "#7dd3fc", gradientMap });

    const addPlateau = (
      cx: number,
      cz: number,
      radius: number,
      height: number,
      topMat: THREE.Material
    ) => {
      const base = addEnvOutlined(
        scene,
        new THREE.CylinderGeometry(radius, radius + 0.38, height, 32),
        stoneSideMat,
        [cx, height * 0.5, cz]
      );
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(radius + 0.08, radius + 0.08, 0.14, 32),
        topMat
      );
      cap.position.set(cx, height - 0.05, cz);
      scene.add(cap);
      walkable.push(base, cap);
    };

    addPlateau(TERRACE_POS[0], TERRACE_POS[1], TERRACE_R, TERRACE_Y, terraceTopMat);
    addPlateau(SUMMIT_POS[0], SUMMIT_POS[1], SUMMIT_R, SUMMIT_Y, summitTopMat);
    addPlateau(PLAYDECK_POS[0], PLAYDECK_POS[1], PLAYDECK_R, PLAYDECK_Y, playDeckTopMat);

    // Connecting wooden toon ramps & sky bridge
    const addRampMesh = (r: WorldRamp) => {
      const dx = r.b[0] - r.a[0];
      const dy = r.yb - r.ya;
      const dz = r.b[1] - r.a[1];
      const len = Math.hypot(dx, dy, dz);
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(r.halfWidth * 1.95, 0.22, len + 0.5),
        woodMat
      );
      mesh.position.set(
        (r.a[0] + r.b[0]) * 0.5,
        (r.ya + r.yb) * 0.5 - 0.06,
        (r.a[1] + r.b[1]) * 0.5
      );
      mesh.rotation.order = "YXZ";
      mesh.rotation.y = Math.atan2(dx, dz);
      mesh.rotation.x = -Math.asin(dy / Math.max(0.01, len));
      const hull = new THREE.Mesh(mesh.geometry, outlineMat);
      hull.renderOrder = -1;
      mesh.add(hull);
      envOutlines.push(hull);
      scene.add(mesh);
      walkable.push(mesh);
    };
    WORLD_RAMPS.forEach(addRampMesh);
    walkableMeshesRef.current = walkable;

    // Sky Terrace Lv.2 Gem Pavilion Arch
    const archMat = new THREE.MeshToonMaterial({ color: "#fbbf24", gradientMap });
    addEnvOutlined(scene, new THREE.CylinderGeometry(0.18, 0.22, 2.3, 10), archMat, [
      TERRACE_POS[0] - 1.3,
      TERRACE_Y + 1.15,
      TERRACE_POS[1] - 1.6,
    ]);
    addEnvOutlined(scene, new THREE.CylinderGeometry(0.18, 0.22, 2.3, 10), archMat, [
      TERRACE_POS[0] + 1.3,
      TERRACE_Y + 1.15,
      TERRACE_POS[1] - 1.6,
    ]);
    addEnvOutlined(scene, new THREE.BoxGeometry(3.2, 0.34, 0.45), archMat, [
      TERRACE_POS[0],
      TERRACE_Y + 2.35,
      TERRACE_POS[1] - 1.6,
    ]);

    // Star Summit Lv.3 Rotating Golden Beacon
    const summitBeacon = new THREE.Group();
    summitBeacon.position.set(SUMMIT_POS[0], SUMMIT_Y + 1.65, SUMMIT_POS[1]);
    const beaconPedestal = addEnvOutlined(
      scene,
      new THREE.CylinderGeometry(0.55, 0.72, 0.5, 12),
      archMat,
      [SUMMIT_POS[0], SUMMIT_Y + 0.25, SUMMIT_POS[1]]
    );
    void beaconPedestal;
    const beaconStar = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.62, 0),
      new THREE.MeshToonMaterial({ color: "#fde047", gradientMap })
    );
    const beaconRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.08, 8, 24),
      new THREE.MeshBasicMaterial({ color: "#38bdf8" })
    );
    beaconRing.rotation.x = Math.PI / 2;
    summitBeacon.add(beaconStar, beaconRing);
    scene.add(summitBeacon);

    // Rest Trees (two cozy meadow groves)
    const trunkMat = new THREE.MeshToonMaterial({ color: "#8c6244", gradientMap });
    const leafMat = new THREE.MeshToonMaterial({ color: PALETTES.sunny_brisbane.tree, gradientMap });
    for (const [tx, tz] of [TREE_POS, TREE_POS_2]) {
      addEnvOutlined(scene, new THREE.CylinderGeometry(0.26, 0.38, 2.2, 10), trunkMat, [tx, 1.1, tz]);
      addEnvOutlined(scene, new THREE.SphereGeometry(1.42, 16, 14), leafMat, [tx, 2.85, tz]);
      addEnvOutlined(scene, new THREE.SphereGeometry(0.96, 14, 12), leafMat, [tx + 0.95, 2.4, tz + 0.25]);
    }

    // Scattered cartoon meadow flowers
    const flowerPalette = ["#fb7185", "#fde047", "#a855f7", "#38bdf8", "#fb923c"];
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2 + 0.14;
      const rad = 6.2 + (i % 4) * 1.15;
      const fx = Math.cos(ang) * rad;
      const fz = Math.sin(ang) * rad;
      const fy = getTerrainHeight(fx, fz);
      if (fy > 0.2) continue;
      const flower = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 8, 6),
        new THREE.MeshBasicMaterial({ color: flowerPalette[i % flowerPalette.length] })
      );
      flower.position.set(fx, 0.12, fz);
      scene.add(flower);
    }

    // Puffy drifting sky clouds around the expanded world
    const cloudMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.92 });
    const cloudGroup = new THREE.Group();
    const mkCloud = (cx: number, cy: number, cz: number, sc: number) => {
      const cg = new THREE.Group();
      const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 10), cloudMat);
      const c2 = new THREE.Mesh(new THREE.SphereGeometry(1.1, 12, 10), cloudMat);
      c2.position.set(0.95, 0.22, 0);
      const c3 = new THREE.Mesh(new THREE.SphereGeometry(0.75, 12, 10), cloudMat);
      c3.position.set(1.85, -0.05, 0);
      cg.add(c1, c2, c3);
      cg.position.set(cx, cy, cz);
      cg.scale.setScalar(sc);
      cloudGroup.add(cg);
    };
    mkCloud(-8, 6.2, -11, 1.15);
    mkCloud(2, 7.1, -13, 1.3);
    mkCloud(10, 5.8, -8, 1.0);
    scene.add(cloudGroup);

    // Selection halo ring under active character
    const selectRing = new THREE.Mesh(
      new THREE.RingGeometry(0.72, 0.88, 32),
      new THREE.MeshBasicMaterial({ color: "#fbbf24", side: THREE.DoubleSide })
    );
    selectRing.rotation.x = -Math.PI / 2;
    selectRing.position.y = 0.04;
    scene.add(selectRing);

    const buildAgent = (cfg: {
      id: string;
      name: string;
      coat: string;
      accent: string;
      roleGoal: ToonCharacterGoal;
      pos: [number, number];
    }) => {
      const group = new THREE.Group();
      const bodyGroup = new THREE.Group();
      bodyGroup.scale.setScalar(0.72);
      group.add(bodyGroup);

      const gMap = gradientMapRef.current ?? gradientMap;
      const coatMat = new THREE.MeshToonMaterial({ color: cfg.coat, gradientMap: gMap });
      const accentMat = new THREE.MeshToonMaterial({ color: cfg.accent, gradientMap: gMap });
      const outlines: THREE.Mesh[] = [];

      const addPart = (
        parent: THREE.Object3D,
        geo: THREE.BufferGeometry,
        mat: THREE.Material,
        pos: [number, number, number]
      ) => {
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(...pos);
        const hull = new THREE.Mesh(geo, outlineMat);
        hull.renderOrder = -1;
        hull.visible = cfgRef.current.outlineEnabled;
        mesh.add(hull);
        outlines.push(hull);
        parent.add(mesh);
        return mesh;
      };

      addPart(bodyGroup, new THREE.CapsuleGeometry(0.58, 0.88, 10, 16), coatMat, [0, 1.38, 0]);
      const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.41, 0.58, 8, 12), accentMat);
      belly.position.set(0, 1.32, 0.22);
      bodyGroup.add(belly);

      const faceCanvas = document.createElement("canvas");
      faceCanvas.width = 256;
      faceCanvas.height = 256;
      drawFaceCanvas(faceCanvas, {
        blink: 0,
        smile: 0.85,
        blush: 0.35,
        ink: PALETTES[cfgRef.current.palette].ink,
        accent: cfg.accent,
      });
      const faceTex = new THREE.CanvasTexture(faceCanvas);
      faceTex.colorSpace = THREE.SRGBColorSpace;
      const facePlane = new THREE.Mesh(
        new THREE.PlaneGeometry(0.98, 0.98),
        new THREE.MeshBasicMaterial({ map: faceTex, transparent: true })
      );
      facePlane.position.set(0, 1.84, 0.6);
      bodyGroup.add(facePlane);

      const leftEar = new THREE.Group();
      leftEar.position.set(-0.34, 2.24, 0);
      addPart(leftEar, new THREE.ConeGeometry(0.22, 0.54, 10), coatMat, [0, 0.22, 0]);
      const rightEar = new THREE.Group();
      rightEar.position.set(0.34, 2.24, 0);
      addPart(rightEar, new THREE.ConeGeometry(0.22, 0.54, 10), coatMat, [0, 0.22, 0]);
      bodyGroup.add(leftEar, rightEar);

      const leftArm = new THREE.Group();
      leftArm.position.set(-0.62, 1.56, 0);
      addPart(leftArm, new THREE.CapsuleGeometry(0.16, 0.48, 6, 10), coatMat, [-0.14, -0.22, 0]);
      const rightArm = new THREE.Group();
      rightArm.position.set(0.62, 1.56, 0);
      addPart(rightArm, new THREE.CapsuleGeometry(0.16, 0.48, 6, 10), coatMat, [0.14, -0.22, 0]);
      bodyGroup.add(leftArm, rightArm);

      addPart(bodyGroup, new THREE.CapsuleGeometry(0.17, 0.42, 6, 10), accentMat, [-0.24, 0.42, 0]);
      addPart(bodyGroup, new THREE.CapsuleGeometry(0.17, 0.42, 6, 10), accentMat, [0.24, 0.42, 0]);

      // --- Evolution Tier 3D Accessories ---
      // Lv.2: Glowing feet energy halo
      const evoHalo = new THREE.Mesh(
        new THREE.TorusGeometry(0.78, 0.06, 8, 28),
        new THREE.MeshBasicMaterial({ color: "#38bdf8", transparent: true, opacity: 0.85 })
      );
      evoHalo.rotation.x = Math.PI / 2;
      evoHalo.position.y = 0.08;
      evoHalo.visible = false;
      group.add(evoHalo);

      // Lv.3: Golden Champion Crown
      const evoCrown = new THREE.Group();
      const crownMat = new THREE.MeshToonMaterial({ color: "#fbbf24", gradientMap: gMap });
      const crownBand = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.22, 8), crownMat);
      crownBand.position.y = 2.48;
      evoCrown.add(crownBand);
      for (let ci = 0; ci < 4; ci++) {
        const cang = (ci / 4) * Math.PI * 2;
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 6), crownMat);
        tip.position.set(Math.cos(cang) * 0.24, 2.68, Math.sin(cang) * 0.24);
        evoCrown.add(tip);
      }
      evoCrown.visible = false;
      bodyGroup.add(evoCrown);

      // Lv.4: Sky Hero Wings
      const evoWings = new THREE.Group();
      const wingMat = new THREE.MeshToonMaterial({ color: "#e0f2fe", gradientMap: gMap, side: THREE.DoubleSide });
      const lWing = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.46, 0.08), wingMat);
      lWing.position.set(-0.68, 1.58, -0.45);
      lWing.rotation.z = 0.32;
      const rWing = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.46, 0.08), wingMat);
      rWing.position.set(0.68, 1.58, -0.45);
      rWing.rotation.z = -0.32;
      evoWings.add(lWing, rWing);
      evoWings.visible = false;
      bodyGroup.add(evoWings);

      // Lv.5: Legend Orbiting Star Aura
      const evoStarAura = new THREE.Group();
      evoStarAura.position.y = 2.95;
      for (let si = 0; si < 3; si++) {
        const sang = (si / 3) * Math.PI * 2;
        const st = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.13, 0),
          new THREE.MeshBasicMaterial({ color: "#fde047" })
        );
        st.position.set(Math.cos(sang) * 0.65, 0, Math.sin(sang) * 0.65);
        evoStarAura.add(st);
      }
      evoStarAura.visible = false;
      bodyGroup.add(evoStarAura);

      const tagData = createNameTagSprite(cfg.name, cfg.coat);
      group.add(tagData.sprite);

      const initH = getTerrainHeight(cfg.pos[0], cfg.pos[1]);
      group.position.set(cfg.pos[0], initH, cfg.pos[1]);
      scene.add(group);

      const initQuest = makeQuestForGoal(cfg.roleGoal, lang);

      agentsRef.current.push({
        id: cfg.id,
        name: cfg.name,
        coat: cfg.coat,
        accent: cfg.accent,
        roleGoal: cfg.roleGoal,
        activeGoal: cfg.roleGoal,
        mood: 0.85,
        energy: 0.88 + Math.random() * 0.1,
        score: 0,
        level: 1,
        xp: 0,
        xpToNext: EVOLUTION_LEVELS[0].xpReq,
        questLabel: initQuest.label,
        questProgress: 0,
        questTarget: initQuest.target,
        lastAction: "Exploring the multi-level world",
        x: cfg.pos[0],
        y: initH,
        z: cfg.pos[1],
        yaw: 0,
        phase: Math.random() * Math.PI * 2,
        actionCooldown: 0,
        celebrateTimer: 0,
        levelUpFlash: 0,
        wanderTarget: [(Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14],
        greetTargetId: null,
        group,
        bodyGroup,
        leftEar,
        rightEar,
        leftArm,
        rightArm,
        evoHalo,
        evoCrown,
        evoWings,
        evoStarAura,
        tagSprite: tagData.sprite,
        tagCanvas: tagData.canvas,
        tagTex: tagData.tex,
        coatMat,
        accentMat,
        faceCanvas,
        faceTex,
        outlineMeshes: outlines,
        lastFaceHash: "",
      });
    };

    const applyEvolutionVisuals = (a: AgentRuntime) => {
      a.evoHalo.visible = a.level >= 2;
      a.evoCrown.visible = a.level >= 3;
      a.evoWings.visible = a.level >= 4;
      a.evoStarAura.visible = a.level >= 5;
      drawNameTagCanvas(a.tagCanvas, a.name, a.level, a.coat);
      a.tagTex.needsUpdate = true;
    };

    const awardXpInternal = (a: AgentRuntime, amount: number, reason: string) => {
      a.xp += amount;
      a.score += amount;
      a.mood = Math.min(1, a.mood + 0.12);
      if (a.level < EVOLUTION_LEVELS.length && a.xp >= a.xpToNext) {
        a.xp -= a.xpToNext;
        a.level += 1;
        const info = getEvolutionInfo(a.level);
        a.xpToNext = info.xpReq;
        a.celebrateTimer = 1.65;
        a.levelUpFlash = 1.8;
        applyEvolutionVisuals(a);
        const msg = `${a.name} EVOLVED to Lv.${a.level} ${info.titleEn}!`;
        a.lastAction = msg;
        pushLog(msg);
      } else if (reason) {
        a.lastAction = reason;
        pushLog(`${a.name}: ${reason}`);
      }
    };

    awardXpFnRef.current = (agentId: string, amount: number, reason: string) => {
      const a = agentsRef.current.find((item) => item.id === agentId);
      if (a) awardXpInternal(a, amount, reason);
    };

    // Drop target ring & 3D ghost preview for drag-and-drop placement
    const dropRingGeo = new THREE.RingGeometry(0.42, 0.54, 32);
    const dropRingMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });
    const dropRing = new THREE.Mesh(dropRingGeo, dropRingMat);
    dropRing.rotation.x = -Math.PI / 2;
    dropRing.position.y = 0.035;
    dropRing.visible = false;
    scene.add(dropRing);
    dropRingRef.current = dropRing;

    const ghostGroup = new THREE.Group();
    ghostGroup.visible = false;
    scene.add(ghostGroup);
    ghostGroupRef.current = ghostGroup;

    const updateGhost = (item: PropCatalogItem | null, x?: number, z?: number) => {
      if (!item) {
        ghostGroup.visible = false;
        dropRing.visible = false;
        ghostShapeRef.current = null;
        return;
      }
      if (ghostShapeRef.current !== item.shape) {
        while (ghostGroup.children.length > 0) {
          const ch = ghostGroup.children[0];
          ghostGroup.remove(ch);
          ch.traverse((o) => {
            if (o instanceof THREE.Mesh) {
              o.geometry.dispose();
              if (o.material instanceof THREE.Material) o.material.dispose();
            }
          });
        }
        const geo = createPropGeometry(item.shape);
        const mat = new THREE.MeshToonMaterial({
          color: item.color,
          gradientMap: gradientMapRef.current ?? gradientMap,
          transparent: true,
          opacity: 0.65,
        });
        const ghostMesh = new THREE.Mesh(geo, mat);
        const ol = new THREE.Mesh(geo, outlineMat);
        ol.renderOrder = -1;
        ghostMesh.add(ol);
        const decor = createPropDecorGroup(item.shape, gradientMapRef.current ?? gradientMap, null);
        ghostMesh.add(decor);
        ghostGroup.add(ghostMesh);
        ghostShapeRef.current = item.shape;
      }
      if (typeof x === "number" && typeof z === "number") {
        const gh = getTerrainHeight(x, z);
        ghostGroup.position.set(x, gh + 0.56, z);
        ghostGroup.visible = true;
        dropRing.position.set(x, gh + 0.04, z);
        dropRing.visible = true;
      }
    };
    updateGhostRef.current = updateGhost;

    const buildProp = (item: ToonPropItem, dropVy?: number) => {
      const geo = createPropGeometry(item.shape);
      const mat = new THREE.MeshToonMaterial({
        color: item.color,
        gradientMap: gradientMapRef.current ?? gradientMap,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData.propId = item.id;
      const outline = new THREE.Mesh(geo, outlineMat);
      outline.renderOrder = -1;
      outline.visible = cfgRef.current.outlineEnabled;
      mesh.add(outline);

      const decor = createPropDecorGroup(
        item.shape,
        gradientMapRef.current ?? gradientMap,
        outlineMat,
        item.id
      );
      decor.traverse((o) => {
        if (o instanceof THREE.Mesh && o.material === outlineMat) {
          o.visible = cfgRef.current.outlineEnabled;
        }
      });
      mesh.add(decor);

      mesh.scale.setScalar(item.scale);
      mesh.position.set(item.position[0], item.position[1], item.position[2]);
      scene.add(mesh);

      propsRef.current.push({
        id: item.id,
        label: item.label,
        shape: item.shape,
        color: item.color,
        scale: item.scale,
        bouncy: item.bouncy,
        collectible: item.collectible,
        interactions: item.interactions,
        x: item.position[0],
        y: item.position[1],
        z: item.position[2],
        vx: 0,
        vy: dropVy ?? 0,
        vz: 0,
        mesh,
        outline,
        mat,
      });
    };

    const removeProp = (id: string) => {
      const idx = propsRef.current.findIndex((p) => p.id === id);
      if (idx === -1) return;
      const p = propsRef.current[idx];
      scene.remove(p.mesh);
      p.mesh.geometry.dispose();
      p.mat.dispose();
      const decor = p.mesh.getObjectByName("propDecor");
      if (decor) {
        decor.traverse((o) => {
          if (o instanceof THREE.Mesh && o.material !== outlineMat) {
            o.geometry.dispose();
            if (o.material instanceof THREE.Material) o.material.dispose();
          }
        });
      }
      propsRef.current.splice(idx, 1);
    };

    spawnAgentFnRef.current = buildAgent;
    spawnPropFnRef.current = buildProp;
    removePropFnRef.current = removeProp;

    agentsRef.current = [];
    propsRef.current = [];
    INITIAL_AGENTS.forEach(buildAgent);
    INITIAL_PROPS.forEach((p) => buildProp(p));

    updateCam();

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastUiSync = lastTime;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      const cfg = cfgRef.current;
      const p = PALETTES[cfg.palette];

      if (cfg.celBands !== lastBands) {
        lastBands = cfg.celBands;
        const old = gradientMap;
        gradientMap = makeToonRamp(cfg.celBands);
        gradientMapRef.current = gradientMap;
        groundMat.gradientMap = gradientMap;
        trunkMat.gradientMap = gradientMap;
        leafMat.gradientMap = gradientMap;
        agentsRef.current.forEach((a) => {
          a.coatMat.gradientMap = gradientMap;
          a.accentMat.gradientMap = gradientMap;
        });
        propsRef.current.forEach((pr) => {
          pr.mat.gradientMap = gradientMap;
        });
        old.dispose();
      }

      envOutlines.forEach((m) => {
        m.visible = cfg.outlineEnabled;
      });
      scene.background = new THREE.Color(p.sky);
      groundMat.color.set(p.ground);
      leafMat.color.set(p.tree);

      camera.fov = cfg.fovDeg;
      camera.updateProjectionMatrix();
      cloudGroup.position.x = Math.sin(elapsed * 0.18) * 3.2;
      summitBeacon.rotation.y += dt * 1.1;
      beaconStar.position.y = Math.sin(elapsed * 2.5) * 0.16;

      // Update dynamic props physics across all world levels
      for (const pr of propsRef.current) {
        const groundY = getTerrainHeight(pr.x, pr.z);
        if (dragPropRef.current?.id === pr.id) {
          pr.y = groundY + 0.72 * pr.scale + Math.sin(elapsed * 8.0) * 0.04;
          pr.mesh.position.set(pr.x, pr.y, pr.z);
          pr.mesh.rotation.y += dt * 1.4;
          if (dropRingRef.current) {
            dropRingRef.current.position.set(pr.x, groundY + 0.04, pr.z);
            dropRingRef.current.visible = true;
          }
          continue;
        }
        pr.x += pr.vx * dt;
        pr.z += pr.vz * dt;
        pr.vx *= 0.94;
        pr.vz *= 0.94;

        if (pr.bouncy) {
          pr.vy -= 9.5 * dt;
          pr.y += pr.vy * dt;
          const floorY = groundY + 0.36 * pr.scale;
          if (pr.y < floorY) {
            pr.y = floorY;
            pr.vy = Math.abs(pr.vy) > 0.65 ? Math.abs(pr.vy) * 0.62 : 0;
          }
          pr.mesh.rotation.x += pr.vz * dt * 1.4;
          pr.mesh.rotation.z -= pr.vx * dt * 1.4;
        } else if (pr.collectible) {
          pr.y = groundY + 0.56 * pr.scale + Math.sin(elapsed * 3.0 + pr.x) * 0.14;
          pr.mesh.rotation.y += dt * 1.8;
        } else {
          pr.y = groundY + 0.42 * pr.scale;
        }

        const r = Math.hypot(pr.x, pr.z);
        if (r > YARD_RADIUS) {
          const nx = pr.x / r;
          const nz = pr.z / r;
          pr.x = nx * YARD_RADIUS;
          pr.z = nz * YARD_RADIUS;
          pr.vx = -pr.vx * 0.72;
          pr.vz = -pr.vz * 0.72;
        }
        pr.mesh.position.set(pr.x, pr.y, pr.z);
      }

      // Autonomous smart character AI simulation across all world levels
      const agents = agentsRef.current;
      const props = propsRef.current;
      const rollNextGoal = (a: AgentRuntime) => {
        const pool: ToonCharacterGoal[] = [
          "climb_terrace",
          "climb_summit",
          "play_deck",
          "collect_gems",
          "seek_ball",
          "greet_friend",
          "inspect_prop",
        ];
        const next = pool[Math.floor(Math.random() * pool.length)];
        a.roleGoal = next;
        a.activeGoal = next;
        const q = makeQuestForGoal(next, lang);
        a.questLabel = q.label;
        a.questProgress = 0;
        a.questTarget = q.target;
      };

      const progressQuest = (a: AgentRuntime, goalMatch: ToonCharacterGoal) => {
        if (a.activeGoal !== goalMatch) return;
        a.questProgress += 1;
        if (a.questProgress >= a.questTarget) {
          awardXpInternal(a, 2, `Quest complete: ${a.questLabel} (+2 XP)!`);
          rollNextGoal(a);
        }
      };

      for (const a of agents) {
        a.actionCooldown = Math.max(0, a.actionCooldown - dt);
        a.celebrateTimer = Math.max(0, a.celebrateTimer - dt);
        a.levelUpFlash = Math.max(0, a.levelUpFlash - dt);
        const evoInfo = getEvolutionInfo(a.level);

        if (cfg.aiRunning) {
          let activeGoal: ToonCharacterGoal = a.roleGoal;
          if (a.energy < 0.2) {
            activeGoal = "rest_tree";
          } else if (activeGoal === "auto") {
            if (props.some((pr) => pr.collectible)) activeGoal = "collect_gems";
            else activeGoal = "climb_summit";
          }
          a.activeGoal = activeGoal;

          let tx = a.wanderTarget[0];
          let tz = a.wanderTarget[1];
          let targetProp: PropRuntime | null = null;
          let targetFriend: AgentRuntime | null = null;

          if (activeGoal === "rest_tree") {
            tx = TREE_POS[0] + 1.0;
            tz = TREE_POS[1] + 0.9;
          } else if (activeGoal === "climb_terrace") {
            tx = TERRACE_POS[0];
            tz = TERRACE_POS[1];
          } else if (activeGoal === "climb_summit") {
            tx = SUMMIT_POS[0];
            tz = SUMMIT_POS[1];
          } else if (activeGoal === "play_deck") {
            tx = PLAYDECK_POS[0];
            tz = PLAYDECK_POS[1];
          } else if (activeGoal === "seek_ball") {
            targetProp = props.find((pr) => pr.bouncy) ?? props[0] ?? null;
            if (targetProp) {
              tx = targetProp.x;
              tz = targetProp.z;
            }
          } else if (activeGoal === "collect_gems") {
            targetProp = props.find((pr) => pr.collectible) ?? props[0] ?? null;
            if (targetProp) {
              tx = targetProp.x;
              tz = targetProp.z;
            }
          } else if (activeGoal === "inspect_prop") {
            targetProp =
              props.find((pr) => !pr.collectible && !pr.bouncy) ?? props[0] ?? null;
            if (targetProp) {
              tx = targetProp.x;
              tz = targetProp.z;
            }
          } else if (activeGoal === "greet_friend" && agents.length > 1) {
            targetFriend =
              agents.find((other) => other.id === a.greetTargetId && other.id !== a.id) ??
              agents.find((other) => other.id !== a.id) ??
              null;
            if (targetFriend) {
              a.greetTargetId = targetFriend.id;
              tx = targetFriend.x;
              tz = targetFriend.z;
            }
          }

          const dx = tx - a.x;
          const dz = tz - a.z;
          const dist = Math.hypot(dx, dz) || 0.001;
          const reachDist = targetFriend ? 1.45 : targetProp ? 1.0 : 1.1;

          if (dist > reachDist) {
            const speed =
              (activeGoal === "rest_tree" ? 1.3 : evoInfo.speed) * (a.celebrateTimer > 0 ? 0.65 : 1.0);
            a.x += (dx / dist) * speed * dt;
            a.z += (dz / dist) * speed * dt;
            a.yaw = Math.atan2(dx, dz);
            a.energy = Math.max(0.08, a.energy - 0.012 * dt);
          } else if (activeGoal === "rest_tree") {
            a.energy = Math.min(1, a.energy + 0.2 * dt);
            a.mood = Math.min(1, a.mood + 0.1 * dt);
            a.lastAction = "Resting in meadow shade";
          } else if (activeGoal === "climb_terrace" && a.actionCooldown <= 0) {
            a.actionCooldown = 2.0;
            a.celebrateTimer = 1.0;
            awardXpInternal(a, 1, "Reached Sky Terrace (Lv.2)!");
            progressQuest(a, "climb_terrace");
          } else if (activeGoal === "climb_summit" && a.actionCooldown <= 0) {
            a.actionCooldown = 2.2;
            a.celebrateTimer = 1.25;
            awardXpInternal(a, 2, "Conquered Star Summit (Lv.3)!");
            progressQuest(a, "climb_summit");
          } else if (activeGoal === "play_deck" && a.actionCooldown <= 0) {
            a.actionCooldown = 1.6;
            a.celebrateTimer = 0.85;
            awardXpInternal(a, 1, "Partied on Play Deck!");
            progressQuest(a, "play_deck");
          } else if (targetProp && a.actionCooldown <= 0) {
            a.actionCooldown = 1.2;
            a.celebrateTimer = 0.8;
            targetProp.interactions += 1;
            if (targetProp.collectible) {
              awardXpInternal(a, 2, `Collected ${targetProp.label} (+2 XP)!`);
              progressQuest(a, "collect_gems");
              const zones: [number, number][] = [
                [TERRACE_POS[0] + (Math.random() - 0.5) * 3.5, TERRACE_POS[1] + (Math.random() - 0.5) * 3.5],
                [SUMMIT_POS[0] + (Math.random() - 0.5) * 3.0, SUMMIT_POS[1] + (Math.random() - 0.5) * 3.0],
                [PLAYDECK_POS[0] + (Math.random() - 0.5) * 3.0, PLAYDECK_POS[1] + (Math.random() - 0.5) * 3.0],
                [(Math.random() - 0.5) * 12, 2.5 + Math.random() * 5.0],
              ];
              const zPick = zones[Math.floor(Math.random() * zones.length)];
              targetProp.x = zPick[0];
              targetProp.z = zPick[1];
            } else if (targetProp.bouncy) {
              const kickAng = Math.random() * Math.PI * 2;
              targetProp.vx += Math.cos(kickAng) * 5.2;
              targetProp.vz += Math.sin(kickAng) * 5.2;
              targetProp.vy = 4.2;
              awardXpInternal(a, 1, `Kicked ${targetProp.label} (+1 XP)!`);
              progressQuest(a, "seek_ball");
            } else {
              awardXpInternal(a, 1, `Explored ${targetProp.label} (+1 XP)`);
              progressQuest(a, "inspect_prop");
              a.wanderTarget = [(Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14];
            }
          } else if (targetFriend && a.actionCooldown <= 0) {
            a.actionCooldown = 2.2;
            a.celebrateTimer = 0.9;
            targetFriend.celebrateTimer = 0.85;
            awardXpInternal(a, 1, `Greeted ${targetFriend.name} (+1 XP)!`);
            progressQuest(a, "greet_friend");
            const others = agents.filter((o) => o.id !== a.id && o.id !== targetFriend!.id);
            a.greetTargetId = others.length
              ? others[Math.floor(Math.random() * others.length)].id
              : null;
          }

          // Keep characters inside expanded island
          const ar = Math.hypot(a.x, a.z);
          if (ar > YARD_RADIUS - 0.35) {
            a.x = (a.x / ar) * (YARD_RADIUS - 0.35);
            a.z = (a.z / ar) * (YARD_RADIUS - 0.35);
          }

          // Gentle separation between friends
          for (const other of agents) {
            if (other.id === a.id) continue;
            const sdx = a.x - other.x;
            const sdz = a.z - other.z;
            const sd = Math.hypot(sdx, sdz);
            if (sd > 0.001 && sd < 1.05) {
              const push = (1.05 - sd) * 2.2 * dt;
              a.x += (sdx / sd) * push;
              a.z += (sdz / sd) * push;
            }
          }
        }

        // Smooth vertical interpolation onto ramps, terraces, and summit
        const targetGroundY = getTerrainHeight(a.x, a.z);
        a.y += (targetGroundY - a.y) * Math.min(1, dt * 8.5);

        // Apply transforms, Evolution scaling & Control Rig animation
        const isSelected = a.id === cfg.selectedAgentId;
        const useManualRig = isSelected && cfg.overrideSelectedRig;

        const baseScale = evoInfo.scale;
        const sq = useManualRig
          ? cfg.squashStretch
          : 1 + (a.celebrateTimer > 0 ? Math.sin(elapsed * 16) * 0.14 : Math.sin(elapsed * 4 + a.phase) * 0.03);
        const sxz = 1 / Math.sqrt(Math.max(0.5, sq));
        const hop =
          a.celebrateTimer > 0 || (useManualRig && cfg.pose === "jump")
            ? Math.abs(Math.sin(elapsed * 7.2 + a.phase)) * (0.45 + (a.level - 1) * 0.08)
            : cfg.aiRunning
            ? Math.abs(Math.sin(elapsed * 5.4 + a.phase)) * 0.09
            : 0;

        a.group.position.set(a.x, a.y + hop, a.z);
        a.bodyGroup.scale.set(baseScale * sxz, baseScale * sq, baseScale * sxz);

        // Animate evolution accessories
        if (a.evoHalo.visible) {
          a.evoHalo.scale.setScalar(1 + Math.sin(elapsed * 4 + a.phase) * 0.08 + a.levelUpFlash * 0.35);
          (a.evoHalo.material as THREE.MeshBasicMaterial).color.set(
            a.level >= 5 ? "#fde047" : a.level >= 3 ? "#fbbf24" : "#38bdf8"
          );
        }
        if (a.evoWings.visible) {
          const flap = Math.sin(elapsed * 9.0 + a.phase) * 0.38;
          a.evoWings.children[0].rotation.y = flap;
          a.evoWings.children[1].rotation.y = -flap;
        }
        if (a.evoStarAura.visible) {
          a.evoStarAura.rotation.y += dt * 2.2;
        }

        if (cfg.billboardMode) {
          a.group.lookAt(camera.position.x, a.group.position.y, camera.position.z);
        } else {
          a.group.rotation.y = a.yaw;
        }

        const earRad = THREE.MathUtils.degToRad(useManualRig ? cfg.earTiltDeg : 8 + a.mood * 10);
        a.leftEar.rotation.z = earRad + Math.sin(elapsed * 3.0 + a.phase) * 0.06;
        a.rightEar.rotation.z = -earRad - Math.sin(elapsed * 3.0 + a.phase) * 0.06;

        const waving = a.celebrateTimer > 0 || (useManualRig && cfg.pose === "happy_wave");
        if (waving) {
          a.rightArm.rotation.z = 2.0 + Math.sin(elapsed * 10 + a.phase) * 0.4 * (useManualRig ? cfg.armWave : 1);
          a.leftArm.rotation.z = -0.35;
        } else if (useManualRig && cfg.pose === "photo_pose") {
          a.rightArm.rotation.z = 1.45;
          a.leftArm.rotation.z = -1.45;
        } else {
          a.rightArm.rotation.z = 0.28 + Math.sin(elapsed * 3.2 + a.phase) * 0.16;
          a.leftArm.rotation.z = -0.28 - Math.sin(elapsed * 3.2 + a.phase) * 0.16;
        }

        // Dynamic 2D mood-driven face redraw (throttled via hash)
        const autoBlink = Math.sin(elapsed * 0.8 + a.phase * 2.1) > 0.96 ? 1 : 0;
        const faceBlink = useManualRig ? cfg.blink : autoBlink;
        const faceSmile = useManualRig ? cfg.smile : Math.min(1.1, 0.4 + a.mood * 0.65);
        const faceBlush = useManualRig ? cfg.blush : a.celebrateTimer > 0 ? 0.85 : 0.25;
        const faceHash = `${Math.round(faceBlink * 4)}-${Math.round(faceSmile * 4)}-${Math.round(faceBlush * 4)}-${cfg.palette}`;
        if (faceHash !== a.lastFaceHash) {
          a.lastFaceHash = faceHash;
          drawFaceCanvas(a.faceCanvas, {
            blink: faceBlink,
            smile: faceSmile,
            blush: faceBlush,
            ink: p.ink,
            accent: a.accent,
          });
          a.faceTex.needsUpdate = true;
        }

        if (isSelected) {
          selectRing.position.set(a.x, a.y + 0.04, a.z);
        }
      }

      renderer.render(scene, camera);

      // Throttled UI sync (every ~420ms)
      if (now - lastUiSync > 420) {
        lastUiSync = now;
        setAgentsUi(
          agentsRef.current.map((a) => {
            const info = getEvolutionInfo(a.level);
            return {
              id: a.id,
              name: a.name,
              coat: a.coat,
              accent: a.accent,
              roleGoal: a.roleGoal,
              activeGoal: a.activeGoal,
              mood: Number(a.mood.toFixed(2)),
              energy: Number(a.energy.toFixed(2)),
              score: a.score,
              level: a.level,
              xp: a.xp,
              xpToNext: a.xpToNext,
              evolutionTitle: lang === "ar" ? info.titleAr : info.titleEn,
              questLabel: a.questLabel,
              questProgress: a.questProgress,
              questTarget: a.questTarget,
              lastAction: a.lastAction,
            };
          })
        );
        setPropsUi(
          propsRef.current.map((pr) => ({
            id: pr.id,
            label: pr.label,
            shape: pr.shape,
            color: pr.color,
            scale: pr.scale,
            position: [Number(pr.x.toFixed(2)), Number(pr.y.toFixed(2)), Number(pr.z.toFixed(2))],
            bouncy: pr.bouncy,
            collectible: pr.collectible,
            interactions: pr.interactions,
          }))
        );
        setActivityLog([...activityRef.current]);
      }
    };
    tick();

    const ro = new ResizeObserver(() => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (cw > 0 && ch > 0) {
        cameraRef.current.aspect = cw / ch;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(cw, ch);
        outlineMat.uniforms.uViewportHeight.value = ch;
      }
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      gradientMap.dispose();
      outlineMat.dispose();
      agentsRef.current.forEach((a) => {
        a.faceTex.dispose();
        a.coatMat.dispose();
        a.accentMat.dispose();
      });
      propsRef.current.forEach((pr) => {
        pr.mesh.geometry.dispose();
        pr.mat.dispose();
      });
      dropRingGeo.dispose();
      dropRingMat.dispose();
      renderer.dispose();
    };
  }, []);

  const handleAddProp = (
    shape: ToonPropShape,
    label: string,
    opts?: { color?: string; bouncy?: boolean; collectible?: boolean; pos?: [number, number]; dropFromSky?: boolean }
  ) => {
    const ang = Math.random() * Math.PI * 2;
    const rad = 1.2 + Math.random() * 2.8;
    const px = opts?.pos ? opts.pos[0] : Math.cos(ang) * rad;
    const pz = opts?.pos ? opts.pos[1] : Math.sin(ang) * rad;
    const baseH = getTerrainHeight(px, pz);
    const py = opts?.dropFromSky ? baseH + 1.85 : baseH + 0.5;
    const item: ToonPropItem = {
      id: `prop-${shape}-${Date.now()}`,
      label,
      shape,
      color:
        opts?.color ?? PROP_COLOR_SWATCHES[propsRef.current.length % PROP_COLOR_SWATCHES.length],
      scale: 1.0,
      position: [px, py, pz],
      bouncy: opts?.bouncy ?? shape === "sphere",
      collectible: opts?.collectible ?? shape === "octahedron",
      interactions: 0,
    };
    spawnPropFnRef.current?.(item, opts?.dropFromSky ? -1.2 : 0);
    setPropsUi((prev) => [...prev, item]);
    setSelectedPropId(item.id);
    pushLog(`Dropped ${label} into yard!`);
    setActivityLog([...activityRef.current]);
  };

  const handleUpdateSelectedProp = (patch: Partial<ToonPropItem>) => {
    if (!selectedPropId) return;
    const pr = propsRef.current.find((item) => item.id === selectedPropId);
    if (!pr) return;

    if (patch.shape && patch.shape !== pr.shape) {
      pr.shape = patch.shape;
      const newGeo = createPropGeometry(patch.shape);
      pr.mesh.geometry.dispose();
      pr.mesh.geometry = newGeo;
      pr.outline.geometry = newGeo;
      const oldDecor = pr.mesh.getObjectByName("propDecor");
      if (oldDecor) {
        pr.mesh.remove(oldDecor);
      }
      if (gradientMapRef.current && outlineMatRef.current) {
        const nextDecor = createPropDecorGroup(
          patch.shape,
          gradientMapRef.current,
          outlineMatRef.current,
          pr.id
        );
        pr.mesh.add(nextDecor);
      }
    }
    if (patch.color) {
      pr.color = patch.color;
      pr.mat.color.set(patch.color);
    }
    if (typeof patch.scale === "number") {
      pr.scale = patch.scale;
      pr.mesh.scale.setScalar(patch.scale);
    }
    if (typeof patch.bouncy === "boolean") pr.bouncy = patch.bouncy;
    if (typeof patch.collectible === "boolean") pr.collectible = patch.collectible;
    if (typeof patch.label === "string") pr.label = patch.label;

    setPropsUi((prev) =>
      prev.map((item) => (item.id === selectedPropId ? { ...item, ...patch } : item))
    );
  };

  const handleTossSelectedProp = () => {
    const pr = propsRef.current.find((item) => item.id === selectedPropId);
    if (!pr) return;
    const ang = Math.random() * Math.PI * 2;
    pr.vx = Math.cos(ang) * 5.2;
    pr.vz = Math.sin(ang) * 5.2;
    pr.vy = 4.6;
    pr.bouncy = true;
    pushLog(`Tossed ${pr.label}!`);
    setActivityLog([...activityRef.current]);
  };

  const handleAddCharacter = () => {
    if (agentsRef.current.length >= 7) return;
    const extraIdx = Math.max(0, agentsRef.current.length - INITIAL_AGENTS.length);
    const preset = EXTRA_CHARACTER_PRESETS[extraIdx % EXTRA_CHARACTER_PRESETS.length];
    const id = `agent-extra-${Date.now()}`;
    const ang = Math.random() * Math.PI * 2;
    spawnAgentFnRef.current?.({
      id,
      name: preset.name,
      coat: preset.coat,
      accent: preset.accent,
      roleGoal: preset.roleGoal,
      pos: [Math.cos(ang) * 2.1, Math.sin(ang) * 2.1],
    });
    setSelectedAgentId(id);
    pushLog(`${preset.name} joined the yard!`);
    setActivityLog([...activityRef.current]);
  };

  const handleAssignGoal = (agentId: string, goal: ToonCharacterGoal) => {
    const a = agentsRef.current.find((item) => item.id === agentId);
    if (!a) return;
    a.roleGoal = goal;
    a.activeGoal = goal;
    const q = makeQuestForGoal(goal, lang);
    a.questLabel = q.label;
    a.questProgress = 0;
    a.questTarget = q.target;
    a.lastAction = `New goal: ${goalLabel(goal, "en")}`;
    pushLog(`${a.name} goal -> ${goalLabel(goal, "en")}`);
    setAgentsUi((prev) =>
      prev.map((item) =>
        item.id === agentId
          ? {
              ...item,
              roleGoal: goal,
              activeGoal: goal,
              questLabel: q.label,
              questProgress: 0,
              questTarget: q.target,
            }
          : item
      )
    );
  };

  const raycastGround = (clientX: number, clientY: number): [number, number] | null => {
    const container = mountRef.current;
    const cam = cameraRef.current;
    if (!container || !cam || walkableMeshesRef.current.length === 0) return null;
    const rect = container.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    const rc = new THREE.Raycaster();
    rc.setFromCamera(ndc, cam);
    const hits = rc.intersectObjects(walkableMeshesRef.current, false);
    if (hits.length === 0) return null;
    const pt = hits[0].point;
    const r = Math.hypot(pt.x, pt.z);
    const cx = r > YARD_RADIUS - 0.35 ? (pt.x / r) * (YARD_RADIUS - 0.35) : pt.x;
    const cz = r > YARD_RADIUS - 0.35 ? (pt.z / r) * (YARD_RADIUS - 0.35) : pt.z;
    return [cx, cz];
  };

  const handleCatalogDragStart = (
    e: React.DragEvent<HTMLElement>,
    item: PropCatalogItem
  ) => {
    dragCatalogItemRef.current = item;
    setDraggingCatalogShape(item.shape);
    e.dataTransfer.effectAllowed = "copy";
    e.dataTransfer.setData("text/plain", item.shape);
    // Use the rendered 3D thumbnail PNG as drag cursor image
    const thumb = propThumbnails[item.shape];
    if (thumb) {
      const img = new Image();
      img.src = thumb;
      e.dataTransfer.setDragImage(img, 36, 36);
    }
    updateGhostRef.current?.(item);
  };

  const handleCatalogDragEnd = () => {
    dragCatalogItemRef.current = null;
    setDraggingCatalogShape(null);
    setIsDraggingOverScene(false);
    updateGhostRef.current?.(null);
  };

  const handleSceneDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    if (!dragCatalogItemRef.current) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    setIsDraggingOverScene(true);
    const pt = raycastGround(e.clientX, e.clientY);
    if (pt) {
      updateGhostRef.current?.(dragCatalogItemRef.current, pt[0], pt[1]);
    }
  };

  const handleSceneDragLeave = () => {
    setIsDraggingOverScene(false);
  };

  const handleSceneDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const shapeRaw = e.dataTransfer.getData("text/plain") as ToonPropShape;
    const item =
      dragCatalogItemRef.current ??
      PROP_CATALOG.find((c) => c.shape === shapeRaw) ??
      null;
    const pt = raycastGround(e.clientX, e.clientY);
    if (item && pt) {
      handleAddProp(
        item.shape,
        lang === "ar" ? item.labelAr : item.labelEn,
        {
          color: item.color,
          bouncy: item.bouncy,
          collectible: item.collectible,
          pos: pt,
          dropFromSky: true,
        }
      );
    }
    dragCatalogItemRef.current = null;
    setDraggingCatalogShape(null);
    setIsDraggingOverScene(false);
    updateGhostRef.current?.(null);
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const container = mountRef.current;
    const cam = cameraRef.current;
    if (placeMode && container && cam && groundRef.current) {
      const pt = raycastGround(e.clientX, e.clientY);
      if (pt) {
        const chosen = PROP_CATALOG[propsRef.current.length % PROP_CATALOG.length];
        handleAddProp(chosen.shape, lang === "ar" ? chosen.labelAr : chosen.labelEn, {
          color: chosen.color,
          pos: pt,
          bouncy: chosen.bouncy,
          collectible: chosen.collectible,
          dropFromSky: true,
        });
      }
      return;
    }

    // Raycast existing 3D props first to allow dragging them directly in the scene
    if (container && cam && propsRef.current.length > 0) {
      const rect = container.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      const rc = new THREE.Raycaster();
      rc.setFromCamera(ndc, cam);
      const pickables = propsRef.current.map((p) => p.mesh);
      const propHits = rc.intersectObjects(pickables, true);
      if (propHits.length > 0) {
        const hitPropId = propHits[0].object.userData.propId as string | undefined;
        const found = propsRef.current.find((p) => p.id === hitPropId);
        if (found) {
          const groundPt = raycastGround(e.clientX, e.clientY);
          dragPropRef.current = {
            id: found.id,
            offsetX: groundPt ? found.x - groundPt[0] : 0,
            offsetZ: groundPt ? found.z - groundPt[1] : 0,
          };
          found.vx = 0;
          found.vz = 0;
          found.vy = 0;
          setSelectedPropId(found.id);
          e.currentTarget.setPointerCapture(e.pointerId);
          return;
        }
      }
    }

    orbitRef.current.dragging = true;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragPropRef.current) {
      const pt = raycastGround(e.clientX, e.clientY);
      const pr = propsRef.current.find((p) => p.id === dragPropRef.current?.id);
      if (pt && pr) {
        const nx = pt[0] + dragPropRef.current.offsetX;
        const nz = pt[1] + dragPropRef.current.offsetZ;
        const r = Math.hypot(nx, nz);
        pr.x = r > YARD_RADIUS - 0.3 ? (nx / r) * (YARD_RADIUS - 0.3) : nx;
        pr.z = r > YARD_RADIUS - 0.3 ? (nz / r) * (YARD_RADIUS - 0.3) : nz;
      }
      return;
    }
    if (!orbitRef.current.dragging) return;
    const dx = e.clientX - orbitRef.current.lastX;
    const dy = e.clientY - orbitRef.current.lastY;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
    orbitRef.current.azimuth = (orbitRef.current.azimuth - dx * 0.45) % 360;
    orbitRef.current.elevation = Math.min(54, Math.max(4, orbitRef.current.elevation + dy * 0.3));
    updateCam();
  };

  const handleCanvasPointerUp = () => {
    if (dragPropRef.current) {
      const pr = propsRef.current.find((p) => p.id === dragPropRef.current?.id);
      if (pr) {
        pr.vy = pr.bouncy ? 1.8 : 0;
        pushLog(`Moved ${pr.label}`);
        setActivityLog([...activityRef.current]);
        setPropsUi((prev) =>
          prev.map((item) =>
            item.id === pr.id ? { ...item, position: [pr.x, pr.y, pr.z] } : item
          )
        );
      }
      dragPropRef.current = null;
      if (dropRingRef.current) dropRingRef.current.visible = false;
    }
    orbitRef.current.dragging = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    orbitRef.current.radius = Math.min(28, Math.max(5.0, orbitRef.current.radius + e.deltaY * 0.008));
    updateCam();
  };

  const handleTakeSnap = () => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const cam = cameraRef.current;
    if (!renderer || !scene || !cam) return;
    renderer.render(scene, cam);
    const dataUrl = renderer.domElement.toDataURL("image/png");
    setFlashActive(true);
    setTimeout(() => setFlashActive(false), 200);
    const item: ScrapbookSnapItem = {
      id: `snap-${Date.now()}`,
      dataUrl,
      caption: caption.trim() || `${agentsRef.current.length} friends · ${PALETTES[palette].label}`,
      sticker,
      palette,
      fovDeg,
      createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setSnaps((prev) => [item, ...prev].slice(0, 12));
    setCaption("");
    setRightTab("scrapbook");
  };

  const selectedProp = propsUi.find((pr) => pr.id === selectedPropId) ?? null;
  const selectedAgent = agentsUi.find((a) => a.id === selectedAgentId) ?? agentsUi[0] ?? null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 backdrop-blur-sm p-3">
      <div className="w-full max-w-[1360px] h-[91vh] flex flex-col rounded-xl bg-[#111622] border border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-3 border-b border-slate-800 bg-[#0D111A] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-4 h-4 text-sky-400 shrink-0" />
            <h2 className="text-sm font-semibold text-slate-100 truncate">
              {lang === "ar"
                ? "عالم الكرتون الحي 2D/3D · شخصيات ذكية وأشياء تفاعلية"
                : "Living 2D/3D Toon World · Smart Characters & Interactive Props"}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAiRunning((v) => !v)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                aiRunning
                  ? "bg-emerald-500/15 border-emerald-500/45 text-emerald-300"
                  : "bg-slate-900 border-slate-700 text-slate-300"
              }`}
            >
              {aiRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>
                {aiRunning
                  ? lang === "ar"
                    ? "الذكاء الحي يعمل"
                    : "AI Live"
                  : lang === "ar"
                  ? "متوقف مؤقتاً"
                  : "AI Paused"}
              </span>
            </button>
            <button
              type="button"
              onClick={handleTakeSnap}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{lang === "ar" ? "التقاط للألبوم" : "Snap Photo"}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Close Stylized Snaps Studio"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3-Column Body */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {/* Left Panel: Toon Shader, Outline & Control Rig Curves */}
          <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-slate-800 bg-[#0D111A] p-3.5 overflow-y-auto space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                <Palette className="w-3.5 h-3.5 text-sky-400" />
                <span>{lang === "ar" ? "لوحة ألوان الكرتون" : "Toon Palette"}</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(Object.keys(PALETTES) as ToonPalettePreset[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPalette(key)}
                    className={`flex items-center gap-1.5 px-2 py-1.5 text-[11px] rounded-md border transition-colors truncate ${
                      palette === key
                        ? "bg-slate-800 border-amber-500/50 text-white"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: PALETTES[key].ground }}
                    />
                    <span className="truncate">{PALETTES[key].label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-800 pt-3">
              <label className="flex items-center gap-1.5 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={outlineEnabled}
                  onChange={(e) => setOutlineEnabled(e.target.checked)}
                  className="accent-sky-400"
                />
                <span>{lang === "ar" ? "حواف حبر ثابتة السمك" : "Inverse-Hull Outline"}</span>
              </label>
              <label className="block text-[10px] font-mono text-slate-400">
                Ink Thickness {outlinePx.toFixed(1)} px
                <input
                  type="range"
                  min={0.5}
                  max={6.5}
                  step={0.1}
                  value={outlinePx}
                  onChange={(e) => setOutlinePx(Number(e.target.value))}
                  className="w-full accent-sky-400 mt-1"
                />
              </label>
              <label className="block text-[10px] font-mono text-slate-400">
                Cel Bands {celBands}
                <input
                  type="range"
                  min={2}
                  max={5}
                  step={1}
                  value={celBands}
                  onChange={(e) => setCelBands(Number(e.target.value))}
                  className="w-full accent-amber-500 mt-1"
                />
              </label>
              <label className="flex items-center gap-1.5 text-[11px] text-slate-200 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={billboardMode}
                  onChange={(e) => setBillboardMode(e.target.checked)}
                  className="accent-amber-500"
                />
                <span>
                  {lang === "ar" ? "توجيه 2D نحو الكاميرا" : "2D Camera-Facing Billboard"}
                </span>
              </label>
            </div>

            {/* Control Rig override for selected character */}
            <div className="space-y-2 border-t border-slate-800 pt-3">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span className="flex items-center gap-1">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    {selectedAgent ? `Rig · ${selectedAgent.name}` : "Control Rig"}
                  </span>
                </span>
                <label className="flex items-center gap-1 text-[10px] text-amber-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={overrideSelectedRig}
                    onChange={(e) => setOverrideSelectedRig(e.target.checked)}
                    className="accent-amber-500"
                  />
                  <span>{lang === "ar" ? "يدوي" : "Manual"}</span>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {(["idle", "happy_wave", "photo_pose", "jump"] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setOverrideSelectedRig(true);
                      setPose(item);
                    }}
                    className={`px-2 py-1 text-[10px] font-mono rounded border capitalize ${
                      pose === item && overrideSelectedRig
                        ? "bg-sky-500/20 border-sky-500/50 text-sky-200"
                        : "bg-slate-900 border-slate-800 text-slate-400"
                    }`}
                  >
                    {item.replace("_", " ")}
                  </button>
                ))}
              </div>

              {[
                { label: "Smile", value: smile, set: setSmile, min: -0.4, max: 1.2, step: 0.05 },
                { label: "Blink", value: blink, set: setBlink, min: 0, max: 1, step: 0.05 },
                { label: "Blush", value: blush, set: setBlush, min: 0, max: 1, step: 0.05 },
                { label: "Ear Tilt", value: earTiltDeg, set: setEarTiltDeg, min: -25, max: 35, step: 1 },
                { label: "Squash", value: squashStretch, set: setSquashStretch, min: 0.78, max: 1.28, step: 0.02 },
                { label: "Arm Wave", value: armWave, set: setArmWave, min: 0, max: 1.4, step: 0.05 },
              ].map((ctrl) => (
                <label
                  key={ctrl.label}
                  dir="ltr"
                  className="flex items-center justify-between gap-2 text-[10px] font-mono text-slate-400"
                >
                  <span className="w-24 shrink-0">
                    {ctrl.label} {ctrl.value.toFixed(ctrl.step >= 1 ? 0 : 2)}
                  </span>
                  <input
                    type="range"
                    min={ctrl.min}
                    max={ctrl.max}
                    step={ctrl.step}
                    value={ctrl.value}
                    onChange={(e) => {
                      setOverrideSelectedRig(true);
                      ctrl.set(Number(e.target.value));
                    }}
                    className="flex-1 accent-sky-400"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Center Panel: Live 2D/3D Living Cartoon Viewport */}
          <div className="lg:col-span-6 relative flex flex-col bg-[#090C12] min-h-[300px]">
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-slate-800 bg-[#0F141F] z-10">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPlaceMode((v) => !v)}
                  className={`flex items-center gap-1 px-2.5 py-1 text-[11px] rounded border transition-colors ${
                    placeMode
                      ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-200"
                      : "bg-slate-900 border-slate-800 text-slate-300 hover:text-white"
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>
                    {placeMode
                      ? lang === "ar"
                        ? "اضغط الأرضية للإضافة"
                        : "Click Ground to Place"
                      : lang === "ar"
                      ? "وضع إضافة الأشياء"
                      : "Place Prop Mode"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowThirds((v) => !v)}
                  className={`flex items-center gap-1 px-2 py-1 text-[11px] rounded border ${
                    showThirds
                      ? "bg-amber-500/15 border-amber-500/45 text-amber-200"
                      : "bg-slate-900 border-slate-800 text-slate-400"
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{lang === "ar" ? "شبكة" : "Grid"}</span>
                </button>
                <div className="flex items-center gap-1 ms-1">
                  {(
                    [
                      ["overview", lang === "ar" ? "العالم" : "World"],
                      ["terrace", lang === "ar" ? "الشرفة 2" : "Lv.2 Terrace"],
                      ["summit", lang === "ar" ? "القمة 3" : "Lv.3 Summit"],
                      ["playdeck", lang === "ar" ? "اللعب" : "Play Deck"],
                    ] as const
                  ).map(([zKey, zLabel]) => (
                    <button
                      key={zKey}
                      type="button"
                      onClick={() => focusZoneCamera(zKey)}
                      className="px-2 py-1 text-[10px] font-mono rounded bg-slate-900 border border-slate-700 text-slate-300 hover:border-cyan-400 hover:text-white transition-colors whitespace-nowrap"
                    >
                      {zLabel}
                    </button>
                  ))}
                </div>
              </div>
              <label dir="ltr" className="flex items-center gap-2 text-[10px] font-mono text-slate-300">
                <span>FOV {fovDeg}°</span>
                <input
                  type="range"
                  min={28}
                  max={68}
                  step={1}
                  value={fovDeg}
                  onChange={(e) => setFovDeg(Number(e.target.value))}
                  className="w-20 accent-amber-500"
                />
              </label>
            </div>

            <div
              className={`relative flex-1 min-h-0 select-none ${
                isDraggingOverScene
                  ? "ring-2 ring-inset ring-amber-400"
                  : placeMode
                  ? "cursor-crosshair"
                  : "cursor-grab active:cursor-grabbing"
              }`}
              onPointerDown={handleCanvasPointerDown}
              onPointerMove={handleCanvasPointerMove}
              onPointerUp={handleCanvasPointerUp}
              onPointerLeave={handleCanvasPointerUp}
              onDragOver={handleSceneDragOver}
              onDragLeave={handleSceneDragLeave}
              onDrop={handleSceneDrop}
              onWheel={handleWheel}
            >
              <div ref={mountRef} className="w-full h-full" />

              {showThirds && (
                <div className="absolute inset-4 pointer-events-none border border-white/35 rounded-sm">
                  <div className="absolute inset-y-0 left-1/3 border-l border-white/20" />
                  <div className="absolute inset-y-0 left-2/3 border-l border-white/20" />
                  <div className="absolute inset-x-0 top-1/3 border-t border-white/20" />
                  <div className="absolute inset-x-0 top-2/3 border-t border-white/20" />
                  <div className="absolute top-2 left-2 text-[10px] font-mono text-white/90 bg-black/40 px-2 py-0.5 rounded">
                    {agentsUi.length} AI Friends · {propsUi.length} Props · {PALETTES[palette].label}
                  </div>
                </div>
              )}

              {isDraggingOverScene && (
                <div className="absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-md bg-amber-500 text-slate-950 text-[11px] font-semibold shadow-lg pointer-events-none">
                  {lang === "ar" ? "أفلت المجسم 3D داخل الساحة!" : "Release to drop 3D object in yard!"}
                </div>
              )}

              {flashActive && (
                <div className="absolute inset-0 bg-white/90 pointer-events-none" />
              )}
            </div>

            {/* Always-Visible Draggable 3D Object Dock */}
            <div className="flex items-center gap-2 px-3 py-2 border-t border-slate-800 bg-[#0B0F18] overflow-x-auto shrink-0">
              <div className="flex items-center gap-1 text-[10px] font-mono text-slate-400 shrink-0 pe-1">
                <Move className="w-3.5 h-3.5 text-amber-400" />
                <span>{lang === "ar" ? "اسحب للمشهد" : "Drag 3D"}</span>
              </div>
              {PROP_CATALOG.map((item) => {
                const thumb = propThumbnails[item.shape];
                const isDragging = draggingCatalogShape === item.shape;
                return (
                  <button
                    key={item.shape}
                    type="button"
                    draggable
                    onDragStart={(e) => handleCatalogDragStart(e, item)}
                    onDragEnd={handleCatalogDragEnd}
                    onClick={() =>
                      handleAddProp(
                        item.shape,
                        lang === "ar" ? item.labelAr : item.labelEn,
                        {
                          color: item.color,
                          bouncy: item.bouncy,
                          collectible: item.collectible,
                          dropFromSky: true,
                        }
                      )
                    }
                    className={`flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-lg border shrink-0 transition-all cursor-grab active:cursor-grabbing ${
                      isDragging
                        ? "bg-amber-500/20 border-amber-400 scale-95"
                        : "bg-slate-900/90 border-slate-700/80 hover:border-amber-400 hover:bg-slate-800"
                    }`}
                    title={
                      lang === "ar"
                        ? `اسحب ${item.labelAr} أو اضغط لإضافته`
                        : `Drag ${item.labelEn} into scene or click to spawn`
                    }
                  >
                    <div className="w-9 h-9 rounded-md bg-slate-950/80 border border-slate-800 flex items-center justify-center overflow-hidden shrink-0">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={item.labelEn}
                          draggable={false}
                          className="w-full h-full object-contain pointer-events-none"
                        />
                      ) : (
                        <Box className="w-4 h-4" style={{ color: item.color }} />
                      )}
                    </div>
                    <span className="text-[11px] font-medium text-slate-200 whitespace-nowrap">
                      {lang === "ar" ? item.labelAr : item.labelEn}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2 px-3 py-2 border-t border-slate-800 bg-[#0D111A]">
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleTakeSnap()}
                placeholder={
                  lang === "ar" ? "تعليق للّقطة في الألبوم..." : "Add scrapbook caption..."
                }
                className="flex-1 min-w-[150px] px-2.5 py-1.5 text-xs rounded bg-slate-950 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
              />
              <div className="flex items-center gap-1">
                {STICKER_CHOICES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setSticker(st)}
                    className={`px-2 py-1 text-[10px] font-mono rounded border ${
                      sticker === st
                        ? "bg-amber-500/20 border-amber-500/50 text-amber-200"
                        : "bg-slate-900 border-slate-800 text-slate-400"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel: Tabbed Smart Characters AI / Interactive Objects / Scrapbook */}
          <div className="lg:col-span-3 border-t lg:border-t-0 lg:border-l border-slate-800 bg-[#0D111A] flex flex-col min-h-0">
            <div className="grid grid-cols-3 gap-1 p-2 border-b border-slate-800 bg-[#0F141F]">
              {[
                { id: "characters" as const, icon: Users, label: lang === "ar" ? "الشخصيات" : "Friends" },
                { id: "objects" as const, icon: Box, label: lang === "ar" ? "الأشياء" : "Objects" },
                { id: "scrapbook" as const, icon: Camera, label: lang === "ar" ? "الألبوم" : "Snaps" },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setRightTab(t.id)}
                    className={`flex items-center justify-center gap-1 py-1.5 text-[11px] font-medium rounded border transition-colors ${
                      rightTab === t.id
                        ? "bg-amber-500/15 border-amber-500/45 text-amber-200"
                        : "bg-slate-900 border-transparent text-slate-400 hover:text-white"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3">
              {rightTab === "characters" && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono text-slate-400">
                      {agentsUi.length}/7 {lang === "ar" ? "شخصيات حية" : "Live Agents"}
                    </span>
                    <button
                      type="button"
                      onClick={handleAddCharacter}
                      disabled={agentsUi.length >= 7}
                      className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded bg-sky-500/20 border border-sky-500/45 text-sky-200 hover:border-sky-400 disabled:opacity-40"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{lang === "ar" ? "إضافة شخصية" : "Add Friend"}</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {agentsUi.map((a) => {
                      const active = a.id === selectedAgentId;
                      return (
                        <div
                          key={a.id}
                          onClick={() => setSelectedAgentId(a.id)}
                          className={`p-2.5 rounded-lg border cursor-pointer space-y-2 transition-colors ${
                            active
                              ? "bg-slate-800/90 border-amber-500/50"
                              : "bg-slate-900/80 border-slate-800 hover:border-slate-700"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="w-3 h-3 rounded-full shrink-0 border border-white/40"
                                style={{ backgroundColor: a.coat }}
                              />
                              <span className="text-xs font-semibold text-slate-100 truncate">
                                {a.name}
                              </span>
                              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 shrink-0">
                                Lv.{a.level} {a.evolutionTitle}
                              </span>
                            </div>
                            <span className="text-[10px] font-mono text-amber-300 shrink-0">
                              ★ {a.score}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[10px] font-mono">
                              <span className="text-cyan-300 truncate">{a.questLabel}</span>
                              <span className="text-amber-300 shrink-0">
                                {a.questProgress}/{a.questTarget}
                              </span>
                            </div>
                            <div className="h-1.5 rounded bg-slate-950 overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-amber-500 to-cyan-400 transition-all"
                                style={{
                                  width: `${a.level >= 5 ? 100 : Math.min(100, Math.round((a.xp / Math.max(1, a.xpToNext)) * 100))}%`,
                                }}
                              />
                            </div>
                            <div className="flex items-center justify-between text-[9px] font-mono text-slate-400">
                              <span className="truncate">{a.lastAction}</span>
                              <span className="shrink-0">
                                {a.level >= 5 ? "MAX" : `XP ${a.xp}/${a.xpToNext}`}
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[9px] font-mono text-slate-400">
                            <div>
                              Mood {Math.round(a.mood * 100)}%
                              <div className="h-1 mt-0.5 rounded bg-slate-950 overflow-hidden">
                                <div
                                  className="h-full bg-amber-400"
                                  style={{ width: `${Math.round(a.mood * 100)}%` }}
                                />
                              </div>
                            </div>
                            <div>
                              Energy {Math.round(a.energy * 100)}%
                              <div className="h-1 mt-0.5 rounded bg-slate-950 overflow-hidden">
                                <div
                                  className="h-full bg-emerald-400"
                                  style={{ width: `${Math.round(a.energy * 100)}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          {active && (
                            <div className="flex items-center gap-1.5">
                              <select
                                value={a.roleGoal}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) =>
                                  handleAssignGoal(a.id, e.target.value as ToonCharacterGoal)
                                }
                                className="flex-1 min-w-0 px-2 py-1 text-[10px] font-mono rounded bg-slate-950 border border-slate-700 text-slate-200 focus:outline-none focus:border-amber-500"
                              >
                                {(
                                  [
                                    "auto",
                                    "climb_terrace",
                                    "climb_summit",
                                    "play_deck",
                                    "seek_ball",
                                    "collect_gems",
                                    "greet_friend",
                                    "inspect_prop",
                                    "rest_tree",
                                  ] as ToonCharacterGoal[]
                                ).map((g) => (
                                  <option key={g} value={g}>
                                    {goalLabel(g, lang)}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  awardXpFnRef.current?.(a.id, 3, "Boosted XP (+3)!");
                                }}
                                disabled={a.level >= 5}
                                className="px-2 py-1 text-[10px] font-semibold rounded bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-40 whitespace-nowrap"
                              >
                                {lang === "ar" ? "ترقية ★" : "+XP ★"}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Live Activity Feed */}
                  <div className="space-y-1.5 border-t border-slate-800 pt-2">
                    <div className="flex items-center gap-1 text-[10px] font-mono text-slate-400 uppercase">
                      <Bot className="w-3 h-3 text-emerald-400" />
                      <span>{lang === "ar" ? "سجل التفاعلات الحي" : "Live Activity"}</span>
                    </div>
                    <div className="space-y-1 max-h-32 overflow-y-auto text-[10px] font-mono text-slate-300">
                      {activityLog.map((line, i) => (
                        <div key={`${line}-${i}`} className="px-2 py-1 rounded bg-slate-950/70 truncate">
                          {line}
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {rightTab === "objects" && (
                <>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 uppercase">
                      <span>{lang === "ar" ? "اسحب مجسم 3D للمشهد" : "Drag 3D Props"}</span>
                      <span className="text-[10px] text-amber-400 normal-case">
                        {lang === "ar" ? "أو حرّكها بالساحة" : "Drag inside yard"}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {PROP_CATALOG.map((item) => {
                        const thumb = propThumbnails[item.shape];
                        const isDragging = draggingCatalogShape === item.shape;
                        return (
                          <div
                            key={item.shape}
                            draggable
                            onDragStart={(e) => handleCatalogDragStart(e, item)}
                            onDragEnd={handleCatalogDragEnd}
                            onClick={() =>
                              handleAddProp(
                                item.shape,
                                lang === "ar" ? item.labelAr : item.labelEn,
                                {
                                  color: item.color,
                                  bouncy: item.bouncy,
                                  collectible: item.collectible,
                                  dropFromSky: true,
                                }
                              )
                            }
                            className={`group flex flex-col items-center p-2 rounded-lg border cursor-grab active:cursor-grabbing transition-all select-none ${
                              isDragging
                                ? "bg-amber-500/20 border-amber-400 scale-95"
                                : "bg-slate-900 border-slate-700/80 hover:border-amber-400 hover:bg-slate-800"
                            }`}
                          >
                            <div className="w-20 h-20 rounded-md bg-slate-950/75 border border-slate-800 flex items-center justify-center overflow-hidden mb-1.5">
                              {thumb ? (
                                <img
                                  src={thumb}
                                  alt={item.labelEn}
                                  draggable={false}
                                  className="w-full h-full object-contain pointer-events-none group-hover:scale-110 transition-transform"
                                />
                              ) : (
                                <Box className="w-8 h-8" style={{ color: item.color }} />
                              )}
                            </div>
                            <span className="text-[11px] font-semibold text-slate-100">
                              {lang === "ar" ? item.labelAr : item.labelEn}
                            </span>
                            <span className="text-[9px] font-mono text-slate-400">
                              {item.collectible
                                ? lang === "ar" ? "تجميع" : "Collectible"
                                : item.bouncy
                                ? lang === "ar" ? "نطّاط" : "Bouncy"
                                : lang === "ar" ? "تفاعلي" : "Interactive"}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Props list */}
                  <div className="space-y-1.5 border-t border-slate-800 pt-2">
                    <div className="text-[10px] font-mono text-slate-400">
                      {lang === "ar" ? `الأشياء في الساحة (${propsUi.length})` : `Active Props (${propsUi.length})`}
                    </div>
                    <div className="space-y-1 max-h-36 overflow-y-auto">
                      {propsUi.map((pr) => (
                        <div
                          key={pr.id}
                          onClick={() => setSelectedPropId(pr.id)}
                          className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded border cursor-pointer ${
                            selectedPropId === pr.id
                              ? "bg-slate-800 border-amber-500/50 text-white"
                              : "bg-slate-900 border-slate-800 text-slate-300"
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: pr.color }}
                            />
                            <span className="text-xs truncate">{pr.label}</span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <span className="text-[9px] font-mono text-slate-500">
                              ×{pr.interactions}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removePropFnRef.current?.(pr.id);
                                if (selectedPropId === pr.id) setSelectedPropId(null);
                              }}
                              className="p-0.5 text-slate-500 hover:text-rose-400"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Selected Prop Editor */}
                  {selectedProp && (
                    <div className="space-y-2.5 border-t border-slate-800 pt-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-amber-300 truncate">
                          {selectedProp.label}
                        </span>
                        <button
                          type="button"
                          onClick={handleTossSelectedProp}
                          className="px-2 py-0.5 text-[10px] font-semibold rounded bg-amber-500 text-slate-950 hover:bg-amber-400"
                        >
                          {lang === "ar" ? "رمي!" : "Toss!"}
                        </button>
                      </div>

                      <div className="space-y-1">
                        <div className="text-[10px] font-mono text-slate-400">
                          {lang === "ar" ? "الشكل" : "Shape"}
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                          {(["sphere", "box", "octahedron", "torus", "cone", "cylinder"] as const).map(
                            (sh) => (
                              <button
                                key={sh}
                                type="button"
                                onClick={() => handleUpdateSelectedProp({ shape: sh })}
                                className={`py-1 text-[9px] font-mono rounded border capitalize ${
                                  selectedProp.shape === sh
                                    ? "bg-cyan-500/20 border-cyan-500/50 text-cyan-200"
                                    : "bg-slate-900 border-slate-800 text-slate-400"
                                }`}
                              >
                                {sh === "octahedron" ? "gem" : sh}
                              </button>
                            )
                          )}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                          <span>{lang === "ar" ? "اللون" : "Color"}</span>
                          <input
                            type="color"
                            value={selectedProp.color}
                            onChange={(e) => handleUpdateSelectedProp({ color: e.target.value })}
                            className="w-6 h-5 bg-transparent border-0 cursor-pointer"
                          />
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {PROP_COLOR_SWATCHES.map((hex) => (
                            <button
                              key={hex}
                              type="button"
                              onClick={() => handleUpdateSelectedProp({ color: hex })}
                              className={`w-5 h-5 rounded-full border ${
                                selectedProp.color.toLowerCase() === hex.toLowerCase()
                                  ? "border-white scale-110"
                                  : "border-slate-700"
                              }`}
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </div>

                      <label className="block text-[10px] font-mono text-slate-400">
                        Scale {selectedProp.scale.toFixed(2)}×
                        <input
                          type="range"
                          min={0.5}
                          max={1.9}
                          step={0.05}
                          value={selectedProp.scale}
                          onChange={(e) =>
                            handleUpdateSelectedProp({ scale: Number(e.target.value) })
                          }
                          className="w-full accent-amber-500 mt-1"
                        />
                      </label>

                      <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateSelectedProp({ bouncy: !selectedProp.bouncy })
                          }
                          className={`py-1 rounded border font-mono ${
                            selectedProp.bouncy
                              ? "bg-emerald-500/15 border-emerald-500/45 text-emerald-300"
                              : "bg-slate-900 border-slate-800 text-slate-400"
                          }`}
                        >
                          Bouncy: {selectedProp.bouncy ? "ON" : "OFF"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateSelectedProp({ collectible: !selectedProp.collectible })
                          }
                          className={`py-1 rounded border font-mono ${
                            selectedProp.collectible
                              ? "bg-amber-500/15 border-amber-500/45 text-amber-200"
                              : "bg-slate-900 border-slate-800 text-slate-400"
                          }`}
                        >
                          Collect: {selectedProp.collectible ? "ON" : "OFF"}
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}

              {rightTab === "scrapbook" && (
                <>
                  {snaps.length === 0 ? (
                    <div className="p-5 text-center rounded-lg border border-dashed border-slate-800 text-xs text-slate-500">
                      {lang === "ar"
                        ? "اضغط التقاط للألبوم لتصوير الشخصيات والأشياء التفاعلية."
                        : "Press Snap Photo to capture your smart characters interacting in the yard."}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {snaps.map((snap) => (
                        <div
                          key={snap.id}
                          className="p-2 rounded-md bg-slate-100 text-slate-900 shadow-lg space-y-1.5"
                        >
                          <div className="relative rounded overflow-hidden aspect-video bg-slate-900">
                            <img
                              src={snap.dataUrl}
                              alt={snap.caption}
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 text-[9px] font-mono font-bold rounded bg-amber-400 text-slate-950">
                              {snap.sticker}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-1 px-0.5">
                            <span className="text-[11px] font-semibold truncate">{snap.caption}</span>
                            <span className="text-[9px] font-mono text-slate-500 shrink-0">
                              {snap.createdAt}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 pt-0.5">
                            <button
                              type="button"
                              onClick={() => {
                                const cam: CameraSnapshot = {
                                  position: [
                                    Number(cameraRef.current?.position.x.toFixed(2) ?? 0),
                                    Number(cameraRef.current?.position.y.toFixed(2) ?? 2),
                                    Number(cameraRef.current?.position.z.toFixed(2) ?? 9),
                                  ],
                                  target: [0, 1.0, 0],
                                  fovDeg: snap.fovDeg,
                                  azimuthDeg: Math.round(orbitRef.current.azimuth),
                                  elevationDeg: Math.round(orbitRef.current.elevation),
                                  lightingPreset: "atrium",
                                };
                                onSendSnapToCanvas(snap.dataUrl, cam, `Happy Snap · ${snap.caption}`);
                                onClose();
                              }}
                              className="flex-1 flex items-center justify-center gap-1 py-1 text-[10px] font-semibold rounded bg-slate-900 text-amber-300 hover:bg-slate-800"
                            >
                              <Send className="w-3 h-3" />
                              <span>{lang === "ar" ? "للّوحة" : "To Canvas"}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const a = document.createElement("a");
                                a.href = snap.dataUrl;
                                a.download = `${snap.id}.png`;
                                a.click();
                              }}
                              className="p-1 rounded bg-slate-200 text-slate-700 hover:bg-slate-300"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setSnaps((prev) => prev.filter((s) => s.id !== snap.id))}
                              className="p-1 rounded bg-slate-200 text-rose-600 hover:bg-rose-100"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
