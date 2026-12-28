import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  Building2,
  Camera,
  Car,
  Download,
  FileJson,
  Layers,
  Moon,
  RotateCcw,
  Shuffle,
  Sliders,
  Sparkles,
  Sun,
  Sunrise,
  X,
} from "lucide-react";
import { CameraSnapshot, Language } from "../types";
import {
  BuildingStyle,
  CITY_PRESET_DEFAULTS,
  CityLayoutAsset,
  CityPreset,
  LotZone,
  ProceduralCityParams,
  createDefaultCityParams,
  exportCityObj,
  generateProceduralCity,
} from "../utils/proceduralCity";

type ViewMode = "lit" | "zones" | "density" | "wireframe";
type TimeOfDay = "day" | "sunset" | "night";

interface ProceduralCityModalProps {
  lang: Language;
  onClose: () => void;
  onCaptureFrame: (dataUrl: string, camera: CameraSnapshot, title: string) => void;
}

const ZONE_HEX: Record<LotZone, number> = {
  highrise: 0x06b6d4,
  commercial: 0xf59e0b,
  residential: 0x10b981,
  plaza: 0x14b8a6,
  industrial: 0x64748b,
};

function makeFacadeTextures(
  style: BuildingStyle,
  emissiveSeed: number
): { map: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture } {
  const w = 256;
  const h = 256;
  const colCanvas = document.createElement("canvas");
  colCanvas.width = w;
  colCanvas.height = h;
  const cCtx = colCanvas.getContext("2d")!;

  const emCanvas = document.createElement("canvas");
  emCanvas.width = w;
  emCanvas.height = h;
  const eCtx = emCanvas.getContext("2d")!;

  const palettes: Record<BuildingStyle, { wall: string; mullion: string; glass: string; glowA: string; glowB: string }> = {
    glass_tower: { wall: "#1e293b", mullion: "#334155", glass: "#386787", glowA: "#fef08a", glowB: "#bae6fd" },
    stepped_art_deco: { wall: "#524a42", mullion: "#3f3832", glass: "#2f4354", glowA: "#fde68a", glowB: "#fed7aa" },
    euro_courtyard: { wall: "#a88b6d", mullion: "#7d644c", glass: "#2c3d4a", glowA: "#fde68a", glowB: "#fbbf24" },
    brutalist_stack: { wall: "#4b5563", mullion: "#374151", glass: "#1f2937", glowA: "#fef3c7", glowB: "#93c5fd" },
    cyber_megablock: { wall: "#15192a", mullion: "#222b45", glass: "#1e293b", glowA: "#22d3ee", glowB: "#f472b6" },
  };
  const pal = palettes[style];

  cCtx.fillStyle = pal.wall;
  cCtx.fillRect(0, 0, w, h);
  eCtx.fillStyle = "#000000";
  eCtx.fillRect(0, 0, w, h);

  const cols = style === "glass_tower" ? 8 : style === "euro_courtyard" ? 6 : 7;
  const rows = style === "glass_tower" ? 12 : style === "euro_courtyard" ? 6 : 9;
  const cw = w / cols;
  const rh = h / rows;

  let s = (emissiveSeed * 9301 + 49297) % 233280;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };

  for (let r = 0; r < rows; r++) {
    // subtle floor slab band
    cCtx.fillStyle = pal.mullion;
    cCtx.fillRect(0, r * rh, w, style === "glass_tower" ? 3 : 5);
    for (let c = 0; c < cols; c++) {
      const padX = style === "glass_tower" ? 2.5 : 5;
      const padY = style === "glass_tower" ? 3 : 6;
      const wx = c * cw + padX;
      const wy = r * rh + padY;
      const ww = cw - padX * 2;
      const wh = rh - padY * 1.6;

      cCtx.fillStyle = pal.glass;
      cCtx.fillRect(wx, wy, ww, wh);

      const litProb = style === "cyber_megablock" ? 0.52 : style === "glass_tower" ? 0.42 : 0.34;
      if (rnd() < litProb) {
        const glow = rnd() < 0.65 ? pal.glowA : pal.glowB;
        eCtx.fillStyle = glow;
        eCtx.fillRect(wx, wy, ww, wh);
      }
    }
  }

  // Optional neon trim band on cyber megablocks
  if (style === "cyber_megablock") {
    eCtx.fillStyle = emissiveSeed % 2 === 0 ? "#22d3ee" : "#e879f9";
    eCtx.fillRect(0, h * 0.46, w, 5);
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.colorSpace = THREE.SRGBColorSpace;

  return { map, emissiveMap };
}

function densityRampColor(t: number): THREE.Color {
  const c = new THREE.Color();
  if (t < 0.5) {
    c.lerpColors(new THREE.Color(0x1d4ed8), new THREE.Color(0x10b981), t * 2);
  } else {
    c.lerpColors(new THREE.Color(0x10b981), new THREE.Color(0xf59e0b), (t - 0.5) * 2);
  }
  return c;
}

