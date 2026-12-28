import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  Camera,
  Check,
  Copy,
  Download,
  Eye,
  Radio,
  Sparkles,
  Video,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  BroadcastCompositeMode,
  CameraSnapshot,
  FreeDCameraState,
  Language,
  PerformerCue,
  SpidercamFlightPreset,
  StageThemePreset,
} from "../types";
import {
  SPIDERCAM_ANCHORS,
  encodeFreeDD1Packet,
  formatFreeDHex,
  formatSmpteTimecode,
  sampleSpidercamFlight,
} from "../utils/freedProtocol";

interface BroadcastArModalProps {
  lang: Language;
  onClose: () => void;
  onCaptureFrame: (dataUrl: string, camera: CameraSnapshot, label: string) => void;
}

const THEME_PALETTES: Record<
  StageThemePreset,
  { label: string; primary: string; accent: string; bg: string; fog: string }
> = {
  cyber_cyan: {
    label: "Cyber Cyan",
    primary: "#22d3ee",
    accent: "#a855f7",
    bg: "#070b14",
    fog: "#070b14",
  },
  aeden_crimson: {
    label: "ÆDEN Crimson",
    primary: "#fb7185",
    accent: "#f59e0b",
    bg: "#10070a",
    fog: "#10070a",
  },
  golden_horizon: {
    label: "Golden Horizon",
    primary: "#fbbf24",
    accent: "#38bdf8",
    bg: "#0f0d08",
    fog: "#0f0d08",
  },
  obsidian_mono: {
    label: "Obsidian Mono",
    primary: "#e2e8f0",
    accent: "#64748b",
    bg: "#090a0d",
    fog: "#090a0d",
  },
};

