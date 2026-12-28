import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  Activity,
  Box,
  Camera,
  Download,
  Grid3X3,
  Layers,
  Palette,
  RotateCcw,
  Sparkles,
  Sun,
  Users,
  Wind,
  Zap,
} from "lucide-react";
import {
  CameraSnapshot,
  GaussianSplatSpec,
  Language,
  MeshSpec,
  MeshTerrainSpec,
  NaniteCullMode,
  ViewportExternalCommand,
} from "../types";
import { buildThreeMeshGroup, exportMeshAsGltf, exportMeshAsObj } from "../utils/meshIo";
import { buildGaussianSplatPoints, exportGaussianSplatAsPly } from "../utils/splatIo";
import { buildThreeMeshTerrain } from "../utils/meshTerrain";

const FOLIAGE_COUNT = 260;

interface FoliageSeed {
  x: number;
  z: number;
  scaleY: number;
  scaleXZ: number;
  yaw: number;
  phase: number;
}

interface WindImpulseState {
  originX: number;
  originZ: number;
  radius: number;
  speed: number;
  strength: number;
  age: number;
  maxAge: number;
}

export interface TurnaroundViewCapture {
  label: string;
  angleDeg: number;
  dataUrl: string;
}

export interface ViewportPassesCapture {
  beautyUrl: string;
  depthUrl: string;
  edgeUrl: string;
  camera: CameraSnapshot;
}

interface Viewport3DProps {
  lang: Language;
  activeMeshes: MeshSpec[];
  activeSplats?: GaussianSplatSpec[];
  activeTerrains?: MeshTerrainSpec[];
  onCaptureFrame: (dataUrl: string, camera: CameraSnapshot) => void;
  onCaptureTurnaround?: (
    compositeDataUrl: string,
    views: TurnaroundViewCapture[],
    camera: CameraSnapshot
  ) => void;
  onCaptureMultiPass?: (passes: ViewportPassesCapture) => void;
  onCameraChange?: (camera: CameraSnapshot) => void;
  viewportRefHandle?: React.MutableRefObject<(() => { dataUrl: string; camera: CameraSnapshot } | null) | null>;
  externalCommand?: ViewportExternalCommand | null;
}