function downloadText(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

interface TrafficCar {
  mesh: THREE.Group;
  axis: "x" | "z";
  laneCoord: number;
  dir: 1 | -1;
  pos: number;
  limit: number;
  speed: number;
}

function disposeObjectTree(group: THREE.Group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    child.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material?.dispose();
        }
      }
    });
  }
}

export function ProceduralCityModal({
  lang,
  onClose,
  onCaptureFrame,
}: ProceduralCityModalProps) {
  const isAr = lang === "ar";

  const [params, setParams] = useState<ProceduralCityParams>(() =>
    createDefaultCityParams("downtown_highrise")
  );
  const [viewMode, setViewMode] = useState<ViewMode>("lit");
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>("sunset");
  const [showTraffic, setShowTraffic] = useState<boolean>(true);
  const [autoOrbit, setAutoOrbit] = useState<boolean>(false);

  const city: CityLayoutAsset = useMemo(() => generateProceduralCity(params), [params]);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cityGroupRef = useRef<THREE.Group | null>(null);
  const trafficGroupRef = useRef<THREE.Group | null>(null);
  const trafficCarsRef = useRef<TrafficCar[]>([]);
  const lightsRef = useRef<{
    hemi: THREE.HemisphereLight;
    sun: THREE.DirectionalLight;
    fill: THREE.DirectionalLight;
  } | null>(null);
  const facadeTexRef = useRef<
    Record<BuildingStyle, { map: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture }> | null
  >(null);

  const autoOrbitRef = useRef(autoOrbit);
  const showTrafficRef = useRef(showTraffic);

  useEffect(() => {
    autoOrbitRef.current = autoOrbit;
  }, [autoOrbit]);

  useEffect(() => {
    showTrafficRef.current = showTraffic;
    if (trafficGroupRef.current) {
      trafficGroupRef.current.visible = showTraffic;
    }
  }, [showTraffic]);

  // Initialize Three.js WebGL scene once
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
    scene.background = new THREE.Color(0x161b2e);
    scene.fog = new THREE.FogExp2(0x161b2e, 0.0032);
    sceneRef.current = scene;

    const width = container.clientWidth || 760;
    const height = container.clientHeight || 540;
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.5, 650);
    camera.position.set(125, 92, 138);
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
    controls.target.set(0, 12, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.minDistance = 28;
    controls.maxDistance = 360;
    controls.update();
    controlsRef.current = controls;

    const hemi = new THREE.HemisphereLight(0xfde68a, 0x1e293b, 0.9);
    const sun = new THREE.DirectionalLight(0xffb470, 2.0);
    sun.position.set(95, 110, 75);
    const fill = new THREE.DirectionalLight(0x38bdf8, 0.65);
    fill.position.set(-85, 55, -90);
    scene.add(hemi, sun, fill);
    lightsRef.current = { hemi, sun, fill };

    facadeTexRef.current = {
      glass_tower: makeFacadeTextures("glass_tower", 11),
      stepped_art_deco: makeFacadeTextures("stepped_art_deco", 23),
      euro_courtyard: makeFacadeTextures("euro_courtyard", 37),
      brutalist_stack: makeFacadeTextures("brutalist_stack", 53),
      cyber_megablock: makeFacadeTextures("cyber_megablock", 71),
    };

    const cityGroup = new THREE.Group();
    const trafficGroup = new THREE.Group();
    scene.add(cityGroup, trafficGroup);
    cityGroupRef.current = cityGroup;
    trafficGroupRef.current = trafficGroup;

    let rafId = 0;
    let lastTs = performance.now();
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      if (autoOrbitRef.current) {
        const angle = dt * 0.14;
        const off = camera.position.clone().sub(controls.target);
        const x = off.x * Math.cos(angle) - off.z * Math.sin(angle);
        const z = off.x * Math.sin(angle) + off.z * Math.cos(angle);
        camera.position.set(controls.target.x + x, camera.position.y, controls.target.z + z);
      }

      if (showTrafficRef.current) {
        for (const car of trafficCarsRef.current) {
          car.pos += car.dir * car.speed * dt;
          if (car.pos > car.limit) car.pos = -car.limit;
          if (car.pos < -car.limit) car.pos = car.limit;
          if (car.axis === "x") {
            car.mesh.position.set(car.pos, 0.32, car.laneCoord);
          } else {
            car.mesh.position.set(car.laneCoord, 0.32, car.pos);
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      disposeObjectTree(cityGroup);
      disposeObjectTree(trafficGroup);
      trafficCarsRef.current = [];

      if (facadeTexRef.current) {
        Object.values(facadeTexRef.current).forEach((t) => {
          t.map.dispose();
          t.emissiveMap.dispose();
        });
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      rendererRef.current = null;
      sceneRef.current = null;
    };
  }, []);

  // Update lighting mood when timeOfDay / viewMode changes
  useEffect(() => {
    const scene = sceneRef.current;
    const lights = lightsRef.current;
    if (!scene || !lights) return;

    if (viewMode === "wireframe") {
      scene.background = new THREE.Color(0x070b14);
      (scene.fog as THREE.FogExp2).color.setHex(0x070b14);
      lights.hemi.intensity = 0.6;
      lights.sun.intensity = 0.4;
      lights.fill.intensity = 0.5;
      return;
    }

    if (timeOfDay === "day") {
      scene.background = new THREE.Color(0x284366);
      (scene.fog as THREE.FogExp2).color.setHex(0x284366);
      lights.hemi.color.setHex(0xdbeafe);
      lights.hemi.groundColor.setHex(0x334155);
      lights.hemi.intensity = 1.25;
      lights.sun.color.setHex(0xfff7ed);
      lights.sun.intensity = 2.2;
      lights.fill.color.setHex(0x7dd3fc);
      lights.fill.intensity = 0.7;
    } else if (timeOfDay === "sunset") {
      scene.background = new THREE.Color(0x1f1d36);
      (scene.fog as THREE.FogExp2).color.setHex(0x1f1d36);
      lights.hemi.color.setHex(0xfde68a);
      lights.hemi.groundColor.setHex(0x1e293b);
      lights.hemi.intensity = 0.92;
      lights.sun.color.setHex(0xfb923c);
      lights.sun.intensity = 2.05;
      lights.fill.color.setHex(0x38bdf8);
      lights.fill.intensity = 0.65;
    } else {
      scene.background = new THREE.Color(0x080c17);
      (scene.fog as THREE.FogExp2).color.setHex(0x080c17);
      lights.hemi.color.setHex(0x3b82f6);
      lights.hemi.groundColor.setHex(0x0f172a);
      lights.hemi.intensity = 0.55;
      lights.sun.color.setHex(0x93c5fd);
      lights.sun.intensity = 0.75;
      lights.fill.color.setHex(0xe879f9);
      lights.fill.intensity = 0.45;
    }
  }, [timeOfDay, viewMode]);

  // Rebuild city geometry & context set dressing when city layout or viewMode/timeOfDay changes
  useEffect(() => {
    const cityGroup = cityGroupRef.current;
    const trafficGroup = trafficGroupRef.current;
    const facadeTex = facadeTexRef.current;
    if (!cityGroup || !trafficGroup || !facadeTex) return;

    disposeObjectTree(cityGroup);
    disposeObjectTree(trafficGroup);
    trafficCarsRef.current = [];

    const isWire = viewMode === "wireframe";
    const emissiveBoost = timeOfDay === "night" ? 1.18 : timeOfDay === "sunset" ? 0.62 : 0.08;

    // 1. Base Asphalt Ground Plane
    const roadMat = new THREE.MeshStandardMaterial({
      color: isWire ? 0x0b1220 : 0x161b26,
      roughness: 0.88,
      metalness: 0.08,
      wireframe: isWire,
    });
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(city.worldWidth + 28, city.worldDepth + 28),
      roadMat
    );
    ground.rotation.x = -Math.PI * 0.5;
    cityGroup.add(ground);

    // 2. Road Lane Dashes (Stage 1: Spline Roads)
    if (!isWire) {
      const dashMat = new THREE.MeshBasicMaterial({
        color: timeOfDay === "night" ? 0x94a3b8 : 0x64748b,
      });
      for (const seg of city.roadSegments) {
        const len = seg.axis === "x" ? Math.abs(seg.x2 - seg.x1) : Math.abs(seg.z2 - seg.z1);
        const count = Math.floor(len / 8);
        for (let i = 0; i < count; i++) {
          const t = -len * 0.5 + 4 + i * 8;
          const dash = new THREE.Mesh(
            new THREE.PlaneGeometry(seg.axis === "x" ? 3.2 : 0.25, seg.axis === "x" ? 0.25 : 3.2),
            dashMat
          );
          dash.rotation.x = -Math.PI * 0.5;
          dash.position.set(seg.axis === "x" ? t : seg.x1, 0.03, seg.axis === "x" ? seg.z1 : t);
          cityGroup.add(dash);
        }
      }
    }

    // 3. Raised Sidewalks & Blocks (Stage 2: Block Processor)
    const sidewalkMat = new THREE.MeshStandardMaterial({
      color: isWire ? 0x1e293b : 0x334155,
      roughness: 0.82,
      wireframe: isWire,
    });
    for (const blk of city.blocks) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(blk.size, 0.35, blk.size),
        sidewalkMat
      );
      mesh.position.set(blk.cx, 0.175, blk.cz);
      cityGroup.add(mesh);
    }

    // 4. Plaza Lots (Grass pads + civic fountain centerpiece)
    for (const lot of city.lots) {
      if (lot.zone !== "plaza") continue;
      const color =
        viewMode === "zones"
          ? ZONE_HEX.plaza
          : viewMode === "density"
          ? densityRampColor(lot.densityFactor).getHex()
          : 0x1f5f4f;
      const park = new THREE.Mesh(
        new THREE.BoxGeometry(lot.width, 0.18, lot.depth),
        new THREE.MeshStandardMaterial({ color, roughness: 0.9, wireframe: isWire })
      );
      park.position.set(lot.cx, 0.42, lot.cz);
      cityGroup.add(park);

      if (!isWire) {
        const basin = new THREE.Mesh(
          new THREE.CylinderGeometry(2.6, 2.8, 0.55, 16),
          new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.5 })
        );
        basin.position.set(lot.cx, 0.72, lot.cz);
        cityGroup.add(basin);

        const water = new THREE.Mesh(
          new THREE.CylinderGeometry(2.1, 2.1, 0.62, 16),
          new THREE.MeshStandardMaterial({
            color: 0x0ea5e9,
            emissive: 0x0369a1,
            emissiveIntensity: timeOfDay === "night" ? 0.85 : 0.25,
            roughness: 0.15,
            metalness: 0.45,
          })
        );
        water.position.set(lot.cx, 0.72, lot.cz);
        cityGroup.add(water);
      }
    }

    // 5. Geometry Scripting Multi-Tier Buildings + Cornices + Rooftop Props
    const lotMap = new Map(city.lots.map((l) => [l.id, l]));
    const corniceMat = new THREE.MeshStandardMaterial({
      color: isWire ? 0x38bdf8 : 0x64748b,
      roughness: 0.55,
      wireframe: isWire,
    });
    const propMat = new THREE.MeshStandardMaterial({
      color: isWire ? 0xf59e0b : 0x475569,
      roughness: 0.6,
      wireframe: isWire,
    });

    for (const bld of city.buildings) {
      const lot = lotMap.get(bld.lotId);
      const texPair = facadeTex[bld.style];

      let bldMat: THREE.Material;
      if (viewMode === "wireframe") {
        bldMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true });
      } else if (viewMode === "zones") {
        bldMat = new THREE.MeshStandardMaterial({
          color: ZONE_HEX[bld.zone],
          roughness: 0.5,
          metalness: 0.15,
        });
      } else if (viewMode === "density") {
        bldMat = new THREE.MeshStandardMaterial({
          color: densityRampColor(lot?.densityFactor ?? 0.5),
          roughness: 0.55,
        });
      } else {
        bldMat = new THREE.MeshStandardMaterial({
          map: texPair.map,
          emissiveMap: texPair.emissiveMap,
          emissive: new THREE.Color(0xffffff),
          emissiveIntensity: emissiveBoost,
          roughness: bld.style === "glass_tower" ? 0.25 : 0.62,
          metalness: bld.style === "glass_tower" ? 0.45 : 0.12,
        });
      }

      for (const tier of bld.tiers) {
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(tier.width, tier.height, tier.depth),
          bldMat
        );
        box.position.set(bld.cx, 0.35 + tier.baseY + tier.height * 0.5, bld.cz);
        cityGroup.add(box);

        if (tier.hasCornice && !isWire) {
          const ledge = new THREE.Mesh(
            new THREE.BoxGeometry(tier.width + 0.42, 0.32, tier.depth + 0.42),
            corniceMat
          );
          ledge.position.set(bld.cx, 0.35 + tier.baseY + tier.height, bld.cz);
          cityGroup.add(ledge);
        }
      }

      // Rooftop Props
      for (const prop of bld.rooftopProps) {
        const py = 0.35 + prop.y;
        if (prop.kind === "penthouse_core") {
          const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(prop.radius * 2, prop.height, prop.radius * 1.8),
            propMat
          );
          mesh.position.set(prop.x, py + prop.height * 0.5, prop.z);
          cityGroup.add(mesh);
        } else if (prop.kind === "hvac_unit") {
          const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(prop.radius * 1.5, prop.height, prop.radius * 1.2),
            propMat
          );
          mesh.position.set(prop.x, py + prop.height * 0.5, prop.z);
          cityGroup.add(mesh);
        } else if (prop.kind === "water_tower") {
          const tank = new THREE.Mesh(
            new THREE.CylinderGeometry(prop.radius, prop.radius * 0.92, prop.height * 0.72, 10),
            new THREE.MeshStandardMaterial({ color: 0x7c5c43, roughness: 0.75, wireframe: isWire })
          );
          tank.position.set(prop.x, py + prop.height * 0.65, prop.z);
          cityGroup.add(tank);
        } else if (prop.kind === "spire_antenna") {
          const spire = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.24, prop.height, 6),
            propMat
          );
          spire.position.set(prop.x, py + prop.height * 0.5, prop.z);
          cityGroup.add(spire);
          if (!isWire) {
            const beacon = new THREE.Mesh(
              new THREE.SphereGeometry(0.28, 8, 8),
              new THREE.MeshBasicMaterial({
                color: params.preset === "cyber_neon" ? 0x22d3ee : 0xef4444,
              })
            );
            beacon.position.set(prop.x, py + prop.height, prop.z);
            cityGroup.add(beacon);
          }
        } else if (prop.kind === "helipad" && !isWire) {
          const pad = new THREE.Mesh(
            new THREE.CylinderGeometry(prop.radius * 1.15, prop.radius * 1.15, 0.25, 16),
            new THREE.MeshStandardMaterial({
              color: 0x334155,
              emissive: 0xf59e0b,
              emissiveIntensity: timeOfDay === "night" ? 0.35 : 0.08,
            })
          );
          pad.position.set(prop.x, py + 0.14, prop.z);
          cityGroup.add(pad);
        }
      }
    }

    // 6. Context-Aware Set Dressing (Streetlights, Trees, Benches)
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, wireframe: isWire });
    const lampMat = new THREE.MeshBasicMaterial({
      color: timeOfDay === "day" ? 0xfef9c3 : 0xfde047,
    });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5b3a29, wireframe: isWire });
    const leafMat = new THREE.MeshStandardMaterial({
      color: params.preset === "cyber_neon" ? 0x0f766e : 0x15803d,
      roughness: 0.85,
      wireframe: isWire,
    });

    for (const sp of city.streetProps) {
      if (sp.kind === "streetlight") {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 3.6, 6), poleMat);
        pole.position.set(sp.x, 0.35 + 1.8, sp.z);
        cityGroup.add(pole);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 6, 6), lampMat);
        head.position.set(sp.x, 0.35 + 3.65, sp.z);
        cityGroup.add(head);
      } else if (sp.kind === "tree") {
        const h = 1.6 * sp.scale;
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, h, 6), trunkMat);
        trunk.position.set(sp.x, 0.35 + h * 0.5, sp.z);
        cityGroup.add(trunk);
        const canopy = new THREE.Mesh(
          new THREE.DodecahedronGeometry(1.15 * sp.scale, 0),
          leafMat
        );
        canopy.position.set(sp.x, 0.35 + h + 0.6 * sp.scale, sp.z);
        cityGroup.add(canopy);
      } else if (sp.kind === "bench" && !isWire) {
        const bench = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.35, 0.48), trunkMat);
        bench.position.set(sp.x, 0.35 + 0.25, sp.z);
        bench.rotation.y = sp.rotY;
        cityGroup.add(bench);
      }
    }

    // 7. Animated Road Traffic Vehicles
    const carColors = [0xf8fafc, 0x38bdf8, 0xf59e0b, 0xef4444, 0x10b981, 0xe879f9];
    city.roadSegments.forEach((seg, sIdx) => {
      const limit = (seg.axis === "x" ? city.worldWidth : city.worldDepth) * 0.5 - 2;
      for (let i = 0; i < 2; i++) {
        const dir: 1 | -1 = i === 0 ? 1 : -1;
        const laneOffset = dir * (seg.width * 0.24);
        const laneCoord = (seg.axis === "x" ? seg.z1 : seg.x1) + laneOffset;
        const carGroup = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(seg.axis === "x" ? 2.4 : 1.25, 0.72, seg.axis === "x" ? 1.25 : 2.4),
          new THREE.MeshStandardMaterial({
            color: carColors[(sIdx * 3 + i) % carColors.length],
            roughness: 0.35,
            metalness: 0.5,
          })
        );
        carGroup.add(body);

        // Glowing headlights
        const light = new THREE.Mesh(
          new THREE.BoxGeometry(seg.axis === "x" ? 0.16 : 0.9, 0.22, seg.axis === "x" ? 0.9 : 0.16),
          new THREE.MeshBasicMaterial({ color: 0xfef08a })
        );
        if (seg.axis === "x") light.position.x = dir * 1.22;
        else light.position.z = dir * 1.22;
        carGroup.add(light);

        const startPos = -limit + ((sIdx * 23 + i * 47) % Math.max(10, Math.floor(limit * 2)));
        trafficGroup.add(carGroup);
        trafficCarsRef.current.push({
          mesh: carGroup,
          axis: seg.axis,
          laneCoord,
          dir,
          pos: startPos,
          limit,
          speed: 11 + ((sIdx + i * 5) % 9),
        });
      }
    });
    trafficGroup.visible = showTrafficRef.current;
  }, [city, viewMode, timeOfDay, params.preset]);

  const handlePresetChange = (preset: CityPreset) => {
    setParams((prev) => ({
      ...createDefaultCityParams(preset),
      seed: prev.seed,
    }));
  };

  const handleRandomSeed = () => {
    setParams((prev) => ({ ...prev, seed: Math.floor(10000 + Math.random() * 899999) }));
  };

  const handleResetView = () => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    cam.position.set(125, 92, 138);
    ctrl.target.set(0, 12, 0);
    ctrl.update();
  };

  const handleCapture = () => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!renderer || !scene || !cam || !ctrl) return;
    renderer.render(scene, cam);
    const dataUrl = renderer.domElement.toDataURL("image/png");
    const offset = cam.position.clone().sub(ctrl.target);
    const radius = Math.max(0.001, offset.length());
    const azimuthDeg = Math.round((Math.atan2(offset.x, offset.z) * 180) / Math.PI);
    const elevationDeg = Math.round(
      (Math.asin(Math.max(-1, Math.min(1, offset.y / radius))) * 180) / Math.PI
    );
    const snapshot: CameraSnapshot = {
      position: [cam.position.x, cam.position.y, cam.position.z],
      target: [ctrl.target.x, ctrl.target.y, ctrl.target.z],
      fovDeg: cam.fov,
      azimuthDeg,
      elevationDeg,
      lightingPreset: timeOfDay === "day" ? "atrium" : timeOfDay === "sunset" ? "hangar" : "obsidian",
    };
    const presetLabel = CITY_PRESET_DEFAULTS[params.preset][isAr ? "ar" : "en"];
    onCaptureFrame(
      dataUrl,
      snapshot,
      `${isAr ? "مدينة إجرائية PCG" : "PCG Procedural City"}: ${presetLabel}`
    );
  };

  const handleExportJson = () => {
    downloadText(
      `${city.assetName}_layout.json`,
      JSON.stringify(city, null, 2),
      "application/json;charset=utf-8"
    );
  };

  const handleExportObj = () => {
    downloadText(`${city.assetName}.obj`, exportCityObj(city), "text/plain;charset=utf-8");
  };

  const totalPipelineMs = city.pipelineMetrics.reduce((acc, m) => acc + m.estimatedMs, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-5"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="w-full max-w-[1460px] h-[92vh] bg-[#0D111A] border border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header */}
        <header className="h-14 px-4 border-b border-slate-800 bg-[#111622] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-white truncate">
                {isAr
                  ? "استوديو المدن الإجرائية (Geometry Scripting & PCG)"
                  : "Procedural Cities Studio (Geometry Scripting & PCG)"}
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                {isAr
                  ? "شبكة الطرق • معالج المربعات • قواعد المباني متعددة الطوابق • توزيع العناصر • وحدة Rust أصلية"
                  : "Spline Roads • Block Processor • Shape-Grammar Buildings • Set Dressing • Native Rust Module"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRandomSeed}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-emerald-500/40 text-emerald-200 hover:border-emerald-400 hover:text-white transition-colors"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isAr ? "توليد عشوائي" : "Random Seed"}</span>
            </button>
            <button
              type="button"
              onClick={handleResetView}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isAr ? "إعادة الكاميرا" : "Reset View"}</span>
            </button>
            <button
              type="button"
              onClick={handleCapture}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{isAr ? "التقاط للمشهد" : "Capture"}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md bg-slate-900 border border-slate-700 text-slate-400 hover:text-white hover:border-slate-500 transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
          {/* Left Controls */}
          <aside className="w-full lg:w-72 border-b lg:border-b-0 lg:border-e border-slate-800 bg-[#111622] p-3.5 overflow-y-auto space-y-4 shrink-0">
            {/* Presets */}
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200 mb-2">
                <Layers className="w-3.5 h-3.5 text-emerald-400" />
                <span>{isAr ? "أنماط المدينة" : "District Presets"}</span>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {(Object.keys(CITY_PRESET_DEFAULTS) as CityPreset[]).map((key) => {
                  const def = CITY_PRESET_DEFAULTS[key];
                  const active = params.preset === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handlePresetChange(key)}
                      className={`text-start px-2.5 py-2 rounded-lg border transition-colors ${
                        active
                          ? "bg-emerald-500/15 border-emerald-400/60 text-white"
                          : "bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600"
                      }`}
                    >
                      <div className="text-xs font-medium">{isAr ? def.ar : def.en}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                        {isAr ? def.descAr : def.descEn}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* PCG Grid & Geometry Params */}
            <div className="space-y-2.5 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
                <div className="flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isAr ? "إعدادات PCG والكتل" : "Block & Road Params"}</span>
                </div>
                <span className="font-mono text-[10px] text-emerald-300">#{params.seed}</span>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-300">{isAr ? "حجم الشبكة (مربعات)" : "City Grid Blocks"}</span>
                  <span className="font-mono text-cyan-300">
                    {params.blocksX}×{params.blocksZ}
                  </span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={7}
                  step={1}
                  value={params.blocksX}
                  onChange={(e) => {
                    const v = parseInt(e.target.value, 10);
                    setParams((p) => ({ ...p, blocksX: v, blocksZ: v }));
                  }}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-300">{isAr ? "أقصى ارتفاع (طوابق)" : "Max Floors"}</span>
                  <span className="font-mono text-amber-300">{params.maxFloors}F</span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={30}
                  step={1}
                  value={params.maxFloors}
                  onChange={(e) => setParams((p) => ({ ...p, maxFloors: parseInt(e.target.value, 10) }))}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-300">{isAr ? "عرض الطرق" : "Road Width"}</span>
                  <span className="font-mono text-slate-300">{params.roadWidth.toFixed(1)}m</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={13}
                  step={0.5}
                  value={params.roadWidth}
                  onChange={(e) => setParams((p) => ({ ...p, roadWidth: parseFloat(e.target.value) }))}
                  className="w-full accent-cyan-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-300">{isAr ? "نسبة الساحات والحدائق" : "Plaza Ratio"}</span>
                  <span className="font-mono text-emerald-300">{Math.round(params.plazaRatio * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.4}
                  step={0.02}
                  value={params.plazaRatio}
                  onChange={(e) => setParams((p) => ({ ...p, plazaRatio: parseFloat(e.target.value) }))}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-300">{isAr ? "كثافة الأشجار والعناصر" : "Tree & Prop Density"}</span>
                  <span className="font-mono text-emerald-300">{Math.round(params.treeDensity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={1.0}
                  step={0.05}
                  value={params.treeDensity}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setParams((p) => ({ ...p, treeDensity: v, propDensity: Math.min(1, v + 0.15) }));
                  }}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-300">{isAr ? "تنوع الشوارع العضوي" : "Organic Block Jitter"}</span>
                  <span className="font-mono text-amber-300">{params.roadJitter.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1.0}
                  step={0.05}
                  value={params.roadJitter}
                  onChange={(e) => setParams((p) => ({ ...p, roadJitter: parseFloat(e.target.value) }))}
                  className="w-full accent-amber-500"
                />
              </div>
            </div>

            {/* Time of Day */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="text-xs font-semibold text-slate-200">
                {isAr ? "الإضاءة ووقت اليوم" : "Time of Day"}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    ["day", isAr ? "نهار" : "Day", Sun],
                    ["sunset", isAr ? "غروب" : "Sunset", Sunrise],
                    ["night", isAr ? "ليل" : "Night", Moon],
                  ] as const
                ).map(([id, label, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTimeOfDay(id)}
                    className={`flex items-center justify-center gap-1 py-1.5 rounded-md text-[11px] border transition-colors ${
                      timeOfDay === id
                        ? "bg-amber-500/20 border-amber-400 text-amber-200"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Diagnostic Views */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>{isAr ? "أوضاع الفحص الفني" : "Diagnostic View"}</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ["lit", isAr ? "مدينة مضاءة" : "Lit City"],
                    ["zones", isAr ? "مناطق القطع" : "District Zones"],
                    ["density", isAr ? "خريطة الكثافة" : "Density Map"],
                    ["wireframe", isAr ? "شبكة هندسية" : "Wireframe BP"],
                  ] as Array<[ViewMode, string]>
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setViewMode(mode)}
                    className={`py-1.5 px-2 rounded-md text-[11px] border transition-colors ${
                      viewMode === mode
                        ? "bg-cyan-500/20 border-cyan-400 text-white font-medium"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5 pt-1 text-[11px] text-slate-300">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showTraffic}
                    onChange={(e) => setShowTraffic(e.target.checked)}
                    className="accent-emerald-500 rounded"
                  />
                  <Car className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{isAr ? "حركة المرور على المسارات" : "Animate spline traffic"}</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoOrbit}
                    onChange={(e) => setAutoOrbit(e.target.checked)}
                    className="accent-cyan-500 rounded"
                  />
                  <span>{isAr ? "دوران تلقائي حول المدينة" : "Auto-orbit camera"}</span>
                </label>
              </div>
            </div>
          </aside>

          {/* Center 3D Viewport */}
          <main className="relative flex-1 min-h-[340px] bg-[#080c17] overflow-hidden">
            <div ref={mountRef} className="w-full h-full" />

            <div className="pointer-events-none absolute top-3 inset-x-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 bg-[#0D111A]/85 backdrop-blur border border-slate-700/70 rounded-lg px-2.5 py-1.5 text-[11px] font-mono">
                <span className="text-emerald-300 font-semibold">{city.blocks.length} {isAr ? "مربع" : "blk"}</span>
                <span className="text-slate-600">|</span>
                <span className="text-cyan-300">{city.lots.length} {isAr ? "قطعة" : "lots"}</span>
                <span className="text-slate-600">|</span>
                <span className="text-amber-300">{city.buildings.length} {isAr ? "مبنى" : "bldg"}</span>
                <span className="text-slate-600">|</span>
                <span className="text-slate-300">~{city.totalEstimatedTris.toLocaleString()} tris</span>
              </div>

              {viewMode === "zones" && (
                <div className="flex flex-wrap items-center gap-2 bg-[#0D111A]/85 backdrop-blur border border-slate-700/70 rounded-lg px-2.5 py-1.5 text-[10px]">
                  {(
                    [
                      ["highrise", "bg-cyan-500", isAr ? "أبراج" : "HighRise"],
                      ["commercial", "bg-amber-500", isAr ? "تجاري" : "Commercial"],
                      ["residential", "bg-emerald-500", isAr ? "سكني" : "Residential"],
                      ["plaza", "bg-teal-400", isAr ? "ساحات" : "Plaza"],
                      ["industrial", "bg-slate-400", isAr ? "صناعي" : "Industrial"],
                    ] as const
                  ).map(([z, cls, label]) => (
                    <span key={z} className="flex items-center gap-1 text-slate-200">
                      <span className={`w-2 h-2 rounded-full ${cls}`} />
                      {label}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </main>

          {/* Right PCG Pipeline Inspector */}
          <aside className="w-full lg:w-80 border-t lg:border-t-0 lg:border-s border-slate-800 bg-[#111622] p-3.5 overflow-y-auto space-y-4 shrink-0">
            {/* 5-Stage PCG Pipeline */}
            <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">
                  {isAr ? "مراحل خط إنتاج PCG" : "PCG Pipeline Graph"}
                </span>
                <span className="text-[10px] font-mono text-emerald-300">
                  {totalPipelineMs.toFixed(2)} ms
                </span>
              </div>

              <div className="space-y-1.5">
                {city.pipelineMetrics.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-2 rounded bg-[#0D111A] border border-slate-800 px-2.5 py-2"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] text-slate-200 truncate">
                        {isAr ? m.stageAr : m.stageEn}
                      </div>
                      <div className="text-[9px] font-mono text-slate-500">
                        {m.estimatedMs.toFixed(2)} ms
                      </div>
                    </div>
                    <span className="text-xs font-mono text-cyan-300 font-semibold shrink-0">
                      {m.elementCount}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Zone Distribution */}
            <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-3 space-y-2">
              <div className="text-xs font-semibold text-white">
                {isAr ? "توزيع المناطق (Block Processor)" : "Lot Zone Distribution"}
              </div>
              <div className="space-y-1.5 text-[11px]">
                {(
                  [
                    ["highrise", "text-cyan-300", "bg-cyan-500", isAr ? "أبراج شاهقة" : "High-Rise"],
                    ["commercial", "text-amber-300", "bg-amber-500", isAr ? "تجاري" : "Commercial"],
                    ["residential", "text-emerald-300", "bg-emerald-500", isAr ? "سكني" : "Residential"],
                    ["plaza", "text-teal-300", "bg-teal-400", isAr ? "ساحات عامة" : "Civic Plazas"],
                    ["industrial", "text-slate-300", "bg-slate-500", isAr ? "صناعي" : "Industrial"],
                  ] as const
                ).map(([z, txt, bar, label]) => {
                  const count = city.zoneCounts[z];
                  const pct = Math.round((count / Math.max(1, city.lots.length)) * 100);
                  return (
                    <div key={z} className="space-y-0.5">
                      <div className="flex justify-between">
                        <span className={txt}>{label}</span>
                        <span className="font-mono text-slate-300">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1 rounded-full bg-slate-800 overflow-hidden">
                        <div className={`h-full ${bar}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Export Actions */}
            <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-3 space-y-2">
              <div className="text-xs font-semibold text-white">
                {isAr ? "تصدير أصل المدينة" : "Export City Asset"}
              </div>
              <button
                type="button"
                onClick={handleExportJson}
                className="flex items-center justify-center gap-1.5 w-full py-2 rounded-md text-xs font-medium bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-200 transition-colors"
              >
                <FileJson className="w-3.5 h-3.5 text-amber-400" />
                <span>{isAr ? "تصدير تخطيط المدينة (.JSON)" : "Export City Layout (.json)"}</span>
              </button>
              <button
                type="button"
                onClick={handleExportObj}
                className="flex items-center justify-center gap-1.5 w-full py-2 rounded-md text-xs font-medium bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-500/50 text-emerald-200 transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>{isAr ? "تصدير مجسم المدينة (.OBJ)" : "Export City Mesh (.obj)"}</span>
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
