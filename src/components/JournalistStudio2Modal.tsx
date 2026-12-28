import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Camera,
  Car,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardPaste,
  Copy,
  Download,
  FileJson,
  FileText,
  Film,
  Globe,
  Layers,
  Link2,
  Loader2,
  Lock,
  MapPin,
  Mic,
  Newspaper,
  Palette,
  Pause,
  Play,
  Plus,
  Radio,
  RotateCcw,
  Shirt,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
  Tv,
  Upload,
  UserPlus,
  Users,
  Video,
  Volume2,
  Wand2,
  X,
  Youtube,
} from "lucide-react";
import { CameraSnapshot, Language } from "../types";
import {
  ATMOSPHERE_OPTIONS,
  AspectOption,
  AtmosphereKind,
  BACKGROUND_THEMES,
  BackgroundTheme,
  CAMERA_MOVES,
  CORE_STUDIO_LIST,
  CameraMoveKind,
  CharacterArchetype,
  EXPRESSION_STYLES,
  ExpressionStyle,
  GeneratedStoryScript,
  HEAD_STYLES,
  HeadStyle,
  MotionFxFlags,
  OUTFIT_STYLES,
  OutfitStyle,
  PIXAR_LIGHTING_MOODS,
  PROP_CATALOG,
  SCENE_SETTINGS,
  SCRIPT_TYPES,
  STICKMAN_ACTIONS,
  STICKMAN_ARCHETYPES,
  STYLIZED_STUDIO_LIST,
  SceneSetting,
  ScriptType,
  StickmanAction,
  StickmanActor,
  StoryLanguage,
  StoryPropItem,
  StoryPropKind,
  StoryScene,
  StorySourceType,
  StoryTone,
  StylizedStudioStyle,
  TitleAnimStyle,
  VIDEO_STYLE_PRESETS,
  VideoStyleId,
  getStylizedStudioMeta,
  inferActionFromScript,
  isExtendedStyle,
  renderStickmanFrame,
} from "../utils/stickmanEngine";
import { Pixar3DRendererEngine } from "../utils/pixar3DEngine";
import { DEFAULT_PIXAR_PHYSICS, type PixarLightingMood } from "../utils/pixar3DTypes";
import {
  deriveFallbackCustom3DObjects,
  deriveFallbackEnvironmentDesign,
  enhanceScenesWithThreeJsAI,
  mapCameraToPixar3D,
  mapStickmanActorsToPixar3D,
  mapStickmanPropsToPixar3D,
} from "../utils/threeJsSmartDirector";
import {
  JOURNALIST_CAM_ANGLES,
  JOURNALIST_DESK_THEMES,
  JOURNALIST_FORMATS,
  JOURNALIST_LOWER_THIRD_STYLES,
  JOURNALIST_PIP_MODES,
  JOURNALIST_V2_TEMPLATES,
  JournalistCamAngle,
  JournalistFormatId,
  JournalistOverlayConfig,
  JournalistV2Template,
  createDefaultJournalistConfig,
  getJournalistFormatMeta,
} from "../utils/journalistStudioTypes";
import {
  MUSIC_MOODS,
  MusicMood,
  STORY_LANGUAGES,
  StoryAudioMixer,
  StoryVoiceClip,
  SyncedScheduleEntry,
  TARGET_DURATION_PRESETS,
  getDefaultVoiceForLang,
  getVoicesForLang,
} from "../utils/storyAudioEngine";
import { StylizedStylePickerModal } from "./StylizedStylePickerModal";
import { OpusLibrariesModal } from "./OpusLibrariesModal";
import { composeProceduralOpusIcon } from "../utils/opusCustomIconGenerator";
import { type OpusCustomIconSpec, type OpusStoryObject } from "../utils/opusExplainerTypes";

interface JournalistStudio2ModalProps {
  lang: Language;
  onClose: () => void;
  onCaptureFrame: (dataUrl: string, camera: CameraSnapshot, title: string) => void;
}

const ACTOR_COLORS = [
  "#38bdf8",
  "#fbbf24",
  "#fb7185",
  "#a3e635",
  "#c084fc",
  "#f97316",
  "#ffffff",
  "#22d3ee",
];

const VEHICLE_PROP_IDS = new Set([
  "car",
  "sports_car",
  "suv",
  "bus",
  "train",
  "airplane",
  "bicycle",
  "truck",
  "boat",
]);

const FORMAT_ICONS: Record<JournalistFormatId, typeof Tv> = {
  news_desk: Tv,
  interview: Mic,
  field_report: Radio,
  press_conference: Camera,
  live_audience: Users,
  documentary: Video,
};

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

function buildActorsForFormat(
  fmtId: JournalistFormatId,
  anchorName: string,
  guestName: string,
  isAr: boolean
): StickmanActor[] {
  const meta = getJournalistFormatMeta(fmtId);
  const anchor: StickmanActor = {
    id: "j2-anchor",
    name: anchorName || (isAr ? "المذيع" : "Anchor"),
    color: "#38bdf8",
    headStyle: "classic",
    outfit: "european",
    archetype: "journalist",
    expression: meta.defaultExpression,
    action: meta.anchorAction,
    startX: meta.hasGuest ? (isAr ? 0.65 : 0.35) : 0.5,
    endX: meta.hasGuest ? (isAr ? 0.65 : 0.35) : 0.5,
    groundY: 0.78,
    scale: 1.1,
    strokeWidth: 7,
    facingRight: meta.hasGuest ? !isAr : true,
    faceCamera: true,
    glow: false,
  };
  if (!meta.hasGuest) return [anchor];
  return [
    anchor,
    {
      id: "j2-guest",
      name: guestName || (isAr ? "الضيف" : "Guest"),
      color: "#fbbf24",
      headStyle: "classic",
      outfit: "european",
      archetype: meta.defaultGuestArchetype,
      expression: "curious",
      action: meta.guestAction,
      startX: isAr ? 0.35 : 0.65,
      endX: isAr ? 0.35 : 0.65,
      groundY: 0.78,
      scale: 1.05,
      strokeWidth: 7,
      facingRight: isAr,
      faceCamera: false,
      glow: false,
    },
  ];
}

function createInitialSceneFromTemplate(
  tpl: JournalistV2Template,
  isAr: boolean,
  renderStyle: StylizedStudioStyle
): StoryScene {
  const meta = getJournalistFormatMeta(tpl.format);
  const theme =
    JOURNALIST_DESK_THEMES.find((d) => d.id === tpl.deskTheme) ?? JOURNALIST_DESK_THEMES[0];
  return {
    id: `j2-sc-${Date.now()}-${Math.floor(Math.random() * 999)}`,
    sceneNumber: 1,
    headline: isAr ? tpl.headlineAr : tpl.headlineEn,
    narration: isAr ? tpl.narrationAr : tpl.narrationEn,
    durationSec: 7,
    background: tpl.format === "documentary" ? "sunset" : "cyber_grid",
    setting: meta.defaultSetting,
    atmosphere:
      tpl.format === "documentary"
        ? "dust"
        : tpl.format === "live_audience"
        ? "sparks"
        : "none",
    props: [],
    cameraMove: meta.defaultCamera,
    accentColor: theme.accent,
    textAnimation: "slide_up",
    textPosition: "top",
    fx: {
      speedLines: false,
      shockwave: false,
      slashArc: false,
      particles: true,
      platforms: false,
      onionSkin: false,
      godRays: true,
      bokeh: tpl.format === "live_audience" || tpl.format === "interview",
      vignette: true,
      cinematicBars: tpl.format === "documentary",
    },
    actors: buildActorsForFormat(
      tpl.format,
      isAr ? tpl.anchorAr : tpl.anchorEn,
      isAr ? tpl.guestAr : tpl.guestEn,
      isAr
    ),
    storyObjects: [],
    renderMode: renderStyle,
  };
}

