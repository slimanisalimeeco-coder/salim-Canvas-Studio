import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { FacelessScene, FacelessSceneAsset, ThreeDArenaKind } from "./facelessStylesTypes";
import { drawOrangeCornerBadge, drawViewfinderOverlay, drawWordTileCaptions } from "./faceless2DEngine";
import { createCanvasTextureFromAsset } from "./facelessAssetLibrary";

export interface RenderFaceless3DInput {
  displayCanvas: HTMLCanvasElement;
  width: number;
  height: number;
  scene: FacelessScene;
  tNorm: number;
  elapsedSec: number;
  isRtl: boolean;
  isSpeaking: boolean;
  voiceTimeSec: number;
  orbitOffset: { yaw: number; pitch: number; zoom: number };
}

interface RobloxRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headPivot: THREE.Group;
  lArmPivot: THREE.Group;
  rArmPivot: THREE.Group;
  lLegPivot: THREE.Group;
  rLegPivot: THREE.Group;
  impulseVelY: number;
  impulseOffsetY: number;
}

interface RocketHandle {
  group: THREE.Group;
  flame: THREE.Mesh;
  baseX: number;
  baseY: number;
  phaseOffset: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function createNewsprintTexture(headline?: string, hookText?: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#efe5cf";
    ctx.fillRect(0, 0, 512, 512);

    // Subtle paper grain
    ctx.fillStyle = "rgba(120, 100, 75, 0.08)";
    for (let i = 0; i < 400; i++) {
      ctx.fillRect((i * 73) % 512, (i * 137) % 512, 3, 2);
    }

    const mast = (hookText || "أخبار الفضاء").slice(0, 24);
    const title = (headline || "الإنسان يصل إلى القمر").slice(0, 26);

    // Masthead banner
    ctx.fillStyle = "#b91c1c";
    ctx.font = 'bold 40px "Cairo", serif';
    ctx.textAlign = "center";
    ctx.fillText(mast, 256, 80, 456);

    ctx.fillStyle = "#1c1917";
    ctx.fillRect(24, 110, 464, 4);
    ctx.font = 'bold 32px "Cairo", sans-serif';
    ctx.fillText(title, 256, 154, 456);

    // Faux newsprint columns
    ctx.fillStyle = "rgba(28, 25, 23, 0.72)";
    for (let col = 0; col < 3; col++) {
      const x = 32 + col * 155;
      for (let row = 0; row < 15; row++) {
        ctx.fillRect(x, 195 + row * 18, 128 - ((row * 17 + col * 11) % 30), 7);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createMoonSurfaceTextures(): { colorMap: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const cColor = document.createElement("canvas");
  cColor.width = 512;
  cColor.height = 256;
  const ctxC = cColor.getContext("2d");

  const cBump = document.createElement("canvas");
  cBump.width = 512;
  cBump.height = 256;
  const ctxB = cBump.getContext("2d");

  if (ctxC && ctxB) {
    ctxC.fillStyle = "#e6e2da";
    ctxC.fillRect(0, 0, 512, 256);
    ctxB.fillStyle = "#969696";
    ctxB.fillRect(0, 0, 512, 256);

    const craters = [
      [110, 72, 22],
      [180, 124, 30],
      [256, 86, 18],
      [310, 155, 26],
      [388, 68, 20],
      [430, 134, 28],
      [75, 165, 19],
      [224, 182, 16],
      [352, 108, 15],
      [148, 42, 12],
      [285, 48, 14],
      [460, 190, 16],
    ];
    craters.forEach(([x, y, r]) => {
      const gradC = ctxC.createRadialGradient(x, y, r * 0.2, x, y, r);
      gradC.addColorStop(0, "#a8a29e");
      gradC.addColorStop(0.75, "#bab5ae");
      gradC.addColorStop(0.92, "#f5f3ee");
      gradC.addColorStop(1, "rgba(230,226,218,0)");
      ctxC.fillStyle = gradC;
      ctxC.beginPath();
      ctxC.arc(x, y, r, 0, Math.PI * 2);
      ctxC.fill();

      const gradB = ctxB.createRadialGradient(x, y, r * 0.15, x, y, r);
      gradB.addColorStop(0, "#242424");
      gradB.addColorStop(0.75, "#555555");
      gradB.addColorStop(0.92, "#ebebeb");
      gradB.addColorStop(1, "rgba(150,150,150,0)");
      ctxB.fillStyle = gradB;
      ctxB.beginPath();
      ctxB.arc(x, y, r, 0, Math.PI * 2);
      ctxB.fill();
    });
  }

  const colorMap = new THREE.CanvasTexture(cColor);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(cBump);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.needsUpdate = true;

  return { colorMap, bumpMap };
}

function createCrosshairFloorTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#1a1f29";
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.34)";
    ctx.lineWidth = 3;
    const step = 128;
    for (let x = 64; x < 512; x += step) {
      for (let y = 64; y < 512; y += step) {
        ctx.beginPath();
        ctx.moveTo(x - 14, y);
        ctx.lineTo(x + 14, y);
        ctx.moveTo(x, y - 14);
        ctx.lineTo(x, y + 14);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.needsUpdate = true;
  return tex;
}

function buildGlossyRocketGroup(opts: {
  hullColor: string;
  noseColor: string;
  rimColor: string;
  finColor: string;
  hullTexture?: THREE.Texture | null;
  scale?: number;
}): { group: THREE.Group; flame: THREE.Mesh } {
  const group = new THREE.Group();

  // Curved Lathe fuselage silhouette (matches sleek Pixar-style rocket from Screenshots #7 & #8)
  const hullPoints: THREE.Vector2[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const y = t * 2.1;
    const radius = 0.34 + Math.sin(t * Math.PI * 0.92) * 0.28;
    hullPoints.push(new THREE.Vector2(radius, y));
  }
  const hullGeo = new THREE.LatheGeometry(hullPoints, 32);
  const hullMat = new THREE.MeshPhysicalMaterial({
    color: opts.hullTexture ? "#ffffff" : opts.hullColor,
    map: opts.hullTexture || null,
    roughness: 0.24,
    metalness: 0.08,
    clearcoat: 0.75,
    clearcoatRoughness: 0.14,
  });
  const hullMesh = new THREE.Mesh(hullGeo, hullMat);
  hullMesh.castShadow = true;
  hullMesh.receiveShadow = true;
  group.add(hullMesh);

  // Smooth Ogive Nose Cone
  const nosePoints: THREE.Vector2[] = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const y = 2.04 + t * 0.88;
    const radius = Math.max(0.005, 0.45 * Math.pow(1 - t, 0.68));
    nosePoints.push(new THREE.Vector2(radius, y));
  }
  const noseMat = new THREE.MeshPhysicalMaterial({
    color: opts.noseColor,
    roughness: 0.2,
    metalness: 0.1,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
  });
  const noseMesh = new THREE.Mesh(new THREE.LatheGeometry(nosePoints, 32), noseMat);
  noseMesh.castShadow = true;
  group.add(noseMesh);

  // Circular Porthole Frame + Dome Glass
  const portholeGroup = new THREE.Group();
  portholeGroup.position.set(0, 1.38, 0.56);
  const rimMat = new THREE.MeshStandardMaterial({
    color: opts.rimColor,
    roughness: 0.22,
    metalness: 0.82,
  });
  const rimMesh = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 16, 32), rimMat);
  portholeGroup.add(rimMesh);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: "#7dd3fc",
    roughness: 0.08,
    metalness: 0.12,
    clearcoat: 1.0,
    emissive: "#0284c7",
    emissiveIntensity: 0.22,
  });
  const glassMesh = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), glassMat);
  glassMesh.scale.set(1, 1, 0.45);
  glassMesh.position.z = -0.02;
  portholeGroup.add(glassMesh);
  group.add(portholeGroup);

  // 3 Symmetrical Swept Extruded Fins
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0.15);
  finShape.quadraticCurveTo(0.46, 0.1, 0.52, -0.35);
  finShape.lineTo(0.4, -0.42);
  finShape.lineTo(0, -0.08);
  finShape.closePath();

  const finGeo = new THREE.ExtrudeGeometry(finShape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.025,
    bevelThickness: 0.025,
  });
  finGeo.translate(0, 0, -0.035);
  const finMat = new THREE.MeshPhysicalMaterial({
    color: opts.finColor,
    roughness: 0.26,
    metalness: 0.12,
    clearcoat: 0.7,
  });

  for (let i = 0; i < 3; i++) {
    const finHolder = new THREE.Group();
    finHolder.rotation.y = (i * Math.PI * 2) / 3 + Math.PI / 6;
    const fin = new THREE.Mesh(finGeo, finMat);
    fin.position.set(0.32, 0.52, 0);
    fin.castShadow = true;
    finHolder.add(fin);
    group.add(finHolder);
  }

  // Dark Exhaust Nozzle Bell
  const nozzleMat = new THREE.MeshStandardMaterial({
    color: "#1e293b",
    roughness: 0.35,
    metalness: 0.72,
  });
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.24, 24), nozzleMat);
  nozzle.position.y = -0.08;
  group.add(nozzle);

  // Glowing Exhaust Plume Cone
  const flameMat = new THREE.MeshStandardMaterial({
    color: "#fed7aa",
    emissive: "#fb923c",
    emissiveIntensity: 1.6,
    roughness: 0.2,
    transparent: true,
    opacity: 0.92,
  });
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.88, 20), flameMat);
  flame.rotation.x = Math.PI;
  flame.position.y = -0.58;
  group.add(flame);

  const sc = opts.scale ?? 1;
  group.scale.set(sc, sc, sc);
  return { group, flame };
}

