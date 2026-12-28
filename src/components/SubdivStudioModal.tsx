import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  Camera,
  CheckCircle2,
  Download,
  FileJson,
  Grid,
  Hexagon,
  Layers,
  RotateCcw,
  Sliders,
  Sparkles,
  X,
} from "lucide-react";
import { CameraSnapshot, Language } from "../types";
import {
  QuadSubdivMesh,
  SubdivPresetId,
  UvBoundaryMode,
  buildSubdivPreset,
  deformCageBend,
  edgeKey,
  evaluateSubdivLevels,
  exportSubdivMeshObj,
} from "../utils/catmullClark";

type ShadingMode = "clay" | "zebra" | "uv" | "wireframe";

interface SubdivStudioModalProps {
  lang: Language;
  onClose: () => void;
  onCaptureFrame: (dataUrl: string, camera: CameraSnapshot, title: string) => void;
}

const PRESETS: Array<{
  id: SubdivPresetId;
  en: string;
  ar: string;
  descEn: string;
  descAr: string;
}> = [
  {
    id: "character_head",
    en: "Character Bust",
    ar: "تمثال رأس شخصية",
    descEn: "All-quad brow, cheek & jaw loops with N-pole caps",
    descAr: "حلقات رباعية للحاجب والخد والفك مع أقطاب N",
  },
  {
    id: "arm_joint",
    en: "Muscle Arm Joint",
    ar: "مفصل ذراع عضلي",
    descEn: "Dense elbow loops perpendicular to muscle fiber",
    descAr: "حلقات مرفق متعامدة مع اتجاه العضلات",
  },
  {
    id: "creased_armor",
    en: "Creased Armor Crest",
    ar: "درع كتف بحواف حادة",
    descEn: "Semi-sharp OpenSubdiv creases on hard-surface trim",
    descAr: "ثنيات شبه حادة لحواف الدروع الصلبة",
  },
  {
    id: "creature_puppet",
    en: "Creature Puppet",
    ar: "دمية كائن مرنة",
    descEn: "Down-res puppet torso cage for real-time bending",
    descAr: "قفص تحكم منخفض للتحريك والانحناء الفوري",
  },
];

const UV_MODES: Array<{ id: UvBoundaryMode; en: string; ar: string }> = [
  { id: "maya_smooth", en: "Maya Smooth", ar: "تنعيم Maya" },
  { id: "linear_boundaries", en: "Linear Boundaries", ar: "حدود خطية" },
  { id: "sharp_corners", en: "Sharp Corners", ar: "زوايا حادة" },
  { id: "pin_all", en: "Pin All UVs", ar: "تثبيت الكل" },
];

function createClayMatcapTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#1a1715";
  ctx.fillRect(0, 0, size, size);

  const base = ctx.createRadialGradient(
    size * 0.36,
    size * 0.28,
    size * 0.05,
    size * 0.5,
    size * 0.52,
    size * 0.52
  );
  base.addColorStop(0.0, "#f5dfd1");
  base.addColorStop(0.24, "#d3a88e");
  base.addColorStop(0.62, "#8f6956");
  base.addColorStop(0.88, "#47352c");
  base.addColorStop(1.0, "#241d1a");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  // Crisp subtle cool rim bounce on lower-right edge
  const rim = ctx.createRadialGradient(
    size * 0.78,
    size * 0.8,
    size * 0.04,
    size * 0.65,
    size * 0.65,
    size * 0.42
  );
  rim.addColorStop(0.0, "rgba(130, 195, 235, 0.38)");
  rim.addColorStop(1.0, "rgba(130, 195, 235, 0)");
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createZebraMatcapTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#0a0e14";
  ctx.fillRect(0, 0, size, size);

  const stripes = 15;
  for (let i = 0; i < stripes; i++) {
    const y0 = (i / stripes) * size;
    const h = size / stripes;
    const grad = ctx.createLinearGradient(0, y0, 0, y0 + h);
    grad.addColorStop(0.0, "#0b1017");
    grad.addColorStop(0.32, "#0b1017");
    grad.addColorStop(0.38, "#f0f9ff");
    grad.addColorStop(0.62, "#e0f2fe");
    grad.addColorStop(0.68, "#0b1017");
    grad.addColorStop(1.0, "#0b1017");
    ctx.fillStyle = grad;
    ctx.fillRect(0, y0, size, h);
  }

  // Slight circular curvature shading so silhouettes read cleanly
  const vign = ctx.createRadialGradient(
    size * 0.46,
    size * 0.44,
    size * 0.14,
    size * 0.5,
    size * 0.5,
    size * 0.52
  );
  vign.addColorStop(0.0, "rgba(255,255,255,0.08)");
  vign.addColorStop(0.85, "rgba(10,14,22,0.0)");
  vign.addColorStop(1.0, "rgba(10,14,22,0.55)");
  ctx.fillStyle = vign;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createUvCheckerTexture(): THREE.CanvasTexture {
  const size = 512;
  const cells = 8;
  const step = size / cells;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const palette = ["#0e7490", "#0f172a", "#d97706", "#1e293b"];
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const dark = (x + y) % 2 === 0;
      const accent = (x >= 4 ? 2 : 0) + (dark ? 0 : 1);
      ctx.fillStyle = dark ? palette[accent % 2 === 0 ? 0 : 2] : "#e2e8f0";
      if (!dark) {
        ctx.fillStyle = (x + y) % 3 === 0 ? "#f8fafc" : "#cbd5e1";
      } else {
        ctx.fillStyle = x < 4 ? (y < 4 ? "#0284c7" : "#0f766e") : y < 4 ? "#d97706" : "#4f46e5";
      }
      ctx.fillRect(x * step, y * step, step, step);
      ctx.strokeStyle = "rgba(15, 23, 42, 0.35)";
      ctx.lineWidth = 2;
      ctx.strokeRect(x * step, y * step, step, step);
      ctx.fillStyle = dark ? "#f8fafc" : "#0f172a";
      ctx.font = "bold 16px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${String.fromCharCode(65 + x)}${y + 1}`, x * step + step * 0.5, y * step + step * 0.5);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildQuadSurfaceGeometry(mesh: QuadSubdivMesh): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i < mesh.vertices.length; i++) {
    const [x, y, z] = mesh.vertices[i];
    positions.push(x, y, z);
    const uv = mesh.uvs[i] ?? [0, 0];
    uvs.push(uv[0], uv[1]);
  }

  for (const f of mesh.faces) {
    if (f.length >= 3) {
      for (let i = 1; i < f.length - 1; i++) {
        indices.push(f[0], f[i], f[i + 1]);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Builds true quad/polygon edge segments (no diagonal triangle clutter!). */
function buildQuadWireGeometry(
  mesh: QuadSubdivMesh,
  highlightCreases = false
): { normal: THREE.BufferGeometry; creases: THREE.BufferGeometry | null } {
  const seen = new Set<string>();
  const normalPts: number[] = [];
  const creasePts: number[] = [];

  for (const f of mesh.faces) {
    for (let i = 0; i < f.length; i++) {
      const a = f[i];
      const b = f[(i + 1) % f.length];
      const ek = edgeKey(a, b);
      if (seen.has(ek)) continue;
      seen.add(ek);
      const va = mesh.vertices[a];
      const vb = mesh.vertices[b];
      const creaseVal = mesh.creases[ek] ?? 0;
      if (highlightCreases && creaseVal > 0.05) {
        creasePts.push(va[0], va[1], va[2], vb[0], vb[1], vb[2]);
      } else {
        normalPts.push(va[0], va[1], va[2], vb[0], vb[1], vb[2]);
      }
    }
  }

  const normal = new THREE.BufferGeometry();
  normal.setAttribute("position", new THREE.Float32BufferAttribute(normalPts, 3));

  let creases: THREE.BufferGeometry | null = null;
  if (highlightCreases && creasePts.length > 0) {
    creases = new THREE.BufferGeometry();
    creases.setAttribute("position", new THREE.Float32BufferAttribute(creasePts, 3));
  }
  return { normal, creases };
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

export function SubdivStudioModal({
  lang,
  onClose,
  onCaptureFrame,
}: SubdivStudioModalProps) {
  const isAr = lang === "ar";

  const [presetId, setPresetId] = useState<SubdivPresetId>("character_head");
  const [subdivLevel, setSubdivLevel] = useState<number>(2);
  const [creaseScale, setCreaseScale] = useState<number>(1.0);
  const [bendAngle, setBendAngle] = useState<number>(0);
  const [preserveVolume, setPreserveVolume] = useState<boolean>(true);
  const [uvMode, setUvMode] = useState<UvBoundaryMode>("maya_smooth");
  const [shading, setShading] = useState<ShadingMode>("clay");
  const [showCage, setShowCage] = useState<boolean>(true);
  const [showSubdivWire, setShowSubdivWire] = useState<boolean>(false);
  const [showPoles, setShowPoles] = useState<boolean>(true);
  const [autoOrbit, setAutoOrbit] = useState<boolean>(false);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const autoOrbitRef = useRef(autoOrbit);

  const surfaceMeshRef = useRef<THREE.Mesh | null>(null);
  const subdivWireRef = useRef<THREE.LineSegments | null>(null);
  const cageWireRef = useRef<THREE.LineSegments | null>(null);
  const cageCreaseRef = useRef<THREE.LineSegments | null>(null);
  const polesGroupRef = useRef<THREE.Group | null>(null);

  const materialsRef = useRef<{
    clay: THREE.MeshMatcapMaterial;
    zebra: THREE.MeshMatcapMaterial;
    uv: THREE.MeshStandardMaterial;
    wireframe: THREE.MeshStandardMaterial;
  } | null>(null);

  useEffect(() => {
    autoOrbitRef.current = autoOrbit;
  }, [autoOrbit]);

  // Evaluate deformed control cage BEFORE Catmull-Clark subdivision (matches Ozone / Creature Shop workflow)
  const { deformedCage, evaluatedMesh, subdivInfo } = useMemo(() => {
    const rawCage = buildSubdivPreset(presetId);
    const deformed = deformCageBend(rawCage, bendAngle, preserveVolume);
    const { mesh, info } = evaluateSubdivLevels(deformed, subdivLevel, uvMode, creaseScale);
    return { deformedCage: deformed, evaluatedMesh: mesh, subdivInfo: info };
  }, [presetId, bendAngle, preserveVolume, subdivLevel, uvMode, creaseScale]);

  // Initialize WebGL scene once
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
    scene.fog = new THREE.FogExp2(0x090d16, 0.045);
    sceneRef.current = scene;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 520;
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(3.8, 1.8, 5.4);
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
    controls.target.set(0, 0, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.2;
    controls.maxDistance = 14;
    controls.update();
    controlsRef.current = controls;

    // Studio lighting (used by UV Checker & Wireframe base)
    scene.add(new THREE.HemisphereLight(0xcfe8ff, 0x1e293b, 1.25));
    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.8);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.9);
    rimLight.position.set(-5, 3, -5);
    scene.add(rimLight);

    // Subtle studio floor grid
    const grid = new THREE.GridHelper(10, 20, 0x334155, 0x172033);
    grid.position.y = -2.25;
    scene.add(grid);

    // Create procedural textures & materials once
    const clayTex = createClayMatcapTexture();
    const zebraTex = createZebraMatcapTexture();
    const uvTex = createUvCheckerTexture();

    const clayMat = new THREE.MeshMatcapMaterial({ matcap: clayTex });
    const zebraMat = new THREE.MeshMatcapMaterial({ matcap: zebraTex });
    const uvMat = new THREE.MeshStandardMaterial({
      map: uvTex,
      roughness: 0.48,
      metalness: 0.05,
    });
    const wireBaseMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.72,
      metalness: 0.15,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    materialsRef.current = {
      clay: clayMat,
      zebra: zebraMat,
      uv: uvMat,
      wireframe: wireBaseMat,
    };

    const surfaceMesh = new THREE.Mesh(new THREE.BufferGeometry(), clayMat);
    scene.add(surfaceMesh);
    surfaceMeshRef.current = surfaceMesh;

    const subdivWire = new THREE.LineSegments(
      new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.6,
      })
    );
    scene.add(subdivWire);
    subdivWireRef.current = subdivWire;

    const cageWire = new THREE.LineSegments(
      new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial({
        color: 0x94a3b8,
        transparent: true,
        opacity: 0.65,
      })
    );
    scene.add(cageWire);
    cageWireRef.current = cageWire;

    const cageCrease = new THREE.LineSegments(
      new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.95,
      })
    );
    scene.add(cageCrease);
    cageCreaseRef.current = cageCrease;

    const polesGroup = new THREE.Group();
    scene.add(polesGroup);
    polesGroupRef.current = polesGroup;

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (autoOrbitRef.current) {
        const angle = 0.008;
        const pos = camera.position.clone().sub(controls.target);
        const x = pos.x * Math.cos(angle) - pos.z * Math.sin(angle);
        const z = pos.x * Math.sin(angle) + pos.z * Math.cos(angle);
        camera.position.set(controls.target.x + x, camera.position.y, controls.target.z + z);
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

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

      surfaceMesh.geometry.dispose();
      subdivWire.geometry.dispose();
      (subdivWire.material as THREE.Material).dispose();
      cageWire.geometry.dispose();
      (cageWire.material as THREE.Material).dispose();
      cageCrease.geometry.dispose();
      (cageCrease.material as THREE.Material).dispose();

      polesGroup.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          (obj.material as THREE.Material).dispose();
        }
      });

      clayTex.dispose();
      zebraTex.dispose();
      uvTex.dispose();
      clayMat.dispose();
      zebraMat.dispose();
      uvMat.dispose();
      wireBaseMat.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      rendererRef.current = null;
      sceneRef.current = null;
    };
  }, []);

  // Update geometry, material, quad wireframe, control cage & pole markers reactively
  useEffect(() => {
    const surfaceMesh = surfaceMeshRef.current;
    const subdivWire = subdivWireRef.current;
    const cageWire = cageWireRef.current;
    const cageCrease = cageCreaseRef.current;
    const polesGroup = polesGroupRef.current;
    const mats = materialsRef.current;
    if (!surfaceMesh || !subdivWire || !cageWire || !cageCrease || !polesGroup || !mats) return;

    // 1. Subdivided limit surface geometry
    const newGeo = buildQuadSurfaceGeometry(evaluatedMesh);
    surfaceMesh.geometry.dispose();
    surfaceMesh.geometry = newGeo;
    surfaceMesh.material = mats[shading];

    // 2. True quad wireframe on subdivided mesh (always visible in wireframe shading or toggle)
    const showWire = shading === "wireframe" || showSubdivWire;
    subdivWire.visible = showWire;
    if (showWire) {
      const { normal } = buildQuadWireGeometry(evaluatedMesh, false);
      subdivWire.geometry.dispose();
      subdivWire.geometry = normal;
      const mat = subdivWire.material as THREE.LineBasicMaterial;
      mat.opacity = shading === "wireframe" ? 0.92 : 0.42;
      mat.color.setHex(shading === "wireframe" ? 0x38bdf8 : 0x0f172a);
    }

    // 3. Control cage overlay + highlighted OpenSubdiv crease edges
    cageWire.visible = showCage;
    cageCrease.visible = showCage && creaseScale > 0.05;
    if (showCage) {
      const cageRes = buildQuadWireGeometry(deformedCage, true);
      cageWire.geometry.dispose();
      cageWire.geometry = cageRes.normal;
      if (cageRes.creases) {
        cageCrease.geometry.dispose();
        cageCrease.geometry = cageRes.creases;
      } else {
        cageCrease.geometry.dispose();
        cageCrease.geometry = new THREE.BufferGeometry();
      }
    }

    // 4. 3D Pole Markers (Cyan = 3-edge N-pole, Amber = 5-edge E-pole, Red = 6+ warning)
    while (polesGroup.children.length > 0) {
      const child = polesGroup.children[0];
      polesGroup.remove(child);
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        (child.material as THREE.Material).dispose();
      }
    }
    polesGroup.visible = showPoles;
    if (showPoles) {
      for (const p of subdivInfo.topologyAudit.polePositions) {
        // Catmull-Clark keeps original cage vertex indices 0..nV-1 on the evaluated surface
        const displayPos = evaluatedMesh.vertices[p.index] ?? p.pos;
        const color = p.valence === 3 ? 0x22d3ee : p.valence === 5 ? 0xf59e0b : 0xef4444;
        const radius = p.valence >= 6 ? 0.095 : 0.068;
        const sphere = new THREE.Mesh(
          new THREE.SphereGeometry(radius, 12, 12),
          new THREE.MeshBasicMaterial({ color })
        );
        sphere.position.set(displayPos[0], displayPos[1], displayPos[2]);
        polesGroup.add(sphere);
      }
    }
  }, [evaluatedMesh, deformedCage, subdivInfo, shading, showCage, showSubdivWire, showPoles, creaseScale]);

  const handleResetView = () => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    cam.position.set(3.8, 1.8, 5.4);
    ctrl.target.set(0, 0, 0);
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
    const elevationDeg = Math.round((Math.asin(Math.max(-1, Math.min(1, offset.y / radius))) * 180) / Math.PI);
    const snapshot: CameraSnapshot = {
      position: [cam.position.x, cam.position.y, cam.position.z],
      target: [ctrl.target.x, ctrl.target.y, ctrl.target.z],
      fovDeg: cam.fov,
      azimuthDeg,
      elevationDeg,
      lightingPreset: "obsidian",
    };
    const presetName = PRESETS.find((p) => p.id === presetId)?.[isAr ? "ar" : "en"] ?? presetId;
    onCaptureFrame(
      dataUrl,
      snapshot,
      `${isAr ? "سطح تقسيم فرعي" : "Subdiv Surface"}: ${presetName} (L${subdivLevel})`
    );
  };

  const handleExportObj = () => {
    const obj = exportSubdivMeshObj(evaluatedMesh);
    downloadText(`${evaluatedMesh.name}_L${subdivLevel}.obj`, obj, "text/plain;charset=utf-8");
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(subdivInfo, null, 2);
    downloadText(`${subdivInfo.assetName}_info.json`, payload, "application/json;charset=utf-8");
  };

  const audit = subdivInfo.topologyAudit;
  const activeStats = subdivInfo.levelStats[subdivInfo.levelStats.length - 1];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-5"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="w-full max-w-[1440px] h-[92vh] bg-[#0D111A] border border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Top Header */}
        <header className="h-14 px-4 border-b border-slate-800 bg-[#111622] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center shrink-0">
              <Hexagon className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-white truncate">
                {isAr
                  ? "استوديو أسطح التقسيم الفرعي (Ozone Subdivision Surfaces)"
                  : "Ozone Subdivision Surfaces Studio"}
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                {isAr
                  ? "Catmull-Clark • فحص الطوبولوجيا والأقطاب • ثنيات OpenSubdiv • وحدة Rust أصلية"
                  : "Catmull-Clark • Topology & Pole Audit • OpenSubdiv Creases • Native Rust Module"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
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
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-cyan-600 hover:bg-cyan-500 text-white transition-colors"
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

        {/* Body Layout */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
          {/* Left Controls Panel */}
          <aside className="w-full lg:w-72 border-b lg:border-b-0 lg:border-e border-slate-800 bg-[#111622] p-3.5 overflow-y-auto space-y-4 shrink-0">
            {/* Control Cage Presets */}
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200 mb-2">
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                <span>{isAr ? "قوالب أقفاص التحكم (Quad Cages)" : "Control Cage Presets"}</span>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {PRESETS.map((p) => {
                  const active = presetId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPresetId(p.id)}
                      className={`text-start px-2.5 py-2 rounded-lg border transition-colors ${
                        active
                          ? "bg-cyan-500/15 border-cyan-400/60 text-white"
                          : "bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600"
                      }`}
                    >
                      <div className="text-xs font-medium">{isAr ? p.ar : p.en}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                        {isAr ? p.descAr : p.descEn}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Subdivision Level & Creases */}
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                <Sliders className="w-3.5 h-3.5 text-amber-400" />
                <span>{isAr ? "التقسيم والثنيات الحادة" : "Subdivision & Creases"}</span>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-300">{isAr ? "مستوى Catmull-Clark" : "Subdiv Level"}</span>
                  <span className="font-mono text-cyan-300">L{subdivLevel}</span>
                </div>
                <div className="grid grid-cols-4 gap-1 mb-1.5">
                  {[0, 1, 2, 3].map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => setSubdivLevel(lv)}
                      className={`py-1 rounded text-[11px] font-mono border transition-colors ${
                        subdivLevel === lv
                          ? "bg-cyan-500/20 border-cyan-400 text-cyan-200"
                          : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                      }`}
                    >
                      L{lv}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-300">{isAr ? "حدة الثنيات (Crease)" : "Edge Crease Scale"}</span>
                  <span className="font-mono text-amber-300">{creaseScale.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={2.5}
                  step={0.05}
                  value={creaseScale}
                  onChange={(e) => setCreaseScale(parseFloat(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-300">{isAr ? "انحناء المفصل / الدمية" : "Puppet / Joint Bend"}</span>
                  <span className="font-mono text-cyan-300">{bendAngle}°</span>
                </div>
                <input
                  type="range"
                  min={-65}
                  max={65}
                  step={1}
                  value={bendAngle}
                  onChange={(e) => setBendAngle(parseInt(e.target.value, 10))}
                  className="w-full accent-cyan-500"
                />
                <label className="flex items-center gap-2 mt-1.5 text-[11px] text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preserveVolume}
                    onChange={(e) => setPreserveVolume(e.target.checked)}
                    className="accent-cyan-500 rounded"
                  />
                  <span>{isAr ? "الحفاظ على حجم العضلات عند الانحناء" : "Preserve volume on bend"}</span>
                </label>
              </div>
            </div>

            {/* UV Boundary Smoothing */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                <Grid className="w-3.5 h-3.5 text-cyan-400" />
                <span>{isAr ? "تنعيم حدود UV" : "UV Boundary Smoothing"}</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {UV_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setUvMode(m.id);
                      setShading("uv");
                    }}
                    className={`px-2 py-1.5 text-[10px] rounded-md border transition-colors ${
                      uvMode === m.id
                        ? "bg-amber-500/15 border-amber-400/70 text-amber-200"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    {isAr ? m.ar : m.en}
                  </button>
                ))}
              </div>
            </div>

            {/* Shading & Overlay Toggles */}
            <div className="space-y-2.5 pt-2 border-t border-slate-800">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>{isAr ? "وضع الفحص والإظهار" : "Shading Inspection"}</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ["clay", isAr ? "طين MatCap" : "MatCap Clay"],
                    ["zebra", isAr ? "انعكاس حمار وحشي" : "Zebra Stripes"],
                    ["uv", isAr ? "شبكة UV" : "UV Checker"],
                    ["wireframe", isAr ? "شبكة رباعية" : "Quad Wire"],
                  ] as Array<[ShadingMode, string]>
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setShading(mode)}
                    className={`px-2 py-1.5 text-[11px] rounded-md border transition-colors ${
                      shading === mode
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
                    checked={showCage}
                    onChange={(e) => setShowCage(e.target.checked)}
                    className="accent-amber-500 rounded"
                  />
                  <span>{isAr ? "إظهار قفص التحكم والثنيات" : "Show control cage & creases"}</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showSubdivWire}
                    onChange={(e) => setShowSubdivWire(e.target.checked)}
                    className="accent-cyan-500 rounded"
                  />
                  <span>{isAr ? "خطوط المضلعات بعد التقسيم" : "Show subdivided quad edges"}</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showPoles}
                    onChange={(e) => setShowPoles(e.target.checked)}
                    className="accent-cyan-500 rounded"
                  />
                  <span>{isAr ? "علامات الأقطاب (N / E Poles)" : "Show pole markers (N / E)"}</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoOrbit}
                    onChange={(e) => setAutoOrbit(e.target.checked)}
                    className="accent-cyan-500 rounded"
                  />
                  <span>{isAr ? "دوران تلقائي للكاميرا" : "Auto-orbit turntable"}</span>
                </label>
              </div>
            </div>
          </aside>

          {/* Center 3D Viewport */}
          <main className="relative flex-1 min-h-[340px] bg-[#090d16] overflow-hidden">
            <div ref={mountRef} className="w-full h-full" />

            {/* Top Overlay Stats */}
            <div className="pointer-events-none absolute top-3 inset-x-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 bg-[#0D111A]/85 backdrop-blur border border-slate-700/70 rounded-lg px-2.5 py-1.5 text-[11px] font-mono">
                <span className="text-cyan-300 font-semibold">L{subdivLevel}</span>
                <span className="text-slate-600">|</span>
                <span className="text-slate-300">
                  {activeStats.faces} <span className="text-slate-500">{isAr ? "رباعي" : "quads"}</span>
                </span>
                <span className="text-slate-600">|</span>
                <span className="text-slate-300">
                  {activeStats.triangles} <span className="text-slate-500">{isAr ? "مثلث" : "tris"}</span>
                </span>
                <span className="text-slate-600">|</span>
                <span className="text-amber-300">
                  GPU {audit.gpuReadinessScore}%
                </span>
              </div>

              <div className="flex items-center gap-3 bg-[#0D111A]/85 backdrop-blur border border-slate-700/70 rounded-lg px-2.5 py-1.5 text-[10px]">
                <span className="flex items-center gap-1 text-cyan-300">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  N-Pole (3)
                </span>
                <span className="flex items-center gap-1 text-amber-300">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  E-Pole (5)
                </span>
                <span className="flex items-center gap-1 text-red-300">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  6+
                </span>
              </div>
            </div>

            {/* Bottom Hint */}
            <div className="pointer-events-none absolute bottom-3 inset-x-3 flex justify-center">
              <div className="bg-[#0D111A]/80 backdrop-blur border border-slate-800 rounded-md px-3 py-1 text-[10px] text-slate-400">
                {isAr
                  ? "يتم تشويه قفص التحكم أولاً قبل تطبيق خوارزمية Catmull-Clark تماماً كما في أسلوب Ozone و Creature Shop."
                  : "Control cage bends BEFORE Catmull-Clark evaluation — matching Ozone & Creature Shop articulation flow."}
              </div>
            </div>
          </main>

          {/* Right Audit & Subdiv Info Asset Panel */}
          <aside className="w-full lg:w-80 border-t lg:border-t-0 lg:border-s border-slate-800 bg-[#111622] p-3.5 overflow-y-auto space-y-4 shrink-0">
            {/* Topology Audit */}
            <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{isAr ? "فحص طوبولوجيا القفص" : "Topology Audit"}</span>
                </div>
                <span className="text-[11px] font-mono text-emerald-300 font-semibold">
                  {audit.gpuReadinessScore}%
                </span>
              </div>

              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all"
                  style={{ width: `${audit.gpuReadinessScore}%` }}
                />
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="rounded bg-[#0D111A] border border-slate-800 py-1.5 px-1">
                  <div className="text-xs font-mono text-emerald-300 font-semibold">{audit.quadCount}</div>
                  <div className="text-[9px] text-slate-400">{isAr ? "رباعي" : "Quads"}</div>
                </div>
                <div className="rounded bg-[#0D111A] border border-slate-800 py-1.5 px-1">
                  <div className="text-xs font-mono text-slate-200 font-semibold">{audit.triCount}</div>
                  <div className="text-[9px] text-slate-400">{isAr ? "مثلث" : "Tris"}</div>
                </div>
                <div className="rounded bg-[#0D111A] border border-slate-800 py-1.5 px-1">
                  <div className="text-xs font-mono text-slate-200 font-semibold">{audit.ngonCount}</div>
                  <div className="text-[9px] text-slate-400">{isAr ? "N-Gons" : "N-Gons"}</div>
                </div>
              </div>

              <div className="space-y-1 text-[11px] pt-1 border-t border-slate-800/80">
                <div className="flex justify-between">
                  <span className="text-cyan-300">{isAr ? "أقطاب N (3 حواف)" : "N-Poles (3-edge)"}</span>
                  <span className="font-mono text-white">{audit.nPoles3}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{isAr ? "رؤوس منتظمة (4 حواف)" : "Regular (4-edge)"}</span>
                  <span className="font-mono text-white">{audit.regular4}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-amber-300">{isAr ? "أقطاب E (5 حواف)" : "E-Poles (5-edge)"}</span>
                  <span className="font-mono text-white">{audit.ePoles5}</span>
                </div>
                <div className="flex justify-between">
                  <span className={audit.highValence6Plus > 0 ? "text-red-400" : "text-slate-500"}>
                    {isAr ? "أقطاب خطرة (6+ حواف)" : "High Valence (6+)"}
                  </span>
                  <span className="font-mono text-white">{audit.highValence6Plus}</span>
                </div>
              </div>

              <p className="text-[10px] text-slate-400 leading-relaxed pt-1 border-t border-slate-800/80">
                {isAr
                  ? "استخدم وضع Zebra لفحص أي انضغاط أو تموّج قرب أقطاب E و N، وتجنب الرؤوس ذات 6 حواف أو أكثر في مناطق الانحناء."
                  : "Switch to Zebra Stripes to catch surface pinching near E-poles and N-poles. Keep 6+ valence poles away from bending joints."}
              </p>
            </div>

            {/* Subdiv Info Asset */}
            <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="text-xs font-semibold text-white">
                  {isAr ? "أصل بيانات التقسيم (Subdiv Info)" : "Subdiv Info Asset"}
                </div>
                <span className="text-[10px] font-mono text-amber-300">
                  {subdivInfo.adaptiveTessellation ? "GPU Ready" : "CPU"}
                </span>
              </div>

              <div className="space-y-1 text-[10px] font-mono text-slate-300 bg-[#0D111A] border border-slate-800 rounded p-2">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">asset:</span>
                  <span className="truncate text-cyan-300">{subdivInfo.assetName}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">uv_mode:</span>
                  <span className="text-amber-300">{subdivInfo.uvMode}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">cage:</span>
                  <span>
                    {subdivInfo.cageVertexCount}v / {subdivInfo.cageFaceCount}f
                  </span>
                </div>
              </div>

              {/* Per-level pre-baked table */}
              <div className="border border-slate-800 rounded overflow-hidden">
                <table className="w-full text-[10px] font-mono">
                  <thead className="bg-[#0D111A] text-slate-400">
                    <tr>
                      <th className="py-1 px-2 text-start">LVL</th>
                      <th className="py-1 px-2 text-end">VERTS</th>
                      <th className="py-1 px-2 text-end">QUADS</th>
                      <th className="py-1 px-2 text-end">TRIS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subdivInfo.levelStats.map((row) => (
                      <tr
                        key={row.level}
                        className={`border-t border-slate-800/80 ${
                          row.level === subdivLevel ? "bg-cyan-500/10 text-cyan-200" : "text-slate-300"
                        }`}
                      >
                        <td className="py-1 px-2">L{row.level}</td>
                        <td className="py-1 px-2 text-end">{row.vertices}</td>
                        <td className="py-1 px-2 text-end">{row.faces}</td>
                        <td className="py-1 px-2 text-end">{row.triangles}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Export Actions */}
              <div className="grid grid-cols-1 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="flex items-center justify-center gap-1.5 w-full py-2 rounded-md text-xs font-medium bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-200 transition-colors"
                >
                  <FileJson className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isAr ? "تصدير Subdiv Info JSON" : "Export Info Asset (.json)"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportObj}
                  className="flex items-center justify-center gap-1.5 w-full py-2 rounded-md text-xs font-medium bg-cyan-600/20 hover:bg-cyan-600/35 border border-cyan-500/50 text-cyan-200 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{isAr ? "تصدير الشبكة المقسّمة (.OBJ)" : "Export Subdiv Mesh (.obj)"}</span>
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
