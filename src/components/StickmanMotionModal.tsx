import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Camera,
  CheckCircle2,
  Copy,
  Download,
  FileJson,
  Film,
  Loader2,
  Lock,
  Newspaper,
  Pause,
  Play,
  Plus,
  Sparkles,
  Square,
  Trash2,
  Type,
  UserPlus,
  Video,
  Wand2,
  X,
} from "lucide-react";
import { CameraSnapshot, Language } from "../types";
import {
  ATMOSPHERE_OPTIONS,
  AspectOption,
  AtmosphereKind,
  BACKGROUND_THEMES,
  BackgroundTheme,
  CAMERA_MOVES,
  CameraMoveKind,
  CharacterArchetype,
  CharacterBibleEntry,
  EXPRESSION_STYLES,
  ExpressionStyle,
  GeneratedStoryScript,
  HEAD_STYLES,
  HeadStyle,
  MotionFxFlags,
  MotionTextLayer,
  OUTFIT_STYLES,
  OutfitStyle,
  PIXAR_DEMO_PRESETS,
  PROP_CATALOG,
  PixarDemoPreset,
  PixarLightingMood,
  SCENE_SETTINGS,
  STICKMAN_ACTIONS,
  STICKMAN_ARCHETYPES,
  STICKMAN_PRESETS,
  SceneSetting,
  StickmanAction,
  StickmanActor,
  StoryLanguage,
  StoryPropItem,
  StoryPropKind,
  StoryScene,
  CORE_STUDIO_LIST,
  STYLIZED_STUDIO_LIST,
  StylizedRenderMode,
  StylizedStudioStyle,
  TitleAnimStyle,
  VideoStyleId,
  applyStyleAndCastToScenes,
  getStylizedStudioMeta,
  inferActionFromScript,
  isExtendedStyle,
  renderStickmanFrame,
} from "../utils/stickmanEngine";
import {
  MusicMood,
  STORY_LANGUAGES,
  StoryAudioMixer,
  StoryVoiceClip,
  SyncedScheduleEntry,
  getDefaultVoiceForLang,
} from "../utils/storyAudioEngine";
import { StickmanStoryPanel } from "./StickmanStoryPanel";
import { StickmanPixarPanel } from "./StickmanPixarPanel";
import { JournalistStudioPanel } from "./JournalistStudioPanel";
import { StylizedStylePickerModal } from "./StylizedStylePickerModal";
import { OpusLibrariesModal } from "./OpusLibrariesModal";
import {
  type JournalistFormatId,
  type JournalistOverlayConfig,
  createDefaultJournalistConfig,
  getJournalistFormatMeta,
} from "../utils/journalistStudioTypes";
import { composeProceduralOpusIcon } from "../utils/opusCustomIconGenerator";
import { detectDomainItemsAndPeople } from "../utils/opusDomainLibraries";
import { type OpusCustomIconSpec, type OpusStoryObject } from "../utils/opusExplainerTypes";
import { Pixar3DRendererEngine } from "../utils/pixar3DEngine";
import {
  DEFAULT_PIXAR_PHYSICS,
  type PixarPhysicsBodyKind,
  type PixarPhysicsConfig,
} from "../utils/pixar3DTypes";
import {
  deriveFallbackCustom3DObjects,
  deriveFallbackEnvironmentDesign,
  enhanceScenesWithThreeJsAI,
  mapCameraToPixar3D,
  mapStickmanActorsToPixar3D,
  mapStickmanPropsToPixar3D,
} from "../utils/threeJsSmartDirector";

interface StickmanMotionModalProps {
  lang: Language;
  initialRenderStyle?: StylizedStudioStyle;
  initialOpenStylePicker?: boolean;
  initialStudioMode?: "single" | "story" | "pixar" | "journalist";
  onClose: () => void;
  onCaptureFrame: (dataUrl: string, camera: CameraSnapshot, title: string) => void;
  onOpenPixarStudio?: () => void;
}

const ACTOR_COLORS = [
  "#22d3ee",
  "#fb7185",
  "#f59e0b",
  "#a3e635",
  "#c084fc",
  "#ffffff",
  "#0f172a",
  "#38bdf8",
];

