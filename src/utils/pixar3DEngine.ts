import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { AtmosphereKind, SceneSetting } from "./stickmanArt";
import {
  DEFAULT_PIXAR_PHYSICS,
  PIXAR_MOOD_CONFIGS,
  type PixarCameraMove,
  type PixarCharacterActor,
  type PixarCustom3DObject,
  type PixarEnvironmentDesign,
  type PixarLightingMood,
  type PixarPhysicsBodyKind,
  type PixarPhysicsConfig,
  type PixarPhysicsPreset,
  type PixarWordTiming,
  type PixarWorldProp,
} from "./pixar3DTypes";
import {
  animatePixarCharacterRig,
  buildPixarCharacterRig,
  type PixarRigRefs,
} from "./pixar3DCharacters";
import { buildPixarWorldEnvironment } from "./pixar3DWorlds";
import { PixarPhysicsWorld, type PhysicsActorSample } from "./pixarPhysicsEngine";
import { computeLipSyncAndWordIndex } from "./subtitleSync";
import {
  drawJournalistForegroundAndBroadcastHud,
  type JournalistOverlayConfig,
} from "./journalistStudioTypes";

export interface PixarCompositeFrameInput {
  displayCanvas: HTMLCanvasElement;
  width: number;
  height: number;
  tNorm: number;
  elapsedSec: number;
  lightingMood: PixarLightingMood;
  setting: SceneSetting;
  atmosphere: AtmosphereKind;
  cameraMove: PixarCameraMove;
  physics?: PixarPhysicsConfig;
  sceneKey?: string;
  orbitOffset?: { yaw: number; pitch: number; zoom: number };
  actors: PixarCharacterActor[];
  props: PixarWorldProp[];
  environmentDesign?: PixarEnvironmentDesign;
  customObjects?: PixarCustom3DObject[];
  headline: string;
  subtitle?: string;
  captionText?: string;
  sceneBadge?: string;
  isRtl: boolean;
  isSpeaking?: boolean;
  voiceTimeSec?: number;
  wordTimings?: PixarWordTiming[];
  journalistConfig?: JournalistOverlayConfig;
}

function disposeObjectTree(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      mat.forEach((m) => m.dispose());
    } else if (mat) {
      mat.dispose();
    }
  });
}

