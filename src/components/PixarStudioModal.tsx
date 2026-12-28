import { useEffect, useMemo, useRef, useState } from "react";
import {
  Atom,
  Camera,
  CheckCircle2,
  Clapperboard,
  Download,
  FileJson,
  Loader2,
  Lock,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Square,
  Sun,
  Trash2,
  Type,
  UserPlus,
  Video,
  X,
} from "lucide-react";
import { CameraSnapshot, Language } from "../types";
import {
  ATMOSPHERE_OPTIONS,
  OUTFIT_STYLES,
  PROP_CATALOG,
  SCENE_SETTINGS,
  type AtmosphereKind,
  type OutfitStyle,
  type SceneSetting,
  type StoryPropKind,
} from "../utils/stickmanArt";
import {
  DEFAULT_PIXAR_PHYSICS,
  PIXAR_ACCESSORIES,
  PIXAR_ACTIONS,
  PIXAR_ARCHETYPES,
  PIXAR_CAMERA_MOVES,
  PIXAR_EXPRESSIONS,
  PIXAR_HAIR_STYLES,
  PIXAR_MOOD_CONFIGS,
  PIXAR_PHYSICS_PRESETS,
  PIXAR_STUDIO_PRESETS,
  type PixarAction,
  type PixarAspect,
  type PixarCameraMove,
  type PixarCharacterAccessory,
  type PixarCharacterActor,
  type PixarCharacterArchetype,
  type PixarCharacterBibleEntry,
  type PixarCharacterHairStyle,
  type PixarExpression,
  type PixarLightingMood,
  type PixarPhysicsBodyKind,
  type PixarPhysicsConfig,
  type PixarPhysicsPreset,
  type PixarStoryLanguage,
  type PixarStoryScene,
  type PixarStoryScript,
  type PixarStudioPreset,
  type PixarWorldProp,
} from "../utils/pixar3DTypes";
import { Pixar3DRendererEngine } from "../utils/pixar3DEngine";
import {
  StoryAudioMixer,
  getDefaultVoiceForLang,
  type MusicMood,
  type StoryVoiceClip,
  type SyncedScheduleEntry,
} from "../utils/storyAudioEngine";
import { PixarStoryPanel } from "./PixarStoryPanel";

interface PixarStudioModalProps {
  lang: Language;
  onClose: () => void;
  onCaptureFrame: (dataUrl: string, camera: CameraSnapshot, title: string) => void;
}

const ACTOR_SWATCHES = [
  "#0ea5e9",
  "#f59e0b",
  "#fb7185",
  "#10b981",
  "#a855f7",
  "#f8fafc",
  "#ef4444",
  "#ea580c",
];

