import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  ArrowDown,
  ArrowUp,
  Box,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Layers,
  MinusCircle,
  Mountain,
  MousePointer2,
  PlusCircle,
  Trash2,
  X,
} from "lucide-react";
import {
  Language,
  MeshTerrainSpec,
  TerrainBasePreset,
  TerrainModifier,
  TerrainModifierKind,
} from "../types";
import {
  TerrainViewMode,
  buildThreeMeshTerrain,
  createTerrainPreset,
  exportTerrainAsObj,
} from "../utils/meshTerrain";

interface MeshTerrainModalProps {
  lang: Language;
  initialSpec?: MeshTerrainSpec | null;
  onClose: () => void;
  onInjectTerrain: (spec: MeshTerrainSpec, tris: number) => void;
  onSaveTerrainAsset?: (spec: MeshTerrainSpec, tris: number) => void;
}

type SculptToolMode = "orbit" | "carve" | "raise";

const PRESET_OPTIONS: Array<{
  id: TerrainBasePreset;
  en: string;
  ar: string;
}> = [
  { id: "cave_monolith", en: "Cave Monolith", ar: "كهف صخري" },
  { id: "floating_island", en: "Floating Island", ar: "جزيرة عائمة" },
  { id: "canyon_arch", en: "Canyon Arch", ar: "قوس وادي" },
  { id: "cliff_overhang", en: "Cliff Overhang", ar: "جرف معلق" },
];