export function BroadcastArModal({
  lang,
  onClose,
  onCaptureFrame,
}: BroadcastArModalProps) {
  const [viewCamera, setViewCamera] = useState<"program" | "director">("program");
  const [compositeMode, setCompositeMode] = useState<BroadcastCompositeMode>("composite");
  const [flightPreset, setFlightPreset] = useState<SpidercamFlightPreset>("orbit");
  const [flightSpeed, setFlightSpeed] = useState(1.0);
  const [performerCue, setPerformerCue] = useState<PerformerCue>("levitate");
  const [stageTheme, setStageTheme] = useState<StageThemePreset>("cyber_cyan");
  const [bpm, setBpm] = useState(124);
  const [performerScale, setPerformerScale] = useState(1.25);
  const [emissionGlow, setEmissionGlow] = useState(1.7);
  const [fps, setFps] = useState<24 | 30 | 60>(60);
  const [beatAudioOn, setBeatAudioOn] = useState(false);
  const [copiedHex, setCopiedHex] = useState(false);

  const [freeD, setFreeD] = useState<FreeDCameraState>({
    cameraId: 1,
    panDeg: 0,
    tiltDeg: -14,
    rollDeg: 0,
    posX: 0,
    posY: 5.5,
    posZ: 12.2,
    zoomRaw: 4200,
    focusRaw: 1850,
  });
  const [timecode, setTimecode] = useState("00:00:00:00");

  const mountRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const programCamRef = useRef<THREE.PerspectiveCamera | null>(null);
  const directorCamRef = useRef<THREE.PerspectiveCamera | null>(null);

  const cfgRef = useRef({
    viewCamera,
    compositeMode,
    flightPreset,
    flightSpeed,
    performerCue,
    stageTheme,
    bpm,
    performerScale,
    emissionGlow,
    fps,
    freeD,
  });

  useEffect(() => {
    cfgRef.current = {
      viewCamera,
      compositeMode,
      flightPreset,
      flightSpeed,
      performerCue,
      stageTheme,
      bpm,
      performerScale,
      emissionGlow,
      fps,
      freeD,
    };
  }, [
    viewCamera,
    compositeMode,
    flightPreset,
    flightSpeed,
    performerCue,
    stageTheme,
    bpm,
    performerScale,
    emissionGlow,
    fps,
    freeD,
  ]);

  // Subtle WebAudio kick pulse when user enables Beat Sync Audio
  useEffect(() => {
    if (!beatAudioOn) return;
    let ctx: AudioContext | null = null;
    try {
      ctx = new window.AudioContext();
    } catch {
      return;
    }
    const intervalMs = Math.max(250, Math.round((60 / Math.max(60, bpm)) * 1000));
    const timer = window.setInterval(() => {
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(118, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.21);
    }, intervalMs);

    return () => {
      window.clearInterval(timer);
      ctx?.close().catch(() => undefined);
    };
  }, [beatAudioOn, bpm]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#070b14");
    scene.fog = new THREE.FogExp2("#070b14", 0.025);
    sceneRef.current = scene;

    const w = container.clientWidth || 640;
    const h = container.clientHeight || 420;
    const programCam = new THREE.PerspectiveCamera(48, w / h, 0.1, 140);
    const directorCam = new THREE.PerspectiveCamera(50, w / h, 0.1, 160);
    directorCam.position.set(17.5, 13.5, 19.5);
    directorCam.lookAt(0, 3.0, 1.5);
    programCamRef.current = programCam;
    directorCamRef.current = directorCam;

    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lights
    const hemi = new THREE.HemisphereLight("#cbd5e1", "#0f172a", 0.7);
    const keyLight = new THREE.DirectionalLight("#e0f2fe", 1.8);
    keyLight.position.set(8, 15, 10);
    const accentLight = new THREE.PointLight("#22d3ee", 5.5, 34);
    accentLight.position.set(0, 6.5, 2.5);
    const rimLight = new THREE.PointLight("#a855f7", 4.5, 30);
    rimLight.position.set(0, 5.5, -5.0);
    scene.add(hemi, keyLight, accentLight, rimLight);

    // Physical Stage Group (can switch to holdout dark silhouette)
    const stageGroup = new THREE.Group();
    const floorMat = new THREE.MeshStandardMaterial({
      color: "#0b1120",
      roughness: 0.72,
      metalness: 0.3,
    });
    const floor: THREE.Mesh<THREE.BufferGeometry, THREE.Material> = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 36),
      floorMat
    );
    floor.rotation.x = -Math.PI / 2;
    stageGroup.add(floor);

    const grid = new THREE.GridHelper(32, 32, 0x1e293b, 0x0f172a);
    grid.position.y = 0.01;
    stageGroup.add(grid);

    const deckMat = new THREE.MeshStandardMaterial({
      color: "#111827",
      roughness: 0.45,
      metalness: 0.65,
    });
    const stageDeck: THREE.Mesh<THREE.BufferGeometry, THREE.Material> = new THREE.Mesh(
      new THREE.BoxGeometry(11, 0.9, 5.5),
      deckMat
    );
    stageDeck.position.set(0, 0.45, -1.5);
    stageGroup.add(stageDeck);

    // Central Stage LED Monolith Wall
    const monolithMat = new THREE.MeshStandardMaterial({
      color: "#0f172a",
      emissive: new THREE.Color("#22d3ee"),
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.85,
    });
    const ledWall: THREE.Mesh<THREE.BufferGeometry, THREE.Material> = new THREE.Mesh(
      new THREE.BoxGeometry(9.2, 6.4, 0.35),
      monolithMat
    );
    ledWall.position.set(0, 4.1, -3.9);
    stageGroup.add(ledWall);

    // LED Audio Bars
    const barMats: THREE.MeshStandardMaterial[] = [];
    const bars: THREE.Mesh[] = [];
    for (let i = 0; i < 12; i++) {
      const bm = new THREE.MeshStandardMaterial({
        color: "#0f172a",
        emissive: new THREE.Color("#22d3ee"),
        emissiveIntensity: 1.5,
      });
      barMats.push(bm);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1, 0.12), bm);
      bar.position.set(-4.0 + i * 0.72, 1.8, -3.68);
      bars.push(bar);
      stageGroup.add(bar);
    }

    // 4 Spidercam anchor towers
    const towerMat = new THREE.MeshStandardMaterial({
      color: "#1e293b",
      roughness: 0.5,
      metalness: 0.8,
    });
    SPIDERCAM_ANCHORS.forEach(([ax, ay, az]) => {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, ay, 8), towerMat);
      tower.position.set(ax, ay / 2, az);
      stageGroup.add(tower);
    });

    // Stylized crowd silhouette instanced mesh
    const crowdGeo = new THREE.CapsuleGeometry(0.16, 0.42, 4, 6);
    const crowdMat = new THREE.MeshStandardMaterial({
      color: "#1e293b",
      emissive: new THREE.Color("#22d3ee"),
      emissiveIntensity: 0.18,
      roughness: 0.9,
    });
    const crowdCount = 120;
    const crowd = new THREE.InstancedMesh(crowdGeo, crowdMat, crowdCount);
    const crowdSeeds = Array.from({ length: crowdCount }, (_, i) => ({
      x: ((i % 15) - 7) * 1.15 + Math.sin(i * 1.7) * 0.35,
      z: 2.2 + Math.floor(i / 15) * 1.15 + Math.cos(i * 2.1) * 0.3,
      phase: i * 0.53,
    }));
    stageGroup.add(crowd);
    scene.add(stageGroup);

    // Real-Time Broadcast AR Digital Human Performer ("Beatrix"-inspired rig)
    const performerGroup = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({
      color: "#e2e8f0",
      emissive: new THREE.Color("#22d3ee"),
      emissiveIntensity: 0.85,
      roughness: 0.22,
      metalness: 0.78,
    });
    const wingMat = new THREE.MeshStandardMaterial({
      color: "#a855f7",
      emissive: new THREE.Color("#a855f7"),
      emissiveIntensity: 1.4,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      roughness: 0.15,
    });
    const haloMat = new THREE.MeshStandardMaterial({
      color: "#ffffff",
      emissive: new THREE.Color("#22d3ee"),
      emissiveIntensity: 2.0,
    });

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.34, 1.85, 16), bodyMat);
    torso.position.y = 2.6;
    const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 1), haloMat);
    chestCore.position.set(0, 2.85, 0.36);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 20, 16), bodyMat);
    head.position.y = 4.05;
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.045, 12, 48), haloMat);
    halo.position.set(0, 4.15, -0.15);

    const leftArm = new THREE.Group();
    leftArm.position.set(-0.62, 3.35, 0);
    const leftArmMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 1.35, 6, 10), bodyMat);
    leftArmMesh.position.set(-0.22, -0.55, 0);
    leftArm.add(leftArmMesh);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.62, 3.35, 0);
    const rightArmMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 1.35, 6, 10), bodyMat);
    rightArmMesh.position.set(0.22, -0.55, 0);
    rightArm.add(rightArmMesh);

    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.quadraticCurveTo(1.8, 1.8, 3.6, 1.2);
    wingShape.quadraticCurveTo(2.4, -0.2, 1.8, -1.6);
    wingShape.quadraticCurveTo(0.8, -0.9, 0, -0.35);
    const wingGeo = new THREE.ShapeGeometry(wingShape, 12);

    const leftWing = new THREE.Mesh(wingGeo, wingMat);
    leftWing.position.set(-0.35, 3.25, -0.35);
    leftWing.scale.x = -1;
    const rightWing = new THREE.Mesh(wingGeo, wingMat);
    rightWing.position.set(0.35, 3.25, -0.35);

    performerGroup.add(torso, chestCore, head, halo, leftArm, rightArm, leftWing, rightWing);
    performerGroup.position.set(0, 1.0, -0.8);
    scene.add(performerGroup);

    // Spidercam Gondola & 4 dynamic tensioned cables (visible in Director View)
    const spiderRigGroup = new THREE.Group();
    const dollyMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.45, 0.75),
      new THREE.MeshStandardMaterial({
        color: "#f59e0b",
        emissive: new THREE.Color("#f59e0b"),
        emissiveIntensity: 0.7,
      })
    );
    const lensMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.2, 0.48, 12),
      new THREE.MeshStandardMaterial({ color: "#e2e8f0" })
    );
    lensMesh.rotation.x = Math.PI / 2;
    lensMesh.position.z = -0.45;
    dollyMesh.add(lensMesh);
    spiderRigGroup.add(dollyMesh);

    const cableMat = new THREE.LineBasicMaterial({ color: "#fbbf24", transparent: true, opacity: 0.8 });
    const cableLines = SPIDERCAM_ANCHORS.map(() => {
      const g = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(),
        new THREE.Vector3(),
      ]);
      const line = new THREE.Line(g, cableMat);
      spiderRigGroup.add(line);
      return line;
    });
    scene.add(spiderRigGroup);

    // Animation loop
    let rafId = 0;
    const startTime = performance.now();
    const dummy = new THREE.Object3D();
    let lastUiSync = 0;
    const fillWhiteMat = new THREE.MeshBasicMaterial({ color: "#ffffff", side: THREE.DoubleSide });
    const holdoutMat = new THREE.MeshBasicMaterial({ color: "#000000" });

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const now = performance.now();
      const elapsed = (now - startTime) / 1000;
      const cfg = cfgRef.current;
      const theme = THEME_PALETTES[cfg.stageTheme];

      const beatFreq = Math.max(1, cfg.bpm / 60);
      const beatPhase = elapsed * beatFreq * Math.PI * 2;
      const beatPulse = Math.pow((Math.sin(beatPhase) + 1) * 0.5, 4);

      // Update theme & lighting
      accentLight.color.set(theme.primary);
      rimLight.color.set(theme.accent);
      accentLight.intensity = (3.8 + beatPulse * 3.5) * (cfg.emissionGlow * 0.7);
      monolithMat.emissive.set(theme.primary);
      monolithMat.emissiveIntensity = 0.25 + beatPulse * 0.65;
      crowdMat.emissive.set(theme.primary);
      crowdMat.emissiveIntensity = 0.1 + beatPulse * 0.35;

      // Audio-reactive LED wall bars
      for (let i = 0; i < bars.length; i++) {
        const wave = Math.abs(Math.sin(elapsed * 3.1 + i * 0.65)) * 0.6 + beatPulse * 0.4;
        bars[i].scale.y = 0.6 + wave * 3.4;
        bars[i].position.y = 1.2 + (bars[i].scale.y * 0.5);
        barMats[i].emissive.set(i % 2 === 0 ? theme.primary : theme.accent);
      }

      // Crowd jump/sway
      for (let i = 0; i < crowdSeeds.length; i++) {
        const s = crowdSeeds[i];
        const hop = Math.abs(Math.sin(beatPhase * 0.5 + s.phase)) * 0.18 * (0.5 + beatPulse);
        dummy.position.set(s.x, 0.4 + hop, s.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        crowd.setMatrixAt(i, dummy.matrix);
      }
      crowd.instanceMatrix.needsUpdate = true;

      // Performer Cue animation
      performerGroup.scale.setScalar(cfg.performerScale);
      const bob = Math.sin(elapsed * 1.45) * 0.35;
      performerGroup.position.y = cfg.performerCue === "levitate" ? 1.55 + bob : 0.95 + bob * 0.4;
      halo.rotation.z = elapsed * 0.65;
      const wingFlap =
        cfg.performerCue === "wings_spread"
          ? 0.48 + Math.sin(elapsed * 2.2) * 0.14
          : cfg.performerCue === "drop_pulse"
          ? 0.15 + beatPulse * 0.55
          : 0.25 + Math.sin(elapsed * 1.6) * 0.18;
      leftWing.rotation.y = wingFlap;
      rightWing.rotation.y = -wingFlap;
      leftArm.rotation.z =
        cfg.performerCue === "awaken" ? -1.1 + Math.sin(elapsed * 1.2) * 0.15 : -0.35 - beatPulse * 0.25;
      rightArm.rotation.z =
        cfg.performerCue === "awaken" ? 1.1 - Math.sin(elapsed * 1.2) * 0.15 : 0.35 + beatPulse * 0.25;

      bodyMat.emissive.set(theme.primary);
      bodyMat.emissiveIntensity = cfg.emissionGlow * (0.45 + beatPulse * 0.35);
      wingMat.color.set(theme.accent);
      wingMat.emissive.set(theme.accent);
      wingMat.emissiveIntensity = cfg.emissionGlow * (0.75 + beatPulse * 0.55);
      haloMat.emissive.set(theme.primary);
      haloMat.emissiveIntensity = cfg.emissionGlow * 1.15;

      // Composite mode overrides (Fill/Key Alpha matte vs Holdout vs AR Composite)
      if (cfg.compositeMode === "fill_key") {
        scene.background = new THREE.Color("#000000");
        scene.fog = null;
        stageGroup.visible = false;
        spiderRigGroup.visible = false;
        scene.overrideMaterial = fillWhiteMat;
      } else if (cfg.compositeMode === "holdout") {
        scene.overrideMaterial = null;
        scene.background = new THREE.Color("#05070c");
        scene.fog = new THREE.FogExp2("#05070c", 0.02);
        stageGroup.visible = true;
        spiderRigGroup.visible = cfg.viewCamera === "director";
        floor.material = holdoutMat;
        stageDeck.material = holdoutMat;
        ledWall.material = holdoutMat;
      } else {
        scene.overrideMaterial = null;
        scene.background = new THREE.Color(theme.bg);
        scene.fog = new THREE.FogExp2(theme.fog, 0.024);
        stageGroup.visible = true;
        spiderRigGroup.visible = cfg.viewCamera === "director";
        floor.material = floorMat;
        stageDeck.material = deckMat;
        ledWall.material = monolithMat;
      }

      // Compute Spidercam FreeD tracking pose
      const activeFreeD = sampleSpidercamFlight(
        cfg.flightPreset,
        elapsed,
        cfg.flightSpeed,
        cfg.freeD
      );

      programCam.position.set(activeFreeD.posX, activeFreeD.posY, activeFreeD.posZ);
      const euler = new THREE.Euler(
        THREE.MathUtils.degToRad(activeFreeD.tiltDeg),
        THREE.MathUtils.degToRad(-activeFreeD.panDeg),
        THREE.MathUtils.degToRad(activeFreeD.rollDeg),
        "YXZ"
      );
      programCam.quaternion.setFromEuler(euler);
      programCam.fov = THREE.MathUtils.clamp(68 - (activeFreeD.zoomRaw / 10000) * 38, 22, 72);
      programCam.updateProjectionMatrix();

      // Move Spidercam dolly and update 4 tensioned cables
      dollyMesh.position.set(activeFreeD.posX, activeFreeD.posY, activeFreeD.posZ);
      dollyMesh.quaternion.copy(programCam.quaternion);
      cableLines.forEach((line, i) => {
        const [ax, ay, az] = SPIDERCAM_ANCHORS[i];
        const attr = line.geometry.getAttribute("position") as THREE.BufferAttribute;
        attr.setXYZ(0, ax, ay, az);
        attr.setXYZ(1, activeFreeD.posX, activeFreeD.posY + 0.12, activeFreeD.posZ);
        attr.needsUpdate = true;
      });

      const activeCam = cfg.viewCamera === "program" ? programCam : directorCam;
      renderer.render(scene, activeCam);

      if (now - lastUiSync > 90) {
        lastUiSync = now;
        setTimecode(formatSmpteTimecode(elapsed, cfg.fps));
        if (cfg.flightPreset !== "manual") {
          setFreeD(activeFreeD);
        }
      }
    };
    tick();

    const ro = new ResizeObserver(() => {
      if (!container || !rendererRef.current || !programCamRef.current || !directorCamRef.current)
        return;
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (cw > 0 && ch > 0) {
        programCamRef.current.aspect = cw / ch;
        programCamRef.current.updateProjectionMatrix();
        directorCamRef.current.aspect = cw / ch;
        directorCamRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(cw, ch);
      }
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      fillWhiteMat.dispose();
      holdoutMat.dispose();
      renderer.dispose();
    };
  }, []);

  const freedPacketHex = useMemo(() => {
    return formatFreeDHex(encodeFreeDD1Packet(freeD));
  }, [freeD]);

  const handleCopyHex = async () => {
    try {
      await navigator.clipboard.writeText(freedPacketHex);
      setCopiedHex(true);
      setTimeout(() => setCopiedHex(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleExportTelemetry = () => {
    const payload = {
      pipeline: "Broadcast AR · Spidercam LiveLink FreeD",
      timecode,
      fps,
      compositeMode,
      flightPreset,
      performerCue,
      stageTheme,
      bpm,
      freeDCamera: freeD,
      freeDD1PacketHex: freedPacketHex,
      spidercamAnchors: SPIDERCAM_ANCHORS,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `broadcast_ar_freed_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCapture = () => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const cam = viewCamera === "program" ? programCamRef.current : directorCamRef.current;
    if (!renderer || !scene || !cam) return;
    renderer.render(scene, cam);
    const dataUrl = renderer.domElement.toDataURL("image/png");
    const snap: CameraSnapshot = {
      position: [freeD.posX, freeD.posY, freeD.posZ],
      target: [0, 3.0, -0.8],
      fovDeg: Math.round(cam.fov),
      azimuthDeg: Math.round(freeD.panDeg),
      elevationDeg: Math.round(freeD.tiltDeg),
      lightingPreset: "obsidian",
    };
    onCaptureFrame(dataUrl, snap, `AR Broadcast · ${THEME_PALETTES[stageTheme].label}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 backdrop-blur-sm p-3">
      <div className="w-full max-w-[1340px] h-[90vh] flex flex-col rounded-xl bg-[#111622] border border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-3 border-b border-slate-800 bg-[#0D111A] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Radio className="w-4 h-4 text-rose-400 shrink-0" />
            <h2 className="text-sm font-semibold text-slate-100 truncate">
              {lang === "ar"
                ? "استوديو البث الواقع المعزز و Spidercam (Broadcast AR · FreeD)"
                : "Broadcast AR & Spidercam LiveLink Studio (FreeD D1)"}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              dir="ltr"
              className="hidden sm:inline font-mono text-xs text-emerald-400 px-2 py-1 rounded bg-slate-950 border border-slate-800"
            >
              TC {timecode} · {fps}fps
            </span>
            <button
              type="button"
              onClick={handleExportTelemetry}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono rounded-md bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-400 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>FreeD JSON</span>
            </button>
            <button
              type="button"
              onClick={handleCapture}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{lang === "ar" ? "التقاط البث للّوحة" : "Capture Frame"}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Close Broadcast AR Studio"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3-Column Body */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {/* Left Panel: Spidercam Rig & FreeD LiveLink Tracking */}
          <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-slate-800 bg-[#0D111A] p-3.5 overflow-y-auto space-y-4">
            <div className="space-y-2">
              <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                {lang === "ar" ? "مسار كاميرا Spidercam" : "Spidercam Flight Path"}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: "orbit", en: "Orbit Stage", ar: "دوران حول المسرح" },
                    { id: "flyover", en: "Flyover Crowd", ar: "تحليق فوق الجمهور" },
                    { id: "dolly", en: "Hero Dolly", ar: "تقدم سينمائي" },
                    { id: "manual", en: "Manual FreeD", ar: "تحكم يدوي" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFlightPreset(item.id)}
                    className={`px-2 py-1.5 text-[11px] rounded-md border text-left transition-colors truncate ${
                      flightPreset === item.id
                        ? "bg-amber-500/20 border-amber-500/50 text-amber-200"
                        : "bg-slate-900 border-slate-800 text-slate-300 hover:text-white"
                    }`}
                  >
                    {lang === "ar" ? item.ar : item.en}
                  </button>
                ))}
              </div>
              <label className="block text-[10px] font-mono text-slate-400">
                Flight Speed {flightSpeed.toFixed(1)}×
                <input
                  type="range"
                  min={0.2}
                  max={2.4}
                  step={0.1}
                  value={flightSpeed}
                  onChange={(e) => setFlightSpeed(Number(e.target.value))}
                  className="w-full accent-amber-500 mt-1"
                />
              </label>
            </div>

            {/* FreeD D1 Camera Telemetry Sliders */}
            <div className="space-y-2 border-t border-slate-800 pt-3">
              <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                LiveLink FreeD Telemetry
              </div>
              {[
                { key: "panDeg" as const, label: "Pan", min: -90, max: 90, step: 1, unit: "°" },
                { key: "tiltDeg" as const, label: "Tilt", min: -45, max: 45, step: 1, unit: "°" },
                { key: "rollDeg" as const, label: "Roll", min: -25, max: 25, step: 0.5, unit: "°" },
                { key: "posX" as const, label: "Pos X", min: -10, max: 10, step: 0.2, unit: "m" },
                { key: "posY" as const, label: "Pos Y", min: 1.5, max: 10, step: 0.2, unit: "m" },
                { key: "posZ" as const, label: "Pos Z", min: 2, max: 16, step: 0.2, unit: "m" },
                { key: "zoomRaw" as const, label: "Zoom", min: 1000, max: 9500, step: 100, unit: "" },
              ].map((ctrl) => (
                <label
                  key={ctrl.key}
                  dir="ltr"
                  className="flex items-center justify-between gap-2 text-[10px] font-mono text-slate-400"
                >
                  <span className="w-20 shrink-0">
                    {ctrl.label} {freeD[ctrl.key]}
                    {ctrl.unit}
                  </span>
                  <input
                    type="range"
                    min={ctrl.min}
                    max={ctrl.max}
                    step={ctrl.step}
                    value={freeD[ctrl.key]}
                    onChange={(e) => {
                      setFlightPreset("manual");
                      setFreeD((prev) => ({ ...prev, [ctrl.key]: Number(e.target.value) }));
                    }}
                    className="flex-1 accent-cyan-400"
                  />
                </label>
              ))}
            </div>

            {/* 29-byte FreeD D1 Packet Hex Stream */}
            <div className="space-y-1.5 border-t border-slate-800 pt-3">
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span>FreeD D1 Packet (29B)</span>
                <button
                  type="button"
                  onClick={handleCopyHex}
                  className="flex items-center gap-1 text-cyan-300 hover:text-cyan-200"
                >
                  {copiedHex ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedHex ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <div
                dir="ltr"
                className="p-2 rounded bg-slate-950 border border-slate-800 font-mono text-[10px] leading-relaxed text-emerald-300 break-all"
              >
                {freedPacketHex}
              </div>
            </div>
          </div>

          {/* Center Panel: Live Program / Director Broadcast Monitor */}
          <div className="lg:col-span-6 relative flex flex-col bg-[#070b14] min-h-[300px]">
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-slate-800 bg-[#0F141F] z-10">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setViewCamera("program")}
                  className={`flex items-center gap-1 px-2.5 py-1 text-[11px] rounded border ${
                    viewCamera === "program"
                      ? "bg-rose-500/20 border-rose-500/50 text-rose-200"
                      : "bg-slate-900 border-slate-800 text-slate-300"
                  }`}
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>{lang === "ar" ? "كاميرا البث AR" : "Program Cam"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewCamera("director")}
                  className={`flex items-center gap-1 px-2.5 py-1 text-[11px] rounded border ${
                    viewCamera === "director"
                      ? "bg-amber-500/20 border-amber-500/50 text-amber-200"
                      : "bg-slate-900 border-slate-800 text-slate-300"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{lang === "ar" ? "منظور المخرج (Spidercam)" : "Director Rig"}</span>
                </button>
              </div>

              <div className="flex items-center gap-1">
                {(
                  [
                    { id: "composite", label: "AR Comp" },
                    { id: "fill_key", label: "Fill/Key" },
                    { id: "holdout", label: "Holdout" },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setCompositeMode(mode.id)}
                    className={`px-2 py-1 text-[10px] font-mono rounded border ${
                      compositeMode === mode.id
                        ? "bg-cyan-500/15 border-cyan-500/45 text-cyan-200"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <div ref={mountRef} className="flex-1 min-h-0" />

            {/* Broadcast Safe Frame Overlay */}
            <div
              dir="ltr"
              className="absolute bottom-3 left-3 right-3 flex items-center justify-between px-3 py-1.5 rounded-md bg-black/65 backdrop-blur-sm border border-white/10 text-[11px] font-mono text-slate-300 pointer-events-none"
            >
              <span>
                CAM 0{freeD.cameraId} · {THEME_PALETTES[stageTheme].label} · {bpm} BPM
              </span>
              <span className="text-rose-400">
                {compositeMode === "fill_key"
                  ? "SDI KEY MATTE"
                  : compositeMode === "holdout"
                  ? "HOLDOUT MASK"
                  : "PGM AR LIVE"}
              </span>
            </div>
          </div>

          {/* Right Panel: Digital Performer (MetaHuman), Stage LED & Beat Sync */}
          <div className="lg:col-span-3 border-t lg:border-t-0 lg:border-l border-slate-800 bg-[#0D111A] p-3.5 overflow-y-auto space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>
                  {lang === "ar"
                    ? "حركات الشخصية الرقمية (MetaHuman)"
                    : "Digital Performer Cue"}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: "levitate", en: "Levitate", ar: "تحليق" },
                    { id: "awaken", en: "Awaken", ar: "استيقاظ" },
                    { id: "drop_pulse", en: "Drop Pulse", ar: "نبض الإيقاع" },
                    { id: "wings_spread", en: "Wings Spread", ar: "فرد الأجنحة" },
                  ] as const
                ).map((cue) => (
                  <button
                    key={cue.id}
                    type="button"
                    onClick={() => setPerformerCue(cue.id)}
                    className={`px-2 py-1.5 text-[11px] rounded-md border text-left transition-colors ${
                      performerCue === cue.id
                        ? "bg-cyan-500/20 border-cyan-500/50 text-cyan-200"
                        : "bg-slate-900 border-slate-800 text-slate-300 hover:text-white"
                    }`}
                  >
                    {lang === "ar" ? cue.ar : cue.en}
                  </button>
                ))}
              </div>

              <label className="block text-[10px] font-mono text-slate-400 pt-1">
                AR Scale {performerScale.toFixed(2)}×
                <input
                  type="range"
                  min={0.7}
                  max={2.1}
                  step={0.05}
                  value={performerScale}
                  onChange={(e) => setPerformerScale(Number(e.target.value))}
                  className="w-full accent-cyan-400 mt-1"
                />
              </label>

              <label className="block text-[10px] font-mono text-slate-400">
                Rim / Hologram Glow {emissionGlow.toFixed(1)}
                <input
                  type="range"
                  min={0.4}
                  max={3.0}
                  step={0.1}
                  value={emissionGlow}
                  onChange={(e) => setEmissionGlow(Number(e.target.value))}
                  className="w-full accent-amber-500 mt-1"
                />
              </label>
            </div>

            {/* Stage LED Theme */}
            <div className="space-y-2 border-t border-slate-800 pt-3">
              <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                {lang === "ar" ? "ثيم شاشات المسرح LED" : "Stage LED Theme"}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(Object.keys(THEME_PALETTES) as StageThemePreset[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStageTheme(key)}
                    className={`flex items-center gap-1.5 px-2 py-1.5 text-[11px] rounded-md border transition-colors truncate ${
                      stageTheme === key
                        ? "bg-slate-800 border-amber-500/50 text-white"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: THEME_PALETTES[key].primary }}
                    />
                    <span className="truncate">{THEME_PALETTES[key].label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* BPM Audio Beat Sync & Genlock FPS */}
            <div className="space-y-2.5 border-t border-slate-800 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-slate-400">
                  BPM Sync ({bpm})
                </span>
                <button
                  type="button"
                  onClick={() => setBeatAudioOn((v) => !v)}
                  className={`flex items-center gap-1 px-2 py-1 text-[10px] font-mono rounded border ${
                    beatAudioOn
                      ? "bg-emerald-500/15 border-emerald-500/45 text-emerald-300"
                      : "bg-slate-900 border-slate-800 text-slate-400"
                  }`}
                >
                  {beatAudioOn ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
                  <span>{beatAudioOn ? "Kick ON" : "Muted"}</span>
                </button>
              </div>
              <input
                type="range"
                min={80}
                max={160}
                step={1}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                className="w-full accent-rose-400"
              />

              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-1">
                <span>Genlock FPS</span>
                <div className="flex items-center gap-1">
                  {([24, 30, 60] as const).map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setFps(rate)}
                      className={`px-2 py-0.5 rounded border ${
                        fps === rate
                          ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300"
                          : "bg-slate-900 border-slate-800 text-slate-400"
                      }`}
                    >
                      {rate}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <p className="text-[11px] leading-relaxed text-slate-500 border-t border-slate-800 pt-3">
              {lang === "ar"
                ? "يحاكي خطوط إنتاج البث المباشر بالواقع المعزز باستخدام كاميرا Spidercam المعلقة بأربع كوابل وبروتوكول FreeD D1 مع مزامنة Timecode وأقنعة Fill/Key."
                : "Simulates live festival Broadcast AR with a 4-cable Spidercam rig, real 29-byte FreeD D1 LiveLink packets, SMPTE timecode genlock, and Fill/Key/Holdout passes."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