export function Viewport3D({
  lang,
  activeMeshes,
  activeSplats = [],
  activeTerrains = [],
  onCaptureFrame,
  onCaptureTurnaround,
  onCaptureMultiPass,
  onCameraChange,
  viewportRefHandle,
  externalCommand,
}: Viewport3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const meshRootRef = useRef<THREE.Group | null>(null);
  const splatRootRef = useRef<THREE.Group | null>(null);
  const terrainRootRef = useRef<THREE.Group | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const ambientLightRef = useRef<THREE.HemisphereLight | null>(null);
  const fillLightRef = useRef<THREE.DirectionalLight | null>(null);
  const rimLightRef = useRef<THREE.PointLight | null>(null);
  const foliageMeshRef = useRef<THREE.InstancedMesh | null>(null);
  const foliageSeedsRef = useRef<FoliageSeed[]>([]);
  const windImpulsesRef = useRef<WindImpulseState[]>([]);

  const [wireframe, setWireframe] = useState(false);
  const [polygroupMode, setPolygroupMode] = useState(false);
  const [lodScale, setLodScale] = useState(1);
  const [splatPointScale, setSplatPointScale] = useState(1.25);
  const [invertToneCurve, setInvertToneCurve] = useState(false);
  const [splatPointCount, setSplatPointCount] = useState(0);
  const [meshMetrics, setMeshMetrics] = useState<{ tris: number; materials: string[] }>({
    tris: 0,
    materials: [],
  });
  const [lightingPreset, setLightingPreset] = useState<"atrium" | "obsidian" | "hangar">("atrium");
  const [contextLost, setContextLost] = useState(false);

  // UE 5.9 Dynamic Wind, Nanite Culling, Lumen World Cache & MegaLights
  const [showUe59Panel, setShowUe59Panel] = useState(false);
  const [windEnabled, setWindEnabled] = useState(true);
  const [windDirectionDeg, setWindDirectionDeg] = useState(35);
  const [windStrength, setWindStrength] = useState(1.2);
  const [windDrag, setWindDrag] = useState(0.55);
  const [naniteCullMode, setNaniteCullMode] = useState<NaniteCullMode>("complex");
  const [lumenWorldCache, setLumenWorldCache] = useState(true);
  const [megaLights, setMegaLights] = useState(true);
  const [perfStats, setPerfStats] = useState({
    fps: 60,
    frameMs: 16.6,
    drawCalls: 0,
    culledInstances: 0,
    totalInstances: FOLIAGE_COUNT,
  });

  const windConfigRef = useRef({
    enabled: true,
    directionDeg: 35,
    strength: 1.2,
    drag: 0.55,
    cullMode: "complex" as NaniteCullMode,
  });

  useEffect(() => {
    windConfigRef.current = {
      enabled: windEnabled,
      directionDeg: windDirectionDeg,
      strength: windStrength,
      drag: windDrag,
      cullMode: naniteCullMode,
    };
  }, [windEnabled, windDirectionDeg, windStrength, windDrag, naniteCullMode]);

  const triggerWindBlast = () => {
    windImpulsesRef.current.push({
      originX: (Math.random() - 0.5) * 1.4,
      originZ: (Math.random() - 0.5) * 1.4,
      radius: 0.6,
      speed: 7.5,
      strength: 2.2,
      age: 0,
      maxAge: 2.2,
    });
    if (windImpulsesRef.current.length > 6) {
      windImpulsesRef.current.shift();
    }
  };

  useEffect(() => {
    if (!externalCommand) return;
    if (externalCommand.type === "wind_blast") {
      setWindEnabled(true);
      triggerWindBlast();
    } else if (externalCommand.type === "set_wind") {
      const p = externalCommand.payload ?? {};
      if (typeof p.enabled === "boolean") setWindEnabled(p.enabled);
      if (typeof p.strength === "number") setWindStrength(Math.max(0, Math.min(3.5, p.strength)));
      if (typeof p.direction === "number") setWindDirectionDeg(((p.direction % 360) + 360) % 360);
      if (typeof p.drag === "number") setWindDrag(Math.max(0.1, Math.min(1.0, p.drag)));
    } else if (externalCommand.type === "set_nanite") {
      const mode = externalCommand.payload?.mode === "simple" ? "simple" : "complex";
      setNaniteCullMode(mode);
    } else if (externalCommand.type === "toggle_lumen") {
      const val = externalCommand.payload?.enabled;
      setLumenWorldCache((prev) => (typeof val === "boolean" ? val : !prev));
    } else if (externalCommand.type === "toggle_megalights") {
      const val = externalCommand.payload?.enabled;
      setMegaLights((prev) => (typeof val === "boolean" ? val : !prev));
    }
  }, [externalCommand]);

  const [cameraState, setCameraState] = useState<CameraSnapshot>({
    position: [5.8, 3.6, 7.4],
    target: [0, 1.2, 0],
    fovDeg: 45,
    azimuthDeg: 38,
    elevationDeg: 22,
    lightingPreset: "atrium",
  });

  const orbitRef = useRef({
    azimuth: 38,
    elevation: 22,
    radius: 9.2,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  const updateCameraTransform = (preset: "atrium" | "obsidian" | "hangar" = lightingPreset) => {
    const cam = cameraRef.current;
    if (!cam) return;
    const { azimuth, elevation, radius } = orbitRef.current;
    const az = THREE.MathUtils.degToRad(azimuth);
    const el = THREE.MathUtils.degToRad(elevation);
    const x = radius * Math.cos(el) * Math.sin(az);
    const y = radius * Math.sin(el) + 1.2;
    const z = radius * Math.cos(el) * Math.cos(az);
    cam.position.set(x, y, z);
    cam.lookAt(0, 1.2, 0);

    const snap: CameraSnapshot = {
      position: [Number(x.toFixed(2)), Number(y.toFixed(2)), Number(z.toFixed(2))],
      target: [0, 1.2, 0],
      fovDeg: cam.fov,
      azimuthDeg: Math.round(azimuth),
      elevationDeg: Math.round(elevation),
      lightingPreset: preset,
    };
    setCameraState(snap);
    onCameraChange?.(snap);
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0b0f17");
    scene.fog = new THREE.FogExp2("#0b0f17", 0.045);
    sceneRef.current = scene;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 120);
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        preserveDrawingBuffer: true,
      });
    } catch {
      setContextLost(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const canvasEl = renderer.domElement;
    const handleLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleRestored = () => {
      setContextLost(false);
    };
    canvasEl.addEventListener("webglcontextlost", handleLost);
    canvasEl.addEventListener("webglcontextrestored", handleRestored);

    // Three-point studio lighting + architectural grid
    const ambient = new THREE.HemisphereLight("#cbd5e1", "#0f172a", 0.9);
    ambientLightRef.current = ambient;
    const keyLight = new THREE.DirectionalLight("#fde68a", 2.1);
    keyLight.position.set(6, 10, 5);
    keyLightRef.current = keyLight;

    const fillLight = new THREE.DirectionalLight("#60a5fa", 1.15);
    fillLight.position.set(-7, 4, -5);
    fillLightRef.current = fillLight;

    const rimLight = new THREE.PointLight("#f59e0b", 2.2, 24);
    rimLight.position.set(0, 5, -6);
    rimLightRef.current = rimLight;

    scene.add(ambient, keyLight, fillLight, rimLight);

    const grid = new THREE.GridHelper(18, 24, 0x334155, 0x1e293b);
    scene.add(grid);

    const floorGeo = new THREE.PlaneGeometry(24, 24);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0f141e,
      roughness: 0.88,
      metalness: 0.12,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.01;
    scene.add(floor);

    // Dynamic Wind instanced foliage field around the central pedestal
    const bladeGeo = new THREE.ConeGeometry(0.055, 0.82, 4);
    bladeGeo.translate(0, 0.41, 0);
    const bladeMat = new THREE.MeshStandardMaterial({
      color: "#2dd4bf",
      roughness: 0.72,
      metalness: 0.08,
    });
    const foliage = new THREE.InstancedMesh(bladeGeo, bladeMat, FOLIAGE_COUNT);
    foliage.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const seeds: FoliageSeed[] = [];
    const instanceColor = new THREE.Color();
    for (let i = 0; i < FOLIAGE_COUNT; i++) {
      const golden = i * 2.3999632;
      const t = i / FOLIAGE_COUNT;
      const r = 2.65 + t * 5.05 + ((i * 17) % 10) * 0.04;
      const x = Math.cos(golden) * r;
      const z = Math.sin(golden) * r;
      const scaleY = 0.65 + ((i * 29) % 100) / 110;
      const scaleXZ = 0.8 + ((i * 13) % 100) / 240;
      seeds.push({ x, z, scaleY, scaleXZ, yaw: golden, phase: i * 0.41 });
      const hue = 0.42 + ((i * 7) % 25) * 0.004;
      instanceColor.setHSL(hue, 0.52, 0.34 + (scaleY * 0.12));
      foliage.setColorAt(i, instanceColor);
    }
    if (foliage.instanceColor) foliage.instanceColor.needsUpdate = true;
    foliageSeedsRef.current = seeds;
    foliageMeshRef.current = foliage;
    scene.add(foliage);

    const meshRoot = new THREE.Group();
    scene.add(meshRoot);
    meshRootRef.current = meshRoot;

    const splatRoot = new THREE.Group();
    scene.add(splatRoot);
    splatRootRef.current = splatRoot;

    const terrainRoot = new THREE.Group();
    scene.add(terrainRoot);
    terrainRootRef.current = terrainRoot;

    updateCameraTransform("atrium");

    let rafId = 0;
    const dummy = new THREE.Object3D();
    const camForward = new THREE.Vector3();
    const toBlade = new THREE.Vector3();
    let lastTime = performance.now();
    let elapsed = 0;
    let frameAccum = 0;
    let msAccum = 0;
    let lastPerfUpdate = lastTime;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      if (meshRootRef.current) {
        meshRootRef.current.rotation.y += 0.0022;
      }
      if (splatRootRef.current) {
        splatRootRef.current.rotation.y += 0.0018;
      }

      // Advance blast shockwaves
      const impulses = windImpulsesRef.current;
      for (let i = impulses.length - 1; i >= 0; i--) {
        impulses[i].age += dt;
        impulses[i].radius += impulses[i].speed * dt;
        if (impulses[i].age >= impulses[i].maxAge) {
          impulses.splice(i, 1);
        }
      }

      // Update Dynamic Wind & Nanite Culling on instanced foliage
      const inst = foliageMeshRef.current;
      const wCfg = windConfigRef.current;
      let culled = 0;
      if (inst) {
        const dirRad = THREE.MathUtils.degToRad(wCfg.directionDeg);
        const dirX = Math.cos(dirRad);
        const dirZ = Math.sin(dirRad);
        camera.getWorldDirection(camForward);

        for (let i = 0; i < seeds.length; i++) {
          const s = seeds[i];
          const dxCam = s.x - camera.position.x;
          const dzCam = s.z - camera.position.z;
          const distSq = dxCam * dxCam + dzCam * dzCam;

          let isCulled = false;
          if (wCfg.cullMode === "complex") {
            toBlade.set(dxCam, -camera.position.y, dzCam).normalize();
            const dot = camForward.dot(toBlade);
            if (distSq > 135 || dot < 0.22) {
              isCulled = true;
            }
          } else if (distSq > 260) {
            isCulled = true;
          }

          if (isCulled) {
            culled += 1;
            dummy.position.set(s.x, -10, s.z);
            dummy.scale.set(0.0001, 0.0001, 0.0001);
            dummy.rotation.set(0, 0, 0);
            dummy.updateMatrix();
            inst.setMatrixAt(i, dummy.matrix);
            continue;
          }

          let bendX = 0;
          let bendZ = 0;
          if (wCfg.enabled) {
            const gust =
              Math.sin(elapsed * 1.9 + s.phase + (s.x * dirX + s.z * dirZ) * 0.45) * 0.5 + 0.5;
            const steady = wCfg.strength * (0.2 + gust * 0.28) * (1.15 - wCfg.drag * 0.55);
            bendX += dirX * steady;
            bendZ += dirZ * steady;
          }

          for (let j = 0; j < impulses.length; j++) {
            const imp = impulses[j];
            const ox = s.x - imp.originX;
            const oz = s.z - imp.originZ;
            const d = Math.hypot(ox, oz) || 0.001;
            const band = Math.abs(d - imp.radius);
            if (band < 1.35) {
              const decay = 1 - imp.age / imp.maxAge;
              const wave = (1 - band / 1.35) * imp.strength * decay;
              bendX += (ox / d) * wave;
              bendZ += (oz / d) * wave;
            }
          }

          dummy.position.set(s.x, -0.01, s.z);
          dummy.rotation.set(
            THREE.MathUtils.clamp(bendZ * 0.75, -1.05, 1.05),
            s.yaw,
            THREE.MathUtils.clamp(-bendX * 0.75, -1.05, 1.05)
          );
          dummy.scale.set(s.scaleXZ, s.scaleY, s.scaleXZ);
          dummy.updateMatrix();
          inst.setMatrixAt(i, dummy.matrix);
        }
        inst.instanceMatrix.needsUpdate = true;
      }

      renderer.render(scene, camera);

      const frameEnd = performance.now();
      frameAccum += 1;
      msAccum += frameEnd - now;
      if (frameEnd - lastPerfUpdate >= 500) {
        const span = frameEnd - lastPerfUpdate;
        const fps = Math.max(1, Math.round((frameAccum * 1000) / span));
        const frameMs = Number((msAccum / Math.max(1, frameAccum)).toFixed(2));
        setPerfStats({
          fps,
          frameMs,
          drawCalls: renderer.info.render.calls,
          culledInstances: culled,
          totalInstances: FOLIAGE_COUNT,
        });
        frameAccum = 0;
        msAccum = 0;
        lastPerfUpdate = frameEnd;
      }
    };
    animate();

    const resizeObs = new ResizeObserver(() => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        cameraRef.current.aspect = w / h;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(w, h);
      }
    });
    resizeObs.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      canvasEl.removeEventListener("webglcontextlost", handleLost);
      canvasEl.removeEventListener("webglcontextrestored", handleRestored);
      renderer.dispose();
    };
  }, []);

  // Sync lighting preset
  useEffect(() => {
    const scene = sceneRef.current;
    const keyLight = keyLightRef.current;
    if (!scene || !keyLight) return;

    if (lightingPreset === "atrium") {
      scene.background = new THREE.Color("#0b0f17");
      scene.fog = new THREE.FogExp2("#0b0f17", 0.042);
      keyLight.color = new THREE.Color("#fde68a");
      keyLight.intensity = 2.1;
    } else if (lightingPreset === "obsidian") {
      scene.background = new THREE.Color("#090b10");
      scene.fog = new THREE.FogExp2("#090b10", 0.055);
      keyLight.color = new THREE.Color("#f59e0b");
      keyLight.intensity = 2.4;
    } else {
      scene.background = new THREE.Color("#111827");
      scene.fog = new THREE.FogExp2("#111827", 0.032);
      keyLight.color = new THREE.Color("#e2e8f0");
      keyLight.intensity = 1.85;
    }
    updateCameraTransform(lightingPreset);
  }, [lightingPreset]);

  // Sync Lumen World Cache & MegaLights toggles
  useEffect(() => {
    const ambient = ambientLightRef.current;
    const fill = fillLightRef.current;
    const rim = rimLightRef.current;
    const renderer = rendererRef.current;
    if (ambient) ambient.intensity = lumenWorldCache ? 0.95 : 0.42;
    if (fill) fill.intensity = lumenWorldCache ? 1.15 : 0.48;
    if (rim) rim.intensity = megaLights ? 2.4 : 0.65;
    if (renderer) renderer.toneMappingExposure = lumenWorldCache ? 1.15 : 0.95;
  }, [lumenWorldCache, megaLights]);

  // Sync injected meshes with PolyGroup & LOD settings
  useEffect(() => {
    const root = meshRootRef.current;
    if (!root) return;

    while (root.children.length > 0) {
      root.remove(root.children[0]);
    }

    const meshesToRender = activeMeshes.length > 0 ? activeMeshes : [];
    const count = meshesToRender.length;
    let totalTris = 0;
    const matIds = new Set<string>();

    meshesToRender.forEach((spec, idx) => {
      const built = buildThreeMeshGroup(spec, {
        wireframe,
        polygroupMode,
        lodScale,
      });
      totalTris += built.triangleCount;
      built.materialIds.forEach((id) => matIds.add(id));
      if (count > 1) {
        const spacing = 3.2;
        built.group.position.x = (idx - (count - 1) / 2) * spacing;
      }
      root.add(built.group);
    });

    setMeshMetrics({ tris: totalTris, materials: Array.from(matIds) });
  }, [activeMeshes, wireframe, polygroupMode, lodScale]);

  // Sync Gaussian Splat (.PLY) point clouds with Point Scale & UE Tone Curve controls
  useEffect(() => {
    const sRoot = splatRootRef.current;
    if (!sRoot) return;

    while (sRoot.children.length > 0) {
      const child = sRoot.children[0];
      sRoot.remove(child);
      if (child instanceof THREE.Points) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) {
          child.material.forEach((m) => m.dispose());
        } else {
          child.material.dispose();
        }
      }
    }

    let totalPoints = 0;
    activeSplats.forEach((spec, idx) => {
      const pts = buildGaussianSplatPoints(spec, splatPointScale, invertToneCurve);
      if (activeSplats.length > 1) {
        pts.position.x = (idx - (activeSplats.length - 1) / 2) * 3.4;
      }
      const attr = pts.geometry.getAttribute("position");
      totalPoints += attr ? attr.count : spec.pointCount;
      sRoot.add(pts);
    });
    setSplatPointCount(totalPoints);
  }, [activeSplats, splatPointScale, invertToneCurve]);

  // Sync UE 5.8 Mesh Terrain volumetric partitions
  useEffect(() => {
    const tRoot = terrainRootRef.current;
    if (!tRoot) return;

    while (tRoot.children.length > 0) {
      const child = tRoot.children[0];
      tRoot.remove(child);
      child.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
    }

    activeTerrains.forEach((spec, idx) => {
      const built = buildThreeMeshTerrain(spec, {
        viewMode: wireframe ? "wireframe" : polygroupMode ? "weights" : "material",
        showSections: !spec.mpd.compiled,
      });
      if (activeTerrains.length > 1) {
        built.group.position.x = (idx - (activeTerrains.length - 1) / 2) * 5.8;
      }
      tRoot.add(built.group);
    });
  }, [activeTerrains, wireframe, polygroupMode]);

  const captureCurrentView = () => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const cam = cameraRef.current;
    if (!renderer || !scene || !cam) return null;
    renderer.render(scene, cam);
    const dataUrl = renderer.domElement.toDataURL("image/png");
    return { dataUrl, camera: cameraState };
  };

  const captureMultiPass = () => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const cam = cameraRef.current;
    if (!renderer || !scene || !cam || !onCaptureMultiPass) return;

    // 1. Beauty Pass
    renderer.render(scene, cam);
    const beautyUrl = renderer.domElement.toDataURL("image/png");

    // 2. SceneDepth Pass via override material
    const prevOverride = scene.overrideMaterial;
    const depthMat = new THREE.MeshDepthMaterial();
    scene.overrideMaterial = depthMat;
    renderer.render(scene, cam);
    const depthUrl = renderer.domElement.toDataURL("image/png");
    scene.overrideMaterial = prevOverride;
    depthMat.dispose();
    renderer.render(scene, cam);

    // 3. Sobel Edge Contour Pass computed from Beauty buffer
    const w = renderer.domElement.width;
    const h = renderer.domElement.height;
    const srcCanvas = document.createElement("canvas");
    srcCanvas.width = w;
    srcCanvas.height = h;
    const sCtx = srcCanvas.getContext("2d");
    let edgeUrl = beautyUrl;
    if (sCtx) {
      sCtx.drawImage(renderer.domElement, 0, 0);
      const img = sCtx.getImageData(0, 0, w, h);
      const out = sCtx.createImageData(w, h);
      const d = img.data;
      const o = out.data;
      const lum = (x: number, y: number) => {
        const idx = (y * w + x) * 4;
        return 0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2];
      };
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const gx =
            -lum(x - 1, y - 1) +
            lum(x + 1, y - 1) -
            2 * lum(x - 1, y) +
            2 * lum(x + 1, y) -
            lum(x - 1, y + 1) +
            lum(x + 1, y + 1);
          const gy =
            -lum(x - 1, y - 1) -
            2 * lum(x, y - 1) -
            lum(x + 1, y - 1) +
            lum(x - 1, y + 1) +
            2 * lum(x, y + 1) +
            lum(x + 1, y + 1);
          const mag = Math.min(255, Math.sqrt(gx * gx + gy * gy) * 1.4);
          const idx = (y * w + x) * 4;
          o[idx] = mag > 38 ? 245 : 8;
          o[idx + 1] = mag > 38 ? 190 : 12;
          o[idx + 2] = mag > 38 ? 70 : 18;
          o[idx + 3] = 255;
        }
      }
      sCtx.putImageData(out, 0, 0);
      edgeUrl = srcCanvas.toDataURL("image/png");
    }

    onCaptureMultiPass({
      beautyUrl,
      depthUrl,
      edgeUrl,
      camera: cameraState,
    });
  };

  const captureTurnaroundViews = () => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const cam = cameraRef.current;
    const root = meshRootRef.current;
    if (!renderer || !scene || !cam || !onCaptureTurnaround) return;

    const prevAz = orbitRef.current.azimuth;
    const prevEl = orbitRef.current.elevation;
    const prevRadius = orbitRef.current.radius;
    const prevRootRotY = root ? root.rotation.y : 0;

    if (root) root.rotation.y = 0;

    const angles: Array<{ label: string; angleDeg: number }> = [
      { label: "FRONT", angleDeg: 0 },
      { label: "3/4 VIEW", angleDeg: 45 },
      { label: "SIDE", angleDeg: 90 },
      { label: "BACK", angleDeg: 180 },
    ];

    const views: TurnaroundViewCapture[] = [];
    const composite = document.createElement("canvas");
    composite.width = 1280;
    composite.height = 360;
    const ctx = composite.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#0b0f17";
      ctx.fillRect(0, 0, composite.width, composite.height);
    }

    angles.forEach((slot, idx) => {
      const azRad = THREE.MathUtils.degToRad(slot.angleDeg);
      const elRad = THREE.MathUtils.degToRad(10);
      const r = 8.4;
      const x = r * Math.cos(elRad) * Math.sin(azRad);
      const y = r * Math.sin(elRad) + 1.45;
      const z = r * Math.cos(elRad) * Math.cos(azRad);
      cam.position.set(x, y, z);
      cam.lookAt(0, 1.35, 0);
      renderer.render(scene, cam);

      const frameUrl = renderer.domElement.toDataURL("image/png");
      views.push({ label: slot.label, angleDeg: slot.angleDeg, dataUrl: frameUrl });

      if (ctx) {
        const panelW = composite.width / 4;
        const px = idx * panelW;
        ctx.drawImage(renderer.domElement, px, 0, panelW, composite.height);
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 0.5, 0.5, panelW - 1, composite.height - 1);
        ctx.fillStyle = "rgba(11, 15, 23, 0.78)";
        ctx.fillRect(px + 8, 8, 128, 22);
        ctx.fillStyle = "#fbbf24";
        ctx.font = "600 12px monospace";
        ctx.fillText(`${slot.label} · ${slot.angleDeg}°`, px + 14, 23);
      }
    });

    if (root) root.rotation.y = prevRootRotY;
    orbitRef.current.azimuth = prevAz;
    orbitRef.current.elevation = prevEl;
    orbitRef.current.radius = prevRadius;
    updateCameraTransform();

    onCaptureTurnaround(composite.toDataURL("image/png"), views, cameraState);
  };

  useEffect(() => {
    if (viewportRefHandle) {
      viewportRefHandle.current = captureCurrentView;
    }
  });

  const handlePointerDown = (e: React.PointerEvent) => {
    orbitRef.current.dragging = true;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!orbitRef.current.dragging) return;
    const dx = e.clientX - orbitRef.current.lastX;
    const dy = e.clientY - orbitRef.current.lastY;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
    orbitRef.current.azimuth = (orbitRef.current.azimuth - dx * 0.45) % 360;
    orbitRef.current.elevation = Math.min(80, Math.max(-15, orbitRef.current.elevation + dy * 0.35));
    updateCameraTransform();
  };

  const handlePointerUp = () => {
    orbitRef.current.dragging = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    orbitRef.current.radius = Math.min(18, Math.max(4.2, orbitRef.current.radius + e.deltaY * 0.008));
    updateCameraTransform();
  };

  const resetCamera = () => {
    orbitRef.current.azimuth = 38;
    orbitRef.current.elevation = 22;
    orbitRef.current.radius = 9.2;
    updateCameraTransform();
  };

  return (
    <div className="relative flex flex-col w-full h-full bg-[#090C12] border border-slate-800/90 rounded-lg overflow-hidden">
      {/* Top Viewport Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-slate-800/80 bg-[#10151F] z-10">
        <div className="flex items-center gap-2 min-w-0">
          <Box className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-xs font-semibold text-slate-100 whitespace-nowrap truncate">
            {lang === "ar" ? "منظور المحرك 3D (wgpu)" : "3D Viewport (wgpu)"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setWireframe((w) => !w)}
            title={lang === "ar" ? "عرض شبكي" : "Wireframe Mode"}
            className={`flex items-center gap-1 px-2 py-1 text-[11px] rounded-md border transition-colors whitespace-nowrap shrink-0 ${
              wireframe
                ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
                : "bg-slate-900 border-slate-800 text-slate-300 hover:text-white"
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{lang === "ar" ? "شبكي" : "Wire"}</span>
          </button>

          <button
            type="button"
            onClick={() => setPolygroupMode((p) => !p)}
            title={lang === "ar" ? "معاينة مجموعات المواد PolyGroups" : "Inspect PolyGroups / Material IDs"}
            className={`flex items-center gap-1 px-2 py-1 text-[11px] rounded-md border transition-colors whitespace-nowrap shrink-0 ${
              polygroupMode
                ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
                : "bg-slate-900 border-slate-800 text-slate-300 hover:text-white"
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>{lang === "ar" ? "مجموعات" : "PolyGroups"}</span>
          </button>

          <label
            dir="ltr"
            title={lang === "ar" ? "مستوى تفاصيل المجسم (LOD)" : "Mesh LOD / Decimation"}
            className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-md bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-300"
          >
            <span>LOD</span>
            <input
              type="range"
              min={0.4}
              max={1.4}
              step={0.1}
              value={lodScale}
              onChange={(e) => setLodScale(Number(e.target.value))}
              className="w-12 accent-amber-500"
            />
          </label>

          <button
            type="button"
            onClick={() =>
              setLightingPreset((p) =>
                p === "atrium" ? "obsidian" : p === "obsidian" ? "hangar" : "atrium"
              )
            }
            className="flex items-center gap-1 px-2 py-1 text-[11px] rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Sun className="w-3.5 h-3.5" />
            <span className="capitalize hidden md:inline">{lightingPreset}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowUe59Panel((v) => !v)}
            title={
              lang === "ar"
                ? "فيزياء الرياح، تقليم Nanite، إضاءة Lumen، ومقياس الأداء"
                : "UE 5.9 Dynamic Wind, Nanite Culling, Lumen Cache & Profiler"
            }
            className={`flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
              showUe59Panel
                ? "bg-cyan-500/15 border-cyan-500/45 text-cyan-200"
                : "bg-slate-900 border-slate-800 text-slate-300 hover:border-cyan-500/50 hover:text-white"
            }`}
          >
            <Wind className="w-3.5 h-3.5 text-cyan-400" />
            <span>UE 5.9</span>
          </button>

          {activeSplats.length > 0 && (
            <>
              <label
                dir="ltr"
                title={lang === "ar" ? "حجم نقاط السحابة النقطية (Point Scale)" : "Gaussian Splat Point Scale"}
                className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-md bg-slate-900 border border-cyan-500/35 text-[10px] font-mono text-cyan-200"
              >
                <span>Splat</span>
                <input
                  type="range"
                  min={0.4}
                  max={3.0}
                  step={0.1}
                  value={splatPointScale}
                  onChange={(e) => setSplatPointScale(Number(e.target.value))}
                  className="w-12 accent-cyan-400"
                />
              </label>

              <button
                type="button"
                onClick={() => setInvertToneCurve((v) => !v)}
                title={lang === "ar" ? "عكس منحنى إضاءة UE" : "Invert UE Tone Curve"}
                className={`flex items-center gap-1 px-2 py-1 text-[11px] rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                  invertToneCurve
                    ? "bg-cyan-500/15 border-cyan-500/40 text-cyan-300"
                    : "bg-slate-900 border-slate-800 text-slate-300 hover:text-white"
                }`}
              >
                <Sparkles className="w-3 h-3" />
                <span className="hidden md:inline">
                  {lang === "ar" ? "عكس الإضاءة" : "Invert Tone"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => exportGaussianSplatAsPly(activeSplats[activeSplats.length - 1])}
                title={lang === "ar" ? "تصدير السحابة النقطية .PLY" : "Export Active Splat .PLY"}
                className="flex items-center gap-1 px-2 py-1 text-[11px] font-mono rounded-md bg-slate-900 border border-cyan-500/40 text-cyan-200 hover:border-cyan-400 transition-colors"
              >
                <Download className="w-3 h-3 text-cyan-400" />
                <span>PLY</span>
              </button>
            </>
          )}

          {activeMeshes.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => exportMeshAsObj(activeMeshes[activeMeshes.length - 1], lodScale)}
                title={lang === "ar" ? "تصدير المجسم .OBJ" : "Export Active Mesh .OBJ"}
                className="flex items-center gap-1 px-2 py-1 text-[11px] font-mono rounded-md bg-slate-900 border border-slate-800 text-slate-200 hover:border-amber-500 transition-colors"
              >
                <Download className="w-3 h-3 text-amber-400" />
                <span>OBJ</span>
              </button>
              <button
                type="button"
                onClick={() => exportMeshAsGltf(activeMeshes[activeMeshes.length - 1], lodScale)}
                title={lang === "ar" ? "تصدير المجسم .GLTF" : "Export Active Mesh .GLTF"}
                className="flex items-center gap-1 px-2 py-1 text-[11px] font-mono rounded-md bg-slate-900 border border-slate-800 text-slate-200 hover:border-amber-500 transition-colors"
              >
                <Download className="w-3 h-3 text-amber-400" />
                <span>GLTF</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={resetCamera}
            title={lang === "ar" ? "إعادة ضبط الكاميرا" : "Reset Camera"}
            className="p-1.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive WebGL Canvas */}
      <div
        className="relative flex-1 min-h-[260px] cursor-grab active:cursor-grabbing select-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onWheel={handleWheel}
      >
        <div ref={containerRef} className="w-full h-full" />

        {contextLost && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/95 p-6 text-center">
            <Layers className="w-8 h-8 text-amber-400 mb-2" />
            <p className="text-sm font-medium text-slate-200">
              {lang === "ar"
                ? "تم تعليق سياق WebGL مؤقتاً — يمكنك المتابعة في اللوحة التوليدية."
                : "WebGL context suspended — canvas workflow remains active."}
            </p>
          </div>
        )}

        {/* PolyGroup Material ID Legend (when active) */}
        {polygroupMode && meshMetrics.materials.length > 0 && (
          <div
            dir="ltr"
            className="absolute top-3 left-3 px-2.5 py-1 rounded bg-black/65 backdrop-blur-sm border border-amber-500/30 text-[10px] font-mono text-amber-200 pointer-events-none"
          >
            Material IDs: {meshMetrics.materials.join(" · ")}
          </div>
        )}

        {/* UE 5.9 Dynamic Wind, Nanite Culling & Lumen Controls Popover */}
        {showUe59Panel && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            onWheel={(e) => e.stopPropagation()}
            className="absolute top-3 right-3 w-64 p-3 rounded-lg bg-[#0D111A]/95 backdrop-blur-md border border-slate-700/90 shadow-2xl space-y-2.5 z-20 cursor-default"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-100">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                <span>{lang === "ar" ? "فيزياء وأداء UE 5.9" : "UE 5.9 Physics & Perf"}</span>
              </div>
              <span dir="ltr" className="text-[10px] font-mono text-emerald-400">
                {perfStats.fps} FPS · {perfStats.frameMs}ms
              </span>
            </div>

            {/* Dynamic Wind Controls */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-[11px] text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={windEnabled}
                    onChange={(e) => setWindEnabled(e.target.checked)}
                    className="accent-cyan-400"
                  />
                  <span>{lang === "ar" ? "الرياح الديناميكية" : "Dynamic Wind"}</span>
                </label>
                <button
                  type="button"
                  onClick={triggerWindBlast}
                  className="flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors"
                >
                  <Zap className="w-3 h-3" />
                  <span>{lang === "ar" ? "صدمة" : "Blast"}</span>
                </button>
              </div>

              <label className="flex items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
                <span>{lang === "ar" ? "القوة" : "Strength"} {windStrength.toFixed(1)}</span>
                <input
                  type="range"
                  min={0}
                  max={3.5}
                  step={0.1}
                  value={windStrength}
                  onChange={(e) => setWindStrength(Number(e.target.value))}
                  className="w-24 accent-cyan-400"
                />
              </label>

              <label className="flex items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
                <span>{lang === "ar" ? "الاتجاه" : "Dir"} {Math.round(windDirectionDeg)}°</span>
                <input
                  type="range"
                  min={0}
                  max={359}
                  step={5}
                  value={windDirectionDeg}
                  onChange={(e) => setWindDirectionDeg(Number(e.target.value))}
                  className="w-24 accent-cyan-400"
                />
              </label>

              <label className="flex items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
                <span>{lang === "ar" ? "المقاومة" : "Drag"} {windDrag.toFixed(2)}</span>
                <input
                  type="range"
                  min={0.1}
                  max={1.0}
                  step={0.05}
                  value={windDrag}
                  onChange={(e) => setWindDrag(Number(e.target.value))}
                  className="w-24 accent-cyan-400"
                />
              </label>
            </div>

            {/* Nanite Culling */}
            <div className="space-y-1.5 border-t border-slate-800 pt-2">
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span>Nanite Culling</span>
                <span className="text-cyan-300">
                  {perfStats.totalInstances - perfStats.culledInstances}/{perfStats.totalInstances} vis
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1">
                {(["simple", "complex"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setNaniteCullMode(mode)}
                    className={`py-1 text-[10px] font-mono rounded border capitalize transition-colors ${
                      naniteCullMode === mode
                        ? "bg-amber-500/20 border-amber-500/50 text-amber-200"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Lumen World Cache & MegaLights */}
            <div className="grid grid-cols-2 gap-1.5 border-t border-slate-800 pt-2 text-[10px]">
              <button
                type="button"
                onClick={() => setLumenWorldCache((v) => !v)}
                className={`px-2 py-1 rounded border font-mono transition-colors ${
                  lumenWorldCache
                    ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                    : "bg-slate-900 border-slate-800 text-slate-400"
                }`}
              >
                Lumen: {lumenWorldCache ? "ON" : "OFF"}
              </button>
              <button
                type="button"
                onClick={() => setMegaLights((v) => !v)}
                className={`px-2 py-1 rounded border font-mono transition-colors ${
                  megaLights
                    ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
                    : "bg-slate-900 border-slate-800 text-slate-400"
                }`}
              >
                Mega: {megaLights ? "ON" : "OFF"}
              </button>
            </div>

            <div
              dir="ltr"
              className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-0.5"
            >
              <span>Draws: {perfStats.drawCalls}</span>
              <span>Culled: {perfStats.culledInstances}</span>
            </div>
          </div>
        )}

        {/* Floating HUD Telemetry (Non-obstructive bottom overlay) */}
        <div
          dir="ltr"
          className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 px-3 py-2 rounded-md bg-black/55 backdrop-blur-sm border border-white/10 pointer-events-none"
        >
          <div className="flex items-center gap-2.5 text-[11px] font-mono tabular-nums text-slate-300">
            <span>FOV {cameraState.fovDeg}°</span>
            <span className="text-slate-600">·</span>
            <span>Az {cameraState.azimuthDeg}°</span>
            <span className="text-slate-600 hidden sm:inline">·</span>
            <span className="hidden sm:inline">
              {meshMetrics.tris.toLocaleString()} tris
            </span>
            {splatPointCount > 0 && (
              <>
                <span className="text-slate-600 hidden sm:inline">·</span>
                <span className="hidden sm:inline text-cyan-300">
                  {splatPointCount.toLocaleString()} pts
                </span>
              </>
            )}
            <span className="text-slate-600 hidden md:inline">·</span>
            <span className="hidden md:inline">
              {meshMetrics.materials.length} IDs
            </span>
            <span className="text-slate-600 hidden lg:inline">·</span>
            <span className="hidden lg:inline text-emerald-400">
              {perfStats.fps} FPS
            </span>
            <span className="text-slate-600 hidden xl:inline">·</span>
            <span className="hidden xl:inline text-cyan-300">
              {perfStats.culledInstances} culled
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
            {onCaptureMultiPass && (
              <button
                type="button"
                onClick={captureMultiPass}
                title={
                  lang === "ar"
                    ? "التقاط طبقات العمق والحواف لإعادة تصميم المشهد (Depth + Edge Passes)"
                    : "Capture Beauty + Depth + Edge Passes for Viewport Restyling"
                }
                className="flex items-center gap-1 px-2 py-1 text-xs font-medium rounded bg-slate-900/90 border border-slate-700 text-slate-200 hover:border-amber-500 transition-colors whitespace-nowrap"
              >
                <Layers className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">
                  {lang === "ar" ? "طبقات Restyle" : "Passes"}
                </span>
              </button>
            )}
            {onCaptureTurnaround && (
              <button
                type="button"
                onClick={captureTurnaroundViews}
                title={
                  lang === "ar"
                    ? "التقاط 4 زوايا متعاقبة لورقة الشخصية (Movie Render Turnaround)"
                    : "Capture 4-Angle Turnaround Sheet (Front / 3-4 / Side / Back)"
                }
                className="flex items-center gap-1 px-2 py-1 text-xs font-medium rounded bg-slate-900/90 border border-slate-700 text-slate-200 hover:border-amber-500 transition-colors whitespace-nowrap"
              >
                <Users className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">
                  {lang === "ar" ? "دوران 4×" : "Turnaround 4x"}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                const res = captureCurrentView();
                if (res) onCaptureFrame(res.dataUrl, res.camera);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{lang === "ar" ? "التقاط للّوحة" : "Capture"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