function buildRobloxRig(opts: {
  torsoColor: string;
  accentColor: string;
  isHero: boolean;
  withCrown: boolean;
}): RobloxRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skinMat = new THREE.MeshStandardMaterial({
    color: opts.isHero ? "#fbd38d" : "#f8fafc",
    roughness: 0.45,
    metalness: 0.08,
  });
  const torsoMat = new THREE.MeshStandardMaterial({
    color: opts.torsoColor,
    roughness: 0.32,
    metalness: 0.2,
  });
  const legMat = new THREE.MeshStandardMaterial({
    color: opts.isHero ? "#1e293b" : "#312e81",
    roughness: 0.55,
    metalness: 0.12,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: opts.accentColor,
    emissive: opts.accentColor,
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.4,
  });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.05, 0.52), torsoMat);
  torso.position.y = 1.48;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  const chestStripe = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.26, 0.56), accentMat);
  chestStripe.position.set(0, 1.58, 0.01);
  bodyPivot.add(chestStripe);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 2.02, 0);
  bodyPivot.add(headPivot);

  const headMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.66, 20), skinMat);
  headMesh.position.y = 0.35;
  headMesh.castShadow = true;
  headPivot.add(headMesh);

  const eyeMat = new THREE.MeshStandardMaterial({ color: "#09090b", roughness: 0.2 });
  if (opts.isHero) {
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.16), accentMat);
    visor.position.set(0, 0.38, 0.33);
    headPivot.add(visor);
  } else {
    const lEye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.06), eyeMat);
    lEye.position.set(-0.13, 0.39, 0.36);
    const rEye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.06), eyeMat);
    rEye.position.set(0.13, 0.39, 0.36);
    headPivot.add(lEye, rEye);
  }

  if (opts.withCrown) {
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.28, 0.22, 6),
      new THREE.MeshStandardMaterial({
        color: "#fbbf24",
        emissive: "#f59e0b",
        emissiveIntensity: 0.4,
        roughness: 0.2,
        metalness: 0.85,
      })
    );
    crown.position.y = 0.78;
    headPivot.add(crown);
  }

  const makeLimb = (w: number, h: number, d: number, mat: THREE.Material) => {
    const g = new THREE.Group();
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.y = -h / 2 + 0.08;
    mesh.castShadow = true;
    g.add(mesh);
    return g;
  };

  const lArmPivot = makeLimb(0.4, 0.96, 0.44, skinMat);
  lArmPivot.position.set(-0.7, 1.9, 0);
  bodyPivot.add(lArmPivot);

  const rArmPivot = makeLimb(0.4, 0.96, 0.44, skinMat);
  rArmPivot.position.set(0.7, 1.9, 0);
  bodyPivot.add(rArmPivot);

  const lLegPivot = makeLimb(0.44, 0.95, 0.48, legMat);
  lLegPivot.position.set(-0.24, 0.96, 0);
  bodyPivot.add(lLegPivot);

  const rLegPivot = makeLimb(0.44, 0.95, 0.48, legMat);
  rLegPivot.position.set(0.24, 0.96, 0);
  bodyPivot.add(rLegPivot);

  return {
    root,
    bodyPivot,
    headPivot,
    lArmPivot,
    rArmPivot,
    lLegPivot,
    rLegPivot,
    impulseVelY: 0,
    impulseOffsetY: 0,
  };
}