function getCanvasDims(aspect: PixarAspect): { w: number; h: number } {
  if (aspect === "9:16") return { w: 720, h: 1280 };
  if (aspect === "1:1") return { w: 960, h: 960 };
  return { w: 1280, h: 720 };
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

export function PixarStudioModal({
  lang,
  onClose,
  onCaptureFrame,
}: PixarStudioModalProps) {
  const isAr = lang === "ar";
  const initial = PIXAR_STUDIO_PRESETS[0];

  const [studioMode, setStudioMode] = useState<"scene" | "story">("scene");
  const [presetId, setPresetId] = useState<string>(initial.id);
  const [aspect, setAspect] = useState<PixarAspect>("16:9");
  const [durationSec, setDurationSec] = useState<number>(initial.durationSec);
  const [lightingMood, setLightingMood] = useState<PixarLightingMood>(initial.lightingMood);
  const [setting, setSetting] = useState<SceneSetting>(initial.setting);
  const [atmosphere, setAtmosphere] = useState<AtmosphereKind>(initial.atmosphere);
  const [cameraMove, setCameraMove] = useState<PixarCameraMove>(initial.cameraMove);
  const [physicsConfig, setPhysicsConfig] = useState<PixarPhysicsConfig>(
    initial.physics ?? DEFAULT_PIXAR_PHYSICS
  );
  const [headline, setHeadline] = useState<string>(
    isAr ? initial.headlineAr : initial.headlineEn
  );
  const [subtitle, setSubtitle] = useState<string>(
    isAr ? initial.subtitleAr : initial.subtitleEn
  );
  const [narrationText, setNarrationText] = useState<string>("");
  const [actors, setActors] = useState<PixarCharacterActor[]>(initial.actors);
  const [propsList, setPropsList] = useState<PixarWorldProp[]>(initial.props);
  const [selectedActorId, setSelectedActorId] = useState<string | null>(
    initial.actors[0]?.id ?? null
  );
  const [selectedPropKind, setSelectedPropKind] = useState<StoryPropKind>("car");

  // Story & Audio state
  const [outputLang, setOutputLang] = useState<PixarStoryLanguage>(isAr ? "ar" : "en");
  const [voiceId, setVoiceId] = useState<string>(() =>
    getDefaultVoiceForLang(isAr ? "ar" : "en")
  );
  const [voiceRate, setVoiceRate] = useState<number>(1.0);
  const [voicePitchHz, setVoicePitchHz] = useState<number>(0);
  const [voiceOverEnabled, setVoiceOverEnabled] = useState<boolean>(true);
  const [voiceVolume, setVoiceVolume] = useState<number>(1.05);
  const [musicMood, setMusicMood] = useState<MusicMood>("cinematic");
  const [musicVolume, setMusicVolume] = useState<number>(0.24);
  const [customMusicName, setCustomMusicName] = useState<string>("");

  const [story, setStory] = useState<PixarStoryScript | null>(null);
  const [activeSceneIdx, setActiveSceneIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [timeNorm, setTimeNorm] = useState<number>(0);
  const [storyTimeSec, setStoryTimeSec] = useState<number>(0);
  const [isSyncingAudio, setIsSyncingAudio] = useState<boolean>(false);
  const [isPreparingAudio, setIsPreparingAudio] = useState<boolean>(false);
  const [syncedSceneCount, setSyncedSceneCount] = useState<number>(0);

  // Strict Post-Production MP4 Export State
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [producedVideo, setProducedVideo] = useState<{
    blob: Blob;
    url: string;
    durationSec: number;
    sizeBytes: number;
    hasAudio: boolean;
    title: string;
  } | null>(null);
  const [showProducedPreview, setShowProducedPreview] = useState<boolean>(false);
  const [isExportingMp4, setIsExportingMp4] = useState<boolean>(false);
  const [mp4Error, setMp4Error] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<Pixar3DRendererEngine | null>(null);
  const mixerRef = useRef<StoryAudioMixer | null>(null);
  const tRef = useRef<number>(0);
  const storyTimeRef = useRef<number>(0);
  const activeSceneIdxRef = useRef<number>(0);
  const isRecordingRef = useRef<boolean>(false);
  const producedUrlRef = useRef<string | null>(null);
  const orbitOffsetRef = useRef<{ yaw: number; pitch: number; zoom: number }>({
    yaw: 0,
    pitch: 0,
    zoom: 0,
  });
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    baseYaw: number;
    basePitch: number;
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    baseYaw: 0,
    basePitch: 0,
  });

  const syncedClipsRef = useRef<Map<string, StoryVoiceClip>>(new Map());
  const syncedScheduleRef = useRef<SyncedScheduleEntry[]>([]);
  const syncedSignatureRef = useRef<string>("");

  const dims = useMemo(() => getCanvasDims(aspect), [aspect]);
  const isStoryActive = studioMode === "story" && Boolean(story && story.scenes.length > 0);
  const totalStoryDuration = useMemo(() => {
    if (!story) return 0;
    return Math.max(
      1,
      story.scenes.reduce((s, sc) => s + Math.max(1, sc.durationSec), 0)
    );
  }, [story]);

  const selectedActor = useMemo(
    () => actors.find((a) => a.id === selectedActorId) ?? actors[0] ?? null,
    [actors, selectedActorId]
  );

  // Keep latest state accessible cleanly inside rAF render loop
  const latestRef = useRef({
    studioMode,
    presetId,
    story,
    aspect,
    durationSec,
    lightingMood,
    setting,
    atmosphere,
    cameraMove,
    physicsConfig,
    actors,
    propsList,
    headline,
    subtitle,
    narrationText,
    outputLang,
    isPlaying,
    voiceOverEnabled,
    musicMood,
  });
  latestRef.current = {
    studioMode,
    presetId,
    story,
    aspect,
    durationSec,
    lightingMood,
    setting,
    atmosphere,
    cameraMove,
    physicsConfig,
    actors,
    propsList,
    headline,
    subtitle,
    narrationText,
    outputLang,
    isPlaying,
    voiceOverEnabled,
    musicMood,
  };

  const getMixer = (): StoryAudioMixer => {
    if (!mixerRef.current) {
      mixerRef.current = new StoryAudioMixer();
    }
    return mixerRef.current;
  };

  const clearProducedVideo = () => {
    if (producedUrlRef.current) {
      URL.revokeObjectURL(producedUrlRef.current);
      producedUrlRef.current = null;
    }
    setProducedVideo(null);
    setShowProducedPreview(false);
    setMp4Error(null);
  };

  useEffect(() => {
    const engine = new Pixar3DRendererEngine();
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
      mixerRef.current?.dispose();
      if (producedUrlRef.current) URL.revokeObjectURL(producedUrlRef.current);
    };
  }, []);

  useEffect(() => {
    getMixer().setVolumes(voiceVolume, musicVolume);
  }, [voiceVolume, musicVolume]);

  const applySceneToInspector = (sc: PixarStoryScene) => {
    setLightingMood(sc.lightingMood);
    setSetting(sc.setting);
    setAtmosphere(sc.atmosphere);
    setCameraMove(sc.cameraMove);
    if (sc.physics) {
      setPhysicsConfig({ ...sc.physics });
    }
    setDurationSec(sc.durationSec);
    setHeadline(sc.headline);
    setSubtitle("");
    setNarrationText(sc.narration);
    setActors(sc.actors);
    setPropsList(sc.props);
    setSelectedActorId(sc.actors[0]?.id ?? null);
  };

  const loadPreset = (p: PixarStudioPreset) => {
    clearProducedVideo();
    setStudioMode("scene");
    setPresetId(p.id);
    setLightingMood(p.lightingMood);
    setSetting(p.setting);
    setAtmosphere(p.atmosphere);
    setCameraMove(p.cameraMove);
    const nextPhys = p.physics ?? DEFAULT_PIXAR_PHYSICS;
    setPhysicsConfig({ ...nextPhys });
    engineRef.current?.resetPhysics(nextPhys.preset);
    setDurationSec(p.durationSec);
    setHeadline(isAr ? p.headlineAr : p.headlineEn);
    setSubtitle(isAr ? p.subtitleAr : p.subtitleEn);
    setActors(p.actors.map((a) => ({ ...a })));
    setPropsList(p.props.map((pr) => ({ ...pr })));
    setSelectedActorId(p.actors[0]?.id ?? null);
    tRef.current = 0;
    setTimeNorm(0);
  };

  // Sync edits from right panel back to active story scene
  useEffect(() => {
    if (!story || studioMode !== "story") return;
    setStory((prev) => {
      if (!prev) return prev;
      const scenes = prev.scenes.map((sc, i) =>
        i === activeSceneIdx
          ? {
              ...sc,
              lightingMood,
              setting,
              atmosphere,
              cameraMove,
              physics: physicsConfig,
              durationSec,
              headline,
              narration: narrationText,
              actors,
              props: propsList,
            }
          : sc
      );
      return { ...prev, scenes };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightingMood, setting, atmosphere, cameraMove, physicsConfig, durationSec, headline, narrationText, actors, propsList]);

  function resolveStoryAtTime(sec: number, scStory: PixarStoryScript) {
    let acc = 0;
    for (let i = 0; i < scStory.scenes.length; i++) {
      const sc = scStory.scenes[i];
      const dur = Math.max(1, sc.durationSec);
      if (sec <= acc + dur || i === scStory.scenes.length - 1) {
        const localSec = Math.max(0, sec - acc);
        const leadIn = sc.audioLeadInSec ?? 0.16;
        const voiceDur = sc.audioDurationSec ?? Math.max(0.4, dur - 0.55);
        const voiceTimeSec = localSec - leadIn;
        const isSpeaking =
          sc.narration.trim().length > 0 &&
          voiceTimeSec >= 0 &&
          voiceTimeSec <= voiceDur;
        return {
          idx: i,
          scene: sc,
          localNorm: Math.min(1, localSec / dur),
          localSec,
          voiceTimeSec,
          isSpeaking,
        };
      }
      acc += dur;
    }
    return {
      idx: 0,
      scene: scStory.scenes[0],
      localNorm: 0,
      localSec: 0,
      voiceTimeSec: -1,
      isSpeaking: false,
    };
  }

  // Real-time 3D WebGL Render Loop (locked to hardware Web Audio clock in Story Mode)
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      const st = latestRef.current;
      const canvas = canvasRef.current;
      const engine = engineRef.current;

      if (canvas && engine) {
        if (st.studioMode === "story" && st.story && st.story.scenes.length > 0) {
          const totalDur = Math.max(
            1,
            st.story.scenes.reduce((s, sc) => s + Math.max(1, sc.durationSec), 0)
          );
          if (st.isPlaying) {
            const hwClock = mixerRef.current?.getTimelineClockSec() ?? null;
            if (hwClock !== null) {
              if (isRecordingRef.current) {
                storyTimeRef.current = Math.min(totalDur, hwClock);
              } else if (hwClock >= totalDur) {
                storyTimeRef.current = 0;
                if (st.voiceOverEnabled && syncedScheduleRef.current.length > 0) {
                  mixerRef.current?.startSyncedTimeline(syncedScheduleRef.current, 0);
                }
              } else {
                storyTimeRef.current = hwClock;
              }
            } else {
              const next = storyTimeRef.current + dt;
              storyTimeRef.current = isRecordingRef.current
                ? Math.min(totalDur, next)
                : next >= totalDur
                ? 0
                : next;
            }
            setStoryTimeSec(storyTimeRef.current);
          }

          const resolved = resolveStoryAtTime(storyTimeRef.current, st.story);
          if (resolved.idx !== activeSceneIdxRef.current) {
            activeSceneIdxRef.current = resolved.idx;
            setActiveSceneIdx(resolved.idx);
            applySceneToInspector(resolved.scene);
          }

          engine.renderFrame({
            displayCanvas: canvas,
            width: canvas.width,
            height: canvas.height,
            tNorm: resolved.localNorm,
            elapsedSec: now / 1000,
            lightingMood: resolved.scene.lightingMood,
            setting: resolved.scene.setting,
            atmosphere: resolved.scene.atmosphere,
            cameraMove: resolved.scene.cameraMove,
            physics: resolved.scene.physics ?? st.physicsConfig,
            sceneKey: `story-${resolved.scene.id}`,
            orbitOffset: orbitOffsetRef.current,
            actors: resolved.scene.actors,
            props: resolved.scene.props,
            environmentDesign: resolved.scene.environmentDesign,
            customObjects: resolved.scene.customObjects,
            headline: resolved.scene.headline,
            captionText: resolved.scene.narration,
            sceneBadge: `${resolved.idx + 1} / ${st.story.scenes.length}`,
            isRtl: st.outputLang === "ar",
            isSpeaking: st.voiceOverEnabled && st.isPlaying && resolved.isSpeaking,
            voiceTimeSec: resolved.voiceTimeSec,
            wordTimings: resolved.scene.wordTimings,
          });
        } else {
          if (st.isPlaying) {
            const step = dt / Math.max(1.5, st.durationSec);
            tRef.current = isRecordingRef.current
              ? Math.min(1, tRef.current + step)
              : (tRef.current + step) % 1;
            setTimeNorm(tRef.current);
          }
          const activePreset = PIXAR_STUDIO_PRESETS.find((p) => p.id === st.presetId);
          engine.renderFrame({
            displayCanvas: canvas,
            width: canvas.width,
            height: canvas.height,
            tNorm: tRef.current,
            elapsedSec: now / 1000,
            lightingMood: st.lightingMood,
            setting: st.setting,
            atmosphere: st.atmosphere,
            cameraMove: st.cameraMove,
            physics: st.physicsConfig,
            sceneKey: `preset-${st.presetId}`,
            orbitOffset: orbitOffsetRef.current,
            actors: st.actors,
            props: st.propsList,
            environmentDesign: activePreset?.environmentDesign,
            customObjects: activePreset?.customObjects,
            headline: st.headline,
            subtitle: st.subtitle,
            isRtl: isAr,
            isSpeaking: st.isPlaying && st.actors.some((a) => a.action === "talk"),
          });
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [isAr]);

  const sceneEmotionFor = (sc: PixarStoryScene) =>
    sc.emotion ?? sc.actors[0]?.expression ?? "calm";

  const clipKey = (sc: PixarStoryScene) =>
    `${sc.id}|${voiceId}|${voiceRate.toFixed(2)}|${voicePitchHz}|${sceneEmotionFor(sc)}|${sc.narration.trim()}`;

  const syncAllStoryVoices = async (targetStory?: PixarStoryScript) => {
    const active = targetStory ?? story;
    if (!active || active.scenes.length === 0) return null;
    setIsSyncingAudio(true);
    const mixer = getMixer();
    mixer.ensureContext();
    try {
      const updatedScenes: PixarStoryScene[] = [];
      const schedule: SyncedScheduleEntry[] = [];
      const leadInSec = 0.16;
      const tailSec = 0.42;
      let cursor = 0;

      for (let i = 0; i < active.scenes.length; i++) {
        const sc = active.scenes[i];
        const emo = sceneEmotionFor(sc);
        const key = clipKey(sc);
        let clip = syncedClipsRef.current.get(key) ?? null;

        if (!clip && sc.narration.trim()) {
          clip = await mixer.fetchSyncedClip(
            sc.narration,
            outputLang,
            voiceId,
            voiceRate,
            voicePitchHz,
            emo
          );
          if (clip) syncedClipsRef.current.set(key, clip);
        }

        const dur = clip
          ? Math.max(2.6, leadInSec + clip.durationSec + tailSec)
          : sc.durationSec;
        const nextScene: PixarStoryScene = {
          ...sc,
          durationSec: Number(dur.toFixed(2)),
          audioDurationSec: clip?.durationSec ?? sc.audioDurationSec,
          audioLeadInSec: leadInSec,
          wordTimings: clip?.wordTimings ?? sc.wordTimings,
        };
        updatedScenes.push(nextScene);
        schedule.push({
          sceneIdx: i,
          startSec: cursor,
          endSec: cursor + nextScene.durationSec,
          leadInSec,
          clip,
        });
        cursor += nextScene.durationSec;
      }

      syncedScheduleRef.current = schedule;
      syncedSignatureRef.current = `${active.storyTitle}|${voiceId}|${voiceRate.toFixed(2)}|${voicePitchHz}|${updatedScenes
        .map((s) => `${s.narration}|${sceneEmotionFor(s)}`)
        .join("::")}`;
      setSyncedSceneCount(schedule.filter((s) => s.clip).length);

      const finalStory = { ...active, scenes: updatedScenes };
      setStory(finalStory);
      if (updatedScenes[activeSceneIdxRef.current]) {
        applySceneToInspector(updatedScenes[activeSceneIdxRef.current]);
      }
      return { story: finalStory, schedule };
    } finally {
      setIsSyncingAudio(false);
    }
  };

  const handleTestVoice = async () => {
    const mixer = getMixer();
    mixer.ensureContext();
    const sample =
      narrationText.trim() ||
      (outputLang === "ar"
        ? "مرحباً بكم في استوديو بيكسار ثلاثي الأبعاد."
        : "Welcome to our 3D Pixar Animation Studio.");
    const activeEmo = story?.scenes[activeSceneIdx]?.emotion ?? actors[0]?.expression;
    await mixer.playVoicePreview(sample, outputLang, voiceId, voiceRate, voicePitchHz, activeEmo);
  };

  const togglePlay = () => {
    const next = !isPlaying;
    setIsPlaying(next);
    const mixer = getMixer();
    if (next) {
      mixer.ensureContext();
      if (isStoryActive && voiceOverEnabled && syncedScheduleRef.current.length > 0) {
        mixer.startSyncedTimeline(syncedScheduleRef.current, storyTimeRef.current);
      }
      if (musicMood !== "none") {
        mixer.startMusic(musicMood);
      }
    } else {
      mixer.stopAll();
    }
  };

  const handleStoryGenerated = async (nextStory: PixarStoryScript) => {
    clearProducedVideo();
    getMixer().stopAll();
    setStory(nextStory);
    setStudioMode("story");
    storyTimeRef.current = 0;
    setStoryTimeSec(0);
    activeSceneIdxRef.current = 0;
    setActiveSceneIdx(0);
    if (nextStory.scenes[0]) {
      applySceneToInspector(nextStory.scenes[0]);
    }
    if (voiceOverEnabled) {
      const synced = await syncAllStoryVoices(nextStory);
      if (synced?.schedule.length) {
        getMixer().startSyncedTimeline(synced.schedule, 0);
      }
    }
    if (musicMood !== "none") {
      getMixer().startMusic(musicMood);
    }
    setIsPlaying(true);
  };

  const handleUpdateCharacterBible = (nextBible: PixarCharacterBibleEntry[]) => {
    if (!story) return;
    const byId = new Map(nextBible.map((c) => [c.id, c]));
    const updatedScenes = story.scenes.map((sc) => ({
      ...sc,
      actors: sc.actors.map((a) => {
        const ref = a.characterId ? byId.get(a.characterId) : undefined;
        if (!ref) return a;
        return {
          ...a,
          name: ref.name,
          archetype: ref.archetype,
          primaryColor: ref.primaryColor,
          secondaryColor: ref.secondaryColor,
          outfit: ref.outfit,
          eyeColor: ref.eyeColor,
          hairStyle: ref.hairStyle,
          accessory: ref.accessory,
          capeColor: ref.capeColor,
          scale: ref.scale,
        };
      }),
    }));
    setStory({ ...story, characterBible: nextBible, scenes: updatedScenes });
    if (updatedScenes[activeSceneIdx]) {
      applySceneToInspector(updatedScenes[activeSceneIdx]);
    }
  };

  const handleAddBlankScene = () => {
    if (!story) return;
    const base = story.scenes[story.scenes.length - 1];
    const nextIdx = story.scenes.length + 1;
    const clone: PixarStoryScene = {
      ...base,
      id: `pixar-sc-${Date.now()}`,
      sceneNumber: nextIdx,
      headline: isAr ? `مشهد ${nextIdx}` : `Scene ${nextIdx}`,
      narration: isAr ? "تستمر المغامرة في مشهد جديد." : "The adventure continues onward.",
      actors: base.actors.map((a) => ({ ...a })),
      props: base.props.map((p) => ({ ...p })),
    };
    const nextScenes = [...story.scenes, clone];
    setStory({ ...story, scenes: nextScenes });
    setActiveSceneIdx(nextScenes.length - 1);
    applySceneToInspector(clone);
  };

  // Step 1: Produce Pixar 3D Video
  const canProduce = studioMode !== "story" || Boolean(story && story.scenes.length > 0);
  const handleProduceVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !canProduce || isRecording || isPreparingAudio || isSyncingAudio || isExportingMp4) {
      return;
    }
    if (typeof MediaRecorder === "undefined" || !canvas.captureStream) {
      return;
    }

    clearProducedVideo();
    const isStoryRec = isStoryActive && Boolean(story);
    const mixer = getMixer();
    mixer.ensureContext();
    mixer.setVolumes(voiceVolume, musicVolume);

    let effectiveTotalSec = isStoryRec ? totalStoryDuration : durationSec;
    const hasVoice = isStoryRec && voiceOverEnabled;
    const hasMusic = musicMood !== "none";
    const includeAudio = hasVoice || hasMusic;
    let activeSchedule: SyncedScheduleEntry[] = [];

    if (isStoryRec && story) {
      let curStory = story;
      if (hasVoice) {
        setIsPreparingAudio(true);
        try {
          if (syncedScheduleRef.current.length !== curStory.scenes.length) {
            const synced = await syncAllStoryVoices(curStory);
            if (synced) {
              curStory = synced.story;
              activeSchedule = synced.schedule;
            }
          } else {
            activeSchedule = syncedScheduleRef.current;
          }
        } finally {
          setIsPreparingAudio(false);
        }
      }
      effectiveTotalSec = Math.max(
        1,
        curStory.scenes.reduce((s, sc) => s + Math.max(1, sc.durationSec), 0)
      );
      storyTimeRef.current = 0;
      setStoryTimeSec(0);
      activeSceneIdxRef.current = 0;
      setActiveSceneIdx(0);
      if (curStory.scenes[0]) {
        applySceneToInspector(curStory.scenes[0]);
        engineRef.current?.resetPhysics(curStory.scenes[0].physics?.preset ?? physicsConfig.preset);
      }
    } else {
      tRef.current = 0;
      setTimeNorm(0);
      engineRef.current?.resetPhysics(physicsConfig.preset);
    }

    orbitOffsetRef.current = { yaw: 0, pitch: 0, zoom: 0 };
    isRecordingRef.current = true;
    setIsPlaying(true);
    setIsRecording(true);

    if (hasMusic) {
      mixer.startMusic(musicMood);
    } else {
      mixer.stopMusic();
    }

    const recordMs = isStoryRec
      ? Math.min(200000, Math.round(effectiveTotalSec * 1000) + 250)
      : Math.min(15000, Math.round(durationSec * 1000));

    try {
      const videoStream = canvas.captureStream(30);
      const tracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()];
      const audioTrack = includeAudio ? mixer.getRecordingAudioTrack() : null;
      if (audioTrack) tracks.push(audioTrack);
      const combined = new MediaStream(tracks);

      const candidates = audioTrack
        ? ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]
        : ["video/webm;codecs=vp9", "video/webm"];
      const mime = candidates.find((c) => MediaRecorder.isTypeSupported(c)) ?? "video/webm";

      const rec = new MediaRecorder(combined, { mimeType: mime });
      const chunks: BlobPart[] = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      rec.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        producedUrlRef.current = url;
        setProducedVideo({
          blob,
          url,
          durationSec: effectiveTotalSec,
          sizeBytes: blob.size,
          hasAudio: includeAudio,
          title: `pixar_3d_${isStoryRec ? "movie" : presetId}_${aspect.replace(":", "x")}`,
        });
        setShowProducedPreview(true);
        mixer.stopAll();
        isRecordingRef.current = false;
        setIsRecording(false);
        setIsPlaying(false);
      };
      rec.start();

      if (isStoryRec && hasVoice && activeSchedule.length > 0) {
        mixer.startSyncedTimeline(activeSchedule, 0);
      }

      window.setTimeout(() => {
        if (rec.state !== "inactive") rec.stop();
      }, recordMs);
    } catch {
      isRecordingRef.current = false;
      setIsRecording(false);
    }
  };

  // Step 2: Strict Post-Production MP4 Export
  const handleExportMp4 = async () => {
    if (!producedVideo || isRecording || isPreparingAudio || isSyncingAudio || isExportingMp4) {
      return;
    }
    setMp4Error(null);
    setIsExportingMp4(true);
    try {
      const resp = await fetch(
        `/api/stickman/export-mp4?filename=${encodeURIComponent(producedVideo.title)}`,
        {
          method: "POST",
          headers: { "Content-Type": "video/webm" },
          body: producedVideo.blob,
        }
      );
      if (!resp.ok) {
        const errJson = (await resp.json().catch(() => ({}))) as { error?: string };
        throw new Error(errJson.error || "Failed to export MP4.");
      }
      const mp4Blob = await resp.blob();
      downloadBlob(`${producedVideo.title}.mp4`, mp4Blob);
    } catch (err) {
      setMp4Error(err instanceof Error ? err.message : String(err));
    } finally {
      setIsExportingMp4(false);
    }
  };

  const handleCapture = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const snap: CameraSnapshot = {
      position: [0, 2, 6.2],
      target: [0, 1.15, 0],
      fovDeg: 42,
      azimuthDeg: 0,
      elevationDeg: 10,
      lightingPreset: "atrium",
    };
    onCaptureFrame(
      canvas.toDataURL("image/png"),
      snap,
      `${isAr ? "لقطة بيكسار 3D" : "Pixar 3D Shot"}: ${headline || presetId}`
    );
  };

  const addCharacter = () => {
    const id = `px-actor-${Date.now()}`;
    const next: PixarCharacterActor = {
      id,
      name: isAr ? `بطل ${actors.length + 1}` : `Hero ${actors.length + 1}`,
      archetype: actors.length % 2 === 0 ? "hero_kid" : "cute_robot",
      primaryColor: ACTOR_SWATCHES[actors.length % ACTOR_SWATCHES.length],
      secondaryColor: "#fbbf24",
      skinTone: "#e6b48a",
      hairColor: "#27272a",
      outfit: "none",
      scale: 1,
      startX: Math.min(2.6, -1.6 + actors.length * 1.1),
      endX: Math.min(2.6, -0.6 + actors.length * 0.9),
      zPos: 0.25,
      facingRight: actors.length % 2 === 0,
      action: "wave",
      expression: "happy",
    };
    setActors((prev) => [...prev, next]);
    setSelectedActorId(id);
  };

  const updateSelectedActor = (patch: Partial<PixarCharacterActor>) => {
    if (!selectedActor) return;
    setActors((prev) => prev.map((a) => (a.id === selectedActor.id ? { ...a, ...patch } : a)));
  };

  const addProp = () => {
    setPropsList((prev) => [
      ...prev,
      {
        id: `px-prop-${Date.now()}`,
        kind: selectedPropKind,
        x: Math.min(3.5, -2.5 + prev.length * 1.4),
        z: -1.6,
        scale: 1.0,
      },
    ]);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-5"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="w-full max-w-[1480px] h-[92vh] bg-[#0B0F19] border border-amber-500/30 rounded-xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header */}
        <header className="h-14 px-4 border-b border-slate-800 bg-[#111624] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500/25 to-fuchsia-500/25 border border-amber-400/50 flex items-center justify-center shrink-0">
              <Clapperboard className="w-4 h-4 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-white truncate">
                {isAr
                  ? "استوديو Three.js وفيزياء بيكسار 3D"
                  : "Three.js + Pixar 3D Physics Video Studio"}
              </h2>
              <p className="text-[11px] text-amber-200/80 truncate">
                {isAr
                  ? "محرك Three.js حقيقي • محاكاة فيزياء واصطدامات 3D • إضاءة PBR • إنتاج ثم تصدير MP4"
                  : "Real Three.js WebGL • 3D Rigid-Body Physics & Collisions • PBR Lighting • Post-Prod MP4"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleProduceVideo}
              disabled={!canProduce || isRecording || isPreparingAudio || isSyncingAudio || isExportingMp4}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors disabled:opacity-45 ${
                isRecording
                  ? "bg-red-600 border-red-400 text-white animate-pulse"
                  : producedVideo
                  ? "bg-slate-800 border-slate-600 text-slate-200"
                  : "bg-amber-500/20 border-amber-400 text-amber-100 hover:bg-amber-500/30"
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>
                {isPreparingAudio || isSyncingAudio
                  ? isAr
                    ? "مزامنة الصوت..."
                    : "Syncing..."
                  : isRecording
                  ? isAr
                    ? "جارٍ الإنتاج..."
                    : "Producing..."
                  : producedVideo
                  ? isAr
                    ? "إعادة الإنتاج"
                    : "Re-Produce"
                  : isAr
                  ? "1. إنتاج الفيديو"
                  : "1. Produce Video"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleExportMp4}
              disabled={!producedVideo || isRecording || isPreparingAudio || isSyncingAudio || isExportingMp4}
              title={
                !producedVideo
                  ? isAr
                    ? "يُفتح التصدير إلى MP4 فقط بعد إتمام إنتاج الفيديو"
                    : "MP4 export unlocks after video production"
                  : isAr
                  ? "تصدير MP4"
                  : "Export MP4"
              }
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-all ${
                !producedVideo
                  ? "bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-emerald-500 to-cyan-500 border-emerald-400 text-slate-950 hover:brightness-110"
              }`}
            >
              {isExportingMp4 ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : producedVideo ? (
                <Download className="w-3.5 h-3.5" />
              ) : (
                <Lock className="w-3.5 h-3.5" />
              )}
              <span>
                {isExportingMp4
                  ? isAr
                    ? "جارٍ التصدير..."
                    : "Exporting..."
                  : producedVideo
                  ? isAr
                    ? "2. تصدير MP4 ✓"
                    : "2. Export MP4 ✓"
                  : isAr
                  ? "تصدير MP4 (بعد الإنتاج)"
                  : "Export MP4 (Locked)"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleCapture}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{isAr ? "التقاط للوحة" : "Capture"}</span>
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
          {/* Left Panel */}
          <aside className="w-full lg:w-80 border-b lg:border-b-0 lg:border-e border-slate-800 bg-[#111624] p-3.5 overflow-y-auto space-y-3.5 shrink-0">
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#0B0F19] border border-slate-800">
              <button
                type="button"
                onClick={() => setStudioMode("scene")}
                className={`py-1.5 rounded-md text-xs font-medium transition-colors ${
                  studioMode === "scene"
                    ? "bg-amber-500/20 text-amber-200 border border-amber-400/50"
                    : "text-slate-400 hover:text-white border border-transparent"
                }`}
              >
                {isAr ? "مشهد 3D فوري" : "3D Scene"}
              </button>
              <button
                type="button"
                onClick={() => setStudioMode("story")}
                className={`py-1.5 rounded-md text-xs font-medium transition-colors flex items-center justify-center gap-1 ${
                  studioMode === "story"
                    ? "bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-400/50"
                    : "text-slate-400 hover:text-white border border-transparent"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isAr ? "فيلم قصة كاملة" : "Full 3D Movie"}</span>
              </button>
            </div>

            {/* Pixar Lighting Mood */}
            <div className="rounded-lg bg-slate-900/75 border border-slate-800 p-2.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-200">
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>{isAr ? "إضاءة وأجواء بيكسار 3D" : "Pixar 3D Lighting Mood"}</span>
              </div>
              <div className="space-y-1">
                {PIXAR_MOOD_CONFIGS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setLightingMood(m.id)}
                    className={`w-full flex items-center gap-2 px-2 py-1.5 rounded border text-[10px] ${
                      lightingMood === m.id
                        ? "bg-amber-500/20 border-amber-400 text-amber-100 font-medium"
                        : "bg-[#0B0F19] border-slate-800 text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-white/30 shrink-0"
                      style={{ backgroundColor: m.swatch }}
                    />
                    <span className="truncate">{isAr ? m.ar : m.en}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Three.js 3D Physics Controls */}
            <div className="rounded-lg bg-slate-900/75 border border-cyan-500/35 p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-cyan-200">
                  <Atom className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{isAr ? "فيزياء Three.js ثلاثية الأبعاد" : "Three.js 3D Physics"}</span>
                </div>
                <label className="flex items-center gap-1 text-[10px] text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={physicsConfig.enabled}
                    onChange={(e) =>
                      setPhysicsConfig((prev) => ({ ...prev, enabled: e.target.checked }))
                    }
                    className="accent-cyan-400"
                  />
                  <span>{physicsConfig.enabled ? (isAr ? "مفعّلة" : "On") : isAr ? "معطّلة" : "Off"}</span>
                </label>
              </div>

              <select
                value={physicsConfig.preset}
                onChange={(e) => {
                  const found = PIXAR_PHYSICS_PRESETS.find(
                    (p) => p.id === (e.target.value as PixarPhysicsPreset)
                  );
                  if (found) {
                    setPhysicsConfig((prev) => ({
                      ...prev,
                      enabled: true,
                      preset: found.id,
                      gravity: found.gravity,
                      restitution: found.restitution,
                      windX: found.windX,
                      squashIntensity: found.squashIntensity,
                    }));
                    engineRef.current?.resetPhysics(found.id);
                  }
                }}
                className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
              >
                {PIXAR_PHYSICS_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {isAr ? p.ar : p.en}
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <label className="space-y-0.5">
                  <div className="flex justify-between text-slate-300">
                    <span>{isAr ? "الجاذبية" : "Gravity"}</span>
                    <span className="font-mono text-cyan-300">{physicsConfig.gravity.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={18}
                    step={0.4}
                    value={physicsConfig.gravity}
                    onChange={(e) =>
                      setPhysicsConfig((prev) => ({ ...prev, gravity: parseFloat(e.target.value) }))
                    }
                    className="w-full accent-cyan-400"
                  />
                </label>
                <label className="space-y-0.5">
                  <div className="flex justify-between text-slate-300">
                    <span>{isAr ? "الارتداد" : "Bounce"}</span>
                    <span className="font-mono text-amber-300">
                      {Math.round(physicsConfig.restitution * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={0.95}
                    step={0.05}
                    value={physicsConfig.restitution}
                    onChange={(e) =>
                      setPhysicsConfig((prev) => ({
                        ...prev,
                        restitution: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full accent-amber-400"
                  />
                </label>
                <label className="space-y-0.5">
                  <div className="flex justify-between text-slate-300">
                    <span>{isAr ? "قوة الرياح" : "Wind"}</span>
                    <span className="font-mono text-emerald-300">{physicsConfig.windX.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={-7}
                    max={7}
                    step={0.3}
                    value={physicsConfig.windX}
                    onChange={(e) =>
                      setPhysicsConfig((prev) => ({ ...prev, windX: parseFloat(e.target.value) }))
                    }
                    className="w-full accent-emerald-400"
                  />
                </label>
                <label className="space-y-0.5">
                  <div className="flex justify-between text-slate-300">
                    <span>{isAr ? "مرونة الشخصية" : "Squash FX"}</span>
                    <span className="font-mono text-fuchsia-300">
                      {physicsConfig.squashIntensity.toFixed(2)}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1.5}
                    step={0.05}
                    value={physicsConfig.squashIntensity}
                    onChange={(e) =>
                      setPhysicsConfig((prev) => ({
                        ...prev,
                        squashIntensity: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full accent-fuchsia-400"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-1 text-[10px]">
                {(
                  [
                    ["ball", isAr ? "+ إسقاط كرات 3D" : "+ Drop Balls"],
                    ["star_orb", isAr ? "+ إسقاط نجوم" : "+ Drop Stars"],
                    ["gift_box", isAr ? "+ هدايا ومكعبات" : "+ Gift Boxes"],
                    ["domino", isAr ? "+ سلسلة دومينو" : "+ Dominoes"],
                  ] as Array<[PixarPhysicsBodyKind, string]>
                ).map(([kind, label]) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => engineRef.current?.spawnPhysicsBurst(kind)}
                    className="px-2 py-1 rounded bg-[#0B0F19] border border-slate-700 hover:border-cyan-400 text-slate-200 transition-colors"
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  orbitOffsetRef.current = { yaw: 0, pitch: 0, zoom: 0 };
                  engineRef.current?.resetPhysics(physicsConfig.preset);
                }}
                className="w-full flex items-center justify-center gap-1.5 py-1 rounded bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 hover:bg-cyan-500/25 text-[10px]"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isAr ? "إعادة إسقاط الفيزياء والكاميرا" : "Reset Physics & Camera"}</span>
              </button>
            </div>

            {studioMode === "story" ? (
              <PixarStoryPanel
                lang={lang}
                aspect={aspect}
                onChangeAspect={setAspect}
                lightingMood={lightingMood}
                outputLang={outputLang}
                onChangeOutputLang={(nl) => {
                  setOutputLang(nl);
                  setVoiceId(getDefaultVoiceForLang(nl));
                }}
                voiceId={voiceId}
                onChangeVoiceId={setVoiceId}
                voiceRate={voiceRate}
                onChangeVoiceRate={setVoiceRate}
                voicePitchHz={voicePitchHz}
                onChangeVoicePitchHz={setVoicePitchHz}
                onTestVoice={handleTestVoice}
                onSyncAllVoices={() => void syncAllStoryVoices()}
                isSyncingAudio={isSyncingAudio}
                syncedSceneCount={syncedSceneCount}
                story={story}
                activeSceneIdx={activeSceneIdx}
                voiceOverEnabled={voiceOverEnabled}
                onToggleVoiceOver={() => setVoiceOverEnabled((v) => !v)}
                voiceVolume={voiceVolume}
                onChangeVoiceVolume={setVoiceVolume}
                musicMood={musicMood}
                onChangeMusicMood={setMusicMood}
                musicVolume={musicVolume}
                onChangeMusicVolume={setMusicVolume}
                customMusicName={customMusicName}
                onUploadCustomMusic={async (file) => {
                  try {
                    const name = await getMixer().loadCustomMusic(file);
                    setCustomMusicName(name);
                    setMusicMood("custom");
                  } catch {
                    // ignore invalid audio decode
                  }
                }}
                onSelectScene={(idx) => {
                  setActiveSceneIdx(idx);
                  activeSceneIdxRef.current = idx;
                  if (story?.scenes[idx]) {
                    applySceneToInspector(story.scenes[idx]);
                    let acc = 0;
                    for (let i = 0; i < idx; i++) acc += story.scenes[i].durationSec;
                    storyTimeRef.current = acc;
                    setStoryTimeSec(acc);
                    if (isPlaying && voiceOverEnabled && syncedScheduleRef.current.length > 0) {
                      getMixer().startSyncedTimeline(syncedScheduleRef.current, acc);
                    }
                  }
                }}
                onStoryGenerated={handleStoryGenerated}
                onUpdateStoryScenes={(scenes) => setStory((s) => (s ? { ...s, scenes } : s))}
                onUpdateCharacterBible={handleUpdateCharacterBible}
                onAddBlankScene={handleAddBlankScene}
              />
            ) : (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold uppercase text-slate-400">
                    {isAr ? "مشاهد بيكسار 3D جاهزة" : "Pixar 3D Presets"}
                  </label>
                  {PIXAR_STUDIO_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => loadPreset(p)}
                      className={`w-full text-start px-2.5 py-2 rounded-lg border transition-colors ${
                        presetId === p.id
                          ? "bg-amber-500/15 border-amber-400 text-white"
                          : "bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700"
                      }`}
                    >
                      <div className="text-xs font-medium">{isAr ? p.nameAr : p.nameEn}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {isAr ? p.descAr : p.descEn}
                      </div>
                    </button>
                  ))}
                </div>

                <div className="rounded-lg bg-slate-900/75 border border-slate-800 p-2.5 space-y-2 text-[11px]">
                  <div className="grid grid-cols-3 gap-1">
                    {(["16:9", "9:16", "1:1"] as PixarAspect[]).map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => setAspect(a)}
                        className={`py-1 rounded font-mono border ${
                          aspect === a
                            ? "bg-amber-500/20 border-amber-400 text-amber-200"
                            : "bg-[#0B0F19] border-slate-800 text-slate-400"
                        }`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                  <select
                    value={setting}
                    onChange={(e) => setSetting(e.target.value as SceneSetting)}
                    className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-white"
                  >
                    {SCENE_SETTINGS.filter((s) => s.id !== "none").map((s) => (
                      <option key={s.id} value={s.id}>
                        {isAr ? s.ar : s.en}
                      </option>
                    ))}
                  </select>
                  <select
                    value={cameraMove}
                    onChange={(e) => setCameraMove(e.target.value as PixarCameraMove)}
                    className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-white"
                  >
                    {PIXAR_CAMERA_MOVES.map((cm) => (
                      <option key={cm.id} value={cm.id}>
                        {isAr ? cm.ar : cm.en}
                      </option>
                    ))}
                  </select>
                  <select
                    value={atmosphere}
                    onChange={(e) => setAtmosphere(e.target.value as AtmosphereKind)}
                    className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-white"
                  >
                    {ATMOSPHERE_OPTIONS.map((at) => (
                      <option key={at.id} value={at.id}>
                        {isAr ? at.ar : at.en}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </aside>

          {/* Center 3D Cinema Stage */}
          <main className="flex-1 min-w-0 flex flex-col bg-[#060911]">
            <div className="flex-1 min-h-0 flex items-center justify-center p-4 relative">
              <div className="relative max-w-full max-h-full flex flex-col items-center justify-center gap-1.5">
                <canvas
                  ref={canvasRef}
                  width={dims.w}
                  height={dims.h}
                  onPointerDown={(e) => {
                    dragRef.current = {
                      active: true,
                      moved: false,
                      startX: e.clientX,
                      startY: e.clientY,
                      baseYaw: orbitOffsetRef.current.yaw,
                      basePitch: orbitOffsetRef.current.pitch,
                    };
                  }}
                  onPointerMove={(e) => {
                    if (!dragRef.current.active) return;
                    const dx = e.clientX - dragRef.current.startX;
                    const dy = e.clientY - dragRef.current.startY;
                    if (Math.hypot(dx, dy) > 5) {
                      dragRef.current.moved = true;
                      orbitOffsetRef.current.yaw = Math.max(
                        -1.6,
                        Math.min(1.6, dragRef.current.baseYaw - dx * 0.0055)
                      );
                      orbitOffsetRef.current.pitch = Math.max(
                        -0.9,
                        Math.min(1.4, dragRef.current.basePitch + dy * 0.0045)
                      );
                    }
                  }}
                  onPointerUp={(e) => {
                    const wasClick = dragRef.current.active && !dragRef.current.moved;
                    dragRef.current.active = false;
                    if (wasClick && canvasRef.current && engineRef.current) {
                      const rect = canvasRef.current.getBoundingClientRect();
                      const ndcX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
                      const ndcY = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
                      engineRef.current.pokeAtNdc(ndcX, ndcY);
                    }
                  }}
                  onPointerLeave={() => {
                    dragRef.current.active = false;
                  }}
                  onWheel={(e) => {
                    orbitOffsetRef.current.zoom = Math.max(
                      -2.2,
                      Math.min(3.0, orbitOffsetRef.current.zoom + e.deltaY * 0.0025)
                    );
                  }}
                  className="max-w-full max-h-[66vh] w-auto h-auto rounded-xl border border-amber-500/30 shadow-2xl bg-slate-950 cursor-pointer"
                />
                <div className="text-[10px] text-slate-400">
                  {isAr
                    ? "تفاعل مع الفيزياء 3D: انقر لإسقاط أو ركل المجسمات • اسحب لتدوير الكاميرا"
                    : "Interactive 3D Physics: Click stage to drop/kick props • Drag to orbit camera"}
                </div>
                {isRecording && (
                  <div className="absolute top-3 start-3 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-red-600/90 text-white text-xs font-semibold">
                    <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                    <span>{isAr ? "جارٍ إنتاج فيلم Three.js 3D..." : "Rendering Three.js 3D Video..."}</span>
                  </div>
                )}
              </div>

              {producedVideo && showProducedPreview && !isRecording && (
                <div className="absolute bottom-3 end-3 z-20 w-80 max-w-[92%] rounded-xl bg-[#111624] border border-emerald-400/60 shadow-2xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isAr ? "الفيلم جاهز للتصدير MP4" : "Movie Produced — Ready for MP4"}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowProducedPreview(false)}
                      className="text-slate-400 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <video src={producedVideo.url} controls className="w-full rounded-lg border border-slate-700 bg-black max-h-40" />
                  <div className="flex items-center justify-between text-[10px] text-slate-300 font-mono">
                    <span>{producedVideo.durationSec.toFixed(1)}s</span>
                    <span>{(producedVideo.sizeBytes / (1024 * 1024)).toFixed(2)} MB</span>
                  </div>
                  {mp4Error && <div className="text-[10px] text-red-300">{mp4Error}</div>}
                  <button
                    type="button"
                    onClick={handleExportMp4}
                    disabled={isExportingMp4}
                    className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950"
                  >
                    {isExportingMp4 ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                    <span>{isAr ? "تنزيل MP4 الآن" : "Download MP4 Now"}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Playback Bar */}
            <div className="h-14 px-4 border-t border-slate-800 bg-[#111624] flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={togglePlay}
                className="w-9 h-9 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shrink-0"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  tRef.current = 0;
                  setTimeNorm(0);
                  storyTimeRef.current = 0;
                  setStoryTimeSec(0);
                  getMixer().stopAll();
                }}
                className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:text-white flex items-center justify-center shrink-0"
              >
                <Square className="w-3.5 h-3.5" />
              </button>

              {isStoryActive ? (
                <div className="flex-1 flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={totalStoryDuration}
                    step={0.05}
                    value={storyTimeSec}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      storyTimeRef.current = val;
                      setStoryTimeSec(val);
                      if (isPlaying && voiceOverEnabled && syncedScheduleRef.current.length > 0) {
                        getMixer().startSyncedTimeline(syncedScheduleRef.current, val);
                      }
                    }}
                    className="flex-1 accent-amber-400"
                  />
                  <span className="text-xs font-mono text-amber-300 w-24 text-end">
                    {storyTimeSec.toFixed(1)}s / {totalStoryDuration.toFixed(1)}s
                  </span>
                </div>
              ) : (
                <div className="flex-1 flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.005}
                    value={timeNorm}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value);
                      tRef.current = v;
                      setTimeNorm(v);
                    }}
                    className="flex-1 accent-amber-400"
                  />
                  <span className="text-xs font-mono text-slate-300 w-20 text-end">
                    {(timeNorm * durationSec).toFixed(1)}s / {durationSec}s
                  </span>
                </div>
              )}
            </div>
          </main>

          {/* Right Panel: Pixar 3D Character Cast & Props */}
          <aside className="w-full lg:w-80 border-t lg:border-t-0 lg:border-s border-slate-800 bg-[#111624] p-3.5 overflow-y-auto space-y-3.5 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-200">
                {isAr ? "أبطال بيكسار 3D" : "Pixar 3D Cast"}
              </span>
              <button
                type="button"
                onClick={addCharacter}
                className="flex items-center gap-1 px-2 py-1 rounded text-[11px] bg-amber-500/15 border border-amber-400/50 text-amber-200 hover:bg-amber-500/25"
              >
                <UserPlus className="w-3 h-3" />
                <span>{isAr ? "شخصية 3D" : "Add 3D Hero"}</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {actors.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setSelectedActorId(a.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border ${
                    selectedActor?.id === a.id
                      ? "bg-slate-800 border-amber-400 text-white"
                      : "bg-[#0B0F19] border-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: a.primaryColor }} />
                  <span>{a.name}</span>
                </button>
              ))}
            </div>

            {selectedActor && (
              <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-3 space-y-2.5">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={selectedActor.name}
                    onChange={(e) => updateSelectedActor({ name: e.target.value })}
                    className="flex-1 bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (actors.length <= 1) return;
                      setActors((prev) => prev.filter((a) => a.id !== selectedActor.id));
                      setSelectedActorId(null);
                    }}
                    disabled={actors.length <= 1}
                    className="p-1.5 rounded bg-slate-800 text-red-400 disabled:opacity-30"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <label className="block text-[10px] text-amber-300 mb-0.5">
                    {isAr ? "نوع الشخصية المجسمة 3D" : "3D Character Model"}
                  </label>
                  <select
                    value={selectedActor.archetype}
                    onChange={(e) =>
                      updateSelectedActor({ archetype: e.target.value as PixarCharacterArchetype })
                    }
                    className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
                  >
                    {PIXAR_ARCHETYPES.map((ar) => (
                      <option key={ar.id} value={ar.id}>
                        {isAr ? ar.ar : ar.en}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {ACTOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => updateSelectedActor({ primaryColor: hex })}
                      className={`w-5 h-5 rounded-full border-2 ${
                        selectedActor.primaryColor === hex ? "border-amber-300 scale-110" : "border-slate-700"
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  <select
                    value={selectedActor.action}
                    onChange={(e) => updateSelectedActor({ action: e.target.value as PixarAction })}
                    className="bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-white"
                  >
                    {PIXAR_ACTIONS.map((ac) => (
                      <option key={ac.id} value={ac.id}>
                        {isAr ? ac.ar : ac.en}
                      </option>
                    ))}
                  </select>
                  <select
                    value={selectedActor.expression}
                    onChange={(e) =>
                      updateSelectedActor({ expression: e.target.value as PixarExpression })
                    }
                    className="bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-white"
                  >
                    {PIXAR_EXPRESSIONS.map((ex) => (
                      <option key={ex.id} value={ex.id}>
                        {isAr ? ex.ar : ex.en}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedActor.archetype !== "cute_robot" &&
                  selectedActor.archetype !== "fox_companion" && (
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-0.5">
                        {isAr ? "الزي الثقافي" : "Cultural Outfit"}
                      </label>
                      <select
                        value={selectedActor.outfit}
                        onChange={(e) =>
                          updateSelectedActor({ outfit: e.target.value as OutfitStyle })
                        }
                        className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[11px] text-amber-200"
                      >
                        {OUTFIT_STYLES.map((os) => (
                          <option key={os.id} value={os.id}>
                            {isAr ? os.ar : os.en}
                          </option>
                        ))}
                      </select>
                      <div className="grid grid-cols-2 gap-1.5 mt-1.5">
                        <div>
                          <label className="block text-[10px] text-slate-400 mb-0.5">
                            {isAr ? "تسريحة الشعر" : "Hair Style"}
                          </label>
                          <select
                            value={selectedActor.hairStyle ?? "short_tousled"}
                            onChange={(e) =>
                              updateSelectedActor({
                                hairStyle: e.target.value as PixarCharacterHairStyle,
                              })
                            }
                            className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[11px] text-cyan-200"
                          >
                            {PIXAR_HAIR_STYLES.map((hs) => (
                              <option key={hs.id} value={hs.id}>
                                {isAr ? hs.ar : hs.en}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-400 mb-0.5">
                            {isAr ? "الإكسسوار 3D" : "3D Accessory"}
                          </label>
                          <select
                            value={selectedActor.accessory ?? "none"}
                            onChange={(e) =>
                              updateSelectedActor({
                                accessory: e.target.value as PixarCharacterAccessory,
                              })
                            }
                            className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[11px] text-fuchsia-200"
                          >
                            {PIXAR_ACCESSORIES.map((ac) => (
                              <option key={ac.id} value={ac.id}>
                                {isAr ? ac.ar : ac.en}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <label>
                    <span className="text-slate-400">{isAr ? "بداية X" : "Start X"}</span>
                    <input
                      type="range"
                      min={-3.5}
                      max={3.5}
                      step={0.1}
                      value={selectedActor.startX}
                      onChange={(e) => updateSelectedActor({ startX: parseFloat(e.target.value) })}
                      className="w-full accent-amber-400"
                    />
                  </label>
                  <label>
                    <span className="text-slate-400">{isAr ? "نهاية X" : "End X"}</span>
                    <input
                      type="range"
                      min={-3.5}
                      max={3.5}
                      step={0.1}
                      value={selectedActor.endX}
                      onChange={(e) => updateSelectedActor({ endX: parseFloat(e.target.value) })}
                      className="w-full accent-cyan-400"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* 3D Props & Vehicles */}
            <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-3 space-y-2">
              <div className="text-xs font-semibold text-white">
                {isAr ? "أوبجكت ومركبات 3D" : "3D Props & Vehicles"}
              </div>
              <div className="flex gap-1.5">
                <select
                  value={selectedPropKind}
                  onChange={(e) => setSelectedPropKind(e.target.value as StoryPropKind)}
                  className="flex-1 bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
                >
                  {PROP_CATALOG.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.emoji} {isAr ? p.ar : p.en}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={addProp}
                  className="px-2 py-1 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[10px]"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              {propsList.length > 0 && (
                <div className="space-y-1 max-h-28 overflow-y-auto">
                  {propsList.map((pr) => (
                    <div
                      key={pr.id}
                      className="flex items-center justify-between text-[10px] bg-[#0B0F19] border border-slate-800 rounded px-2 py-1"
                    >
                      <span>{pr.kind}</span>
                      <button
                        type="button"
                        onClick={() => setPropsList((prev) => prev.filter((x) => x.id !== pr.id))}
                        className="text-red-400"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Titles & Narration */}
            <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                <Type className="w-3.5 h-3.5 text-amber-400" />
                <span>{isAr ? "العنوان والسرد" : "Title & Captions"}</span>
              </div>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder={isAr ? "عنوان المشهد" : "Scene headline"}
                className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-xs text-white"
              />
              {isStoryActive && (
                <textarea
                  rows={3}
                  value={narrationText}
                  onChange={(e) => setNarrationText(e.target.value)}
                  className="w-full bg-[#0B0F19] border border-amber-500/40 rounded px-2 py-1 text-[11px] text-white resize-none"
                />
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                const payload = isStoryActive && story ? story : { lightingMood, setting, actors, propsList };
                downloadBlob(
                  "pixar_3d_project.json",
                  new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })
                );
              }}
              className="w-full flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-medium bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-200"
            >
              <FileJson className="w-3.5 h-3.5 text-amber-400" />
              <span>{isAr ? "تصدير مشروع بيكسار (.JSON)" : "Export Pixar Project (.json)"}</span>
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}