function detectSoftwareGl(): boolean {
  try {
    const testCanvas = document.createElement("canvas");
    const gl = testCanvas.getContext("webgl2");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class Pixar3DRendererEngine {
  private webglCanvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private envRT: THREE.WebGLRenderTarget;
  private isSoftwareGl: boolean;
  private physicsWorld: PixarPhysicsWorld;

  private activeWorldKey = "";
  private activeActorsKey = "";
  private worldGroup: THREE.Group | null = null;
  private particles: THREE.Points | null = null;
  private worldTextures: THREE.Texture[] = [];
  private actorRigs: Array<{ actorId: string; rig: PixarRigRefs }> = [];

  private swayObjects: THREE.Object3D[] = [];
  private wheelObjects: THREE.Object3D[] = [];
  private vehicleObjects: THREE.Object3D[] = [];
  private cloudObjects: THREE.Object3D[] = [];
  private customFloatObjects: THREE.Object3D[] = [];
  private customSpinObjects: THREE.Object3D[] = [];
  private actorSamples: PhysicsActorSample[] = [];

  private lastElapsedSec = 0;
  private lastTNorm = 0;
  private curOrbitYaw = 0;
  private curOrbitPitch = 0;
  private curOrbitZoom = 0;

  constructor() {
    this.isSoftwareGl = detectSoftwareGl();
    this.webglCanvas = document.createElement("canvas");
    this.webglCanvas.width = 960;
    this.webglCanvas.height = 540;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.webglCanvas,
      antialias: !this.isSoftwareGl,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(1);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 120);
    this.camera.position.set(0, 2.05, 6.4);

    this.physicsWorld = new PixarPhysicsWorld(this.scene);
  }

  public resetPhysics(preset?: PixarPhysicsPreset) {
    this.physicsWorld.reset(preset);
  }

  public spawnPhysicsBurst(kind: PixarPhysicsBodyKind) {
    this.physicsWorld.spawnBurst(kind, 0, 0.25);
  }

  public pokeAtNdc(ndcX: number, ndcY: number): boolean {
    return this.physicsWorld.pokeAtNdc(ndcX, ndcY, this.camera);
  }

  private ensureSize(width: number, height: number) {
    const targetW = this.isSoftwareGl ? Math.min(width, 960) : width;
    const targetH = Math.round((targetW * height) / Math.max(1, width));
    if (this.webglCanvas.width !== targetW || this.webglCanvas.height !== targetH) {
      this.renderer.setSize(targetW, targetH, false);
      this.camera.aspect = width / Math.max(1, height);
      this.camera.updateProjectionMatrix();
    }
  }

  private syncWorldAndActors(input: PixarCompositeFrameInput) {
    const worldKey = JSON.stringify({
      s: input.setting,
      m: input.lightingMood,
      a: input.atmosphere,
      p: input.props,
      ed: input.environmentDesign,
      co: input.customObjects,
    });
    if (worldKey !== this.activeWorldKey) {
      if (this.worldGroup) {
        this.scene.remove(this.worldGroup);
        disposeObjectTree(this.worldGroup);
        this.worldTextures.forEach((t) => t.dispose());
        this.worldTextures = [];
        this.worldGroup = null;
        this.particles = null;
      }
      this.swayObjects = [];
      this.wheelObjects = [];
      this.vehicleObjects = [];
      this.cloudObjects = [];
      this.customFloatObjects = [];
      this.customSpinObjects = [];

      const moodCfg =
        PIXAR_MOOD_CONFIGS.find((m) => m.id === input.lightingMood) ?? PIXAR_MOOD_CONFIGS[0];
      this.scene.fog = new THREE.FogExp2(input.environmentDesign?.fogHex || moodCfg.fogColor, 0.02);
      const built = buildPixarWorldEnvironment({
        setting: input.setting,
        mood: input.lightingMood,
        atmosphere: input.atmosphere,
        props: input.props,
        environmentDesign: input.environmentDesign,
        customObjects: input.customObjects,
        maxAnisotropy: this.renderer.capabilities.getMaxAnisotropy(),
      });
      this.worldGroup = built.worldGroup;
      this.particles = built.particles;
      this.worldTextures = built.disposeTextures;

      // Cache dynamic foliage/vehicle/cloud/custom-object meshes once per world build (Zero traverse in renderFrame)
      this.worldGroup.traverse((child) => {
        if (child.userData.sway) this.swayObjects.push(child);
        if (child.userData.wheel) this.wheelObjects.push(child);
        if (child.userData.vehicle) this.vehicleObjects.push(child);
        if (child.userData.cloudDrift) this.cloudObjects.push(child);
        if (child.userData.customFloat) this.customFloatObjects.push(child);
        if (child.userData.customSpinSpeed) this.customSpinObjects.push(child);
      });

      this.scene.add(this.worldGroup);
      if (!this.isSoftwareGl) {
        this.renderer.compile(this.scene, this.camera);
      }
      this.activeWorldKey = worldKey;
    }

    const actorsKey = JSON.stringify(
      input.actors.map((a) => ({
        id: a.id,
        name: a.name,
        arch: a.archetype,
        pc: a.primaryColor,
        sc: a.secondaryColor,
        st: a.skinTone,
        hc: a.hairColor,
        ec: a.eyeColor,
        hs: a.hairStyle,
        acc: a.accessory,
        cc: a.capeColor,
        out: a.outfit,
        scale: a.scale,
        mic: Boolean(a.hasMicProp),
        rb: a.roleBadge ?? "none",
      }))
    );
    if (actorsKey !== this.activeActorsKey) {
      for (const item of this.actorRigs) {
        this.scene.remove(item.rig.root);
        disposeObjectTree(item.rig.root);
      }
      this.actorRigs = input.actors.map((actor) => {
        const rig = buildPixarCharacterRig(actor);
        this.scene.add(rig.root);
        return { actorId: actor.id, rig };
      });
      this.activeActorsKey = actorsKey;
    }
  }

  public renderFrame(input: PixarCompositeFrameInput) {
    this.ensureSize(input.width, input.height);
    this.syncWorldAndActors(input);

    const dt =
      this.lastElapsedSec > 0
        ? Math.min(0.04, Math.max(0.001, input.elapsedSec - this.lastElapsedSec))
        : 1 / 60;
    this.lastElapsedSec = input.elapsedSec;

    const physCfg = input.physics ?? DEFAULT_PIXAR_PHYSICS;
    const sceneSig = input.sceneKey ?? `${input.setting}|${input.lightingMood}`;
    if (input.tNorm < this.lastTNorm - 0.55) {
      // Loop wrapped back to start -> respawn crisp physics props for replay
      this.physicsWorld.reset(physCfg.preset, sceneSig);
    } else {
      this.physicsWorld.syncPresetIfChanged(physCfg, sceneSig);
    }
    this.lastTNorm = input.tNorm;

    // Populate actor world samples (pre-allocated array) for physics collision + squash-stretch
    while (this.actorSamples.length < input.actors.length) {
      this.actorSamples.push({
        id: "",
        x: 0,
        y: 0,
        z: 0,
        radius: 0.42,
        action: "idle",
        expression: "happy",
      });
    }
    this.actorSamples.length = input.actors.length;

    for (let i = 0; i < input.actors.length; i++) {
      const actor = input.actors[i];
      const s = this.actorSamples[i];
      s.id = actor.id;
      s.x = actor.startX + (actor.endX - actor.startX) * input.tNorm;
      s.z = actor.zPos;
      s.radius = 0.42 * (actor.scale || 1);
      s.action = actor.action;
      s.expression = actor.expression;
      if (actor.action === "jump" || actor.action === "celebrate") {
        s.y = Math.max(0, Math.sin(input.elapsedSec * 4.2)) * 0.46;
      } else if (actor.action === "run") {
        s.y = Math.abs(Math.sin(input.elapsedSec * 9.5)) * 0.09;
      } else if (actor.action === "walk") {
        s.y = Math.abs(Math.sin(input.elapsedSec * 5.4)) * 0.045;
      } else {
        s.y = 0;
      }
    }

    const physFeedback = this.physicsWorld.step(dt, physCfg, this.actorSamples, input.elapsedSec);

    const captionWords = input.captionText?.trim()
      ? input.captionText.trim().split(/\s+/)
      : [];
    const speakingNow = Boolean(input.isSpeaking);
    const { activeWordIdx, mouthOpen } = computeLipSyncAndWordIndex({
      words: captionWords,
      wordTimings: input.wordTimings,
      voiceTimeSec: input.voiceTimeSec,
      tNorm: input.tNorm,
      speakingNow,
    });

    // Animate 3D Pixar Characters with Physics Squash-Stretch & Wind
    for (let i = 0; i < input.actors.length; i++) {
      const actor = input.actors[i];
      const rigEntry = this.actorRigs[i];
      if (rigEntry) {
        const actorSpeaks = speakingNow && (i === 0 || actor.action === "talk");
        const isJournalistAnchor = Boolean(
          actor.faceCamera === true ||
            (input.journalistConfig?.enabled &&
              actor.faceCamera !== false &&
              (i === 0 || actor.roleBadge === "press") &&
              actor.action !== "walk" &&
              actor.action !== "run" &&
              actor.action !== "jump")
        );
        animatePixarCharacterRig(
          rigEntry.rig,
          actor,
          input.tNorm,
          input.elapsedSec,
          actorSpeaks,
          actorSpeaks ? mouthOpen : 0,
          physFeedback.get(actor.id),
          isJournalistAnchor
        );
      }
    }

    // Secondary Motion: Wind Sway on Trees/Palms + Vehicle Wheel Spin + Clouds & Custom Objects
    if (physCfg.enabled) {
      for (let i = 0; i < this.swayObjects.length; i++) {
        const obj = this.swayObjects[i];
        const gust = Math.sin(input.elapsedSec * 2.1 + i * 1.4) * (0.025 + Math.abs(physCfg.windX) * 0.012);
        obj.rotation.z = -(physCfg.windX * 0.018 + gust);
      }
      for (let i = 0; i < this.wheelObjects.length; i++) {
        this.wheelObjects[i].rotation.z -= dt * 3.8;
      }
      for (let i = 0; i < this.vehicleObjects.length; i++) {
        this.vehicleObjects[i].position.y = Math.abs(Math.sin(input.elapsedSec * 7.5 + i)) * 0.018;
      }
    }
    for (let i = 0; i < this.cloudObjects.length; i++) {
      const c = this.cloudObjects[i];
      const baseX = typeof c.userData.baseX === "number" ? c.userData.baseX : c.position.x;
      c.position.x = baseX + Math.sin(input.elapsedSec * 0.14 + i * 1.7) * 1.45;
    }
    for (let i = 0; i < this.customFloatObjects.length; i++) {
      const obj = this.customFloatObjects[i];
      const baseY = typeof obj.userData.baseY === "number" ? obj.userData.baseY : 0;
      obj.position.y = baseY + Math.sin(input.elapsedSec * 2.2 + i * 1.1) * 0.14;
    }
    for (let i = 0; i < this.customSpinObjects.length; i++) {
      const obj = this.customSpinObjects[i];
      const spd = typeof obj.userData.customSpinSpeed === "number" ? obj.userData.customSpinSpeed : 0.6;
      obj.rotation.y += dt * spd;
    }

    // Animate Atmosphere Particles + Lateral Wind Drift
    if (this.particles) {
      this.particles.rotation.y = input.elapsedSec * (0.08 + physCfg.windX * 0.025);
      this.particles.position.y = Math.sin(input.elapsedSec * 0.9) * 0.14;
      this.particles.position.x = Math.sin(input.elapsedSec * 0.6) * physCfg.windX * 0.12;
    }

    // Cinematic 3D Camera Motion + Damped Interactive Orbit
    const t = input.tNorm;
    let camX = 0;
    let camY = 1.9;
    let camZ = 6.2;
    let lookX = 0;
    const lookY = 1.15;

    if (input.cameraMove === "dolly_in") {
      camZ = 6.8 - t * 1.65;
      camY = 2.05 - t * 0.28;
    } else if (input.cameraMove === "orbit_gentle") {
      const ang = (t - 0.5) * 0.48;
      camX = Math.sin(ang) * 6.4;
      camZ = Math.cos(ang) * 6.4;
      camY = 1.95 + Math.sin(t * Math.PI) * 0.25;
    } else if (input.cameraMove === "pan_sweep") {
      camX = (t - 0.5) * 2.4;
      lookX = (t - 0.5) * 1.1;
    } else if (input.cameraMove === "crane_up") {
      camY = 1.45 + t * 1.6;
      camZ = 6.4 - t * 0.4;
    }

    // Journalist Studio Multi-Cam Angles (CAM 1-4)
    const jCam = input.journalistConfig?.enabled ? input.journalistConfig.camAngle : undefined;
    if (jCam === "anchor_cu" && input.actors[0]) {
      const a0 = input.actors[0];
      const a0X = a0.startX + (a0.endX - a0.startX) * t;
      lookX = a0X;
      camX = a0X * 0.85;
      camY = 1.62;
      camZ = 3.95;
    } else if (jCam === "guest_cu" && (input.actors[1] || input.actors[0])) {
      const ag = input.actors[1] ?? input.actors[0];
      const agX = ag.startX + (ag.endX - ag.startX) * t;
      lookX = agX;
      camX = agX * 0.85;
      camY = 1.62;
      camZ = 3.95;
    } else if (jCam === "over_shoulder") {
      camX = -1.75;
      camY = 1.85;
      camZ = 4.55;
      lookX = 0.25;
    }

    const targetOrbit = input.orbitOffset ?? { yaw: 0, pitch: 0, zoom: 0 };
    this.curOrbitYaw = THREE.MathUtils.damp(this.curOrbitYaw, targetOrbit.yaw, 7, dt);
    this.curOrbitPitch = THREE.MathUtils.damp(this.curOrbitPitch, targetOrbit.pitch, 7, dt);
    this.curOrbitZoom = THREE.MathUtils.damp(this.curOrbitZoom, targetOrbit.zoom, 7, dt);

    if (
      Math.abs(this.curOrbitYaw) > 0.001 ||
      Math.abs(this.curOrbitPitch) > 0.001 ||
      Math.abs(this.curOrbitZoom) > 0.001
    ) {
      const dx = camX - lookX;
      const dz = camZ;
      const horizDist = Math.max(2.6, Math.hypot(dx, dz) + this.curOrbitZoom);
      const baseAngle = Math.atan2(dx, dz) + this.curOrbitYaw;
      camX = lookX + Math.sin(baseAngle) * horizDist;
      camZ = Math.cos(baseAngle) * horizDist;
      camY = Math.max(0.65, Math.min(4.8, camY + this.curOrbitPitch));
    }

    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(lookX, lookY, 0);

    // Render 3D WebGL frame
    this.renderer.render(this.scene, this.camera);

    // Composite onto 2D Cinema Canvas with Pixar Typography + Captions
    const ctx = input.displayCanvas.getContext("2d");
    if (!ctx) return;

    const w = input.width;
    const h = input.height;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(this.webglCanvas, 0, 0, w, h);

    // Soft Pixar warm radial lens glow & subtle vignette
    const moodCfg =
      PIXAR_MOOD_CONFIGS.find((m) => m.id === input.lightingMood) ?? PIXAR_MOOD_CONFIGS[0];
    const vignette = ctx.createRadialGradient(
      w * 0.5,
      h * 0.45,
      Math.min(w, h) * 0.28,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.72
    );
    vignette.addColorStop(0, "rgba(0,0,0,0)");
    vignette.addColorStop(1, "rgba(5,8,16,0.42)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);

    // Optional Broadcast Studio Foreground & TV HUD (Journalist Studio 2 in 3D)
    const jActive = Boolean(input.journalistConfig?.enabled);
    if (jActive && input.journalistConfig) {
      drawJournalistForegroundAndBroadcastHud({
        ctx,
        width: w,
        height: h,
        floorY: h * 0.78,
        tNorm: input.tNorm,
        config: input.journalistConfig,
        accentColor: moodCfg.accentColor,
        isRtl: input.isRtl,
        captionActive: Boolean(input.captionText?.trim()),
      });
    }

    // Top Cinema Title Card (Skip raw top title when Broadcast LIVE HUD is active to keep frame clean)
    if (input.headline.trim() && !jActive) {
      ctx.save();
      const titleY = Math.round(h * 0.085);
      const fontSize = Math.max(22, Math.round(w * 0.032));
      ctx.font = `800 ${fontSize}px "Cairo", "Inter", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0,0,0,0.65)";
      ctx.shadowBlur = 14;
      ctx.fillStyle = "#ffffff";
      ctx.fillText(input.headline, w / 2, titleY, w * 0.84);

      if (input.subtitle?.trim()) {
        ctx.font = `600 ${Math.round(fontSize * 0.5)}px "Cairo", "Inter", system-ui, sans-serif`;
        ctx.fillStyle = moodCfg.accentColor;
        ctx.fillText(input.subtitle, w / 2, titleY + fontSize * 0.92, w * 0.82);
      }
      ctx.restore();
    }

    // Scene Counter Badge
    if (input.sceneBadge && !jActive) {
      ctx.save();
      ctx.font = `700 ${Math.max(13, Math.round(w * 0.013))}px monospace`;
      ctx.fillStyle = "rgba(15,23,42,0.72)";
      ctx.beginPath();
      ctx.roundRect(w - 110, 18, 92, 28, 6);
      ctx.fill();
      ctx.strokeStyle = moodCfg.accentColor;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(input.sceneBadge, w - 64, 32);
      ctx.restore();
    }

    // Bottom Cinema Subtitle / Karaoke Narration Bar
    if (input.captionText?.trim() && captionWords.length > 0) {
      ctx.save();
      const capFont = Math.max(17, Math.round(w * 0.021));
      ctx.font = `600 ${capFont}px "Cairo", "Inter", system-ui, sans-serif`;
      ctx.direction = input.isRtl ? "rtl" : "ltr";
      const maxWidth = w * 0.8;

      const lines: Array<{ words: Array<{ w: string; idx: number }>; width: number }> = [];
      let currentWords: Array<{ w: string; idx: number }> = [];
      let currentText = "";
      captionWords.forEach((word, idx) => {
        const test = currentText ? `${currentText} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && currentWords.length > 0) {
          lines.push({ words: currentWords, width: ctx.measureText(currentText).width });
          currentWords = [{ w: word, idx }];
          currentText = word;
        } else {
          currentWords.push({ w: word, idx });
          currentText = test;
        }
      });
      if (currentWords.length > 0) {
        lines.push({ words: currentWords, width: ctx.measureText(currentText).width });
      }

      const visibleLines = lines.slice(0, 3);
      const lineH = capFont * 1.44;
      const wavePad = speakingNow ? 26 : 0;
      const boxW = Math.min(
        w * 0.92,
        Math.max(...visibleLines.map((l) => l.width)) + 54 + wavePad
      );
      const boxH = visibleLines.length * lineH + 22;
      const tickerLift =
        jActive && (input.journalistConfig?.showTicker || input.journalistConfig?.showLowerThird)
          ? Math.max(82, Math.round(h * 0.145))
          : 22;
      const boxY = h - boxH - tickerLift;
      const boxX = (w - boxW) / 2;

      ctx.fillStyle = "rgba(9, 13, 22, 0.84)";
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 12);
      ctx.fill();
      ctx.strokeStyle = speakingNow ? moodCfg.accentColor : "rgba(251, 191, 36, 0.35)";
      ctx.lineWidth = speakingNow ? 2 : 1.2;
      ctx.stroke();

      if (speakingNow) {
        const wx = input.isRtl ? boxX + boxW - 22 : boxX + 14;
        const wy = boxY + boxH * 0.5;
        ctx.fillStyle = moodCfg.accentColor;
        for (let b = 0; b < 3; b++) {
          const bh = 6 + 12 * Math.abs(Math.sin((input.voiceTimeSec ?? input.elapsedSec) * 16 + b * 1.3));
          ctx.beginPath();
          ctx.roundRect(wx + b * 5, wy - bh * 0.5, 3, bh, 2);
          ctx.fill();
        }
      }

      const spaceW = ctx.measureText(" ").width;
      ctx.textBaseline = "middle";
      ctx.textAlign = input.isRtl ? "right" : "left";
      visibleLines.forEach((line, lIdx) => {
        const ly = boxY + 11 + lineH * (lIdx + 0.5);
        const centerOffset = speakingNow ? (input.isRtl ? -wavePad * 0.35 : wavePad * 0.35) : 0;
        let cursorX = input.isRtl
          ? w * 0.5 + line.width * 0.5 + centerOffset
          : w * 0.5 - line.width * 0.5 + centerOffset;
        line.words.forEach((item) => {
          const ww = ctx.measureText(item.w).width;
          const isCurrent = item.idx === activeWordIdx;
          const isSpoken = activeWordIdx >= 0 && item.idx < activeWordIdx;
          if (isCurrent) {
            ctx.save();
            ctx.fillStyle = moodCfg.accentColor;
            ctx.globalAlpha = 0.28;
            const px = input.isRtl ? cursorX - ww - 4 : cursorX - 4;
            ctx.beginPath();
            ctx.roundRect(px, ly - capFont * 0.62, ww + 8, capFont * 1.24, 6);
            ctx.fill();
            ctx.restore();
            ctx.fillStyle = moodCfg.accentColor;
          } else if (isSpoken) {
            ctx.fillStyle = "#f8fafc";
          } else {
            ctx.fillStyle = activeWordIdx >= 0 ? "rgba(226, 232, 240, 0.72)" : "#f8fafc";
          }
          ctx.fillText(item.w, cursorX, ly);
          cursorX += input.isRtl ? -(ww + spaceW) : ww + spaceW;
        });
      });
      ctx.restore();
    }
  }

  public dispose() {
    this.physicsWorld.dispose();
    if (this.worldGroup) disposeObjectTree(this.worldGroup);
    for (const item of this.actorRigs) disposeObjectTree(item.rig.root);
    this.worldTextures.forEach((t) => t.dispose());
    this.envRT.dispose();
    this.renderer.dispose();
  }
}
