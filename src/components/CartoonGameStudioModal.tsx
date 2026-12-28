import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  ArrowDown,
  ArrowUp,
  Camera,
  Car,
  ChevronDown,
  ChevronUp,
  Copy,
  Crown,
  Download,
  Gamepad2,
  Layers,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  CameraSnapshot,
  Language,
  PartyActorHud,
  PartyGameGenre,
  PartyThemePreset,
  RaceStageConfig,
  RaceStageTemplate,
} from "../types";
import {
  createDefaultRaceStages,
  createStageFromTemplate,
  STAGE_TEMPLATES,
} from "../utils/gameExporters";
import { PartyExportModal } from "./PartyExportModal";

interface CartoonGameStudioModalProps {
  lang: Language;
  onClose: () => void;
  onCaptureFrame: (
    dataUrl: string,
    camera: CameraSnapshot,
    title: string
  ) => void;
}

const THEMES: Record<
  PartyThemePreset,
  { label: string; labelAr: string; sky: string; floor: string; wall: string; accent: string }
> = {
  sunny_toybox: {
    label: "Sunny Toybox",
    labelAr: "ألعاب مشمسة",
    sky: "#7dd3fc",
    floor: "#fef08a",
    wall: "#fb7185",
    accent: "#38bdf8",
  },
  neon_arcade: {
    label: "Neon Arcade",
    labelAr: "أركيد نيون",
    sky: "#1e1b4b",
    floor: "#1e293b",
    wall: "#a855f7",
    accent: "#22d3ee",
  },
  space_pastel: {
    label: "Space Pastel",
    labelAr: "فضاء باستيل",
    sky: "#1e293b",
    floor: "#cbd5e1",
    wall: "#64748b",
    accent: "#f43f5e",
  },
  forest_meadow: {
    label: "Forest Meadow",
    labelAr: "مرج الغابة",
    sky: "#86efac",
    floor: "#4ade80",
    wall: "#15803d",
    accent: "#fbbf24",
  },
};

const ACTOR_COLORS = [
  "#38bdf8",
  "#f43f5e",
  "#fbbf24",
  "#34d399",
  "#a855f7",
  "#fb923c",
  "#f472b6",
  "#22d3ee",
];