function getCanvasDims(aspect: AspectOption): { w: number; h: number } {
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

export function StickmanMotionModal({
  lang,
  initialRenderStyle = "stickman",
  initialOpenStylePicker = false,
  initialStudioMode = "single",
  onClose,
  onCaptureFrame,
  onOpenPixarStudio,
}: StickmanMotionModalProps) {
  const isAr = lang === "ar";
  const initial = STICKMAN_PRESETS[0];
  const initialStyleMeta = getStylizedStudioMeta(initialRenderStyle);

  const [renderStyle, setRenderStyle] = useState<StylizedStudioStyle>(initialRenderStyle);
  const [showStylePicker, setShowStylePicker] = useState<boolean>(initialOpenStylePicker);
  const [showLibrariesModal, setShowLibrariesModal] = useState<boolean>(false);
  const [isGeneratingSmartIcons, setIsGeneratingSmartIcons] = useState<boolean>(false);
  const [manualStoryObjects, setManualStoryObjects] = useState<OpusStoryObject[]>([]);
  const renderStyleMeta = useMemo(() => getStylizedStudioMeta(renderStyle), [renderStyle]);
  const [presetId, setPresetId] = useState(initial.id);
  const [aspect, setAspect] = useState<AspectOption>(initial.aspect);
  const [durationSec, setDurationSec] = useState<number>(initial.durationSec);
  const [background, setBackground] = useState<BackgroundTheme>(initial.background);
  const [setting, setSetting] = useState<SceneSetting>(initial.setting ?? "none");
  const [atmosphere, setAtmosphere] = useState<AtmosphereKind>(initial.atmosphere ?? "none");
  const [propsList, setPropsList] = useState<StoryPropItem[]>(initial.props ?? []);
  const [selectedPropKind, setSelectedPropKind] = useState<StoryPropKind>("solar_lamp");
  const [cameraMove, setCameraMove] = useState<CameraMoveKind>(initial.cameraMove);
  const [fx, setFx] = useState<MotionFxFlags>(initial.fx);
  const [textLayer, setTextLayer] = useState<MotionTextLayer>(initial.text);
  const [actors, setActors] = useState<StickmanActor[]>(initial.actors);
  const [selectedId, setSelectedId] = useState<string | null>(initial.actors[0]?.id ?? null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [timeNorm, setTimeNorm] = useState<number>(0);
  const [isRecording, setIsRecording] = useState<boolean>(false);

  // AI Full Story Video, Pixar 3D & Journalist Broadcast Studio state
  const [studioMode, setStudioMode] = useState<"single" | "story" | "pixar" | "journalist">(
    initialStudioMode
  );
  const [journalistConfig, setJournalistConfig] = useState<JournalistOverlayConfig>(() =>
    createDefaultJournalistConfig(isAr, "news_desk")
  );
  const [pixarEngineMode, setPixarEngineMode] = useState<"threejs" | "stylized2d">("threejs");
  const [smartThreeJsEnabled, setSmartThreeJsEnabled] = useState<boolean>(false);
  const [isEnrichingThreeJs, setIsEnrichingThreeJs] = useState<boolean>(false);
  const [pixarPhysicsConfig, setPixarPhysicsConfig] = useState<PixarPhysicsConfig>(
    DEFAULT_PIXAR_PHYSICS
  );
  const [pixarMood, setPixarMood] = useState<PixarLightingMood>("golden_toybox");
  const [activePixarPresetId, setActivePixarPresetId] = useState<string | null>(
    PIXAR_DEMO_PRESETS[0]?.id ?? null
  );
  const [producedVideo, setProducedVideo] = useState<{
    blob: Blob;
    url: string;
    durationSec: number;
    sizeBytes: number;
    hasAudio: boolean;
    title: string;
  } | null>(null);
  const [isExportingMp4, setIsExportingMp4] = useState<boolean>(false);
  const [showProducedPreview, setShowProducedPreview] = useState<boolean>(false);
  const [mp4Error, setMp4Error] = useState<string | null>(null);
  const [outputLang, setOutputLang] = useState<StoryLanguage>(isAr ? "ar" : "en");
  const [videoStyle, setVideoStyle] = useState<VideoStyleId>(initialStyleMeta.videoStyleId);
  const [styleLocked, setStyleLocked] = useState<boolean>(true);
  const [voiceId, setVoiceId] = useState<string>(() =>
    getDefaultVoiceForLang(isAr ? "ar" : "en")
  );
  const [voiceRate, setVoiceRate] = useState<number>(1.0);
  const [voicePitchHz, setVoicePitchHz] = useState<number>(0);
  const [story, setStory] = useState<GeneratedStoryScript | null>(null);
  const [activeSceneIdx, setActiveSceneIdx] = useState<number>(0);
  const [narrationText, setNarrationText] = useState<string>("");
  const [voiceOverEnabled, setVoiceOverEnabled] = useState<boolean>(true);
  const [voiceVolume, setVoiceVolume] = useState<number>(1.05);
  const [musicMood, setMusicMood] = useState<MusicMood>("none");
  const [musicVolume, setMusicVolume] = useState<number>(0.28);
  const [customMusicName, setCustomMusicName] = useState<string>("");
  const [isPreparingAudio, setIsPreparingAudio] = useState<boolean>(false);
  const [isSyncingAudio, setIsSyncingAudio] = useState<boolean>(false);
  const [syncedSceneCount, setSyncedSceneCount] = useState<number>(0);
  const [storyTimeSec, setStoryTimeSec] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pixar3DEngineRef = useRef<Pixar3DRendererEngine | null>(null);
  const mixerRef = useRef<StoryAudioMixer | null>(null);
  const tRef = useRef(0);
  const storyTimeRef = useRef(0);
  const lastSpokenIdxRef = useRef(-1);
  const activeSceneIdxRef = useRef(0);
  const playRef = useRef(isPlaying);
  const voiceRef = useRef(voiceOverEnabled);
  const modeRef = useRef(studioMode);
  const journalistConfigRef = useRef<JournalistOverlayConfig>(journalistConfig);
  const renderStyleRef = useRef<StylizedStudioStyle>(renderStyle);
  const pixarEngineModeRef = useRef<"threejs" | "stylized2d">(pixarEngineMode);
  const smartThreeJsRef = useRef<boolean>(smartThreeJsEnabled);
  const pixarPhysicsRef = useRef<PixarPhysicsConfig>(pixarPhysicsConfig);
  const pixarMoodRef = useRef<PixarLightingMood>(pixarMood);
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
  const producedUrlRef = useRef<string | null>(null);
  const isRecordingRef = useRef(false);
  const storyRef = useRef<GeneratedStoryScript | null>(story);
  const outputLangRef = useRef<StoryLanguage>(outputLang);
  const voiceIdRef = useRef<string>(voiceId);
  const voiceRateRef = useRef<number>(voiceRate);
  const voicePitchRef = useRef<number>(voicePitchHz);
  const musicMoodRef = useRef<MusicMood>(musicMood);
  const syncedClipsRef = useRef<Array<StoryVoiceClip | null>>([]);
  const syncedScheduleRef = useRef<SyncedScheduleEntry[]>([]);
  const syncedSignatureRef = useRef<string>("");
  const suppressSyncRef = useRef(false);
  const stateRef = useRef({
    durationSec,
    background,
    setting,
    atmosphere,
    propsList,
    manualStoryObjects,
    cameraMove,
    fx,
    textLayer,
    actors,
  });
  const isStoryTimelineActive =
    (studioMode === "story" || studioMode === "pixar" || studioMode === "journalist") &&
    Boolean(story && story.scenes.length > 0);
  const isRtl = isStoryTimelineActive
    ? (story?.outputLang ?? outputLang) === "ar"
    : isAr;
  const isRtlRef = useRef(isRtl);

  const clearProducedVideo = () => {
    if (producedUrlRef.current) {
      URL.revokeObjectURL(producedUrlRef.current);
      producedUrlRef.current = null;
    }
    setProducedVideo(null);
    setShowProducedPreview(false);
    setMp4Error(null);
  };

  const getMixer = () => {
    if (!mixerRef.current) {
      mixerRef.current = new StoryAudioMixer();
      mixerRef.current.setVolumes(voiceVolume, musicVolume);
    }
    return mixerRef.current;
  };

  const getPixar3DEngine = () => {
    if (!pixar3DEngineRef.current) {
      pixar3DEngineRef.current = new Pixar3DRendererEngine();
    }
    return pixar3DEngineRef.current;
  };

  useEffect(() => {
    isRtlRef.current = isRtl;
  }, [isRtl]);

  useEffect(() => {
    outputLangRef.current = outputLang;
  }, [outputLang]);

  useEffect(() => {
    voiceIdRef.current = voiceId;
  }, [voiceId]);

  useEffect(() => {
    voiceRateRef.current = voiceRate;
  }, [voiceRate]);

  useEffect(() => {
    voicePitchRef.current = voicePitchHz;
  }, [voicePitchHz]);

  useEffect(() => {
    musicMoodRef.current = musicMood;
  }, [musicMood]);

  useEffect(() => {
    mixerRef.current?.setVolumes(voiceVolume, musicVolume);
  }, [voiceVolume, musicVolume]);

  useEffect(() => {
    playRef.current = isPlaying;
    if (!isPlaying) {
      mixerRef.current?.stopVoice();
      mixerRef.current?.stopMusic();
      lastSpokenIdxRef.current = -1;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }
    if (musicMood !== "none") {
      getMixer().startMusic(musicMood);
    } else {
      mixerRef.current?.stopMusic();
    }
  }, [isPlaying, musicMood, studioMode]);

  useEffect(() => {
    voiceRef.current = voiceOverEnabled;
    if (!voiceOverEnabled) {
      mixerRef.current?.stopVoice();
      lastSpokenIdxRef.current = -1;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    }
  }, [voiceOverEnabled]);

  useEffect(() => {
    modeRef.current = studioMode;
  }, [studioMode]);

  useEffect(() => {
    journalistConfigRef.current = journalistConfig;
  }, [journalistConfig]);

  useEffect(() => {
    renderStyleRef.current = renderStyle;
  }, [renderStyle]);

  useEffect(() => {
    pixarEngineModeRef.current = pixarEngineMode;
  }, [pixarEngineMode]);

  useEffect(() => {
    smartThreeJsRef.current = smartThreeJsEnabled;
  }, [smartThreeJsEnabled]);

  useEffect(() => {
    pixarPhysicsRef.current = pixarPhysicsConfig;
  }, [pixarPhysicsConfig]);

  useEffect(() => {
    pixarMoodRef.current = pixarMood;
  }, [pixarMood]);

  useEffect(() => {
    storyRef.current = story;
  }, [story]);

  useEffect(() => {
    activeSceneIdxRef.current = activeSceneIdx;
  }, [activeSceneIdx]);

  useEffect(() => {
    stateRef.current = {
      durationSec,
      background,
      setting,
      atmosphere,
      propsList,
      manualStoryObjects,
      cameraMove,
      fx,
      textLayer,
      actors,
    };
  }, [durationSec, background, setting, atmosphere, propsList, manualStoryObjects, cameraMove, fx, textLayer, actors]);

  // Stop audio & speech & revoke produced video blob when modal closes
  useEffect(() => {
    return () => {
      if (producedUrlRef.current) {
        URL.revokeObjectURL(producedUrlRef.current);
        producedUrlRef.current = null;
      }
      pixar3DEngineRef.current?.dispose();
      pixar3DEngineRef.current = null;
      mixerRef.current?.dispose();
      mixerRef.current = null;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Helper: sync current inspector edits back into the active scene of the story
  useEffect(() => {
    if (
      (studioMode !== "story" && studioMode !== "pixar" && studioMode !== "journalist") ||
      !story
    )
      return;
    if (suppressSyncRef.current) {
      suppressSyncRef.current = false;
      return;
    }
    setStory((prev) => {
      if (!prev || !prev.scenes[activeSceneIdx]) return prev;
      const sc = prev.scenes[activeSceneIdx];
      const nextScene: StoryScene = {
        ...sc,
        headline: textLayer.headline,
        narration: narrationText,
        durationSec,
        background,
        setting,
        atmosphere,
        props: propsList,
        cameraMove,
        accentColor: textLayer.accentColor,
        textAnimation: textLayer.animation,
        textPosition: textLayer.position,
        fx,
        actors,
      };
      if (JSON.stringify(sc) === JSON.stringify(nextScene)) return prev;
      if (!isRecordingRef.current) {
        clearProducedVideo();
      }
      const nextScenes = prev.scenes.map((item, i) => (i === activeSceneIdx ? nextScene : item));
      return { ...prev, scenes: nextScenes };
    });
  }, [
    studioMode,
    activeSceneIdx,
    durationSec,
    background,
    setting,
    atmosphere,
    propsList,
    cameraMove,
    fx,
    textLayer,
    actors,
    narrationText,
  ]);

  const applySceneToInspector = (sc: StoryScene) => {
    suppressSyncRef.current = true;
    setDurationSec(sc.durationSec);
    setBackground(sc.background);
    setSetting(sc.setting ?? "none");
    setAtmosphere(sc.atmosphere ?? "none");
    setPropsList((sc.props ?? []).map((p) => ({ ...p })));
    setCameraMove(sc.cameraMove);
    setFx({ ...sc.fx });
    setTextLayer({
      enabled: true,
      headline: sc.headline,
      subtitle: "",
      position: sc.textPosition,
      accentColor: sc.accentColor,
      animation: sc.textAnimation,
    });
    setNarrationText(sc.narration);
    setActors(sc.actors.map((a) => ({ ...a })));
    setSelectedId(sc.actors[0]?.id ?? null);
  };

  const totalStoryDuration = useMemo(() => {
    if (!story || story.scenes.length === 0) return durationSec;
    return story.scenes.reduce((acc, s) => acc + Math.max(0.5, s.durationSec), 0);
  }, [story, durationSec]);

  const dims = useMemo(() => getCanvasDims(aspect), [aspect]);
  const selectedActor = useMemo(
    () => actors.find((a) => a.id === selectedId) ?? null,
    [actors, selectedId]
  );

  const sceneEmotionFor = (sc: StoryScene) =>
    sc.emotion ?? sc.actors[0]?.expression ?? "calm";

  const computeSyncSignature = (
    curStory: GeneratedStoryScript,
    vId: string,
    vRate: number,
    vPitch: number
  ) =>
    `${vId}|${vRate.toFixed(2)}|${vPitch}|${curStory.scenes
      .map((s) => `${s.narration}|${sceneEmotionFor(s)}`)
      .join("||")}`;

  const rebuildScheduleFromClips = (
    scenes: StoryScene[],
    clips: Array<StoryVoiceClip | null>
  ): SyncedScheduleEntry[] => {
    let cursor = 0;
    return scenes.map((sc, idx) => {
      const dur = Math.max(0.5, sc.durationSec);
      const leadInSec = sc.audioLeadInSec ?? 0.16;
      const entry: SyncedScheduleEntry = {
        sceneIdx: idx,
        startSec: cursor,
        endSec: cursor + dur,
        leadInSec,
        clip: clips[idx] ?? null,
      };
      cursor += dur;
      return entry;
    });
  };

  const syncAllStoryVoices = async (
    targetStory?: GeneratedStoryScript,
    opts?: { autoPlay?: boolean; startOffsetSec?: number }
  ): Promise<{ story: GeneratedStoryScript; schedule: SyncedScheduleEntry[] } | null> => {
    const cur = targetStory ?? storyRef.current;
    if (!cur || cur.scenes.length === 0) return null;

    const mixer = getMixer();
    mixer.ensureContext();
    mixer.setVolumes(voiceVolume, musicVolume);

    const targetLang: StoryLanguage = cur.outputLang ?? outputLangRef.current;
    const chosenVoice = voiceIdRef.current || getDefaultVoiceForLang(targetLang);
    const chosenRate = voiceRateRef.current;
    const chosenPitch = voicePitchRef.current;

    setIsSyncingAudio(true);
    try {
      const clips: Array<StoryVoiceClip | null> = new Array(cur.scenes.length).fill(null);
      // Batch 2 scenes at a time so Edge Neural WebSocket remains fast & rock-solid
      for (let i = 0; i < cur.scenes.length; i += 2) {
        const pair = cur.scenes.slice(i, i + 2);
        const res = await Promise.all(
          pair.map((sc) =>
            sc.narration.trim()
              ? mixer.fetchSyncedClip(
                  sc.narration,
                  targetLang,
                  chosenVoice,
                  chosenRate,
                  chosenPitch,
                  sceneEmotionFor(sc)
                )
              : Promise.resolve(null)
          )
        );
        res.forEach((c, offset) => {
          clips[i + offset] = c;
        });
      }

      const leadInSec = 0.16;
      const tailSec = 0.42;
      const updatedScenes: StoryScene[] = cur.scenes.map((sc, i) => {
        const clip = clips[i];
        if (!clip) return sc;
        const fittedDur = Number(
          Math.max(2.6, leadInSec + clip.durationSec + tailSec).toFixed(2)
        );
        return {
          ...sc,
          durationSec: fittedDur,
          audioDurationSec: clip.durationSec,
          audioLeadInSec: leadInSec,
          audioTailSec: tailSec,
          wordTimings: clip.wordTimings,
        };
      });

      const updatedStory: GeneratedStoryScript = {
        ...cur,
        voiceId: chosenVoice,
        scenes: updatedScenes,
      };
      const schedule = rebuildScheduleFromClips(updatedScenes, clips);
      syncedClipsRef.current = clips;
      syncedScheduleRef.current = schedule;
      syncedSignatureRef.current = computeSyncSignature(
        updatedStory,
        chosenVoice,
        chosenRate,
        chosenPitch
      );
      setSyncedSceneCount(clips.filter(Boolean).length);

      storyRef.current = updatedStory;
      setStory(updatedStory);
      if (updatedScenes[activeSceneIdxRef.current]) {
        applySceneToInspector(updatedScenes[activeSceneIdxRef.current]);
      }

      if (opts?.autoPlay) {
        const offset = opts.startOffsetSec ?? 0;
        storyTimeRef.current = offset;
        setStoryTimeSec(offset);
        const syncedMode =
          modeRef.current === "journalist"
            ? "journalist"
            : updatedStory.videoStyle === "pixar_3d"
            ? "pixar"
            : "story";
        setStudioMode(syncedMode);
        modeRef.current = syncedMode;
        setIsPlaying(true);
        playRef.current = true;
        if (voiceRef.current) {
          mixer.startSyncedTimeline(schedule, offset);
        }
        if (musicMoodRef.current !== "none") {
          mixer.startMusic(musicMoodRef.current);
        }
      }

      return { story: updatedStory, schedule };
    } finally {
      setIsSyncingAudio(false);
    }
  };

  const speakNarration = (text: string, idx: number) => {
    if (!voiceRef.current || !text.trim()) return;
    // If the full storyboard is already running on the hardware AudioContext clock, skip per-scene trigger
    if (mixerRef.current?.getTimelineClockSec() !== null) return;
    if (lastSpokenIdxRef.current === idx) return;
    lastSpokenIdxRef.current = idx;

    const targetLang: StoryLanguage =
      storyRef.current?.outputLang ?? outputLangRef.current;
    const sc = storyRef.current?.scenes[idx];
    const emo = sc ? sceneEmotionFor(sc) : actors[0]?.expression;

    getMixer()
      .playVoicePreview(
        text,
        targetLang,
        voiceIdRef.current,
        voiceRateRef.current,
        voicePitchRef.current,
        emo
      )
      .then((clip) => {
        if (clip) return;
        if (!playRef.current || !voiceRef.current || lastSpokenIdxRef.current !== idx) return;
        if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
        try {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(text);
          const meta = STORY_LANGUAGES.find((l) => l.id === targetLang);
          utter.lang = meta?.locale ?? (isRtlRef.current ? "ar-SA" : "en-US");
          utter.rate = voiceRateRef.current;
          utter.volume = Math.max(0, Math.min(1, voiceVolume));
          window.speechSynthesis.speak(utter);
        } catch {
          // ignore unavailable browser TTS
        }
      })
      .catch(() => {
        // ignore network/audio errors during preview
      });
  };

  const handleTestVoice = () => {
    const sampleByLang: Record<StoryLanguage, string> = {
      ar: "مرحباً بكم، هذا اختبار للصوت العصبي الاحترافي المتزامن مع الفيديو.",
      en: "Hello! This is a preview of the synchronized neural narrator voice.",
      fr: "Bonjour ! Voici un aperçu de la voix de narration synchronisée.",
      es: "¡Hola! Esta es una vista previa de la voz narradora sincronizada.",
      tr: "Merhaba! Bu, videoyla senkronize seslendirme örneğidir.",
      de: "Hallo! Dies ist eine Vorschau der synchronisierten Erzählstimme.",
    };
    const activeSc = storyRef.current?.scenes[activeSceneIdx];
    const emo = activeSc ? sceneEmotionFor(activeSc) : selectedActor?.expression;
    getMixer().playVoicePreview(
      sampleByLang[outputLang],
      outputLang,
      voiceId,
      voiceRate,
      voicePitchHz,
      emo
    );
  };

  const resolveStoryFrame = (sec: number, curStory: GeneratedStoryScript) => {
    const total = Math.max(
      0.5,
      curStory.scenes.reduce((sum, s) => sum + Math.max(0.5, s.durationSec), 0)
    );
    const wrapped = ((sec % total) + total) % total;
    let accum = 0;
    for (let i = 0; i < curStory.scenes.length; i++) {
      const sc = curStory.scenes[i];
      const dur = Math.max(0.5, sc.durationSec);
      if (wrapped < accum + dur || i === curStory.scenes.length - 1) {
        const localSec = Math.max(0, Math.min(dur, wrapped - accum));
        const localNorm = localSec / dur;
        const fadeEdge = Math.min(0.28, dur * 0.14);
        let fade = 0;
        if (localSec < fadeEdge) fade = 1 - localSec / fadeEdge;
        else if (dur - localSec < fadeEdge) fade = 1 - (dur - localSec) / fadeEdge;
        const leadIn = sc.audioLeadInSec ?? 0.16;
        const voiceDur = sc.audioDurationSec ?? Math.max(0.4, dur - 0.55);
        const voiceTimeSec = localSec - leadIn;
        const isSpeaking =
          voiceRef.current &&
          sc.narration.trim().length > 0 &&
          voiceTimeSec >= 0 &&
          voiceTimeSec <= voiceDur;
        return {
          scene: sc,
          idx: i,
          localSec,
          localNorm,
          voiceTimeSec,
          isSpeaking,
          fade: Math.max(0, Math.min(0.85, fade * 0.85)),
        };
      }
      accum += dur;
    }
    return {
      scene: curStory.scenes[0],
      idx: 0,
      localSec: 0,
      localNorm: 0,
      voiceTimeSec: -1,
      isSpeaking: false,
      fade: 0,
    };
  };

  // Real-time 60fps animation render loop locked to Web Audio hardware clock in Story Mode
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let syncAccum = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.max(0, Math.min(0.05, (now - lastTs) / 1000));
      lastTs = now;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const activeStory = storyRef.current;
      const inStoryPlayback =
        (modeRef.current === "story" ||
          modeRef.current === "pixar" ||
          modeRef.current === "journalist") &&
        Boolean(activeStory && activeStory.scenes.length > 0);
      if (inStoryPlayback && activeStory) {
        const total = Math.max(
          0.5,
          activeStory.scenes.reduce((sum, s) => sum + Math.max(0.5, s.durationSec), 0)
        );
        if (playRef.current) {
          const hwClock = mixerRef.current?.getTimelineClockSec() ?? null;
          if (hwClock !== null) {
            if (hwClock >= total) {
              // Seamless loop restart of synced audio timeline (unless recording finishes via timer)
              storyTimeRef.current = 0;
              if (voiceRef.current && syncedScheduleRef.current.length > 0) {
                mixerRef.current?.startSyncedTimeline(syncedScheduleRef.current, 0);
              }
            } else {
              storyTimeRef.current = hwClock;
            }
          } else {
            storyTimeRef.current = (storyTimeRef.current + dt) % total;
          }
        }
        const resolved = resolveStoryFrame(storyTimeRef.current, activeStory);
        if (playRef.current && resolved.idx !== activeSceneIdxRef.current) {
          activeSceneIdxRef.current = resolved.idx;
          setActiveSceneIdx(resolved.idx);
          applySceneToInspector(resolved.scene);
        }
        if (playRef.current) {
          speakNarration(resolved.scene.narration, resolved.idx);
        }
        syncAccum += dt;
        if (syncAccum >= 0.06) {
          syncAccum = 0;
          setStoryTimeSec(storyTimeRef.current);
          setTimeNorm(resolved.localNorm);
        }
        const sceneRenderMode: StylizedRenderMode =
          modeRef.current === "pixar" ||
          resolved.scene.renderMode === "pixar" ||
          activeStory.videoStyle === "pixar_3d"
            ? "pixar"
            : renderStyleRef.current !== "stickman"
            ? renderStyleRef.current
            : resolved.scene.renderMode ?? "stickman";

        const useThreeJs =
          smartThreeJsRef.current ||
          (sceneRenderMode === "pixar" && pixarEngineModeRef.current === "threejs");

        if (useThreeJs) {
          const isJMode = modeRef.current === "journalist";
          const effSetting =
            !resolved.scene.setting || resolved.scene.setting === "none"
              ? isJMode
                ? "stage"
                : "village"
              : resolved.scene.setting;
          const effMood =
            resolved.scene.pixarMood ?? activeStory.pixarMood ?? pixarMoodRef.current;
          const sceneText = `${activeStory.storyTitle || ""} ${resolved.scene.headline} ${resolved.scene.narration}`;
          getPixar3DEngine().renderFrame({
            displayCanvas: canvas,
            width: canvas.width,
            height: canvas.height,
            tNorm: resolved.localNorm,
            elapsedSec: now / 1000,
            lightingMood: effMood,
            setting: effSetting,
            atmosphere: resolved.scene.atmosphere ?? "none",
            cameraMove: mapCameraToPixar3D(resolved.scene.cameraMove),
            physics: pixarPhysicsRef.current,
            sceneKey: `sm-story-${resolved.scene.id}`,
            orbitOffset: orbitOffsetRef.current,
            actors: mapStickmanActorsToPixar3D(resolved.scene.actors, {
              isJournalist: isJMode,
            }),
            props: mapStickmanPropsToPixar3D(resolved.scene.props ?? []),
            environmentDesign:
              resolved.scene.environmentDesign ??
              deriveFallbackEnvironmentDesign({
                setting: effSetting,
                mood: effMood,
                sceneText,
              }),
            customObjects:
              resolved.scene.custom3DObjects ??
              deriveFallbackCustom3DObjects({
                sceneText,
                setting: effSetting,
                step: resolved.idx,
                isJournalist: isJMode,
              }),
            headline: resolved.scene.headline,
            captionText: resolved.scene.narration,
            sceneBadge: `${resolved.idx + 1} / ${activeStory.scenes.length}`,
            isRtl: isRtlRef.current,
            isSpeaking: playRef.current && resolved.isSpeaking,
            voiceTimeSec: resolved.voiceTimeSec,
            wordTimings: resolved.scene.wordTimings,
            journalistConfig: isJMode
              ? { ...journalistConfigRef.current, enabled: true }
              : undefined,
          });
          return;
        }

        renderStickmanFrame({
          ctx,
          width: canvas.width,
          height: canvas.height,
          tNorm: resolved.localNorm,
          durationSec: resolved.scene.durationSec,
          background: resolved.scene.background,
          setting: resolved.scene.setting,
          atmosphere: resolved.scene.atmosphere,
          props: resolved.scene.props,
          storyObjects: resolved.scene.storyObjects,
          cameraMove: resolved.scene.cameraMove,
          fx: resolved.scene.fx,
          text: {
            enabled: true,
            headline: resolved.scene.headline,
            subtitle: "",
            position: resolved.scene.textPosition,
            accentColor: resolved.scene.accentColor,
            animation: resolved.scene.textAnimation,
          },
          actors: resolved.scene.actors,
          captionText: resolved.scene.narration,
          sceneBadge: `${resolved.idx + 1} / ${activeStory.scenes.length}`,
          isRtl: isRtlRef.current,
          transitionFade: playRef.current ? resolved.fade : 0,
          voiceTimeSec: resolved.voiceTimeSec,
          wordTimings: resolved.scene.wordTimings,
          isSpeaking: playRef.current && resolved.isSpeaking,
          renderMode: sceneRenderMode,
          pixarMood: resolved.scene.pixarMood ?? activeStory.pixarMood ?? pixarMoodRef.current,
          journalistConfig:
            modeRef.current === "journalist"
              ? { ...journalistConfigRef.current, enabled: true }
              : undefined,
        });
        return;
      }

      const cur = stateRef.current;
      if (playRef.current) {
        const nextT = (tRef.current + dt / Math.max(0.5, cur.durationSec)) % 1;
        tRef.current = nextT < 0 ? nextT + 1 : nextT;
        syncAccum += dt;
        if (syncAccum >= 0.05) {
          syncAccum = 0;
          setTimeNorm(tRef.current);
        }
      }

      if (
        smartThreeJsRef.current ||
        (modeRef.current === "pixar" && pixarEngineModeRef.current === "threejs")
      ) {
        const isJMode = modeRef.current === "journalist";
        const effSetting =
          cur.setting === "none" ? (isJMode ? "stage" : "mosque") : cur.setting;
        const sceneText = `${cur.textLayer.headline} ${cur.textLayer.subtitle}`;
        getPixar3DEngine().renderFrame({
          displayCanvas: canvas,
          width: canvas.width,
          height: canvas.height,
          tNorm: tRef.current,
          elapsedSec: now / 1000,
          lightingMood: pixarMoodRef.current,
          setting: effSetting,
          atmosphere: cur.atmosphere,
          cameraMove: mapCameraToPixar3D(cur.cameraMove),
          physics: pixarPhysicsRef.current,
          sceneKey: `sm-single-${effSetting}-${pixarMoodRef.current}-${isJMode}`,
          orbitOffset: orbitOffsetRef.current,
          actors: mapStickmanActorsToPixar3D(cur.actors, { isJournalist: isJMode }),
          props: mapStickmanPropsToPixar3D(cur.propsList),
          environmentDesign: deriveFallbackEnvironmentDesign({
            setting: effSetting,
            mood: pixarMoodRef.current,
            sceneText,
          }),
          customObjects: deriveFallbackCustom3DObjects({
            sceneText,
            setting: effSetting,
            step: 0,
            isJournalist: isJMode,
          }),
          headline: cur.textLayer.enabled ? cur.textLayer.headline : "",
          subtitle: cur.textLayer.enabled ? cur.textLayer.subtitle : "",
          isRtl: isRtlRef.current,
          isSpeaking: playRef.current && cur.actors.some((a) => a.action === "talk"),
          journalistConfig: isJMode
            ? { ...journalistConfigRef.current, enabled: true }
            : undefined,
        });
        return;
      }

      renderStickmanFrame({
        ctx,
        width: canvas.width,
        height: canvas.height,
        tNorm: tRef.current,
        durationSec: cur.durationSec,
        background: cur.background,
        setting: cur.setting,
        atmosphere: cur.atmosphere,
        props: cur.propsList,
        storyObjects: cur.manualStoryObjects,
        cameraMove: cur.cameraMove,
        fx: cur.fx,
        text: cur.textLayer,
        actors: cur.actors,
        isRtl: isRtlRef.current,
        renderMode: modeRef.current === "pixar" ? "pixar" : renderStyleRef.current,
        pixarMood: pixarMoodRef.current,
        journalistConfig:
          modeRef.current === "journalist"
            ? { ...journalistConfigRef.current, enabled: true }
            : undefined,
      });
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const loadPreset = (id: string) => {
    const p = STICKMAN_PRESETS.find((x) => x.id === id);
    if (!p) return;
    clearProducedVideo();
    setPresetId(p.id);
    setAspect(p.aspect);
    setDurationSec(p.durationSec);
    setBackground(p.background);
    setSetting(p.setting ?? "none");
    setAtmosphere(p.atmosphere ?? "none");
    setPropsList((p.props ?? []).map((item) => ({ ...item })));
    setCameraMove(p.cameraMove);
    setFx({ ...p.fx });
    setTextLayer({ ...p.text });
    setActors(p.actors.map((a) => ({ ...a })));
    setSelectedId(p.actors[0]?.id ?? null);
    tRef.current = 0;
    setTimeNorm(0);
  };

  const loadPixarPreset = (p: PixarDemoPreset) => {
    clearProducedVideo();
    setStory(null);
    storyRef.current = null;
    setActivePixarPresetId(p.id);
    setPixarMood(p.pixarMood);
    pixarMoodRef.current = p.pixarMood;
    setAspect(p.aspect);
    setDurationSec(p.durationSec);
    setBackground(p.background);
    setSetting(p.setting ?? "none");
    setAtmosphere(p.atmosphere ?? "none");
    setPropsList((p.props ?? []).map((item) => ({ ...item })));
    setCameraMove(p.cameraMove);
    setFx({ ...p.fx });
    setTextLayer({ ...p.text });
    setActors(p.actors.map((a) => ({ ...a })));
    setSelectedId(p.actors[0]?.id ?? null);
    tRef.current = 0;
    setTimeNorm(0);
    setIsPlaying(true);
    playRef.current = true;
  };

  const applyJournalistFormatToStage = (
    fmtId: JournalistFormatId,
    cfgOverride?: JournalistOverlayConfig
  ) => {
    const meta = getJournalistFormatMeta(fmtId);
    const prevCfg = cfgOverride ?? journalistConfigRef.current;
    const nextCfg: JournalistOverlayConfig = {
      ...prevCfg,
      enabled: true,
      format: fmtId,
      showLiveBadge: meta.isLiveDefault,
      showTicker: meta.showTickerDefault,
    };
    setJournalistConfig(nextCfg);
    journalistConfigRef.current = nextCfg;
    setSetting(meta.defaultSetting);
    setCameraMove(meta.defaultCamera);
    setBackground("cyber_grid");
    setTextLayer((prev) => ({
      ...prev,
      enabled: true,
      headline: isAr ? meta.ar : meta.en,
      subtitle: isAr ? nextCfg.channelName : nextCfg.channelName,
      accentColor: meta.accentColor,
      position: "top",
    }));
    const anchorActor: StickmanActor = {
      id: "journalist-anchor",
      name: nextCfg.anchorName || (isAr ? "المذيع" : "Anchor"),
      color: "#38bdf8",
      headStyle: "classic",
      outfit: "european",
      archetype: "journalist",
      expression: meta.defaultExpression,
      action: meta.anchorAction,
      startX: meta.hasGuest ? (isAr ? 0.64 : 0.36) : 0.5,
      endX: meta.hasGuest ? (isAr ? 0.64 : 0.36) : 0.5,
      groundY: 0.78,
      scale: 1.08,
      strokeWidth: 7,
      facingRight: meta.hasGuest ? !isAr : true,
      glow: false,
    };
    const nextActors: StickmanActor[] = meta.hasGuest
      ? [
          anchorActor,
          {
            id: "journalist-guest",
            name: nextCfg.guestName || (isAr ? "الضيف" : "Guest"),
            color: "#fbbf24",
            headStyle: "classic",
            outfit: "european",
            archetype: meta.defaultGuestArchetype,
            expression: "curious",
            action: meta.guestAction,
            startX: isAr ? 0.36 : 0.64,
            endX: isAr ? 0.36 : 0.64,
            groundY: 0.78,
            scale: 1.04,
            strokeWidth: 7,
            facingRight: isAr,
            glow: false,
          },
        ]
      : [anchorActor];
    setActors(nextActors);
    setSelectedId(anchorActor.id);
    tRef.current = 0;
    setTimeNorm(0);
    setIsPlaying(true);
    playRef.current = true;
  };

  useEffect(() => {
    if (initialStudioMode === "journalist") {
      applyJournalistFormatToStage("news_desk");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSwitchStudioMode = (nextMode: "single" | "story" | "pixar" | "journalist") => {
    if (nextMode === studioMode) return;
    clearProducedVideo();
    setStudioMode(nextMode);
    modeRef.current = nextMode;
    if (nextMode === "pixar") {
      setVideoStyle("pixar_3d");
      if (!storyRef.current || storyRef.current.videoStyle !== "pixar_3d") {
        const demo = PIXAR_DEMO_PRESETS.find((d) => d.id === activePixarPresetId) ?? PIXAR_DEMO_PRESETS[0];
        if (demo) {
          loadPixarPreset(demo);
        }
      }
    } else if (nextMode === "journalist") {
      if (videoStyle === "pixar_3d") {
        setVideoStyle(getStylizedStudioMeta(renderStyleRef.current).videoStyleId);
      }
      if (!storyRef.current || storyRef.current.scenes.length === 0) {
        applyJournalistFormatToStage(journalistConfigRef.current.format);
      } else {
        setJournalistConfig((prev) => ({ ...prev, enabled: true }));
      }
    } else if (nextMode === "story") {
      if (videoStyle === "pixar_3d") {
        setVideoStyle(getStylizedStudioMeta(renderStyleRef.current).videoStyleId);
      }
    }
  };

  const handleSelectRenderStyle = (nextStyle: StylizedStudioStyle) => {
    clearProducedVideo();
    setRenderStyle(nextStyle);
    renderStyleRef.current = nextStyle;
    const meta = getStylizedStudioMeta(nextStyle);
    if (studioMode === "pixar") {
      setStudioMode("story");
      modeRef.current = "story";
    }
    setVideoStyle(meta.videoStyleId);
    if (storyRef.current) {
      const updatedScenes = storyRef.current.scenes.map((sc) => ({
        ...sc,
        renderMode: nextStyle,
        accentColor: nextStyle === "stickman" ? sc.accentColor : meta.accentHex,
      }));
      const updatedStory: GeneratedStoryScript = {
        ...storyRef.current,
        videoStyle: meta.videoStyleId,
        renderMode: nextStyle,
        scenes: updatedScenes,
      };
      storyRef.current = updatedStory;
      setStory(updatedStory);
    }
  };

  const handleStoryGenerated = (nextStory: GeneratedStoryScript) => {
    clearProducedVideo();
    setStory(nextStory);
    storyRef.current = nextStory;
    syncedClipsRef.current = [];
    syncedScheduleRef.current = [];
    syncedSignatureRef.current = "";
    setSyncedSceneCount(0);
    if (nextStory.outputLang) {
      setOutputLang(nextStory.outputLang);
      outputLangRef.current = nextStory.outputLang;
    }
    if (nextStory.videoStyle) {
      setVideoStyle(nextStory.videoStyle);
      if (
        nextStory.videoStyle === "pixar_2d" ||
        nextStory.videoStyle === "ghibli" ||
        nextStory.videoStyle === "lego" ||
        isExtendedStyle(nextStory.videoStyle)
      ) {
        setRenderStyle(nextStory.videoStyle);
        renderStyleRef.current = nextStory.videoStyle;
      } else if (nextStory.videoStyle !== "pixar_3d") {
        setRenderStyle("stickman");
        renderStyleRef.current = "stickman";
      }
    }
    if (nextStory.pixarMood) {
      setPixarMood(nextStory.pixarMood);
      pixarMoodRef.current = nextStory.pixarMood;
    }
    if (typeof nextStory.styleLocked === "boolean") {
      setStyleLocked(nextStory.styleLocked);
    }
    if (nextStory.voiceId) {
      setVoiceId(nextStory.voiceId);
      voiceIdRef.current = nextStory.voiceId;
    }
    setAspect(nextStory.aspect);
    setActiveSceneIdx(0);
    activeSceneIdxRef.current = 0;
    storyTimeRef.current = 0;
    setStoryTimeSec(0);
    lastSpokenIdxRef.current = -1;
    if (nextStory.scenes[0]) {
      applySceneToInspector(nextStory.scenes[0]);
    }
    const targetMode =
      modeRef.current === "journalist"
        ? "journalist"
        : nextStory.videoStyle === "pixar_3d"
        ? "pixar"
        : "story";
    setStudioMode(targetMode);
    modeRef.current = targetMode;
    if (voiceRef.current) {
      setIsPlaying(false);
      playRef.current = false;
      void syncAllStoryVoices(nextStory, { autoPlay: true, startOffsetSec: 0 });
    } else {
      setIsPlaying(true);
      playRef.current = true;
      if (musicMoodRef.current !== "none") {
        getMixer().startMusic(musicMoodRef.current);
      }
    }
  };

  const handleChangePixarMood = (nextMood: PixarLightingMood) => {
    clearProducedVideo();
    setPixarMood(nextMood);
    pixarMoodRef.current = nextMood;
    if (storyRef.current && storyRef.current.videoStyle === "pixar_3d") {
      const updatedScenes = storyRef.current.scenes.map((sc) => ({
        ...sc,
        renderMode: "pixar" as const,
        pixarMood: nextMood,
      }));
      const updatedStory: GeneratedStoryScript = {
        ...storyRef.current,
        renderMode: "pixar",
        pixarMood: nextMood,
        scenes: updatedScenes,
      };
      storyRef.current = updatedStory;
      setStory(updatedStory);
    }
  };

  const handleChangeVideoStyle = (nextStyle: VideoStyleId) => {
    clearProducedVideo();
    setVideoStyle(nextStyle);
    const nextRenderMode: StylizedRenderMode =
      nextStyle === "pixar_3d"
        ? "pixar"
        : nextStyle === "pixar_2d"
        ? "pixar_2d"
        : nextStyle === "ghibli"
        ? "ghibli"
        : nextStyle === "lego"
        ? "lego"
        : isExtendedStyle(nextStyle)
        ? nextStyle
        : "stickman";
    if (nextRenderMode !== "pixar") {
      setRenderStyle(nextRenderMode);
      renderStyleRef.current = nextRenderMode;
    }
    if (storyRef.current) {
      const restyledScenes = applyStyleAndCastToScenes(
        storyRef.current.scenes,
        nextStyle,
        storyRef.current.characterBible
      );
      const updatedStory: GeneratedStoryScript = {
        ...storyRef.current,
        videoStyle: nextStyle,
        renderMode: nextRenderMode,
        scenes: restyledScenes,
      };
      storyRef.current = updatedStory;
      setStory(updatedStory);
      if (restyledScenes[activeSceneIdxRef.current]) {
        applySceneToInspector(restyledScenes[activeSceneIdxRef.current]);
      }
    }
  };

  const handleUpdateCharacterBible = (nextBible: CharacterBibleEntry[]) => {
    if (!storyRef.current) return;
    const updatedScenes = applyStyleAndCastToScenes(
      storyRef.current.scenes,
      storyRef.current.videoStyle ?? videoStyle,
      nextBible
    );
    const updatedStory: GeneratedStoryScript = {
      ...storyRef.current,
      characterBible: nextBible,
      scenes: updatedScenes,
    };
    storyRef.current = updatedStory;
    setStory(updatedStory);
    if (updatedScenes[activeSceneIdxRef.current]) {
      applySceneToInspector(updatedScenes[activeSceneIdxRef.current]);
    }
  };

  const handleUploadCustomMusic = async (file: File) => {
    try {
      const name = await getMixer().loadCustomMusic(file);
      setCustomMusicName(name);
      setMusicMood("custom");
      musicMoodRef.current = "custom";
      if (playRef.current) {
        getMixer().startMusic("custom");
      }
    } catch {
      // ignore unsupported/corrupt audio files
    }
  };

  const handleSelectStoryScene = (idx: number) => {
    const cur = storyRef.current;
    if (!cur || !cur.scenes[idx]) return;
    let startSec = 0;
    for (let i = 0; i < idx; i++) startSec += Math.max(0.5, cur.scenes[i].durationSec);
    storyTimeRef.current = startSec;
    setStoryTimeSec(startSec);
    setActiveSceneIdx(idx);
    activeSceneIdxRef.current = idx;
    lastSpokenIdxRef.current = -1;
    applySceneToInspector(cur.scenes[idx]);
    if (playRef.current && voiceRef.current && syncedScheduleRef.current.length > 0) {
      getMixer().startSyncedTimeline(syncedScheduleRef.current, startSec);
    }
  };

  const handleAddBlankStoryScene = () => {
    if (!story) return;
    const baseHero = story.scenes[0]?.actors[0] ?? actors[0];
    const newScene: StoryScene = {
      id: `scene-custom-${Date.now()}`,
      sceneNumber: story.scenes.length + 1,
      headline: isAr ? `مشهد ${story.scenes.length + 1}` : `Scene ${story.scenes.length + 1}`,
      narration: isAr ? "أضف نص السرد هنا..." : "Write scene narration here...",
      durationSec: 4.5,
      background,
      setting,
      atmosphere,
      props: [],
      cameraMove: "zoom_in",
      accentColor: "#22d3ee",
      textAnimation: "slide_up",
      textPosition: "top",
      fx: {
        speedLines: false,
        shockwave: false,
        slashArc: false,
        particles: true,
        platforms: false,
        onionSkin: false,
        godRays: false,
        bokeh: false,
        energyAura: false,
        lensFlare: false,
        vignette: false,
        cinematicBars: false,
      },
      actors: baseHero ? [{ ...baseHero, id: `story-a-custom-${Date.now()}` }] : [],
    };
    const nextScenes = [...story.scenes, newScene];
    setStory({ ...story, scenes: nextScenes });
    handleSelectStoryScene(nextScenes.length - 1);
  };

  const addPropItem = () => {
    const slotX = [0.16, 0.84, 0.72, 0.28][propsList.length % 4];
    const slotY = [0.72, 0.72, 0.36, 0.38][propsList.length % 4];
    setPropsList((prev) => [
      ...prev,
      {
        id: `prop-${Date.now()}-${prev.length}`,
        kind: selectedPropKind,
        x: slotX,
        y: slotY,
        scale: 0.95,
      },
    ]);
  };

  const updatePropItem = (id: string, patch: Partial<StoryPropItem>) => {
    setPropsList((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const removePropItem = (id: string) => {
    setPropsList((prev) => prev.filter((p) => p.id !== id));
  };

  const addActor = () => {
    const id = `stick-${Date.now()}`;
    const color = ACTOR_COLORS[actors.length % ACTOR_COLORS.length];
    const next: StickmanActor = {
      id,
      name: `Actor ${actors.length + 1}`,
      color,
      strokeWidth: 9,
      scale: 1,
      startX: Math.min(0.82, 0.28 + actors.length * 0.14),
      endX: Math.min(0.82, 0.45 + actors.length * 0.1),
      groundY: 0.78,
      facingRight: actors.length % 2 === 0,
      action: "walk",
      headStyle: "classic",
      outfit: "none",
      expression: "happy",
      glow: true,
    };
    setActors((prev) => [...prev, next]);
    setSelectedId(id);
  };

  const updateSelected = (patch: Partial<StickmanActor>) => {
    if (!selectedId) return;
    setActors((prev) => prev.map((a) => (a.id === selectedId ? { ...a, ...patch } : a)));
  };

  const duplicateSelected = () => {
    if (!selectedActor) return;
    const id = `stick-${Date.now()}`;
    const clone: StickmanActor = {
      ...selectedActor,
      id,
      name: `${selectedActor.name} Copy`,
      startX: Math.min(0.9, selectedActor.startX + 0.12),
      endX: Math.min(0.9, selectedActor.endX + 0.12),
    };
    setActors((prev) => [...prev, clone]);
    setSelectedId(id);
  };

  const renderCurrentToCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    if (
      (studioMode === "story" || studioMode === "pixar" || studioMode === "journalist") &&
      story &&
      story.scenes.length > 0
    ) {
      const resolved = resolveStoryFrame(storyTimeRef.current, story);
      const sceneRenderMode: StylizedRenderMode =
        studioMode === "pixar" ||
        resolved.scene.renderMode === "pixar" ||
        story.videoStyle === "pixar_3d"
          ? "pixar"
          : renderStyle !== "stickman"
          ? renderStyle
          : resolved.scene.renderMode ?? "stickman";
      if (
        smartThreeJsEnabled ||
        (sceneRenderMode === "pixar" && pixarEngineMode === "threejs")
      ) {
        const isJMode = studioMode === "journalist";
        const effSetting =
          !resolved.scene.setting || resolved.scene.setting === "none"
            ? isJMode
              ? "stage"
              : "village"
            : resolved.scene.setting;
        const effMood = resolved.scene.pixarMood ?? story.pixarMood ?? pixarMood;
        const sceneText = `${story.storyTitle || ""} ${resolved.scene.headline} ${resolved.scene.narration}`;
        getPixar3DEngine().renderFrame({
          displayCanvas: canvas,
          width: canvas.width,
          height: canvas.height,
          tNorm: resolved.localNorm,
          elapsedSec: performance.now() / 1000,
          lightingMood: effMood,
          setting: effSetting,
          atmosphere: resolved.scene.atmosphere ?? "none",
          cameraMove: mapCameraToPixar3D(resolved.scene.cameraMove),
          physics: pixarPhysicsConfig,
          sceneKey: `sm-story-${resolved.scene.id}`,
          orbitOffset: orbitOffsetRef.current,
          actors: mapStickmanActorsToPixar3D(resolved.scene.actors, { isJournalist: isJMode }),
          props: mapStickmanPropsToPixar3D(resolved.scene.props ?? []),
          environmentDesign:
            resolved.scene.environmentDesign ??
            deriveFallbackEnvironmentDesign({ setting: effSetting, mood: effMood, sceneText }),
          customObjects:
            resolved.scene.custom3DObjects ??
            deriveFallbackCustom3DObjects({
              sceneText,
              setting: effSetting,
              step: resolved.idx,
              isJournalist: isJMode,
            }),
          headline: resolved.scene.headline,
          captionText: resolved.scene.narration,
          sceneBadge: `${resolved.idx + 1} / ${story.scenes.length}`,
          isRtl,
          journalistConfig: isJMode ? { ...journalistConfig, enabled: true } : undefined,
        });
        return canvas;
      }
      renderStickmanFrame({
        ctx,
        width: canvas.width,
        height: canvas.height,
        tNorm: resolved.localNorm,
        durationSec: resolved.scene.durationSec,
        background: resolved.scene.background,
        setting: resolved.scene.setting,
        atmosphere: resolved.scene.atmosphere,
        props: resolved.scene.props,
        storyObjects: resolved.scene.storyObjects,
        cameraMove: resolved.scene.cameraMove,
        fx: resolved.scene.fx,
        text: {
          enabled: true,
          headline: resolved.scene.headline,
          subtitle: "",
          position: resolved.scene.textPosition,
          accentColor: resolved.scene.accentColor,
          animation: resolved.scene.textAnimation,
        },
        actors: resolved.scene.actors,
        captionText: resolved.scene.narration,
        sceneBadge: `${resolved.idx + 1} / ${story.scenes.length}`,
        isRtl,
        renderMode: sceneRenderMode,
        pixarMood: resolved.scene.pixarMood ?? story.pixarMood ?? pixarMood,
        journalistConfig:
          studioMode === "journalist" ? { ...journalistConfig, enabled: true } : undefined,
      });
      return canvas;
    }
    if (
      smartThreeJsEnabled ||
      (studioMode === "pixar" && pixarEngineMode === "threejs")
    ) {
      const isJMode = studioMode === "journalist";
      const effSetting = setting === "none" ? (isJMode ? "stage" : "mosque") : setting;
      const sceneText = `${textLayer.headline} ${textLayer.subtitle}`;
      getPixar3DEngine().renderFrame({
        displayCanvas: canvas,
        width: canvas.width,
        height: canvas.height,
        tNorm: tRef.current,
        elapsedSec: performance.now() / 1000,
        lightingMood: pixarMood,
        setting: effSetting,
        atmosphere,
        cameraMove: mapCameraToPixar3D(cameraMove),
        physics: pixarPhysicsConfig,
        sceneKey: `sm-single-${effSetting}-${pixarMood}`,
        orbitOffset: orbitOffsetRef.current,
        actors: mapStickmanActorsToPixar3D(actors, { isJournalist: isJMode }),
        props: mapStickmanPropsToPixar3D(propsList),
        environmentDesign: deriveFallbackEnvironmentDesign({
          setting: effSetting,
          mood: pixarMood,
          sceneText,
        }),
        customObjects: deriveFallbackCustom3DObjects({
          sceneText,
          setting: effSetting,
          step: 0,
          isJournalist: isJMode,
        }),
        headline: textLayer.enabled ? textLayer.headline : "",
        subtitle: textLayer.enabled ? textLayer.subtitle : "",
        isRtl,
        journalistConfig: isJMode ? { ...journalistConfig, enabled: true } : undefined,
      });
      return canvas;
    }
    renderStickmanFrame({
      ctx,
      width: canvas.width,
      height: canvas.height,
      tNorm: tRef.current,
      durationSec,
      background,
      setting,
      atmosphere,
      props: propsList,
      storyObjects: manualStoryObjects,
      cameraMove,
      fx,
      text: textLayer,
      actors,
      isRtl,
      renderMode: studioMode === "pixar" ? "pixar" : renderStyle,
      pixarMood,
      journalistConfig:
        studioMode === "journalist" ? { ...journalistConfig, enabled: true } : undefined,
    });
    return canvas;
  };

  const handleCaptureToCanvas = () => {
    const canvas = renderCurrentToCanvas();
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    const snap: CameraSnapshot = {
      position: [0, 1.5, 10],
      target: [0, 1.5, 0],
      fovDeg: 45,
      azimuthDeg: 0,
      elevationDeg: 0,
      lightingPreset: background === "whiteboard" ? "atrium" : "obsidian",
    };
    const label =
      (studioMode === "story" || studioMode === "journalist") && story
        ? `${story.storyTitle} (#${activeSceneIdx + 1})`
        : textLayer.headline || presetId;
    onCaptureFrame(dataUrl, snap, `${isAr ? `لقطة ${renderStyleMeta.ar}` : `${renderStyleMeta.en} Shot`}: ${label}`);
  };

  const handleDownloadPng = () => {
    const canvas = renderCurrentToCanvas();
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(`${renderStyle}_${presetId}_${aspect.replace(":", "x")}.png`, blob);
    }, "image/png");
  };

  const canProduceVideo =
    studioMode !== "story" || Boolean(story && story.scenes.length > 0);

  const handleProduceVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !canProduceVideo || isRecording || isPreparingAudio || isSyncingAudio || isExportingMp4) {
      return;
    }
    if (typeof MediaRecorder === "undefined" || !canvas.captureStream) {
      handleDownloadPng();
      return;
    }

    clearProducedVideo();
    const isStoryRec =
      (studioMode === "story" || studioMode === "pixar" || studioMode === "journalist") &&
      Boolean(story && story.scenes.length > 0);
    const mixer = getMixer();
    mixer.ensureContext();
    mixer.setVolumes(voiceVolume, musicVolume);

    let effectiveTotalSec = isStoryRec ? totalStoryDuration : durationSec;
    const hasVoice = isStoryRec && voiceOverEnabled;
    const hasMusic = musicMood !== "none";
    const includeAudio = hasVoice || hasMusic;
    let activeSchedule: SyncedScheduleEntry[] = [];

    if (isStoryRec && storyRef.current) {
      let curStory = storyRef.current;
      const expectedSig = computeSyncSignature(
        curStory,
        voiceIdRef.current,
        voiceRateRef.current,
        voicePitchRef.current
      );

      if (hasVoice) {
        setIsPreparingAudio(true);
        try {
          if (
            syncedSignatureRef.current !== expectedSig ||
            syncedScheduleRef.current.length !== curStory.scenes.length
          ) {
            const synced = await syncAllStoryVoices(curStory, { autoPlay: false });
            if (synced) {
              curStory = synced.story;
              activeSchedule = synced.schedule;
            }
          } else {
            activeSchedule = rebuildScheduleFromClips(
              curStory.scenes,
              syncedClipsRef.current
            );
            syncedScheduleRef.current = activeSchedule;
          }
        } finally {
          setIsPreparingAudio(false);
        }
      }

      effectiveTotalSec = Math.max(
        0.5,
        curStory.scenes.reduce((sum, s) => sum + Math.max(0.5, s.durationSec), 0)
      );
      storyTimeRef.current = 0;
      setStoryTimeSec(0);
      activeSceneIdxRef.current = 0;
      setActiveSceneIdx(0);
      lastSpokenIdxRef.current = -1;
      suppressSyncRef.current = true;
      applySceneToInspector(curStory.scenes[0]);
    } else {
      tRef.current = 0;
      setTimeNorm(0);
    }

    if (studioMode === "pixar" && pixarEngineMode === "threejs") {
      orbitOffsetRef.current = { yaw: 0, pitch: 0, zoom: 0 };
      pixar3DEngineRef.current?.resetPhysics(pixarPhysicsConfig.preset);
    }

    isRecordingRef.current = true;
    setIsPlaying(true);
    playRef.current = true;
    setIsRecording(true);

    if (hasMusic) {
      mixer.startMusic(musicMood);
    } else {
      mixer.stopMusic();
    }

    const recordMs = isStoryRec
      ? Math.min(240000, Math.round(effectiveTotalSec * 1000) + 220)
      : Math.min(12000, Math.round(durationSec * 1000));

    try {
      const videoStream = canvas.captureStream(30);
      const tracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()];
      const audioTrack = includeAudio ? mixer.getRecordingAudioTrack() : null;
      if (audioTrack) {
        tracks.push(audioTrack);
      }
      const combinedStream = new MediaStream(tracks);

      const candidates = audioTrack
        ? ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]
        : ["video/webm;codecs=vp9", "video/webm"];
      const mime = candidates.find((c) => MediaRecorder.isTypeSupported(c)) ?? "video/webm";

      const rec = new MediaRecorder(combinedStream, { mimeType: mime });
      const chunks: BlobPart[] = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      rec.onstop = () => {
        const prefix =
          studioMode === "pixar"
            ? isStoryRec
              ? "pixar_3d_story"
              : `pixar_3d_${activePixarPresetId ?? "scene"}`
            : studioMode === "journalist"
            ? `journalist_${journalistConfigRef.current.format}`
            : isStoryRec
            ? includeAudio
              ? `${renderStyle}_story_synced_audio`
              : `${renderStyle}_story_video`
            : `${renderStyle}_video_${presetId}`;
        const producedBlob = new Blob(chunks, { type: "video/webm" });
        const producedUrl = URL.createObjectURL(producedBlob);
        producedUrlRef.current = producedUrl;
        setProducedVideo({
          blob: producedBlob,
          url: producedUrl,
          durationSec: effectiveTotalSec,
          sizeBytes: producedBlob.size,
          hasAudio: includeAudio,
          title: `${prefix}_${aspect.replace(":", "x")}`,
        });
        setShowProducedPreview(true);
        mixer.stopAll();
        isRecordingRef.current = false;
        setIsPlaying(false);
        playRef.current = false;
        setIsRecording(false);
      };
      rec.start();

      // Start sample-accurate audio timeline on the hardware AudioContext clock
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

  // Strict Post-Production MP4 Export (only callable AFTER video production has finished)
  const handleExportMp4 = async () => {
    if (
      !producedVideo ||
      isRecording ||
      isPreparingAudio ||
      isSyncingAudio ||
      isExportingMp4
    ) {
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
        let msg = isAr ? "فشل تصدير ملف MP4." : "Failed to export MP4.";
        try {
          const errJson = (await resp.json()) as { error?: string };
          if (errJson.error) msg = errJson.error;
        } catch {
          // ignore non-json error response
        }
        throw new Error(msg);
      }
      const mp4Blob = await resp.blob();
      downloadBlob(`${producedVideo.title}.mp4`, mp4Blob);
    } catch (err) {
      setMp4Error(err instanceof Error ? err.message : String(err));
    } finally {
      setIsExportingMp4(false);
    }
  };

  const handleExportJson = () => {
    const payload =
      (studioMode === "story" || studioMode === "pixar" || studioMode === "journalist") && story
        ? story
        : {
            title: textLayer.headline || presetId,
            renderMode: studioMode === "pixar" ? "pixar" : renderStyle,
            pixarMood: studioMode === "pixar" ? pixarMood : undefined,
            aspect,
            durationSec,
            background,
            setting,
            atmosphere,
            props: propsList,
            cameraMove,
            fx,
            textLayer,
            actors,
          };
    const fileName =
      (studioMode === "story" || studioMode === "pixar" || studioMode === "journalist") && story
        ? `${studioMode}_story_${story.scenes.length}scenes.json`
        : `${studioMode}_project_${presetId}.json`;
    downloadBlob(
      fileName,
      new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-5"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="w-full max-w-[1480px] h-[92vh] bg-[#0D111A] border border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header */}
        <header className="h-14 px-4 border-b border-slate-800 bg-[#111622] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${renderStyleMeta.badgeClass}`}>
              <Film className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-white truncate">
                {studioMode === "pixar"
                  ? isAr
                    ? "استوديو بيكسار 3D داخل ستيك مان (إنتاج وتصدير MP4)"
                    : "Pixar 3D Studio inside Stickman (Produce & Export MP4)"
                  : studioMode === "journalist"
                  ? isAr
                    ? "استوديو الصحفي والإعلام (نشرة • حوار • ميداني • مؤتمر • جمهور • وثائقي)"
                    : "Journalist Broadcast Studio (News • Interview • Field • Press • Audience • Doc)"
                  : isAr
                  ? renderStyleMeta.subtitleAr
                  : renderStyleMeta.subtitleEn}
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                {isAr
                  ? `نفس مميزات ووظائف ستيك مان • ${STYLIZED_STUDIO_LIST.length} ستايل فني جاهز • صوت متزامن وتصدير MP4`
                  : `All Stickman features intact • ${STYLIZED_STUDIO_LIST.length} Art Styles • Synced Voice & MP4`}
              </p>
            </div>
          </div>

          {/* Live Quick Switcher + Full 32-Style Library Button */}
          <div className="hidden xl:flex items-center gap-1 p-1 rounded-lg bg-[#0B0F19] border border-slate-800 shrink-0">
            {CORE_STUDIO_LIST.map((st) => {
              const active = studioMode !== "pixar" && renderStyle === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleSelectRenderStyle(st.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? st.borderClass
                      : "border-transparent text-slate-400 hover:text-white"
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: st.swatch }}
                  />
                  <span>{isAr ? st.ar : st.en}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setShowStylePicker(true)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                studioMode !== "pixar" && isExtendedStyle(renderStyle)
                  ? renderStyleMeta.borderClass
                  : "border-cyan-500/40 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20 hover:text-white"
              }`}
            >
              {isExtendedStyle(renderStyle) && (
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: renderStyleMeta.swatch }}
                />
              )}
              <span>
                {isExtendedStyle(renderStyle)
                  ? `${isAr ? renderStyleMeta.ar : renderStyleMeta.en} ▾`
                  : isAr
                  ? `كل الستايلات (${STYLIZED_STUDIO_LIST.length})`
                  : `All Styles (${STYLIZED_STUDIO_LIST.length})`}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-slate-700 text-slate-200 hover:text-white"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">PNG</span>
            </button>

            {/* Step 1: Produce Video */}
            <button
              type="button"
              onClick={handleProduceVideo}
              disabled={!canProduceVideo || isRecording || isPreparingAudio || isSyncingAudio || isExportingMp4}
              title={
                !canProduceVideo
                  ? isAr
                    ? "ولّد القصة أولاً ثم ابدأ الإنتاج"
                    : "Generate story scenes first before producing"
                  : isAr
                  ? "إنتاج وتصيير الفيديو النهائي مع الصوت والمؤثرات"
                  : "Produce final rendered video with synced audio"
              }
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors disabled:opacity-45 ${
                isRecording
                  ? "bg-red-600 border-red-400 text-white animate-pulse"
                  : isPreparingAudio || isSyncingAudio
                  ? "bg-amber-600/30 border-amber-400/60 text-amber-100"
                  : producedVideo
                  ? "bg-slate-800 border-slate-600 text-slate-200 hover:bg-slate-700"
                  : "bg-amber-500/20 border-amber-400/60 text-amber-100 hover:bg-amber-500/30"
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>
                {isPreparingAudio || isSyncingAudio
                  ? isAr
                    ? "جارٍ مزامنة الصوت..."
                    : "Syncing Audio..."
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

            {/* Step 2: Export MP4 (Strictly Locked BEFORE Production, Enabled ONLY AFTER Production) */}
            <button
              type="button"
              onClick={handleExportMp4}
              disabled={
                !producedVideo ||
                isRecording ||
                isPreparingAudio ||
                isSyncingAudio ||
                isExportingMp4
              }
              title={
                !producedVideo
                  ? isAr
                    ? "التصدير إلى MP4 متاح فقط بعد إتمام إنتاج الفيديو"
                    : "MP4 Export unlocks only after video production completes"
                  : isAr
                  ? "تصدير الفيديو المُنتَج بصيغة MP4 عالية الجودة"
                  : "Export produced video as MP4"
              }
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-all ${
                !producedVideo || isRecording || isPreparingAudio || isSyncingAudio
                  ? "bg-slate-900/70 border-slate-800 text-slate-500 cursor-not-allowed"
                  : isExportingMp4
                  ? "bg-cyan-600/35 border-cyan-400 text-cyan-100"
                  : "bg-gradient-to-r from-emerald-500 to-cyan-500 border-emerald-400 text-slate-950 hover:brightness-110 shadow-lg shadow-emerald-500/20"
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
                    ? "جارٍ التصدير MP4..."
                    : "Exporting MP4..."
                  : producedVideo
                  ? isAr
                    ? "2. تصدير MP4 ✓"
                    : "2. Export MP4 ✓"
                  : isAr
                  ? "تصدير MP4 (بعد الإنتاج)"
                  : "Export MP4 (Post-Prod)"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleCaptureToCanvas}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-lime-600 hover:bg-lime-500 text-slate-950 transition-colors"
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
          {/* Left Panel: Style Switcher (compact for small screens) + 3 Studio Modes + Controls */}
          <aside className="w-full lg:w-80 border-b lg:border-b-0 lg:border-e border-slate-800 bg-[#111622] p-3.5 overflow-y-auto space-y-3.5 shrink-0">
            <div className="space-y-1.5 xl:hidden">
              <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-[#0D111A] border border-slate-800">
                {CORE_STUDIO_LIST.map((st) => {
                  const active = studioMode !== "pixar" && renderStyle === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleSelectRenderStyle(st.id)}
                      className={`flex items-center justify-center gap-1 py-1 px-1 rounded text-[9px] font-medium border transition-colors whitespace-nowrap truncate ${
                        active
                          ? st.borderClass
                          : "border-transparent text-slate-400 hover:text-white"
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: st.swatch }}
                      />
                      <span className="truncate">{isAr ? st.ar : st.en}</span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setShowStylePicker(true)}
                className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[10px] font-semibold bg-cyan-500/15 border border-cyan-400/45 text-cyan-100 hover:bg-cyan-500/25 transition-colors"
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: renderStyleMeta.swatch }}
                />
                <span>
                  {isAr
                    ? `تصفح كل الستايلات (${STYLIZED_STUDIO_LIST.length}) — الحالي: ${renderStyleMeta.ar}`
                    : `Browse All ${STYLIZED_STUDIO_LIST.length} Styles — Active: ${renderStyleMeta.en}`}
                </span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#0D111A] border border-slate-800">
              <button
                type="button"
                onClick={() => handleSwitchStudioMode("single")}
                className={`py-1.5 px-1.5 rounded-md text-[10px] font-medium transition-colors truncate ${
                  studioMode === "single"
                    ? "bg-lime-500/20 text-lime-200 border border-lime-400/50"
                    : "text-slate-400 hover:text-white border border-transparent"
                }`}
              >
                {isAr ? "مشهد واحد" : "Single"}
              </button>
              <button
                type="button"
                onClick={() => handleSwitchStudioMode("story")}
                className={`py-1.5 px-1.5 rounded-md text-[10px] font-medium transition-colors flex items-center justify-center gap-1 truncate ${
                  studioMode === "story"
                    ? "bg-amber-500/20 text-amber-200 border border-amber-400/50"
                    : "text-slate-400 hover:text-white border border-transparent"
                }`}
              >
                <Sparkles className="w-3 h-3 shrink-0" />
                <span className="truncate">{isAr ? "قصة ذكية" : "AI Story"}</span>
              </button>
              <button
                type="button"
                onClick={() => handleSwitchStudioMode("pixar")}
                className={`py-1.5 px-1.5 rounded-md text-[10px] font-medium transition-colors flex items-center justify-center gap-1 truncate ${
                  studioMode === "pixar"
                    ? "bg-gradient-to-r from-amber-500/25 to-fuchsia-500/25 text-amber-100 border border-amber-400/60"
                    : "text-slate-400 hover:text-white border border-transparent"
                }`}
              >
                <Wand2 className="w-3 h-3 shrink-0 text-amber-300" />
                <span className="truncate">{isAr ? "بيكسار 3D" : "Pixar 3D"}</span>
              </button>
              <button
                type="button"
                onClick={() => handleSwitchStudioMode("journalist")}
                className={`py-1.5 px-1.5 rounded-md text-[10px] font-semibold transition-colors flex items-center justify-center gap-1 truncate ${
                  studioMode === "journalist"
                    ? "bg-gradient-to-r from-red-500/25 to-amber-500/25 text-red-100 border border-red-400/60"
                    : "text-slate-400 hover:text-white border border-transparent"
                }`}
              >
                <Newspaper className="w-3 h-3 shrink-0 text-red-400" />
                <span className="truncate">{isAr ? "استوديو الصحفي" : "Journalist"}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setShowLibrariesModal(true)}
                className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[10px] font-semibold bg-amber-500/15 border border-amber-400/45 text-amber-100 hover:bg-amber-500/25 transition-colors truncate"
              >
                <BookOpen className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span className="truncate">{isAr ? "المكتبات (2000+)" : "Libraries (2000+)"}</span>
              </button>
              <button
                type="button"
                disabled={isGeneratingSmartIcons}
                onClick={async () => {
                  const activeSc =
                    story && story.scenes[activeSceneIdx] ? story.scenes[activeSceneIdx] : null;
                  const topicQuery = (
                    (activeSc ? `${activeSc.headline} ${activeSc.narration}` : "") ||
                    story?.storyTitle ||
                    textLayer.headline ||
                    ""
                  ).trim();
                  if (!topicQuery) {
                    setShowLibrariesModal(true);
                    return;
                  }
                  setIsGeneratingSmartIcons(true);
                  try {
                    const resp = await fetch("/api/opus/generate-icons", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        lang: isAr ? "ar" : "en",
                        topic: topicQuery.slice(0, 120),
                        concept: activeSc?.headline || textLayer.headline || topicQuery.slice(0, 60),
                        count: 2,
                      }),
                    });
                    const json = resp.ok
                      ? ((await resp.json()) as { icons?: OpusCustomIconSpec[] })
                      : null;
                    const specs =
                      json?.icons && json.icons.length > 0
                        ? json.icons.slice(0, 2)
                        : [composeProceduralOpusIcon(topicQuery.slice(0, 50), isAr, 0)];
                    const newObjs: OpusStoryObject[] = specs.map((spec, idx) => ({
                      id: `smart-icon-${Date.now()}-${idx}`,
                      label: isAr ? spec.nameAr : spec.nameEn,
                      subtitle: spec.concept,
                      icon: "claude_spark",
                      role: idx === 0 ? "focal" : "accent",
                      appearAtNorm: Number(Math.min(0.5, 0.08 + idx * 0.16).toFixed(2)),
                      visualKind: "custom_icon",
                      customIconSpec: spec,
                    }));
                    if (
                      (studioMode === "story" || studioMode === "journalist") &&
                      storyRef.current &&
                      storyRef.current.scenes[activeSceneIdx]
                    ) {
                      clearProducedVideo();
                      const nextScenes = storyRef.current.scenes.map((sc, i) => {
                        if (i !== activeSceneIdx) return sc;
                        const existing = sc.storyObjects ?? [];
                        return { ...sc, storyObjects: [...newObjs, ...existing].slice(0, 4) };
                      });
                      const nextStory = { ...storyRef.current, scenes: nextScenes };
                      storyRef.current = nextStory;
                      setStory(nextStory);
                    } else {
                      setManualStoryObjects((prev) => [...newObjs, ...prev].slice(0, 4));
                    }
                  } catch {
                    const spec = composeProceduralOpusIcon(topicQuery.slice(0, 50), isAr, 0);
                    const obj: OpusStoryObject = {
                      id: `smart-icon-${Date.now()}`,
                      label: isAr ? spec.nameAr : spec.nameEn,
                      subtitle: spec.concept,
                      icon: "claude_spark",
                      role: "focal",
                      appearAtNorm: 0.08,
                      visualKind: "custom_icon",
                      customIconSpec: spec,
                    };
                    if (
                      (studioMode === "story" || studioMode === "journalist") &&
                      storyRef.current &&
                      storyRef.current.scenes[activeSceneIdx]
                    ) {
                      const nextScenes = storyRef.current.scenes.map((sc, i) =>
                        i === activeSceneIdx
                          ? { ...sc, storyObjects: [obj, ...(sc.storyObjects ?? [])].slice(0, 4) }
                          : sc
                      );
                      const nextStory = { ...storyRef.current, scenes: nextScenes };
                      storyRef.current = nextStory;
                      setStory(nextStory);
                    } else {
                      setManualStoryObjects((prev) => [obj, ...prev].slice(0, 4));
                    }
                  } finally {
                    setIsGeneratingSmartIcons(false);
                  }
                }}
                className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[10px] font-semibold bg-fuchsia-500/15 border border-fuchsia-400/45 text-fuchsia-100 hover:bg-fuchsia-500/25 transition-colors disabled:opacity-50 truncate"
              >
                {isGeneratingSmartIcons ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" />
                )}
                <span className="truncate">{isAr ? "توليد أيقونة ذكية" : "Smart Icon"}</span>
              </button>
            </div>

            {(() => {
              const curObjs =
                (studioMode === "story" || studioMode === "journalist") &&
                story &&
                story.scenes[activeSceneIdx]
                  ? story.scenes[activeSceneIdx].storyObjects ?? []
                  : manualStoryObjects;
              if (curObjs.length === 0) return null;
              return (
                <div className="flex flex-wrap gap-1 p-1.5 rounded-lg bg-[#0D111A] border border-slate-800/80">
                  {curObjs.map((o) => (
                    <span
                      key={o.id}
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-[9px] text-slate-200 max-w-full"
                    >
                      <span className="truncate max-w-[110px]">{o.label}</span>
                      <button
                        type="button"
                        onClick={() => {
                          clearProducedVideo();
                          if (
                            (studioMode === "story" || studioMode === "journalist") &&
                            storyRef.current &&
                            storyRef.current.scenes[activeSceneIdx]
                          ) {
                            const nextScenes = storyRef.current.scenes.map((sc, i) =>
                              i === activeSceneIdx
                                ? {
                                    ...sc,
                                    storyObjects: (sc.storyObjects ?? []).filter((it) => it.id !== o.id),
                                  }
                                : sc
                            );
                            const nextStory = { ...storyRef.current, scenes: nextScenes };
                            storyRef.current = nextStory;
                            setStory(nextStory);
                          } else {
                            setManualStoryObjects((prev) => prev.filter((it) => it.id !== o.id));
                          }
                        }}
                        className="text-slate-400 hover:text-rose-300"
                        aria-label="Remove"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </span>
                  ))}
                </div>
              );
            })()}

            {/* Smart Three.js 3D Generator Bar (Works in Any Mode!) */}
            <div className="rounded-lg bg-[#0D111A] border border-cyan-500/35 p-2 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    clearProducedVideo();
                    setSmartThreeJsEnabled((v) => !v);
                  }}
                  className="flex-1 flex items-center justify-between gap-1.5 text-start"
                >
                  <span className="flex items-center gap-1.5 text-[10.5px] font-semibold text-cyan-200">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                    <span>{isAr ? "توليد Three.js 3D الذكي" : "Three.js Smart 3D"}</span>
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                      smartThreeJsEnabled || (studioMode === "pixar" && pixarEngineMode === "threejs")
                        ? "bg-cyan-400 text-slate-950"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {smartThreeJsEnabled || (studioMode === "pixar" && pixarEngineMode === "threejs")
                      ? isAr
                        ? "مفعّل"
                        : "ON"
                      : isAr
                      ? "تشغيل"
                      : "OFF"}
                  </span>
                </button>
              </div>
              {story && story.scenes.length > 0 && (
                <button
                  type="button"
                  disabled={isEnrichingThreeJs}
                  onClick={async () => {
                    if (!storyRef.current) return;
                    clearProducedVideo();
                    setSmartThreeJsEnabled(true);
                    setIsEnrichingThreeJs(true);
                    try {
                      const nextScenes = await enhanceScenesWithThreeJsAI({
                        scenes: storyRef.current.scenes,
                        storyTitle: storyRef.current.storyTitle,
                        outputLang: storyRef.current.outputLang ?? outputLang,
                        lightingMood: pixarMood,
                        isJournalist: studioMode === "journalist",
                        journalistFormat: journalistConfig.format,
                      });
                      const nextStory = { ...storyRef.current, scenes: nextScenes };
                      storyRef.current = nextStory;
                      setStory(nextStory);
                    } finally {
                      setIsEnrichingThreeJs(false);
                    }
                  }}
                  className="w-full flex items-center justify-center gap-1.5 py-1 px-2 rounded bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-[9.5px] font-medium text-cyan-100 disabled:opacity-50"
                >
                  {isEnrichingThreeJs ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Wand2 className="w-3 h-3 text-cyan-300" />
                  )}
                  <span>
                    {isEnrichingThreeJs
                      ? isAr
                        ? "جارٍ توليد مجسمات وبيئة 3D..."
                        : "Generating 3D Objects & World..."
                      : isAr
                      ? "توليد أشياء وشخصيات وبيئة 3D بالذكاء"
                      : "AI Generate 3D Objects & World"}
                  </span>
                </button>
              )}
            </div>

            {onOpenPixarStudio && (
              <button
                type="button"
                onClick={onOpenPixarStudio}
                className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-gradient-to-r from-amber-500/15 to-rose-500/15 border border-amber-400/45 text-amber-100 hover:border-amber-300 text-[11px] font-medium transition-colors"
              >
                <span className="flex items-center gap-1.5">
                  <Wand2 className="w-3.5 h-3.5 text-amber-300" />
                  <span>{isAr ? "فتح استوديو بيكسار 3D المستقل" : "Open Standalone Pixar 3D Studio"}</span>
                </span>
                <span>↗</span>
              </button>
            )}

            {studioMode === "pixar" ? (
              <StickmanPixarPanel
                lang={lang}
                aspect={aspect}
                onChangeAspect={setAspect}
                pixarMood={pixarMood}
                onChangePixarMood={handleChangePixarMood}
                pixarEngineMode={pixarEngineMode}
                onChangePixarEngineMode={(m) => {
                  clearProducedVideo();
                  setPixarEngineMode(m);
                  pixarEngineModeRef.current = m;
                }}
                physicsConfig={pixarPhysicsConfig}
                onChangePhysicsConfig={(cfg) => {
                  clearProducedVideo();
                  setPixarPhysicsConfig(cfg);
                  pixarPhysicsRef.current = cfg;
                }}
                onSpawnPhysicsBurst={(kind: PixarPhysicsBodyKind) => {
                  getPixar3DEngine().spawnPhysicsBurst(kind);
                }}
                onResetPhysics={() => {
                  orbitOffsetRef.current = { yaw: 0, pitch: 0, zoom: 0 };
                  pixar3DEngineRef.current?.resetPhysics(pixarPhysicsRef.current.preset);
                }}
                activePixarPresetId={activePixarPresetId}
                onLoadPixarPreset={loadPixarPreset}
                outputLang={outputLang}
                onChangeOutputLang={(nextLang) => {
                  setOutputLang(nextLang);
                  outputLangRef.current = nextLang;
                  const nextVoice = getDefaultVoiceForLang(nextLang);
                  setVoiceId(nextVoice);
                  voiceIdRef.current = nextVoice;
                }}
                onChangeVideoStyle={handleChangeVideoStyle}
                styleLocked={styleLocked}
                onToggleStyleLocked={() => setStyleLocked((v) => !v)}
                voiceId={voiceId}
                onChangeVoiceId={(v) => {
                  setVoiceId(v);
                  voiceIdRef.current = v;
                }}
                voiceRate={voiceRate}
                onChangeVoiceRate={(r) => {
                  setVoiceRate(r);
                  voiceRateRef.current = r;
                }}
                voicePitchHz={voicePitchHz}
                onChangeVoicePitchHz={(p) => {
                  setVoicePitchHz(p);
                  voicePitchRef.current = p;
                }}
                onTestVoice={handleTestVoice}
                onSyncAllVoices={() => {
                  void syncAllStoryVoices(undefined, { autoPlay: false });
                }}
                isSyncingAudio={isSyncingAudio}
                syncedSceneCount={syncedSceneCount}
                story={story}
                activeSceneIdx={activeSceneIdx}
                voiceOverEnabled={voiceOverEnabled}
                onToggleVoiceOver={() => setVoiceOverEnabled((v) => !v)}
                voiceVolume={voiceVolume}
                onChangeVoiceVolume={setVoiceVolume}
                musicMood={musicMood}
                onChangeMusicMood={(m) => {
                  setMusicMood(m);
                  musicMoodRef.current = m;
                }}
                musicVolume={musicVolume}
                onChangeMusicVolume={setMusicVolume}
                customMusicName={customMusicName}
                onUploadCustomMusic={handleUploadCustomMusic}
                onSelectScene={handleSelectStoryScene}
                onStoryGenerated={handleStoryGenerated}
                onUpdateStoryScenes={(scenes) => {
                  clearProducedVideo();
                  syncedSignatureRef.current = "";
                  setStory((prev) => (prev ? { ...prev, scenes } : prev));
                }}
                onUpdateCharacterBible={(nextBible) => {
                  clearProducedVideo();
                  handleUpdateCharacterBible(nextBible);
                }}
                onAddBlankScene={() => {
                  clearProducedVideo();
                  handleAddBlankStoryScene();
                }}
              />
            ) : studioMode === "story" ? (
              <StickmanStoryPanel
                lang={lang}
                aspect={aspect}
                onChangeAspect={setAspect}
                outputLang={outputLang}
                onChangeOutputLang={(nextLang) => {
                  setOutputLang(nextLang);
                  outputLangRef.current = nextLang;
                  const nextVoice = getDefaultVoiceForLang(nextLang);
                  setVoiceId(nextVoice);
                  voiceIdRef.current = nextVoice;
                }}
                videoStyle={videoStyle}
                onChangeVideoStyle={handleChangeVideoStyle}
                styleLocked={styleLocked}
                onToggleStyleLocked={() => setStyleLocked((v) => !v)}
                voiceId={voiceId}
                onChangeVoiceId={(v) => {
                  setVoiceId(v);
                  voiceIdRef.current = v;
                }}
                voiceRate={voiceRate}
                onChangeVoiceRate={(r) => {
                  setVoiceRate(r);
                  voiceRateRef.current = r;
                }}
                voicePitchHz={voicePitchHz}
                onChangeVoicePitchHz={(p) => {
                  setVoicePitchHz(p);
                  voicePitchRef.current = p;
                }}
                onTestVoice={handleTestVoice}
                onSyncAllVoices={() => {
                  void syncAllStoryVoices(undefined, { autoPlay: false });
                }}
                isSyncingAudio={isSyncingAudio}
                syncedSceneCount={syncedSceneCount}
                story={story}
                activeSceneIdx={activeSceneIdx}
                voiceOverEnabled={voiceOverEnabled}
                onToggleVoiceOver={() => setVoiceOverEnabled((v) => !v)}
                voiceVolume={voiceVolume}
                onChangeVoiceVolume={setVoiceVolume}
                musicMood={musicMood}
                onChangeMusicMood={(m) => {
                  setMusicMood(m);
                  musicMoodRef.current = m;
                }}
                musicVolume={musicVolume}
                onChangeMusicVolume={setMusicVolume}
                customMusicName={customMusicName}
                onUploadCustomMusic={handleUploadCustomMusic}
                onSelectScene={handleSelectStoryScene}
                onStoryGenerated={handleStoryGenerated}
                onUpdateStoryScenes={(scenes) => {
                  clearProducedVideo();
                  syncedSignatureRef.current = "";
                  const enriched = scenes.map((sc) => {
                    const prevSc = story?.scenes.find((x) => x.id === sc.id);
                    const textChanged =
                      prevSc &&
                      (prevSc.headline !== sc.headline || prevSc.narration !== sc.narration);
                    const detected = detectDomainItemsAndPeople(
                      `${sc.headline} ${sc.narration}`,
                      (story?.outputLang ?? outputLang) === "ar",
                      3
                    );
                    let nextObjs = sc.storyObjects ?? [];
                    if (detected.length > 0) {
                      const seen = new Set(nextObjs.map((o) => (o.itemId || o.label).toLowerCase()));
                      const merged = [...nextObjs];
                      for (const d of detected) {
                        const key = (d.itemId || d.label).toLowerCase();
                        if (!seen.has(key)) {
                          seen.add(key);
                          merged.unshift({ ...d, appearAtNorm: 0.08 });
                        }
                      }
                      nextObjs = merged.slice(0, 4);
                    }
                    // When the user edits a scene's script, keep actor motions synchronized to it
                    const nextActors = textChanged
                      ? sc.actors.map((a, aIdx) => ({
                          ...a,
                          action: inferActionFromScript(
                            `${sc.headline} ${sc.narration}`,
                            sc.setting,
                            sc.emotion ?? a.expression,
                            aIdx
                          ),
                        }))
                      : sc.actors;
                    return { ...sc, storyObjects: nextObjs, actors: nextActors };
                  });
                  setStory((prev) => {
                    if (!prev) return prev;
                    const next = { ...prev, scenes: enriched };
                    storyRef.current = next;
                    return next;
                  });
                }}
                onUpdateCharacterBible={(nextBible) => {
                  clearProducedVideo();
                  handleUpdateCharacterBible(nextBible);
                }}
                onAddBlankScene={() => {
                  clearProducedVideo();
                  handleAddBlankStoryScene();
                }}
                threeJsEnabled={smartThreeJsEnabled}
                onToggleThreeJs={() => {
                  clearProducedVideo();
                  setSmartThreeJsEnabled((v) => !v);
                }}
              />
            ) : studioMode === "journalist" ? (
              <div className="space-y-3">
                <JournalistStudioPanel
                  lang={lang}
                  aspect={aspect}
                  outputLang={outputLang}
                  videoStyle={videoStyle}
                  config={journalistConfig}
                  onChangeConfig={(next) => {
                    clearProducedVideo();
                    setJournalistConfig(next);
                    journalistConfigRef.current = next;
                  }}
                  onSelectFormat={(fmtId) => {
                    clearProducedVideo();
                    applyJournalistFormatToStage(fmtId);
                  }}
                  onStoryGenerated={handleStoryGenerated}
                />
                {story && story.scenes.length > 0 && (
                  <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold text-sky-300">
                        {isAr
                          ? `مشاهد البث (${story.scenes.length})`
                          : `Broadcast Scenes (${story.scenes.length})`}
                      </span>
                      <button
                        type="button"
                        onClick={() => void syncAllStoryVoices(undefined, { autoPlay: false })}
                        disabled={isSyncingAudio}
                        className="text-[9.5px] px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 text-sky-200 hover:bg-sky-500/30 disabled:opacity-50"
                      >
                        {isSyncingAudio
                          ? isAr
                            ? "جاري المزامنة..."
                            : "Syncing..."
                          : isAr
                          ? "مزامنة الصوت"
                          : "Sync Voice"}
                      </button>
                    </div>
                    <div className="space-y-1 max-h-40 overflow-y-auto">
                      {story.scenes.map((sc, i) => (
                        <button
                          key={sc.id}
                          type="button"
                          onClick={() => handleSelectStoryScene(i)}
                          className={`w-full text-start px-2 py-1.5 rounded text-[10px] border transition-colors ${
                            i === activeSceneIdx
                              ? "bg-red-500/15 border-red-400/50 text-white"
                              : "bg-[#0D111A] border-slate-800 text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          <div className="font-medium truncate">
                            {i + 1}. {sc.headline}
                          </div>
                          <div className="text-[9px] text-slate-400 truncate mt-0.5">
                            {sc.narration}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
            <div>
              <div className="text-xs font-semibold text-slate-200 mb-2">
                {isAr ? "قوالب المشاهد السريعة" : "Scene Templates"}
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {STICKMAN_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => loadPreset(p.id)}
                    className={`text-start px-2.5 py-2 rounded-lg border transition-colors ${
                      presetId === p.id
                        ? "bg-lime-500/15 border-lime-400/60 text-white"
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
            )}

            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="text-xs font-semibold text-slate-200">
                {isAr ? "الخلفية ونسبة العرض" : "Background & Format"}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {BACKGROUND_THEMES.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBackground(b.id)}
                    className={`flex items-center gap-1.5 px-2 py-1.5 rounded border text-[10px] ${
                      background === b.id
                        ? "bg-lime-500/15 border-lime-400 text-white font-medium"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-sm border border-white/20 shrink-0"
                      style={{ backgroundColor: b.swatch }}
                    />
                    <span className="truncate">{isAr ? b.ar : b.en}</span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-1 pt-1">
                {(["16:9", "9:16", "1:1"] as AspectOption[]).map((a) => (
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
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="text-xs font-semibold text-slate-200">
                {isAr ? "حركة الكاميرا والمدة" : "Camera Move & Length"}
              </div>
              <select
                value={cameraMove}
                onChange={(e) => setCameraMove(e.target.value as CameraMoveKind)}
                className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white"
              >
                {CAMERA_MOVES.map((cm) => (
                  <option key={cm.id} value={cm.id}>
                    {isAr ? cm.ar : cm.en}
                  </option>
                ))}
              </select>
              <div>
                <div className="flex justify-between text-[11px] mb-0.5">
                  <span className="text-slate-300">{isAr ? "مدة المقطع" : "Duration"}</span>
                  <span className="font-mono text-lime-300">{durationSec.toFixed(1)}s</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={10}
                  step={0.5}
                  value={durationSec}
                  onChange={(e) => setDurationSec(parseFloat(e.target.value))}
                  className="w-full accent-lime-500"
                />
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="text-xs font-semibold text-slate-200">
                {isAr ? "بيئة المشهد والطقس" : "Scene Environment & Atmosphere"}
              </div>
              <select
                value={setting}
                onChange={(e) => setSetting(e.target.value as SceneSetting)}
                className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white"
              >
                {SCENE_SETTINGS.map((st) => (
                  <option key={st.id} value={st.id}>
                    {isAr ? st.ar : st.en}
                  </option>
                ))}
              </select>
              <select
                value={atmosphere}
                onChange={(e) => setAtmosphere(e.target.value as AtmosphereKind)}
                className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white"
              >
                {ATMOSPHERE_OPTIONS.map((at) => (
                  <option key={at.id} value={at.id}>
                    {isAr ? at.ar : at.en}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-slate-800">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200 mb-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>{isAr ? "مؤثرات الموشن والإضاءة السينمائية" : "Motion & Cinematic FX"}</span>
              </div>
              {(
                [
                  ["godRays", isAr ? "أشعة ضوء سينمائية (God Rays)" : "God Rays"],
                  ["bokeh", isAr ? "أضواء بوكيه ضبابية" : "Soft Bokeh Lights"],
                  ["energyAura", isAr ? "هالة طاقة حول البطل" : "Hero Energy Aura"],
                  ["lensFlare", isAr ? "وهج عدسة سينمائي" : "Anamorphic Lens Flare"],
                  ["vignette", isAr ? "تظليل حواف درامي (Vignette)" : "Dramatic Vignette"],
                  ["cinematicBars", isAr ? "أشرطة سينما 2.39:1" : "Cinematic Letterbox Bars"],
                  ["speedLines", isAr ? "خطوط السرعة (Speed Lines)" : "Speed Lines"],
                  ["shockwave", isAr ? "موجة الصدمة" : "Shockwave Ring"],
                  ["slashArc", isAr ? "قوس الضربة المتوهج" : "Slash Arc"],
                  ["particles", isAr ? "جزيئات وقصاصات طائرة" : "Floating Particles"],
                  ["platforms", isAr ? "منصات باركور" : "Parkour Platforms"],
                  ["onionSkin", isAr ? "أثر الحركة (Onion Skin)" : "Onion Skin Trails"],
                ] as Array<[keyof MotionFxFlags, string]>
              ).map(([k, label]) => (
                <label key={k} className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(fx[k])}
                    onChange={(e) => setFx((prev) => ({ ...prev, [k]: e.target.checked }))}
                    className="accent-lime-500 rounded"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </aside>

          {/* Center Preview Stage + Post-Production Master Bar + Timeline */}
          <main className="flex-1 min-h-[340px] flex flex-col bg-[#080c15] overflow-hidden">
            <div className="relative flex-1 min-h-0 flex items-center justify-center p-4 overflow-hidden">
              <div className="relative max-w-full max-h-full flex flex-col items-center justify-center gap-1">
                <canvas
                  ref={canvasRef}
                  width={dims.w}
                  height={dims.h}
                  onPointerDown={(e) => {
                    const isThreeJsActive =
                      smartThreeJsEnabled || (studioMode === "pixar" && pixarEngineMode === "threejs");
                    if (!isThreeJsActive) return;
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
                    const isThreeJsActive =
                      smartThreeJsEnabled || (studioMode === "pixar" && pixarEngineMode === "threejs");
                    if (!isThreeJsActive || !dragRef.current.active) return;
                    const dx = e.clientX - dragRef.current.startX;
                    const dy = e.clientY - dragRef.current.startY;
                    if (Math.hypot(dx, dy) > 5) {
                      dragRef.current.moved = true;
                      orbitOffsetRef.current.yaw = Math.max(-1.6, Math.min(1.6, dragRef.current.baseYaw - dx * 0.0055));
                      orbitOffsetRef.current.pitch = Math.max(-0.9, Math.min(1.4, dragRef.current.basePitch + dy * 0.0045));
                    }
                  }}
                  onPointerUp={(e) => {
                    const isThreeJsActive =
                      smartThreeJsEnabled || (studioMode === "pixar" && pixarEngineMode === "threejs");
                    if (!isThreeJsActive) return;
                    const wasClick = dragRef.current.active && !dragRef.current.moved;
                    dragRef.current.active = false;
                    if (wasClick && canvasRef.current && pixar3DEngineRef.current) {
                      const rect = canvasRef.current.getBoundingClientRect();
                      const ndcX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
                      const ndcY = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
                      pixar3DEngineRef.current.pokeAtNdc(ndcX, ndcY);
                    }
                  }}
                  onPointerLeave={() => {
                    dragRef.current.active = false;
                  }}
                  onWheel={(e) => {
                    const isThreeJsActive =
                      smartThreeJsEnabled || (studioMode === "pixar" && pixarEngineMode === "threejs");
                    if (!isThreeJsActive) return;
                    orbitOffsetRef.current.zoom = Math.max(-2.2, Math.min(3.0, orbitOffsetRef.current.zoom + e.deltaY * 0.0025));
                  }}
                  className={`max-w-full max-h-full rounded-lg border border-slate-700/80 shadow-2xl bg-black object-contain ${
                    smartThreeJsEnabled || (studioMode === "pixar" && pixarEngineMode === "threejs")
                      ? "cursor-pointer"
                      : ""
                  } ${producedVideo && showProducedPreview ? "hidden" : ""}`}
                />
                {(smartThreeJsEnabled || (studioMode === "pixar" && pixarEngineMode === "threejs")) &&
                  !(producedVideo && showProducedPreview) && (
                    <div className="text-[10px] text-cyan-300/80">
                      {isAr
                        ? "Three.js 3D الذكي نشط: انقر لركل المجسمات • اسحب لتدوير الكاميرا 3D"
                        : "Smart Three.js 3D Active: Click to poke physics • Drag to orbit camera"}
                    </div>
                  )}
              </div>
              {producedVideo && showProducedPreview && (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2">
                  <video
                    src={producedVideo.url}
                    controls
                    autoPlay
                    className="max-w-full max-h-[calc(100%-36px)] rounded-lg border border-emerald-500/60 shadow-2xl bg-black"
                  />
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="text-emerald-300 font-medium">
                      {isAr
                        ? "معاينة الفيديو بعد الإنتاج — جاهز للتصدير إلى MP4"
                        : "Produced Master Preview — Ready to Export MP4"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowProducedPreview(false)}
                      className="px-2 py-0.5 rounded bg-slate-800 border border-slate-600 text-slate-200 hover:text-white"
                    >
                      {isAr ? "العودة للتحرير" : "Back to Stage"}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Post-Production Master Ready Bar (Shown ONLY AFTER Video Production completes) */}
            {(producedVideo || mp4Error) && (
              <div className="px-4 py-2 border-t border-emerald-500/35 bg-emerald-950/25 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
                {mp4Error ? (
                  <span className="text-red-300 text-[11px]">{mp4Error}</span>
                ) : producedVideo ? (
                  <div className="flex items-center gap-2 text-emerald-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="font-semibold">
                      {isAr ? "تم إنتاج الفيديو بنجاح" : "Video Produced Successfully"}
                    </span>
                    <span className="text-[11px] font-mono text-emerald-300/90">
                      ({producedVideo.durationSec.toFixed(1)}s •{" "}
                      {(producedVideo.sizeBytes / (1024 * 1024)).toFixed(2)} MB)
                    </span>
                  </div>
                ) : null}

                {producedVideo && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowProducedPreview((v) => !v)}
                      className="px-2.5 py-1 rounded border border-slate-600 bg-slate-900 text-slate-200 hover:text-white text-[11px]"
                    >
                      {showProducedPreview
                        ? isAr
                          ? "إخفاء المعاينة"
                          : "Hide Preview"
                        : isAr
                        ? "معاينة الإنتاج"
                        : "Preview Produced"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadBlob(`${producedVideo.title}.webm`, producedVideo.blob)
                      }
                      className="px-2.5 py-1 rounded border border-slate-700 bg-slate-900 text-slate-300 hover:text-white text-[11px]"
                    >
                      WebM
                    </button>
                    <button
                      type="button"
                      onClick={handleExportMp4}
                      disabled={isExportingMp4}
                      className="flex items-center gap-1.5 px-3 py-1 rounded bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-semibold text-[11px] hover:brightness-110 disabled:opacity-60"
                    >
                      {isExportingMp4 ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Download className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isExportingMp4
                          ? isAr
                            ? "جارٍ التحويل إلى MP4..."
                            : "Converting to MP4..."
                          : isAr
                          ? "تصدير إلى MP4"
                          : "Export MP4"}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="h-16 px-4 border-t border-slate-800 bg-[#111622] flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const nextPlay = !isPlaying;
                  setIsPlaying(nextPlay);
                  playRef.current = nextPlay;
                  if (
                    nextPlay &&
                    isStoryTimelineActive &&
                    voiceOverEnabled &&
                    storyRef.current &&
                    syncedScheduleRef.current.length > 0
                  ) {
                    getMixer().startSyncedTimeline(
                      syncedScheduleRef.current,
                      storyTimeRef.current
                    );
                  }
                }}
                className="w-8 h-8 rounded-full bg-lime-500 hover:bg-lime-400 text-slate-950 flex items-center justify-center shrink-0"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  tRef.current = 0;
                  storyTimeRef.current = 0;
                  lastSpokenIdxRef.current = -1;
                  setTimeNorm(0);
                  setStoryTimeSec(0);
                  if (story?.scenes[0]) {
                    setActiveSceneIdx(0);
                    activeSceneIdxRef.current = 0;
                    applySceneToInspector(story.scenes[0]);
                  }
                }}
                className="p-2 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white shrink-0"
              >
                <Square className="w-3 h-3" />
              </button>
              <div className="flex-1 flex flex-col gap-1 min-w-0">
                {isStoryTimelineActive && story ? (
                  <>
                    <div className="flex gap-0.5 h-2 rounded overflow-hidden bg-slate-900">
                      {story.scenes.map((sc, i) => (
                        <button
                          key={sc.id}
                          type="button"
                          onClick={() => handleSelectStoryScene(i)}
                          title={`${i + 1}. ${sc.headline}`}
                          style={{ flexGrow: Math.max(0.5, sc.durationSec) }}
                          className={`h-full transition-colors ${
                            i === activeSceneIdx
                              ? "bg-amber-400"
                              : "bg-slate-700 hover:bg-slate-500"
                          }`}
                        />
                      ))}
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={Math.max(0.5, totalStoryDuration)}
                      step={0.05}
                      value={Math.min(storyTimeSec, totalStoryDuration)}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        storyTimeRef.current = v;
                        setStoryTimeSec(v);
                        const resolved = resolveStoryFrame(v, story);
                        if (resolved.idx !== activeSceneIdxRef.current) {
                          activeSceneIdxRef.current = resolved.idx;
                          setActiveSceneIdx(resolved.idx);
                          applySceneToInspector(resolved.scene);
                        }
                        if (
                          playRef.current &&
                          voiceRef.current &&
                          syncedScheduleRef.current.length > 0
                        ) {
                          getMixer().startSyncedTimeline(syncedScheduleRef.current, v);
                        }
                      }}
                      className="w-full accent-amber-400 h-1.5"
                    />
                  </>
                ) : (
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
                    className="w-full accent-lime-500"
                  />
                )}
              </div>
              <span className="text-[11px] font-mono text-slate-300 shrink-0 w-28 text-end">
                {isStoryTimelineActive && story
                  ? `${storyTimeSec.toFixed(1)}s / ${totalStoryDuration.toFixed(1)}s`
                  : `${(timeNorm * durationSec).toFixed(2)}s / ${durationSec.toFixed(1)}s`}
              </span>
            </div>
          </main>

          {/* Right Panel: Stickman Cast & Kinetic Titles */}
          <aside className="w-full lg:w-80 border-t lg:border-t-0 lg:border-s border-slate-800 bg-[#111622] p-3.5 overflow-y-auto space-y-4 shrink-0">
            {/* Cast Controls */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  <UserPlus className="w-3.5 h-3.5 text-lime-400" />
                  <span>{isAr ? "شخصيات الستيك مان" : "Stickman Cast"}</span>
                </div>
                <button
                  type="button"
                  onClick={addActor}
                  className="flex items-center gap-1 px-2 py-1 rounded text-[10px] bg-lime-500/20 border border-lime-400/50 text-lime-200 hover:bg-lime-500/30"
                >
                  <Plus className="w-3 h-3" />
                  <span>{isAr ? "إضافة" : "Add"}</span>
                </button>
              </div>

              <div className="space-y-1 max-h-28 overflow-y-auto">
                {actors.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setSelectedId(a.id)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded border text-xs ${
                      a.id === selectedId
                        ? "bg-lime-500/15 border-lime-400/60 text-white"
                        : "bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white/25 shrink-0"
                        style={{ backgroundColor: a.color }}
                      />
                      <span className="truncate">{a.name}</span>
                    </span>
                    <span className="text-[9px] font-mono text-slate-400">{a.action}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Actor Inspector */}
            {selectedActor && (
              <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-3 space-y-2.5">
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={selectedActor.name}
                    onChange={(e) => updateSelected({ name: e.target.value })}
                    className="flex-1 bg-[#0D111A] border border-slate-700 rounded px-2 py-1 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={duplicateSelected}
                    className="p-1.5 rounded bg-slate-800 text-slate-300 hover:text-white"
                    title={isAr ? "نسخ" : "Duplicate"}
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActors((prev) => prev.filter((a) => a.id !== selectedActor.id));
                      setSelectedId(null);
                    }}
                    disabled={actors.length <= 1}
                    className="p-1.5 rounded bg-slate-800 text-red-400 hover:text-red-300 disabled:opacity-30"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {ACTOR_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => updateSelected({ color: hex })}
                      className={`w-5 h-5 rounded-full border-2 ${
                        selectedActor.color === hex ? "border-amber-300 scale-110" : "border-slate-600"
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    value={selectedActor.action}
                    onChange={(e) => updateSelected({ action: e.target.value as StickmanAction })}
                    className="bg-[#0D111A] border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
                  >
                    {STICKMAN_ACTIONS.map((ac) => (
                      <option key={ac.id} value={ac.id}>
                        {isAr ? ac.ar : ac.en}
                      </option>
                    ))}
                  </select>
                  <select
                    value={selectedActor.headStyle}
                    onChange={(e) => updateSelected({ headStyle: e.target.value as HeadStyle })}
                    className="bg-[#0D111A] border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
                  >
                    {HEAD_STYLES.map((hs) => (
                      <option key={hs.id} value={hs.id}>
                        {isAr ? hs.ar : hs.en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 mb-0.5">
                    {isAr ? "نوع / مهنة الشخصية" : "Character Archetype"}
                  </label>
                  <select
                    value={selectedActor.archetype ?? "standard"}
                    onChange={(e) =>
                      updateSelected({ archetype: e.target.value as CharacterArchetype })
                    }
                    className="w-full bg-[#0D111A] border border-slate-700 rounded px-2 py-1 text-[11px] text-cyan-200 mb-1.5"
                  >
                    {STICKMAN_ARCHETYPES.map((arItem) => (
                      <option key={arItem.id} value={arItem.id}>
                        {isAr ? arItem.ar : arItem.en}
                      </option>
                    ))}
                  </select>
                  <label className="block text-[10px] text-slate-400 mb-0.5">
                    {isAr ? "الزي الثقافي للشخصية" : "Cultural Outfit"}
                  </label>
                  <select
                    value={selectedActor.outfit ?? "none"}
                    onChange={(e) => {
                      const nextOutfit = e.target.value as OutfitStyle;
                      updateSelected({
                        outfit: nextOutfit,
                        headStyle:
                          nextOutfit !== "none" &&
                          selectedActor.headStyle !== "crown" &&
                          selectedActor.headStyle !== "visor"
                            ? "classic"
                            : selectedActor.headStyle,
                      });
                    }}
                    className="w-full bg-[#0D111A] border border-slate-700 rounded px-2 py-1 text-[11px] text-amber-200"
                  >
                    {OUTFIT_STYLES.map((os) => (
                      <option key={os.id} value={os.id}>
                        {isAr ? os.ar : os.en}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  <select
                    value={selectedActor.expression}
                    onChange={(e) => updateSelected({ expression: e.target.value as ExpressionStyle })}
                    className="bg-[#0D111A] border border-slate-700 rounded px-2 py-1 text-white"
                  >
                    {EXPRESSION_STYLES.map((ex) => (
                      <option key={ex.id} value={ex.id}>
                        {isAr ? ex.ar : ex.en}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => updateSelected({ facingRight: !selectedActor.facingRight })}
                    className="py-1 rounded bg-[#0D111A] border border-slate-700 text-cyan-300 hover:border-cyan-400"
                  >
                    {selectedActor.facingRight
                      ? isAr
                        ? "يتجه يميناً →"
                        : "Facing Right →"
                      : isAr
                      ? "← يتجه يساراً"
                      : "← Facing Left"}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <label className="space-y-0.5">
                    <span className="text-slate-400">{isAr ? "بداية X" : "Start X"}</span>
                    <input
                      type="range"
                      min={0.08}
                      max={0.92}
                      step={0.02}
                      value={selectedActor.startX}
                      onChange={(e) => updateSelected({ startX: parseFloat(e.target.value) })}
                      className="w-full accent-lime-500"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-slate-400">{isAr ? "نهاية X" : "End X"}</span>
                    <input
                      type="range"
                      min={0.08}
                      max={0.92}
                      step={0.02}
                      value={selectedActor.endX}
                      onChange={(e) => updateSelected({ endX: parseFloat(e.target.value) })}
                      className="w-full accent-cyan-500"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-slate-400">{isAr ? "الحجم" : "Scale"}</span>
                    <input
                      type="range"
                      min={0.6}
                      max={1.5}
                      step={0.05}
                      value={selectedActor.scale}
                      onChange={(e) => updateSelected({ scale: parseFloat(e.target.value) })}
                      className="w-full accent-amber-500"
                    />
                  </label>
                  <label className="flex items-center gap-1.5 text-slate-300 pt-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedActor.glow}
                      onChange={(e) => updateSelected({ glow: e.target.checked })}
                      className="accent-lime-500"
                    />
                    <span>{isAr ? "توهج نيون" : "Neon Glow"}</span>
                  </label>
                </div>
              </div>
            )}

            {/* Scene Objects / Props Editor */}
            <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" />
                  <span>{isAr ? "أوبجكت وعناصر المشهد" : "Scene Props & Objects"}</span>
                </div>
                <span className="text-[10px] font-mono text-fuchsia-300">{propsList.length}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <select
                  value={selectedPropKind}
                  onChange={(e) => setSelectedPropKind(e.target.value as StoryPropKind)}
                  className="flex-1 bg-[#0D111A] border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
                >
                  {PROP_CATALOG.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.emoji} {isAr ? item.ar : item.en}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={addPropItem}
                  className="flex items-center gap-1 px-2 py-1 rounded text-[10px] bg-fuchsia-500/20 border border-fuchsia-400/50 text-fuchsia-200 hover:bg-fuchsia-500/30 shrink-0"
                >
                  <Plus className="w-3 h-3" />
                  <span>{isAr ? "إضافة" : "Add"}</span>
                </button>
              </div>

              {propsList.length > 0 && (
                <div className="space-y-1.5 max-h-40 overflow-y-auto pe-0.5">
                  {propsList.map((prop) => {
                    const meta = PROP_CATALOG.find((c) => c.id === prop.kind);
                    return (
                      <div
                        key={prop.id}
                        className="rounded border border-slate-800 bg-[#0D111A] p-2 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] text-slate-200 truncate">
                            {meta?.emoji ?? "✨"} {isAr ? meta?.ar ?? prop.kind : meta?.en ?? prop.kind}
                          </span>
                          <button
                            type="button"
                            onClick={() => removePropItem(prop.id)}
                            className="p-0.5 text-red-400 hover:text-red-300"
                            aria-label="Remove prop"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5 text-[9px] text-slate-400">
                          <label className="space-y-0.5">
                            <span>X</span>
                            <input
                              type="range"
                              min={0.06}
                              max={0.94}
                              step={0.02}
                              value={prop.x}
                              onChange={(e) =>
                                updatePropItem(prop.id, { x: parseFloat(e.target.value) })
                              }
                              className="w-full accent-fuchsia-500"
                            />
                          </label>
                          <label className="space-y-0.5">
                            <span>Y</span>
                            <input
                              type="range"
                              min={0.18}
                              max={0.86}
                              step={0.02}
                              value={prop.y}
                              onChange={(e) =>
                                updatePropItem(prop.id, { y: parseFloat(e.target.value) })
                              }
                              className="w-full accent-cyan-500"
                            />
                          </label>
                          <label className="space-y-0.5">
                            <span>{isAr ? "حجم" : "Size"}</span>
                            <input
                              type="range"
                              min={0.5}
                              max={1.6}
                              step={0.05}
                              value={prop.scale}
                              onChange={(e) =>
                                updatePropItem(prop.id, { scale: parseFloat(e.target.value) })
                              }
                              className="w-full accent-amber-500"
                            />
                          </label>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Kinetic Motion Graphics Text */}
            <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  <Type className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{isAr ? "عناوين الموشن غرافيك" : "Kinetic Titles"}</span>
                </div>
                <input
                  type="checkbox"
                  checked={textLayer.enabled}
                  onChange={(e) => setTextLayer((t) => ({ ...t, enabled: e.target.checked }))}
                  className="accent-cyan-500"
                />
              </div>

              <input
                type="text"
                value={textLayer.headline}
                onChange={(e) => setTextLayer((t) => ({ ...t, headline: e.target.value }))}
                placeholder={isAr ? "العنوان الرئيسي" : "Headline"}
                className="w-full bg-[#0D111A] border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
              />
              <input
                type="text"
                value={textLayer.subtitle}
                onChange={(e) => setTextLayer((t) => ({ ...t, subtitle: e.target.value }))}
                placeholder={isAr ? "النص الفرعي" : "Subtitle"}
                className="w-full bg-[#0D111A] border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
              />

              {isStoryTimelineActive && story && (
                <div>
                  <label className="block text-[10px] text-amber-300 mb-1">
                    {isAr
                      ? `سرد المشهد #${activeSceneIdx + 1} (الترجمة والتعليق)`
                      : `Scene #${activeSceneIdx + 1} Narration (Captions & VO)`}
                  </label>
                  <textarea
                    rows={3}
                    value={narrationText}
                    onChange={(e) => setNarrationText(e.target.value)}
                    placeholder={
                      isAr
                        ? "اكتب جملة السرد التي ستظهر أسفل الفيديو..."
                        : "Write the narration line shown as bottom captions..."
                    }
                    className="w-full bg-[#0D111A] border border-amber-500/40 rounded px-2.5 py-1.5 text-[11px] text-white resize-none"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                <select
                  value={textLayer.animation}
                  onChange={(e) =>
                    setTextLayer((t) => ({ ...t, animation: e.target.value as TitleAnimStyle }))
                  }
                  className="bg-[#0D111A] border border-slate-700 rounded px-2 py-1 text-white"
                >
                  <option value="slide_up">{isAr ? "انزلاق للأعلى" : "Slide Up"}</option>
                  <option value="pop_bounce">{isAr ? "ارتداد حيوي" : "Pop Bounce"}</option>
                  <option value="typewriter">{isAr ? "آلة كاتبة" : "Typewriter"}</option>
                  <option value="neon_glitch">{isAr ? "توهج وغلتش" : "Neon Glitch"}</option>
                </select>
                <select
                  value={textLayer.position}
                  onChange={(e) =>
                    setTextLayer((t) => ({
                      ...t,
                      position: e.target.value as "top" | "center" | "bottom",
                    }))
                  }
                  className="bg-[#0D111A] border border-slate-700 rounded px-2 py-1 text-white"
                >
                  <option value="top">{isAr ? "أعلى" : "Top"}</option>
                  <option value="center">{isAr ? "منتصف" : "Center"}</option>
                  <option value="bottom">{isAr ? "أسفل" : "Bottom"}</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={handleExportJson}
              className="w-full flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-medium bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-200"
            >
              <FileJson className="w-3.5 h-3.5 text-amber-400" />
              <span>{isAr ? "تصدير مشروع ستيك مان (.JSON)" : "Export Project (.json)"}</span>
            </button>
          </aside>
        </div>
      </div>
      {showStylePicker && (
        <StylizedStylePickerModal
          lang={lang}
          activeStyle={renderStyle}
          onSelect={(st) => handleSelectRenderStyle(st)}
          onClose={() => setShowStylePicker(false)}
        />
      )}
      {showLibrariesModal && (
        <OpusLibrariesModal
          lang={lang}
          initialTab="people"
          onClose={() => setShowLibrariesModal(false)}
          onInsertObject={(obj) => {
            clearProducedVideo();
            if (
              (studioMode === "story" || studioMode === "journalist") &&
              storyRef.current &&
              storyRef.current.scenes[activeSceneIdx]
            ) {
              const nextScenes = storyRef.current.scenes.map((sc, i) => {
                if (i !== activeSceneIdx) return sc;
                const existing = (sc.storyObjects ?? []).filter((it) => it.id !== obj.id);
                return {
                  ...sc,
                  storyObjects: [
                    { ...obj, appearAtNorm: 0.08 },
                    ...existing,
                  ].slice(0, 4),
                };
              });
              const nextStory = { ...storyRef.current, scenes: nextScenes };
              storyRef.current = nextStory;
              setStory(nextStory);
            } else {
              setManualStoryObjects((prev) => [
                { ...obj, appearAtNorm: 0.08 },
                ...prev.filter((it) => it.id !== obj.id),
              ].slice(0, 4));
            }
          }}
        />
      )}
    </div>
  );
}