export function MeshTerrainModal({
  lang,
  initialSpec,
  onClose,
  onInjectTerrain,
  onSaveTerrainAsset,
}: MeshTerrainModalProps) {
  const [spec, setSpec] = useState<MeshTerrainSpec>(() =>
    initialSpec ? JSON.parse(JSON.stringify(initialSpec)) : createTerrainPreset("cave_monolith")
  );
  const [selectedModId, setSelectedModId] = useState<string | null>(
    () => (initialSpec?.modifiers[0]?.id ?? "mod-noise-1")
  );
  const [viewMode, setViewMode] = useState<TerrainViewMode>("material");
  const [showSections, setShowSections] = useState(true);
  const [brushMode, setBrushMode] = useState<SculptToolMode>("orbit");
  const [brushRadius, setBrushRadius] = useState(0.75);
  const [stats, setStats] = useState({
    verts: 0,
    tris: 0,
    sections: 4,
    resolution: 26,
  });

  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const terrainRootRef = useRef<THREE.Group | null>(null);
  const orbitRef = useRef({
    azimuth: 34,
    elevation: 22,
    radius: 7.4,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  const updateCam = () => {
    const cam = cameraRef.current;
    if (!cam) return;
    const { azimuth, elevation, radius } = orbitRef.current;
    const az = THREE.MathUtils.degToRad(azimuth);
    const el = THREE.MathUtils.degToRad(elevation);
    cam.position.set(
      radius * Math.cos(el) * Math.sin(az),
      radius * Math.sin(el) + 1.05,
      radius * Math.cos(el) * Math.cos(az)
    );
    cam.lookAt(0, 1.0, 0);
  };

  // Init preview Three.js viewport once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#090C12");
    scene.fog = new THREE.FogExp2("#090C12", 0.045);
    sceneRef.current = scene;

    const w = container.clientWidth || 640;
    const h = container.clientHeight || 420;
    const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 100);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const hemi = new THREE.HemisphereLight("#e2e8f0", "#0f172a", 0.95);
    const key = new THREE.DirectionalLight("#fde68a", 2.0);
    key.position.set(6, 9, 5);
    const fill = new THREE.DirectionalLight("#38bdf8", 0.95);
    fill.position.set(-6, 3, -5);
    const rim = new THREE.PointLight("#2dd4bf", 1.5, 22);
    rim.position.set(0, -1, 4);
    scene.add(hemi, key, fill, rim);

    scene.add(new THREE.GridHelper(12, 16, 0x334155, 0x1e293b));

    const root = new THREE.Group();
    scene.add(root);
    terrainRootRef.current = root;

    updateCam();

    let rafId = 0;
    const loop = () => {
      rafId = requestAnimationFrame(loop);
      renderer.render(scene, camera);
    };
    loop();

    const ro = new ResizeObserver(() => {
      if (!container || !cameraRef.current || !rendererRef.current) return;
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (cw > 0 && ch > 0) {
        cameraRef.current.aspect = cw / ch;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(cw, ch);
      }
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.dispose();
    };
  }, []);

  // Rebuild volumetric SDF mesh when modifier stack / MPD / viewMode changes
  useEffect(() => {
    const root = terrainRootRef.current;
    if (!root) return;

    while (root.children.length > 0) {
      const child = root.children[0];
      root.remove(child);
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

    const built = buildThreeMeshTerrain(spec, { viewMode, showSections });
    root.add(built.group);
    setStats({
      verts: built.vertexCount,
      tris: built.triangleCount,
      sections: built.sectionCount,
      resolution: built.effectiveResolution,
    });
  }, [spec, viewMode, showSections]);

  const selectedMod = useMemo(
    () => spec.modifiers.find((m) => m.id === selectedModId) ?? null,
    [spec.modifiers, selectedModId]
  );

  const handleSelectPreset = (preset: TerrainBasePreset) => {
    const next = createTerrainPreset(preset);
    setSpec(next);
    setSelectedModId(next.modifiers[0]?.id ?? null);
  };

  const handleAddModifier = (kind: TerrainModifierKind, op?: "union" | "subtract") => {
    const id = `mod-${kind}-${Date.now()}`;
    let mod: TerrainModifier;
    if (kind === "noise") {
      mod = {
        id,
        label: lang === "ar" ? "ضوضاء تضاريس" : "Crag Noise",
        enabled: true,
        kind: "noise",
        amplitude: 0.25,
        frequency: 1.25,
        octaves: 3,
      };
    } else if (kind === "boolean_tunnel") {
      mod = {
        id,
        label: lang === "ar" ? "حفر نفق Boolean" : "Tunnel Cut Boolean",
        enabled: true,
        kind: "boolean_tunnel",
        op: "subtract",
        center: [0, 0.9, -2.6],
        end: [0, 0.9, 2.6],
        radius: 0.8,
        smoothness: 0.22,
      };
    } else if (kind === "spline_carve") {
      mod = {
        id,
        label: lang === "ar" ? "مسار نهر Spline" : "River Spline Carve",
        enabled: true,
        kind: "spline_carve",
        depth: 0.45,
        width: 0.85,
        curvature: 0.65,
      };
    } else if (kind === "remesh") {
      mod = {
        id,
        label: lang === "ar" ? "تحسين الشبكة Remesh" : "Adaptive Remesh",
        enabled: true,
        kind: "remesh",
        targetResolution: 32,
      };
    } else {
      mod = {
        id,
        label:
          op === "union"
            ? lang === "ar"
              ? "إضافة صخرة / جزيرة"
              : "Ridge Union Boolean"
            : lang === "ar"
            ? "حفر كهف Boolean"
            : "Cave Sphere Subtract",
        enabled: true,
        kind: "boolean_sphere",
        op: op ?? "subtract",
        center: [(Math.random() - 0.5) * 1.4, 1.1, (Math.random() - 0.5) * 1.0],
        radius: 0.85,
        smoothness: 0.24,
      };
    }

    setSpec((prev) => ({
      ...prev,
      mpd: { ...prev.mpd, compiled: false },
      modifiers: [...prev.modifiers, mod],
    }));
    setSelectedModId(id);
  };

  const updateModifier = (id: string, patch: Partial<TerrainModifier>) => {
    setSpec((prev) => ({
      ...prev,
      mpd: { ...prev.mpd, compiled: false },
      modifiers: prev.modifiers.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  const moveModifier = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    setSpec((prev) => {
      if (target < 0 || target >= prev.modifiers.length) return prev;
      const copy = [...prev.modifiers];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return { ...prev, mpd: { ...prev.mpd, compiled: false }, modifiers: copy };
    });
  };

  const removeModifier = (id: string) => {
    setSpec((prev) => ({
      ...prev,
      mpd: { ...prev.mpd, compiled: false },
      modifiers: prev.modifiers.filter((m) => m.id !== id),
    }));
    if (selectedModId === id) setSelectedModId(null);
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (brushMode !== "orbit") {
      const container = mountRef.current;
      const cam = cameraRef.current;
      const root = terrainRootRef.current;
      if (!container || !cam || !root) return;
      const rect = container.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(ndc, cam);
      const meshes: THREE.Object3D[] = [];
      root.traverse((o) => {
        if (o instanceof THREE.Mesh) meshes.push(o);
      });
      const hits = raycaster.intersectObjects(meshes, false);
      if (hits.length > 0) {
        const pt = hits[0].point;
        const id = `mod-sculpt-${Date.now()}`;
        const op = brushMode === "carve" ? "subtract" : "union";
        const brushMod: TerrainModifier = {
          id,
          label:
            op === "subtract"
              ? lang === "ar"
                ? "نحت حفر (Brush)"
                : "Sculpt Carve"
              : lang === "ar"
              ? "نحت رفع (Brush)"
              : "Sculpt Raise",
          enabled: true,
          kind: "sculpt_brush",
          op,
          center: [Number(pt.x.toFixed(2)), Number(pt.y.toFixed(2)), Number(pt.z.toFixed(2))],
          radius: brushRadius,
          strength: 1.0,
          smoothness: 0.25,
        };
        setSpec((prev) => ({
          ...prev,
          mpd: { ...prev.mpd, compiled: false },
          modifiers: [...prev.modifiers, brushMod],
        }));
        setSelectedModId(id);
      }
      return;
    }

    orbitRef.current.dragging = true;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!orbitRef.current.dragging) return;
    const dx = e.clientX - orbitRef.current.lastX;
    const dy = e.clientY - orbitRef.current.lastY;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
    orbitRef.current.azimuth = (orbitRef.current.azimuth - dx * 0.45) % 360;
    orbitRef.current.elevation = Math.min(78, Math.max(-22, orbitRef.current.elevation + dy * 0.35));
    updateCam();
  };

  const handleCanvasPointerUp = () => {
    orbitRef.current.dragging = false;
  };

  const handleCanvasWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    orbitRef.current.radius = Math.min(13, Math.max(3.6, orbitRef.current.radius + e.deltaY * 0.006));
    updateCam();
  };

  const handleToggleCompile = () => {
    setSpec((prev) => ({
      ...prev,
      mpd: { ...prev.mpd, compiled: !prev.mpd.compiled },
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3">
      <div className="w-full max-w-[1320px] h-[90vh] flex flex-col rounded-xl bg-[#111622] border border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-3 border-b border-slate-800 bg-[#0D111A] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Mountain className="w-4 h-4 text-emerald-400 shrink-0" />
            <h2 className="text-sm font-semibold text-slate-100 truncate">
              {lang === "ar"
                ? "استوديو تضاريس الشبكة الحجمية (UE 5.8 Mesh Terrain)"
                : "UE 5.8 Volumetric Mesh Terrain Studio (Mesh Partition)"}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleCompile}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                spec.mpd.compiled
                  ? "bg-emerald-500/15 border-emerald-500/45 text-emerald-300"
                  : "bg-slate-900 border-slate-700 text-slate-200 hover:border-emerald-500/60"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {spec.mpd.compiled
                  ? lang === "ar"
                    ? "تم تجميع الأقسام"
                    : "Sections Compiled"
                  : lang === "ar"
                  ? "تجميع الأقسام (Build)"
                  : "Compile Sections"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => exportTerrainAsObj(spec)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono rounded-md bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-500 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span>OBJ</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onInjectTerrain(spec, stats.tris);
                onClose();
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
            >
              <Box className="w-3.5 h-3.5" />
              <span>{lang === "ar" ? "حقن في المنظور 3D" : "Inject to Viewport"}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Close Mesh Terrain Studio"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3-Column Body */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {/* Left Panel: Base Presets & Non-Destructive Modifier Stack */}
          <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-slate-800 bg-[#0D111A] p-3.5 overflow-y-auto space-y-4">
            {/* Base Presets */}
            <div className="space-y-2">
              <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                {lang === "ar" ? "القالب الحجمي الأساسي" : "Base Volumetric Shape"}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {PRESET_OPTIONS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectPreset(p.id)}
                    className={`px-2 py-1.5 text-[11px] rounded-md border text-left transition-colors truncate ${
                      spec.mpd.basePreset === p.id
                        ? "bg-emerald-500/15 border-emerald-500/45 text-emerald-200"
                        : "bg-slate-900 border-slate-800 text-slate-300 hover:text-white"
                    }`}
                  >
                    {lang === "ar" ? p.ar : p.en}
                  </button>
                ))}
              </div>
            </div>

            {/* Add Modifiers */}
            <div className="space-y-2">
              <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                {lang === "ar" ? "إضافة معدّل غير تدميري" : "Add Modifier"}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: "+ Noise", run: () => handleAddModifier("noise") },
                  { label: "+ Cave", run: () => handleAddModifier("boolean_sphere", "subtract") },
                  { label: "+ Tunnel", run: () => handleAddModifier("boolean_tunnel", "subtract") },
                  { label: "+ Ridge", run: () => handleAddModifier("boolean_sphere", "union") },
                  { label: "+ Spline", run: () => handleAddModifier("spline_carve") },
                  { label: "+ Remesh", run: () => handleAddModifier("remesh") },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={btn.run}
                    className="px-2 py-1 text-[10px] font-mono rounded bg-slate-900 border border-slate-700 text-cyan-200 hover:border-cyan-400 transition-colors"
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Modifier Stack List */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                {lang === "ar"
                  ? `مكدس المعدّلات (${spec.modifiers.length})`
                  : `Modifier Stack (${spec.modifiers.length})`}
              </div>
              <div className="space-y-1.5">
                {spec.modifiers.map((mod, idx) => (
                  <div
                    key={mod.id}
                    onClick={() => setSelectedModId(mod.id)}
                    className={`flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-md border cursor-pointer transition-colors ${
                      selectedModId === mod.id
                        ? "bg-slate-800/90 border-amber-500/50 text-white"
                        : "bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-xs truncate ${!mod.enabled ? "opacity-45 line-through" : ""}`}
                      >
                        {mod.label}
                      </div>
                      <div className="text-[10px] font-mono text-slate-500">
                        {mod.kind} {mod.op ? `· ${mod.op}` : ""}
                      </div>
                    </div>
                    <div
                      className="flex items-center gap-0.5 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => updateModifier(mod.id, { enabled: !mod.enabled })}
                        className="p-1 text-slate-400 hover:text-cyan-300"
                        title="Toggle modifier"
                      >
                        {mod.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => moveModifier(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                        title="Move up"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveModifier(idx, 1)}
                        disabled={idx === spec.modifiers.length - 1}
                        className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                        title="Move down"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeModifier(mod.id)}
                        className="p-1 text-slate-500 hover:text-rose-400"
                        title="Delete modifier"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Selected Modifier Parameters */}
            {selectedMod && (
              <div className="space-y-2.5 pt-2 border-t border-slate-800">
                <div className="text-[11px] font-mono text-amber-300 truncate">
                  {selectedMod.label}
                </div>

                {selectedMod.kind === "noise" && (
                  <>
                    <label className="block text-[10px] font-mono text-slate-400">
                      Amplitude {(selectedMod.amplitude ?? 0.3).toFixed(2)}
                      <input
                        type="range"
                        min={0.05}
                        max={0.8}
                        step={0.02}
                        value={selectedMod.amplitude ?? 0.3}
                        onChange={(e) =>
                          updateModifier(selectedMod.id, { amplitude: Number(e.target.value) })
                        }
                        className="w-full accent-amber-500 mt-1"
                      />
                    </label>
                    <label className="block text-[10px] font-mono text-slate-400">
                      Frequency {(selectedMod.frequency ?? 0.9).toFixed(2)}
                      <input
                        type="range"
                        min={0.3}
                        max={2.4}
                        step={0.05}
                        value={selectedMod.frequency ?? 0.9}
                        onChange={(e) =>
                          updateModifier(selectedMod.id, { frequency: Number(e.target.value) })
                        }
                        className="w-full accent-amber-500 mt-1"
                      />
                    </label>
                  </>
                )}

                {(selectedMod.kind === "boolean_sphere" ||
                  selectedMod.kind === "boolean_tunnel" ||
                  selectedMod.kind === "sculpt_brush") && (
                  <>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(["subtract", "union"] as const).map((op) => (
                        <button
                          key={op}
                          type="button"
                          onClick={() => updateModifier(selectedMod.id, { op })}
                          className={`py-1 text-[10px] font-mono rounded border capitalize ${
                            (selectedMod.op ?? "subtract") === op
                              ? "bg-cyan-500/20 border-cyan-500/50 text-cyan-200"
                              : "bg-slate-900 border-slate-800 text-slate-400"
                          }`}
                        >
                          {op}
                        </button>
                      ))}
                    </div>
                    <label className="block text-[10px] font-mono text-slate-400">
                      Radius {(selectedMod.radius ?? 0.85).toFixed(2)}
                      <input
                        type="range"
                        min={0.25}
                        max={1.8}
                        step={0.05}
                        value={selectedMod.radius ?? 0.85}
                        onChange={(e) =>
                          updateModifier(selectedMod.id, { radius: Number(e.target.value) })
                        }
                        className="w-full accent-cyan-400 mt-1"
                      />
                    </label>
                    <label className="block text-[10px] font-mono text-slate-400">
                      Position X {(selectedMod.center?.[0] ?? 0).toFixed(2)}
                      <input
                        type="range"
                        min={-2.5}
                        max={2.5}
                        step={0.1}
                        value={selectedMod.center?.[0] ?? 0}
                        onChange={(e) =>
                          updateModifier(selectedMod.id, {
                            center: [
                              Number(e.target.value),
                              selectedMod.center?.[1] ?? 1,
                              selectedMod.center?.[2] ?? 0,
                            ],
                          })
                        }
                        className="w-full accent-amber-500 mt-1"
                      />
                    </label>
                    <label className="block text-[10px] font-mono text-slate-400">
                      Position Y {(selectedMod.center?.[1] ?? 1).toFixed(2)}
                      <input
                        type="range"
                        min={0}
                        max={2.4}
                        step={0.1}
                        value={selectedMod.center?.[1] ?? 1}
                        onChange={(e) =>
                          updateModifier(selectedMod.id, {
                            center: [
                              selectedMod.center?.[0] ?? 0,
                              Number(e.target.value),
                              selectedMod.center?.[2] ?? 0,
                            ],
                          })
                        }
                        className="w-full accent-amber-500 mt-1"
                      />
                    </label>
                  </>
                )}

                {selectedMod.kind === "spline_carve" && (
                  <>
                    <label className="block text-[10px] font-mono text-slate-400">
                      Depth {(selectedMod.depth ?? 0.45).toFixed(2)}
                      <input
                        type="range"
                        min={0.1}
                        max={1.2}
                        step={0.05}
                        value={selectedMod.depth ?? 0.45}
                        onChange={(e) =>
                          updateModifier(selectedMod.id, { depth: Number(e.target.value) })
                        }
                        className="w-full accent-cyan-400 mt-1"
                      />
                    </label>
                    <label className="block text-[10px] font-mono text-slate-400">
                      Width {(selectedMod.width ?? 0.85).toFixed(2)}
                      <input
                        type="range"
                        min={0.3}
                        max={1.8}
                        step={0.05}
                        value={selectedMod.width ?? 0.85}
                        onChange={(e) =>
                          updateModifier(selectedMod.id, { width: Number(e.target.value) })
                        }
                        className="w-full accent-cyan-400 mt-1"
                      />
                    </label>
                  </>
                )}

                {selectedMod.kind === "remesh" && (
                  <label className="block text-[10px] font-mono text-slate-400">
                    Adaptive Resolution {selectedMod.targetResolution ?? 32}³
                    <input
                      type="range"
                      min={16}
                      max={36}
                      step={2}
                      value={selectedMod.targetResolution ?? 32}
                      onChange={(e) =>
                        updateModifier(selectedMod.id, {
                          targetResolution: Number(e.target.value),
                        })
                      }
                      className="w-full accent-emerald-400 mt-1"
                    />
                  </label>
                )}
              </div>
            )}
          </div>

          {/* Center Panel: Live 3D Volumetric Terrain Preview & Raycast Brush */}
          <div className="lg:col-span-6 relative flex flex-col bg-[#090C12] min-h-[300px]">
            {/* Canvas Top Tools */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-slate-800 bg-[#0F141F] z-10">
              <div className="flex items-center gap-1">
                {[
                  { id: "orbit" as const, icon: MousePointer2, label: lang === "ar" ? "تدوير" : "Orbit" },
                  { id: "carve" as const, icon: MinusCircle, label: lang === "ar" ? "حفر كهف" : "Carve" },
                  { id: "raise" as const, icon: PlusCircle, label: lang === "ar" ? "رفع صخر" : "Raise" },
                ].map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => setBrushMode(tool.id)}
                      className={`flex items-center gap-1 px-2.5 py-1 text-[11px] rounded border transition-colors ${
                        brushMode === tool.id
                          ? "bg-amber-500/20 border-amber-500/50 text-amber-200"
                          : "bg-slate-900 border-slate-800 text-slate-300 hover:text-white"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tool.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1">
                {(["material", "weights", "wireframe"] as const).map((vm) => (
                  <button
                    key={vm}
                    type="button"
                    onClick={() => setViewMode(vm)}
                    className={`px-2 py-1 text-[10px] font-mono rounded border capitalize ${
                      viewMode === vm
                        ? "bg-cyan-500/15 border-cyan-500/45 text-cyan-200"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    {vm}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowSections((v) => !v)}
                  className={`flex items-center gap-1 px-2 py-1 text-[10px] font-mono rounded border ${
                    showSections
                      ? "bg-emerald-500/15 border-emerald-500/45 text-emerald-300"
                      : "bg-slate-900 border-slate-800 text-slate-400"
                  }`}
                >
                  <Layers className="w-3 h-3" />
                  <span>Sections</span>
                </button>
              </div>
            </div>

            <div
              ref={mountRef}
              onPointerDown={handleCanvasPointerDown}
              onPointerMove={handleCanvasPointerMove}
              onPointerUp={handleCanvasPointerUp}
              onPointerLeave={handleCanvasPointerUp}
              onWheel={handleCanvasWheel}
              className={`flex-1 min-h-0 select-none ${
                brushMode === "orbit" ? "cursor-grab active:cursor-grabbing" : "cursor-crosshair"
              }`}
            />

            {/* Floating Bottom Telemetry */}
            <div
              dir="ltr"
              className="absolute bottom-3 left-3 right-3 flex items-center justify-between px-3 py-1.5 rounded-md bg-black/65 backdrop-blur-sm border border-white/10 text-[11px] font-mono text-slate-300 pointer-events-none"
            >
              <span>
                {stats.verts.toLocaleString()} verts · {stats.tris.toLocaleString()} tris ·{" "}
                {stats.sections} sections ({stats.resolution}³)
              </span>
              <span className={spec.mpd.compiled ? "text-emerald-400" : "text-amber-300"}>
                {brushMode !== "orbit"
                  ? `Click mesh to ${brushMode} (r=${brushRadius.toFixed(2)})`
                  : spec.mpd.compiled
                  ? "Compiled Runtime Sections"
                  : "Preview Editor Sections"}
              </span>
            </div>
          </div>

          {/* Right Panel: Mesh Partition Definition (MPD) & Weight Channels */}
          <div className="lg:col-span-3 border-t lg:border-t-0 lg:border-l border-slate-800 bg-[#0D111A] p-3.5 overflow-y-auto space-y-4">
            <div className="space-y-2.5">
              <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                {lang === "ar"
                  ? "تعريف تقسيم الشبكة (MPD)"
                  : "Mesh Partition Definition"}
              </div>
              <input
                type="text"
                value={spec.name}
                onChange={(e) => setSpec((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full px-2.5 py-1.5 text-xs font-mono rounded bg-slate-950 border border-slate-700 text-slate-100 focus:outline-none focus:border-amber-500"
              />
              <label className="block text-[10px] font-mono text-slate-400">
                {lang === "ar" ? "دقة الشبكة الأساسية" : "Base Voxel Resolution"}{" "}
                {spec.mpd.baseResolution}³
                <input
                  type="range"
                  min={16}
                  max={34}
                  step={2}
                  value={spec.mpd.baseResolution}
                  onChange={(e) =>
                    setSpec((prev) => ({
                      ...prev,
                      mpd: {
                        ...prev.mpd,
                        baseResolution: Number(e.target.value),
                        compiled: false,
                      },
                    }))
                  }
                  className="w-full accent-emerald-400 mt-1"
                />
              </label>

              <label className="block text-[10px] font-mono text-slate-400">
                {lang === "ar" ? "تقسيم الأقسام (Grid)" : "World Partition Grid"}{" "}
                {spec.mpd.sectionGrid}×{spec.mpd.sectionGrid}
                <input
                  type="range"
                  min={1}
                  max={4}
                  step={1}
                  value={spec.mpd.sectionGrid}
                  onChange={(e) =>
                    setSpec((prev) => ({
                      ...prev,
                      mpd: { ...prev.mpd, sectionGrid: Number(e.target.value) },
                    }))
                  }
                  className="w-full accent-amber-500 mt-1"
                />
              </label>

              <label className="block text-[10px] font-mono text-slate-400">
                {lang === "ar" ? "حجم فرشاة النحت" : "Sculpt Brush Radius"}{" "}
                {brushRadius.toFixed(2)}
                <input
                  type="range"
                  min={0.35}
                  max={1.5}
                  step={0.05}
                  value={brushRadius}
                  onChange={(e) => setBrushRadius(Number(e.target.value))}
                  className="w-full accent-cyan-400 mt-1"
                />
              </label>
            </div>

            {/* Weight Channels */}
            <div className="space-y-2 border-t border-slate-800 pt-3">
              <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                {lang === "ar"
                  ? "قنوات أوزان المواد (Triplanar)"
                  : "Triplanar Weight Channels"}
              </div>
              <div className="space-y-2">
                {spec.mpd.channels.map((ch) => (
                  <div
                    key={ch.id}
                    className="flex items-center justify-between gap-2 p-2 rounded-md bg-slate-900 border border-slate-800"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <input
                        type="color"
                        value={ch.color}
                        onChange={(e) =>
                          setSpec((prev) => ({
                            ...prev,
                            mpd: {
                              ...prev.mpd,
                              channels: prev.mpd.channels.map((item) =>
                                item.id === ch.id ? { ...item, color: e.target.value } : item
                              ),
                            },
                          }))
                        }
                        className="w-5 h-5 rounded border-0 bg-transparent cursor-pointer shrink-0"
                      />
                      <span className="text-xs text-slate-200 truncate">{ch.name}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500">{ch.id}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2 border-t border-slate-800 pt-3">
              {onSaveTerrainAsset && (
                <button
                  type="button"
                  onClick={() => onSaveTerrainAsset(spec, stats.tris)}
                  className="w-full py-2 text-xs font-medium rounded-md bg-slate-900 border border-slate-700 text-slate-200 hover:border-emerald-400 transition-colors"
                >
                  {lang === "ar" ? "حفظ في مكتبة الأصول" : "Save to Asset Library"}
                </button>
              )}
              <p className="text-[11px] leading-relaxed text-slate-500">
                {lang === "ar"
                  ? "يتيح نظام Mesh Terrain نحت الكهوف، الأنفاق، الأقواس، والجزر العائمة مباشرة على شبكة ثلاثية الأبعاد حقيقية بدلاً من خريطة الارتفاع ثنائية الأبعاد."
                  : "Replaces 2.5D heightfields with true volumetric 3D triangle meshes supporting caves, tunnels, overhangs, arches, and floating islands."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