function makeToonGrad(): THREE.DataTexture {
  const data = new Uint8Array([120, 120, 120, 255, 195, 195, 195, 255, 255, 255, 255, 255]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

function getRoomName(x: number, z: number): string {
  if (z < -2.2 && x < -2.0) return "Reactor";
  if (z < -2.2 && x > 2.0) return "Navigation";
  if (z > 2.2 && x < -2.0) return "Electrical";
  if (z > 2.2 && x > 2.0) return "MedBay";
  return "Cafeteria";
}

interface SimActor {
  id: string;
  name: string;
  color: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  yaw: number;
  hp: number;
  shield: number;
  score: number;
  alive: boolean;
  isPlayer: boolean;
  isImposter: boolean;
  hasWeapon: boolean;
  cooldown: number;
  respawnTimer: number;
  aiTargetX: number;
  aiTargetZ: number;
  group: THREE.Group;
  bodyMat: THREE.MeshToonMaterial;
  room: string;
  checkpointX: number;
  checkpointY: number;
  checkpointZ: number;
  checkpointStage: number;
  stage: number;
  progressPct: number;
  rank: number;
  laneOffset: number;
}

interface SimHazard {
  id: string;
  kind:
    | "sweeper"
    | "bumper"
    | "boost"
    | "crate"
    | "task"
    | "tree"
    | "health"
    | "hammer"
    | "slider"
    | "falltile";
  x: number;
  y: number;
  z: number;
  baseX: number;
  baseY: number;
  radius: number;
  phase: number;
  speedMul: number;
  span: number;
  active: boolean;
  cooldown: number;
  shakeTimer: number;
  dropped: boolean;
  respawnDelay: number;
  mesh: THREE.Object3D;
  pivot?: THREE.Object3D;
}

interface CompiledSegment {
  stageIndex: number; // 1-based
  config: RaceStageConfig;
  zStart: number; // higher Z (nearer start)
  zEnd: number;   // lower Z (nearer finish)
  yBase: number;
  width: number;
  tileZoneStart?: number;
  tileZoneEnd?: number;
  checkpointZ: number;
}

interface CompiledRamp {
  stageIndex: number;
  zStart: number;
  zEnd: number;
  yStart: number;
  yEnd: number;
  width: number;
  color: string;
}

interface CompiledCourse {
  startZ: number;
  finishZ: number;
  finishY: number;
  totalLen: number;
  segments: CompiledSegment[];
  ramps: CompiledRamp[];
}

const RAMP_COLORS = ["#fb923c", "#c084fc", "#facc15", "#38bdf8", "#4ade80"];

function compileRaceCourse(rawStages: RaceStageConfig[]): CompiledCourse {
  const stages = rawStages.length > 0 ? rawStages : createDefaultRaceStages();
  const segments: CompiledSegment[] = [];
  const ramps: CompiledRamp[] = [];

  let cursorZ = 14.0;
  let cursorY = 0;

  stages.forEach((st, idx) => {
    const elevStep = idx === 0 ? 0 : Math.max(0.4, Math.min(2.8, st.elevationStep || 1.4));
    if (idx > 0) {
      const rampLen = Math.max(6.0, elevStep * 4.8);
      const nextY = cursorY + elevStep;
      ramps.push({
        stageIndex: idx,
        zStart: cursorZ,
        zEnd: cursorZ - rampLen,
        yStart: cursorY,
        yEnd: nextY,
        width: Math.max(8.5, Math.min(stages[idx - 1].width, st.width) - 1.4),
        color: RAMP_COLORS[(idx - 1) % RAMP_COLORS.length],
      });
      cursorZ -= rampLen;
      cursorY = nextY;
    }

    const segLen = Math.max(16, Math.min(38, st.length || 24));
    const segW = Math.max(9.5, Math.min(16, st.width || 13));
    const zStart = cursorZ;
    const zEnd = cursorZ - segLen;
    const tileZoneStart = st.hasFallTiles ? zStart - 4.4 : undefined;
    const tileZoneEnd = st.hasFallTiles ? zEnd + 4.4 : undefined;

    segments.push({
      stageIndex: idx + 1,
      config: st,
      zStart,
      zEnd,
      yBase: cursorY,
      width: segW,
      tileZoneStart,
      tileZoneEnd,
      checkpointZ: zStart - 1.6,
    });

    cursorZ = zEnd;
  });

  const last = segments[segments.length - 1];
  const startZ = 10.5;
  const finishZ = last.zEnd + 4.5;
  return {
    startZ,
    finishZ,
    finishY: last.yBase,
    totalLen: Math.max(10, startZ - finishZ),
    segments,
    ramps,
  };
}

function sampleCompiledCourse(
  x: number,
  z: number,
  course: CompiledCourse,
  hazards: SimHazard[]
): { groundY: number | null; stage: number; onTile?: SimHazard } {
  for (const seg of course.segments) {
    if (z <= seg.zStart + 0.15 && z >= seg.zEnd - 0.15) {
      const halfW = seg.width / 2;
      if (
        seg.config.hasFallTiles &&
        seg.tileZoneStart !== undefined &&
        seg.tileZoneEnd !== undefined &&
        z < seg.tileZoneStart &&
        z > seg.tileZoneEnd
      ) {
        for (const h of hazards) {
          if (h.kind !== "falltile" || h.dropped) continue;
          if (Math.abs(x - h.x) <= 1.72 && Math.abs(z - h.z) <= 1.72) {
            return { groundY: h.baseY, stage: seg.stageIndex, onTile: h };
          }
        }
        return { groundY: null, stage: seg.stageIndex };
      }
      if (Math.abs(x) <= halfW + 0.05) {
        return { groundY: seg.yBase, stage: seg.stageIndex };
      }
      return { groundY: null, stage: seg.stageIndex };
    }
  }

  for (const r of course.ramps) {
    if (z < r.zStart + 0.15 && z >= r.zEnd - 0.15) {
      const t = Math.max(0, Math.min(1, (r.zStart - z) / (r.zStart - r.zEnd)));
      if (Math.abs(x) <= r.width / 2 + 0.25) {
        return { groundY: r.yStart + t * (r.yEnd - r.yStart), stage: r.stageIndex };
      }
      return { groundY: null, stage: r.stageIndex };
    }
  }

  return { groundY: null, stage: z < course.finishZ ? course.segments.length : 1 };
}

function getCompiledBaseY(z: number, course: CompiledCourse): number {
  for (const seg of course.segments) {
    if (z <= seg.zStart && z >= seg.zEnd) return seg.yBase;
  }
  for (const r of course.ramps) {
    if (z <= r.zStart && z >= r.zEnd) {
      const t = (r.zStart - z) / (r.zStart - r.zEnd);
      return r.yStart + t * (r.yEnd - r.yStart);
    }
  }
  return z < course.finishZ ? course.finishY : 0;
}

interface Projectile {
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  ownerId: string;
  color: string;
  life: number;
  mesh: THREE.Mesh;
}

export function CartoonGameStudioModal({
  lang,
  onClose,
  onCaptureFrame,
}: CartoonGameStudioModalProps) {
  const isAr = lang === "ar";
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [genre, setGenre] = useState<PartyGameGenre>("fall_obstacle");
  const [theme, setTheme] = useState<PartyThemePreset>("sunny_toybox");
  const [botCount, setBotCount] = useState(5);
  const [gameSpeed, setGameSpeed] = useState(1.0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [matchKey, setMatchKey] = useState(0);

  const [actorsHud, setActorsHud] = useState<PartyActorHud[]>([]);
  const [winner, setWinner] = useState<string | null>(null);
  const [roundNumber, setRoundNumber] = useState(1);
  const [roundBanner, setRoundBanner] = useState<string | null>(null);
  const [playerStage, setPlayerStage] = useState(1);
  const [playerProgressPct, setPlayerProgressPct] = useState(0);
  const [playerRank, setPlayerRank] = useState(1);
  const [tasksDone, setTasksDone] = useState(0);
  const [tasksTotal, setTasksTotal] = useState(5);
  const [stormRadius, setStormRadius] = useState(13.5);
  const [showMeetingModal, setShowMeetingModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [eventLog, setEventLog] = useState<string[]>([]);

  const [raceStages, setRaceStages] = useState<RaceStageConfig[]>(() =>
    createDefaultRaceStages()
  );
  const [expandedStageId, setExpandedStageId] = useState<string | null>(null);
  const [newStageTemplate, setNewStageTemplate] =
    useState<RaceStageTemplate>("chaos_mix");

  const stagesSignature = JSON.stringify(raceStages);

  const handleAddStage = () => {
    setRaceStages((prev) => {
      if (prev.length >= 10) return prev;
      const next = createStageFromTemplate(newStageTemplate, prev.length);
      setExpandedStageId(next.id);
      return [...prev, next];
    });
  };

  const handleUpdateStage = (id: string, patch: Partial<RaceStageConfig>) => {
    setRaceStages((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
  };

  const handleApplyStageTemplate = (id: string, tpl: RaceStageTemplate) => {
    const base = STAGE_TEMPLATES[tpl];
    setRaceStages((prev) =>
      prev.map((s, idx) =>
        s.id === id
          ? {
              ...s,
              template: tpl,
              name: base.name,
              nameAr: base.nameAr,
              color: base.color,
              length: base.length,
              width: base.width,
              elevationStep: idx === 0 ? 0 : base.elevationStep,
              speedMultiplier: base.speedMultiplier,
              hasFallTiles: base.hasFallTiles,
              sweepers: base.sweepers,
              hammers: base.hammers,
              sliders: base.sliders,
              bumpers: base.bumpers,
              boosts: base.boosts,
            }
          : s
      )
    );
  };

  const handleMoveStage = (idx: number, dir: -1 | 1) => {
    setRaceStages((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const handleDuplicateStage = (idx: number) => {
    setRaceStages((prev) => {
      if (prev.length >= 10) return prev;
      const src = prev[idx];
      const dup: RaceStageConfig = {
        ...src,
        id: `stage-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: `${src.name} +`,
        nameAr: `${src.nameAr} +`,
      };
      const copy = [...prev];
      copy.splice(idx + 1, 0, dup);
      return copy;
    });
  };

  const handleDeleteStage = (id: string) => {
    setRaceStages((prev) => (prev.length <= 1 ? prev : prev.filter((s) => s.id !== id)));
  };

  const keysRef = useRef<Record<string, boolean>>({});
  const stateRef = useRef({
    genre,
    theme,
    botCount,
    gameSpeed,
    isPlaying,
    showMeetingModal,
  });

  useEffect(() => {
    stateRef.current = { genre, theme, botCount, gameSpeed, isPlaying, showMeetingModal };
  }, [genre, theme, botCount, gameSpeed, isPlaying, showMeetingModal]);

  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const spawnHazardRef = useRef<((kind: SimHazard["kind"]) => void) | null>(null);
  const castVoteRef = useRef<((suspectId: string) => void) | null>(null);
  const doPlayerActionRef = useRef<(() => void) | null>(null);
  const advanceRoundRef = useRef<(() => void) | null>(null);

  const handleSelectGenre = (g: PartyGameGenre) => {
    setGenre(g);
    setWinner(null);
    setShowMeetingModal(false);
    if (g === "fall_obstacle") setTheme("sunny_toybox");
    else if (g === "kart_arena") setTheme("neon_arcade");
    else if (g === "social_deduction") setTheme("space_pastel");
    else setTheme("forest_meadow");
    setMatchKey((k) => k + 1);
  };

  // Global keyboard bindings for playable 3D game control
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
        e.preventDefault();
      }
      keysRef.current[k] = true;
      if (k === " ") doPlayerActionRef.current?.();
      if (k === "e" && stateRef.current.genre === "social_deduction") {
        setShowMeetingModal((v) => !v);
      }
    };
    const onUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, []);

  // Main Three.js playable 3D arena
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

    const t = THEMES[theme];
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(t.sky);
    scene.fog = new THREE.FogExp2(t.sky, genre === "fall_obstacle" ? 0.0052 : 0.018);
    sceneRef.current = scene;

    const w = container.clientWidth || 760;
    const h = container.clientHeight || 520;
    const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, genre === "fall_obstacle" ? 280 : 120);
    camera.position.set(0, genre === "fall_obstacle" ? 11.2 : 12.5, genre === "fall_obstacle" ? 23.5 : 16.5);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      preserveDrawingBuffer: true,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const grad = makeToonGrad();
    const outlineMat = new THREE.MeshBasicMaterial({ color: 0x111827, side: THREE.BackSide });

    const hemi = new THREE.HemisphereLight(0xffffff, 0x64748b, 1.0);
    const sun = new THREE.DirectionalLight(0xfffbeb, 1.25);
    sun.position.set(8, 16, 10);
    scene.add(hemi, sun);

    const addOutlined = (parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material) => {
      const mesh = new THREE.Mesh(geo, mat);
      const hull = new THREE.Mesh(geo, outlineMat);
      hull.scale.setScalar(1.06);
      mesh.add(hull);
      parent.add(mesh);
      return mesh;
    };

    // Genre-specific 3D arenas
    let stormRingMesh: THREE.Mesh | null = null;
    let finishCrownMesh: THREE.Mesh | null = null;
    const checkpointBeacons: THREE.Mesh[] = [];
    let currentStormR = 13.5;
    let matchTasksDone = 0;
    const matchTasksTotal = 5;
    let matchWinner: string | null = null;
    let currentRound = 1;
    let intermissionTimer = 0;
    const compiledCourse = compileRaceCourse(raceStages);
    const localLog: string[] = [];
    const pushEvent = (msg: string) => {
      localLog.unshift(msg);
      if (localLog.length > 9) localLog.pop();
    };
    pushEvent(
      genre === "fall_obstacle"
        ? isAr
          ? `انطلاق الجولة 1! ${compiledCourse.segments.length} مستويات متواصلة حتى قمة التاج!`
          : `Round 1 GO! Conquer ${compiledCourse.segments.length} custom stages to the Crown!`
        : genre === "kart_arena"
        ? "Kart Clash started! Smash 5 KOs with rockets!"
        : genre === "social_deduction"
        ? "Star Crew online! Finish tasks or spot the Imposter!"
        : "Wild Royale dropped! Outlast everyone inside the storm!"
    );
    setRoundNumber(1);
    setRoundBanner(null);
    setPlayerStage(1);
    setPlayerProgressPct(0);
    setPlayerRank(1);
    setTasksDone(0);
    setTasksTotal(matchTasksTotal);
    setStormRadius(currentStormR);
    setWinner(null);
    setEventLog([...localLog]);

    const floorMat = new THREE.MeshToonMaterial({ color: t.floor, gradientMap: grad });
    const wallMat = new THREE.MeshToonMaterial({ color: t.wall, gradientMap: grad });
    const accentMat = new THREE.MeshToonMaterial({ color: t.accent, gradientMap: grad });

    const buildGateArch = (zPos: number, yBase: number, halfWidth: number, colorHex: string, isFinish = false) => {
      const gateMat = new THREE.MeshToonMaterial({ color: colorHex, gradientMap: grad });
      const archL = addOutlined(scene, new THREE.BoxGeometry(0.65, isFinish ? 4.8 : 3.2, 0.65), gateMat);
      archL.position.set(-halfWidth, yBase + (isFinish ? 2.4 : 1.6), zPos);
      const archR = addOutlined(scene, new THREE.BoxGeometry(0.65, isFinish ? 4.8 : 3.2, 0.65), gateMat);
      archR.position.set(halfWidth, yBase + (isFinish ? 2.4 : 1.6), zPos);
      const archTop = addOutlined(
        scene,
        new THREE.BoxGeometry(halfWidth * 2 + 1.1, isFinish ? 0.95 : 0.6, 0.8),
        isFinish ? new THREE.MeshToonMaterial({ color: "#fbbf24", gradientMap: grad }) : gateMat
      );
      archTop.position.set(0, yBase + (isFinish ? 4.9 : 3.35), zPos);
      if (!isFinish) {
        const beacon = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.45, 0),
          new THREE.MeshBasicMaterial({ color: colorHex })
        );
        beacon.position.set(0, yBase + 4.3, zPos);
        scene.add(beacon);
        checkpointBeacons.push(beacon);
      }
    };

    const addSlopedRamp = (zStart: number, zEnd: number, yStart: number, yEnd: number, width: number, colorHex: string) => {
      const dz = zStart - zEnd; // positive length
      const dy = yEnd - yStart;
      const len = Math.hypot(dz, dy);
      const angle = Math.atan2(dy, dz);
      const rMat = new THREE.MeshToonMaterial({ color: colorHex, gradientMap: grad });
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(width, 0.6, len + 0.3), rMat);
      ramp.position.set(0, (yStart + yEnd) * 0.5 - 0.3, (zStart + zEnd) * 0.5);
      ramp.rotation.x = angle;
      scene.add(ramp);
      // Striped chevrons on ramp
      const chevMat = new THREE.MeshBasicMaterial({ color: "#ffffff" });
      for (let i = 0; i < 3; i++) {
        const f = (i + 0.5) / 3;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(width * 0.55, 0.08, 0.38), chevMat);
        bar.position.set(0, yStart + dy * f + 0.04, zStart - dz * f);
        bar.rotation.x = angle;
        scene.add(bar);
      }
      // Ramp side bumpers
      for (const sx of [-width * 0.5 - 0.22, width * 0.5 + 0.22]) {
        const rRail = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.45, len + 0.2), wallMat);
        rRail.position.set(sx, (yStart + yEnd) * 0.5 + 0.12, (zStart + zEnd) * 0.5);
        rRail.rotation.x = angle;
        scene.add(rRail);
      }
    };

    if (genre === "fall_obstacle") {
      const cpColors = ["#38bdf8", "#22d3ee", "#34d399", "#f472b6", "#fbbf24", "#a78bfa"];
      // Build every dynamic stage segment from compiledCourse
      compiledCourse.segments.forEach((seg, idx) => {
        const segLen = seg.zStart - seg.zEnd;
        const segMidZ = (seg.zStart + seg.zEnd) * 0.5;
        const segColor = theme === "sunny_toybox" ? seg.config.color : idx % 2 === 0 ? t.floor : seg.config.color;
        const segMat = new THREE.MeshToonMaterial({ color: segColor, gradientMap: grad });

        if (seg.config.hasFallTiles && seg.tileZoneStart !== undefined && seg.tileZoneEnd !== undefined) {
          // Solid entry & exit strips around falling-tile bridge
          const entryLen = seg.zStart - seg.tileZoneStart;
          const exitLen = seg.tileZoneEnd - seg.zEnd;
          const entry = new THREE.Mesh(new THREE.BoxGeometry(seg.width, 1.0, entryLen), segMat);
          entry.position.set(0, seg.yBase - 0.5, seg.zStart - entryLen * 0.5);
          scene.add(entry);
          const exit = new THREE.Mesh(new THREE.BoxGeometry(seg.width, 1.0, exitLen), segMat);
          exit.position.set(0, seg.yBase - 0.5, seg.zEnd + exitLen * 0.5);
          scene.add(exit);
        } else {
          const deck = new THREE.Mesh(new THREE.BoxGeometry(seg.width, 1.1, segLen), segMat);
          deck.position.set(0, seg.yBase - 0.55, segMidZ);
          scene.add(deck);
          const railMat = idx === compiledCourse.segments.length - 1
            ? new THREE.MeshToonMaterial({ color: "#fbbf24", gradientMap: grad })
            : idx % 2 === 0 ? wallMat : accentMat;
          for (const sx of [-seg.width / 2 - 0.22, seg.width / 2 + 0.22]) {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.7, segLen), railMat);
            rail.position.set(sx, seg.yBase + 0.35, segMidZ);
            scene.add(rail);
          }
          // Decorative lane stripes on Stage 1
          if (idx === 0) {
            for (const lx of [-3.2, 0, 3.2]) {
              const stripe = new THREE.Mesh(
                new THREE.BoxGeometry(0.22, 0.04, segLen - 4),
                new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.45 })
              );
              stripe.position.set(lx, seg.yBase + 0.02, segMidZ - 0.8);
              scene.add(stripe);
            }
          }
        }

        // Start Gate on Stage 1, Checkpoint Gates on subsequent stages
        if (idx === 0) {
          buildGateArch(seg.zStart - 1.2, seg.yBase, seg.width / 2 - 0.7, "#38bdf8", false);
          const startStrip = new THREE.Mesh(
            new THREE.BoxGeometry(seg.width - 0.8, 0.06, 0.75),
            new THREE.MeshBasicMaterial({ color: "#ffffff" })
          );
          startStrip.position.set(0, seg.yBase + 0.02, seg.zStart - 2.4);
          scene.add(startStrip);
        } else {
          buildGateArch(
            seg.checkpointZ,
            seg.yBase,
            seg.width / 2 - 0.7,
            cpColors[idx % cpColors.length],
            false
          );
        }

        // Under-bridge support columns
        for (const sx of [-seg.width / 2 + 1.4, seg.width / 2 - 1.4]) {
          const col = new THREE.Mesh(
            new THREE.CylinderGeometry(0.6, 0.85, 16, 10),
            new THREE.MeshToonMaterial({ color: "#e2e8f0", gradientMap: grad })
          );
          col.position.set(sx, seg.yBase - 8.5, segMidZ);
          scene.add(col);
        }
      });

      // Build connecting sloped ramps between stages
      for (const r of compiledCourse.ramps) {
        addSlopedRamp(r.zStart, r.zEnd, r.yStart, r.yEnd, r.width, r.color);
      }

      // Grand Finish Arch & Giant Golden Crown on final stage summit
      const lastSeg = compiledCourse.segments[compiledCourse.segments.length - 1];
      buildGateArch(
        compiledCourse.finishZ - 0.8,
        compiledCourse.finishY,
        Math.min(5.6, lastSeg.width / 2 - 0.8),
        "#fbbf24",
        true
      );
      const finishLine = new THREE.Mesh(
        new THREE.BoxGeometry(lastSeg.width - 1.2, 0.08, 1.1),
        new THREE.MeshBasicMaterial({ color: "#fde047" })
      );
      finishLine.position.set(0, compiledCourse.finishY + 0.04, compiledCourse.finishZ);
      scene.add(finishLine);

      finishCrownMesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.18, 0),
        new THREE.MeshToonMaterial({
          color: "#fde047",
          emissive: "#f59e0b",
          emissiveIntensity: 0.35,
          gradientMap: grad,
        })
      );
      finishCrownMesh.position.set(0, compiledCourse.finishY + 2.0, compiledCourse.finishZ - 0.6);
      scene.add(finishCrownMesh);

      // Scenic clouds & floating sky pillars spanning full dynamic course length
      const cloudMat = new THREE.MeshToonMaterial({ color: "#ffffff", gradientMap: grad });
      const pillarColors = ["#f472b6", "#38bdf8", "#a855f7", "#34d399", "#fbbf24"];
      const decorCount = Math.min(36, Math.max(14, Math.ceil((compiledCourse.totalLen + 20) / 8.5)));
      for (let i = 0; i < decorCount; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const cz = 14 - i * 8.5;
        const cy = getCompiledBaseY(cz, compiledCourse);
        const pillar = new THREE.Mesh(
          new THREE.CylinderGeometry(1.4, 2.1, 16 + (i % 3) * 4, 8),
          new THREE.MeshToonMaterial({
            color: pillarColors[i % pillarColors.length],
            gradientMap: grad,
          })
        );
        pillar.position.set(side * (15 + (i % 3) * 5.2), cy - 8.5 + (i % 2) * 3.5, cz);
        scene.add(pillar);

        const cloud = new THREE.Group();
        for (const [px, py, pz, pr] of [
          [0, 0, 0, 2.1],
          [-1.6, -0.3, 0.2, 1.5],
          [1.7, -0.2, -0.2, 1.6],
        ]) {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(pr, 10, 8), cloudMat);
          puff.position.set(px, py, pz);
          cloud.add(puff);
        }
        cloud.position.set(side * (17 + (i % 4) * 6), cy + 5.5 + (i % 3) * 2.5, cz - 2);
        scene.add(cloud);
      }
    } else if (genre === "kart_arena") {
      // Walled Battle Kart Arena (20 x 20)
      const floor = new THREE.Mesh(new THREE.BoxGeometry(22, 0.6, 22), floorMat);
      floor.position.y = -0.3;
      scene.add(floor);
      const grid = new THREE.GridHelper(21, 12, 0x38bdf8, 0x334155);
      grid.position.y = 0.02;
      scene.add(grid);
      for (const [wx, wz, sx, sz] of [
        [0, -10.8, 22, 0.8],
        [0, 10.8, 22, 0.8],
        [-10.8, 0, 0.8, 22],
        [10.8, 0, 0.8, 22],
      ]) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(sx, 1.6, sz), wallMat);
        wall.position.set(wx, 0.8, wz);
        scene.add(wall);
      }
      // Center block divider
      const centerBlock = addOutlined(scene, new THREE.BoxGeometry(3.2, 1.2, 3.2), wallMat);
      centerBlock.position.set(0, 0.6, 0);
    } else if (genre === "social_deduction") {
      // Spaceship deck with Cafeteria Emergency table & room dividers
      const deck = new THREE.Mesh(new THREE.BoxGeometry(22, 0.5, 18), floorMat);
      deck.position.y = -0.25;
      scene.add(deck);
      // Cafeteria center table + red emergency button
      const table = addOutlined(
        scene,
        new THREE.CylinderGeometry(1.8, 1.9, 0.65, 20),
        new THREE.MeshToonMaterial({ color: "#475569", gradientMap: grad })
      );
      table.position.set(0, 0.32, 0);
      const btn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.5, 0.25, 16),
        new THREE.MeshBasicMaterial({ color: "#ef4444" })
      );
      btn.position.set(0, 0.72, 0);
      scene.add(btn);
      // Room divider walls with wide doorways
      const divPositions: [number, number, number, number][] = [
        [-5.2, -2.2, 5.2, 0.4],
        [5.2, -2.2, 5.2, 0.4],
        [-5.2, 2.2, 5.2, 0.4],
        [5.2, 2.2, 5.2, 0.4],
      ];
      for (const [wx, wz, sx, sz] of divPositions) {
        const wMesh = new THREE.Mesh(new THREE.BoxGeometry(sx, 1.35, sz), wallMat);
        wMesh.position.set(wx, 0.67, wz);
        scene.add(wMesh);
      }
    } else {
      // Wild Royale cartoon island + shrinking storm cylinder
      const island = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 15.6, 0.8, 42), floorMat);
      island.position.y = -0.4;
      scene.add(island);
      const ocean = new THREE.Mesh(
        new THREE.CircleGeometry(36, 40),
        new THREE.MeshBasicMaterial({ color: "#0ea5e9" })
      );
      ocean.rotation.x = -Math.PI / 2;
      ocean.position.y = -0.7;
      scene.add(ocean);
      stormRingMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(currentStormR, currentStormR, 4.5, 48, 1, true),
        new THREE.MeshBasicMaterial({
          color: "#a855f7",
          transparent: true,
          opacity: 0.34,
          side: THREE.DoubleSide,
        })
      );
      stormRingMesh.position.y = 2.0;
      scene.add(stormRingMesh);
    }

    // Build cartoon actors (Bean, Kart, Crewmate, or Animal!)
    const actors: SimActor[] = [];
    const buildActorMesh = (colorHex: string, isPlayer: boolean) => {
      const group = new THREE.Group();
      const bodyMat = new THREE.MeshToonMaterial({ color: colorHex, gradientMap: grad });

      if (genre === "kart_arena") {
        // Composite 3D Cartoon Kart
        const chassis = addOutlined(group, new THREE.BoxGeometry(1.25, 0.42, 1.85), bodyMat);
        chassis.position.y = 0.42;
        const wheelMat = new THREE.MeshToonMaterial({ color: "#18181b", gradientMap: grad });
        for (const [wx, wz] of [
          [-0.68, 0.56],
          [0.68, 0.56],
          [-0.68, -0.56],
          [0.68, -0.56],
        ]) {
          const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 12), wheelMat);
          wh.rotation.z = Math.PI / 2;
          wh.position.set(wx, 0.28, wz);
          group.add(wh);
        }
        const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 0.32), new THREE.MeshBasicMaterial({ color: "#fbbf24" }));
        spoiler.position.set(0, 0.85, -0.82);
        group.add(spoiler);
        const head = addOutlined(group, new THREE.SphereGeometry(0.36, 12, 10), new THREE.MeshToonMaterial({ color: "#fef3c7", gradientMap: grad }));
        head.position.set(0, 0.96, -0.05);
      } else if (genre === "social_deduction") {
        // Crewmate bean + cyan glass visor + backpack
        const body = addOutlined(group, new THREE.CapsuleGeometry(0.42, 0.65, 8, 12), bodyMat);
        body.position.y = 0.72;
        const visor = new THREE.Mesh(
          new THREE.BoxGeometry(0.56, 0.3, 0.26),
          new THREE.MeshToonMaterial({ color: "#7dd3fc", gradientMap: grad })
        );
        visor.position.set(0, 0.92, 0.36);
        const pack = addOutlined(group, new THREE.BoxGeometry(0.44, 0.55, 0.28), bodyMat);
        pack.position.set(0, 0.72, -0.4);
        group.add(visor);
      } else if (genre === "animal_royale") {
        // Cute cartoon animal with round ears + bandana
        const body = addOutlined(group, new THREE.CapsuleGeometry(0.4, 0.6, 8, 12), bodyMat);
        body.position.y = 0.68;
        const lEar = addOutlined(group, new THREE.ConeGeometry(0.18, 0.42, 8), bodyMat);
        lEar.position.set(-0.24, 1.35, 0);
        const rEar = addOutlined(group, new THREE.ConeGeometry(0.18, 0.42, 8), bodyMat);
        rEar.position.set(0.24, 1.35, 0);
        const gun = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.14, 0.72),
          new THREE.MeshBasicMaterial({ color: "#1e293b" })
        );
        gun.position.set(0.36, 0.72, 0.45);
        group.add(gun);
      } else {
        // Fall Guys bouncy bean with cute faceplate
        const body = addOutlined(group, new THREE.CapsuleGeometry(0.44, 0.72, 8, 14), bodyMat);
        body.position.y = 0.78;
        const face = new THREE.Mesh(
          new THREE.PlaneGeometry(0.52, 0.36),
          new THREE.MeshBasicMaterial({ color: "#ffffff" })
        );
        face.position.set(0, 0.98, 0.45);
        group.add(face);
      }

      if (isPlayer) {
        const marker = new THREE.Mesh(
          new THREE.RingGeometry(0.62, 0.8, 24),
          new THREE.MeshBasicMaterial({ color: "#fbbf24", side: THREE.DoubleSide })
        );
        marker.rotation.x = -Math.PI / 2;
        marker.position.y = 0.05;
        group.add(marker);
      }
      scene.add(group);
      return { group, bodyMat };
    };

    const totalBots = Math.max(2, Math.min(7, botCount));
    for (let i = 0; i <= totalBots; i++) {
      const isPlayer = i === 0;
      const color = ACTOR_COLORS[i % ACTOR_COLORS.length];
      const { group, bodyMat } = buildActorMesh(color, isPlayer);
      let sx = 0;
      let sz = 8.5;
      if (genre === "fall_obstacle") {
        const row = Math.floor(i / 4);
        const col = i % 4;
        const perRow = Math.min(4, totalBots + 1 - row * 4);
        sx = (col - (perRow - 1) / 2) * 2.1;
        sz = compiledCourse.startZ + row * 1.45;
      } else {
        const ang = (i / (totalBots + 1)) * Math.PI * 2;
        const rad = genre === "social_deduction" ? 3.2 : 6.4;
        sx = Math.cos(ang) * rad;
        sz = Math.sin(ang) * rad;
      }
      group.position.set(sx, 0, sz);

      actors.push({
        id: isPlayer ? "player" : `bot-${i}`,
        name: isPlayer ? (isAr ? "أنت" : "You") : `${genre === "kart_arena" ? "Racer" : genre === "animal_royale" ? "Fox" : "Bean"} ${i}`,
        color,
        x: sx,
        y: 0,
        z: sz,
        vx: 0,
        vy: 0,
        vz: 0,
        yaw: genre === "fall_obstacle" ? Math.PI : 0,
        hp: 100,
        shield: genre === "animal_royale" ? 40 : 0,
        score: 0,
        alive: true,
        isPlayer,
        isImposter: genre === "social_deduction" && i === 1,
        hasWeapon: genre === "animal_royale",
        cooldown: 0,
        respawnTimer: 0,
        aiTargetX: sx,
        aiTargetZ: genre === "fall_obstacle" ? compiledCourse.finishZ : 0,
        group,
        bodyMat,
        room: getRoomName(sx, sz),
        checkpointX: sx,
        checkpointY: 0,
        checkpointZ: compiledCourse.startZ,
        checkpointStage: 1,
        stage: 1,
        progressPct: 0,
        rank: i + 1,
        laneOffset: (i % 2 === 0 ? -1 : 1) * (0.9 + (i % 3) * 0.8),
      });
    }

    // Hazards & Spawnable Level Objects
    const hazards: SimHazard[] = [];
    const tilePalette = ["#fde047", "#38bdf8", "#a78bfa", "#34d399", "#fb7185"];
    const addHazard = (
      kind: SimHazard["kind"],
      x?: number,
      z?: number,
      opts?: { y?: number; phase?: number; speedMul?: number; span?: number; tileColor?: string }
    ) => {
      const playerRef = actors[0];
      const rx =
        typeof x === "number"
          ? x
          : genre === "fall_obstacle"
          ? (Math.random() - 0.5) * 7.2
          : (Math.random() - 0.5) * 13.0;
      const rz =
        typeof z === "number"
          ? z
          : genre === "fall_obstacle"
          ? Math.max(compiledCourse.finishZ + 4, (playerRef?.z ?? 0) - 9 - Math.random() * 12)
          : (Math.random() - 0.5) * 11.0;
      const ry = typeof opts?.y === "number" ? opts.y : genre === "fall_obstacle" ? getCompiledBaseY(rz, compiledCourse) : 0;

      const g = new THREE.Group();
      let radius = 1.0;
      let pivot: THREE.Object3D | undefined;

      if (kind === "sweeper") {
        const beam = addOutlined(
          g,
          new THREE.BoxGeometry(genre === "fall_obstacle" ? 8.6 : 6.8, 0.48, 0.48),
          new THREE.MeshToonMaterial({ color: "#ef4444", gradientMap: grad })
        );
        beam.position.y = 0.65;
        const hub = addOutlined(
          g,
          new THREE.CylinderGeometry(0.58, 0.68, 1.15, 12),
          new THREE.MeshToonMaterial({ color: "#facc15", gradientMap: grad })
        );
        hub.position.y = 0.57;
        radius = genre === "fall_obstacle" ? 4.3 : 3.4;
      } else if (kind === "bumper") {
        const bump = addOutlined(
          g,
          new THREE.CylinderGeometry(1.15, 1.28, 0.92, 18),
          new THREE.MeshToonMaterial({ color: "#ec4899", gradientMap: grad })
        );
        bump.position.y = 0.46;
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.18, 0.14, 8, 20),
          new THREE.MeshBasicMaterial({ color: "#ffffff" })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.85;
        g.add(ring);
        radius = 1.25;
      } else if (kind === "boost") {
        const pad = new THREE.Mesh(
          new THREE.BoxGeometry(2.4, 0.12, 2.8),
          new THREE.MeshBasicMaterial({ color: "#22d3ee" })
        );
        pad.position.y = 0.06;
        g.add(pad);
        const arrow = new THREE.Mesh(
          new THREE.ConeGeometry(0.65, 1.2, 3),
          new THREE.MeshBasicMaterial({ color: "#fef08a" })
        );
        arrow.rotation.x = -Math.PI / 2;
        arrow.position.y = 0.16;
        g.add(arrow);
        radius = 1.45;
      } else if (kind === "hammer") {
        // Overhead arch frame + swinging pendulum mallet
        const frameMat = new THREE.MeshToonMaterial({ color: "#334155", gradientMap: grad });
        const barTop = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.45, 0.5), frameMat);
        barTop.position.set(0, 5.2, 0);
        g.add(barTop);
        const postL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 0.45), frameMat);
        postL.position.set(-5.1, 2.6, 0);
        const postR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 0.45), frameMat);
        postR.position.set(5.1, 2.6, 0);
        g.add(postL, postR);

        pivot = new THREE.Group();
        pivot.position.set(0, 5.1, 0);
        const rod = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.14, 4.1, 8),
          new THREE.MeshToonMaterial({ color: "#f8fafc", gradientMap: grad })
        );
        rod.position.y = -2.05;
        pivot.add(rod);
        const head = addOutlined(
          pivot,
          new THREE.CylinderGeometry(0.72, 0.72, 2.2, 14),
          new THREE.MeshToonMaterial({ color: "#f97316", gradientMap: grad })
        );
        head.rotation.x = Math.PI / 2;
        head.position.y = -4.1;
        g.add(pivot);
        radius = 1.35;
      } else if (kind === "slider") {
        // Moving pusher wall sweeping left-right across deck
        const wall = addOutlined(
          g,
          new THREE.BoxGeometry(3.2, 1.85, 1.15),
          new THREE.MeshToonMaterial({ color: "#f43f5e", gradientMap: grad })
        );
        wall.position.y = 0.92;
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(3.26, 0.35, 1.2),
          new THREE.MeshBasicMaterial({ color: "#fde047" })
        );
        stripe.position.y = 1.35;
        g.add(stripe);
        radius = 1.7;
      } else if (kind === "falltile") {
        // Crumbling sky-bridge tile (drops shortly after being stepped on!)
        const tileMat = new THREE.MeshToonMaterial({
          color: opts?.tileColor || tilePalette[Math.floor(Math.random() * tilePalette.length)],
          gradientMap: grad,
        });
        const tile = addOutlined(g, new THREE.BoxGeometry(3.15, 0.55, 3.15), tileMat);
        tile.position.y = -0.275;
        radius = 1.65;
      } else if (kind === "crate") {
        const box = addOutlined(
          g,
          new THREE.BoxGeometry(1.1, 1.1, 1.1),
          new THREE.MeshToonMaterial({ color: "#fbbf24", gradientMap: grad })
        );
        box.position.y = 0.65;
        radius = 0.9;
      } else if (kind === "task") {
        const term = addOutlined(
          g,
          new THREE.BoxGeometry(1.1, 1.4, 0.65),
          new THREE.MeshToonMaterial({ color: "#38bdf8", gradientMap: grad })
        );
        term.position.y = 0.7;
        const glow = new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 10, 8),
          new THREE.MeshBasicMaterial({ color: "#fde047" })
        );
        glow.position.y = 1.75;
        g.add(glow);
        radius = 1.25;
      } else if (kind === "tree") {
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.25, 0.35, 1.4, 8),
          new THREE.MeshToonMaterial({ color: "#78350f", gradientMap: grad })
        );
        trunk.position.y = 0.7;
        const leaves = addOutlined(
          g,
          new THREE.ConeGeometry(1.25, 2.6, 8),
          new THREE.MeshToonMaterial({ color: "#16a34a", gradientMap: grad })
        );
        leaves.position.y = 2.1;
        g.add(trunk);
        radius = 1.0;
      } else {
        const med = addOutlined(
          g,
          new THREE.BoxGeometry(0.9, 0.7, 0.9),
          new THREE.MeshToonMaterial({ color: "#10b981", gradientMap: grad })
        );
        med.position.y = 0.35;
        radius = 0.9;
      }

      g.position.set(rx, ry, rz);
      scene.add(g);
      hazards.push({
        id: `hz-${kind}-${Date.now()}-${Math.random()}`,
        kind,
        x: rx,
        y: ry,
        z: rz,
        baseX: rx,
        baseY: ry,
        radius,
        phase: opts?.phase ?? Math.random() * Math.PI * 2,
        speedMul: opts?.speedMul ?? 1.0,
        span: opts?.span ?? 4.2,
        active: true,
        cooldown: 0,
        shakeTimer: 0,
        dropped: false,
        respawnDelay: 0,
        mesh: g,
        pivot,
      });
    };

    // Initial genre hazards
    if (genre === "fall_obstacle") {
      // Procedurally populate EVERY custom stage with its configured challenges & obstacles!
      compiledCourse.segments.forEach((seg, sIdx) => {
        const cfg = seg.config;
        const zTop = sIdx === 0 ? seg.zStart - 4.8 : seg.zStart - 3.2;
        const zBot = sIdx === compiledCourse.segments.length - 1 ? seg.zEnd + 7.2 : seg.zEnd + 2.4;
        const spanZ = Math.max(4, zTop - zBot);
        const speedMul = Math.max(0.5, cfg.speedMultiplier || 1.0);
        const usableHalfW = Math.max(2.6, seg.width * 0.5 - 2.4);

        if (cfg.hasFallTiles && seg.tileZoneStart !== undefined && seg.tileZoneEnd !== undefined) {
          const cols = [-3.4, 0, 3.4];
          const zoneLen = seg.tileZoneStart - seg.tileZoneEnd;
          const rows = Math.max(2, Math.floor(zoneLen / 3.45));
          for (let r = 0; r < rows; r++) {
            const rz = seg.tileZoneStart - (r + 0.5) * (zoneLen / rows);
            cols.forEach((cx, cIdx) => {
              addHazard("falltile", cx, rz, {
                y: seg.yBase,
                tileColor: tilePalette[(r + cIdx + sIdx) % tilePalette.length],
              });
            });
          }
        }

        for (let i = 0; i < (cfg.sweepers || 0); i++) {
          const frac = (i + 1) / ((cfg.sweepers || 0) + 1);
          const dir = i % 2 === 0 ? 1 : -1;
          addHazard("sweeper", 0, zTop - spanZ * frac, {
            y: seg.yBase,
            speedMul: dir * speedMul,
          });
        }

        for (let i = 0; i < (cfg.sliders || 0); i++) {
          const frac = (i + 0.7) / ((cfg.sliders || 0) + 0.5);
          addHazard("slider", 0, zTop - spanZ * frac, {
            y: seg.yBase,
            span: Math.max(2.8, seg.width * 0.5 - 2.1),
            phase: i * Math.PI,
            speedMul,
          });
        }

        for (let i = 0; i < (cfg.hammers || 0); i++) {
          const frac = (i + 0.65) / ((cfg.hammers || 0) + 0.45);
          addHazard("hammer", 0, zTop - spanZ * frac, {
            y: seg.yBase,
            phase: i * 1.45,
            speedMul,
          });
        }

        for (let i = 0; i < (cfg.bumpers || 0); i++) {
          const frac = (i + 0.6) / ((cfg.bumpers || 0) + 0.5);
          const side = i % 3 === 2 ? 0 : i % 2 === 0 ? -1 : 1;
          addHazard("bumper", side * usableHalfW * 0.78, zTop - spanZ * frac, {
            y: seg.yBase,
          });
        }

        for (let i = 0; i < (cfg.boosts || 0); i++) {
          const frac = i === 0 ? 0.12 : i === cfg.boosts - 1 ? 0.92 : (i + 0.5) / cfg.boosts;
          const bx = cfg.boosts === 2 ? (i === 0 ? -2.8 : 2.8) : 0;
          addHazard("boost", bx, zTop - spanZ * frac, {
            y: seg.yBase,
          });
        }
      });
    } else if (genre === "kart_arena") {
      addHazard("boost", -5.2, 0);
      addHazard("boost", 5.2, 0);
      addHazard("crate", -5.5, -5.5);
      addHazard("crate", 5.5, -5.5);
      addHazard("crate", -5.5, 5.5);
      addHazard("crate", 5.5, 5.5);
    } else if (genre === "social_deduction") {
      addHazard("task", -6.5, -5.2);
      addHazard("task", 6.5, -5.2);
      addHazard("task", -6.5, 5.0);
      addHazard("task", 6.5, 5.0);
      addHazard("task", 0, -6.5);
    } else {
      for (const [tx, tz] of [[-5, -4], [5, -4], [-6, 4], [6, 4], [0, -7], [0, 7]]) {
        addHazard("tree", tx, tz);
      }
      addHazard("health", -2.5, 1.5);
      addHazard("health", 2.5, -1.5);
    }

    spawnHazardRef.current = (k) => {
      addHazard(k);
      pushEvent(isAr ? `تمت إضافة ${k} إلى المسار!` : `Added ${k} to course!`);
      setEventLog([...localLog]);
    };

    // Seamless continuous-race round restart (keeps scores & increases obstacle speed!)
    const startNextRound = (roundWinnerName?: string) => {
      currentRound += 1;
      intermissionTimer = 0;
      setRoundNumber(currentRound);
      setRoundBanner(null);
      // Restore all crumbling tiles
      for (const h of hazards) {
        if (h.kind === "falltile") {
          h.dropped = false;
          h.shakeTimer = 0;
          h.respawnDelay = 0;
          h.y = h.baseY;
          h.mesh.position.set(h.baseX, h.baseY, h.z);
          h.mesh.visible = true;
        }
      }
      actors.forEach((a, i) => {
        const row = Math.floor(i / 4);
        const col = i % 4;
        const perRow = Math.min(4, actors.length - row * 4);
        a.x = (col - (perRow - 1) / 2) * 2.1;
        a.y = 0;
        a.z = compiledCourse.startZ + row * 1.45;
        a.vx = 0;
        a.vy = 0;
        a.vz = 0;
        a.yaw = Math.PI;
        a.checkpointX = a.x;
        a.checkpointY = 0;
        a.checkpointZ = compiledCourse.startZ;
        a.checkpointStage = 1;
        a.stage = 1;
        a.progressPct = 0;
        a.group.position.set(a.x, a.y, a.z);
      });
      pushEvent(
        isAr
          ? `بدأت الجولة ${currentRound}! سرعة العقبات ×${(1 + Math.min(1.6, (currentRound - 1) * 0.14)).toFixed(2)}`
          : `Round ${currentRound} GO!${roundWinnerName ? ` (${roundWinnerName} defends!)` : ""} Speed ×${(1 + Math.min(1.6, (currentRound - 1) * 0.14)).toFixed(2)}`
      );
      setEventLog([...localLog]);
    };

    advanceRoundRef.current = () => {
      if (genre === "fall_obstacle") startNextRound();
    };

    // Projectiles for Kart Clash & Wild Royale
    const projectiles: Projectile[] = [];
    const fireProjectile = (shooter: SimActor) => {
      const fx = Math.sin(shooter.yaw);
      const fz = Math.cos(shooter.yaw);
      const pMesh = new THREE.Mesh(
        new THREE.SphereGeometry(genre === "kart_arena" ? 0.3 : 0.18, 10, 8),
        new THREE.MeshBasicMaterial({ color: genre === "kart_arena" ? "#f97316" : "#fde047" })
      );
      pMesh.position.set(shooter.x + fx * 0.9, 0.65, shooter.z + fz * 0.9);
      scene.add(pMesh);
      projectiles.push({
        x: pMesh.position.x,
        y: 0.65,
        z: pMesh.position.z,
        vx: fx * 15.5,
        vz: fz * 15.5,
        ownerId: shooter.id,
        color: shooter.color,
        life: 1.4,
        mesh: pMesh,
      });
    };

    doPlayerActionRef.current = () => {
      const player = actors[0];
      if (!player || !player.alive || !stateRef.current.isPlaying || matchWinner) return;
      if (genre === "fall_obstacle") {
        const surf = sampleCompiledCourse(player.x, player.z, compiledCourse, hazards);
        const floorY = surf.groundY ?? -999;
        if (player.y <= floorY + 0.12 && player.y >= floorY - 0.5) player.vy = 8.4;
      } else if (genre === "kart_arena" || genre === "animal_royale") {
        if (player.cooldown <= 0 && (player.hasWeapon || genre === "animal_royale")) {
          player.cooldown = 0.45;
          fireProjectile(player);
          if (genre === "kart_arena") player.hasWeapon = false;
        }
      } else if (genre === "social_deduction") {
        // Complete nearest task terminal
        for (const h of hazards) {
          if (h.kind === "task" && h.active && Math.hypot(player.x - h.x, player.z - h.z) < 2.2) {
            h.active = false;
            h.mesh.visible = false;
            matchTasksDone += 1;
            player.score += 1;
            setTasksDone(matchTasksDone);
            pushEvent(`You completed a station task (${matchTasksDone}/${matchTasksTotal})!`);
            if (matchTasksDone >= matchTasksTotal) {
              matchWinner = isAr ? "فاز طاقم المركبة!" : "Crewmates Win!";
              setWinner(matchWinner);
            }
            break;
          }
        }
      }
    };

    castVoteRef.current = (suspectId: string) => {
      const suspect = actors.find((a) => a.id === suspectId && a.alive);
      if (!suspect) return;
      suspect.alive = false;
      suspect.group.visible = false;
      setShowMeetingModal(false);
      if (suspect.isImposter) {
        matchWinner = isAr
          ? `تم طرد المحتال (${suspect.name})! فاز الطاقم!`
          : `${suspect.name} was the Imposter! Crewmates Win!`;
        setWinner(matchWinner);
      } else {
        pushEvent(`${suspect.name} was NOT the Imposter...`);
      }
      setEventLog([...localLog]);
    };

    let rafId = 0;
    let lastTime = performance.now();
    let lastHudSync = lastTime;

    let simClock = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const now = performance.now();
      const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const st = stateRef.current;
      const dt = st.isPlaying && !matchWinner && !st.showMeetingModal ? rawDt * st.gameSpeed : 0;
      simClock += dt;

      const diffMul = genre === "fall_obstacle" ? 1.0 + Math.min(1.6, (currentRound - 1) * 0.14) : 1.0;

      // Animate rotating hazards, hammers, sliders, falling tiles & crowns
      if (finishCrownMesh) {
        finishCrownMesh.rotation.y += rawDt * 2.4;
        finishCrownMesh.position.y =
          (genre === "fall_obstacle" ? compiledCourse.finishY + 2.0 : 1.65) +
          Math.sin(now * 0.003) * 0.28;
      }
      for (const b of checkpointBeacons) {
        b.rotation.y += rawDt * 2.6;
      }

      for (const h of hazards) {
        if (h.kind === "sweeper") h.mesh.rotation.y += dt * 1.85 * h.speedMul * diffMul;
        if (h.kind === "crate") h.mesh.rotation.y += rawDt * 1.6;
        if (h.kind === "hammer" && h.pivot) {
          h.pivot.rotation.z = Math.sin(simClock * 1.95 * h.speedMul * diffMul + h.phase) * 0.92;
        }
        if (h.kind === "slider") {
          h.x = h.baseX + Math.sin(simClock * 1.4 * h.speedMul * diffMul + h.phase) * h.span;
          h.mesh.position.x = h.x;
        }
        if (h.kind === "falltile") {
          if (h.shakeTimer > 0 && !h.dropped) {
            h.shakeTimer -= dt;
            h.mesh.position.x = h.baseX + Math.sin(now * 0.08) * 0.11;
            h.mesh.position.y = h.baseY - (1 - Math.max(0, h.shakeTimer) / 0.65) * 0.22;
            if (h.shakeTimer <= 0) {
              h.dropped = true;
              h.respawnDelay = 3.4;
            }
          } else if (h.dropped) {
            h.y -= dt * 11;
            h.mesh.position.y = h.y;
            if (h.y < h.baseY - 7) h.mesh.visible = false;
            h.respawnDelay -= dt;
            if (h.respawnDelay <= 0) {
              h.dropped = false;
              h.y = h.baseY;
              h.mesh.position.set(h.baseX, h.baseY, h.z);
              h.mesh.visible = true;
            }
          }
        }
        if (h.cooldown > 0) {
          h.cooldown = Math.max(0, h.cooldown - dt);
          if (h.cooldown === 0) {
            h.active = true;
            h.mesh.visible = true;
          }
        }
      }

      // Storm shrinking in Wild Royale
      if (genre === "animal_royale" && dt > 0) {
        currentStormR = Math.max(2.4, currentStormR - dt * 0.25);
        if (stormRingMesh) {
          stormRingMesh.scale.set(currentStormR / 13.5, 1, currentStormR / 13.5);
        }
      }

      // Intermission timer between continuous race rounds
      if (genre === "fall_obstacle" && intermissionTimer > 0 && dt > 0) {
        intermissionTimer -= dt;
        if (intermissionTimer <= 0) {
          startNextRound();
        }
      }

      // Step actors
      if (dt > 0) {
        const keys = keysRef.current;
        for (const a of actors) {
          a.cooldown = Math.max(0, a.cooldown - dt);
          if (!a.alive) {
            if (genre === "kart_arena") {
              a.respawnTimer -= dt;
              if (a.respawnTimer <= 0) {
                a.alive = true;
                a.hp = 100;
                a.group.visible = true;
                a.x = (Math.random() - 0.5) * 14;
                a.z = (Math.random() - 0.5) * 14;
              }
            }
            continue;
          }

          let moveX = 0;
          let moveZ = 0;
          if (a.isPlayer) {
            if (keys["w"] || keys["arrowup"]) moveZ -= 1;
            if (keys["s"] || keys["arrowdown"]) moveZ += 1;
            if (keys["a"] || keys["arrowleft"]) moveX -= 1;
            if (keys["d"] || keys["arrowright"]) moveX += 1;
          } else {
            // Smart AI per genre
            if (genre === "fall_obstacle") {
              // Steer forward toward crown, stay safe on ramps, pick solid tiles on falling bridges!
              moveZ = -1;
              let desiredX = Math.sin(simClock * 1.15 + a.laneOffset * 2) * 2.1 + a.laneOffset * 0.45;
              const onRamp = compiledCourse.ramps.some((r) => a.z <= r.zStart + 2 && a.z >= r.zEnd - 1);
              if (onRamp) desiredX *= 0.45;

              const tileSeg = compiledCourse.segments.find(
                (s) =>
                  s.config.hasFallTiles &&
                  s.tileZoneStart !== undefined &&
                  s.tileZoneEnd !== undefined &&
                  a.z <= s.tileZoneStart + 1.5 &&
                  a.z >= s.tileZoneEnd
              );
              if (tileSeg) {
                let bestTile: SimHazard | null = null;
                let bestScore = Infinity;
                for (const h of hazards) {
                  if (h.kind !== "falltile" || h.dropped || h.z > a.z + 0.5) continue;
                  const dist = Math.hypot(h.x - a.x, h.z - a.z);
                  if (dist < bestScore) {
                    bestScore = dist;
                    bestTile = h;
                  }
                }
                if (bestTile) desiredX = bestTile.x;
              }
              moveX = Math.max(-1, Math.min(1, (desiredX - a.x) * 0.85));
              const surfNow = sampleCompiledCourse(a.x, a.z, compiledCourse, hazards);
              if (surfNow.groundY !== null && a.y <= surfNow.groundY + 0.08 && a.cooldown <= 0) {
                const nearSweeper = hazards.some(
                  (h) => h.kind === "sweeper" && Math.abs(h.z - a.z) < 2.1 && Math.abs(h.x - a.x) < h.radius
                );
                if (nearSweeper && Math.random() < 0.08) {
                  a.vy = 8.2;
                  a.cooldown = 1.1;
                }
              }
            } else if (genre === "animal_royale") {
              const distFromCenter = Math.hypot(a.x, a.z);
              if (distFromCenter > currentStormR - 1.5) {
                moveX = -a.x;
                moveZ = -a.z;
              } else {
                const target = actors.find((o) => o.id !== a.id && o.alive);
                if (target) {
                  moveX = target.x - a.x;
                  moveZ = target.z - a.z;
                  if (Math.hypot(moveX, moveZ) < 7.5 && a.cooldown <= 0) {
                    a.cooldown = 1.6 + Math.random();
                    fireProjectile(a);
                  }
                }
              }
            } else if (genre === "kart_arena") {
              const target = actors.find((o) => o.id !== a.id && o.alive);
              if (target) {
                moveX = target.x - a.x;
                moveZ = target.z - a.z;
                if (a.hasWeapon && Math.hypot(moveX, moveZ) < 8.5 && a.cooldown <= 0) {
                  a.cooldown = 1.1;
                  fireProjectile(a);
                  a.hasWeapon = false;
                }
              }
            } else {
              // Social Deduction crew/imposter patrol
              const d = Math.hypot(a.aiTargetX - a.x, a.aiTargetZ - a.z);
              if (d < 1.1) {
                a.aiTargetX = (Math.random() - 0.5) * 14;
                a.aiTargetZ = (Math.random() - 0.5) * 12;
              }
              moveX = a.aiTargetX - a.x;
              moveZ = a.aiTargetZ - a.z;
            }
          }

          const ml = Math.hypot(moveX, moveZ);
          const speed = genre === "kart_arena" ? 7.2 : genre === "fall_obstacle" ? (a.isPlayer ? 7.4 : 6.0) : 5.1;
          if (ml > 0.01) {
            a.vx += ((moveX / ml) * speed - a.vx) * Math.min(1, dt * 7);
            a.vz += ((moveZ / ml) * speed - a.vz) * Math.min(1, dt * 7);
            a.yaw = Math.atan2(a.vx, a.vz);
          } else {
            a.vx *= 0.86;
            a.vz *= 0.86;
          }

          a.x += a.vx * dt;
          a.z += a.vz * dt;
          a.vy -= 18.5 * dt;
          a.y += a.vy * dt;

          // Arena bounds & Multi-level ground physics
          if (genre === "fall_obstacle") {
            const minCourseZ = compiledCourse.finishZ - 4.5;
            a.z = Math.max(minCourseZ, Math.min(13.8, a.z));
            const surf = sampleCompiledCourse(a.x, a.z, compiledCourse, hazards);
            a.stage = surf.stage;

            if (surf.groundY !== null && a.y <= surf.groundY && a.y >= surf.groundY - 1.35 && a.vy <= 0) {
              a.y = surf.groundY;
              a.vy = 0;
              if (surf.onTile && surf.onTile.shakeTimer <= 0 && !surf.onTile.dropped) {
                surf.onTile.shakeTimer = 0.65;
              }
            }

            // Soft side rail bounds on solid stages (allow falling off crumbling bridges!)
            const curSeg = compiledCourse.segments[a.stage - 1];
            if (curSeg && !curSeg.config.hasFallTiles) {
              const lim = curSeg.width / 2 - 0.5;
              a.x = Math.max(-lim, Math.min(lim, a.x));
            }

            // Dynamic Checkpoint progression across all stages
            for (const seg of compiledCourse.segments) {
              if (seg.stageIndex > a.checkpointStage && a.z <= seg.checkpointZ + 0.6) {
                a.checkpointStage = seg.stageIndex;
                a.checkpointX = (Math.random() - 0.5) * 2.8;
                a.checkpointY = seg.yBase;
                a.checkpointZ = seg.checkpointZ - 0.8;
                if (a.isPlayer) {
                  pushEvent(
                    isAr
                      ? `نقطة حفظ ${seg.stageIndex - 1}: ${seg.config.nameAr}!`
                      : `Checkpoint ${seg.stageIndex - 1}: ${seg.config.name}!`
                  );
                }
              }
            }

            // Fall-off cloud rescue -> respawn at latest checkpoint
            if (a.y < -4.2) {
              a.x = a.checkpointX;
              a.y = a.checkpointY + 0.8;
              a.z = a.checkpointZ;
              a.vx = 0;
              a.vy = 2.0;
              a.vz = 0;
              if (a.isPlayer) {
                pushEvent(
                  isAr
                    ? `سقطت! إعادة إلى نقطة الحفظ ${a.checkpointStage}`
                    : `Fell! Respawned at Stage ${a.checkpointStage}`
                );
              }
            }

            a.progressPct = Math.max(
              0,
              Math.min(100, Math.round(((compiledCourse.startZ - a.z) / compiledCourse.totalLen) * 100))
            );

            // Crown grabbed at summit of final stage!
            if (a.z <= compiledCourse.finishZ + 0.7 && a.stage === compiledCourse.segments.length && intermissionTimer <= 0) {
              a.score += 1;
              intermissionTimer = 2.4;
              const msg = isAr
                ? `فاز ${a.name} بالجولة ${currentRound}! الجولة التالية تبدأ...`
                : `${a.name} wins Round ${currentRound}! Next round starting...`;
              setRoundBanner(msg);
              pushEvent(msg);
              setEventLog([...localLog]);
            }
          } else {
            if (a.y < 0) {
              a.y = 0;
              a.vy = 0;
            }
            if (genre === "animal_royale") {
              const rad = Math.hypot(a.x, a.z);
              if (rad > 13.6) {
                a.x = (a.x / rad) * 13.6;
                a.z = (a.z / rad) * 13.6;
              }
              if (rad > currentStormR) {
                a.hp -= 12 * dt;
                if (a.hp <= 0) {
                  a.hp = 0;
                  a.alive = false;
                  a.group.visible = false;
                  pushEvent(`${a.name} eliminated by Storm!`);
                }
              }
            } else {
              a.x = Math.max(-9.8, Math.min(9.8, a.x));
              a.z = Math.max(-8.2, Math.min(8.2, a.z));
            }
          }

          // Hazard interactions
          for (const h of hazards) {
            if (!h.active || h.kind === "falltile") continue;
            if (genre === "fall_obstacle" && Math.abs(a.y - h.y) > 2.2) continue;
            const hd = Math.hypot(a.x - h.x, a.z - h.z);
            if (h.kind === "bumper" && hd < h.radius + 0.45) {
              const nx = (a.x - h.x) / Math.max(hd, 0.01);
              const nz = (a.z - h.z) / Math.max(hd, 0.01);
              a.vx = nx * 13;
              a.vz = nz * 13;
              a.vy = 4.2;
            } else if (h.kind === "sweeper" && hd < h.radius && a.y < h.y + 0.95) {
              const beamAng = h.mesh.rotation.y;
              const relAng = Math.atan2(a.x - h.x, a.z - h.z);
              if (Math.abs(Math.sin(relAng - beamAng)) < 0.24) {
                a.vx = (Math.random() - 0.5) * 11;
                a.vz = 10.5;
                a.vy = 4.4;
              }
            } else if (h.kind === "hammer" && h.pivot && Math.abs(a.z - h.z) < 1.25) {
              const hx = h.x + Math.sin(h.pivot.rotation.z) * 4.1;
              const hy = h.y + 5.1 - Math.cos(h.pivot.rotation.z) * 4.1;
              if (Math.abs(a.x - hx) < 1.15 && Math.abs(a.y - hy) < 1.35) {
                a.vx = (a.x >= hx ? 1 : -1) * 12.5;
                a.vz = 6.5;
                a.vy = 5.0;
              }
            } else if (h.kind === "slider" && Math.abs(a.x - h.x) < 1.95 && Math.abs(a.z - h.z) < 1.05) {
              a.vz = 9.0;
              a.vx = (a.x >= h.x ? 1 : -1) * 9.5;
              a.vy = 3.2;
            } else if (h.kind === "boost" && hd < h.radius) {
              a.vx *= 1.25;
              a.vz = genre === "fall_obstacle" ? -14.2 : a.vz * 1.35;
            } else if (h.kind === "crate" && hd < h.radius + 0.4) {
              a.hasWeapon = true;
              h.active = false;
              h.mesh.visible = false;
              h.cooldown = 6.0;
              pushEvent(`${a.name} grabbed a Mystery Weapon!`);
            } else if (h.kind === "health" && hd < h.radius + 0.4) {
              a.hp = Math.min(100, a.hp + 35);
              a.shield = Math.min(60, a.shield + 20);
              h.active = false;
              h.mesh.visible = false;
              h.cooldown = 10.0;
              pushEvent(`${a.name} healed up!`);
            }
          }

          a.room = getRoomName(a.x, a.z);
          a.group.position.set(a.x, a.y, a.z);
          a.group.rotation.y = a.yaw;
        }

        // Compute live race ranks for Bean Dash
        if (genre === "fall_obstacle") {
          const ordered = [...actors].sort((p, q) => p.z - q.z);
          ordered.forEach((act, idx) => {
            act.rank = idx + 1;
          });
        }

        // Update projectiles & hits
        for (let i = projectiles.length - 1; i >= 0; i--) {
          const p = projectiles[i];
          p.x += p.vx * dt;
          p.z += p.vz * dt;
          p.life -= dt;
          p.mesh.position.set(p.x, p.y, p.z);

          let hit = p.life <= 0;
          if (!hit) {
            for (const target of actors) {
              if (!target.alive || target.id === p.ownerId) continue;
              if (Math.hypot(target.x - p.x, target.z - p.z) < 0.95) {
                const dmg = genre === "kart_arena" ? 55 : 34;
                target.hp -= dmg;
                hit = true;
                if (target.hp <= 0) {
                  target.hp = 0;
                  target.alive = false;
                  target.group.visible = false;
                  target.respawnTimer = 2.6;
                  const owner = actors.find((o) => o.id === p.ownerId);
                  if (owner) {
                    owner.score += 1;
                    pushEvent(`${owner.name} KO'd ${target.name}!`);
                    if (genre === "kart_arena" && owner.score >= 5 && !matchWinner) {
                      matchWinner = `${owner.name} ${isAr ? "فاز بالسباق القتالي!" : "wins Kart Clash!"}`;
                      setWinner(matchWinner);
                    }
                  }
                }
                break;
              }
            }
          }
          if (hit) {
            scene.remove(p.mesh);
            p.mesh.geometry.dispose();
            (p.mesh.material as THREE.Material).dispose();
            projectiles.splice(i, 1);
          }
        }

        if (genre === "animal_royale" && !matchWinner) {
          const alive = actors.filter((a) => a.alive);
          if (alive.length <= 1) {
            matchWinner = alive[0]
              ? `${alive[0].name} ${isAr ? "الناجي الوحيد!" : "is Victory Royale!"}`
              : "Draw!";
            setWinner(matchWinner);
            pushEvent(matchWinner);
          }
        }
      }

      // Smooth dynamic chase camera
      const pl = actors[0];
      if (genre === "fall_obstacle" && pl) {
        const targetCamX = pl.x * 0.52;
        const targetCamY = Math.max(pl.y, 0) + 9.8;
        const targetCamZ = pl.z + 15.8;
        camera.position.x += (targetCamX - camera.position.x) * Math.min(1, rawDt * 4.5);
        camera.position.y += (targetCamY - camera.position.y) * Math.min(1, rawDt * 4.0);
        camera.position.z += (targetCamZ - camera.position.z) * Math.min(1, rawDt * 5.0);
        camera.lookAt(pl.x * 0.4, Math.max(pl.y, 0) + 1.0, pl.z - 8.5);
      } else {
        const targetCamX = pl ? pl.x * 0.42 : 0;
        const targetCamZ = pl ? pl.z * 0.35 + 15.5 : 16;
        camera.position.x += (targetCamX - camera.position.x) * Math.min(1, rawDt * 4);
        camera.position.y = genre === "animal_royale" ? 16.5 : genre === "social_deduction" ? 14.5 : 11.8;
        camera.position.z += (targetCamZ - camera.position.z) * Math.min(1, rawDt * 4);
        camera.lookAt(pl ? pl.x * 0.35 : 0, 0.5, pl ? pl.z * 0.25 : 0);
      }

      renderer.render(scene, camera);

      if (now - lastHudSync > 200) {
        lastHudSync = now;
        setStormRadius(Number(currentStormR.toFixed(1)));
        if (genre === "fall_obstacle" && pl) {
          setPlayerStage(pl.stage);
          setPlayerProgressPct(pl.progressPct);
          setPlayerRank(pl.rank);
        }
        setEventLog([...localLog]);
        setActorsHud(
          actors.map((a) => ({
            id: a.id,
            name: a.name,
            color: a.color,
            hp: Math.round(a.hp),
            shield: Math.round(a.shield),
            score: a.score,
            alive: a.alive,
            isPlayer: a.isPlayer,
            isImposter: a.isImposter,
            hasWeapon: a.hasWeapon,
            room: a.room,
            progressPct: a.progressPct,
            stage: a.stage,
            rank: a.rank,
          }))
        );
      }
    };

    tick();

    const onResize = () => {
      const cw = container.clientWidth || 760;
      const ch = container.clientHeight || 520;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(rafId);
      grad.dispose();
      outlineMat.dispose();
      renderer.dispose();
    };
  }, [genre, theme, botCount, matchKey, isAr, stagesSignature]);

  const handleExportBlueprint = () => {
    const payload = {
      engine: "RustCanvas PartyGames (rust-canvas/src/party_games.rs)",
      genre,
      theme,
      botCount,
      gameSpeed,
      actors: actorsHud,
      stormRadius,
      tasksProgress: `${tasksDone}/${tasksTotal}`,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cartoon-game-${genre}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCapture = () => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    if (!renderer || !scene || !camera) return;
    renderer.render(scene, camera);
    const dataUrl = renderer.domElement.toDataURL("image/png");
    const camSnap: CameraSnapshot = {
      position: [camera.position.x, camera.position.y, camera.position.z],
      target: [0, 0.5, 0],
      fovDeg: camera.fov,
      azimuthDeg: 0,
      elevationDeg: 35,
      lightingPreset: "atrium",
    };
    onCaptureFrame(dataUrl, camSnap, `Party Game — ${genre.replace("_", " ")}`);
    onClose();
  };

  const spawnButtons: { kind: SimHazard["kind"]; label: string }[] =
    genre === "fall_obstacle"
      ? [
          { kind: "sweeper", label: isAr ? "+ دوّار عملاق" : "+ Sweeper" },
          { kind: "hammer", label: isAr ? "+ مطرقة متأرجحة" : "+ Hammer" },
          { kind: "slider", label: isAr ? "+ جدار متحرك" : "+ Moving Wall" },
          { kind: "bumper", label: isAr ? "+ مصدّ مطاطي" : "+ Bumper" },
          { kind: "falltile", label: isAr ? "+ بلاط ساقط" : "+ Fall Tile" },
          { kind: "boost", label: isAr ? "+ لوح تسريع" : "+ Boost" },
        ]
      : genre === "kart_arena"
      ? [
          { kind: "crate", label: isAr ? "+ صندوق سلاح" : "+ Weapon Box" },
          { kind: "boost", label: isAr ? "+ تسريع" : "+ Boost Pad" },
          { kind: "bumper", label: isAr ? "+ مصدّ" : "+ Bumper" },
        ]
      : genre === "social_deduction"
      ? [{ kind: "task", label: isAr ? "+ محطة مهمة" : "+ Task Terminal" }]
      : [
          { kind: "tree", label: isAr ? "+ شجرة غطاء" : "+ Cover Tree" },
          { kind: "health", label: isAr ? "+ صندوق شفاء" : "+ Med Crate" },
          { kind: "crate", label: isAr ? "+ صندوق غنائم" : "+ Loot Crate" },
        ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 backdrop-blur-sm p-3"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="w-full max-w-[1440px] h-[91vh] rounded-xl bg-[#0D111A] border border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#111622] border-b border-slate-800 shrink-0 gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-md bg-rose-500/15 border border-rose-500/40 flex items-center justify-center text-rose-400 shrink-0">
              <Gamepad2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-white truncate">
                {isAr
                  ? "صانع ألعاب الكرتون — فال غايز · Smash Karts · Among Us · Super Animal Royale"
                  : "Cartoon Party Game Maker — Fall Obstacle · Kart Clash · Star Crew · Wild Royale"}
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                {isAr
                  ? "العب وجرّب مباشرة باستخدام WASD أو الأسهم + Space للقفز/الإطلاق + E للمهمة والاجتماع"
                  : "Live playable 3D arenas: WASD/Arrows move · Space jump/fire · E task/meeting"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium whitespace-nowrap ${
                isPlaying
                  ? "bg-emerald-500/15 border-emerald-500/45 text-emerald-300"
                  : "bg-slate-900 border-slate-700 text-slate-300"
              }`}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? (isAr ? "يعمل" : "Playing") : isAr ? "مؤقت" : "Paused"}</span>
            </button>
            {genre === "fall_obstacle" && (
              <button
                type="button"
                onClick={() => advanceRoundRef.current?.()}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-cyan-500/15 border border-cyan-500/45 text-xs text-cyan-200 hover:bg-cyan-500/25 whitespace-nowrap"
              >
                <Crown className="w-3.5 h-3.5 text-amber-400" />
                <span>{isAr ? `الجولة ${roundNumber + 1}` : `Next R${roundNumber + 1}`}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setMatchKey((k) => k + 1)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-900 border border-slate-700 text-xs text-slate-200 hover:border-amber-400"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
              <span>{isAr ? "إعادة" : "Reset"}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowExportModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-cyan-500/15 border border-cyan-500/55 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-cyan-300" />
              <span>{isAr ? "تصدير (ويب / سطح مكتب / API)" : "Export (Web / Desktop / API)"}</span>
            </button>
            <button
              type="button"
              onClick={handleCapture}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500 text-slate-950 font-semibold text-xs hover:bg-amber-400 whitespace-nowrap"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{isAr ? "التقاط" : "Capture"}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3-Column Body */}
        <div className="flex-1 min-h-0 flex overflow-hidden">
          {/* Left Panel: Genre Picker & Level Builder */}
          <div className="w-72 shrink-0 bg-[#111622] border-e border-slate-800 p-3 overflow-y-auto space-y-4">
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                {isAr ? "اختر نوع اللعبة" : "Game Archetype"}
              </div>
              {[
                {
                  id: "fall_obstacle" as PartyGameGenre,
                  title: isAr ? "سباق العقبات (فال غايز)" : "Bean Dash (Fall Guys)",
                  icon: Crown,
                  color: "text-amber-400",
                },
                {
                  id: "kart_arena" as PartyGameGenre,
                  title: isAr ? "حلبة السيارات (Smash Karts)" : "Kart Clash (Smash Karts)",
                  icon: Car,
                  color: "text-cyan-400",
                },
                {
                  id: "social_deduction" as PartyGameGenre,
                  title: isAr ? "المحتال والمهام (Among Us)" : "Star Crew (Among Us)",
                  icon: Users,
                  color: "text-rose-400",
                },
                {
                  id: "animal_royale" as PartyGameGenre,
                  title: isAr ? "البقاء للحيوانات (Royale)" : "Wild Royale (Animal)",
                  icon: Swords,
                  color: "text-emerald-400",
                },
              ].map((g) => {
                const Icon = g.icon;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => handleSelectGenre(g.id)}
                    className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs text-start transition-colors ${
                      genre === g.id
                        ? "bg-amber-500/15 border-amber-500/60 text-white font-semibold"
                        : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${g.color}`} />
                    <span className="truncate">{g.title}</span>
                  </button>
                );
              })}
            </div>

            {/* Dynamic Multi-Level Stage & Challenge Builder */}
            {genre === "fall_obstacle" && (
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between">
                  <div className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-cyan-400" />
                    {isAr
                      ? `المستويات (${raceStages.length})`
                      : `Levels (${raceStages.length})`}
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">max 10</span>
                </div>

                {/* Add new level bar */}
                <div className="flex gap-1.5">
                  <select
                    value={newStageTemplate}
                    onChange={(e) =>
                      setNewStageTemplate(e.target.value as RaceStageTemplate)
                    }
                    className="flex-1 min-w-0 px-2 py-1.5 rounded-md bg-slate-950 border border-slate-700 text-[10px] text-white focus:outline-none focus:border-cyan-400"
                  >
                    {(Object.keys(STAGE_TEMPLATES) as RaceStageTemplate[]).map(
                      (tplKey) => (
                        <option key={tplKey} value={tplKey}>
                          {isAr
                            ? STAGE_TEMPLATES[tplKey].nameAr
                            : STAGE_TEMPLATES[tplKey].name}
                        </option>
                      )
                    )}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddStage}
                    disabled={raceStages.length >= 10}
                    className="px-2.5 py-1.5 rounded-md bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 font-bold text-[10px] flex items-center gap-1 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isAr ? "إضافة" : "Add"}</span>
                  </button>
                </div>

                {/* Editable Stage Cards */}
                <div className="space-y-1.5 max-h-60 overflow-y-auto pe-0.5">
                  {raceStages.map((st, idx) => {
                    const isOpen = expandedStageId === st.id;
                    return (
                      <div
                        key={st.id}
                        className="rounded-lg bg-slate-900/90 border border-slate-800 overflow-hidden"
                      >
                        <div className="flex items-center justify-between px-2 py-1.5 gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedStageId(isOpen ? null : st.id)
                            }
                            className="flex items-center gap-1.5 min-w-0 flex-1 text-start"
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0 border border-slate-600"
                              style={{ backgroundColor: st.color }}
                            />
                            <span className="text-[10px] font-mono text-amber-300 shrink-0">
                              L{idx + 1}
                            </span>
                            <span className="text-[11px] text-white truncate font-medium">
                              {isAr ? st.nameAr : st.name}
                            </span>
                            {isOpen ? (
                              <ChevronUp className="w-3 h-3 text-slate-400 ms-auto shrink-0" />
                            ) : (
                              <ChevronDown className="w-3 h-3 text-slate-400 ms-auto shrink-0" />
                            )}
                          </button>
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleMoveStage(idx, -1)}
                              disabled={idx === 0}
                              className="p-0.5 text-slate-400 hover:text-white disabled:opacity-30"
                              title="Up"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveStage(idx, 1)}
                              disabled={idx === raceStages.length - 1}
                              className="p-0.5 text-slate-400 hover:text-white disabled:opacity-30"
                              title="Down"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDuplicateStage(idx)}
                              disabled={raceStages.length >= 10}
                              className="p-0.5 text-slate-400 hover:text-cyan-300 disabled:opacity-30"
                              title="Duplicate"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteStage(st.id)}
                              disabled={raceStages.length <= 1}
                              className="p-0.5 text-slate-400 hover:text-rose-400 disabled:opacity-30"
                              title="Delete"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        {isOpen && (
                          <div className="p-2 pt-1.5 border-t border-slate-800 space-y-2 bg-slate-950/60 text-[10px]">
                            <select
                              value={st.template}
                              onChange={(e) =>
                                handleApplyStageTemplate(
                                  st.id,
                                  e.target.value as RaceStageTemplate
                                )
                              }
                              className="w-full px-1.5 py-1 rounded bg-slate-900 border border-slate-700 text-white"
                            >
                              {(
                                Object.keys(STAGE_TEMPLATES) as RaceStageTemplate[]
                              ).map((tk) => (
                                <option key={tk} value={tk}>
                                  {isAr
                                    ? STAGE_TEMPLATES[tk].nameAr
                                    : STAGE_TEMPLATES[tk].name}
                                </option>
                              ))}
                            </select>

                            <div className="flex items-center justify-between gap-2">
                              <span className="text-slate-400">
                                {isAr ? "السرعة" : "Speed"}:{" "}
                                <span className="text-cyan-300 font-mono">
                                  {st.speedMultiplier.toFixed(1)}×
                                </span>
                              </span>
                              <input
                                type="range"
                                min={0.6}
                                max={2.2}
                                step={0.1}
                                value={st.speedMultiplier}
                                onChange={(e) =>
                                  handleUpdateStage(st.id, {
                                    speedMultiplier: Number(e.target.value),
                                  })
                                }
                                className="w-28 accent-cyan-400"
                              />
                            </div>

                            <label className="flex items-center justify-between text-slate-300 cursor-pointer">
                              <span>
                                {isAr ? "بلاط متساقط" : "Falling Tiles"}
                              </span>
                              <input
                                type="checkbox"
                                checked={st.hasFallTiles}
                                onChange={(e) =>
                                  handleUpdateStage(st.id, {
                                    hasFallTiles: e.target.checked,
                                  })
                                }
                                className="accent-amber-500"
                              />
                            </label>

                            <div className="grid grid-cols-2 gap-1.5">
                              {[
                                { key: "sweepers" as const, label: isAr ? "دوّار" : "Sweepers", max: 4 },
                                { key: "hammers" as const, label: isAr ? "مطرقة" : "Hammers", max: 4 },
                                { key: "sliders" as const, label: isAr ? "جدار" : "Walls", max: 4 },
                                { key: "bumpers" as const, label: isAr ? "مصدّ" : "Bumpers", max: 6 },
                                { key: "boosts" as const, label: isAr ? "تسريع" : "Boosts", max: 4 },
                              ].map((obs) => (
                                <div
                                  key={obs.key}
                                  className="flex items-center justify-between px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800"
                                >
                                  <span className="text-slate-400">{obs.label}</span>
                                  <div className="flex items-center gap-1 font-mono text-white">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleUpdateStage(st.id, {
                                          [obs.key]: Math.max(0, st[obs.key] - 1),
                                        })
                                      }
                                      className="px-1 text-slate-400 hover:text-white"
                                    >
                                      -
                                    </button>
                                    <span>{st[obs.key]}</span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleUpdateStage(st.id, {
                                          [obs.key]: Math.min(obs.max, st[obs.key] + 1),
                                        })
                                      }
                                      className="px-1 text-cyan-400 hover:text-white"
                                    >
                                      +
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="flex items-center gap-1 pt-0.5">
                              {[
                                "#fef08a",
                                "#a5f3fc",
                                "#f9a8d4",
                                "#c4b5fd",
                                "#fdba74",
                                "#86efac",
                              ].map((hex) => (
                                <button
                                  key={hex}
                                  type="button"
                                  onClick={() =>
                                    handleUpdateStage(st.id, { color: hex })
                                  }
                                  className={`w-4 h-4 rounded-full border ${
                                    st.color === hex
                                      ? "border-white scale-110"
                                      : "border-slate-700"
                                  }`}
                                  style={{ backgroundColor: hex }}
                                />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quick Live Obstacle Spawner */}
            <div className="space-y-1.5 pt-2 border-t border-slate-800">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Plus className="w-3.5 h-3.5 text-amber-400" />
                {isAr ? "إسقاط عائق فوري" : "Quick Spawn Obstacle"}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {spawnButtons.map((b) => (
                  <button
                    key={b.kind}
                    type="button"
                    onClick={() => spawnHazardRef.current?.(b.kind)}
                    className="px-2 py-1.5 rounded-md bg-slate-900 border border-slate-700 text-[10px] text-slate-200 hover:border-cyan-400 text-start truncate"
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Rules & Theme */}
            <div className="space-y-2.5 pt-2 border-t border-slate-800">
              <div>
                <div className="text-[11px] text-slate-400 mb-1">{isAr ? "الثيم" : "Arena Theme"}</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(Object.keys(THEMES) as PartyThemePreset[]).map((tk) => (
                    <button
                      key={tk}
                      type="button"
                      onClick={() => setTheme(tk)}
                      className={`px-2 py-1 rounded text-[10px] border truncate ${
                        theme === tk
                          ? "bg-slate-800 border-amber-400 text-white"
                          : "bg-slate-900 border-slate-800 text-slate-400"
                      }`}
                    >
                      {isAr ? THEMES[tk].labelAr : THEMES[tk].label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block text-[11px] text-slate-400">
                <div className="flex justify-between mb-1">
                  <span>{isAr ? "عدد المنافسين" : "AI Bots"}</span>
                  <span className="font-mono text-white">{botCount}</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={7}
                  step={1}
                  value={botCount}
                  onChange={(e) => setBotCount(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </label>

              <label className="block text-[11px] text-slate-400">
                <div className="flex justify-between mb-1">
                  <span>{isAr ? "سرعة اللعب" : "Game Speed"}</span>
                  <span className="font-mono text-cyan-300">{gameSpeed.toFixed(1)}×</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={1.8}
                  step={0.1}
                  value={gameSpeed}
                  onChange={(e) => setGameSpeed(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </label>
            </div>

            {genre === "social_deduction" && (
              <button
                type="button"
                onClick={() => setShowMeetingModal(true)}
                className="w-full py-2 rounded-md bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs"
              >
                {isAr ? "اجتماع طارئ والتصويت (E)" : "Emergency Meeting (E)"}
              </button>
            )}
          </div>

          {/* Center Playable 3D Viewport */}
          <div className="flex-1 min-w-0 relative bg-[#090d16]">
            <div ref={mountRef} className="w-full h-full" />

            {/* Top HUD bar */}
            <div className="absolute top-3 start-3 end-3 flex items-center justify-between gap-2 pointer-events-none flex-wrap">
              {genre === "fall_obstacle" ? (
                <div className="flex items-center gap-2 bg-[#0D111A]/88 border border-slate-700 rounded-md px-3 py-1.5 text-[11px] font-mono text-white">
                  <span className="text-amber-300 font-bold">
                    {isAr ? `الجولة ${roundNumber}` : `Round ${roundNumber}`}
                  </span>
                  <span className="text-slate-600">|</span>
                  <span className="text-cyan-300">
                    {isAr
                      ? `مرحلة ${playerStage}/${raceStages.length} · ${raceStages[playerStage - 1]?.nameAr || ""}`
                      : `Stage ${playerStage}/${raceStages.length} · ${raceStages[playerStage - 1]?.name || ""}`}
                  </span>
                  <span className="text-slate-600">|</span>
                  <span className="text-emerald-300">
                    #{playerRank}/{Math.max(1, actorsHud.length)}
                  </span>
                  <div className="w-24 h-2 rounded bg-slate-950 overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-400 via-amber-400 to-emerald-400 transition-all"
                      style={{ width: `${playerProgressPct}%` }}
                    />
                  </div>
                  <span className="text-slate-300">{playerProgressPct}%</span>
                </div>
              ) : (
                <div className="px-3 py-1 rounded-md bg-[#0D111A]/85 border border-slate-700 text-[11px] font-mono text-white">
                  {genre === "animal_royale"
                    ? `${isAr ? "العاصفة:" : "Storm:"} ${stormRadius}m`
                    : genre === "social_deduction"
                    ? `${isAr ? "المهام:" : "Tasks:"} ${tasksDone}/${tasksTotal}`
                    : isAr
                    ? "الهدف: 5 إقصاءات!"
                    : "Goal: First to 5 KOs!"}
                </div>
              )}
              <div className="px-2.5 py-1 rounded-md bg-[#0D111A]/85 border border-slate-700 text-[10px] font-mono text-amber-300">
                WASD · SPACE ({genre === "fall_obstacle" ? (isAr ? "قفز" : "Jump") : genre === "social_deduction" ? "Task" : "Fire"})
              </div>
            </div>

            {roundBanner && genre === "fall_obstacle" && (
              <div className="absolute top-16 left-1/2 -translate-x-1/2 pointer-events-none px-5 py-2 rounded-lg bg-[#111622]/92 border border-amber-400 text-amber-200 font-bold text-sm shadow-2xl flex items-center gap-2">
                <Crown className="w-5 h-5 text-amber-400" />
                <span>{roundBanner}</span>
              </div>
            )}

            {winner && (
              <div className="absolute inset-0 bg-black/55 flex items-center justify-center">
                <div className="px-6 py-5 rounded-xl bg-[#111622] border border-amber-400 text-center space-y-3 shadow-2xl">
                  <Crown className="w-8 h-8 text-amber-400 mx-auto" />
                  <div className="text-base font-bold text-white">{winner}</div>
                  <button
                    type="button"
                    onClick={() => setMatchKey((k) => k + 1)}
                    className="px-4 py-1.5 rounded-md bg-amber-500 text-slate-950 font-semibold text-xs hover:bg-amber-400"
                  >
                    {isAr ? "جولة جديدة" : "Play Again"}
                  </button>
                </div>
              </div>
            )}

            {showMeetingModal && (
              <div className="absolute inset-0 bg-black/70 flex items-center justify-center p-4">
                <div className="w-full max-w-md rounded-xl bg-[#111622] border border-rose-500/60 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-rose-300">
                      {isAr ? "اجتماع طارئ — من هو المحتال؟" : "Emergency Meeting — Vote to Eject"}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowMeetingModal(false)}
                      className="text-slate-400 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {actorsHud
                      .filter((a) => a.alive)
                      .map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => castVoteRef.current?.(a.id)}
                          className="flex items-center justify-between px-2.5 py-2 rounded-md bg-slate-900 border border-slate-700 hover:border-rose-400 text-xs text-white"
                        >
                          <span className="flex items-center gap-1.5 truncate">
                            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: a.color }} />
                            {a.name}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">{a.room}</span>
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Panel: Live Scoreboard & Match Feed */}
          <div className="w-72 shrink-0 bg-[#111622] border-s border-slate-800 p-3 flex flex-col gap-3 overflow-hidden">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              {isAr ? "اللاعبون والترتيب" : "Live Match Roster"}
            </div>
            <div className="flex-1 overflow-y-auto space-y-1.5">
              {(genre === "fall_obstacle"
                ? [...actorsHud].sort((p, q) => q.score - p.score || (q.progressPct ?? 0) - (p.progressPct ?? 0))
                : actorsHud
              ).map((a) => (
                <div
                  key={a.id}
                  className={`p-2 rounded-md border text-xs ${
                    a.alive
                      ? a.isPlayer
                        ? "bg-amber-500/10 border-amber-500/45"
                        : "bg-slate-900/80 border-slate-800"
                      : "bg-slate-950/60 border-slate-900 opacity-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-white font-medium truncate">
                      {genre === "fall_obstacle" && a.rank && (
                        <span className="text-[10px] font-mono text-cyan-300">#{a.rank}</span>
                      )}
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: a.color }} />
                      {a.name}
                    </span>
                    <span className="font-mono text-[10px] text-amber-300">
                      {!a.alive ? <Skull className="w-3.5 h-3.5 text-rose-400" /> : `★ ${a.score}`}
                    </span>
                  </div>
                  {genre === "fall_obstacle" && (
                    <div className="mt-1 flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded bg-slate-950 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-400 to-amber-400"
                          style={{ width: `${a.progressPct ?? 0}%` }}
                        />
                      </div>
                      <span className="text-[9px] font-mono text-slate-400">
                        {a.stage ? `S${a.stage}` : "S1"} · {a.progressPct ?? 0}%
                      </span>
                    </div>
                  )}
                  {(genre === "kart_arena" || genre === "animal_royale") && (
                    <div className="mt-1 flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded bg-slate-950 overflow-hidden">
                        <div className="h-full bg-emerald-400" style={{ width: `${Math.max(0, a.hp)}%` }} />
                      </div>
                      {a.shield > 0 && (
                        <span className="flex items-center gap-0.5 text-[9px] font-mono text-cyan-300">
                          <Shield className="w-2.5 h-2.5" />
                          {a.shield}
                        </span>
                      )}
                    </div>
                  )}
                  {genre === "social_deduction" && (
                    <div className="mt-1 text-[10px] font-mono text-slate-400">{a.room}</div>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-800 space-y-1">
              <div className="text-[10px] font-mono text-slate-400 uppercase">
                {isAr ? "أحداث الجولة" : "Match Feed"}
              </div>
              <div className="max-h-32 overflow-y-auto space-y-1 text-[10px] font-mono text-slate-300">
                {eventLog.map((line, i) => (
                  <div key={`${line}-${i}`} className="px-2 py-1 rounded bg-slate-950/75 truncate">
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showExportModal && (
        <PartyExportModal
          lang={lang}
          genre={genre}
          theme={theme}
          botCount={botCount}
          gameSpeed={gameSpeed}
          stages={raceStages}
          onClose={() => setShowExportModal(false)}
        />
      )}
    </div>
  );
}
