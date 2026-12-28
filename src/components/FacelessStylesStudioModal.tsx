import { useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileJson,
  Film,
  Layers,
  Library,
  Loader2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Volume2,
  Wand2,
  X,
} from "lucide-react";
import { CameraSnapshot, Language } from "../types";
import {
  AspectOption,
  StoryLanguage,
} from "../utils/stickmanEngine";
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
import {
  ComicLayoutKind,
  ComicMoodKind,
  DoodleDiagramKind,
  FACELESS_STYLE_CATALOG,
  FACELESS_TEMPLATES,
  FacelessCameraMove,
  FacelessGenerateResponse,
  FacelessLibraryCategoryId,
  FacelessScene,
  FacelessSceneAsset,
  FacelessStyleId,
  FacelessTemplateItem,
  GRAPHIC_LOOK_OPTIONS,
  GraphicLookType,
  KineticLayoutKind,
  ThreeDActionKind,
  ThreeDArenaKind,
  ThreeDVariantKind,
  createDefaultSceneForStyle,
} from "../utils/facelessStylesTypes";
import {
  FACELESS_ASSET_CATEGORIES,
  MEGA_FACELESS_ASSET_CATALOG,
  catalogItemToSceneAsset,
  matchStoryAssetsLocally,
} from "../utils/facelessAssetLibrary";
import {
  MEGA_BACKGROUND_PRESETS,
  type MegaBackgroundPreset,
} from "../utils/facelessMegaPack";
import {
  MEGA_SCENARIOS_LIBRARY,
  MEGA_SCENE_TEMPLATES,
  buildSceneFromTemplate,
  buildScenesFromScenario,
  type MegaScenario,
  type MegaSceneTemplate,
} from "../utils/facelessScenariosLibrary";
import { renderFaceless2DFrame } from "../utils/faceless2DEngine";
import { FacelessThreeDRendererEngine } from "../utils/facelessThreeDEngine";
import {
  METRIC_CHART_CATALOG,
  METRIC_ICON_LIBRARY,
  METRIC_MOTION_CATALOG,
  METRIC_MOTION_SCENARIOS,
  METRIC_NUMBER_PRESETS,
  METRIC_PALETTE_CATALOG,
  applyMetricPresetToScene,
} from "../utils/metricCardsPro";

interface FacelessStylesStudioModalProps {
  lang: Language;
  onClose: () => void;
  onCaptureFrame: (dataUrl: string, camera: CameraSnapshot, title: string) => void;
}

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

