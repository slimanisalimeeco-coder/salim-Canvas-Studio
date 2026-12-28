import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  Camera,
  Clapperboard,
  Copy,
  Download,
  Eye,
  FileJson,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Square,
  Trash2,
  Video,
  X,
} from "lucide-react";
import { CameraSnapshot, Language } from "../types";
import {
  AspectMatte,
  CAMERA_MOVES,
  CameraEasing,
  CameraMovePreset,
  PREVIZ_OBJECT_CATALOG,
  PREVIZ_SCENE_PRESETS,
  PrevizEntity,
  PrevizObjectKind,
  PrevizPassMode,
  buildAiVideoPrompt,
  evaluateCameraMove,
  focalMmToFovDeg,
  interpolateEntityPos,
} from "../utils/previzEngine";

interface PrevizStudioModalProps {
  lang: Language;
  onClose: () => void;
  onCaptureFrame: (dataUrl: string, camera: CameraSnapshot, title: string) => void;
}

const COLOR_SWATCHES = [
  "#06b6d4",
  "#ef4444",
  "#f59e0b",
  "#10b981",
  "#a855f7",
  "#ec4899",
  "#38bdf8",
  "#64748b",
];

function buildEntityMesh(
  ent: PrevizEntity,
  passMode: PrevizPassMode,
  selected: boolean
): THREE.Group {
  const grp = new THREE.Group();
  const baseColor =
    passMode === "clay" ? 0xc8c2b8 : new THREE.Color(ent.color).getHex();

  const makeMat = (hex: number, isAccent = false): THREE.Material => {
    if (passMode === "depth") {
      return new THREE.MeshDepthMaterial();
    }
    if (passMode === "id_mask") {
      return new THREE.MeshBasicMaterial({ color: isAccent ? 0xffffff : hex });
    }
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: passMode === "clay" ? 0.85 : 0.45,
      metalness: passMode === "clay" ? 0.05 : 0.15,
    });
  };

  const mainMat = makeMat(baseColor);
  const accentMat = makeMat(0xfef08a, true);

  if (ent.kind === "actor") {
    const [sx, sy, sz] = ent.scale;
    // Legs
    const legGeo = new THREE.CylinderGeometry(0.14 * sx, 0.12 * sx, 0.85 * sy, 10);
    const lLeg = new THREE.Mesh(legGeo, mainMat);
    lLeg.position.set(-0.18 * sx, 0.425 * sy, 0);
    const rLeg = new THREE.Mesh(legGeo, mainMat);
    rLeg.position.set(0.18 * sx, 0.425 * sy, 0);
    grp.add(lLeg, rLeg);

    // Torso
    const torso = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.32 * sx, 0.56 * sy, 6, 12),
      mainMat
    );
    torso.position.set(0, 1.24 * sy, 0);
    grp.add(torso);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28 * sx, 16, 14), mainMat);
    head.position.set(0, 1.94 * sy, 0);
    grp.add(head);

    // High-contrast orientation visor (so AI video models read exact eyeline & facing!)
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.34 * sx, 0.13 * sy, 0.18 * sz),
      accentMat
    );
    visor.position.set(0, 1.96 * sy, 0.24 * sz);
    grp.add(visor);

    // Simple arms
    const armGeo = new THREE.CylinderGeometry(0.09 * sx, 0.08 * sx, 0.65 * sy, 8);
    const lArm = new THREE.Mesh(armGeo, mainMat);
    lArm.position.set(-0.42 * sx, 1.22 * sy, 0);
    lArm.rotation.z = 0.14;
    const rArm = new THREE.Mesh(armGeo, mainMat);
    rArm.position.set(0.42 * sx, 1.22 * sy, 0);
    rArm.rotation.z = -0.14;
    grp.add(lArm, rArm);
  } else if (ent.kind === "vehicle") {
    const [w, h, l] = ent.scale;
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.55, l), mainMat);
    chassis.position.set(0, h * 0.45, 0);
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.84, h * 0.46, l * 0.5),
      mainMat
    );
    cabin.position.set(0, h * 0.92, -l * 0.05);
    const windshield = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.78, h * 0.34, 0.12),
      accentMat
    );
    windshield.position.set(0, h * 0.92, l * 0.22);
    grp.add(chassis, cabin, windshield);

    // 4 wheels
    const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 12);
    const wheelMat = passMode === "depth" ? new THREE.MeshDepthMaterial() : new THREE.MeshBasicMaterial({ color: 0x0f172a });
    for (const [wx, wz] of [
      [-w * 0.48, l * 0.3],
      [w * 0.48, l * 0.3],
      [-w * 0.48, -l * 0.3],
      [w * 0.48, -l * 0.3],
    ]) {
      const wh = new THREE.Mesh(wheelGeo, wheelMat);
      wh.rotation.z = Math.PI * 0.5;
      wh.position.set(wx, 0.38, wz);
      grp.add(wh);
    }
  } else if (ent.kind === "archway") {
    const [w, h, d] = ent.scale;
    const postW = w * 0.22;
    const lPost = new THREE.Mesh(new THREE.BoxGeometry(postW, h, d), mainMat);
    lPost.position.set(-w * 0.5 + postW * 0.5, h * 0.5, 0);
    const rPost = new THREE.Mesh(new THREE.BoxGeometry(postW, h, d), mainMat);
    rPost.position.set(w * 0.5 - postW * 0.5, h * 0.5, 0);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.22, d * 1.15), mainMat);
    lintel.position.set(0, h - h * 0.11, 0);
    grp.add(lPost, rPost, lintel);
  } else if (ent.kind === "tree") {
    const [w, h, d] = ent.scale;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(w * 0.16, w * 0.22, h * 0.45, 8),
      makeMat(passMode === "clay" ? 0xa39c91 : 0x5c3a21)
    );
    trunk.position.set(0, h * 0.225, 0);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(w * 0.72, 1), mainMat);
    crown.scale.set(1, (h * 0.4) / Math.max(0.5, w * 0.72), d / Math.max(0.5, w));
    crown.position.set(0, h * 0.68, 0);
    grp.add(trunk, crown);
  } else if (ent.kind === "stairs") {
    const [w, h, d] = ent.scale;
    const steps = 6;
    for (let i = 0; i < steps; i++) {
      const sh = (h * (i + 1)) / steps;
      const step = new THREE.Mesh(new THREE.BoxGeometry(w, sh, d / steps), mainMat);
      step.position.set(0, sh * 0.5, -d * 0.5 + ((i + 0.5) * d) / steps);
      grp.add(step);
    }
  } else {
    const [w, h, d] = ent.scale;
    const geo =
      ent.kind === "pillar"
        ? new THREE.CylinderGeometry(w * 0.5, w * 0.5, h, 14)
        : new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geo, mainMat);
    mesh.position.set(0, h * 0.5, 0);
    grp.add(mesh);
  }

  if (selected && passMode !== "depth" && passMode !== "id_mask") {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.12, 28),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.y = 0.04;
    grp.add(ring);
  }

  grp.rotation.y = (ent.rotDeg * Math.PI) / 180;
  return grp;
}