export function JournalistStudio2Modal({
  lang,
  onClose,
  onCaptureFrame,
}: JournalistStudio2ModalProps) {
  const isAr = lang === "ar";
  const initialTpl = JOURNALIST_V2_TEMPLATES[0];

  // Visual Style (ALL 32 Video Studio styles!)
  const [renderStyle, setRenderStyle] = useState<StylizedStudioStyle>("stickman");
  const renderStyleMeta = useMemo(() => getStylizedStudioMeta(renderStyle), [renderStyle]);
  const [videoStyle, setVideoStyle] = useState<VideoStyleId>("cinematic_neon");
  const [showStylePicker, setShowStylePicker] = useState(false);
  const [showLibrariesModal, setShowLibrariesModal] = useState(false);
  const [isGeneratingSmartIcons, setIsGeneratingSmartIcons] = useState(false);
  const [threeJsEnabled, setThreeJsEnabled] = useState(false);
  const [threeJsMood, setThreeJsMood] = useState<PixarLightingMood>("golden_toybox");
  const [isEnrichingThreeJs, setIsEnrichingThreeJs] = useState(false);

  // Left panel tabs
  const [leftTab, setLeftTab] = useState<"broadcast" | "graphics" | "audio">("broadcast");
  const [aspect, setAspect] = useState<AspectOption>("16:9");

  // Broadcast On-Air Config (V2 enhanced)
  const [config, setConfig] = useState<JournalistOverlayConfig>(() => ({
    ...createDefaultJournalistConfig(isAr, initialTpl.format),
    channelName: isAr ? initialTpl.channelAr : initialTpl.channelEn,
    locationLabel: isAr ? initialTpl.locationAr : initialTpl.locationEn,
    anchorName: isAr ? initialTpl.anchorAr : initialTpl.anchorEn,
    guestName: isAr ? initialTpl.guestAr : initialTpl.guestEn,
    tickerText: isAr ? initialTpl.tickerAr : initialTpl.tickerEn,
    pipMode: initialTpl.pipMode,
    pipTitle: isAr ? initialTpl.pipTitleAr : initialTpl.pipTitleEn,
    pipValue: isAr ? initialTpl.pipValueAr : initialTpl.pipValueEn,
    deskTheme: initialTpl.deskTheme,
    lowerThirdStyle: initialTpl.lowerThirdStyle,
    camAngle: initialTpl.camAngle,
    showTimecode: true,
    showSafeFrame: false,
  }));

  // Multi-Scene Timeline State
  const [scenes, setScenes] = useState<StoryScene[]>(() => {
    const sc = createInitialSceneFromTemplate(initialTpl, isAr, "stickman");
    // Normalize valid atmosphere
    return [{ ...sc, atmosphere: "none" }];
  });
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [selectedActorId, setSelectedActorId] = useState<string>("j2-anchor");
  const [selectedPropKind, setSelectedPropKind] = useState<StoryPropKind>("solar_lamp");

  // AI Broadcast Generator State (Topic + External Sources: YouTube, File URL, File Upload, Paste)
  const [sourceType, setSourceType] = useState<StorySourceType>("topic");
  const [topic, setTopic] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [pastedText, setPastedText] = useState("");
  const [pdfName, setPdfName] = useState("");
  const [pdfBase64, setPdfBase64] = useState("");
  const [pdfSizeLabel, setPdfSizeLabel] = useState("");
  const [sourceSummaryBadge, setSourceSummaryBadge] = useState("");
  const docInputRef = useRef<HTMLInputElement | null>(null);
  const [scriptType, setScriptType] = useState<ScriptType>("news_article");
  const [tone, setTone] = useState<StoryTone>("cinematic");
  const [outputLang, setOutputLang] = useState<StoryLanguage>(isAr ? "ar" : "en");
  const [sceneCount, setSceneCount] = useState(4);
  const [autoSceneCount, setAutoSceneCount] = useState(false);
  const [targetDurationSec, setTargetDurationSec] = useState(30);
  const [outfitPreference, setOutfitPreference] = useState<"auto" | OutfitStyle>("auto");
  const [settingPreference, setSettingPreference] = useState<
    "format" | "auto" | "home_mix" | SceneSetting
  >("format");
  const [vehiclePreference, setVehiclePreference] = useState<string>("auto");
  const [styleLocked, setStyleLocked] = useState(true);
  const [showAdvancedGen, setShowAdvancedGen] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string>("auto");
  const [modelOptions, setModelOptions] = useState<Array<{ id: string; label: string }>>([
    {
      id: "nvidia/nemotron-3.5-super-vl-120b-a12b",
      label: "Nemotron 3.5 Super VL 120B (Recommended Free)",
    },
    {
      id: "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning",
      label: "Nemotron 3 Nano Omni 30B (Fast Free)",
    },
    {
      id: "nvidia/nemotron-3.5-lightning-30b-a3b",
      label: "Nemotron 3.5 Lightning 30B (Free)",
    },
  ]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // Audio & Voiceover Mixer State
  const [voiceId, setVoiceId] = useState<string>(() => getDefaultVoiceForLang(isAr ? "ar" : "en"));
  const [voiceRate, setVoiceRate] = useState(1.0);
  const [voicePitchHz, setVoicePitchHz] = useState(0);
  const [voiceOverEnabled, setVoiceOverEnabled] = useState(true);
  const [voiceVolume, setVoiceVolume] = useState(1.05);
  const [musicMood, setMusicMood] = useState<MusicMood>("none");
  const [musicVolume, setMusicVolume] = useState(0.24);
  const [customMusicName, setCustomMusicName] = useState("");
  const [isSyncingAudio, setIsSyncingAudio] = useState(false);
  const [syncedCount, setSyncedCount] = useState(0);
  const [audioError, setAudioError] = useState<string | null>(null);

  // Playback & Export State
  const [isPlaying, setIsPlaying] = useState(true);
  const [timelineSec, setTimelineSec] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [isExportingMp4, setIsExportingMp4] = useState(false);
  const [mp4Error, setMp4Error] = useState<string | null>(null);
  const [producedVideo, setProducedVideo] = useState<{
    blob: Blob;
    url: string;
    durationSec: number;
    sizeBytes: number;
    hasAudio: boolean;
    title: string;
  } | null>(null);

  // Live refs for 60fps render loop
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mixerRef = useRef<StoryAudioMixer | null>(null);
  const scenesRef = useRef<StoryScene[]>(scenes);
  const configRef = useRef<JournalistOverlayConfig>(config);
  const renderStyleRef = useRef<StylizedStudioStyle>(renderStyle);
  const playRef = useRef(isPlaying);
  const voiceRef = useRef(voiceOverEnabled);
  const isRtlRef = useRef(outputLang === "ar");
  const timelineSecRef = useRef(0);
  const activeIdxRef = useRef(0);
  const syncedClipsRef = useRef<Array<StoryVoiceClip | null>>([]);
  const syncedScheduleRef = useRef<SyncedScheduleEntry[]>([]);
  const syncedSigRef = useRef("");
  const producedUrlRef = useRef<string | null>(null);
  const isRecordingRef = useRef(false);
  const threeJsEngineRef = useRef<Pixar3DRendererEngine | null>(null);
  const threeJsEnabledRef = useRef(threeJsEnabled);
  const threeJsMoodRef = useRef<PixarLightingMood>(threeJsMood);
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
  }>({ active: false, moved: false, startX: 0, startY: 0, baseYaw: 0, basePitch: 0 });

  const getThreeJsEngine = () => {
    if (!threeJsEngineRef.current) {
      threeJsEngineRef.current = new Pixar3DRendererEngine();
    }
    return threeJsEngineRef.current;
  };

  const activeScene = scenes[activeSceneIdx] ?? scenes[0];
  const selectedActor =
    activeScene?.actors.find((a) => a.id === selectedActorId) ?? activeScene?.actors[0] ?? null;

  const totalDurationSec = useMemo(
    () => Math.max(1, scenes.reduce((sum, s) => sum + Math.max(0.5, s.durationSec), 0)),
    [scenes]
  );

  const getMixer = () => {
    if (!mixerRef.current) {
      mixerRef.current = new StoryAudioMixer();
      mixerRef.current.setVolumes(voiceVolume, musicVolume);
    }
    return mixerRef.current;
  };

  useEffect(() => {
    scenesRef.current = scenes;
  }, [scenes]);
  useEffect(() => {
    configRef.current = config;
  }, [config]);
  useEffect(() => {
    renderStyleRef.current = renderStyle;
  }, [renderStyle]);
  useEffect(() => {
    threeJsEnabledRef.current = threeJsEnabled;
  }, [threeJsEnabled]);
  useEffect(() => {
    threeJsMoodRef.current = threeJsMood;
  }, [threeJsMood]);
  useEffect(() => {
    playRef.current = isPlaying;
  }, [isPlaying]);
  useEffect(() => {
    voiceRef.current = voiceOverEnabled;
  }, [voiceOverEnabled]);
  useEffect(() => {
    isRtlRef.current = outputLang === "ar";
  }, [outputLang]);
  useEffect(() => {
    activeIdxRef.current = activeSceneIdx;
  }, [activeSceneIdx]);
  useEffect(() => {
    mixerRef.current?.setVolumes(voiceVolume, musicVolume);
  }, [voiceVolume, musicVolume]);
  useEffect(() => {
    if (isPlaying && musicMood !== "none") {
      getMixer().startMusic(musicMood);
    } else {
      mixerRef.current?.stopMusic();
    }
  }, [isPlaying, musicMood]);
  useEffect(() => {
    return () => {
      if (producedUrlRef.current) URL.revokeObjectURL(producedUrlRef.current);
      threeJsEngineRef.current?.dispose();
      threeJsEngineRef.current = null;
      mixerRef.current?.dispose();
    };
  }, []);
  useEffect(() => {
    let active = true;
    fetch("/api/providers/models")
      .then((r) => r.json())
      .then((d: { verifiedFreeModels?: Array<{ id: string; label: string }> }) => {
        if (active && Array.isArray(d.verifiedFreeModels) && d.verifiedFreeModels.length > 0) {
          setModelOptions(d.verifiedFreeModels);
        }
      })
      .catch(() => {
        // keep default verified free options
      });
    return () => {
      active = false;
    };
  }, []);

  const clearProducedVideo = () => {
    if (producedUrlRef.current) {
      URL.revokeObjectURL(producedUrlRef.current);
      producedUrlRef.current = null;
    }
    setProducedVideo(null);
    setMp4Error(null);
  };

  const updateActiveScene = (patch: Partial<StoryScene>) => {
    clearProducedVideo();
    setScenes((prev) =>
      prev.map((sc, i) => (i === activeSceneIdx ? { ...sc, ...patch } : sc))
    );
  };

  const updateSelectedActor = (patch: Partial<StickmanActor>) => {
    if (!activeScene || !selectedActor) return;
    clearProducedVideo();
    setScenes((prev) =>
      prev.map((sc, i) =>
        i !== activeSceneIdx
          ? sc
          : {
              ...sc,
              actors: sc.actors.map((a) =>
                a.id === selectedActor.id ? { ...a, ...patch } : a
              ),
            }
      )
    );
  };

  const resolveFrame = (tSec: number, list: StoryScene[]) => {
    const safeList = list.length > 0 ? list : scenesRef.current;
    const total = Math.max(0.5, safeList.reduce((s, sc) => s + Math.max(0.5, sc.durationSec), 0));
    const wrapped = ((tSec % total) + total) % total;
    let cursor = 0;
    for (let i = 0; i < safeList.length; i++) {
      const sc = safeList[i];
      const dur = Math.max(0.5, sc.durationSec);
      if (wrapped < cursor + dur || i === safeList.length - 1) {
        const localSec = Math.max(0, Math.min(dur, wrapped - cursor));
        const leadIn = sc.audioLeadInSec ?? 0.25;
        const audioDur = sc.audioDurationSec ?? dur - 0.5;
        const voiceTimeSec = Math.max(0, localSec - leadIn);
        const isSpeaking = localSec >= leadIn && localSec <= leadIn + audioDur;
        const fadeEdge = Math.min(0.28, dur * 0.14);
        const fade =
          safeList.length > 1 && localSec < fadeEdge
            ? 1 - localSec / fadeEdge
            : 0;
        return { idx: i, scene: sc, localNorm: localSec / dur, voiceTimeSec, isSpeaking, fade };
      }
      cursor += dur;
    }
    return {
      idx: 0,
      scene: safeList[0],
      localNorm: 0,
      voiceTimeSec: 0,
      isSpeaking: false,
      fade: 0,
    };
  };

  // Sync canvas dimensions to aspect ratio
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { w, h } = getCanvasDims(aspect);
    canvas.width = w;
    canvas.height = h;
  }, [aspect]);

  // 60fps Live Broadcast Render Loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let uiAccum = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.max(0, Math.min(0.05, (now - lastTs) / 1000));
      lastTs = now;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const list = scenesRef.current;
      if (!list.length) return;
      const total = Math.max(0.5, list.reduce((s, sc) => s + Math.max(0.5, sc.durationSec), 0));

      if (playRef.current) {
        const hw = mixerRef.current?.getTimelineClockSec() ?? null;
        if (hw !== null) {
          if (hw >= total) {
            timelineSecRef.current = 0;
            if (voiceRef.current && syncedScheduleRef.current.length > 0) {
              mixerRef.current?.startSyncedTimeline(syncedScheduleRef.current, 0);
            }
          } else {
            timelineSecRef.current = hw;
          }
        } else {
          timelineSecRef.current = (timelineSecRef.current + dt) % total;
        }
        uiAccum += dt;
        if (uiAccum >= 0.08) {
          uiAccum = 0;
          setTimelineSec(timelineSecRef.current);
        }
      }

      const resolved = resolveFrame(timelineSecRef.current, list);
      if (playRef.current && !isRecordingRef.current && resolved.idx !== activeIdxRef.current) {
        activeIdxRef.current = resolved.idx;
        setActiveSceneIdx(resolved.idx);
      }

      if (threeJsEnabledRef.current) {
        const effSetting =
          !resolved.scene.setting || resolved.scene.setting === "none"
            ? "stage"
            : resolved.scene.setting;
        const effMood = resolved.scene.pixarMood ?? threeJsMoodRef.current;
        const sceneText = `${resolved.scene.headline} ${resolved.scene.narration}`;
        getThreeJsEngine().renderFrame({
          displayCanvas: canvas,
          width: canvas.width,
          height: canvas.height,
          tNorm: resolved.localNorm,
          elapsedSec: now / 1000,
          lightingMood: effMood,
          setting: effSetting,
          atmosphere: resolved.scene.atmosphere ?? "none",
          cameraMove: mapCameraToPixar3D(resolved.scene.cameraMove),
          physics: DEFAULT_PIXAR_PHYSICS,
          sceneKey: `j2-${resolved.scene.id}`,
          orbitOffset: orbitOffsetRef.current,
          actors: mapStickmanActorsToPixar3D(resolved.scene.actors, { isJournalist: true }),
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
              isJournalist: true,
            }),
          headline: resolved.scene.headline,
          captionText: resolved.scene.narration,
          isRtl: isRtlRef.current,
          isSpeaking: playRef.current && resolved.isSpeaking,
          voiceTimeSec: resolved.voiceTimeSec,
          wordTimings: resolved.scene.wordTimings,
          journalistConfig: { ...configRef.current, enabled: true },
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
        isRtl: isRtlRef.current,
        transitionFade: playRef.current ? resolved.fade : 0,
        voiceTimeSec: resolved.voiceTimeSec,
        wordTimings: resolved.scene.wordTimings,
        isSpeaking: playRef.current && resolved.isSpeaking,
        renderMode: renderStyleRef.current,
        journalistConfig: { ...configRef.current, enabled: true },
      });
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleSelectStyle = (nextStyle: StylizedStudioStyle) => {
    clearProducedVideo();
    setRenderStyle(nextStyle);
    renderStyleRef.current = nextStyle;
    const meta = getStylizedStudioMeta(nextStyle);
    setVideoStyle(meta.videoStyleId);
    setScenes((prev) =>
      prev.map((sc) => ({
        ...sc,
        renderMode: nextStyle,
        accentColor: nextStyle === "stickman" ? sc.accentColor : meta.accentHex,
      }))
    );
  };

  const handleSelectFormat = (fmtId: JournalistFormatId) => {
    clearProducedVideo();
    const meta = getJournalistFormatMeta(fmtId);
    const nextCfg: JournalistOverlayConfig = {
      ...configRef.current,
      enabled: true,
      format: fmtId,
      showLiveBadge: meta.isLiveDefault,
      showTicker: meta.showTickerDefault,
    };
    setConfig(nextCfg);
    configRef.current = nextCfg;
    setScriptType(meta.defaultScriptType);
    if (activeScene) {
      updateActiveScene({
        setting: meta.defaultSetting,
        cameraMove: meta.defaultCamera,
        accentColor: meta.accentColor,
        actors: buildActorsForFormat(fmtId, nextCfg.anchorName, nextCfg.guestName, isAr),
      });
      setSelectedActorId("j2-anchor");
    }
  };

  const handleApplyTemplate = (tpl: JournalistV2Template) => {
    clearProducedVideo();
    const nextCfg: JournalistOverlayConfig = {
      ...configRef.current,
      enabled: true,
      format: tpl.format,
      channelName: isAr ? tpl.channelAr : tpl.channelEn,
      locationLabel: isAr ? tpl.locationAr : tpl.locationEn,
      anchorName: isAr ? tpl.anchorAr : tpl.anchorEn,
      guestName: isAr ? tpl.guestAr : tpl.guestEn,
      tickerText: isAr ? tpl.tickerAr : tpl.tickerEn,
      showLiveBadge: getJournalistFormatMeta(tpl.format).isLiveDefault,
      showTicker: Boolean((isAr ? tpl.tickerAr : tpl.tickerEn).trim()),
      showLowerThird: true,
      pipMode: tpl.pipMode,
      pipTitle: isAr ? tpl.pipTitleAr : tpl.pipTitleEn,
      pipValue: isAr ? tpl.pipValueAr : tpl.pipValueEn,
      deskTheme: tpl.deskTheme,
      lowerThirdStyle: tpl.lowerThirdStyle,
      camAngle: tpl.camAngle,
    };
    setConfig(nextCfg);
    configRef.current = nextCfg;
    const sc = {
      ...createInitialSceneFromTemplate(tpl, isAr, renderStyleRef.current),
      atmosphere: (tpl.format === "documentary" ? "dust" : "none") as AtmosphereKind,
    };
    setScenes([sc]);
    setActiveSceneIdx(0);
    activeIdxRef.current = 0;
    setSelectedActorId(sc.actors[0]?.id ?? "j2-anchor");
    timelineSecRef.current = 0;
    setTimelineSec(0);
    setIsPlaying(true);
    playRef.current = true;
    syncedSigRef.current = "";
    syncedScheduleRef.current = [];
    setSyncedCount(0);
  };

  const handleExternalFilePicked = (file: File | undefined) => {
    setGenError(null);
    if (!file) return;
    const ext = file.name.toLowerCase().split(".").pop() || "";
    const allowed = new Set(["pdf", "docx", "txt", "md", "srt", "csv", "json"]);
    if (!allowed.has(ext) && file.type !== "application/pdf") {
      setGenError(
        isAr
          ? "صيغة الملف غير مدعومة. الصيغ المدعومة: PDF, DOCX, TXT, MD, SRT, CSV."
          : "Unsupported file format. Supported: PDF, DOCX, TXT, MD, SRT, CSV."
      );
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setGenError(
        isAr ? "حجم الملف يتجاوز 10 ميجابايت." : "File size exceeds the 10 MB limit."
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const res = typeof reader.result === "string" ? reader.result : "";
      const b64 = res.includes(",") ? res.split(",")[1] : res;
      if (!b64) {
        setGenError(isAr ? "تعذر قراءة الملف." : "Failed to read file.");
        return;
      }
      setPdfName(file.name);
      setPdfBase64(b64);
      setPdfSizeLabel(`${(file.size / 1024).toFixed(0)} KB`);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateBroadcast = async () => {
    const cleanTopic = topic.trim();
    const cleanYt = youtubeUrl.trim();
    const cleanFileUrl = fileUrl.trim();
    const cleanPaste = pastedText.trim();

    if (sourceType === "topic" && !cleanTopic) {
      setGenError(
        isAr
          ? "يرجى إدخال موضوع النشرة أو الخبر أولاً."
          : "Please enter a broadcast topic or headline first."
      );
      return;
    }
    if (sourceType === "youtube" && !cleanYt) {
      setGenError(
        isAr
          ? "يرجى لصق رابط فيديو يوتيوب أولاً."
          : "Please paste a YouTube video link first."
      );
      return;
    }
    if (sourceType === "file_url" && !cleanFileUrl) {
      setGenError(
        isAr
          ? "يرجى إدخال رابط الملف أو المقال الخارجي (PDF / DOCX / مقال ويب) أولاً."
          : "Please enter an external file or article URL first."
      );
      return;
    }
    if (sourceType === "pdf" && !pdfBase64) {
      setGenError(
        isAr
          ? "يرجى رفع ملف (PDF أو DOCX أو TXT) أولاً."
          : "Please upload a file (PDF, DOCX, or TXT) first."
      );
      return;
    }
    if (sourceType === "paste" && !cleanPaste) {
      setGenError(
        isAr
          ? "يرجى لصق النص أو التقرير الإخباري أولاً."
          : "Please paste your source text or article first."
      );
      return;
    }

    setGenError(null);
    setAudioError(null);
    setSourceSummaryBadge("");
    setIsGenerating(true);
    clearProducedVideo();
    // Unlock Web Audio synchronously during user click gesture so autoplay voiceover plays reliably
    getMixer().ensureContext();
    try {
      const meta = getJournalistFormatMeta(config.format);
      const effectiveSceneCount = autoSceneCount
        ? Math.max(3, Math.min(14, Math.round(targetDurationSec / 8.5)))
        : sceneCount;
      const resp = await fetch("/api/stickman/generate-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceType,
          topic: cleanTopic,
          youtubeUrl: cleanYt,
          fileUrl: cleanFileUrl,
          pdfName,
          pdfBase64,
          pastedText: cleanPaste,
          aspect,
          lang: isAr ? "ar" : "en",
          outputLang,
          voiceId,
          scriptType,
          journalistFormat: config.format,
          anchorName: config.anchorName.trim(),
          guestName: meta.hasGuest ? config.guestName.trim() : "",
          videoStyle,
          styleLocked,
          sceneCount: effectiveSceneCount,
          targetDurationSec,
          outfitPreference,
          settingPreference:
            settingPreference === "format" ? meta.defaultSetting : settingPreference,
          vehiclePreference,
          tone,
          enableThreeJs: true,
          ...(selectedModel !== "auto" ? { modelId: selectedModel } : {}),
        }),
      });
      const data = (await resp.json()) as GeneratedStoryScript & {
        sourceSummary?: string;
        error?: string;
      };
      if (!resp.ok || data.error || !Array.isArray(data.scenes) || data.scenes.length === 0) {
        throw new Error(data.error || "Failed to generate broadcast");
      }
      if (data.sourceSummary) {
        setSourceSummaryBadge(data.sourceSummary);
      }
      const anchorStudioActions = new Set<StickmanAction>([
        "present",
        "interview",
        "talk",
        "sit_converse",
        "idle",
        "think",
        "point",
      ]);
      const guestStudioActions = new Set<StickmanAction>([
        "sit_converse",
        "talk",
        "idle",
        "think",
        "point",
        "present",
        "wave",
      ]);
      const fallbackAnchorAction: StickmanAction =
        config.format === "field_report" ? "interview" : "present";
      const fallbackGuestAction: StickmanAction = "sit_converse";
      const nextScenes: StoryScene[] = data.scenes.map((sc) => ({
        ...sc,
        renderMode: renderStyleRef.current,
        actors: sc.actors.map((a, aIdx) =>
          aIdx === 0 || a.archetype === "journalist"
            ? {
                ...a,
                action: anchorStudioActions.has(a.action) ? a.action : fallbackAnchorAction,
                faceCamera: a.faceCamera ?? true,
                endX: a.startX,
              }
            : aIdx === 1 && !guestStudioActions.has(a.action)
            ? { ...a, action: fallbackGuestAction }
            : a
        ),
      }));
      setScenes(nextScenes);
      scenesRef.current = nextScenes;
      setActiveSceneIdx(0);
      activeIdxRef.current = 0;
      setSelectedActorId(nextScenes[0].actors[0]?.id ?? "");
      timelineSecRef.current = 0;
      setTimelineSec(0);
      syncedSigRef.current = "";
      syncedClipsRef.current = [];
      syncedScheduleRef.current = [];
      setSyncedCount(0);
      if (voiceRef.current) {
        await syncAllVoices(nextScenes, true);
      } else {
        setIsPlaying(true);
        playRef.current = true;
      }
    } catch (err) {
      setGenError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEnrichThreeJsBroadcast = async () => {
    if (!scenesRef.current.length || isEnrichingThreeJs) return;
    clearProducedVideo();
    setThreeJsEnabled(true);
    threeJsEnabledRef.current = true;
    setIsEnrichingThreeJs(true);
    try {
      const nextScenes = await enhanceScenesWithThreeJsAI({
        scenes: scenesRef.current,
        storyTitle: configRef.current.channelName,
        outputLang,
        lightingMood: threeJsMood,
        isJournalist: true,
        journalistFormat: configRef.current.format,
      });
      setScenes(nextScenes);
      scenesRef.current = nextScenes;
    } finally {
      setIsEnrichingThreeJs(false);
    }
  };

  const getExpectedAudioSig = (list: StoryScene[]) =>
    `${voiceId}|${voiceRate}|${voicePitchHz}|${outputLang}|${list.map((s) => s.narration).join("||")}`;

  const syncAllVoices = async (overrideScenes?: StoryScene[], autoPlay = false, startAtSec = 0) => {
    const list = overrideScenes ?? scenesRef.current;
    if (!list.length) return null;
    setIsSyncingAudio(true);
    setAudioError(null);
    try {
      const mixer = getMixer();
      const ctx = await mixer.ensureRunning();
      mixer.setVolumes(voiceVolume, musicVolume);
      const clips: Array<StoryVoiceClip | null> = [];
      for (const sc of list) {
        const clip = sc.narration.trim()
          ? await mixer.fetchSyncedClip(
              sc.narration,
              outputLang,
              voiceId,
              voiceRate,
              voicePitchHz,
              sc.emotion
            )
          : null;
        clips.push(clip);
      }
      const okCount = clips.filter(Boolean).length;
      if (okCount === 0 && list.some((s) => s.narration.trim())) {
        setAudioError(
          isAr
            ? "تعذر جلب الصوت حالياً — اضغط «مزامنة الصوت» لإعادة المحاولة."
            : "Could not synthesize audio right now — click Sync Audio to retry."
        );
      }
      let cursor = 0;
      const schedule: SyncedScheduleEntry[] = [];
      const updatedScenes = list.map((sc, idx) => {
        const clip = clips[idx];
        const leadIn = 0.25;
        const tail = 0.45;
        const audioDur = clip ? Math.max(0.8, clip.durationSec) : Math.max(2.5, sc.durationSec - 0.7);
        const dur = clip ? Math.max(2.8, Number((leadIn + audioDur + tail).toFixed(2))) : sc.durationSec;
        schedule.push({ sceneIdx: idx, startSec: cursor, endSec: cursor + dur, leadInSec: leadIn, clip });
        cursor += dur;
        return {
          ...sc,
          durationSec: dur,
          audioDurationSec: clip ? audioDur : sc.audioDurationSec,
          audioLeadInSec: leadIn,
          audioTailSec: tail,
          wordTimings: clip?.wordTimings ?? sc.wordTimings,
        };
      });
      syncedClipsRef.current = clips;
      syncedScheduleRef.current = schedule;
      syncedSigRef.current = getExpectedAudioSig(updatedScenes);
      setSyncedCount(okCount);
      setScenes(updatedScenes);
      scenesRef.current = updatedScenes;
      if (autoPlay && okCount > 0) {
        const clampedOffset = startAtSec >= cursor - 0.15 ? 0 : Math.max(0, startAtSec);
        timelineSecRef.current = clampedOffset;
        setTimelineSec(clampedOffset);
        setIsPlaying(true);
        playRef.current = true;
        if (ctx && ctx.state === "suspended") {
          await ctx.resume().catch(() => undefined);
        }
        mixer.startSyncedTimeline(schedule, clampedOffset);
        if (musicMood !== "none") mixer.startMusic(musicMood);
      }
      return { scenes: updatedScenes, schedule };
    } catch {
      setAudioError(
        isAr
          ? "حدث خطأ أثناء تشغيل الصوت — تأكد من الاتصال وأعد المحاولة."
          : "Audio playback error — please retry."
      );
      return null;
    } finally {
      setIsSyncingAudio(false);
    }
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      playRef.current = false;
      mixerRef.current?.stopTimeline();
      mixerRef.current?.stopMusic();
      return;
    }
    const mixer = getMixer();
    mixer.ensureContext();
    mixer.setVolumes(voiceVolume, musicVolume);
    setAudioError(null);
    const list = scenesRef.current;
    const total = Math.max(1, list.reduce((sum, s) => sum + Math.max(0.5, s.durationSec), 0));
    const offset = timelineSecRef.current >= total - 0.15 ? 0 : Math.max(0, timelineSecRef.current);
    timelineSecRef.current = offset;
    setTimelineSec(offset);
    setIsPlaying(true);
    playRef.current = true;
    if (musicMood !== "none") mixer.startMusic(musicMood);

    if (voiceOverEnabled) {
      const expectedSig = getExpectedAudioSig(list);
      if (syncedSigRef.current === expectedSig && syncedScheduleRef.current.length === list.length) {
        mixer.startSyncedTimeline(syncedScheduleRef.current, offset);
      } else {
        void syncAllVoices(list, true, offset);
      }
    }
  };

  const handlePlayVoiceNow = () => {
    const mixer = getMixer();
    mixer.ensureContext();
    mixer.setVolumes(voiceVolume, musicVolume);
    setVoiceOverEnabled(true);
    voiceRef.current = true;
    setAudioError(null);
    const list = scenesRef.current;
    const expectedSig = getExpectedAudioSig(list);
    if (syncedSigRef.current === expectedSig && syncedScheduleRef.current.length === list.length) {
      setIsPlaying(true);
      playRef.current = true;
      const total = Math.max(1, list.reduce((sum, s) => sum + Math.max(0.5, s.durationSec), 0));
      const offset = timelineSecRef.current >= total - 0.15 ? 0 : Math.max(0, timelineSecRef.current);
      timelineSecRef.current = offset;
      setTimelineSec(offset);
      mixer.startSyncedTimeline(syncedScheduleRef.current, offset);
      if (musicMood !== "none") mixer.startMusic(musicMood);
    } else {
      void syncAllVoices(list, true, 0);
    }
  };

  const handleSelectScene = (idx: number) => {
    setActiveSceneIdx(idx);
    activeIdxRef.current = idx;
    let cursor = 0;
    for (let i = 0; i < idx; i++) {
      cursor += Math.max(0.5, scenes[i]?.durationSec ?? 5);
    }
    const offset = cursor + 0.05;
    timelineSecRef.current = offset;
    setTimelineSec(offset);
    const nextActor = scenes[idx]?.actors[0];
    if (nextActor) setSelectedActorId(nextActor.id);
    if (
      playRef.current &&
      voiceRef.current &&
      syncedScheduleRef.current.length === scenesRef.current.length
    ) {
      getMixer().ensureContext();
      getMixer().startSyncedTimeline(syncedScheduleRef.current, offset);
    }
  };

  const handleAddScene = () => {
    clearProducedVideo();
    const meta = getJournalistFormatMeta(config.format);
    const camCycle: CameraMoveKind[] = ["zoom_in", "pan_lr", "orbit_sway", "dolly_out", "drift_up"];
    const newSc: StoryScene = {
      id: `j2-sc-${Date.now()}`,
      sceneNumber: scenes.length + 1,
      headline: isAr ? `فقرة جديدة ${scenes.length + 1}` : `Segment ${scenes.length + 1}`,
      narration: isAr
        ? "ننتقل الآن إلى تفاصيل المحور التالي ضمن تغطيتنا المباشرة."
        : "Turning now to the next key development in our live broadcast.",
      durationSec: 6,
      background: activeScene?.background ?? "cyber_grid",
      setting: meta.defaultSetting,
      atmosphere: "none",
      props: [],
      cameraMove: camCycle[scenes.length % camCycle.length],
      accentColor: activeScene?.accentColor ?? meta.accentColor,
      textAnimation: "slide_up",
      textPosition: "top",
      fx: { ...(activeScene?.fx ?? { speedLines: false, shockwave: false, slashArc: false, particles: true, platforms: false, onionSkin: false }) },
      actors: buildActorsForFormat(config.format, config.anchorName, config.guestName, isAr),
      storyObjects: [],
      renderMode: renderStyle,
    };
    const next = [...scenes, newSc];
    setScenes(next);
    setActiveSceneIdx(next.length - 1);
    setSelectedActorId(newSc.actors[0]?.id ?? "");
  };

  const handleDuplicateScene = () => {
    if (!activeScene) return;
    clearProducedVideo();
    const copy: StoryScene = {
      ...activeScene,
      id: `j2-sc-${Date.now()}`,
      sceneNumber: scenes.length + 1,
      actors: activeScene.actors.map((a) => ({ ...a })),
      props: (activeScene.props ?? []).map((p) => ({ ...p })),
      storyObjects: (activeScene.storyObjects ?? []).map((o) => ({ ...o })),
    };
    const next = [...scenes];
    next.splice(activeSceneIdx + 1, 0, copy);
    setScenes(next.map((s, i) => ({ ...s, sceneNumber: i + 1 })));
    setActiveSceneIdx(activeSceneIdx + 1);
  };

  const handleMoveScene = (dir: -1 | 1) => {
    const target = activeSceneIdx + dir;
    if (target < 0 || target >= scenes.length) return;
    clearProducedVideo();
    const next = [...scenes];
    [next[activeSceneIdx], next[target]] = [next[target], next[activeSceneIdx]];
    setScenes(next.map((s, i) => ({ ...s, sceneNumber: i + 1 })));
    setActiveSceneIdx(target);
  };

  const handleDeleteScene = () => {
    if (scenes.length <= 1) return;
    clearProducedVideo();
    const next = scenes.filter((_, i) => i !== activeSceneIdx).map((s, i) => ({ ...s, sceneNumber: i + 1 }));
    setScenes(next);
    const nextIdx = Math.max(0, Math.min(activeSceneIdx, next.length - 1));
    setActiveSceneIdx(nextIdx);
  };

  const handleAutoDirect = () => {
    const camCycle: CameraMoveKind[] = ["zoom_in", "orbit_sway", "pan_lr", "dolly_out", "drift_up", "follow"];
    clearProducedVideo();
    setScenes((prev) =>
      prev.map((sc, i) => ({
        ...sc,
        cameraMove: camCycle[i % camCycle.length],
        actors: sc.actors.map((a, aIdx) => ({
          ...a,
          action: inferActionFromScript(
            `${sc.headline} ${sc.narration}`,
            sc.setting,
            sc.emotion,
            aIdx
          ),
        })),
      }))
    );
  };

  const handleGenerateSmartIcon = async () => {
    if (!activeScene) return;
    setIsGeneratingSmartIcons(true);
    try {
      const topicQuery = `${activeScene.headline} ${activeScene.narration}`.trim() || "News broadcast";
      const resp = await fetch("/api/opus/generate-icons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang: isAr ? "ar" : "en",
          topic: topicQuery.slice(0, 120),
          concept: activeScene.headline.slice(0, 60),
          count: 2,
        }),
      });
      const json = resp.ok ? ((await resp.json()) as { icons?: OpusCustomIconSpec[] }) : null;
      const specs =
        json?.icons && json.icons.length > 0
          ? json.icons.slice(0, 2)
          : [composeProceduralOpusIcon(topicQuery.slice(0, 48), isAr, 0)];
      const newObjs: OpusStoryObject[] = specs.map((spec, idx) => ({
        id: `j2-icon-${Date.now()}-${idx}`,
        label: isAr ? spec.nameAr : spec.nameEn,
        subtitle: spec.concept,
        icon: "claude_spark",
        role: idx === 0 ? "focal" : "accent",
        appearAtNorm: Number(Math.min(0.45, 0.08 + idx * 0.16).toFixed(2)),
        visualKind: "custom_icon",
        customIconSpec: spec,
      }));
      updateActiveScene({
        storyObjects: [...newObjs, ...(activeScene.storyObjects ?? [])].slice(0, 4),
      });
    } catch {
      const spec = composeProceduralOpusIcon(activeScene.headline || "Broadcast", isAr, 0);
      const fallbackObj: OpusStoryObject = {
        id: `j2-icon-${Date.now()}`,
        label: isAr ? spec.nameAr : spec.nameEn,
        subtitle: spec.concept,
        icon: "claude_spark",
        role: "focal",
        appearAtNorm: 0.08,
        visualKind: "custom_icon",
        customIconSpec: spec,
      };
      updateActiveScene({
        storyObjects: [fallbackObj, ...(activeScene.storyObjects ?? [])].slice(0, 4),
      });
    } finally {
      setIsGeneratingSmartIcons(false);
    }
  };

  const handleProduceVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isRecording || isSyncingAudio || isExportingMp4) return;
    if (typeof MediaRecorder === "undefined" || !canvas.captureStream) return;
    clearProducedVideo();
    const mixer = getMixer();
    mixer.ensureContext();
    mixer.setVolumes(voiceVolume, musicVolume);
    let activeSchedule = syncedScheduleRef.current;
    if (voiceOverEnabled) {
      const expectedSig = getExpectedAudioSig(scenes);
      if (syncedSigRef.current !== expectedSig || activeSchedule.length !== scenes.length) {
        const res = await syncAllVoices(scenes, false);
        if (res) activeSchedule = res.schedule;
      }
    }
    const total = Math.max(1, scenesRef.current.reduce((s, sc) => s + Math.max(0.5, sc.durationSec), 0));
    isRecordingRef.current = true;
    setIsRecording(true);
    timelineSecRef.current = 0;
    setTimelineSec(0);
    setActiveSceneIdx(0);
    activeIdxRef.current = 0;
    setIsPlaying(true);
    playRef.current = true;
    if (musicMood !== "none") mixer.startMusic(musicMood);
    if (voiceOverEnabled && activeSchedule.length > 0) mixer.startSyncedTimeline(activeSchedule, 0);

    try {
      const stream = canvas.captureStream(30);
      const tracks: MediaStreamTrack[] = [...stream.getVideoTracks()];
      const audioTrack =
        voiceOverEnabled || musicMood !== "none" ? mixer.getRecordingAudioTrack() : null;
      if (audioTrack) tracks.push(audioTrack);
      const mime =
        ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find((c) =>
          MediaRecorder.isTypeSupported(c)
        ) ?? "video/webm";
      const rec = new MediaRecorder(new MediaStream(tracks), { mimeType: mime });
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
          durationSec: total,
          sizeBytes: blob.size,
          hasAudio: Boolean(audioTrack),
          title: `journalist2_${configRef.current.format}_${aspect.replace(":", "x")}`,
        });
        mixer.stopAll();
        isRecordingRef.current = false;
        setIsRecording(false);
        setIsPlaying(false);
        playRef.current = false;
      };
      rec.start();
      window.setTimeout(() => {
        if (rec.state !== "inactive") rec.stop();
      }, Math.min(240000, Math.round(total * 1000) + 250));
    } catch {
      isRecordingRef.current = false;
      setIsRecording(false);
    }
  };

  const handleExportMp4 = async () => {
    if (!producedVideo || isExportingMp4) return;
    setIsExportingMp4(true);
    setMp4Error(null);
    try {
      const resp = await fetch(
        `/api/stickman/export-mp4?filename=${encodeURIComponent(producedVideo.title)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/octet-stream" },
          body: producedVideo.blob,
        }
      );
      if (!resp.ok) throw new Error(`MP4 export failed (${resp.status})`);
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
      position: [0, 1.5, 10],
      target: [0, 1.5, 0],
      fovDeg: 45,
      azimuthDeg: 0,
      elevationDeg: 0,
      lightingPreset: "obsidian",
    };
    onCaptureFrame(
      canvas.toDataURL("image/png"),
      snap,
      `${isAr ? "لقطة استوديو الصحفي 2" : "Journalist 2 Shot"}: ${activeScene?.headline || config.channelName}`
    );
  };

  const handleExportJson = () => {
    downloadBlob(
      `journalist_studio_2_${config.format}.json`,
      new Blob([JSON.stringify({ config, renderStyle, aspect, scenes }, null, 2)], {
        type: "application/json",
      })
    );
  };

  const handleAddActor = () => {
    if (!activeScene) return;
    const id = `j2-actor-${Date.now()}`;
    const newActor: StickmanActor = {
      id,
      name: isAr ? `ضيف ${activeScene.actors.length + 1}` : `Guest ${activeScene.actors.length + 1}`,
      color: ACTOR_COLORS[activeScene.actors.length % ACTOR_COLORS.length],
      headStyle: "classic",
      outfit: "european",
      archetype: "scholar",
      expression: "curious",
      action: "sit_converse",
      startX: 0.25 + (activeScene.actors.length % 3) * 0.24,
      endX: 0.25 + (activeScene.actors.length % 3) * 0.24,
      groundY: 0.78,
      scale: 1.0,
      strokeWidth: 7,
      facingRight: activeScene.actors.length % 2 === 1,
      glow: false,
    };
    updateActiveScene({ actors: [...activeScene.actors, newActor] });
    setSelectedActorId(id);
  };

  const handleAddProp = () => {
    if (!activeScene) return;
    const nextProp: StoryPropItem = {
      id: `j2-prop-${Date.now()}`,
      kind: selectedPropKind,
      x: 0.2 + ((activeScene.props?.length ?? 0) * 0.22) % 0.65,
      y: 0.72,
      scale: 1.0,
    };
    updateActiveScene({ props: [...(activeScene.props ?? []), nextProp] });
  };

  const activeFormatMeta = getJournalistFormatMeta(config.format);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-2 sm:p-4"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="w-full max-w-[1580px] h-[94vh] bg-[#0B0F17] border border-red-500/30 rounded-xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* TOP BROADCAST STUDIO HEADER */}
        <header className="h-14 px-3.5 border-b border-slate-800 bg-gradient-to-r from-[#131826] via-[#1a1320] to-[#111622] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-600 to-amber-500 flex items-center justify-center shrink-0 shadow-lg shadow-red-950/50">
              <Tv className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-white truncate">
                  {isAr ? "استوديو الصحفي 2" : "Journalist Studio 2"}
                </h2>
                <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-red-500/20 border border-red-400/45 text-[9.5px] font-bold text-red-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                  {isAr ? "غرفة الإخراج والبث" : "PRO BROADCAST"}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 truncate">
                {isAr
                  ? `كل مميزات فيديو ستوديو • ${STYLIZED_STUDIO_LIST.length} ستايل فني • كاميرات متعددة • مكتبة 2000+ • MP4`
                  : `Full Video Studio Engine • ${STYLIZED_STUDIO_LIST.length} Art Styles • Multi-Cam • 2000+ Library • MP4`}
              </p>
            </div>
          </div>

          {/* Core 4 Styles + Full 32 Style Picker */}
          <div className="hidden xl:flex items-center gap-1 p-1 rounded-lg bg-[#090D16] border border-slate-800 shrink-0">
            {CORE_STUDIO_LIST.map((st) => {
              const active = renderStyle === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleSelectStyle(st.id)}
                  className={`flex items-center gap-1.5 px-2 py-1 rounded text-[10.5px] font-medium border transition-colors ${
                    active ? st.borderClass : "border-transparent text-slate-400 hover:text-white"
                  }`}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: st.swatch }} />
                  <span>{isAr ? st.ar : st.en}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setShowStylePicker(true)}
              className={`flex items-center gap-1.5 px-2 py-1 rounded text-[10.5px] font-semibold border transition-colors ${
                isExtendedStyle(renderStyle)
                  ? renderStyleMeta.borderClass
                  : "border-cyan-500/40 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20"
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>
                {isExtendedStyle(renderStyle)
                  ? isAr
                    ? renderStyleMeta.ar
                    : renderStyleMeta.en
                  : isAr
                  ? `الستايلات (${STYLIZED_STUDIO_LIST.length})`
                  : `${STYLIZED_STUDIO_LIST.length} Styles`}
              </span>
            </button>
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="hidden md:flex items-center bg-[#090D16] border border-slate-800 rounded-md p-0.5">
              {(["16:9", "9:16", "1:1"] as AspectOption[]).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => {
                    clearProducedVideo();
                    setAspect(a);
                  }}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                    aspect === a ? "bg-red-500/25 text-red-100" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                clearProducedVideo();
                setThreeJsEnabled((v) => !v);
              }}
              className={`hidden sm:flex items-center gap-1 px-2 py-1.5 rounded-md border text-[10.5px] font-semibold transition-colors ${
                threeJsEnabled
                  ? "bg-cyan-500/25 border-cyan-400 text-cyan-100 shadow-sm shadow-cyan-950/40"
                  : "bg-slate-800/80 border-slate-700 text-slate-300 hover:text-white"
              }`}
              title={isAr ? "تفعيل مولد Three.js 3D الذكي" : "Toggle Smart Three.js 3D Engine"}
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
              <span className="hidden lg:inline">
                {isAr ? "Three.js 3D الذكي" : "Three.js 3D"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowLibrariesModal(true)}
              className="hidden sm:flex items-center gap-1 px-2 py-1.5 rounded-md bg-amber-500/15 border border-amber-400/45 text-amber-100 hover:bg-amber-500/25 text-[10.5px] font-semibold"
              title={isAr ? "مكتبة العلماء والمشاهير والأشياء" : "2000+ Portraits & Libraries"}
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden lg:inline">{isAr ? "المكتبات" : "Libraries"}</span>
            </button>
            <button
              type="button"
              disabled={isGeneratingSmartIcons}
              onClick={() => void handleGenerateSmartIcon()}
              className="hidden sm:flex items-center gap-1 px-2 py-1.5 rounded-md bg-fuchsia-500/15 border border-fuchsia-400/45 text-fuchsia-100 hover:bg-fuchsia-500/25 text-[10.5px] font-semibold disabled:opacity-50"
            >
              {isGeneratingSmartIcons ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-fuchsia-300" />
              )}
              <span className="hidden lg:inline">{isAr ? "أيقونة ذكية" : "Smart Icon"}</span>
            </button>
            <button
              type="button"
              onClick={handleCapture}
              className="p-1.5 rounded-md bg-slate-800 border border-slate-700 text-slate-200 hover:text-white"
              title={isAr ? "التقاط لقطة للكانفاس" : "Capture Frame"}
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="hidden md:flex p-1.5 rounded-md bg-slate-800 border border-slate-700 text-slate-200 hover:text-white"
              title="Export JSON"
            >
              <FileJson className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => void handleProduceVideo()}
              disabled={isRecording || isSyncingAudio || isExportingMp4}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 disabled:opacity-50 text-white text-[11px] font-semibold shadow-md"
            >
              {isRecording || isSyncingAudio ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Film className="w-3.5 h-3.5" />
              )}
              <span>
                {isSyncingAudio
                  ? isAr
                    ? "مزامنة..."
                    : "Syncing..."
                  : isRecording
                  ? isAr
                    ? "جاري التسجيل..."
                    : "Recording..."
                  : isAr
                  ? "إنتاج فيديو"
                  : "Produce"}
              </span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* BODY: 3-COLUMN PRO VIDEO STUDIO */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
          {/* LEFT PANEL: BROADCAST / GRAPHICS / AUDIO */}
          <aside className="w-full lg:w-[320px] border-b lg:border-b-0 lg:border-e border-slate-800 bg-[#101520] flex flex-col min-h-0 shrink-0">
            {/* Compact Style Picker button for <xl screens */}
            <div className="xl:hidden p-2 border-b border-slate-800 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowStylePicker(true)}
                className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md bg-cyan-500/15 border border-cyan-400/45 text-[10.5px] font-semibold text-cyan-100"
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: renderStyleMeta.swatch }} />
                {isAr
                  ? `الستايل: ${renderStyleMeta.ar} (${STYLIZED_STUDIO_LIST.length})`
                  : `Style: ${renderStyleMeta.en} (${STYLIZED_STUDIO_LIST.length})`}
              </button>
              <button
                type="button"
                onClick={() => setShowLibrariesModal(true)}
                className="sm:hidden p-1.5 rounded-md bg-amber-500/15 border border-amber-400/45 text-amber-200"
              >
                <BookOpen className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 3 Left Tabs */}
            <div className="grid grid-cols-3 gap-1 p-2 border-b border-slate-800 shrink-0">
              {(
                [
                  { id: "broadcast", ar: "التحرير", en: "Broadcast", icon: Newspaper },
                  { id: "graphics", ar: "الهوية", en: "Graphics", icon: Layers },
                  { id: "audio", ar: "الصوت", en: "Audio", icon: Volume2 },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = leftTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLeftTab(tab.id)}
                    className={`flex items-center justify-center gap-1 py-1.5 rounded-md text-[10.5px] font-semibold border transition-colors ${
                      active
                        ? "bg-red-500/20 border-red-400/50 text-red-100"
                        : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{isAr ? tab.ar : tab.en}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {leftTab === "broadcast" && (
                <>
                  {/* 6 Broadcast Formats */}
                  <div>
                    <div className="text-[10px] font-semibold text-slate-400 mb-1.5">
                      {isAr ? "نمط الاستوديو (6 أوضاع)" : "Broadcast Format (6 Modes)"}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {JOURNALIST_FORMATS.map((fmt) => {
                        const Icon = FORMAT_ICONS[fmt.id];
                        const active = config.format === fmt.id;
                        return (
                          <button
                            key={fmt.id}
                            type="button"
                            onClick={() => handleSelectFormat(fmt.id)}
                            className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-start transition-all ${
                              active
                                ? "bg-slate-800 border-red-400/70 text-white"
                                : "bg-[#0B0F17] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                            }`}
                          >
                            <Icon
                              className="w-3.5 h-3.5 shrink-0"
                              style={{ color: active ? fmt.accentColor : undefined }}
                            />
                            <span className="text-[10px] font-medium truncate">
                              {isAr ? fmt.ar : fmt.en}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quick Broadcast Templates */}
                  <div>
                    <div className="text-[10px] font-semibold text-slate-400 mb-1.5">
                      {isAr ? "قوالب نشرات جاهزة (نقرة واحدة)" : "1-Click Broadcast Templates"}
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {JOURNALIST_V2_TEMPLATES.map((tpl) => (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => handleApplyTemplate(tpl)}
                          className="text-start px-2 py-1.5 rounded-md bg-[#0B0F17] border border-slate-800 hover:border-amber-400/50 text-[9.5px] text-slate-300 hover:text-white truncate transition-colors"
                        >
                          {isAr ? tpl.ar : tpl.en}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Full AI Broadcast Generator with External Sources */}
                  <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5 space-y-2">
                    <div className="text-[10.5px] font-bold text-amber-300 flex items-center justify-between gap-1.5">
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{isAr ? "مولد التغطية والمصادر الخارجية" : "AI Broadcast & External Sources"}</span>
                      </span>
                      <span className="text-[8.5px] text-slate-400 font-normal">
                        {isAr ? "يوتيوب · رابط · ملف · لصق" : "YT · Link · File · Paste"}
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-1">
                      {(
                        [
                          { id: "topic", ar: "موضوع", en: "Topic", icon: Sparkles },
                          { id: "youtube", ar: "يوتيوب", en: "YouTube", icon: Youtube },
                          { id: "file_url", ar: "رابط ملف", en: "Link", icon: Link2 },
                          { id: "pdf", ar: "رفع ملف", en: "File", icon: FileText },
                          { id: "paste", ar: "لصق", en: "Paste", icon: ClipboardPaste },
                        ] as const
                      ).map((src) => {
                        const SIcon = src.icon;
                        const active = sourceType === src.id;
                        return (
                          <button
                            key={src.id}
                            type="button"
                            onClick={() => {
                              setSourceType(src.id);
                              setGenError(null);
                            }}
                            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded text-[9px] font-semibold border transition-colors ${
                              active
                                ? "bg-amber-500/20 border-amber-400/60 text-amber-100"
                                : "bg-[#0B0F17] border-slate-800 text-slate-400 hover:text-slate-200"
                            }`}
                          >
                            <SIcon className="w-3 h-3 shrink-0" />
                            <span className="truncate max-w-full">{isAr ? src.ar : src.en}</span>
                          </button>
                        );
                      })}
                    </div>

                    {sourceType === "topic" && (
                      <textarea
                        rows={3}
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder={
                          isAr
                            ? "اكتب موضوع النشرة أو الحوار أو التقرير الوثائقي..."
                            : "Enter broadcast topic, interview subject, or documentary prompt..."
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded-md px-2.5 py-1.5 text-[11px] text-white placeholder-slate-500 resize-none"
                      />
                    )}

                    {sourceType === "youtube" && (
                      <div className="space-y-1.5">
                        <div className="relative">
                          <input
                            type="url"
                            dir="ltr"
                            value={youtubeUrl}
                            onChange={(e) => setYoutubeUrl(e.target.value)}
                            placeholder="https://www.youtube.com/watch?v=... أو youtu.be/..."
                            className="w-full bg-[#0B0F17] border border-red-500/40 rounded-md px-2.5 py-1.5 text-[11px] text-white placeholder-slate-500"
                          />
                        </div>
                        <input
                          type="text"
                          value={topic}
                          onChange={(e) => setTopic(e.target.value)}
                          placeholder={
                            isAr
                              ? "زاوية التغطية أو ملاحظات إضافية (اختياري)..."
                              : "Broadcast angle / focus notes (optional)..."
                          }
                          className="w-full bg-[#0B0F17] border border-slate-700 rounded-md px-2.5 py-1 text-[10.5px] text-white placeholder-slate-500"
                        />
                        <div className="text-[9px] text-slate-400">
                          {isAr
                            ? "يستخرج عنوان الفيديو ووصفه ونص الترجمة التلقائية لإعداد النشرة."
                            : "Fetches video title, description & captions when available."}
                        </div>
                      </div>
                    )}

                    {sourceType === "file_url" && (
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5">
                          <Globe className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                          <input
                            type="url"
                            dir="ltr"
                            value={fileUrl}
                            onChange={(e) => setFileUrl(e.target.value)}
                            placeholder="https://.../report.pdf | .docx | .txt | Google Docs | Web Article"
                            className="w-full bg-[#0B0F17] border border-cyan-500/40 rounded-md px-2 py-1.5 text-[11px] text-white placeholder-slate-500"
                          />
                        </div>
                        <input
                          type="text"
                          value={topic}
                          onChange={(e) => setTopic(e.target.value)}
                          placeholder={
                            isAr
                              ? "زاوية التركيز الإخبارية في هذا الرابط (اختياري)..."
                              : "Specific editorial focus in this file/article (optional)..."
                          }
                          className="w-full bg-[#0B0F17] border border-slate-700 rounded-md px-2.5 py-1 text-[10.5px] text-white placeholder-slate-500"
                        />
                        <div className="text-[9px] text-slate-400">
                          {isAr
                            ? "يدعم روابط PDF و Word (DOCX) و TXT ومقالات الويب و Google Docs العامة."
                            : "Supports public PDF, DOCX, TXT, web articles & Google Docs links."}
                        </div>
                      </div>
                    )}

                    {sourceType === "pdf" && (
                      <div className="space-y-1.5">
                        <input
                          ref={docInputRef}
                          type="file"
                          accept=".pdf,.docx,.txt,.md,.srt,.csv,.json,application/pdf"
                          onChange={(e) => handleExternalFilePicked(e.target.files?.[0])}
                          className="hidden"
                        />
                        {!pdfBase64 ? (
                          <button
                            type="button"
                            onClick={() => docInputRef.current?.click()}
                            className="w-full flex flex-col items-center justify-center gap-1 py-3 px-2 rounded-md border border-dashed border-amber-400/50 bg-[#0B0F17] hover:bg-slate-800/60 text-slate-300 transition-colors"
                          >
                            <Upload className="w-4 h-4 text-amber-300" />
                            <span className="text-[10.5px] font-medium">
                              {isAr ? "اختر ملف (PDF · DOCX · TXT · SRT)" : "Pick file (PDF · DOCX · TXT · SRT)"}
                            </span>
                            <span className="text-[9px] text-slate-500">
                              {isAr ? "حد أقصى 10 ميجابايت" : "Max 10 MB"}
                            </span>
                          </button>
                        ) : (
                          <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md bg-emerald-950/40 border border-emerald-500/40">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <FileText className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                              <span className="text-[10.5px] text-emerald-100 truncate">{pdfName}</span>
                              <span className="text-[9px] text-emerald-300 shrink-0">{pdfSizeLabel}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setPdfName("");
                                setPdfBase64("");
                                setPdfSizeLabel("");
                              }}
                              className="p-0.5 text-slate-400 hover:text-red-300"
                              title={isAr ? "إزالة الملف" : "Remove file"}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                        <input
                          type="text"
                          value={topic}
                          onChange={(e) => setTopic(e.target.value)}
                          placeholder={
                            isAr
                              ? "ماذا تركز عليه النشرة من هذا الملف؟ (اختياري)"
                              : "What should the broadcast highlight from this file? (optional)"
                          }
                          className="w-full bg-[#0B0F17] border border-slate-700 rounded-md px-2.5 py-1 text-[10.5px] text-white placeholder-slate-500"
                        />
                      </div>
                    )}

                    {sourceType === "paste" && (
                      <div className="space-y-1.5">
                        <textarea
                          rows={5}
                          value={pastedText}
                          onChange={(e) => setPastedText(e.target.value)}
                          placeholder={
                            isAr
                              ? "ألصق هنا المقال الإخباري، التقرير، نص المقابلة أو التفريغ النصي..."
                              : "Paste full article, press release, interview transcript, or report text..."
                          }
                          className="w-full bg-[#0B0F17] border border-amber-500/40 rounded-md px-2.5 py-1.5 text-[11px] text-white placeholder-slate-500 resize-y"
                        />
                        <div className="flex items-center justify-between text-[9px] text-slate-400">
                          <input
                            type="text"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder={isAr ? "عنوان أو زاوية (اختياري)" : "Title / focus (optional)"}
                            className="flex-1 bg-[#0B0F17] border border-slate-800 rounded px-2 py-0.5 text-[10px] text-white placeholder-slate-500 me-2"
                          />
                          <span className="shrink-0">
                            {pastedText.length.toLocaleString()} {isAr ? "حرف" : "chars"}
                          </span>
                        </div>
                      </div>
                    )}

                    {sourceSummaryBadge && (
                      <div className="text-[9.5px] text-emerald-200 bg-emerald-950/40 border border-emerald-500/35 rounded px-2 py-1 truncate">
                        ✓ {sourceSummaryBadge}
                      </div>
                    )}

                    {/* Video Language & Neural Voice */}
                    <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-slate-800/80">
                      <div>
                        <label className="flex items-center gap-1 text-[9px] text-amber-300/90 font-semibold mb-0.5">
                          <Globe className="w-2.5 h-2.5" />
                          <span>{isAr ? "لغة الفيديو" : "Video Language"}</span>
                        </label>
                        <select
                          value={outputLang}
                          onChange={(e) => {
                            const nl = e.target.value as StoryLanguage;
                            clearProducedVideo();
                            setOutputLang(nl);
                            setVoiceId(getDefaultVoiceForLang(nl));
                          }}
                          className="w-full bg-[#0B0F17] border border-amber-500/45 rounded px-1.5 py-1 text-[10px] text-white font-medium"
                        >
                          {STORY_LANGUAGES.map((l) => (
                            <option key={l.id} value={l.id}>
                              {l.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="flex items-center gap-1 text-[9px] text-slate-400 mb-0.5">
                          <Mic className="w-2.5 h-2.5 text-cyan-300" />
                          <span>{isAr ? "صوت المذيع" : "Voice"}</span>
                        </label>
                        <select
                          value={voiceId}
                          onChange={(e) => {
                            clearProducedVideo();
                            setVoiceId(e.target.value);
                          }}
                          className="w-full bg-[#0B0F17] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                        >
                          {getVoicesForLang(outputLang).map((v) => (
                            <option key={v.id} value={v.id}>
                              {isAr ? v.labelAr : v.labelEn}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Aspect Ratio & Video Palette */}
                    <div className="grid grid-cols-2 gap-1.5">
                      <div>
                        <label className="block text-[9px] text-slate-400 mb-0.5">
                          {isAr ? "مقاس الفيديو" : "Aspect Ratio"}
                        </label>
                        <div className="grid grid-cols-3 gap-0.5 bg-[#0B0F17] border border-slate-700 rounded p-0.5">
                          {(["16:9", "9:16", "1:1"] as AspectOption[]).map((a) => (
                            <button
                              key={a}
                              type="button"
                              onClick={() => {
                                clearProducedVideo();
                                setAspect(a);
                              }}
                              className={`py-0.5 rounded text-[9.5px] font-semibold transition-colors ${
                                aspect === a
                                  ? "bg-amber-500/25 text-amber-100 border border-amber-400/50"
                                  : "text-slate-400 hover:text-white border border-transparent"
                              }`}
                            >
                              {a}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="flex items-center gap-1 text-[9px] text-slate-400 mb-0.5">
                          <Palette className="w-2.5 h-2.5 text-cyan-300" />
                          <span>{isAr ? "طابع الألوان" : "Visual Mood"}</span>
                        </label>
                        <select
                          value={videoStyle}
                          onChange={(e) => {
                            clearProducedVideo();
                            setVideoStyle(e.target.value as VideoStyleId);
                          }}
                          className="w-full bg-[#0B0F17] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                        >
                          {VIDEO_STYLE_PRESETS.map((st) => (
                            <option key={st.id} value={st.id}>
                              {isAr ? st.ar : st.en}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      <div>
                        <label className="block text-[9px] text-slate-400 mb-0.5">
                          {isAr ? "نوع السيناريو" : "Script Type"}
                        </label>
                        <select
                          value={scriptType}
                          onChange={(e) => setScriptType(e.target.value as ScriptType)}
                          className="w-full bg-[#0B0F17] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                        >
                          {SCRIPT_TYPES.map((st) => (
                            <option key={st.id} value={st.id}>
                              {isAr ? st.ar : st.en}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[9px] text-slate-400 mb-0.5">
                          {isAr ? "النبرة" : "Tone"}
                        </label>
                        <select
                          value={tone}
                          onChange={(e) => setTone(e.target.value as StoryTone)}
                          className="w-full bg-[#0B0F17] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                        >
                          <option value="cinematic">{isAr ? "سينمائي إخباري" : "Cinematic"}</option>
                          <option value="educational">{isAr ? "تثقيفي موضوعي" : "Educational"}</option>
                          <option value="dramatic">{isAr ? "درامي عاجل" : "Dramatic"}</option>
                          <option value="comedy">{isAr ? "خفيف وساخر" : "Light / Satire"}</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <div>
                        <label className="flex items-center justify-between text-[9px] text-slate-400 mb-0.5">
                          <span>{isAr ? "عدد الفقرات" : "Scenes"}</span>
                          <label className="flex items-center gap-0.5 text-[8.5px] text-cyan-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={autoSceneCount}
                              onChange={(e) => setAutoSceneCount(e.target.checked)}
                              className="accent-cyan-400 w-2.5 h-2.5"
                            />
                            <span>{isAr ? "تلقائي" : "Auto"}</span>
                          </label>
                        </label>
                        <select
                          value={
                            autoSceneCount
                              ? Math.max(3, Math.min(14, Math.round(targetDurationSec / 8.5)))
                              : sceneCount
                          }
                          disabled={autoSceneCount}
                          onChange={(e) => setSceneCount(Number(e.target.value))}
                          className="w-full bg-[#0B0F17] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white disabled:opacity-60"
                        >
                          {[3, 4, 5, 6, 7, 8, 9, 10, 12, 14].map((n) => (
                            <option key={n} value={n}>
                              {n} {isAr ? "مشاهد" : "scenes"}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[9px] text-slate-400 mb-0.5">
                          {isAr ? "المدة المستهدفة" : "Duration"}
                        </label>
                        <select
                          value={targetDurationSec}
                          onChange={(e) => setTargetDurationSec(Number(e.target.value))}
                          className="w-full bg-[#0B0F17] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                        >
                          {TARGET_DURATION_PRESETS.map((p) => (
                            <option key={p.sec} value={p.sec}>
                              {isAr ? p.ar : p.en}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Collapsible Advanced Generation Properties */}
                    <div className="rounded-md border border-slate-800 bg-[#0B0F17]/70 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setShowAdvancedGen((v) => !v)}
                        className="w-full flex items-center justify-between px-2 py-1.5 text-[9.5px] font-semibold text-slate-300 hover:text-white hover:bg-slate-800/40 transition-colors"
                      >
                        <span className="flex items-center gap-1">
                          <SlidersHorizontal className="w-3 h-3 text-amber-300" />
                          <span>
                            {isAr ? "خصائص توليد متقدمة" : "Advanced Generation Options"}
                          </span>
                        </span>
                        {showAdvancedGen ? (
                          <ChevronUp className="w-3 h-3 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-3 h-3 text-slate-400" />
                        )}
                      </button>

                      {showAdvancedGen && (
                        <div className="p-2 pt-1.5 space-y-2 border-t border-slate-800/80">
                          <div>
                            <label className="flex items-center gap-1 text-[9px] text-slate-400 mb-0.5">
                              <Shirt className="w-2.5 h-2.5 text-amber-300" />
                              <span>{isAr ? "الزي الثقافي للشخصيات" : "Cultural Outfit"}</span>
                            </label>
                            <select
                              value={outfitPreference}
                              onChange={(e) =>
                                setOutfitPreference(e.target.value as "auto" | OutfitStyle)
                              }
                              className="w-full bg-[#0D111A] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                            >
                              <option value="auto">
                                {isAr ? "تلقائي حسب الموضوع" : "Auto (Match Story)"}
                              </option>
                              {OUTFIT_STYLES.map((o) => (
                                <option key={o.id} value={o.id}>
                                  {isAr ? o.ar : o.en}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="grid grid-cols-2 gap-1.5">
                            <div>
                              <label className="flex items-center gap-1 text-[9px] text-slate-400 mb-0.5">
                                <MapPin className="w-2.5 h-2.5 text-emerald-300" />
                                <span>{isAr ? "المكان / الاستوديو" : "Location / Set"}</span>
                              </label>
                              <select
                                value={settingPreference}
                                onChange={(e) =>
                                  setSettingPreference(
                                    e.target.value as "format" | "auto" | "home_mix" | SceneSetting
                                  )
                                }
                                className="w-full bg-[#0D111A] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                              >
                                <option value="format">
                                  {isAr ? "افتراضي القالب" : "Format Default"}
                                </option>
                                <option value="auto">
                                  {isAr ? "تلقائي حسب المشهد" : "Auto per Scene"}
                                </option>
                                <option value="home_mix">
                                  {isAr ? "داخل وخارج البيت" : "Inside & Outside Home"}
                                </option>
                                {SCENE_SETTINGS.filter((s) => s.id !== "none").map((s) => (
                                  <option key={s.id} value={s.id}>
                                    {isAr ? s.ar : s.en}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="flex items-center gap-1 text-[9px] text-slate-400 mb-0.5">
                                <Car className="w-2.5 h-2.5 text-cyan-300" />
                                <span>{isAr ? "المركبات" : "Vehicles"}</span>
                              </label>
                              <select
                                value={vehiclePreference}
                                onChange={(e) => setVehiclePreference(e.target.value)}
                                className="w-full bg-[#0D111A] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                              >
                                <option value="auto">
                                  {isAr ? "تلقائي حسب القصة" : "Auto"}
                                </option>
                                <option value="any_vehicle">
                                  {isAr ? "مركبة مناسبة تلقائياً" : "Auto Suitable"}
                                </option>
                                <option value="none">
                                  {isAr ? "بدون مركبات" : "No Vehicles"}
                                </option>
                                {PROP_CATALOG.filter((p) => VEHICLE_PROP_IDS.has(p.id)).map((v) => (
                                  <option key={v.id} value={v.id}>
                                    {v.emoji} {isAr ? v.ar : v.en}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[9px] text-slate-400 mb-0.5">
                              {isAr ? "نموذج الذكاء الاصطناعي" : "AI Script Model"}
                            </label>
                            <select
                              value={selectedModel}
                              onChange={(e) => setSelectedModel(e.target.value)}
                              className="w-full bg-[#0D111A] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                            >
                              <option value="auto">
                                {isAr ? "تلقائي ذكي (موصى به)" : "Auto Smart (Recommended)"}
                              </option>
                              {modelOptions.map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-0.5">
                            <label className="flex items-center gap-1.5 text-[9.5px] text-cyan-200 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={styleLocked}
                                onChange={(e) => setStyleLocked(e.target.checked)}
                                className="accent-cyan-400"
                              />
                              <Lock className="w-2.5 h-2.5 text-cyan-300" />
                              <span>{isAr ? "تثبيت طابع الفيديو" : "Lock Style"}</span>
                            </label>
                            <label className="flex items-center gap-1.5 text-[9.5px] text-emerald-200 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={voiceOverEnabled}
                                onChange={(e) => setVoiceOverEnabled(e.target.checked)}
                                className="accent-emerald-400"
                              />
                              <Volume2 className="w-2.5 h-2.5 text-emerald-300" />
                              <span>{isAr ? "تعليق صوتي تلقائي" : "Auto Voiceover"}</span>
                            </label>
                          </div>
                        </div>
                      )}
                    </div>
                    {genError && (
                      <div className="text-[10px] text-red-300 bg-red-950/50 border border-red-500/30 rounded px-2 py-1">
                        {genError}
                      </div>
                    )}
                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={() => void handleGenerateBroadcast()}
                      className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 disabled:opacity-50 text-white text-[11px] font-semibold"
                    >
                      {isGenerating ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      {isGenerating
                        ? isAr
                          ? "جاري الإخراج..."
                          : "Directing..."
                        : isAr
                        ? `توليد ${activeFormatMeta.ar} كاملة`
                        : `Generate ${activeFormatMeta.en}`}
                    </button>

                    {/* Smart Three.js 3D Broadcast Generator */}
                    <div className="pt-2 border-t border-slate-800 space-y-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          clearProducedVideo();
                          setThreeJsEnabled((v) => !v);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md border text-[10.5px] font-semibold transition-colors ${
                          threeJsEnabled
                            ? "bg-cyan-500/20 border-cyan-400/70 text-cyan-100"
                            : "bg-[#0B0F17] border-slate-800 text-slate-300 hover:text-white"
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                          <span>{isAr ? "توليد Three.js 3D الذكي" : "Three.js Smart 3D"}</span>
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                            threeJsEnabled
                              ? "bg-cyan-400 text-slate-950"
                              : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          {threeJsEnabled
                            ? isAr
                              ? "مفعّل"
                              : "ON"
                            : isAr
                            ? "تشغيل"
                            : "OFF"}
                        </span>
                      </button>

                      {threeJsEnabled && (
                        <select
                          value={threeJsMood}
                          onChange={(e) => setThreeJsMood(e.target.value as PixarLightingMood)}
                          className="w-full bg-[#0B0F17] border border-cyan-500/40 rounded px-2 py-1 text-[10px] text-cyan-100"
                        >
                          {PIXAR_LIGHTING_MOODS.map((m) => (
                            <option key={m.id} value={m.id}>
                              {isAr ? `إضاءة 3D: ${m.ar}` : `3D Mood: ${m.en}`}
                            </option>
                          ))}
                        </select>
                      )}

                      <button
                        type="button"
                        disabled={isEnrichingThreeJs}
                        onClick={() => void handleEnrichThreeJsBroadcast()}
                        className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/45 text-[10px] font-semibold text-cyan-100 disabled:opacity-50"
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
                              : "Generating 3D Set & Props..."
                            : isAr
                            ? "توليد أشياء وبيئة 3D للفقرات بالذكاء"
                            : "AI Generate 3D Set & Objects"}
                        </span>
                      </button>
                    </div>
                  </div>
                </>
              )}

              {leftTab === "graphics" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-1.5">
                    <div>
                      <label className="block text-[9px] text-slate-400 mb-0.5">
                        {isAr ? "اسم القناة" : "Channel Name"}
                      </label>
                      <input
                        value={config.channelName}
                        onChange={(e) => setConfig({ ...config, channelName: e.target.value })}
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1 text-[10.5px] text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-400 mb-0.5">
                        {isAr ? "الموقع / الاستوديو" : "Location"}
                      </label>
                      <input
                        value={config.locationLabel}
                        onChange={(e) => setConfig({ ...config, locationLabel: e.target.value })}
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1 text-[10.5px] text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-400 mb-0.5">
                        {isAr ? "اسم المذيع" : "Anchor Name"}
                      </label>
                      <input
                        value={config.anchorName}
                        onChange={(e) => {
                          setConfig({ ...config, anchorName: e.target.value });
                          if (activeScene?.actors[0]) {
                            updateActiveScene({
                              actors: activeScene.actors.map((a, i) =>
                                i === 0 ? { ...a, name: e.target.value } : a
                              ),
                            });
                          }
                        }}
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1 text-[10.5px] text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-400 mb-0.5">
                        {isAr ? "اسم الضيف" : "Guest Name"}
                      </label>
                      <input
                        value={config.guestName}
                        onChange={(e) => {
                          setConfig({ ...config, guestName: e.target.value });
                          if (activeScene?.actors[1]) {
                            updateActiveScene({
                              actors: activeScene.actors.map((a, i) =>
                                i === 1 ? { ...a, name: e.target.value } : a
                              ),
                            });
                          }
                        }}
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1 text-[10.5px] text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] text-slate-400 mb-0.5">
                      {isAr ? "نص الشريط الإخباري العاجل" : "Breaking Ticker Text"}
                    </label>
                    <input
                      value={config.tickerText}
                      onChange={(e) => setConfig({ ...config, tickerText: e.target.value })}
                      className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1 text-[10.5px] text-white"
                    />
                  </div>

                  {/* Desk Theme Palette */}
                  <div>
                    <label className="block text-[9px] text-slate-400 mb-1">
                      {isAr ? "ثيم الألوان والطاولة" : "Broadcast Desk Theme"}
                    </label>
                    <div className="grid grid-cols-5 gap-1">
                      {JOURNALIST_DESK_THEMES.map((th) => (
                        <button
                          key={th.id}
                          type="button"
                          onClick={() => {
                            setConfig({ ...config, deskTheme: th.id });
                            if (activeScene) updateActiveScene({ accentColor: th.accent });
                          }}
                          className={`h-7 rounded-md border flex items-center justify-center ${
                            config.deskTheme === th.id ? "border-white scale-105" : "border-slate-700"
                          }`}
                          style={{ backgroundColor: th.accent }}
                          title={isAr ? th.ar : th.en}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Lower-Third Style */}
                  <div>
                    <label className="block text-[9px] text-slate-400 mb-1">
                      {isAr ? "شكل بطاقة الأسماء" : "Lower-Third Style"}
                    </label>
                    <div className="grid grid-cols-3 gap-1">
                      {JOURNALIST_LOWER_THIRD_STYLES.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setConfig({ ...config, lowerThirdStyle: st.id })}
                          className={`py-1 rounded text-[9.5px] border ${
                            (config.lowerThirdStyle ?? "bar") === st.id
                              ? "bg-sky-500/20 border-sky-400 text-sky-100"
                              : "bg-[#0B0F17] border-slate-800 text-slate-400"
                          }`}
                        >
                          {isAr ? st.ar : st.en}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* PiP Data / Breaking Card */}
                  <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2 space-y-1.5">
                    <label className="block text-[9.5px] font-semibold text-amber-200">
                      {isAr ? "بطاقة عائمة / إحصائية (PiP)" : "On-Air PiP / Stat Card"}
                    </label>
                    <div className="grid grid-cols-2 gap-1">
                      {JOURNALIST_PIP_MODES.map((pm) => (
                        <button
                          key={pm.id}
                          type="button"
                          onClick={() => setConfig({ ...config, pipMode: pm.id })}
                          className={`py-1 px-1.5 rounded text-[9.5px] border truncate ${
                            (config.pipMode ?? "none") === pm.id
                              ? "bg-amber-500/20 border-amber-400 text-amber-100"
                              : "bg-[#0B0F17] border-slate-800 text-slate-400"
                          }`}
                        >
                          {isAr ? pm.ar : pm.en}
                        </button>
                      ))}
                    </div>
                    {config.pipMode && config.pipMode !== "none" && (
                      <div className="grid grid-cols-2 gap-1.5 pt-1">
                        <input
                          value={config.pipTitle ?? ""}
                          onChange={(e) => setConfig({ ...config, pipTitle: e.target.value })}
                          placeholder={isAr ? "العنوان" : "Title"}
                          className="bg-[#0B0F17] border border-slate-700 rounded px-2 py-1 text-[10px] text-white"
                        />
                        <input
                          value={config.pipValue ?? ""}
                          onChange={(e) => setConfig({ ...config, pipValue: e.target.value })}
                          placeholder={isAr ? "القيمة / +42%" : "Value / +42%"}
                          className="bg-[#0B0F17] border border-slate-700 rounded px-2 py-1 text-[10px] text-white"
                        />
                      </div>
                    )}
                  </div>

                  {/* Overlay Toggles */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {(
                      [
                        ["showLiveBadge", isAr ? "شارة مباشر (LIVE)" : "LIVE Badge"],
                        ["showLowerThird", isAr ? "بطاقة الأسماء" : "Lower-Third"],
                        ["showTicker", isAr ? "شريط الأخبار" : "News Ticker"],
                        ["showTimecode", isAr ? "عداد الكاميرا" : "Timecode"],
                        ["showSafeFrame", isAr ? "إطار الأمان" : "Safe Frame"],
                      ] as const
                    ).map(([key, label]) => (
                      <label
                        key={key}
                        className="flex items-center gap-1.5 text-[10px] text-slate-300 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(config[key])}
                          onChange={(e) => setConfig({ ...config, [key]: e.target.checked })}
                          className="accent-red-500"
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {leftTab === "audio" && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[9px] text-slate-400 mb-0.5">
                      {isAr ? "لغة البث والنطق" : "Broadcast Language"}
                    </label>
                    <select
                      value={outputLang}
                      onChange={(e) => {
                        const nl = e.target.value as StoryLanguage;
                        clearProducedVideo();
                        setOutputLang(nl);
                        setVoiceId(getDefaultVoiceForLang(nl));
                      }}
                      className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-[11px] text-white"
                    >
                      {STORY_LANGUAGES.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] text-slate-400 mb-0.5">
                      {isAr ? "صوت المذيع / الراوي" : "Anchor Neural Voice"}
                    </label>
                    <select
                      value={voiceId}
                      onChange={(e) => setVoiceId(e.target.value)}
                      className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-[10.5px] text-white"
                    >
                      {getVoicesForLang(outputLang).map((v) => (
                        <option key={v.id} value={v.id}>
                          {isAr ? v.labelAr : v.labelEn}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="flex justify-between text-[9px] text-slate-400">
                        <span>{isAr ? "السرعة" : "Rate"}</span>
                        <span>{voiceRate.toFixed(2)}x</span>
                      </label>
                      <input
                        type="range"
                        min={0.8}
                        max={1.3}
                        step={0.05}
                        value={voiceRate}
                        onChange={(e) => setVoiceRate(Number(e.target.value))}
                        className="w-full accent-sky-500"
                      />
                    </div>
                    <div>
                      <label className="flex justify-between text-[9px] text-slate-400">
                        <span>{isAr ? "الطبقة" : "Pitch"}</span>
                        <span>{voicePitchHz}Hz</span>
                      </label>
                      <input
                        type="range"
                        min={-8}
                        max={8}
                        step={1}
                        value={voicePitchHz}
                        onChange={(e) => setVoicePitchHz(Number(e.target.value))}
                        className="w-full accent-sky-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const txt = activeScene?.narration || (isAr ? "أهلاً بكم في نشرة الأخبار" : "Welcome to the live broadcast.");
                        setAudioError(null);
                        void getMixer()
                          .ensureRunning()
                          .then(() =>
                            getMixer().playVoicePreview(txt, outputLang, voiceId, voiceRate, voicePitchHz)
                          )
                          .then((clip) => {
                            if (!clip) {
                              setAudioError(
                                isAr
                                  ? "تعذر تشغيل تجربة الصوت."
                                  : "Could not play voice preview."
                              );
                            }
                          });
                      }}
                      className="py-1.5 rounded-md bg-slate-800 border border-slate-700 text-[10.5px] text-slate-100 hover:bg-slate-700"
                    >
                      {isAr ? "تجربة الصوت" : "Test Voice"}
                    </button>
                    <button
                      type="button"
                      disabled={isSyncingAudio}
                      onClick={() => void syncAllVoices(undefined, true)}
                      className="py-1.5 rounded-md bg-sky-500/20 border border-sky-400/50 text-[10.5px] text-sky-100 hover:bg-sky-500/30 disabled:opacity-50"
                    >
                      {isSyncingAudio
                        ? isAr
                          ? "جاري المزامنة..."
                          : "Syncing..."
                        : isAr
                        ? `مزامنة الكل (${syncedCount})`
                        : `Sync All (${syncedCount})`}
                    </button>
                  </div>

                  <label className="flex items-center justify-between text-[10.5px] text-slate-200 pt-1">
                    <span>{isAr ? "تفعيل التعليق الصوتي" : "Enable Voiceover"}</span>
                    <input
                      type="checkbox"
                      checked={voiceOverEnabled}
                      onChange={(e) => setVoiceOverEnabled(e.target.checked)}
                      className="accent-sky-500"
                    />
                  </label>

                  <div>
                    <label className="flex justify-between text-[9px] text-slate-400">
                      <span>{isAr ? "مستوى صوت المذيع" : "Voice Volume"}</span>
                      <span>{Math.round(voiceVolume * 100)}%</span>
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={1.5}
                      step={0.05}
                      value={voiceVolume}
                      onChange={(e) => setVoiceVolume(Number(e.target.value))}
                      className="w-full accent-sky-500"
                    />
                  </div>

                  <div className="border-t border-slate-800 pt-2.5 space-y-2">
                    <div>
                      <label className="block text-[9px] text-slate-400 mb-0.5">
                        {isAr ? "موسيقى الخلفية / الشارة" : "Background Music"}
                      </label>
                      <select
                        value={musicMood}
                        onChange={(e) => setMusicMood(e.target.value as MusicMood)}
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-[10.5px] text-white"
                      >
                        {MUSIC_MOODS.map((m) => (
                          <option key={m.id} value={m.id}>
                            {isAr ? m.ar : m.en}
                          </option>
                        ))}
                        {customMusicName && (
                          <option value="custom">{customMusicName}</option>
                        )}
                      </select>
                    </div>
                    <div>
                      <label className="flex justify-between text-[9px] text-slate-400">
                        <span>{isAr ? "مستوى الموسيقى" : "Music Volume"}</span>
                        <span>{Math.round(musicVolume * 100)}%</span>
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={musicVolume}
                        onChange={(e) => setMusicVolume(Number(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                    </div>
                    <label className="block text-center py-1.5 rounded-md bg-slate-800 border border-slate-700 text-[10px] text-slate-200 hover:bg-slate-700 cursor-pointer">
                      {isAr ? "رفع شارة موسيقية (MP3/WAV)" : "Upload Custom Track"}
                      <input
                        type="file"
                        accept="audio/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          void getMixer()
                            .loadCustomMusic(file)
                            .then((name) => {
                              setCustomMusicName(name);
                              setMusicMood("custom");
                            });
                        }}
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* CENTER STAGE: MONITOR + MULTI-CAM SWITCHER + TIMELINE */}
          <main className="flex-1 min-w-0 flex flex-col bg-[#070A10] p-3 gap-2.5 overflow-hidden">
            {/* Live Canvas Preview */}
            <div className="relative flex-1 min-h-0 flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-[#05070C] overflow-hidden p-1">
              <canvas
                ref={canvasRef}
                width={1280}
                height={720}
                onPointerDown={(e) => {
                  if (!threeJsEnabled) return;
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
                  if (!threeJsEnabled || !dragRef.current.active) return;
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
                  if (!threeJsEnabled) return;
                  const wasClick = dragRef.current.active && !dragRef.current.moved;
                  dragRef.current.active = false;
                  if (wasClick && canvasRef.current && threeJsEngineRef.current) {
                    const rect = canvasRef.current.getBoundingClientRect();
                    const ndcX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
                    const ndcY = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
                    threeJsEngineRef.current.pokeAtNdc(ndcX, ndcY);
                  }
                }}
                onPointerLeave={() => {
                  dragRef.current.active = false;
                }}
                onWheel={(e) => {
                  if (!threeJsEnabled) return;
                  orbitOffsetRef.current.zoom = Math.max(
                    -2.2,
                    Math.min(3.0, orbitOffsetRef.current.zoom + e.deltaY * 0.0025)
                  );
                }}
                className={`max-w-full max-h-full object-contain rounded-lg shadow-2xl ${
                  threeJsEnabled ? "cursor-pointer" : ""
                }`}
              />
              {threeJsEnabled && !producedVideo && (
                <div className="text-[10px] text-cyan-300/80 pt-1 shrink-0">
                  {isAr
                    ? "Three.js 3D الذكي نشط: اسحب لتدوير الكاميرا • انقر لتحريك المجسمات • عجلة الفأرة للتقريب"
                    : "Smart Three.js 3D Active: Drag to orbit • Click to poke physics • Scroll to zoom"}
                </div>
              )}

              {/* Produced Video Preview Overlay */}
              {producedVideo && (
                <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center gap-3 p-4 z-20">
                  <div className="flex items-center gap-2 text-emerald-300 text-sm font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {isAr
                        ? `تم إنتاج الفيديو (${producedVideo.durationSec.toFixed(1)} ث)`
                        : `Broadcast Produced (${producedVideo.durationSec.toFixed(1)}s)`}
                    </span>
                  </div>
                  <video
                    src={producedVideo.url}
                    controls
                    className="max-h-[62%] max-w-full rounded-lg border border-slate-700"
                  />
                  {mp4Error && (
                    <div className="text-[11px] text-red-300 bg-red-950/60 px-3 py-1 rounded">
                      {mp4Error}
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => downloadBlob(`${producedVideo.title}.webm`, producedVideo.blob)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800 border border-slate-600 text-xs text-white hover:bg-slate-700"
                    >
                      <Download className="w-3.5 h-3.5" />
                      WebM
                    </button>
                    <button
                      type="button"
                      disabled={isExportingMp4}
                      onClick={() => void handleExportMp4()}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-gradient-to-r from-red-600 to-amber-600 text-xs font-semibold text-white hover:from-red-500 hover:to-amber-500 disabled:opacity-50"
                    >
                      {isExportingMp4 ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Film className="w-3.5 h-3.5" />
                      )}
                      {isAr ? "تصدير MP4" : "Export MP4"}
                    </button>
                    <button
                      type="button"
                      onClick={clearProducedVideo}
                      className="px-3 py-1.5 rounded-md bg-slate-900 border border-slate-700 text-xs text-slate-300 hover:text-white"
                    >
                      {isAr ? "العودة للاستوديو" : "Back to Studio"}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* MULTI-CAM DIRECTOR BAR + TRANSPORT */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#101520] border border-slate-800 shrink-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="flex items-center gap-1 px-2.5 py-1 rounded bg-red-600 hover:bg-red-500 text-white text-[11px] font-semibold"
                >
                  {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  <span>{isPlaying ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل" : "Play"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    timelineSecRef.current = 0;
                    setTimelineSec(0);
                    setActiveSceneIdx(0);
                    activeIdxRef.current = 0;
                    if (
                      playRef.current &&
                      voiceRef.current &&
                      syncedScheduleRef.current.length === scenesRef.current.length
                    ) {
                      getMixer().ensureContext();
                      getMixer().startSyncedTimeline(syncedScheduleRef.current, 0);
                    } else {
                      mixerRef.current?.stopTimeline();
                    }
                  }}
                  className="p-1.5 rounded bg-slate-800 text-slate-300 hover:text-white"
                  title={isAr ? "إعادة من البداية" : "Restart"}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={isSyncingAudio}
                  onClick={handlePlayVoiceNow}
                  className={`flex items-center gap-1 px-2 py-1 rounded text-[10.5px] font-semibold border transition-colors ${
                    syncedCount > 0 && voiceOverEnabled
                      ? "bg-emerald-600/20 border-emerald-500/60 text-emerald-200 hover:bg-emerald-600/30"
                      : "bg-sky-600/20 border-sky-400/60 text-sky-100 hover:bg-sky-600/30"
                  } disabled:opacity-60`}
                  title={isAr ? "توليد وتشغيل صوت المذيع فوراً" : "Synthesize & play anchor voice now"}
                >
                  <Volume2 className="w-3 h-3" />
                  <span>
                    {isSyncingAudio
                      ? isAr
                        ? "جاري الصوت..."
                        : "Syncing..."
                      : syncedCount > 0
                      ? isAr
                        ? `تشغيل الصوت (${syncedCount})`
                        : `Play Voice (${syncedCount})`
                      : isAr
                      ? "تفعيل الصوت"
                      : "Enable Voice"}
                  </span>
                </button>
                <span className="text-[11px] font-mono text-slate-300 px-1.5">
                  {timelineSec.toFixed(1)}s / {totalDurationSec.toFixed(1)}s
                </span>
                {audioError && (
                  <span className="text-[10px] text-amber-300 bg-amber-950/60 border border-amber-500/40 px-2 py-0.5 rounded">
                    {audioError}
                  </span>
                )}
              </div>

              {/* Multi-Cam Angle Cuts */}
              <div className="flex items-center gap-1 flex-wrap">
                {JOURNALIST_CAM_ANGLES.map((cam) => {
                  const active = (config.camAngle ?? "wide") === cam.id;
                  return (
                    <button
                      key={cam.id}
                      type="button"
                      onClick={() =>
                        setConfig({ ...config, camAngle: cam.id as JournalistCamAngle })
                      }
                      className={`px-2 py-1 rounded text-[10px] font-semibold border transition-colors ${
                        active
                          ? "bg-red-500/25 border-red-400 text-red-100"
                          : "bg-[#0B0F17] border-slate-800 text-slate-400 hover:text-white"
                      }`}
                    >
                      {isAr ? cam.ar : cam.en}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() =>
                    setConfig({
                      ...config,
                      pipMode: config.pipMode && config.pipMode !== "none" ? "none" : "live_stat",
                    })
                  }
                  className={`px-2 py-1 rounded text-[10px] font-semibold border ${
                    config.pipMode && config.pipMode !== "none"
                      ? "bg-amber-500/25 border-amber-400 text-amber-100"
                      : "bg-[#0B0F17] border-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  PiP
                </button>
              </div>
            </div>

            {/* SCENE TIMELINE STRIP + INLINE SCRIPT EDITOR */}
            <div className="rounded-lg bg-[#101520] border border-slate-800 p-2 space-y-2 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                  {scenes.map((sc, i) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => handleSelectScene(i)}
                      className={`shrink-0 px-2.5 py-1 rounded-md border text-[10px] transition-colors flex items-center gap-1.5 ${
                        i === activeSceneIdx
                          ? "bg-red-500/20 border-red-400/70 text-white"
                          : "bg-[#0B0F17] border-slate-800 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <span className="font-bold text-red-300">{i + 1}</span>
                      <span className="max-w-[110px] truncate">{sc.headline}</span>
                      <span className="text-[9px] text-slate-400 font-mono">
                        {sc.durationSec.toFixed(0)}s
                      </span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleAddScene}
                    className="shrink-0 p-1 rounded-md bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700"
                    title={isAr ? "إضافة فقرة" : "Add Segment"}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleMoveScene(-1)}
                    disabled={activeSceneIdx === 0}
                    className="p-1 rounded bg-slate-800 text-slate-300 disabled:opacity-30 hover:text-white"
                  >
                    {isAr ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveScene(1)}
                    disabled={activeSceneIdx >= scenes.length - 1}
                    className="p-1 rounded bg-slate-800 text-slate-300 disabled:opacity-30 hover:text-white"
                  >
                    {isAr ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={handleDuplicateScene}
                    className="p-1 rounded bg-slate-800 text-slate-300 hover:text-white"
                    title={isAr ? "نسخ الفقرة" : "Duplicate"}
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteScene}
                    disabled={scenes.length <= 1}
                    className="p-1 rounded bg-slate-800 text-rose-300 disabled:opacity-30 hover:bg-rose-950"
                    title={isAr ? "حذف الفقرة" : "Delete"}
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
              {activeScene && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-1.5">
                  <input
                    value={activeScene.headline}
                    onChange={(e) => updateActiveScene({ headline: e.target.value })}
                    placeholder={isAr ? "عنوان الفقرة" : "Segment Headline"}
                    className="bg-[#0B0F17] border border-slate-700 rounded px-2 py-1 text-[10.5px] text-white"
                  />
                  <input
                    value={activeScene.narration}
                    onChange={(e) => updateActiveScene({ narration: e.target.value })}
                    placeholder={isAr ? "نص قراءة المذيع / التعليق الصوتي" : "Anchor narration / voiceover script"}
                    className="md:col-span-2 bg-[#0B0F17] border border-slate-700 rounded px-2 py-1 text-[10.5px] text-white"
                  />
                </div>
              )}
            </div>
          </main>

          {/* RIGHT INSPECTOR: FULL VIDEO STUDIO PROPERTIES */}
          <aside className="w-full lg:w-[300px] border-t lg:border-t-0 lg:border-s border-slate-800 bg-[#101520] overflow-y-auto p-3 space-y-3 shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                <SlidersHorizontal className="w-3.5 h-3.5 text-sky-400" />
                <span>{isAr ? "خصائص المشهد والشخصيات" : "Scene & Cast Inspector"}</span>
              </div>
              <button
                type="button"
                onClick={handleAutoDirect}
                className="flex items-center gap-1 px-2 py-0.5 rounded bg-sky-500/15 border border-sky-400/45 text-[9.5px] font-semibold text-sky-200 hover:bg-sky-500/25"
              >
                <Sparkles className="w-2.5 h-2.5" />
                {isAr ? "إخراج تلقائي" : "Auto-Direct"}
              </button>
            </div>

            {activeScene && (
              <>
                {/* Environment & Camera */}
                <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-2.5 space-y-2">
                  <div className="grid grid-cols-2 gap-1.5">
                    <div>
                      <label className="block text-[9px] text-slate-400 mb-0.5">
                        {isAr ? "المكان / البيئة" : "Setting"}
                      </label>
                      <select
                        value={activeScene.setting ?? "stage"}
                        onChange={(e) => updateActiveScene({ setting: e.target.value as SceneSetting })}
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                      >
                        {SCENE_SETTINGS.map((s) => (
                          <option key={s.id} value={s.id}>
                            {isAr ? s.ar : s.en}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-400 mb-0.5">
                        {isAr ? "الخلفية" : "Background"}
                      </label>
                      <select
                        value={activeScene.background}
                        onChange={(e) =>
                          updateActiveScene({ background: e.target.value as BackgroundTheme })
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                      >
                        {BACKGROUND_THEMES.map((b) => (
                          <option key={b.id} value={b.id}>
                            {isAr ? b.ar : b.en}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-400 mb-0.5">
                        {isAr ? "الجو / الطقس" : "Atmosphere"}
                      </label>
                      <select
                        value={activeScene.atmosphere ?? "none"}
                        onChange={(e) =>
                          updateActiveScene({ atmosphere: e.target.value as AtmosphereKind })
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                      >
                        {ATMOSPHERE_OPTIONS.map((a) => (
                          <option key={a.id} value={a.id}>
                            {isAr ? a.ar : a.en}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-400 mb-0.5">
                        {isAr ? "حركة الكاميرا" : "Camera Move"}
                      </label>
                      <select
                        value={activeScene.cameraMove}
                        onChange={(e) =>
                          updateActiveScene({ cameraMove: e.target.value as CameraMoveKind })
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                      >
                        {CAMERA_MOVES.map((c) => (
                          <option key={c.id} value={c.id}>
                            {isAr ? c.ar : c.en}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <div>
                      <label className="block text-[9px] text-slate-400 mb-0.5">
                        {isAr ? "مدة الفقرة (ث)" : "Duration (s)"}
                      </label>
                      <input
                        type="number"
                        min={2}
                        max={40}
                        step={0.5}
                        value={activeScene.durationSec}
                        onChange={(e) =>
                          updateActiveScene({ durationSec: Math.max(2, Number(e.target.value) || 5) })
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1 text-[10px] text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-400 mb-0.5">
                        {isAr ? "حركة العنوان" : "Title Anim"}
                      </label>
                      <select
                        value={activeScene.textAnimation}
                        onChange={(e) =>
                          updateActiveScene({ textAnimation: e.target.value as TitleAnimStyle })
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                      >
                        <option value="slide_up">{isAr ? "صعود ناعم" : "Slide Up"}</option>
                        <option value="pop_bounce">{isAr ? "انبثاق" : "Pop Bounce"}</option>
                        <option value="typewriter">{isAr ? "آلة كاتبة" : "Typewriter"}</option>
                        <option value="neon_glitch">{isAr ? "نيون" : "Neon Glitch"}</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* FULL CAST / ACTOR INSPECTOR */}
                <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-2.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-semibold text-slate-200">
                      {isAr ? `الشخصيات (${activeScene.actors.length})` : `Cast (${activeScene.actors.length})`}
                    </span>
                    <button
                      type="button"
                      onClick={handleAddActor}
                      className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[9.5px] text-sky-200 hover:bg-slate-700"
                    >
                      <UserPlus className="w-3 h-3" />
                      {isAr ? "إضافة" : "Add"}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {activeScene.actors.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setSelectedActorId(a.id)}
                        className={`px-2 py-0.5 rounded text-[10px] border flex items-center gap-1 ${
                          selectedActor?.id === a.id
                            ? "bg-slate-800 border-sky-400 text-white"
                            : "bg-[#0B0F17] border-slate-800 text-slate-400"
                        }`}
                      >
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: a.color }} />
                        <span className="truncate max-w-[90px]">{a.name}</span>
                      </button>
                    ))}
                  </div>

                  {selectedActor && (
                    <div className="space-y-1.5 pt-1 border-t border-slate-800">
                      <div className="flex items-center gap-1">
                        <input
                          value={selectedActor.name}
                          onChange={(e) => updateSelectedActor({ name: e.target.value })}
                          className="flex-1 bg-[#0B0F17] border border-slate-700 rounded px-2 py-1 text-[10.5px] text-white"
                        />
                        {activeScene.actors.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateActiveScene({
                                actors: activeScene.actors.filter((a) => a.id !== selectedActor.id),
                              })
                            }
                            className="p-1 rounded bg-slate-800 text-rose-300 hover:bg-rose-950"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <div>
                          <label className="block text-[9px] text-slate-400 mb-0.5">
                            {isAr ? "الدور / المظهر" : "Role"}
                          </label>
                          <select
                            value={selectedActor.archetype ?? "journalist"}
                            onChange={(e) =>
                              updateSelectedActor({ archetype: e.target.value as CharacterArchetype })
                            }
                            className="w-full bg-[#0B0F17] border border-slate-700 rounded px-1.5 py-1 text-[9.5px] text-white"
                          >
                            {STICKMAN_ARCHETYPES.map((ar) => (
                              <option key={ar.id} value={ar.id}>
                                {isAr ? ar.ar : ar.en}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[9px] text-slate-400 mb-0.5">
                            {isAr ? "الحركة" : "Action"}
                          </label>
                          <select
                            value={selectedActor.action}
                            onChange={(e) =>
                              updateSelectedActor({ action: e.target.value as StickmanAction })
                            }
                            className="w-full bg-[#0B0F17] border border-slate-700 rounded px-1.5 py-1 text-[9.5px] text-white"
                          >
                            {STICKMAN_ACTIONS.map((ac) => (
                              <option key={ac.id} value={ac.id}>
                                {isAr ? ac.ar : ac.en}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[9px] text-slate-400 mb-0.5">
                            {isAr ? "التعبير" : "Expression"}
                          </label>
                          <select
                            value={selectedActor.expression}
                            onChange={(e) =>
                              updateSelectedActor({ expression: e.target.value as ExpressionStyle })
                            }
                            className="w-full bg-[#0B0F17] border border-slate-700 rounded px-1.5 py-1 text-[9.5px] text-white"
                          >
                            {EXPRESSION_STYLES.map((ex) => (
                              <option key={ex.id} value={ex.id}>
                                {isAr ? ex.ar : ex.en}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[9px] text-slate-400 mb-0.5">
                            {isAr ? "اللباس" : "Outfit"}
                          </label>
                          <select
                            value={selectedActor.outfit ?? "european"}
                            onChange={(e) =>
                              updateSelectedActor({ outfit: e.target.value as OutfitStyle })
                            }
                            className="w-full bg-[#0B0F17] border border-slate-700 rounded px-1.5 py-1 text-[9.5px] text-white"
                          >
                            {OUTFIT_STYLES.map((o) => (
                              <option key={o.id} value={o.id}>
                                {isAr ? o.ar : o.en}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <div>
                          <label className="block text-[9px] text-slate-400 mb-0.5">
                            {isAr ? "شكل الرأس" : "Head"}
                          </label>
                          <select
                            value={selectedActor.headStyle}
                            onChange={(e) =>
                              updateSelectedActor({ headStyle: e.target.value as HeadStyle })
                            }
                            className="w-full bg-[#0B0F17] border border-slate-700 rounded px-1.5 py-1 text-[9.5px] text-white"
                          >
                            {HEAD_STYLES.map((h) => (
                              <option key={h.id} value={h.id}>
                                {isAr ? h.ar : h.en}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pb-1">
                          <label className="flex items-center gap-1 text-[9.5px] text-amber-200 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(selectedActor.faceCamera)}
                              onChange={(e) =>
                                updateSelectedActor({ faceCamera: e.target.checked })
                              }
                              className="accent-amber-500"
                            />
                            {isAr ? "ينظر للكاميرا" : "Face Cam"}
                          </label>
                          <label className="flex items-center gap-1 text-[9.5px] text-slate-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={selectedActor.facingRight}
                              onChange={(e) =>
                                updateSelectedActor({ facingRight: e.target.checked })
                              }
                              className="accent-sky-500"
                            />
                            {isAr ? "يمين" : "Right"}
                          </label>
                          <label className="flex items-center gap-1 text-[9.5px] text-slate-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={selectedActor.glow}
                              onChange={(e) => updateSelectedActor({ glow: e.target.checked })}
                              className="accent-amber-500"
                            />
                            {isAr ? "توهج" : "Glow"}
                          </label>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 pt-0.5">
                        {ACTOR_COLORS.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => updateSelectedActor({ color: c })}
                            className={`w-5 h-5 rounded-full border ${
                              selectedActor.color === c ? "border-white scale-110" : "border-slate-700"
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <label className="text-[9px] text-slate-400">
                          {isAr ? "الموضع X" : "Pos X"} ({Math.round(selectedActor.startX * 100)}%)
                          <input
                            type="range"
                            min={0.12}
                            max={0.88}
                            step={0.02}
                            value={selectedActor.startX}
                            onChange={(e) => {
                              const v = Number(e.target.value);
                              updateSelectedActor({ startX: v, endX: v });
                            }}
                            className="w-full accent-sky-500"
                          />
                        </label>
                        <label className="text-[9px] text-slate-400">
                          {isAr ? "الحجم" : "Scale"} ({selectedActor.scale.toFixed(2)})
                          <input
                            type="range"
                            min={0.6}
                            max={1.55}
                            step={0.05}
                            value={selectedActor.scale}
                            onChange={(e) => updateSelectedActor({ scale: Number(e.target.value) })}
                            className="w-full accent-sky-500"
                          />
                        </label>
                      </div>
                    </div>
                  )}
                </div>

                {/* Props & Story Medallions */}
                <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-2.5 space-y-2">
                  <div className="text-[10.5px] font-semibold text-slate-200">
                    {isAr ? "العناصر والصور المدمجة" : "Props & Media Objects"}
                  </div>
                  <div className="flex gap-1">
                    <select
                      value={selectedPropKind}
                      onChange={(e) => setSelectedPropKind(e.target.value as StoryPropKind)}
                      className="flex-1 bg-[#0B0F17] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                    >
                      {PROP_CATALOG.map((p) => (
                        <option key={p.id} value={p.id}>
                          {isAr ? p.ar : p.en}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleAddProp}
                      className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-[10px] text-white hover:bg-slate-700"
                    >
                      +
                    </button>
                  </div>
                  {(activeScene.props ?? []).length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {(activeScene.props ?? []).map((p) => {
                        const meta = PROP_CATALOG.find((c) => c.id === p.kind);
                        return (
                          <span
                            key={p.id}
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-800 text-[9px] text-slate-200"
                          >
                            {meta ? (isAr ? meta.ar : meta.en) : p.kind}
                            <button
                              type="button"
                              onClick={() =>
                                updateActiveScene({
                                  props: (activeScene.props ?? []).filter((it) => it.id !== p.id),
                                })
                              }
                              className="text-slate-400 hover:text-rose-300"
                            >
                              <X className="w-2.5 h-2.5" />
                            </button>
                          </span>
                        );
                      })}
                    </div>
                  )}
                  {(activeScene.storyObjects ?? []).length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {(activeScene.storyObjects ?? []).map((o) => (
                        <span
                          key={o.id}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/35 text-[9px] text-amber-100"
                        >
                          <span className="truncate max-w-[100px]">{o.label}</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateActiveScene({
                                storyObjects: (activeScene.storyObjects ?? []).filter(
                                  (it) => it.id !== o.id
                                ),
                              })
                            }
                            className="text-amber-300 hover:text-rose-300"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* FX FLAGS */}
                <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-2.5">
                  <div className="text-[10.5px] font-semibold text-slate-200 mb-1.5">
                    {isAr ? "المؤثرات البصرية والإضاءة" : "Cinema FX & Lighting"}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        ["godRays", isAr ? "أشعة ضوء" : "God Rays"],
                        ["bokeh", isAr ? "بوكيه" : "Bokeh"],
                        ["particles", isAr ? "جزيئات" : "Particles"],
                        ["vignette", isAr ? "تظليل سينمائي" : "Vignette"],
                        ["cinematicBars", isAr ? "شريط سينما" : "Cinema Bars"],
                        ["lensFlare", isAr ? "وهج عدسة" : "Lens Flare"],
                        ["speedLines", isAr ? "خطوط سرعة" : "Speed Lines"],
                        ["shockwave", isAr ? "موجة طاقة" : "Shockwave"],
                      ] as Array<[keyof MotionFxFlags, string]>
                    ).map(([key, label]) => (
                      <label
                        key={key}
                        className="flex items-center gap-1.5 text-[9.5px] text-slate-300 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(activeScene.fx[key])}
                          onChange={(e) =>
                            updateActiveScene({
                              fx: { ...activeScene.fx, [key]: e.target.checked },
                            })
                          }
                          className="accent-red-500"
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </>
            )}
          </aside>
        </div>
      </div>

      {/* Shared Modals: ALL 32 Styles Picker & 2000+ Portraits / Libraries */}
      {showStylePicker && (
        <StylizedStylePickerModal
          lang={lang}
          activeStyle={renderStyle}
          onSelect={(st) => handleSelectStyle(st)}
          onClose={() => setShowStylePicker(false)}
        />
      )}
      {showLibrariesModal && (
        <OpusLibrariesModal
          lang={lang}
          initialTab="people"
          onClose={() => setShowLibrariesModal(false)}
          onInsertObject={(obj) => {
            if (!activeScene) return;
            updateActiveScene({
              storyObjects: [
                { ...obj, appearAtNorm: 0.08 },
                ...(activeScene.storyObjects ?? []).filter((it) => it.id !== obj.id),
              ].slice(0, 4),
            });
          }}
        />
      )}
    </div>
  );
}