export function FacelessStylesStudioModal({
  lang,
  onClose,
  onCaptureFrame,
}: FacelessStylesStudioModalProps) {
  const isAr = lang === "ar";
  const initialTemplate = FACELESS_TEMPLATES[0];

  const [leftTab, setLeftTab] = useState<"create" | "library" | "templates" | "audio">("create");
  const [aspect, setAspect] = useState<AspectOption>("16:9");
  const [scenes, setScenes] = useState<FacelessScene[]>(() =>
    initialTemplate.scenes.map((s) => ({ ...s }))
  );
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [styleMode, setStyleMode] = useState<FacelessStyleId | "auto_mix">("motion_collage");
  const [graphicType, setGraphicType] = useState<GraphicLookType>("mutqin_pro");

  // Mega Asset Library & AI Story Auto-Add State
  const [assetCategory, setAssetCategory] = useState<"all" | FacelessLibraryCategoryId>("all");
  const [assetSearch, setAssetSearch] = useState("");
  const [remotePeopleResults, setRemotePeopleResults] = useState<FacelessSceneAsset[]>([]);
  const [totalPeopleDb, setTotalPeopleDb] = useState(2000);
  const [isAutoMatchingAssets, setIsAutoMatchingAssets] = useState(false);

  // Scenarios & Scenes Library State
  const [libraryViewMode, setLibraryViewMode] = useState<"scenarios" | "scenes">("scenarios");
  const [scenarioStyleFilter, setScenarioStyleFilter] = useState<
    "all" | "motion_collage" | "doodle_animation" | "motion_comics" | "trio_mix"
  >("all");
  const [scenarioSearch, setScenarioSearch] = useState("");

  // AI Generator State
  const [sourceType, setSourceType] = useState<"topic" | "paste" | "youtube">("topic");
  const [topic, setTopic] = useState("");
  const [pastedText, setPastedText] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [outputLang, setOutputLang] = useState<StoryLanguage>(isAr ? "ar" : "en");
  const [sceneCount, setSceneCount] = useState(4);
  const [targetDurationSec, setTargetDurationSec] = useState(30);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // Audio State
  const [voiceId, setVoiceId] = useState<string>(() => getDefaultVoiceForLang(isAr ? "ar" : "en"));
  const [voiceRate, setVoiceRate] = useState(1.0);
  const [voicePitchHz, setVoicePitchHz] = useState(0);
  const [voiceOverEnabled, setVoiceOverEnabled] = useState(true);
  const [voiceVolume, setVoiceVolume] = useState(1.05);
  const [musicMood, setMusicMood] = useState<MusicMood>("none");
  const [musicVolume, setMusicVolume] = useState(0.24);
  const [isSyncingAudio, setIsSyncingAudio] = useState(false);
  const [syncedCount, setSyncedCount] = useState(0);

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
    title: string;
  } | null>(null);

  // Live Refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mixerRef = useRef<StoryAudioMixer | null>(null);
  const threeEngineRef = useRef<FacelessThreeDRendererEngine | null>(null);
  const scenesRef = useRef<FacelessScene[]>(scenes);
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

  const activeScene = scenes[activeSceneIdx] ?? scenes[0];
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

  const getThreeEngine = () => {
    if (!threeEngineRef.current) {
      threeEngineRef.current = new FacelessThreeDRendererEngine();
    }
    return threeEngineRef.current;
  };

  useEffect(() => {
    scenesRef.current = scenes;
  }, [scenes]);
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
      threeEngineRef.current?.dispose();
      threeEngineRef.current = null;
      mixerRef.current?.dispose();
    };
  }, []);

  // Live query into 2,000+ Famous People DB when viewing Library or People filter
  useEffect(() => {
    if (leftTab !== "library") return;
    if (assetCategory !== "all" && assetCategory !== "people_legends") return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const resp = await fetch(
          `/api/faceless/people-search?q=${encodeURIComponent(assetSearch.trim())}&limit=32`
        );
        if (!resp.ok || cancelled) return;
        const data = (await resp.json()) as {
          totalDb?: number;
          items?: FacelessSceneAsset[];
        };
        if (cancelled) return;
        if (typeof data.totalDb === "number" && data.totalDb > 0) {
          setTotalPeopleDb(data.totalDb);
        }
        if (Array.isArray(data.items)) {
          setRemotePeopleResults(data.items);
        }
      } catch {
        // Silently keep built-in catalog results
      }
    }, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [leftTab, assetCategory, assetSearch]);

  const filteredCatalogItems = useMemo(() => {
    const q = assetSearch.trim().toLowerCase();
    return MEGA_FACELESS_ASSET_CATALOG.filter((item) => {
      if (assetCategory !== "all" && item.category !== assetCategory) return false;
      if (!q) return true;
      return (
        item.labelAr.toLowerCase().includes(q) ||
        item.labelEn.toLowerCase().includes(q) ||
        (item.subtitleAr || "").toLowerCase().includes(q) ||
        (item.subtitleEn || "").toLowerCase().includes(q) ||
        item.keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    }).slice(0, 220);
  }, [assetCategory, assetSearch]);

  const filteredScenarios = useMemo(() => {
    const q = scenarioSearch.trim().toLowerCase();
    return MEGA_SCENARIOS_LIBRARY.filter((sn) => {
      if (scenarioStyleFilter !== "all" && sn.mode !== scenarioStyleFilter) return false;
      if (!q) return true;
      return (
        sn.titleAr.toLowerCase().includes(q) ||
        sn.titleEn.toLowerCase().includes(q) ||
        sn.descAr.toLowerCase().includes(q) ||
        sn.descEn.toLowerCase().includes(q)
      );
    });
  }, [scenarioStyleFilter, scenarioSearch]);

  const filteredSceneTemplates = useMemo(() => {
    const q = scenarioSearch.trim().toLowerCase();
    return MEGA_SCENE_TEMPLATES.filter((sc) => {
      if (scenarioStyleFilter !== "all" && scenarioStyleFilter !== "trio_mix" && sc.styleId !== scenarioStyleFilter) return false;
      if (!q) return true;
      return (
        sc.titleAr.toLowerCase().includes(q) ||
        sc.titleEn.toLowerCase().includes(q) ||
        sc.categoryAr.toLowerCase().includes(q) ||
        sc.narrationAr.toLowerCase().includes(q)
      );
    });
  }, [scenarioStyleFilter, scenarioSearch]);

  const filteredBackgroundPresets = useMemo(() => {
    const q = assetSearch.trim().toLowerCase();
    return MEGA_BACKGROUND_PRESETS.filter((bg) => {
      if (!q) return true;
      return (
        bg.ar.toLowerCase().includes(q) ||
        bg.en.toLowerCase().includes(q) ||
        bg.pattern.toLowerCase().includes(q)
      );
    });
  }, [assetSearch]);

  const handleApplyBackgroundPreset = (preset: MegaBackgroundPreset) => {
    if (!activeScene) return;
    clearProducedVideo();
    if (activeScene.styleId === "doodle_animation") {
      updateActiveScene({
        doodleProps: { ...activeScene.doodleProps, bgTheme: preset.id },
      });
    } else if (activeScene.styleId === "motion_collage") {
      updateActiveScene({
        collageProps: { ...activeScene.collageProps, bgTheme: preset.id },
      });
    } else if (activeScene.styleId === "motion_comics") {
      updateActiveScene({
        comicProps: { ...activeScene.comicProps, bgTheme: preset.id },
      });
    } else {
      const targetStyle =
        preset.target === "doodle_animation"
          ? "doodle_animation"
          : preset.target === "motion_comics"
          ? "motion_comics"
          : "motion_collage";
      updateActiveScene({
        styleId: targetStyle,
        collageProps: { ...activeScene.collageProps, bgTheme: preset.id },
        doodleProps: { ...activeScene.doodleProps, bgTheme: preset.id },
        comicProps: { ...activeScene.comicProps, bgTheme: preset.id },
      });
    }
  };

  const handleInjectAssetToScene = (asset: FacelessSceneAsset) => {
    if (!activeScene) return;
    clearProducedVideo();
    const existing = activeScene.injectedAssets ?? [];
    if (existing.some((x) => x.libraryId === asset.libraryId)) return;
    const nextAsset: FacelessSceneAsset = {
      ...asset,
      placement: existing.length % 2 === 0 ? "left" : "right",
    };
    updateActiveScene({
      injectedAssets: [...existing.slice(0, 5), nextAsset],
    });
  };

  const handleRemoveSceneAsset = (assetId: string) => {
    if (!activeScene) return;
    clearProducedVideo();
    updateActiveScene({
      injectedAssets: (activeScene.injectedAssets ?? []).filter((a) => a.id !== assetId),
    });
  };

  const handleAiAutoFillAssets = async (applyAllScenes: boolean) => {
    const targets = applyAllScenes ? scenes : activeScene ? [activeScene] : [];
    if (!targets.length || isAutoMatchingAssets) return;
    setIsAutoMatchingAssets(true);
    clearProducedVideo();
    try {
      const resp = await fetch("/api/faceless/smart-assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          outputLang,
          scenes: targets.map((s) => ({
            id: s.id,
            headline: s.headline,
            hookText: s.hookText,
            narration: s.narration,
            keywords: s.keywords,
          })),
        }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as {
          scenes?: Array<{ id: string; assets: FacelessSceneAsset[] }>;
        };
        if (Array.isArray(data.scenes)) {
          setScenes((prev) =>
            prev.map((sc) => {
              const hit = data.scenes?.find((r) => r.id === sc.id);
              if (!hit) return sc;
              const resolved =
                hit.assets.length > 0
                  ? hit.assets
                  : matchStoryAssetsLocally(`${sc.headline} ${sc.hookText} ${sc.narration}`, 3);
              return { ...sc, injectedAssets: resolved };
            })
          );
          return;
        }
      }
      // Local fallback if API unreachable
      setScenes((prev) =>
        prev.map((sc, idx) => {
          if (!applyAllScenes && idx !== activeSceneIdx) return sc;
          return {
            ...sc,
            injectedAssets: matchStoryAssetsLocally(
              `${sc.headline} ${sc.hookText} ${sc.narration}`,
              3
            ),
          };
        })
      );
    } catch {
      setScenes((prev) =>
        prev.map((sc, idx) => {
          if (!applyAllScenes && idx !== activeSceneIdx) return sc;
          return {
            ...sc,
            injectedAssets: matchStoryAssetsLocally(
              `${sc.headline} ${sc.hookText} ${sc.narration}`,
              3
            ),
          };
        })
      );
    } finally {
      setIsAutoMatchingAssets(false);
    }
  };

  const clearProducedVideo = () => {
    if (producedUrlRef.current) {
      URL.revokeObjectURL(producedUrlRef.current);
      producedUrlRef.current = null;
    }
    setProducedVideo(null);
    setMp4Error(null);
  };

  const updateActiveScene = (patch: Partial<FacelessScene>) => {
    clearProducedVideo();
    setScenes((prev) =>
      prev.map((sc, idx) => (idx === activeSceneIdx ? { ...sc, ...patch } : sc))
    );
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { w, h } = getCanvasDims(aspect);
    canvas.width = w;
    canvas.height = h;
  }, [aspect]);

  // 60fps Live Multi-Style Render Loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let uiAccum = 0;

    const resolveFrame = (tSec: number, list: FacelessScene[]) => {
      const total = Math.max(0.5, list.reduce((s, sc) => s + Math.max(0.5, sc.durationSec), 0));
      const wrapped = ((tSec % total) + total) % total;
      let cursor = 0;
      for (let i = 0; i < list.length; i++) {
        const sc = list[i];
        const dur = Math.max(0.5, sc.durationSec);
        if (wrapped < cursor + dur || i === list.length - 1) {
          const localSec = clampNum(wrapped - cursor, 0, dur);
          const leadIn = sc.audioLeadInSec ?? 0.25;
          const audioDur = sc.audioDurationSec ?? dur - 0.5;
          const voiceTimeSec = Math.max(0, localSec - leadIn);
          const isSpeaking = localSec >= leadIn && localSec <= leadIn + audioDur;
          const fadeEdge = Math.min(0.24, dur * 0.12);
          const fade = list.length > 1 && localSec < fadeEdge ? 1 - localSec / fadeEdge : 0;
          return { idx: i, scene: sc, localNorm: localSec / dur, voiceTimeSec, isSpeaking, fade };
        }
        cursor += dur;
      }
      return { idx: 0, scene: list[0], localNorm: 0, voiceTimeSec: 0, isSpeaking: false, fade: 0 };
    };

    const clampNum = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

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

      if (resolved.scene.styleId === "threejs_roblox_3d") {
        getThreeEngine().renderFrame({
          displayCanvas: canvas,
          width: canvas.width,
          height: canvas.height,
          scene: resolved.scene,
          tNorm: resolved.localNorm,
          elapsedSec: now / 1000,
          isRtl: isRtlRef.current,
          isSpeaking: playRef.current && resolved.isSpeaking,
          voiceTimeSec: resolved.voiceTimeSec,
          orbitOffset: orbitOffsetRef.current,
        });
        return;
      }

      renderFaceless2DFrame({
        ctx,
        width: canvas.width,
        height: canvas.height,
        scene: resolved.scene,
        tNorm: resolved.localNorm,
        isRtl: isRtlRef.current,
        isSpeaking: playRef.current && resolved.isSpeaking,
        voiceTimeSec: resolved.voiceTimeSec,
        transitionFade: playRef.current ? resolved.fade : 0,
      });
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleSelectStyle = (id: FacelessStyleId) => {
    clearProducedVideo();
    setStyleMode(id);
    if (activeScene) {
      const meta = FACELESS_STYLE_CATALOG.find((s) => s.id === id);
      updateActiveScene({
        styleId: id,
        accentColor: meta?.accentHex ?? activeScene.accentColor,
      });
    }
  };

  const handleApplyAllScenesStyle = (id: FacelessStyleId) => {
    clearProducedVideo();
    setStyleMode(id);
    const meta = FACELESS_STYLE_CATALOG.find((s) => s.id === id);
    setScenes((prev) =>
      prev.map((sc) => ({
        ...sc,
        styleId: id,
        accentColor: meta?.accentHex ?? sc.accentColor,
      }))
    );
  };

  const handleSelectGraphicType = (gt: GraphicLookType) => {
    clearProducedVideo();
    setGraphicType(gt);
    if (activeScene) {
      updateActiveScene({ graphicType: gt });
    }
  };

  const handleApplyAllScenesGraphicType = (gt: GraphicLookType) => {
    clearProducedVideo();
    setGraphicType(gt);
    setScenes((prev) => prev.map((sc) => ({ ...sc, graphicType: gt })));
  };

  const handleApplyTemplate = (tpl: FacelessTemplateItem) => {
    clearProducedVideo();
    setStyleMode(tpl.styleId);
    if (tpl.scenes[0]?.graphicType) setGraphicType(tpl.scenes[0].graphicType);
    const cloned = tpl.scenes.map((sc) => ({ ...sc, id: `${sc.id}-${Date.now()}` }));
    setScenes(cloned);
    scenesRef.current = cloned;
    setActiveSceneIdx(0);
    activeIdxRef.current = 0;
    timelineSecRef.current = 0;
    setTimelineSec(0);
    setIsPlaying(true);
    playRef.current = true;
    syncedSigRef.current = "";
    syncedScheduleRef.current = [];
    setSyncedCount(0);
  };

  const handleApplyScenario = (scenario: MegaScenario) => {
    const nextScenes = buildScenesFromScenario(scenario, isAr);
    if (!nextScenes.length) return;
    clearProducedVideo();
    mixerRef.current?.stopTimeline();
    setStyleMode(scenario.mode === "trio_mix" ? "auto_mix" : scenario.mode);
    setScenes(nextScenes);
    scenesRef.current = nextScenes;
    setActiveSceneIdx(0);
    activeIdxRef.current = 0;
    timelineSecRef.current = 0;
    setTimelineSec(0);
    syncedSigRef.current = "";
    syncedScheduleRef.current = [];
    setSyncedCount(0);
    setIsPlaying(true);
    playRef.current = true;
  };

  const handleAppendScenario = (scenario: MegaScenario) => {
    const built = buildScenesFromScenario(scenario, isAr);
    if (!built.length) return;
    clearProducedVideo();
    const startIdx = scenesRef.current.length;
    const renumbered = built.map((s, i) => ({ ...s, sceneNumber: startIdx + i + 1 }));
    const next = [...scenesRef.current, ...renumbered];
    setScenes(next);
    scenesRef.current = next;
    setActiveSceneIdx(startIdx);
    activeIdxRef.current = startIdx;
    syncedSigRef.current = "";
    syncedScheduleRef.current = [];
    setSyncedCount(0);
  };

  const handleApplySceneTemplate = (tpl: MegaSceneTemplate) => {
    if (!activeScene) return;
    clearProducedVideo();
    mixerRef.current?.stopTimeline();
    const built = buildSceneFromTemplate(tpl, isAr, activeSceneIdx + 1);
    const next = scenesRef.current.map((s, i) => (i === activeSceneIdx ? built : s));
    setScenes(next);
    scenesRef.current = next;
    syncedSigRef.current = "";
    syncedScheduleRef.current = [];
    setSyncedCount(0);
  };

  const handleInsertSceneTemplate = (tpl: MegaSceneTemplate) => {
    clearProducedVideo();
    const nextIdx = scenesRef.current.length;
    const built = buildSceneFromTemplate(tpl, isAr, nextIdx + 1);
    const next = [...scenesRef.current, built];
    setScenes(next);
    scenesRef.current = next;
    setActiveSceneIdx(nextIdx);
    activeIdxRef.current = nextIdx;
    syncedSigRef.current = "";
    syncedScheduleRef.current = [];
    setSyncedCount(0);
  };

  const handleGenerate = async () => {
    if (sourceType === "topic" && !topic.trim()) {
      setGenError(isAr ? "يرجى كتابة موضوع الفيديو أولاً." : "Please enter a video topic first.");
      return;
    }
    if (sourceType === "paste" && !pastedText.trim()) {
      setGenError(isAr ? "يرجى لصق النص أولاً." : "Please paste your script text first.");
      return;
    }
    if (sourceType === "youtube" && !youtubeUrl.trim()) {
      setGenError(isAr ? "يرجى إدخال رابط يوتيوب أولاً." : "Please enter a YouTube URL first.");
      return;
    }

    setGenError(null);
    setIsGenerating(true);
    clearProducedVideo();
    // Unlock Web Audio synchronously inside user click so voiceover plays automatically after generation
    getMixer().ensureContext();

    try {
      const resp = await fetch("/api/faceless/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceType,
          topic: topic.trim(),
          pastedText: pastedText.trim(),
          youtubeUrl: youtubeUrl.trim(),
          styleMode,
          graphicType,
          outputLang,
          sceneCount,
          targetDurationSec,
          aspect,
        }),
      });
      const data = (await resp.json()) as FacelessGenerateResponse & { error?: string };
      if (!resp.ok || data.error || !Array.isArray(data.scenes) || data.scenes.length === 0) {
        throw new Error(data.error || "Failed to generate scenes");
      }

      setScenes(data.scenes);
      scenesRef.current = data.scenes;
      setActiveSceneIdx(0);
      activeIdxRef.current = 0;
      timelineSecRef.current = 0;
      setTimelineSec(0);
      syncedSigRef.current = "";
      syncedClipsRef.current = [];
      syncedScheduleRef.current = [];
      setSyncedCount(0);

      if (voiceRef.current) {
        await syncAllVoices(data.scenes, true);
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

  const getExpectedAudioSig = (list: FacelessScene[]) =>
    `${voiceId}|${voiceRate}|${voicePitchHz}|${outputLang}|${list.map((s) => s.narration).join("||")}`;

  const syncAllVoices = async (overrideScenes?: FacelessScene[], autoPlay = false, startAtSec = 0) => {
    const list = overrideScenes ?? scenesRef.current;
    if (!list.length) return null;
    setIsSyncingAudio(true);
    try {
      const mixer = getMixer();
      const ctx = await mixer.ensureRunning();
      mixer.setVolumes(voiceVolume, musicVolume);
      const clips: Array<StoryVoiceClip | null> = [];
      for (const sc of list) {
        const clip = sc.narration.trim()
          ? await mixer.fetchSyncedClip(sc.narration, outputLang, voiceId, voiceRate, voicePitchHz)
          : null;
        clips.push(clip);
      }
      const okCount = clips.filter(Boolean).length;
      let cursor = 0;
      const schedule: SyncedScheduleEntry[] = [];
      const updated = list.map((sc, idx) => {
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
      syncedSigRef.current = getExpectedAudioSig(updated);
      setSyncedCount(okCount);
      setScenes(updated);
      scenesRef.current = updated;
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
      return { scenes: updated, schedule };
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
    const targetStyle: FacelessStyleId =
      styleMode === "auto_mix"
        ? activeScene?.styleId ?? "motion_collage"
        : styleMode;
    const sc = createDefaultSceneForStyle(targetStyle, isAr, scenes.length);
    const next = [...scenes, sc];
    setScenes(next);
    setActiveSceneIdx(next.length - 1);
  };

  const handleDuplicateScene = () => {
    if (!activeScene) return;
    clearProducedVideo();
    const copy: FacelessScene = {
      ...activeScene,
      id: `fl-sc-${Date.now()}`,
      sceneNumber: scenes.length + 1,
      keywords: [...activeScene.keywords],
      collageProps: { ...activeScene.collageProps, cardTitles: [...activeScene.collageProps.cardTitles] },
      doodleProps: { ...activeScene.doodleProps },
      comicProps: { ...activeScene.comicProps },
      kineticProps: { ...activeScene.kineticProps },
      threeDProps: { ...activeScene.threeDProps },
      injectedAssets: activeScene.injectedAssets ? activeScene.injectedAssets.map((a) => ({ ...a })) : [],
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
    const next = scenes
      .filter((_, i) => i !== activeSceneIdx)
      .map((s, i) => ({ ...s, sceneNumber: i + 1 }));
    setScenes(next);
    setActiveSceneIdx(Math.max(0, Math.min(activeSceneIdx, next.length - 1)));
  };

  const handleCapture = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    onCaptureFrame(
      dataUrl,
      {
        position: [0, 3, 8],
        target: [0, 1, 0],
        fovDeg: 45,
        azimuthDeg: 0,
        elevationDeg: 18,
        lightingPreset: "obsidian",
      },
      activeScene?.headline || "Faceless Video Frame"
    );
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
          title: `faceless_studio_${Date.now()}`,
        });
        isRecordingRef.current = false;
        setIsRecording(false);
        mixer.stopTimeline();
        mixer.stopMusic();
      };
      rec.start();
      window.setTimeout(() => {
        if (rec.state === "recording") rec.stop();
      }, Math.round((total + 0.15) * 1000));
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
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({ error: "MP4 export failed" }));
        throw new Error(err.error || "MP4 export failed");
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
    const payload = { aspect, styleMode, scenes };
    downloadBlob(
      `faceless_5styles_${Date.now()}.json`,
      new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })
    );
  };

  const currentStyleMeta =
    FACELESS_STYLE_CATALOG.find((s) => s.id === activeScene?.styleId) ?? FACELESS_STYLE_CATALOG[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-2 sm:p-4"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="w-full max-w-[1580px] h-[94vh] bg-[#0B0F17] border border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* TOP BAR: Clean 3-zone structure */}
        <header className="h-14 px-4 border-b border-slate-800 bg-[#101520] flex items-center justify-between gap-6 shrink-0">
          <h2 className="text-sm font-bold text-white whitespace-nowrap shrink-0">
            {isAr ? "استوديو الأنماط الخمسة" : "5 Styles Video Studio"}
          </h2>

          {/* Direct 5-Style Switcher */}
          <nav className="hidden xl:flex items-center gap-1 p-1 rounded-lg bg-[#090D16] border border-slate-800">
            {FACELESS_STYLE_CATALOG.map((st) => {
              const active = activeScene?.styleId === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleSelectStyle(st.id)}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? "bg-slate-800 text-white border border-slate-600"
                      : "text-slate-400 hover:text-white border border-transparent"
                  }`}
                >
                  {isAr ? st.ar : st.en}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:flex items-center bg-[#090D16] border border-slate-800 rounded-md p-0.5">
              {(["16:9", "9:16", "1:1"] as AspectOption[]).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => {
                    clearProducedVideo();
                    setAspect(a);
                  }}
                  className={`px-2 py-1 rounded text-[10.5px] font-medium tabular-nums ${
                    aspect === a ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleCapture}
              className="p-2 rounded-md bg-slate-800 border border-slate-700 text-slate-200 hover:text-white"
              title={isAr ? "التقاط إطار" : "Capture Frame"}
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => void handleProduceVideo()}
              disabled={isRecording || isSyncingAudio || isExportingMp4}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white text-xs font-semibold whitespace-nowrap shrink-0"
            >
              {isRecording || isSyncingAudio ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Film className="w-3.5 h-3.5" />
              )}
              <span>
                {isSyncingAudio
                  ? isAr
                    ? "مزامنة الصوت..."
                    : "Syncing Audio..."
                  : isRecording
                  ? isAr
                    ? "جارٍ التسجيل..."
                    : "Recording..."
                  : isAr
                  ? "إنتاج الفيديو"
                  : "Produce Video"}
              </span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* BODY */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
          {/* LEFT PANEL */}
          <aside className="w-full lg:w-[330px] border-b lg:border-b-0 lg:border-e border-slate-800 bg-[#101520] flex flex-col min-h-0 shrink-0">
            <div className="grid grid-cols-2 gap-1 p-2.5 border-b border-slate-800 shrink-0">
              {(
                [
                  { id: "create", ar: "الأنماط والذكاء", en: "Styles & AI", icon: Wand2 },
                  { id: "library", ar: "المكتبة الضخمة", en: "Mega Library", icon: Library },
                  { id: "templates", ar: "السيناريوهات والمشاهد", en: "Scenarios & Scenes", icon: Layers },
                  { id: "audio", ar: "الصوت والموسيقى", en: "Audio", icon: Volume2 },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = leftTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLeftTab(tab.id)}
                    className={`flex items-center justify-center gap-1 py-1.5 rounded-md text-[11px] font-semibold border transition-colors ${
                      active
                        ? "bg-slate-800 border-slate-600 text-white"
                        : "bg-[#0B0F17] border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{isAr ? tab.ar : tab.en}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
              {leftTab === "create" && (
                <>
                  {/* Exact 5 Video Styles Selector */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-200">
                        {isAr ? "اختيار الستايل الدقيق" : "Video Animation Style"}
                      </span>
                      {activeScene && (
                        <button
                          type="button"
                          onClick={() => handleApplyAllScenesStyle(activeScene.styleId)}
                          className="text-[10.5px] text-amber-400 hover:text-amber-300 font-medium"
                        >
                          {isAr ? "تطبيق على كل المشاهد" : "Apply to All"}
                        </button>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      {FACELESS_STYLE_CATALOG.map((st, idx) => {
                        const active = activeScene?.styleId === st.id;
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => handleSelectStyle(st.id)}
                            className={`w-full text-start p-2.5 rounded-lg border transition-colors ${
                              active
                                ? "bg-slate-800/90 border-amber-500/70 text-white"
                                : "bg-[#0B0F17] border-slate-800 text-slate-300 hover:border-slate-700"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold">
                                0{idx + 1}. {isAr ? st.ar : st.en}
                              </span>
                              <span
                                className="w-2.5 h-2.5 rounded-sm shrink-0"
                                style={{ backgroundColor: st.accentHex }}
                              />
                            </div>
                            <p className="text-[10.5px] text-slate-400 mt-1">
                              {isAr ? st.nicheAr : st.nicheEn}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Graphic Type (نوع الجرافيك) Selector */}
                  <div className="pt-3 border-t border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-200">
                        {isAr ? "نوع الجرافيك (Look)" : "Graphic Look"}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleApplyAllScenesGraphicType(activeScene?.graphicType ?? graphicType)
                        }
                        className="text-[10.5px] text-amber-400 hover:text-amber-300 font-medium"
                      >
                        {isAr ? "تطبيق على الكل" : "Apply All"}
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {GRAPHIC_LOOK_OPTIONS.map((g) => {
                        const active = (activeScene?.graphicType ?? graphicType) === g.id;
                        return (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => handleSelectGraphicType(g.id)}
                            className={`text-start p-2 rounded-md border text-[10.5px] transition-colors ${
                              active
                                ? "bg-slate-800 border-amber-500/70 text-white"
                                : "bg-[#0B0F17] border-slate-800 text-slate-400 hover:text-slate-200"
                            }`}
                          >
                            <div className="font-semibold truncate">{isAr ? g.ar : g.en}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* AI Generator Section */}
                  <div className="pt-3 border-t border-slate-800 space-y-2.5">
                    <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>{isAr ? "مولد المشاهد بالذكاء الاصطناعي" : "AI Scene Script Director"}</span>
                    </div>

                    <div className="grid grid-cols-3 gap-1">
                      {(
                        [
                          { id: "topic", ar: "موضوع", en: "Topic" },
                          { id: "paste", ar: "نص / مقال", en: "Script" },
                          { id: "youtube", ar: "يوتيوب", en: "YouTube" },
                        ] as const
                      ).map((src) => (
                        <button
                          key={src.id}
                          type="button"
                          onClick={() => setSourceType(src.id)}
                          className={`py-1.5 rounded text-[10.5px] font-medium border ${
                            sourceType === src.id
                              ? "bg-slate-800 border-amber-500/60 text-white"
                              : "bg-[#0B0F17] border-slate-800 text-slate-400"
                          }`}
                        >
                          {isAr ? src.ar : src.en}
                        </button>
                      ))}
                    </div>

                    {sourceType === "topic" && (
                      <textarea
                        rows={3}
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder={
                          isAr
                            ? "مثال: قصة الأسطول الأصفر، أو شرح الفائدة المركبة..."
                            : "e.g. Yellow Fleet Suez Canal history, or compound interest..."
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded-md px-2.5 py-2 text-xs text-white placeholder-slate-500 resize-none"
                      />
                    )}
                    {sourceType === "paste" && (
                      <textarea
                        rows={4}
                        value={pastedText}
                        onChange={(e) => setPastedText(e.target.value)}
                        placeholder={isAr ? "ألصق السكربت أو المقال هنا..." : "Paste article or script text..."}
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded-md px-2.5 py-2 text-xs text-white placeholder-slate-500 resize-none"
                      />
                    )}
                    {sourceType === "youtube" && (
                      <input
                        value={youtubeUrl}
                        onChange={(e) => setYoutubeUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded-md px-2.5 py-2 text-xs text-white placeholder-slate-500"
                      />
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] text-slate-400 mb-1">
                          {isAr ? "وضع التوليد" : "Generation Mode"}
                        </label>
                        <select
                          value={styleMode}
                          onChange={(e) =>
                            setStyleMode(e.target.value as FacelessStyleId | "auto_mix")
                          }
                          className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-[11px] text-white"
                        >
                          {FACELESS_STYLE_CATALOG.map((st) => (
                            <option key={st.id} value={st.id}>
                              {isAr ? st.ar : st.en}
                            </option>
                          ))}
                          <option value="auto_mix">
                            {isAr ? "دمج ذكي (خطاف 3D أول 5 ثوانٍ)" : "Smart Mix (3D 5s Hook First)"}
                          </option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 mb-1">
                          {isAr ? "لغة الإخراج" : "Output Language"}
                        </label>
                        <select
                          value={outputLang}
                          onChange={(e) => {
                            const nextLang = e.target.value as StoryLanguage;
                            setOutputLang(nextLang);
                            setVoiceId(getDefaultVoiceForLang(nextLang));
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
                        <label className="block text-[10px] text-slate-400 mb-1">
                          {isAr ? "عدد المشاهد" : "Scene Count"}
                        </label>
                        <select
                          value={sceneCount}
                          onChange={(e) => setSceneCount(Number(e.target.value))}
                          className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-[11px] text-white tabular-nums"
                        >
                          {[2, 3, 4, 5, 6, 8].map((n) => (
                            <option key={n} value={n}>
                              {n} {isAr ? "مشاهد" : "scenes"}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 mb-1">
                          {isAr ? "المدة المستهدفة" : "Duration"}
                        </label>
                        <select
                          value={targetDurationSec}
                          onChange={(e) => setTargetDurationSec(Number(e.target.value))}
                          className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-[11px] text-white tabular-nums"
                        >
                          {TARGET_DURATION_PRESETS.map((p) => (
                            <option key={p.sec} value={p.sec}>
                              {isAr ? p.ar : p.en}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {genError && (
                      <div className="text-[11px] text-red-300 bg-red-950/50 border border-red-500/40 rounded px-2.5 py-1.5">
                        {genError}
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={() => void handleGenerate()}
                      className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white text-xs font-semibold"
                    >
                      {isGenerating ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Wand2 className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isGenerating
                          ? isAr
                            ? "جارٍ التوليد..."
                            : "Generating..."
                          : isAr
                          ? "توليد الفيديو بالكامل"
                          : "Generate Video Scenes"}
                      </span>
                    </button>
                  </div>
                </>
              )}

              {leftTab === "library" && (
                <div className="space-y-3">
                  {/* AI Story Auto-Add Banner */}
                  <div className="p-2.5 rounded-lg bg-amber-950/30 border border-amber-500/40 space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-amber-200">
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        {isAr ? "ذكاء استخراج العناصر حسب القصة" : "AI Story Asset Auto-Injector"}
                      </span>
                    </div>
                    <p className="text-[10.5px] text-slate-300 leading-relaxed">
                      {isAr
                        ? `يقرأ نص المشهد ويضيف الأعلام والعملات والمؤشرات والأشياء والشخصيات (+${totalPeopleDb} شخصية) تلقائياً حسب الستايل.`
                        : `Reads script scenes & auto-injects flags, currencies, KPIs, objects, and portraits (${totalPeopleDb}+ figures) styled to the scene.`}
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        disabled={isAutoMatchingAssets}
                        onClick={() => void handleAiAutoFillAssets(false)}
                        className="flex items-center justify-center gap-1 py-1.5 px-2 rounded bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-semibold disabled:opacity-50"
                      >
                        {isAutoMatchingAssets ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Sparkles className="w-3 h-3" />
                        )}
                        <span>{isAr ? "للمشهد الحالي" : "Current Scene"}</span>
                      </button>
                      <button
                        type="button"
                        disabled={isAutoMatchingAssets}
                        onClick={() => void handleAiAutoFillAssets(true)}
                        className="flex items-center justify-center gap-1 py-1.5 px-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white text-[11px] font-semibold disabled:opacity-50"
                      >
                        <span>{isAr ? "لكل المشاهد" : "All Scenes"}</span>
                      </button>
                    </div>
                  </div>

                  {/* Search Input */}
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute top-2.5 start-2.5 pointer-events-none" />
                    <input
                      value={assetSearch}
                      onChange={(e) => setAssetSearch(e.target.value)}
                      placeholder={
                        isAr
                          ? "ابحث: أعلام، عملات، ميسي، ابن سينا، تفاح، بيتكوين..."
                          : "Search flags, currencies, Messi, Bitcoin, Apple..."
                      }
                      className="w-full bg-[#0B0F17] border border-slate-700 rounded-md ps-8 pe-2.5 py-1.5 text-xs text-white placeholder-slate-500"
                    />
                  </div>

                  {/* Quick Filter Pills for Motion Collage & Doodle Mega Library */}
                  <div className="flex flex-wrap gap-1">
                    {(
                      [
                        { id: "collage_doodle_bgs", ar: "خلفيات (72)", en: "Backgrounds (72)" },
                        { id: "collage_doodle_chars", ar: "شخصيات (80)", en: "Characters (80)" },
                        { id: "collage_doodle_objects", ar: "أشياء (100)", en: "Objects (100)" },
                        { id: "collage_doodle_icons", ar: "أيقونات وSFX (100)", en: "Icons & SFX (100)" },
                        { id: "all", ar: "الكل (+450)", en: "All (+450)" },
                      ] as const
                    ).map((pill) => {
                      const active = assetCategory === pill.id;
                      return (
                        <button
                          key={pill.id}
                          type="button"
                          onClick={() => setAssetCategory(pill.id)}
                          className={`px-2 py-1 rounded text-[10px] font-semibold border transition-colors ${
                            active
                              ? "bg-amber-600 border-amber-400 text-white"
                              : "bg-[#0B0F17] border-slate-800 text-slate-300 hover:border-slate-600"
                          }`}
                        >
                          {isAr ? pill.ar : pill.en}
                        </button>
                      );
                    })}
                  </div>

                  {/* Category Selector */}
                  <select
                    value={assetCategory}
                    onChange={(e) =>
                      setAssetCategory(e.target.value as "all" | FacelessLibraryCategoryId)
                    }
                    className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value="all">
                      {isAr
                        ? `كل المكتبات (${MEGA_FACELESS_ASSET_CATALOG.length + MEGA_BACKGROUND_PRESETS.length}+ & ${totalPeopleDb}+ شخصية)`
                        : `All Libraries (${MEGA_FACELESS_ASSET_CATALOG.length + MEGA_BACKGROUND_PRESETS.length}+ & ${totalPeopleDb}+ Figures)`}
                    </option>
                    {FACELESS_ASSET_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {isAr ? cat.ar : cat.en}
                      </option>
                    ))}
                  </select>

                  {/* 32 Backgrounds Visual Swatch Grid (Motion Collage & Doodle Animation) */}
                  {(assetCategory === "collage_doodle_bgs" || assetCategory === "all") &&
                    filteredBackgroundPresets.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[10.5px] font-semibold text-amber-300">
                          <span>
                            {isAr
                              ? `مكتبة الخلفيات (${filteredBackgroundPresets.length})`
                              : `Backgrounds Library (${filteredBackgroundPresets.length})`}
                          </span>
                          {(activeScene?.collageProps.bgTheme ||
                            activeScene?.doodleProps.bgTheme ||
                            activeScene?.comicProps.bgTheme) && (
                            <button
                              type="button"
                              onClick={() =>
                                updateActiveScene({
                                  collageProps: { ...activeScene!.collageProps, bgTheme: undefined },
                                  doodleProps: { ...activeScene!.doodleProps, bgTheme: undefined },
                                  comicProps: { ...activeScene!.comicProps, bgTheme: undefined },
                                })
                              }
                              className="text-[9.5px] text-slate-400 hover:text-white underline"
                            >
                              {isAr ? "افتراضي" : "Reset"}
                            </button>
                          )}
                        </div>
                        <div
                          className={`grid grid-cols-2 gap-1.5 overflow-y-auto pe-0.5 ${
                            assetCategory === "collage_doodle_bgs" ? "max-h-[420px]" : "max-h-40"
                          }`}
                        >
                          {filteredBackgroundPresets.map((bg) => {
                            const activeBgId =
                              activeScene?.styleId === "doodle_animation"
                                ? activeScene.doodleProps.bgTheme
                                : activeScene?.styleId === "motion_comics"
                                ? activeScene.comicProps.bgTheme
                                : activeScene?.collageProps.bgTheme;
                            const isSelected = activeBgId === bg.id;
                            return (
                              <button
                                key={bg.id}
                                type="button"
                                onClick={() => handleApplyBackgroundPreset(bg)}
                                className={`flex flex-col gap-1 p-1.5 rounded-md border text-start transition-colors ${
                                  isSelected
                                    ? "bg-amber-950/50 border-amber-400 text-white"
                                    : "bg-[#0B0F17] border-slate-800 hover:border-slate-600 text-slate-200"
                                }`}
                              >
                                <div
                                  className="w-full h-9 rounded border border-white/15 relative overflow-hidden"
                                  style={{
                                    background: `radial-gradient(circle at 40% 40%, ${bg.bg1}, ${bg.bg2})`,
                                  }}
                                >
                                  <span
                                    className="absolute bottom-1 end-1 px-1 py-0.2 rounded text-[8px] font-bold"
                                    style={{ backgroundColor: bg.accent, color: "#fff" }}
                                  >
                                    {bg.target === "doodle_animation"
                                      ? isAr
                                        ? "دودل"
                                        : "Doodle"
                                      : bg.target === "motion_comics"
                                      ? isAr
                                        ? "كوميكس"
                                        : "Comic"
                                      : isAr
                                      ? "كولاج"
                                      : "Collage"}
                                  </span>
                                </div>
                                <span className="text-[10px] font-semibold truncate w-full">
                                  {isAr ? bg.ar : bg.en}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                  {/* 2,000+ People Database Live Search Results */}
                  {(assetCategory === "all" || assetCategory === "people_legends") &&
                    remotePeopleResults.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-[10.5px] font-semibold text-amber-300 flex items-center justify-between">
                          <span>
                            {isAr
                              ? `أرشيف الشخصيات (${totalPeopleDb}+ عالم، رياضي، موسيقي، سياسي)`
                              : `Famous Figures DB (${totalPeopleDb}+ entries)`}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pe-0.5">
                          {remotePeopleResults.slice(0, 16).map((person) => (
                            <button
                              key={person.id}
                              type="button"
                              onClick={() => handleInjectAssetToScene(person)}
                              className="flex items-center gap-2 p-1.5 rounded-md bg-[#0B0F17] border border-slate-800 hover:border-amber-500/60 text-start transition-colors"
                            >
                              {person.portraitUrl ? (
                                <img
                                  src={person.portraitUrl}
                                  alt={person.labelEn}
                                  className="w-7 h-7 rounded-full object-cover shrink-0 border border-slate-700"
                                />
                              ) : (
                                <span
                                  className="w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-[10px] font-bold text-white"
                                  style={{ backgroundColor: person.colorHex }}
                                >
                                  {(isAr ? person.labelAr : person.labelEn).slice(0, 2)}
                                </span>
                              )}
                              <div className="min-w-0">
                                <div className="text-[11px] font-semibold text-white truncate">
                                  {isAr ? person.labelAr : person.labelEn}
                                </div>
                                <div className="text-[9.5px] text-slate-400 truncate">
                                  {(isAr ? person.subtitleAr : person.subtitleEn) || ""}
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* Built-in Multi-Category Items */}
                  {assetCategory !== "collage_doodle_bgs" && (
                  <div className="space-y-1.5">
                    <div className="text-[10.5px] font-semibold text-slate-400">
                      {isAr
                        ? `عناصر المكتبة المتوافقة مع الستايل (${filteredCatalogItems.length})`
                        : `Library Assets (${filteredCatalogItems.length})`}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 max-h-[380px] overflow-y-auto pe-0.5">
                      {filteredCatalogItems.map((item) => {
                        const isAdded = (activeScene?.injectedAssets ?? []).some(
                          (x) => x.libraryId === item.id
                        );
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleInjectAssetToScene(catalogItemToSceneAsset(item))}
                            className={`flex items-center gap-2 p-2 rounded-md border text-start transition-colors ${
                              isAdded
                                ? "bg-amber-950/40 border-amber-500/70 text-white"
                                : "bg-[#0B0F17] border-slate-800 hover:border-slate-600 text-slate-200"
                            }`}
                          >
                            <span
                              className="w-7 h-7 rounded shrink-0 flex items-center justify-center text-[13px] font-bold text-white"
                              style={{ backgroundColor: item.accentHex || item.colorHex }}
                            >
                              {item.flagCode || item.symbol || item.labelEn.slice(0, 2)}
                            </span>
                            <div className="min-w-0">
                              <div className="text-[10.5px] font-semibold truncate">
                                {isAr ? item.labelAr : item.labelEn}
                              </div>
                              {(item.subtitleAr || item.metricValue) && (
                                <div className="text-[9px] text-slate-400 truncate">
                                  {item.metricValue || (isAr ? item.subtitleAr : item.subtitleEn)}
                                </div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  )}
                </div>
              )}

              {leftTab === "templates" && (
                <div className="space-y-3">
                  {/* Switch between Multi-Scene Scenarios (15) & Individual Scene Templates (54) */}
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-[#0B0F17] border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setLibraryViewMode("scenarios")}
                      className={`py-1.5 rounded text-[11px] font-semibold transition-colors ${
                        libraryViewMode === "scenarios"
                          ? "bg-amber-600 text-white"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {isAr ? `سيناريوهات (${MEGA_SCENARIOS_LIBRARY.length})` : `Scenarios (${MEGA_SCENARIOS_LIBRARY.length})`}
                    </button>
                    <button
                      type="button"
                      onClick={() => setLibraryViewMode("scenes")}
                      className={`py-1.5 rounded text-[11px] font-semibold transition-colors ${
                        libraryViewMode === "scenes"
                          ? "bg-amber-600 text-white"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {isAr ? `مكتبة المشاهد (${MEGA_SCENE_TEMPLATES.length})` : `Scenes (${MEGA_SCENE_TEMPLATES.length})`}
                    </button>
                  </div>

                  {/* Search */}
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute start-2.5 top-2" />
                    <input
                      value={scenarioSearch}
                      onChange={(e) => setScenarioSearch(e.target.value)}
                      placeholder={isAr ? "ابحث: أبولو، رعب، مال، ذكاء..." : "Search Apollo, horror, finance..."}
                      className="w-full bg-[#0B0F17] border border-slate-700 rounded-md ps-8 pe-2.5 py-1.5 text-xs text-white placeholder-slate-500"
                    />
                  </div>

                  {/* Style Filter Pills */}
                  <div className="flex flex-wrap gap-1">
                    {(
                      [
                        { id: "all", ar: "الكل", en: "All" },
                        { id: "motion_collage", ar: "كولاج", en: "Collage" },
                        { id: "doodle_animation", ar: "دودل", en: "Doodle" },
                        { id: "motion_comics", ar: "كوميكس", en: "Comics" },
                        ...(libraryViewMode === "scenarios"
                          ? [{ id: "trio_mix" as const, ar: "3 ستايلات", en: "3-Style Mix" }]
                          : []),
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setScenarioStyleFilter(f.id)}
                        className={`px-2 py-1 rounded text-[10px] font-semibold border transition-colors ${
                          scenarioStyleFilter === f.id
                            ? "bg-amber-600 border-amber-400 text-white"
                            : "bg-[#0B0F17] border-slate-800 text-slate-300 hover:border-slate-600"
                        }`}
                      >
                        {isAr ? f.ar : f.en}
                      </button>
                    ))}
                  </div>

                  {libraryViewMode === "scenarios" ? (
                    <div className="space-y-2">
                      {filteredScenarios.map((sn) => {
                        const modeLabel =
                          sn.mode === "motion_collage"
                            ? isAr ? "موشن كولاج" : "Collage"
                            : sn.mode === "doodle_animation"
                            ? isAr ? "دودل أنيميشن" : "Doodle"
                            : sn.mode === "motion_comics"
                            ? isAr ? "موشن كوميكس" : "Comics"
                            : isAr ? "مزيج 3 ستايلات" : "3-Style Mix";
                        return (
                          <div
                            key={sn.id}
                            className="p-2.5 rounded-lg bg-[#0B0F17] border border-slate-800 hover:border-amber-500/60 transition-colors space-y-1.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="text-xs font-semibold text-white leading-snug">
                                {isAr ? sn.titleAr : sn.titleEn}
                              </div>
                              <span
                                className="px-1.5 py-0.5 rounded text-[9px] font-bold text-white shrink-0"
                                style={{ backgroundColor: sn.badgeHex }}
                              >
                                {modeLabel}
                              </span>
                            </div>
                            <div className="text-[10.5px] text-slate-400 leading-relaxed">
                              {isAr ? sn.descAr : sn.descEn}
                            </div>
                            <div className="flex items-center gap-1.5 pt-1">
                              <button
                                type="button"
                                onClick={() => handleApplyScenario(sn)}
                                className="flex-1 py-1 px-2 rounded bg-amber-600 hover:bg-amber-500 text-white text-[10.5px] font-semibold transition-colors"
                              >
                                {isAr
                                  ? `تبديل المشاهد (${sn.sceneIds.length})`
                                  : `Replace (${sn.sceneIds.length})`}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAppendScenario(sn)}
                                className="py-1 px-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10.5px] font-semibold border border-slate-700"
                              >
                                {isAr ? "+ إضافة" : "+ Add"}
                              </button>
                            </div>
                          </div>
                        );
                      })}

                      {/* Classic 5 Reference Templates */}
                      <div className="pt-2 border-t border-slate-800 space-y-2">
                        <div className="text-[11px] font-semibold text-slate-400">
                          {isAr ? "القوالب المرجعية السريعة (5)" : "Reference Templates (5)"}
                        </div>
                        {FACELESS_TEMPLATES.map((tpl) => {
                          const meta = FACELESS_STYLE_CATALOG.find((s) => s.id === tpl.styleId);
                          return (
                            <button
                              key={tpl.id}
                              type="button"
                              onClick={() => handleApplyTemplate(tpl)}
                              className="w-full text-start p-2.5 rounded-lg bg-[#0B0F17] border border-slate-800 hover:border-amber-500/60 transition-colors space-y-0.5"
                            >
                              <div className="text-[11px] font-semibold text-white">
                                {isAr ? tpl.ar : tpl.en}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {isAr ? tpl.subAr : tpl.subEn}
                              </div>
                              <div className="text-[9.5px] text-slate-500 tabular-nums">
                                {isAr ? meta?.ar : meta?.en} · {tpl.scenes.length} {isAr ? "مشاهد" : "scenes"}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {filteredSceneTemplates.map((sc) => {
                        const badgeColor =
                          sc.styleId === "motion_collage"
                            ? "#ea580c"
                            : sc.styleId === "doodle_animation"
                            ? "#0284c7"
                            : "#dc2626";
                        const styleLbl =
                          sc.styleId === "motion_collage"
                            ? isAr ? "كولاج" : "Collage"
                            : sc.styleId === "doodle_animation"
                            ? isAr ? "دودل" : "Doodle"
                            : isAr ? "كوميكس" : "Comic";
                        return (
                          <div
                            key={sc.id}
                            className="p-2.5 rounded-lg bg-[#0B0F17] border border-slate-800 hover:border-amber-500/60 transition-colors space-y-1.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="text-[11.5px] font-semibold text-white truncate">
                                  {isAr ? sc.titleAr : sc.titleEn}
                                </div>
                                <div className="text-[10px] text-slate-400 truncate">
                                  {isAr ? sc.categoryAr : sc.categoryEn} · {sc.hookAr}
                                </div>
                              </div>
                              <span
                                className="px-1.5 py-0.5 rounded text-[9px] font-bold text-white shrink-0"
                                style={{ backgroundColor: badgeColor }}
                              >
                                {styleLbl}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleApplySceneTemplate(sc)}
                                className="flex-1 py-1 px-2 rounded bg-slate-800 hover:bg-amber-600 text-slate-100 text-[10px] font-semibold border border-slate-700 hover:border-amber-400 transition-colors"
                              >
                                {isAr ? "تطبيق على الحالي" : "Apply to Active"}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleInsertSceneTemplate(sc)}
                                className="py-1 px-2 rounded bg-amber-950/50 hover:bg-amber-800/60 text-amber-200 text-[10px] font-semibold border border-amber-500/40"
                              >
                                {isAr ? "+ مشهد جديد" : "+ New Scene"}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {leftTab === "audio" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-200">
                      {isAr ? "التعليق الصوتي العصبي" : "Neural Voiceover"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setVoiceOverEnabled((v) => !v)}
                      className={`px-2.5 py-1 rounded text-[11px] font-semibold border ${
                        voiceOverEnabled
                          ? "bg-emerald-950/60 border-emerald-500/60 text-emerald-200"
                          : "bg-slate-900 border-slate-700 text-slate-400"
                      }`}
                    >
                      {voiceOverEnabled ? (isAr ? "مفعّل" : "Active") : isAr ? "معطّل" : "Off"}
                    </button>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">
                      {isAr ? "المعلّق الصوتي" : "Narrator Voice"}
                    </label>
                    <select
                      value={voiceId}
                      onChange={(e) => setVoiceId(e.target.value)}
                      className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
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
                      <label className="block text-[10px] text-slate-400 mb-1 tabular-nums">
                        {isAr ? `السرعة: ${voiceRate.toFixed(2)}x` : `Rate: ${voiceRate.toFixed(2)}x`}
                      </label>
                      <input
                        type="range"
                        min={0.75}
                        max={1.35}
                        step={0.05}
                        value={voiceRate}
                        onChange={(e) => setVoiceRate(Number(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1 tabular-nums">
                        {isAr ? `النبرة: ${voicePitchHz}Hz` : `Pitch: ${voicePitchHz}Hz`}
                      </label>
                      <input
                        type="range"
                        min={-8}
                        max={8}
                        step={1}
                        value={voicePitchHz}
                        onChange={(e) => setVoicePitchHz(Number(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isSyncingAudio}
                    onClick={() => void syncAllVoices(undefined, true)}
                    className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    {isSyncingAudio ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                    )}
                    <span>
                      {isAr
                        ? `مزامنة الصوت (${syncedCount}/${scenes.length})`
                        : `Sync Voice (${syncedCount}/${scenes.length})`}
                    </span>
                  </button>

                  <div className="pt-3 border-t border-slate-800 space-y-2">
                    <label className="block text-xs font-semibold text-slate-200">
                      {isAr ? "الموسيقى التصويرية" : "Background Music"}
                    </label>
                    <select
                      value={musicMood}
                      onChange={(e) => setMusicMood(e.target.value as MusicMood)}
                      className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                    >
                      {MUSIC_MOODS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {isAr ? m.ar : m.en}
                        </option>
                      ))}
                    </select>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1 tabular-nums">
                        {isAr ? "مستوى الموسيقى" : "Music Volume"} · {Math.round(musicVolume * 100)}%
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={0.8}
                        step={0.04}
                        value={musicVolume}
                        onChange={(e) => setMusicVolume(Number(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* CENTER STAGE */}
          <main className="flex-1 min-w-0 flex flex-col bg-[#070A10] p-3 gap-2.5 overflow-hidden">
            {/* Viewport */}
            <div className="relative flex-1 min-h-0 flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-[#05070C] overflow-hidden p-1">
              <canvas
                ref={canvasRef}
                width={1280}
                height={720}
                onPointerDown={(e) => {
                  if (activeScene?.styleId !== "threejs_roblox_3d") return;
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
                  if (activeScene?.styleId !== "threejs_roblox_3d" || !dragRef.current.active) return;
                  const dx = e.clientX - dragRef.current.startX;
                  const dy = e.clientY - dragRef.current.startY;
                  if (Math.hypot(dx, dy) > 5) {
                    dragRef.current.moved = true;
                    orbitOffsetRef.current.yaw = Math.max(
                      -1.6,
                      Math.min(1.6, dragRef.current.baseYaw - dx * 0.0055)
                    );
                    orbitOffsetRef.current.pitch = Math.max(
                      -0.8,
                      Math.min(1.3, dragRef.current.basePitch + dy * 0.0045)
                    );
                  }
                }}
                onPointerUp={(e) => {
                  if (activeScene?.styleId !== "threejs_roblox_3d") return;
                  const wasClick = dragRef.current.active && !dragRef.current.moved;
                  dragRef.current.active = false;
                  if (wasClick && canvasRef.current && threeEngineRef.current) {
                    const rect = canvasRef.current.getBoundingClientRect();
                    const ndcX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
                    const ndcY = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
                    threeEngineRef.current.pokeAtNdc(ndcX, ndcY);
                  }
                }}
                onPointerLeave={() => {
                  dragRef.current.active = false;
                }}
                onWheel={(e) => {
                  if (activeScene?.styleId !== "threejs_roblox_3d") return;
                  orbitOffsetRef.current.zoom = Math.max(
                    -2.5,
                    Math.min(3.5, orbitOffsetRef.current.zoom + e.deltaY * 0.0025)
                  );
                }}
                className={`max-w-full max-h-full object-contain rounded-lg shadow-2xl ${
                  activeScene?.styleId === "threejs_roblox_3d" ? "cursor-pointer" : ""
                }`}
              />
              {activeScene?.styleId === "threejs_roblox_3d" && !producedVideo && (
                <div className="text-[10.5px] text-slate-400 pt-1 shrink-0">
                  {isAr
                    ? "مشهد Three.js 3D: اسحب لتدوير الكاميرا · انقر لقفز الشخصية · عجلة الفأرة للتقريب"
                    : "Three.js 3D Scene: Drag to orbit camera · Click to impulse jump · Scroll to zoom"}
                </div>
              )}

              {producedVideo && (
                <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center gap-3 p-4 z-20">
                  <div className="flex items-center gap-2 text-emerald-300 text-sm font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="tabular-nums">
                      {isAr
                        ? `تم إنتاج الفيديو (${producedVideo.durationSec.toFixed(1)} ث)`
                        : `Video Produced (${producedVideo.durationSec.toFixed(1)}s)`}
                    </span>
                  </div>
                  <video
                    src={producedVideo.url}
                    controls
                    className="max-h-[64%] max-w-full rounded-lg border border-slate-700"
                  />
                  {mp4Error && (
                    <div className="text-xs text-red-300 bg-red-950/60 px-3 py-1 rounded">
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
                      className="flex items-center gap-1.5 px-4 py-1.5 rounded-md bg-amber-600 hover:bg-amber-500 text-xs font-semibold text-white disabled:opacity-50"
                    >
                      {isExportingMp4 ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Film className="w-3.5 h-3.5" />
                      )}
                      <span>{isAr ? "تصدير MP4" : "Export MP4"}</span>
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

            {/* TRANSPORT BAR */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#101520] border border-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="flex items-center gap-1.5 px-3 py-1 rounded bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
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
                  title={isAr ? "إعادة" : "Restart"}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-mono tabular-nums text-slate-300 px-1.5">
                  {timelineSec.toFixed(1)}s / {totalDurationSec.toFixed(1)}s
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>{isAr ? currentStyleMeta.ar : currentStyleMeta.en}</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200 hover:text-white text-[11px]"
                >
                  <FileJson className="w-3 h-3" />
                  <span>JSON</span>
                </button>
              </div>
            </div>

            {/* SCENE TIMELINE STRIP */}
            <div className="rounded-lg bg-[#101520] border border-slate-800 p-2.5 space-y-2 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  {scenes.map((sc, i) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => handleSelectScene(i)}
                      className={`shrink-0 px-2.5 py-1 rounded-md border text-[11px] transition-colors flex items-center gap-1.5 ${
                        i === activeSceneIdx
                          ? "bg-slate-800 border-amber-500/70 text-white"
                          : "bg-[#0B0F17] border-slate-800 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <span className="font-bold text-amber-400 tabular-nums">{i + 1}</span>
                      <span className="max-w-[120px] truncate">{sc.headline}</span>
                      <span className="text-[10px] text-slate-400 font-mono tabular-nums">
                        {sc.durationSec.toFixed(0)}s
                      </span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleAddScene}
                    className="shrink-0 p-1.5 rounded-md bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700"
                    title={isAr ? "إضافة مشهد" : "Add Scene"}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleMoveScene(-1)}
                    disabled={activeSceneIdx === 0}
                    className="p-1.5 rounded bg-slate-800 text-slate-300 disabled:opacity-30 hover:text-white"
                  >
                    {isAr ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveScene(1)}
                    disabled={activeSceneIdx >= scenes.length - 1}
                    className="p-1.5 rounded bg-slate-800 text-slate-300 disabled:opacity-30 hover:text-white"
                  >
                    {isAr ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={handleDuplicateScene}
                    className="p-1.5 rounded bg-slate-800 text-slate-300 hover:text-white"
                    title={isAr ? "نسخ المشهد" : "Duplicate"}
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteScene}
                    disabled={scenes.length <= 1}
                    className="p-1.5 rounded bg-slate-800 text-rose-300 disabled:opacity-30 hover:bg-rose-950"
                    title={isAr ? "حذف المشهد" : "Delete"}
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {activeScene && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                  <input
                    value={activeScene.headline}
                    onChange={(e) => updateActiveScene({ headline: e.target.value })}
                    placeholder={isAr ? "العنوان الرئيسي" : "Headline"}
                    className="bg-[#0B0F17] border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                  />
                  <input
                    value={activeScene.hookText}
                    onChange={(e) => updateActiveScene({ hookText: e.target.value })}
                    placeholder={isAr ? "جملة الخطاف (Hook)" : "Hook line"}
                    className="bg-[#0B0F17] border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                  />
                  <input
                    value={activeScene.narration}
                    onChange={(e) => updateActiveScene({ narration: e.target.value })}
                    placeholder={isAr ? "النص الصوتي والترجمة" : "Voiceover narration & caption"}
                    className="md:col-span-2 bg-[#0B0F17] border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
              )}
            </div>
          </main>

          {/* RIGHT INSPECTOR */}
          <aside className="w-full lg:w-[300px] border-t lg:border-t-0 lg:border-s border-slate-800 bg-[#101520] overflow-y-auto p-3.5 space-y-3.5 shrink-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
              <span>{isAr ? "خصائص الستايل والمشهد" : "Style & Scene Inspector"}</span>
            </div>

            {activeScene && (
              <>
                <div className="space-y-2.5 pb-3 border-b border-slate-800">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">
                        {isAr ? "ستايل المشهد" : "Scene Style"}
                      </label>
                      <select
                        value={activeScene.styleId}
                        onChange={(e) => handleSelectStyle(e.target.value as FacelessStyleId)}
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-[11px] text-white"
                      >
                        {FACELESS_STYLE_CATALOG.map((st) => (
                          <option key={st.id} value={st.id}>
                            {isAr ? st.ar : st.en}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">
                        {isAr ? "نوع الجرافيك" : "Graphic Look"}
                      </label>
                      <select
                        value={activeScene.graphicType}
                        onChange={(e) => handleSelectGraphicType(e.target.value as GraphicLookType)}
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-[11px] text-white"
                      >
                        {GRAPHIC_LOOK_OPTIONS.map((g) => (
                          <option key={g.id} value={g.id}>
                            {isAr ? g.ar : g.en}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">
                        {isAr ? "حركة الكاميرا" : "Camera Move"}
                      </label>
                      <select
                        value={activeScene.cameraMove}
                        onChange={(e) =>
                          updateActiveScene({ cameraMove: e.target.value as FacelessCameraMove })
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-[11px] text-white"
                      >
                        <option value="parallax_drift">{isAr ? "بارالاكس ناعم" : "Parallax Drift"}</option>
                        <option value="zoom_in">{isAr ? "تقريب سينمائي" : "Zoom In"}</option>
                        <option value="pan_sweep">{isAr ? "مسح أفقي" : "Pan Sweep"}</option>
                        <option value="dutch_tilt">{isAr ? "ميل درامي" : "Dutch Tilt"}</option>
                        <option value="whip_cut">{isAr ? "قطع سريع" : "Whip Cut"}</option>
                        <option value="orbit_hook">{isAr ? "دوران 3D خطاف" : "3D Hook Orbit"}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">
                        {isAr ? "المدة (ث)" : "Duration (s)"}
                      </label>
                      <input
                        type="number"
                        min={2}
                        max={40}
                        step={0.5}
                        value={activeScene.durationSec}
                        onChange={(e) =>
                          updateActiveScene({
                            durationSec: Math.max(2, Number(e.target.value) || 5),
                          })
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white tabular-nums"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">
                      {isAr ? "شارة الرقم / التاريخ" : "Stat Badge"}
                    </label>
                    <input
                      value={activeScene.statBadge}
                      onChange={(e) => updateActiveScene({ statBadge: e.target.value })}
                      className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">
                      {isAr ? "الكلمات المفتاحية (مفصولة بفاصلة)" : "Keywords (comma separated)"}
                    </label>
                    <input
                      value={activeScene.keywords.join(", ")}
                      onChange={(e) =>
                        updateActiveScene({
                          keywords: e.target.value
                            .split(/[،,]/)
                            .map((w) => w.trim())
                            .filter(Boolean)
                            .slice(0, 4),
                        })
                      }
                      className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>

                {/* INJECTED SMART ASSETS STRIP IN INSPECTOR */}
                <div className="space-y-2 pb-3 border-b border-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-200">
                      {isAr ? "العناصر المضافة للمشهد" : "Scene Assets & Props"}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={isAutoMatchingAssets}
                        onClick={() => void handleAiAutoFillAssets(false)}
                        className="flex items-center gap-1 px-2 py-0.5 rounded bg-amber-600/90 hover:bg-amber-500 text-white text-[10px] font-semibold disabled:opacity-50"
                      >
                        <Sparkles className="w-2.5 h-2.5" />
                        <span>{isAr ? "تلقائي" : "AI Auto"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setLeftTab("library")}
                        className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200 hover:text-white text-[10px]"
                      >
                        {isAr ? "+ مكتبة" : "+ Library"}
                      </button>
                    </div>
                  </div>
                  {(activeScene.injectedAssets ?? []).length === 0 ? (
                    <div className="text-[10.5px] text-slate-400">
                      {isAr
                        ? "اضغط تلقائي أو افتح المكتبة الضخمة لإدراج أعلام، عملات، شخصيات أو مجسمات 3D."
                        : "Click AI Auto or open Mega Library to insert flags, coins, figures, or 3D props."}
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {(activeScene.injectedAssets ?? []).map((ast) => (
                        <div
                          key={ast.id}
                          className="flex items-center justify-between gap-2 px-2 py-1 rounded bg-[#0B0F17] border border-slate-800 text-[11px]"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              className="w-4 h-4 rounded shrink-0 flex items-center justify-center text-[8px] font-bold text-white"
                              style={{ backgroundColor: ast.colorHex }}
                            >
                              {ast.flagCode || ast.symbol || "*"}
                            </span>
                            <span className="truncate text-slate-200">
                              {isAr ? ast.labelAr : ast.labelEn}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveSceneAsset(ast.id)}
                            className="text-slate-500 hover:text-rose-400 shrink-0"
                            title={isAr ? "إزالة" : "Remove"}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* STYLE-SPECIFIC CONTROLS */}
                {activeScene.styleId === "motion_collage" && (
                  <div className="space-y-2.5">
                    <div className="text-xs font-semibold text-amber-300">
                      {isAr ? "إعدادات الموشن كولاج" : "Motion Collage Settings"}
                    </div>
                    <label className="flex items-center gap-2 text-xs text-slate-300">
                      <input
                        type="checkbox"
                        checked={activeScene.collageProps.useSunburst !== false}
                        onChange={(e) =>
                          updateActiveScene({
                            collageProps: { ...activeScene.collageProps, useSunburst: e.target.checked },
                          })
                        }
                        className="accent-amber-500"
                      />
                      <span>{isAr ? "أشعة شمسية + قصاصات جرائد" : "Sunburst + Newspapers"}</span>
                    </label>
                    <div className="grid grid-cols-2 gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setScenarioStyleFilter("motion_collage");
                          setLibraryViewMode("scenarios");
                          setLeftTab("templates");
                        }}
                        className="py-1 px-1.5 rounded bg-amber-600/80 hover:bg-amber-500 text-[10px] font-semibold text-white transition-colors"
                      >
                        {isAr ? "سيناريوهات كولاج" : "Collage Scenarios"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setScenarioStyleFilter("motion_collage");
                          setLibraryViewMode("scenes");
                          setLeftTab("templates");
                        }}
                        className="py-1 px-1.5 rounded bg-amber-900/60 hover:bg-amber-800 border border-amber-500/50 text-[10px] font-semibold text-amber-100 transition-colors"
                      >
                        {isAr ? "مشاهد (18)" : "Scenes (18)"}
                      </button>
                      {(
                        [
                          { id: "collage_doodle_bgs", ar: "خلفيات (72)", en: "BGs (72)" },
                          { id: "collage_doodle_chars", ar: "شخصيات (80)", en: "Chars (80)" },
                          { id: "collage_doodle_objects", ar: "أشياء (100)", en: "Objects (100)" },
                          { id: "collage_doodle_icons", ar: "أيقونات وSFX (100)", en: "Icons & SFX (100)" },
                        ] as const
                      ).map((q) => (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => {
                            setAssetCategory(q.id);
                            setLeftTab("library");
                          }}
                          className="py-1 px-1.5 rounded bg-amber-950/40 hover:bg-amber-900/50 border border-amber-500/40 text-[10px] font-semibold text-amber-200 transition-colors"
                        >
                          {isAr ? q.ar : q.en}
                        </button>
                      ))}
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">
                        {isAr ? "خامة الورق" : "Paper Texture"}
                      </label>
                      <select
                        value={activeScene.collageProps.paperTone}
                        onChange={(e) =>
                          updateActiveScene({
                            collageProps: {
                              ...activeScene.collageProps,
                              paperTone: e.target.value as "aged_newsprint" | "archival_sepia" | "editorial_slate",
                            },
                          })
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                      >
                        <option value="aged_newsprint">{isAr ? "جريدة قديمة" : "Aged Newsprint"}</option>
                        <option value="archival_sepia">{isAr ? "سيبيا أرشيفية" : "Archival Sepia"}</option>
                        <option value="editorial_slate">{isAr ? "ورق صحفي رمادي" : "Editorial Slate"}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">
                        {isAr ? "خلفية الكولاج (72 خلفية)" : "Collage Background (72)"}
                      </label>
                      <select
                        value={activeScene.collageProps.bgTheme || ""}
                        onChange={(e) =>
                          updateActiveScene({
                            collageProps: {
                              ...activeScene.collageProps,
                              bgTheme: e.target.value || undefined,
                            },
                          })
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                      >
                        <option value="">{isAr ? "افتراضي الستايل" : "Style Default"}</option>
                        {MEGA_BACKGROUND_PRESETS.map((bg) => (
                          <option key={bg.id} value={bg.id}>
                            {isAr ? bg.ar : bg.en}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">
                        {isAr ? "ختم الأرشيف" : "Archive Stamp"}
                      </label>
                      <input
                        value={activeScene.collageProps.stampText}
                        onChange={(e) =>
                          updateActiveScene({
                            collageProps: { ...activeScene.collageProps, stampText: e.target.value },
                          })
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">
                        {isAr ? "تسمية الجريدة / البولارويد" : "Headline / Polaroid"}
                      </label>
                      <input
                        value={activeScene.collageProps.polaroidCaption}
                        onChange={(e) =>
                          updateActiveScene({
                            collageProps: { ...activeScene.collageProps, polaroidCaption: e.target.value },
                          })
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                      />
                    </div>
                  </div>
                )}

                {activeScene.styleId === "doodle_animation" && (
                  <div className="space-y-2.5">
                    <div className="text-xs font-semibold text-sky-300">
                      {isAr ? "إعدادات الرسوم التخطيطية (Doodle)" : "Doodle Sketch Settings"}
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setScenarioStyleFilter("doodle_animation");
                          setLibraryViewMode("scenarios");
                          setLeftTab("templates");
                        }}
                        className="py-1 px-1.5 rounded bg-sky-600/80 hover:bg-sky-500 text-[10px] font-semibold text-white transition-colors"
                      >
                        {isAr ? "سيناريوهات دودل" : "Doodle Scenarios"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setScenarioStyleFilter("doodle_animation");
                          setLibraryViewMode("scenes");
                          setLeftTab("templates");
                        }}
                        className="py-1 px-1.5 rounded bg-sky-900/60 hover:bg-sky-800 border border-sky-500/50 text-[10px] font-semibold text-sky-100 transition-colors"
                      >
                        {isAr ? "مشاهد (18)" : "Scenes (18)"}
                      </button>
                      {(
                        [
                          { id: "collage_doodle_bgs", ar: "خلفيات (72)", en: "BGs (72)" },
                          { id: "collage_doodle_chars", ar: "شخصيات (80)", en: "Chars (80)" },
                          { id: "collage_doodle_objects", ar: "أشياء (100)", en: "Objects (100)" },
                          { id: "collage_doodle_icons", ar: "أيقونات وSFX (100)", en: "Icons & SFX (100)" },
                        ] as const
                      ).map((q) => (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => {
                            setAssetCategory(q.id);
                            setLeftTab("library");
                          }}
                          className="py-1 px-1.5 rounded bg-sky-950/40 hover:bg-sky-900/50 border border-sky-500/40 text-[10px] font-semibold text-sky-200 transition-colors"
                        >
                          {isAr ? q.ar : q.en}
                        </button>
                      ))}
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">
                        {isAr ? "الرسم التوضيحي اليدوي" : "Doodle Diagram"}
                      </label>
                      <select
                        value={activeScene.doodleProps.diagram}
                        onChange={(e) =>
                          updateActiveScene({
                            doodleProps: {
                              ...activeScene.doodleProps,
                              diagram: e.target.value as DoodleDiagramKind,
                            },
                          })
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                      >
                        <option value="space_earth_moon">{isAr ? "الأرض والرائد والقمر (DOODLE)" : "Earth, Astronaut & Moon"}</option>
                        <option value="doodle_studio">{isAr ? "استوديو التصوير الدودل" : "Doodle Photo Studio"}</option>
                        <option value="finance_chart">{isAr ? "مخطط مالي صاعد" : "Finance Growth Chart"}</option>
                        <option value="science_atom">{isAr ? "ذرة ومدارات علمية" : "Science Atom Orbit"}</option>
                        <option value="brain_idea">{isAr ? "مصباح فكرة" : "Idea Lightbulb"}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">
                        {isAr ? "اللوح / الدفتر" : "Surface"}
                      </label>
                      <select
                        value={activeScene.doodleProps.paperKind}
                        onChange={(e) =>
                          updateActiveScene({
                            doodleProps: {
                              ...activeScene.doodleProps,
                              paperKind: e.target.value as "notebook_lined" | "whiteboard_clean" | "dot_grid",
                            },
                          })
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                      >
                        <option value="dot_grid">{isAr ? "ورقة مربعات + مسطرة" : "Grid Paper + Ruler"}</option>
                        <option value="notebook_lined">{isAr ? "دفتر مسطر" : "Lined Notebook"}</option>
                        <option value="whiteboard_clean">{isAr ? "سبورة بيضاء" : "Whiteboard"}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">
                        {isAr ? "خلفية الدودل (72 خلفية)" : "Doodle Background (72)"}
                      </label>
                      <select
                        value={activeScene.doodleProps.bgTheme || ""}
                        onChange={(e) =>
                          updateActiveScene({
                            doodleProps: {
                              ...activeScene.doodleProps,
                              bgTheme: e.target.value || undefined,
                            },
                          })
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                      >
                        <option value="">{isAr ? "افتراضي الستايل" : "Style Default"}</option>
                        {MEGA_BACKGROUND_PRESETS.map((bg) => (
                          <option key={bg.id} value={bg.id}>
                            {isAr ? bg.ar : bg.en}
                          </option>
                        ))}
                      </select>
                    </div>
                    <label className="flex items-center gap-2 text-xs text-slate-300 pt-1">
                      <input
                        type="checkbox"
                        checked={activeScene.doodleProps.showCharacter}
                        onChange={(e) =>
                          updateActiveScene({
                            doodleProps: { ...activeScene.doodleProps, showCharacter: e.target.checked },
                          })
                        }
                        className="accent-sky-400"
                      />
                      <span>{isAr ? "إظهار شخصية الشرح اليدوية" : "Show Doodle Presenter"}</span>
                    </label>
                  </div>
                )}

                {activeScene.styleId === "motion_comics" && (
                  <div className="space-y-2.5">
                    <div className="text-xs font-semibold text-red-300">
                      {isAr ? "إعدادات القصص المصورة" : "Motion Comics Settings"}
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setScenarioStyleFilter("motion_comics");
                          setLibraryViewMode("scenarios");
                          setLeftTab("templates");
                        }}
                        className="py-1 px-1.5 rounded bg-red-600/80 hover:bg-red-500 text-[10px] font-semibold text-white transition-colors"
                      >
                        {isAr ? "سيناريوهات كوميكس" : "Comic Scenarios"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setScenarioStyleFilter("motion_comics");
                          setLibraryViewMode("scenes");
                          setLeftTab("templates");
                        }}
                        className="py-1 px-1.5 rounded bg-red-900/60 hover:bg-red-800 border border-red-500/50 text-[10px] font-semibold text-red-100 transition-colors"
                      >
                        {isAr ? "مشاهد (18)" : "Scenes (18)"}
                      </button>
                      {(
                        [
                          { id: "collage_doodle_bgs", ar: "خلفيات (72)", en: "BGs (72)" },
                          { id: "collage_doodle_chars", ar: "شخصيات (80)", en: "Chars (80)" },
                          { id: "collage_doodle_objects", ar: "أشياء (100)", en: "Objects (100)" },
                          { id: "collage_doodle_icons", ar: "أيقونات وSFX (100)", en: "Icons & SFX (100)" },
                        ] as const
                      ).map((q) => (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => {
                            setAssetCategory(q.id);
                            setLeftTab("library");
                          }}
                          className="py-1 px-1.5 rounded bg-red-950/40 hover:bg-red-900/50 border border-red-500/40 text-[10px] font-semibold text-red-200 transition-colors"
                        >
                          {isAr ? q.ar : q.en}
                        </button>
                      ))}
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">
                        {isAr ? "تخطيط الإطارات" : "Panel Layout"}
                      </label>
                      <select
                        value={activeScene.comicProps.layout}
                        onChange={(e) =>
                          updateActiveScene({
                            comicProps: {
                              ...activeScene.comicProps,
                              layout: e.target.value as ComicLayoutKind,
                            },
                          })
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                      >
                        <option value="triple_action">{isAr ? "العيون + زر الإطلاق + الصاروخ" : "Eyes + Button + Pad 5"}</option>
                        <option value="cards_showcase">{isAr ? "3 بطاقات (تشويق · مغامرات · رعب)" : "3 Genre Cards Showcase"}</option>
                        <option value="split_2">{isAr ? "مقسم لوحتين" : "Split 2-Panel"}</option>
                        <option value="splash_hero">{isAr ? "لوحة قاعدة الإطلاق كاملة" : "Full Launchpad Splash"}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">
                        {isAr ? "الأجواء اللونية" : "Comic Mood"}
                      </label>
                      <select
                        value={activeScene.comicProps.mood}
                        onChange={(e) =>
                          updateActiveScene({
                            comicProps: {
                              ...activeScene.comicProps,
                              mood: e.target.value as ComicMoodKind,
                            },
                          })
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                      >
                        <option value="mystery_teal">{isAr ? "أكشن ليلي هالفتون" : "Halftone Cobalt & Flame"}</option>
                        <option value="horror_noir">{isAr ? "رعب نوار قرمزي" : "Horror Crimson Noir"}</option>
                        <option value="adventure_gold">{isAr ? "مغامرة وتشويق" : "Adventure Gold"}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">
                        {isAr ? "خلفية الكوميكس (72 خلفية)" : "Comic Background (72)"}
                      </label>
                      <select
                        value={activeScene.comicProps.bgTheme || ""}
                        onChange={(e) =>
                          updateActiveScene({
                            comicProps: {
                              ...activeScene.comicProps,
                              bgTheme: e.target.value || undefined,
                            },
                          })
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                      >
                        <option value="">{isAr ? "افتراضي الستايل" : "Style Default"}</option>
                        {MEGA_BACKGROUND_PRESETS.map((bg) => (
                          <option key={bg.id} value={bg.id}>
                            {isAr ? bg.ar : bg.en}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">
                        {isAr ? "انفجار المؤثر الصوتي (SFX)" : "Comic SFX Burst"}
                      </label>
                      <input
                        value={activeScene.comicProps.sfxBurst}
                        onChange={(e) =>
                          updateActiveScene({
                            comicProps: { ...activeScene.comicProps, sfxBurst: e.target.value },
                          })
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                      />
                    </div>
                  </div>
                )}

                {activeScene.styleId === "kinetic_typography" && (
                  <div className="space-y-2.5">
                    <div className="text-xs font-semibold text-emerald-300">
                      {isAr ? "مكتبة البطاقات الذكية والمؤشرات (Metric Cards Pro)" : "Metric Cards Pro Library"}
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">
                        {isAr ? "نمط العرض" : "Layout Mode"}
                      </label>
                      <select
                        value={activeScene.kineticProps.layout}
                        onChange={(e) =>
                          updateActiveScene({
                            kineticProps: {
                              ...activeScene.kineticProps,
                              layout: e.target.value as KineticLayoutKind,
                            },
                          })
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                      >
                        <option value="metric_cards">{isAr ? "بطاقات مؤشرات ومنحنيات 3D (Pro)" : "3D Metric Cards & Charts (Pro)"}</option>
                        <option value="center_slam">{isAr ? "انبثاق مركزي متزامن" : "Center Word Slam"}</option>
                        <option value="diagonal_cascade">{isAr ? "تدرج مائل" : "Diagonal Cascade"}</option>
                        <option value="split_statement">{isAr ? "بيان مقسوم" : "Split Statement"}</option>
                        <option value="rhythm_bars">{isAr ? "إيقاع شرائطي" : "Rhythm Bars"}</option>
                      </select>
                    </div>
                    {activeScene.kineticProps.layout === "metric_cards" && (
                      <div className="space-y-2.5">
                        {/* 10 Charts & Curves Selector */}
                        <div>
                          <label className="block text-[10px] text-emerald-300 font-semibold mb-1">
                            {isAr ? "نوع المؤشر والمنحنى (10 أشكال حديثة)" : "Chart / Indicator Type (10)"}
                          </label>
                          <div className="grid grid-cols-2 gap-1">
                            {METRIC_CHART_CATALOG.map((ch) => {
                              const active = (activeScene.kineticProps.chartKind || "cards_3d") === ch.id;
                              return (
                                <button
                                  key={ch.id}
                                  type="button"
                                  onClick={() =>
                                    updateActiveScene({
                                      kineticProps: { ...activeScene.kineticProps, chartKind: ch.id },
                                    })
                                  }
                                  className={`flex items-center gap-1 px-1.5 py-1 rounded text-[10px] font-semibold border text-start transition-colors ${
                                    active
                                      ? "bg-emerald-600 border-emerald-400 text-white"
                                      : "bg-[#0B0F17] border-slate-800 text-slate-300 hover:border-slate-600"
                                  }`}
                                >
                                  <span>{ch.emoji}</span>
                                  <span className="truncate">{isAr ? ch.ar : ch.en}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* 8 Motion Choreography Scenarios */}
                        <div>
                          <label className="block text-[10px] text-slate-400 mb-1">
                            {isAr ? "سيناريو الحركة والانتقال (8 حركات)" : "Motion Choreography (8)"}
                          </label>
                          <select
                            value={activeScene.kineticProps.motionKind || "bounce_pop"}
                            onChange={(e) =>
                              updateActiveScene({
                                kineticProps: { ...activeScene.kineticProps, motionKind: e.target.value },
                              })
                            }
                            className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                          >
                            {METRIC_MOTION_CATALOG.map((m) => (
                              <option key={m.id} value={m.id}>
                                {isAr ? m.ar : m.en}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* 8 Modern Color Palettes */}
                        <div>
                          <label className="block text-[10px] text-slate-400 mb-1">
                            {isAr ? `لوحة الألوان الحديثة (${METRIC_PALETTE_CATALOG.length} ثيمات)` : `Modern Color Palette (${METRIC_PALETTE_CATALOG.length})`}
                          </label>
                          <select
                            value={activeScene.kineticProps.paletteKind || "opus_parchment"}
                            onChange={(e) =>
                              updateActiveScene({
                                kineticProps: { ...activeScene.kineticProps, paletteKind: e.target.value },
                              })
                            }
                            className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                          >
                            {METRIC_PALETTE_CATALOG.map((pl) => (
                              <option key={pl.id} value={pl.id}>
                                {isAr ? pl.ar : pl.en}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Editable Numbers & Labels */}
                        <div>
                          <label className="block text-[10px] text-slate-400 mb-1">
                            {isAr ? "الأرقام الثلاثة (مفصولة بفاصلة)" : "3 Values (comma separated)"}
                          </label>
                          <input
                            value={(activeScene.kineticProps.metricValues ?? ["61", "65", "59"]).join(", ")}
                            onChange={(e) => {
                              const parts = e.target.value.split(/[،,]/).map((s) => s.trim()).filter(Boolean);
                              updateActiveScene({
                                kineticProps: {
                                  ...activeScene.kineticProps,
                                  metricValues: [parts[0] || "61", parts[1] || "65", parts[2] || "59"],
                                },
                              });
                            }}
                            className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-400 mb-1">
                            {isAr ? "تسميات البطاقات (مفصولة بفاصلة)" : "3 Labels (comma separated)"}
                          </label>
                          <input
                            value={(activeScene.kineticProps.metricLabels ?? ["ChatGPT", "Claude", "Gemini"]).join(", ")}
                            onChange={(e) => {
                              const parts = e.target.value.split(/[،,]/).map((s) => s.trim()).filter(Boolean);
                              updateActiveScene({
                                kineticProps: {
                                  ...activeScene.kineticProps,
                                  metricLabels: [parts[0] || "الأول", parts[1] || "الأفضل", parts[2] || "الثالث"],
                                },
                              });
                            }}
                            className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                          />
                        </div>

                        {/* 36 Modern Icons Pickers for Card 1, 2, 3 */}
                        <div>
                          <label className="block text-[10px] text-slate-400 mb-1">
                            {isAr ? `أيقونات البطاقات الحديثة (${METRIC_ICON_LIBRARY.length} أيقونة)` : `Floating Modern Icons (${METRIC_ICON_LIBRARY.length})`}
                          </label>
                          <div className="grid grid-cols-3 gap-1">
                            {[0, 1, 2].map((idx) => {
                              const curIcons: [string, string, string] = activeScene.kineticProps.metricIcons ?? [
                                "openai_knot",
                                "starburst_orange",
                                "starburst_cream",
                              ];
                              return (
                                <select
                                  key={idx}
                                  value={curIcons[idx]}
                                  onChange={(e) => {
                                    const next: [string, string, string] = [...curIcons];
                                    next[idx] = e.target.value;
                                    updateActiveScene({
                                      kineticProps: { ...activeScene.kineticProps, metricIcons: next },
                                    });
                                  }}
                                  className="w-full bg-[#0B0F17] border border-slate-700 rounded px-1 py-1 text-[10px] text-white"
                                >
                                  {METRIC_ICON_LIBRARY.map((ic) => (
                                    <option key={ic.id} value={ic.id}>
                                      {ic.glyph} {isAr ? ic.ar : ic.en}
                                    </option>
                                  ))}
                                </select>
                              );
                            })}
                          </div>
                        </div>

                        {/* 12 One-Click Numbers & KPI Presets */}
                        <div>
                          <label className="block text-[10px] text-emerald-300 font-semibold mb-1">
                            {isAr ? `مكتبة الأرقام والمؤشرات الجاهزة (${METRIC_NUMBER_PRESETS.length})` : `Ready KPI Presets (${METRIC_NUMBER_PRESETS.length})`}
                          </label>
                          <div className="grid grid-cols-2 gap-1 max-h-40 overflow-y-auto pe-0.5">
                            {METRIC_NUMBER_PRESETS.map((pr) => (
                              <button
                                key={pr.id}
                                type="button"
                                onClick={() => updateActiveScene(applyMetricPresetToScene(activeScene, pr))}
                                className="p-1.5 rounded bg-[#0B0F17] hover:bg-emerald-950/60 border border-slate-800 hover:border-emerald-500/50 text-start transition-colors"
                              >
                                <div className="text-[10px] font-semibold text-white truncate">
                                  {isAr ? pr.ar : pr.en}
                                </div>
                                <div className="text-[9px] text-emerald-300 font-mono truncate">
                                  {pr.values.join(" · ")}
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* 6 Multi-Scene Metric Motion Scenarios */}
                        <div>
                          <label className="block text-[10px] text-amber-300 font-semibold mb-1">
                            {isAr ? `سيناريوهات حركة متعددة المشاهد (${METRIC_MOTION_SCENARIOS.length})` : `Multi-Scene Metric Decks (${METRIC_MOTION_SCENARIOS.length})`}
                          </label>
                          <div className="space-y-1">
                            {METRIC_MOTION_SCENARIOS.map((ms) => (
                              <button
                                key={ms.id}
                                type="button"
                                onClick={() => {
                                  const nextScenes = ms.presetIds
                                    .map((pid, i) => {
                                      const found = METRIC_NUMBER_PRESETS.find((x) => x.id === pid);
                                      if (!found) return null;
                                      const base = createDefaultSceneForStyle("kinetic_typography", isAr, i);
                                      return {
                                        ...applyMetricPresetToScene(base, found),
                                        sceneNumber: i + 1,
                                        narration: isAr
                                          ? `${found.subTagAr}: ${found.labels[0]} (${found.values[0]})، ${found.labels[1]} (${found.values[1]})، ${found.labels[2]} (${found.values[2]}).`
                                          : `${found.en}: ${found.values.join(" vs ")}.`,
                                      };
                                    })
                                    .filter((x): x is FacelessScene => x !== null);
                                  if (!nextScenes.length) return;
                                  clearProducedVideo();
                                  mixerRef.current?.stopTimeline();
                                  setStyleMode("kinetic_typography");
                                  setScenes(nextScenes);
                                  scenesRef.current = nextScenes;
                                  setActiveSceneIdx(0);
                                  activeIdxRef.current = 0;
                                  timelineSecRef.current = 0;
                                  setTimelineSec(0);
                                  syncedSigRef.current = "";
                                  syncedScheduleRef.current = [];
                                  setSyncedCount(0);
                                  setIsPlaying(true);
                                  playRef.current = true;
                                }}
                                className="w-full p-1.5 rounded bg-[#0B0F17] hover:bg-amber-950/40 border border-slate-800 hover:border-amber-500/50 text-start transition-colors"
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-[10px] font-semibold text-white truncate">
                                    {isAr ? ms.ar : ms.en}
                                  </span>
                                  <span
                                    className="px-1 rounded text-[8.5px] font-bold text-white shrink-0"
                                    style={{ backgroundColor: ms.badgeHex }}
                                  >
                                    {ms.presetIds.length}
                                  </span>
                                </div>
                                <div className="text-[9px] text-slate-400 truncate">
                                  {isAr ? ms.descAr : ms.descEn}
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">
                        {isAr ? "خلفية المشهد" : "Canvas Tone"}
                      </label>
                      <select
                        value={activeScene.kineticProps.bgTone}
                        onChange={(e) =>
                          updateActiveScene({
                            kineticProps: {
                              ...activeScene.kineticProps,
                              bgTone: e.target.value as "obsidian" | "paper_light" | "crimson_noir" | "cobalt_studio",
                            },
                          })
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                      >
                        <option value="paper_light">{isAr ? "ورقي فاتح (شبكة بيضاء)" : "Light Editorial Grid"}</option>
                        <option value="obsidian">{isAr ? "أسود استوديو" : "Obsidian"}</option>
                        <option value="cobalt_studio">{isAr ? "أزرق عميق" : "Cobalt Studio"}</option>
                        <option value="crimson_noir">{isAr ? "قرمزي داكن" : "Crimson Noir"}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">
                        {isAr ? "الكلمة المميزة باللون" : "Highlighted Word"}
                      </label>
                      <input
                        value={activeScene.kineticProps.emphasisWord}
                        onChange={(e) =>
                          updateActiveScene({
                            kineticProps: { ...activeScene.kineticProps, emphasisWord: e.target.value },
                          })
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                      />
                    </div>
                  </div>
                )}

                {activeScene.styleId === "threejs_roblox_3d" && (
                  <div className="space-y-2.5">
                    <div className="text-xs font-semibold text-cyan-300">
                      {isAr ? "إعدادات أنيميشن Three.js 3D" : "Three.js 3D Settings"}
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">
                        {isAr ? "المشهد ثلاثي الأبعاد" : "3D Mode"}
                      </label>
                      <select
                        value={activeScene.threeDProps.variant}
                        onChange={(e) =>
                          updateActiveScene({
                            threeDProps: {
                              ...activeScene.threeDProps,
                              variant: e.target.value as ThreeDVariantKind,
                            },
                          })
                        }
                        className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                      >
                        <option value="pixar_rocket">{isAr ? "صاروخ 3D يتجه للقمر" : "3D Rocket to Cratered Moon"}</option>
                        <option value="five_rockets">{isAr ? "5 صواريخ (5 ستايلات في نص)" : "5-Rockets Lineup Showcase"}</option>
                        <option value="studio_set">{isAr ? "استوديو التصوير (إضاءة + REC)" : "Virtual Cyclorama Studio Set"}</option>
                        <option value="roblox_action">{isAr ? "أكشن روبلوكس 3D" : "Roblox Blocky Action"}</option>
                        <option value="cinematic_hook">{isAr ? "خطاف سينمائي 3D" : "Cinematic 3D Hook"}</option>
                      </select>
                    </div>
                    {(activeScene.threeDProps.variant === "roblox_action" ||
                      activeScene.threeDProps.variant === "cinematic_hook") && (
                      <>
                        <div>
                          <label className="block text-[10px] text-slate-400 mb-1">
                            {isAr ? "ساحة الحركة 3D" : "3D Arena"}
                          </label>
                          <select
                            value={activeScene.threeDProps.arena}
                            onChange={(e) =>
                              updateActiveScene({
                                threeDProps: {
                                  ...activeScene.threeDProps,
                                  arena: e.target.value as ThreeDArenaKind,
                                },
                              })
                            }
                            className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                          >
                            <option value="obby_neon">{isAr ? "مسار عقبات نيون (Obby)" : "Neon Obby Track"}</option>
                            <option value="lava_bridge">{isAr ? "جسر الحمم البركانية" : "Lava Bridge"}</option>
                            <option value="city_rooftop">{isAr ? "أسطح ناطحات السحاب" : "City Rooftop"}</option>
                            <option value="cyber_vault">{isAr ? "الخزنة الرقمية" : "Cyber Vault"}</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-400 mb-1">
                            {isAr ? "حركة الشخصيات 3D" : "3D Action Choreography"}
                          </label>
                          <select
                            value={activeScene.threeDProps.action}
                            onChange={(e) =>
                              updateActiveScene({
                                threeDProps: {
                                  ...activeScene.threeDProps,
                                  action: e.target.value as ThreeDActionKind,
                                },
                              })
                            }
                            className="w-full bg-[#0B0F17] border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                          >
                            <option value="sprint_chase">{isAr ? "مطاردة وجري سريع" : "Sprint Chase"}</option>
                            <option value="hero_jump">{isAr ? "قفزة البطل" : "Hero Jump"}</option>
                            <option value="boss_confront">{isAr ? "مواجهة وجهاً لوجه" : "Face-Off Standoff"}</option>
                            <option value="victory_emote">{isAr ? "رقصة الفوز والتاج" : "Victory Crown Emote"}</option>
                          </select>
                        </div>
                        <label className="flex items-center gap-2 text-xs text-slate-300 pt-1">
                          <input
                            type="checkbox"
                            checked={activeScene.threeDProps.showObstacles}
                            onChange={(e) =>
                              updateActiveScene({
                                threeDProps: {
                                  ...activeScene.threeDProps,
                                  showObstacles: e.target.checked,
                                },
                              })
                            }
                            className="accent-cyan-400"
                          />
                          <span>{isAr ? "حلقات وجواهر عقبات 3D" : "3D Obstacle Rings & Gems"}</span>
                        </label>
                      </>
                    )}
                  </div>
                )}
              </>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