function buildComposite3DProp(asset: FacelessSceneAsset): THREE.Group {
  const g = new THREE.Group();
  const col = asset.colorHex || "#f97316";
  const kind = asset.threeDProp || "diamond";
  const mainMat = new THREE.MeshPhysicalMaterial({
    color: col,
    roughness: 0.24,
    metalness: kind === "gold_coin" || kind === "trophy" ? 0.85 : 0.18,
    clearcoat: 0.85,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.4, metalness: 0.5 });

  if (kind === "gold_coin") {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 28), mainMat);
    disc.rotation.x = Math.PI / 2;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 12, 28), mainMat);
    g.add(disc, rim);
  } else if (kind === "trophy") {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.14, 18), darkMat);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.26, 14), mainMat);
    stem.position.y = 0.2;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.14, 0.42, 20), mainMat);
    cup.position.y = 0.52;
    g.add(base, stem, cup);
  } else if (kind === "globe") {
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.38, 24, 24), mainMat);
    const ringMat = new THREE.MeshStandardMaterial({ color: "#22c55e", roughness: 0.3, emissive: "#15803d", emissiveIntensity: 0.3 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.035, 10, 32), ringMat);
    ring.rotation.x = 1.1;
    g.add(sphere, ring);
  } else if (kind === "chart_bars") {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 0.32), darkMat);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.35, 0.2), mainMat);
    b1.position.set(-0.28, 0.22, 0);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.58, 0.2), mainMat);
    b2.position.set(0, 0.34, 0);
    const b3 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.82, 0.2), mainMat);
    b3.position.set(0.28, 0.46, 0);
    g.add(plinth, b1, b2, b3);
  } else if (kind === "building") {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.5, 0.58), mainMat);
    base.position.y = 0.25;
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.45, 0.4), mainMat);
    upper.position.y = 0.72;
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.06, 0.35, 10), darkMat);
    spire.position.y = 1.1;
    g.add(base, upper, spire);
  } else {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), mainMat);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.03, 10, 28), darkMat);
    halo.rotation.x = Math.PI / 3;
    g.add(gem, halo);
  }
  return g;
}

export class FacelessThreeDRendererEngine {
  private webglCanvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private worldGroup: THREE.Group;
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;
  private createdTextures: THREE.Texture[] = [];
  private heroRig: RobloxRig | null = null;
  private rivalRig: RobloxRig | null = null;
  private rockets: RocketHandle[] = [];
  private moonMesh: THREE.Mesh | null = null;
  private boomMicGroup: THREE.Group | null = null;
  private dynamicSpinners: THREE.Object3D[] = [];
  private floatingGems: THREE.Object3D[] = [];
  private injectedProps: Array<{ group: THREE.Group; prop: THREE.Group; baseX: number; baseY: number; phase: number }> = [];
  private haloRing: THREE.Mesh | null = null;
  private currentSignature = "";
  private raycaster = new THREE.Raycaster();
  private ndcVec = new THREE.Vector2();
  private lastTickSec = 0;