function disposeGroup(grp: THREE.Group) {
  while (grp.children.length > 0) {
    const c = grp.children[0];
    grp.remove(c);
    c.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.LineSegments) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material?.dispose();
      }
    });
  }
}

function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function PrevizStudioModal({
  lang,
  onClose,
  onCaptureFrame,
}: PrevizStudioModalProps) {
  const isAr = lang === "ar";
  const initialPreset = PREVIZ_SCENE_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initialPreset.id);
  const [entities, setEntities] = useState<PrevizEntity[]>(initialPreset.entities);
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(
    initialPreset.entities[0]?.id ?? null
  );
  const [cameraMove, setCameraMove] = useState<CameraMovePreset>(initialPreset.cameraMove);
  const [focalMm, setFocalMm] = useState<number>(initialPreset.focalMm);
  const [durationSec, setDurationSec] = useState<number>(initialPreset.durationSec);
  const [easing, setEasing] = useState<CameraEasing>("smooth");
  const [aspect, setAspect] = useState<AspectMatte>(initialPreset.aspect);
  const [passMode, setPassMode] = useState<PrevizPassMode>("graybox");
  const [throughLens, setThroughLens] = useState<boolean>(false);
  const [showThirds, setShowThirds] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [timeNorm, setTimeNorm] = useState<number>(0);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [copiedPrompt, setCopiedPrompt] = useState<boolean>(false);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const directorCamRef = useRef<THREE.PerspectiveCamera | null>(null);
  const shotCamRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const entitiesGroupRef = useRef<THREE.Group | null>(null);
  const pathsGroupRef = useRef<THREE.Group | null>(null);
  const camRigRef = useRef<THREE.Group | null>(null);
  const entityMeshesRef = useRef<Map<string, THREE.Group>>(new Map());
  const floorRef = useRef<THREE.Mesh | null>(null);
  const gridRef = useRef<THREE.GridHelper | null>(null);

  const timeNormRef = useRef(0);
  const isPlayingRef = useRef(isPlaying);
  const throughLensRef = useRef(throughLens);
  const entitiesRef = useRef(entities);
  const cameraMoveRef = useRef(cameraMove);
  const easingRef = useRef(easing);
  const durationRef = useRef(durationSec);
  const focalRef = useRef(focalMm);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);
  useEffect(() => {
    throughLensRef.current = throughLens;
  }, [throughLens]);
  useEffect(() => {
    entitiesRef.current = entities;
  }, [entities]);
  useEffect(() => {
    cameraMoveRef.current = cameraMove;
  }, [cameraMove]);
  useEffect(() => {
    easingRef.current = easing;
  }, [easing]);
  useEffect(() => {
    durationRef.current = durationSec;
  }, [durationSec]);
  useEffect(() => {
    focalRef.current = focalMm;
    if (shotCamRef.current) {
      shotCamRef.current.fov = focalMmToFovDeg(focalMm);
      shotCamRef.current.updateProjectionMatrix();
    }
  }, [focalMm]);

  const selectedEntity = useMemo(
    () => entities.find((e) => e.id === selectedEntityId) ?? null,
    [entities, selectedEntityId]
  );

  const generatedPrompt = useMemo(
    () =>
      buildAiVideoPrompt({
        move: cameraMove,
        focalMm,
        durationSec,
        aspect,
        entities,
        passMode,
      }),
    [cameraMove, focalMm, durationSec, aspect, entities, passMode]
  );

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
    scene.background = new THREE.Color(0x0b101b);
    sceneRef.current = scene;

    const width = container.clientWidth || 760;
    const height = container.clientHeight || 500;

    const directorCam = new THREE.PerspectiveCamera(46, width / height, 0.2, 220);
    directorCam.position.set(16, 12, 18);
    directorCamRef.current = directorCam;

    const shotCam = new THREE.PerspectiveCamera(focalMmToFovDeg(focalRef.current), width / height, 0.5, 85);
    shotCamRef.current = shotCam;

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

    const controls = new OrbitControls(directorCam, renderer.domElement);
    controls.target.set(0, 1.5, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minDistance = 4;
    controls.maxDistance = 60;
    controls.update();
    controlsRef.current = controls;

    scene.add(new THREE.HemisphereLight(0xe2e8f0, 0x1e293b, 1.25));
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.75);
    keyLight.position.set(14, 22, 12);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.85);
    rimLight.position.set(-14, 10, -14);
    scene.add(rimLight);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 60),
      new THREE.MeshStandardMaterial({ color: 0x141b2b, roughness: 0.92 })
    );
    floor.rotation.x = -Math.PI * 0.5;
    scene.add(floor);
    floorRef.current = floor;

    const grid = new THREE.GridHelper(48, 24, 0x334155, 0x1e293b);
    grid.position.y = 0.01;
    scene.add(grid);
    gridRef.current = grid;

    const entitiesGroup = new THREE.Group();
    const pathsGroup = new THREE.Group();
    scene.add(entitiesGroup, pathsGroup);
    entitiesGroupRef.current = entitiesGroup;
    pathsGroupRef.current = pathsGroup;

    // Visible 3D Camera Rig marker shown in Director Free-Cam view
    const camRig = new THREE.Group();
    const camBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.55, 1.05),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b })
    );
    const frustum = new THREE.Mesh(
      new THREE.ConeGeometry(1.15, 2.2, 4, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        wireframe: true,
        transparent: true,
        opacity: 0.85,
      })
    );
    frustum.rotation.x = Math.PI * 0.5;
    frustum.rotation.z = Math.PI * 0.25;
    frustum.position.z = 1.65;
    camRig.add(camBody, frustum);
    scene.add(camRig);
    camRigRef.current = camRig;

    let rafId = 0;
    let lastTs = performance.now();
    let uiSyncAccum = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      if (isPlayingRef.current) {
        const dur = Math.max(0.5, durationRef.current);
        timeNormRef.current = (timeNormRef.current + dt / dur) % 1;
        uiSyncAccum += dt;
        if (uiSyncAccum >= 0.05) {
          uiSyncAccum = 0;
          setTimeNorm(timeNormRef.current);
        }
      }

      const t = timeNormRef.current;
      const list = entitiesRef.current;
      let heroPos: [number, number, number] = [0, 0, 0];
      let foundHero = false;

      for (const ent of list) {
        const mesh = entityMeshesRef.current.get(ent.id);
        const pos = interpolateEntityPos(ent, t);
        if (!foundHero && (ent.kind === "actor" || ent.kind === "vehicle")) {
          heroPos = pos;
          foundHero = true;
        }
        if (mesh) {
          const moved =
            Math.hypot(ent.endPos[0] - ent.startPos[0], ent.endPos[2] - ent.startPos[2]) > 0.15;
          const bob = ent.kind === "actor" && moved ? Math.abs(Math.sin(t * Math.PI * 8)) * 0.14 : 0;
          mesh.position.set(pos[0], pos[1] + bob, pos[2]);
        }
      }

      const { pos: cPos, target: cTarget } = evaluateCameraMove(
        cameraMoveRef.current,
        t,
        easingRef.current,
        heroPos
      );
      shotCam.position.set(cPos[0], cPos[1], cPos[2]);
      shotCam.lookAt(cTarget[0], cTarget[1], cTarget[2]);

      camRig.position.set(cPos[0], cPos[1], cPos[2]);
      camRig.lookAt(cTarget[0], cTarget[1], cTarget[2]);
      camRig.visible = !throughLensRef.current;
      pathsGroup.visible = !throughLensRef.current;

      controls.update();
      renderer.render(scene, throughLensRef.current ? shotCam : directorCam);
    };
    rafId = requestAnimationFrame(animate);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      directorCam.aspect = w / h;
      directorCam.updateProjectionMatrix();
      shotCam.aspect = w / h;
      shotCam.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      disposeGroup(entitiesGroup);
      disposeGroup(pathsGroup);
      disposeGroup(camRig);
      floor.geometry.dispose();
      (floor.material as THREE.Material).dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      rendererRef.current = null;
      sceneRef.current = null;
    };
  }, []);

  // Rebuild entity meshes, camera path spline & pass backgrounds reactively
  useEffect(() => {
    const entitiesGroup = entitiesGroupRef.current;
    const pathsGroup = pathsGroupRef.current;
    const scene = sceneRef.current;
    const floor = floorRef.current;
    const grid = gridRef.current;
    if (!entitiesGroup || !pathsGroup || !scene || !floor || !grid) return;

    // Pass styling
    if (passMode === "depth") {
      scene.background = new THREE.Color(0x000000);
      floor.material = new THREE.MeshDepthMaterial();
      grid.visible = false;
    } else if (passMode === "id_mask") {
      scene.background = new THREE.Color(0x020617);
      floor.material = new THREE.MeshBasicMaterial({ color: 0x0f172a });
      grid.visible = false;
    } else if (passMode === "clay") {
      scene.background = new THREE.Color(0x1f2228);
      floor.material = new THREE.MeshStandardMaterial({ color: 0x4b4e54, roughness: 0.92 });
      grid.visible = true;
    } else {
      scene.background = new THREE.Color(0x0b101b);
      floor.material = new THREE.MeshStandardMaterial({ color: 0x141b2b, roughness: 0.92 });
      grid.visible = true;
    }

    // Entities
    disposeGroup(entitiesGroup);
    entityMeshesRef.current.clear();
    for (const ent of entities) {
      const grp = buildEntityMesh(ent, passMode, ent.id === selectedEntityId);
      const pos = interpolateEntityPos(ent, timeNormRef.current);
      grp.position.set(pos[0], pos[1], pos[2]);
      entitiesGroup.add(grp);
      entityMeshesRef.current.set(ent.id, grp);
    }

    // Motion paths (entity start->end + camera spline track)
    disposeGroup(pathsGroup);
    const hero =
      entities.find((e) => e.kind === "actor" || e.kind === "vehicle") ?? null;

    const camPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 48; i++) {
      const tt = i / 48;
      const hPos = hero ? interpolateEntityPos(hero, tt) : ([0, 0, 0] as [number, number, number]);
      const { pos } = evaluateCameraMove(cameraMove, tt, easing, hPos);
      camPts.push(new THREE.Vector3(pos[0], pos[1], pos[2]));
    }
    const camTrack = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(camPts),
      new THREE.LineBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.9 })
    );
    pathsGroup.add(camTrack);

    for (const ent of entities) {
      const moved =
        Math.hypot(ent.endPos[0] - ent.startPos[0], ent.endPos[2] - ent.startPos[2]) > 0.15;
      if (!moved) continue;
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(ent.startPos[0], ent.startPos[1] + 0.15, ent.startPos[2]),
          new THREE.Vector3(ent.endPos[0], ent.endPos[1] + 0.15, ent.endPos[2]),
        ]),
        new THREE.LineBasicMaterial({ color: new THREE.Color(ent.color) })
      );
      pathsGroup.add(line);
    }
  }, [entities, selectedEntityId, passMode, cameraMove, easing]);

  const loadPreset = (presetId: string) => {
    const p = PREVIZ_SCENE_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    setActivePresetId(p.id);
    setEntities(p.entities.map((e) => ({ ...e, startPos: [...e.startPos], endPos: [...e.endPos], scale: [...e.scale] })));
    setSelectedEntityId(p.entities[0]?.id ?? null);
    setCameraMove(p.cameraMove);
    setFocalMm(p.focalMm);
    setDurationSec(p.durationSec);
    setAspect(p.aspect);
    timeNormRef.current = 0;
    setTimeNorm(0);
  };

  const addEntity = (kind: PrevizObjectKind) => {
    const meta = PREVIZ_OBJECT_CATALOG.find((c) => c.kind === kind)!;
    const id = `${kind}-${Date.now()}`;
    const offset = ((entities.length % 5) - 2) * 1.4;
    const newEnt: PrevizEntity = {
      id,
      label: `${meta.en} ${entities.length + 1}`,
      kind,
      color: meta.defaultColor,
      startPos: [offset, 0, kind === "actor" ? 2 : -1],
      endPos: [offset, 0, kind === "actor" ? -2 : -1],
      rotDeg: 0,
      scale: [...meta.defaultScale],
    };
    setEntities((prev) => [...prev, newEnt]);
    setSelectedEntityId(id);
  };

  const updateSelected = (patch: Partial<PrevizEntity>) => {
    if (!selectedEntityId) return;
    setEntities((prev) =>
      prev.map((e) => (e.id === selectedEntityId ? { ...e, ...patch } : e))
    );
  };

  const handleCapture = () => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const cam = throughLens ? shotCamRef.current : directorCamRef.current;
    if (!renderer || !scene || !cam) return;
    renderer.render(scene, cam);
    const dataUrl = renderer.domElement.toDataURL("image/png");
    const target = controlsRef.current?.target ?? new THREE.Vector3(0, 1.3, 0);
    const offset = cam.position.clone().sub(target);
    const radius = Math.max(0.001, offset.length());
    const snapshot: CameraSnapshot = {
      position: [cam.position.x, cam.position.y, cam.position.z],
      target: [target.x, target.y, target.z],
      fovDeg: cam.fov,
      azimuthDeg: Math.round((Math.atan2(offset.x, offset.z) * 180) / Math.PI),
      elevationDeg: Math.round(
        (Math.asin(Math.max(-1, Math.min(1, offset.y / radius))) * 180) / Math.PI
      ),
      lightingPreset: passMode === "clay" ? "atrium" : "obsidian",
    };
    onCaptureFrame(
      dataUrl,
      snapshot,
      `${isAr ? "معاينة إخراجية 3D" : "3D Previz"}: ${cameraMove} (${focalMm}mm)`
    );
  };

  const handleRecordWebm = () => {
    const renderer = rendererRef.current;
    if (!renderer || isRecording) return;
    if (typeof MediaRecorder === "undefined" || !renderer.domElement.captureStream) {
      handleCapture();
      return;
    }

    setThroughLens(true);
    throughLensRef.current = true;
    timeNormRef.current = 0;
    setTimeNorm(0);
    setIsPlaying(true);
    isPlayingRef.current = true;
    setIsRecording(true);

    try {
      const stream = renderer.domElement.captureStream(30);
      const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm";
      const rec = new MediaRecorder(stream, { mimeType: mime });
      const chunks: BlobPart[] = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      rec.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        downloadBlob(`previz_${activePresetId}_${focalMm}mm.webm`, blob);
        setIsRecording(false);
      };
      rec.start();
      window.setTimeout(() => {
        if (rec.state !== "inactive") rec.stop();
      }, Math.min(10000, Math.round(durationSec * 1000)));
    } catch {
      setIsRecording(false);
    }
  };

  const handleExportJson = () => {
    const spec = {
      shotName: activePresetId,
      durationSec,
      focalMm,
      aspect,
      passMode,
      cameraMove,
      easing,
      entities,
      aiVideoPrompt: generatedPrompt,
    };
    downloadBlob(
      `previz_${activePresetId}.json`,
      new Blob([JSON.stringify(spec, null, 2)], { type: "application/json" })
    );
  };

  const handleCopyPrompt = () => {
    navigator.clipboard?.writeText(generatedPrompt).catch(() => undefined);
    setCopiedPrompt(true);
    window.setTimeout(() => setCopiedPrompt(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-5"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="w-full max-w-[1460px] h-[92vh] bg-[#0D111A] border border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header */}
        <header className="h-14 px-4 border-b border-slate-800 bg-[#111622] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-orange-500/15 border border-orange-500/40 flex items-center justify-center shrink-0">
              <Clapperboard className="w-4 h-4 text-orange-400" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-white truncate">
                {isAr
                  ? "استوديو المعاينة السينمائية 3D (بدون Blender)"
                  : "No-Blender 3D Previz Studio for AI Movies"}
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                {isAr
                  ? "تخطيط Graybox ملون • حركات الكاميرا • تسجيل فيديو WebM • تمرير Depth / ID • وحدة Rust أصلية"
                  : "Color-Coded Graybox • Camera Choreography • WebM Recording • Depth / ID Passes • Native Rust Module"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setThroughLens((v) => !v)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md border transition-colors ${
                throughLens
                  ? "bg-orange-500/20 border-orange-400 text-orange-200 font-medium"
                  : "bg-slate-900 border-slate-700 text-slate-300 hover:text-white"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{throughLens ? (isAr ? "من عدسة الكاميرا" : "Through Lens") : isAr ? "منظور المخرج" : "Director Cam"}</span>
            </button>
            <button
              type="button"
              onClick={handleRecordWebm}
              disabled={isRecording}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                isRecording
                  ? "bg-red-600 border-red-400 text-white animate-pulse"
                  : "bg-red-500/15 border-red-500/40 text-red-200 hover:bg-red-500/25"
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>{isRecording ? (isAr ? "جارٍ التسجيل..." : "Recording...") : isAr ? "تسجيل WebM" : "Record WebM"}</span>
            </button>
            <button
              type="button"
              onClick={handleCapture}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-orange-600 hover:bg-orange-500 text-white transition-colors"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{isAr ? "التقاط للمشهد" : "Capture"}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md bg-slate-900 border border-slate-700 text-slate-400 hover:text-white"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
          {/* Left Panel: Scene Scripts & Camera Rig */}
          <aside className="w-full lg:w-72 border-b lg:border-b-0 lg:border-e border-slate-800 bg-[#111622] p-3.5 overflow-y-auto space-y-4 shrink-0">
            <div>
              <div className="text-xs font-semibold text-slate-200 mb-2">
                {isAr ? "مشاهد سينمائية جاهزة" : "Instant Scene Scripts"}
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {PREVIZ_SCENE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => loadPreset(p.id)}
                    className={`text-start px-2.5 py-2 rounded-lg border transition-colors ${
                      activePresetId === p.id
                        ? "bg-orange-500/15 border-orange-400/60 text-white"
                        : "bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    <div className="text-xs font-medium">{isAr ? p.nameAr : p.nameEn}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                      {isAr ? p.descAr : p.descEn}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-slate-800">
              <div className="text-xs font-semibold text-slate-200">
                {isAr ? "حركة الكاميرا والعدسة" : "Camera Choreography"}
              </div>
              <select
                value={cameraMove}
                onChange={(e) => setCameraMove(e.target.value as CameraMovePreset)}
                className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white"
              >
                {CAMERA_MOVES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {isAr ? m.ar : m.en}
                  </option>
                ))}
              </select>

              <div className="flex flex-wrap gap-1">
                {[18, 24, 35, 50, 85].map((mm) => (
                  <button
                    key={mm}
                    type="button"
                    onClick={() => setFocalMm(mm)}
                    className={`px-2 py-1 text-[10px] font-mono rounded border ${
                      focalMm === mm
                        ? "bg-orange-500/20 border-orange-400 text-orange-200"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    {mm}mm
                  </button>
                ))}
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-300">{isAr ? "مدة اللقطة" : "Shot Duration"}</span>
                  <span className="font-mono text-orange-300">{durationSec.toFixed(1)}s</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={10}
                  step={0.5}
                  value={durationSec}
                  onChange={(e) => setDurationSec(parseFloat(e.target.value))}
                  className="w-full accent-orange-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-1">
                {(["16:9", "2.39:1", "9:16"] as AspectMatte[]).map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setAspect(a)}
                    className={`py-1 rounded text-[10px] font-mono border ${
                      aspect === a
                        ? "bg-cyan-500/20 border-cyan-400 text-cyan-200"
                        : "bg-slate-900 border-slate-800 text-slate-400"
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-1">
                {(["smooth", "linear", "dramatic"] as CameraEasing[]).map((ez) => (
                  <button
                    key={ez}
                    type="button"
                    onClick={() => setEasing(ez)}
                    className={`py-1 rounded text-[10px] capitalize border ${
                      easing === ez
                        ? "bg-amber-500/20 border-amber-400 text-amber-200"
                        : "bg-slate-900 border-slate-800 text-slate-400"
                    }`}
                  >
                    {ez}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="text-xs font-semibold text-slate-200">
                {isAr ? "طبقات التصدير لفيديو AI" : "AI Video Render Pass"}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ["graybox", isAr ? "Graybox ملون" : "Color Graybox"],
                    ["clay", isAr ? "طين محايد" : "Neutral Clay"],
                    ["depth", isAr ? "خريطة العمق" : "Depth Pass"],
                    ["id_mask", isAr ? "أقنعة الهوية" : "ID Mask"],
                  ] as Array<[PrevizPassMode, string]>
                ).map(([pm, label]) => (
                  <button
                    key={pm}
                    type="button"
                    onClick={() => setPassMode(pm)}
                    className={`py-1.5 px-2 rounded text-[11px] border ${
                      passMode === pm
                        ? "bg-orange-500/20 border-orange-400 text-white font-medium"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={showThirds}
                  onChange={(e) => setShowThirds(e.target.checked)}
                  className="accent-orange-500 rounded"
                />
                <span>{isAr ? "إظهار شبكة قاعدة الأثلاث" : "Rule-of-thirds overlay"}</span>
              </label>
            </div>
          </aside>

          {/* Center 3D Viewport + Timeline */}
          <main className="flex-1 min-h-[360px] flex flex-col bg-[#0b101b] overflow-hidden">
            <div className="relative flex-1 min-h-0 overflow-hidden">
              <div ref={mountRef} className="w-full h-full" />

              {/* Cinematic Aspect Ratio Matte + Rule of Thirds (only in Through Lens mode) */}
              {throughLens && (
                <div className="pointer-events-none absolute inset-0">
                  {aspect === "2.39:1" && (
                    <>
                      <div className="absolute top-0 inset-x-0 h-[12%] bg-black/95 border-b border-orange-500/30" />
                      <div className="absolute bottom-0 inset-x-0 h-[12%] bg-black/95 border-t border-orange-500/30" />
                    </>
                  )}
                  {aspect === "9:16" && (
                    <>
                      <div className="absolute inset-y-0 start-0 w-[29%] bg-black/92 border-e border-orange-500/30" />
                      <div className="absolute inset-y-0 end-0 w-[29%] bg-black/92 border-s border-orange-500/30" />
                    </>
                  )}
                  {showThirds && (
                    <div className="absolute inset-0">
                      <div className="absolute inset-y-0 start-1/3 w-px bg-white/15" />
                      <div className="absolute inset-y-0 start-2/3 w-px bg-white/15" />
                      <div className="absolute inset-x-0 top-1/3 h-px bg-white/15" />
                      <div className="absolute inset-x-0 top-2/3 h-px bg-white/15" />
                    </div>
                  )}
                </div>
              )}

              {/* Top HUD */}
              <div className="pointer-events-none absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                <div className="bg-[#0D111A]/85 backdrop-blur border border-slate-700/70 rounded-lg px-2.5 py-1 text-[11px] font-mono flex items-center gap-2">
                  <span className="text-orange-300 font-semibold">{focalMm}mm</span>
                  <span className="text-slate-600">|</span>
                  <span className="text-cyan-300">{aspect}</span>
                  <span className="text-slate-600">|</span>
                  <span className="text-slate-300 uppercase">{passMode}</span>
                </div>
                <div className="bg-[#0D111A]/85 backdrop-blur border border-slate-700/70 rounded-lg px-2.5 py-1 text-[11px] font-mono text-slate-300">
                  {(timeNorm * durationSec).toFixed(2)}s / {durationSec.toFixed(1)}s
                </div>
              </div>
            </div>

            {/* Timeline Transport Bar */}
            <div className="h-14 px-4 border-t border-slate-800 bg-[#111622] flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="w-8 h-8 rounded-full bg-orange-500 hover:bg-orange-400 text-slate-950 flex items-center justify-center shrink-0"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  timeNormRef.current = 0;
                  setTimeNorm(0);
                }}
                className="p-2 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white shrink-0"
              >
                <Square className="w-3 h-3" />
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.005}
                value={timeNorm}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  timeNormRef.current = v;
                  setTimeNorm(v);
                }}
                className="flex-1 accent-orange-500"
              />
              <button
                type="button"
                onClick={() => {
                  const cam = directorCamRef.current;
                  const ctrl = controlsRef.current;
                  if (cam && ctrl) {
                    cam.position.set(16, 12, 18);
                    ctrl.target.set(0, 1.5, 0);
                    ctrl.update();
                  }
                }}
                className="p-2 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white shrink-0"
                title={isAr ? "إعادة الكاميرا" : "Reset director cam"}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </main>

          {/* Right Panel: Blocking Stage Builder & AI Video Prompt */}
          <aside className="w-full lg:w-80 border-t lg:border-t-0 lg:border-s border-slate-800 bg-[#111622] p-3.5 overflow-y-auto space-y-4 shrink-0">
            {/* Add Graybox Actors / Props */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-200">
                {isAr ? "إضافة عناصر Graybox" : "Add Blocking Objects"}
              </div>
              <div className="flex flex-wrap gap-1">
                {PREVIZ_OBJECT_CATALOG.map((item) => (
                  <button
                    key={item.kind}
                    type="button"
                    onClick={() => addEntity(item.kind)}
                    className="flex items-center gap-1 px-2 py-1 rounded text-[10px] bg-slate-900 border border-slate-800 text-slate-300 hover:border-orange-400/60 hover:text-white"
                  >
                    <Plus className="w-2.5 h-2.5 text-orange-400" />
                    <span>{isAr ? item.ar : item.en}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Scene Hierarchy */}
            <div className="space-y-1.5 max-h-40 overflow-y-auto pe-0.5">
              {entities.map((ent) => (
                <button
                  key={ent.id}
                  type="button"
                  onClick={() => setSelectedEntityId(ent.id)}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md border text-[11px] ${
                    ent.id === selectedEntityId
                      ? "bg-orange-500/15 border-orange-400/60 text-white"
                      : "bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600"
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: ent.color }}
                    />
                    <span className="truncate">{ent.label}</span>
                  </span>
                  <span className="text-[9px] font-mono text-slate-500">{ent.kind}</span>
                </button>
              ))}
            </div>

            {/* Selected Entity Inspector */}
            {selectedEntity && (
              <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={selectedEntity.label}
                    onChange={(e) => updateSelected({ label: e.target.value })}
                    className="flex-1 bg-[#0D111A] border border-slate-700 rounded px-2 py-1 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setEntities((prev) => prev.filter((e) => e.id !== selectedEntity.id));
                      setSelectedEntityId(null);
                    }}
                    className="p-1.5 rounded bg-slate-800 text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {COLOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => updateSelected({ color: hex })}
                      className={`w-5 h-5 rounded-full border-2 ${
                        selectedEntity.color === hex ? "border-white scale-110" : "border-transparent"
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                  <label className="space-y-0.5">
                    <span className="text-slate-400">Start X</span>
                    <input
                      type="number"
                      step={0.5}
                      value={selectedEntity.startPos[0]}
                      onChange={(e) =>
                        updateSelected({
                          startPos: [parseFloat(e.target.value) || 0, selectedEntity.startPos[1], selectedEntity.startPos[2]],
                        })
                      }
                      className="w-full bg-[#0D111A] border border-slate-700 rounded px-1.5 py-1 text-white"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-slate-400">Start Z</span>
                    <input
                      type="number"
                      step={0.5}
                      value={selectedEntity.startPos[2]}
                      onChange={(e) =>
                        updateSelected({
                          startPos: [selectedEntity.startPos[0], selectedEntity.startPos[1], parseFloat(e.target.value) || 0],
                        })
                      }
                      className="w-full bg-[#0D111A] border border-slate-700 rounded px-1.5 py-1 text-white"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-slate-400">End X</span>
                    <input
                      type="number"
                      step={0.5}
                      value={selectedEntity.endPos[0]}
                      onChange={(e) =>
                        updateSelected({
                          endPos: [parseFloat(e.target.value) || 0, selectedEntity.endPos[1], selectedEntity.endPos[2]],
                        })
                      }
                      className="w-full bg-[#0D111A] border border-slate-700 rounded px-1.5 py-1 text-white"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-slate-400">End Z</span>
                    <input
                      type="number"
                      step={0.5}
                      value={selectedEntity.endPos[2]}
                      onChange={(e) =>
                        updateSelected({
                          endPos: [selectedEntity.endPos[0], selectedEntity.endPos[1], parseFloat(e.target.value) || 0],
                        })
                      }
                      className="w-full bg-[#0D111A] border border-slate-700 rounded px-1.5 py-1 text-white"
                    />
                  </label>
                </div>

                <div>
                  <div className="flex justify-between text-[10px] mb-0.5">
                    <span className="text-slate-400">{isAr ? "زاوية الاتجاه" : "Facing Angle"}</span>
                    <span className="font-mono text-amber-300">{selectedEntity.rotDeg}°</span>
                  </div>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={5}
                    value={selectedEntity.rotDeg}
                    onChange={(e) => updateSelected({ rotDeg: parseInt(e.target.value, 10) })}
                    className="w-full accent-amber-500"
                  />
                </div>
              </div>
            )}

            {/* Auto AI Video Prompt */}
            <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">
                  {isAr ? "موجه فيديو AI الجاهز" : "AI Video Motion Prompt"}
                </span>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="flex items-center gap-1 text-[10px] text-orange-300 hover:text-white"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedPrompt ? (isAr ? "تم النسخ!" : "Copied!") : isAr ? "نسخ" : "Copy"}</span>
                </button>
              </div>
              <p className="text-[10px] leading-relaxed text-slate-300 bg-[#0D111A] border border-slate-800 rounded p-2">
                {generatedPrompt}
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="flex items-center justify-center gap-1 py-1.5 rounded text-[11px] bg-slate-800 border border-slate-700 text-amber-200 hover:bg-slate-700"
                >
                  <FileJson className="w-3 h-3" />
                  <span>Shot JSON</span>
                </button>
                <button
                  type="button"
                  onClick={handleRecordWebm}
                  className="flex items-center justify-center gap-1 py-1.5 rounded text-[11px] bg-orange-600/25 border border-orange-500/50 text-orange-200 hover:bg-orange-600/40"
                >
                  <Download className="w-3 h-3" />
                  <span>WebM</span>
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