  constructor() {
    const isSoftwareGl = detectSoftwareWebGL();
    this.webglCanvas = document.createElement("canvas");
    this.webglCanvas.width = 1280;
    this.webglCanvas.height = 720;
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.webglCanvas,
      antialias: !isSoftwareGl,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = !isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRenderTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.1, 160);
    this.camera.position.set(0, 2.8, 8.2);
    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);
  }

  private clearWorld() {
    const disposeObject = (obj: THREE.Object3D) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      if (mesh.material) {
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material.dispose();
        }
      }
    };
    this.worldGroup.traverse(disposeObject);
    while (this.worldGroup.children.length > 0) {
      this.worldGroup.remove(this.worldGroup.children[0]);
    }
    this.createdTextures.forEach((t) => t.dispose());
    this.createdTextures = [];
    this.dynamicSpinners = [];
    this.floatingGems = [];
    this.injectedProps = [];
    this.rockets = [];
    this.moonMesh = null;
    this.boomMicGroup = null;
    this.heroRig = null;
    this.rivalRig = null;
    this.haloRing = null;
  }

  private spawnInjected3DAssets(sceneData: FacelessScene, isRtl: boolean) {
    const assets = (sceneData.injectedAssets || []).slice(0, 3);
    if (!assets.length) return;

    assets.forEach((asset, idx) => {
      const container = new THREE.Group();
      const baseX = idx === 0 ? -3.15 : idx === 1 ? 3.15 : -2.25;
      const baseY = idx === 2 ? 2.75 : 1.55;
      const baseZ = idx === 2 ? -1.4 : 0.35;
      container.position.set(baseX, baseY, baseZ);

      // Sleek 3D Plaque Card + Dynamic CanvasTexture (portrait / flag / currency / KPI)
      const tex = createCanvasTextureFromAsset(asset, isRtl);
      tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
      this.createdTextures.push(tex);

      const frameGeo = new THREE.BoxGeometry(1.26, 1.42, 0.08);
      const frameMat = new THREE.MeshPhysicalMaterial({
        color: "#0f172a",
        roughness: 0.28,
        metalness: 0.35,
        clearcoat: 0.7,
      });
      const plaque = new THREE.Mesh(frameGeo, frameMat);
      plaque.castShadow = true;
      container.add(plaque);

      const faceMat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.4,
        metalness: 0.05,
      });
      const facePlane = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.34), faceMat);
      facePlane.position.z = 0.045;
      container.add(facePlane);

      const faceBack = facePlane.clone();
      faceBack.position.z = -0.045;
      faceBack.rotation.y = Math.PI;
      container.add(faceBack);

      // Companion 3D procedural sculpture floating above plaque
      const prop = buildComposite3DProp(asset);
      prop.position.set(0, 1.08, 0.12);
      prop.scale.set(0.68, 0.68, 0.68);
      container.add(prop);

      this.worldGroup.add(container);
      this.injectedProps.push({
        group: container,
        prop,
        baseX,
        baseY,
        phase: idx * 1.35,
      });
    });
  }

  private buildSceneForConfig(sceneData: FacelessScene, isRtl: boolean) {
    this.clearWorld();
    this.buildCoreWorld(sceneData);
    this.spawnInjected3DAssets(sceneData, isRtl);
  }

  private buildCoreWorld(sceneData: FacelessScene) {
    const tp = sceneData.threeDProps;

    if (tp.variant === "pixar_rocket") {
      // Screenshot #7: Glossy white & orange rocket ascending toward cratered Moon in deep cosmic violet space!
      this.scene.background = new THREE.Color("#250c4a");
      this.scene.fog = new THREE.FogExp2("#250c4a", 0.018);

      const hemi = new THREE.HemisphereLight("#f3e8ff", "#1e1b4b", 0.9);
      this.worldGroup.add(hemi);
      const key = new THREE.DirectionalLight("#fff7ed", 2.2);
      key.position.set(5, 8, 7);
      key.castShadow = true;
      this.worldGroup.add(key);
      const rim = new THREE.PointLight("#fb923c", 24, 30);
      rim.position.set(-4, -1, 3);
      this.worldGroup.add(rim);

      const { colorMap, bumpMap } = createMoonSurfaceTextures();
      this.createdTextures.push(colorMap, bumpMap);
      const moonMat = new THREE.MeshStandardMaterial({
        map: colorMap,
        bumpMap,
        bumpScale: 0.08,
        roughness: 0.88,
        metalness: 0.04,
      });
      this.moonMesh = new THREE.Mesh(new THREE.SphereGeometry(1.75, 42, 42), moonMat);
      this.moonMesh.position.set(2.15, 2.35, -1.8);
      this.moonMesh.receiveShadow = true;
      this.worldGroup.add(this.moonMesh);

      const rocket = buildGlossyRocketGroup({
        hullColor: "#f8fafc",
        noseColor: "#f97316",
        rimColor: "#334155",
        finColor: "#f97316",
        scale: 1.15,
      });
      rocket.group.position.set(-0.35, -1.25, 0.4);
      rocket.group.rotation.z = -0.06;
      this.worldGroup.add(rocket.group);
      this.rockets.push({
        group: rocket.group,
        flame: rocket.flame,
        baseX: -0.35,
        baseY: -1.1,
        phaseOffset: 0,
      });
      return;
    }

    if (tp.variant === "five_rockets") {
      // Screenshot #8: 5 Stylized Rockets side-by-side over dark crosshair floor, including Newsprint Arabic Rocket!
      this.scene.background = new THREE.Color("#1c212b");
      this.scene.fog = new THREE.FogExp2("#1c212b", 0.025);

      const hemi = new THREE.HemisphereLight("#f8fafc", "#0f172a", 0.95);
      this.worldGroup.add(hemi);
      const key = new THREE.DirectionalLight("#ffffff", 2.0);
      key.position.set(4, 10, 8);
      key.castShadow = true;
      this.worldGroup.add(key);

      const floorTex = createCrosshairFloorTexture();
      floorTex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
      this.createdTextures.push(floorTex);
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(42, 42),
        new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.78, metalness: 0.15 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -0.75;
      floor.receiveShadow = true;
      this.worldGroup.add(floor);

      const newsTex = createNewsprintTexture(sceneData.headline, sceneData.hookText);
      newsTex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
      this.createdTextures.push(newsTex);

      const specs = [
        { x: -4.2, hull: "#facc15", nose: "#ef4444", rim: "#111827", fin: "#ef4444", tex: null },
        { x: -2.1, hull: "#f5efe2", nose: "#dc2626", rim: "#111827", fin: "#dc2626", tex: newsTex },
        { x: 0.0, hull: "#f8fafc", nose: "#f97316", rim: "#111827", fin: "#f97316", tex: null },
        { x: 2.1, hull: "#f8fafc", nose: "#3b82f6", rim: "#1e3a8a", fin: "#3b82f6", tex: null },
        { x: 4.2, hull: "#111827", nose: "#f8fafc", rim: "#f97316", fin: "#f8fafc", tex: null },
      ];
      specs.forEach((sp, i) => {
        const r = buildGlossyRocketGroup({
          hullColor: sp.hull,
          noseColor: sp.nose,
          rimColor: sp.rim,
          finColor: sp.fin,
          hullTexture: sp.tex,
          scale: 0.88,
        });
        r.group.position.set(sp.x, 0.25, 0);
        this.worldGroup.add(r.group);
        this.rockets.push({
          group: r.group,
          flame: r.flame,
          baseX: sp.x,
          baseY: 0.25,
          phaseOffset: i * 0.9,
        });
      });
      return;
    }

    if (tp.variant === "studio_set") {
      // Screenshot #10: Blue Seamless Cyclorama Studio + 2 Tripod Softboxes + Boom Mic + Chrome Studio Stool!
      this.scene.background = new THREE.Color("#0284c7");
      this.scene.fog = new THREE.FogExp2("#0369a1", 0.024);

      const hemi = new THREE.HemisphereLight("#e0f2fe", "#0c4a6e", 1.1);
      this.worldGroup.add(hemi);
      const key = new THREE.DirectionalLight("#ffffff", 2.2);
      key.position.set(0, 7, 8);
      key.castShadow = true;
      this.worldGroup.add(key);

      // Seamless blue backdrop wall + floor
      const cycMat = new THREE.MeshStandardMaterial({ color: "#0ea5e9", roughness: 0.72, metalness: 0.04 });
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), cycMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0;
      floor.receiveShadow = true;
      this.worldGroup.add(floor);

      const backWall = new THREE.Mesh(new THREE.PlaneGeometry(40, 22), cycMat);
      backWall.position.set(0, 8, -5.5);
      backWall.receiveShadow = true;
      this.worldGroup.add(backWall);

      // Build 2 Softbox Light Tripods (Left & Right)
      const buildSoftbox = (x: number, yaw: number) => {
        const sb = new THREE.Group();
        sb.position.set(x, 0, -1.6);
        sb.rotation.y = yaw;

        const poleMat = new THREE.MeshStandardMaterial({ color: "#0f172a", roughness: 0.4, metalness: 0.75 });
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.1, 12), poleMat);
        pole.position.y = 1.65;
        pole.castShadow = true;
        sb.add(pole);

        for (let l = 0; l < 3; l++) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.025, 1.25, 8), poleMat);
          const ang = (l * Math.PI * 2) / 3;
          leg.position.set(Math.cos(ang) * 0.36, 0.5, Math.sin(ang) * 0.36);
          leg.rotation.z = Math.cos(ang) * 0.58;
          leg.rotation.x = -Math.sin(ang) * 0.58;
          sb.add(leg);
        }

        const box = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.45, 0.45), poleMat);
        box.position.set(0, 3.35, 0);
        box.rotation.x = 0.08;
        box.castShadow = true;
        sb.add(box);

        const diff = new THREE.Mesh(
          new THREE.PlaneGeometry(1.32, 1.32),
          new THREE.MeshStandardMaterial({
            color: "#ffffff",
            emissive: "#fff7ed",
            emissiveIntensity: 1.2,
            roughness: 0.9,
          })
        );
        diff.position.set(0, 3.35, 0.235);
        diff.rotation.x = 0.08;
        sb.add(diff);

        this.worldGroup.add(sb);
      };
      buildSoftbox(-4.2, 0.45);
      buildSoftbox(4.2, -0.45);

      // Chrome & Black Leather Studio Stool at center
      const stool = new THREE.Group();
      const seatMat = new THREE.MeshPhysicalMaterial({ color: "#111827", roughness: 0.22, clearcoat: 0.85 });
      const chromeMat = new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.16, metalness: 0.92 });
      const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.54, 0.16, 28), seatMat);
      seat.position.y = 1.08;
      seat.castShadow = true;
      stool.add(seat);

      const footRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.03, 12, 28), chromeMat);
      footRing.rotation.x = Math.PI / 2;
      footRing.position.y = 0.45;
      stool.add(footRing);

      for (let i = 0; i < 4; i++) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 1.06, 12), chromeMat);
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        leg.position.set(Math.cos(a) * 0.36, 0.52, Math.sin(a) * 0.36);
        leg.rotation.z = Math.cos(a) * 0.14;
        leg.rotation.x = -Math.sin(a) * 0.14;
        leg.castShadow = true;
        stool.add(leg);
      }
      this.worldGroup.add(stool);

      // Overhead Boom Mic Pole & Windscreen
      this.boomMicGroup = new THREE.Group();
      this.boomMicGroup.position.set(2.4, 3.6, 0.5);
      this.boomMicGroup.rotation.z = 0.48;
      const darkMat = new THREE.MeshStandardMaterial({ color: "#090d16", roughness: 0.6 });
      const boomArm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.6, 10), darkMat);
      boomArm.rotation.z = Math.PI / 2;
      boomArm.position.x = 1.2;
      const micFoam = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.42, 8, 16), darkMat);
      micFoam.rotation.z = Math.PI / 2;
      micFoam.position.x = -0.65;
      micFoam.castShadow = true;
      this.boomMicGroup.add(boomArm, micFoam);
      this.worldGroup.add(this.boomMicGroup);
      return;
    }

    // Standard Roblox Action & Cinematic Hook Worlds
    const arena: ThreeDArenaKind = tp.arena;
    const paletteMap: Record<
      ThreeDArenaKind,
      { sky: string; fog: string; floor: string; grid: string; rim: string }
    > = {
      obby_neon: { sky: "#090f24", fog: "#0b1430", floor: "#111a33", grid: "#38bdf8", rim: "#ec4899" },
      city_rooftop: { sky: "#0f172a", fog: "#1e293b", floor: "#1e293b", grid: "#64748b", rim: "#f59e0b" },
      lava_bridge: { sky: "#1c0a09", fog: "#2a0e0c", floor: "#7f1d1d", grid: "#f97316", rim: "#fbbf24" },
      cyber_vault: { sky: "#041218", fog: "#071d24", floor: "#0f172a", grid: "#10b981", rim: "#22d3ee" },
    };
    const pal = paletteMap[arena];
    this.scene.background = new THREE.Color(pal.sky);
    this.scene.fog = new THREE.FogExp2(pal.fog, 0.032);

    const hemi = new THREE.HemisphereLight("#e0f2fe", "#090d16", 0.85);
    this.worldGroup.add(hemi);

    const keyLight = new THREE.DirectionalLight("#fff7ed", 1.9);
    keyLight.position.set(6, 11, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    this.worldGroup.add(keyLight);

    const rimLight = new THREE.PointLight(pal.rim, 18, 25);
    rimLight.position.set(-4.5, 4.2, -3.5);
    this.worldGroup.add(rimLight);

    const floorMat = new THREE.MeshStandardMaterial({
      color: pal.floor,
      roughness: arena === "lava_bridge" ? 0.25 : 0.65,
      metalness: arena === "cyber_vault" ? 0.55 : 0.2,
    });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(36, 0.6, 36), floorMat);
    floor.position.y = -0.35;
    floor.receiveShadow = true;
    this.worldGroup.add(floor);

    const gridHelper = new THREE.GridHelper(32, 24, pal.grid, pal.grid);
    gridHelper.position.y = -0.04;
    (gridHelper.material as THREE.Material).transparent = true;
    (gridHelper.material as THREE.Material).opacity = 0.28;
    this.worldGroup.add(gridHelper);

    const trackMat = new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.35, metalness: 0.45 });
    const railMat = new THREE.MeshStandardMaterial({
      color: pal.grid,
      emissive: pal.grid,
      emissiveIntensity: 0.8,
      roughness: 0.2,
    });
    for (let i = -3; i <= 3; i++) {
      const plat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.35, 3.6), trackMat);
      plat.position.set(i * 2.7, 0.12, 0);
      plat.receiveShadow = true;
      plat.castShadow = true;
      this.worldGroup.add(plat);

      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.08, 0.16), railMat);
      stripe.position.set(i * 2.7, plat.position.y + 0.19, 1.72);
      this.worldGroup.add(stripe);
    }

    if (tp.showObstacles) {
      const ringGeo = new THREE.TorusGeometry(1.85, 0.09, 12, 36);
      const ringMat = new THREE.MeshStandardMaterial({
        color: pal.rim,
        emissive: pal.rim,
        emissiveIntensity: 0.9,
        roughness: 0.2,
      });
      for (let i = 0; i < 3; i++) {
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.position.set(-2.8 + i * 2.8, 2.2, -0.4);
        this.worldGroup.add(ring);
        this.dynamicSpinners.push(ring);
      }

      const gemGeo = new THREE.OctahedronGeometry(0.32, 0);
      const gemMat = new THREE.MeshStandardMaterial({
        color: "#fbbf24",
        emissive: "#f59e0b",
        emissiveIntensity: 0.75,
        metalness: 0.7,
        roughness: 0.2,
      });
      for (let i = 0; i < 4; i++) {
        const gem = new THREE.Mesh(gemGeo, gemMat);
        gem.position.set(-2.7 + i * 1.8, 1.65 + (i % 2) * 0.6, 1.2);
        this.worldGroup.add(gem);
        this.floatingGems.push(gem);
      }
    }

    if (tp.variant === "cinematic_hook") {
      this.haloRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.5, 0.07, 14, 48),
        new THREE.MeshStandardMaterial({
          color: sceneData.accentColor || "#38bdf8",
          emissive: sceneData.accentColor || "#38bdf8",
          emissiveIntensity: 0.85,
        })
      );
      this.haloRing.rotation.x = Math.PI / 2;
      this.haloRing.position.set(0, 0.4, 0);
      this.worldGroup.add(this.haloRing);
    }

    this.heroRig = buildRobloxRig({
      torsoColor: tp.heroColor || "#f97316",
      accentColor: "#fbbf24",
      isHero: true,
      withCrown: tp.action === "victory_emote" || tp.variant === "cinematic_hook",
    });
    this.heroRig.root.position.set(0.6, 0.28, 0.25);
    this.worldGroup.add(this.heroRig.root);

    this.rivalRig = buildRobloxRig({
      torsoColor: tp.rivalColor || "#f43f5e",
      accentColor: "#f43f5e",
      isHero: false,
      withCrown: false,
    });
    this.rivalRig.root.position.set(-2.4, 0.28, -0.35);
    this.worldGroup.add(this.rivalRig.root);
  }

  public pokeAtNdc(ndcX: number, ndcY: number) {
    this.ndcVec.set(ndcX, ndcY);
    this.raycaster.setFromCamera(this.ndcVec, this.camera);
    if (this.heroRig) this.heroRig.impulseVelY = 6.2;
    if (this.rivalRig) this.rivalRig.impulseVelY = 4.6;
  }

  public renderFrame(input: RenderFaceless3DInput) {
    const { displayCanvas, width, height, scene: sceneData, tNorm, elapsedSec, orbitOffset, isRtl } = input;
    const tp = sceneData.threeDProps;
    const assetsSig = (sceneData.injectedAssets || [])
      .map((a) => `${a.libraryId}:${a.labelEn}:${a.portraitUrl || ""}`)
      .join(",");
    const newsKey = tp.variant === "five_rockets" ? `|${sceneData.headline}` : "";
    const sig = `${sceneData.id}|${tp.variant}|${tp.arena}|${tp.heroColor}|${tp.rivalColor}|${tp.showObstacles}|${tp.action}|${isRtl}${newsKey}|${assetsSig}`;
    if (this.currentSignature !== sig) {
      this.currentSignature = sig;
      this.buildSceneForConfig(sceneData, isRtl);
    }

    if (this.webglCanvas.width !== width || this.webglCanvas.height !== height) {
      this.webglCanvas.width = width;
      this.webglCanvas.height = height;
      this.renderer.setSize(width, height, false);
      this.camera.aspect = width / Math.max(1, height);
      this.camera.updateProjectionMatrix();
    }

    const dt = this.lastTickSec ? clamp(elapsedSec - this.lastTickSec, 0, 0.05) : 0.016;
    this.lastTickSec = elapsedSec;

    if (tp.variant === "pixar_rocket" && this.rockets.length > 0) {
      const r = this.rockets[0];
      r.group.position.y = r.baseY + Math.sin(tNorm * Math.PI) * 0.65;
      r.group.position.x = r.baseX + tNorm * 0.42;
      r.group.rotation.y = tNorm * 0.5 + orbitOffset.yaw;
      r.flame.scale.set(1, 0.88 + Math.sin(elapsedSec * 28) * 0.22, 1);
      if (this.moonMesh) {
        this.moonMesh.rotation.y = tNorm * 0.25;
      }
      const dist = clamp(6.6 - orbitOffset.zoom, 3.2, 12.0);
      this.camera.position.set(
        Math.sin(orbitOffset.yaw) * dist,
        0.95 + orbitOffset.pitch * 3,
        Math.cos(orbitOffset.yaw) * dist
      );
      this.camera.lookAt(0.3, 0.8, 0);
    } else if (tp.variant === "five_rockets") {
      this.rockets.forEach((r, idx) => {
        r.group.position.y = r.baseY + Math.sin(elapsedSec * 3.2 + r.phaseOffset) * 0.14;
        r.group.rotation.y = Math.sin(elapsedSec * 0.9 + idx) * 0.28 + orbitOffset.yaw;
        r.flame.scale.set(1, 0.85 + Math.sin(elapsedSec * 26 + idx) * 0.2, 1);
      });
      const dist = clamp(8.2 - orbitOffset.zoom, 4.0, 14.0);
      this.camera.position.set(
        Math.sin(orbitOffset.yaw * 0.6) * dist * 0.4,
        1.55 + orbitOffset.pitch * 2.5,
        dist
      );
      this.camera.lookAt(0, 1.0, 0);
    } else if (tp.variant === "studio_set") {
      if (this.boomMicGroup) {
        this.boomMicGroup.rotation.z = 0.48 + Math.sin(elapsedSec * 1.4) * 0.03;
      }
      const dist = clamp(7.2 - orbitOffset.zoom, 3.8, 12.0);
      this.camera.position.set(
        Math.sin(orbitOffset.yaw + Math.sin(tNorm * Math.PI) * 0.12) * 1.6,
        2.1 + orbitOffset.pitch * 2.0,
        dist
      );
      this.camera.lookAt(0, 1.7, 0);
    } else {
      // Standard Roblox Action & Cinematic Hook Choreography
      const runPhase = tNorm * Math.PI * 14;
      const animateRig = (rig: RobloxRig | null, isHero: boolean) => {
        if (!rig) return;
        if (rig.impulseOffsetY > 0 || rig.impulseVelY !== 0) {
          rig.impulseVelY -= 18 * dt;
          rig.impulseOffsetY = Math.max(0, rig.impulseOffsetY + rig.impulseVelY * dt);
          if (rig.impulseOffsetY === 0) rig.impulseVelY = 0;
        }
        if (tp.action === "sprint_chase") {
          const trackX = ((tNorm * 8.5 + (isHero ? 1.8 : -0.8)) % 9.5) - 4.75;
          rig.root.position.x = trackX;
          rig.root.rotation.y = Math.PI / 2;
          rig.bodyPivot.position.y = Math.abs(Math.sin(runPhase)) * 0.16 + rig.impulseOffsetY;
          rig.lLegPivot.rotation.x = Math.sin(runPhase) * 0.9;
          rig.rLegPivot.rotation.x = -Math.sin(runPhase) * 0.9;
          rig.lArmPivot.rotation.x = -Math.sin(runPhase) * 0.85;
          rig.rArmPivot.rotation.x = Math.sin(runPhase) * 0.85;
          rig.bodyPivot.rotation.x = 0.14;
        } else if (tp.action === "hero_jump") {
          const jumpArc = Math.abs(Math.sin(tNorm * Math.PI * 2)) * 2.2;
          rig.root.position.x = isHero ? 0.6 : -2.1;
          rig.root.rotation.y = isHero ? -0.35 : 0.7;
          rig.bodyPivot.position.y = (isHero ? jumpArc : jumpArc * 0.45) + rig.impulseOffsetY;
          rig.lArmPivot.rotation.x = -2.4;
          rig.rArmPivot.rotation.x = -2.4;
        } else if (tp.action === "victory_emote") {
          rig.root.position.x = isHero ? 0.5 : -1.5;
          rig.root.rotation.y = 0.15;
          rig.bodyPivot.position.y = Math.abs(Math.sin(tNorm * Math.PI * 6)) * 0.35 + rig.impulseOffsetY;
          rig.lArmPivot.rotation.z = -2.3 - Math.sin(tNorm * Math.PI * 8) * 0.35;
          rig.rArmPivot.rotation.z = 2.3 + Math.sin(tNorm * Math.PI * 8) * 0.35;
        } else {
          rig.root.position.x = isHero ? 1.35 : -1.35;
          rig.root.rotation.y = isHero ? -Math.PI / 2.3 : Math.PI / 2.3;
          rig.bodyPivot.position.y = Math.sin(elapsedSec * 3.5) * 0.06 + rig.impulseOffsetY;
          rig.rArmPivot.rotation.x = -1.1 + Math.sin(elapsedSec * 5) * 0.25;
        }
      };

      animateRig(this.heroRig, true);
      animateRig(this.rivalRig, false);

      this.dynamicSpinners.forEach((ring, idx) => {
        ring.rotation.y = elapsedSec * (1.1 + idx * 0.35);
        ring.rotation.x = Math.sin(elapsedSec * 1.4 + idx) * 0.35;
      });
      this.floatingGems.forEach((gem, idx) => {
        gem.rotation.y = elapsedSec * 2.2 + idx;
        gem.position.y = 1.65 + (idx % 2) * 0.45 + Math.sin(elapsedSec * 3 + idx) * 0.22;
      });
      if (this.haloRing) this.haloRing.rotation.z = elapsedSec * 1.2;

      const focusX = this.heroRig ? this.heroRig.root.position.x * 0.45 : 0;
      const baseDist = clamp(7.4 - orbitOffset.zoom, 3.2, 13.0);
      let camYaw = orbitOffset.yaw;
      let camPitch = 0.32 + orbitOffset.pitch;
      if (sceneData.cameraMove === "orbit_hook") {
        camYaw += Math.sin(tNorm * Math.PI * 2) * 0.55;
        camPitch += Math.sin(tNorm * Math.PI) * 0.14;
      } else if (sceneData.cameraMove === "pan_sweep") {
        camYaw += (tNorm - 0.5) * 0.9;
      }
      this.camera.position.set(
        focusX + Math.sin(camYaw) * Math.cos(camPitch) * baseDist,
        1.5 + Math.sin(camPitch) * baseDist,
        Math.cos(camYaw) * Math.cos(camPitch) * baseDist
      );
      this.camera.lookAt(focusX, 1.35, 0);
    }

    this.injectedProps.forEach((item) => {
      item.group.position.y = item.baseY + Math.sin(elapsedSec * 2.1 + item.phase) * 0.16;
      item.group.rotation.y = Math.sin(elapsedSec * 1.05 + item.phase) * 0.18;
      item.prop.rotation.y = elapsedSec * 1.4 + item.phase;
    });

    this.renderer.render(this.scene, this.camera);

    const ctx = displayCanvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(this.webglCanvas, 0, 0, width, height);

    // Optional studio viewfinder HUD (automatically on studio_set OR studio_viewfinder look)
    if (tp.variant === "studio_set" || sceneData.graphicType === "studio_viewfinder") {
      drawViewfinderOverlay(ctx, width, height, tNorm * sceneData.durationSec + 2.25);
    }

    // Optional orange corner squircle badge reflecting active Scene Number when Mutqin Pro look is active
    if (sceneData.graphicType === "mutqin_pro") {
      const bSize = Math.round(Math.min(width, height) * 0.15);
      drawOrangeCornerBadge(
        ctx,
        width - bSize - width * 0.03,
        height * 0.04,
        bSize,
        String(sceneData.sceneNumber || 1)
      );
    }

    // Word-tile captions ("صاروخ طالع القمر" / "5 ستايلات في نص")
    drawWordTileCaptions(
      ctx,
      width,
      height,
      sceneData.narration,
      tNorm,
      input.isRtl,
      input.isSpeaking,
      input.voiceTimeSec,
      sceneData.wordTimings,
      sceneData.kineticProps?.emphasisWord,
      true
    );
  }

  public dispose() {
    this.clearWorld();
    if (this.envRenderTarget) {
      this.envRenderTarget.dispose();
      this.envRenderTarget = null;
    }
    this.renderer.dispose();
  }
}
