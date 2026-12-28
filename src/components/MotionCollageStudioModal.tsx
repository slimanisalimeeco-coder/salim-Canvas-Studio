import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileText,
  Film,
  FolderOpen,
  Image as ImageIcon,
  Layers,
  Link2,
  Loader2,
  Lock,
  Music,
  Newspaper,
  Palette,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  Scissors,
  Sliders,
  Sparkles,
  StickyNote,
  Trash2,
  TrendingUp,
  Unlock,
  Upload,
  Volume2,
  Wand2,
  X,
  Youtube,
} from "lucide-react";
import { MegaGraphicLibraryModal } from "./MegaGraphicLibraryModal";
import { UniversalIconLibraryModal } from "./UniversalIconLibraryModal";
import { autoPopulateSceneMedia } from "../utils/autoMediaMatcher";
import { SCRIPT_TYPES, type ScriptType, type StoryLanguage } from "../utils/stickmanEngine";
import {
  MUSIC_MOODS,
  STORY_LANGUAGES,
  StoryAudioMixer,
  TARGET_DURATION_PRESETS,
  VOICE_DELIVERY_STYLES,
  getDefaultVoiceForLang,
  getVoicesForLang,
  type MusicMood,
  type StoryVoiceClip,
  type SyncedScheduleEntry,
  type VoiceDeliveryStyle,
} from "../utils/storyAudioEngine";
import type { SceneGraphicOverlay } from "../utils/megaGraphicLibrary";
import { UNIVERSAL_ICON_ATLAS, type IconPresentationStyle, type UniversalIconItem } from "../utils/universalIconAtlas";
import {
  COLLAGE_THEMES,
  MOTION_COLLAGE_TEMPLATES,
  createDefaultCollageScene,
  createStarterCollageLayers,
  getCollageTheme,
  makeCollageId,
  type ChartKind,
  type CollageAspectId,
  type CollageAttachment,
  type CollageCameraMove,
  type CollageLayer,
  type CollageLayerKind,
  type CollageMotionFpsMode,
  type CollageSubtitleStyle,
  type CollageThemeId,
  type CollageTransitionId,
  type CutoutStyle,
  type LayerEntranceAnim,
  type LayerIdleAnim,
  type MotionCollageScene,
} from "../utils/motionCollageTypes";
import { hitTestCollageLayer, renderMotionCollageFrame } from "../utils/motionCollageEngine";

interface MotionCollageStudioModalProps {
  lang?: "ar" | "en";
  onClose: () => void;
  onCaptureFrame?: (dataUrl: string, title: string) => void;
}

type LeftTab = "create" | "themes" | "layers" | "audio";
type RightTab = "layer" | "scene";
type InputSourceMode = "topic" | "youtube" | "file_url" | "pdf" | "paste";
type EnhanceGoal =
  | "balanced"
  | "viral_hook"
  | "deep_facts"
  | "dramatic_arc"
  | "comedy_wit"
  | "fast_pace";

const ASPECT_DIMS: Record<CollageAspectId, { w: number; h: number; ar: string; en: string }> = {
  "16:9": { w: 1280, h: 720, ar: "16:9 عريض (يوتيوب)", en: "16:9 Widescreen" },
  "9:16": { w: 720, h: 1280, ar: "9:16 عمودي (ريلز)", en: "9:16 Vertical" },
  "1:1": { w: 960, h: 960, ar: "1:1 مربع", en: "1:1 Square" },
};

const CUTOUT_STYLES: Array<{ id: CutoutStyle; ar: string; en: string }> = [
  { id: "torn_paper", ar: "ورق ممزّق", en: "Torn Paper" },
  { id: "polaroid_tape", ar: "بولارويد بشريط", en: "Polaroid + Tape" },
  { id: "archival_clip", ar: "بطاقة أرشيف", en: "Archival Card" },
  { id: "halftone_duotone", ar: "طباعة نقطية", en: "Halftone Cut" },
  { id: "sticker_white", ar: "ملصق أبيض", en: "White Sticker" },
  { id: "circle_portrait", ar: "بورتريه دائري", en: "Circle Portrait" },
  { id: "clean_shadow", ar: "ظل ناعم نظيف", en: "Clean Shadow" },
];

const ATTACHMENTS: Array<{ id: CollageAttachment; ar: string; en: string }> = [
  { id: "none", ar: "بدون ملحق", en: "None" },
  { id: "tape_top", ar: "شريط لاصق علوي", en: "Top Tape" },
  { id: "tape_corners", ar: "أشرطة بالزوايا", en: "Corner Tapes" },
  { id: "pushpin_red", ar: "دبوس أحمر", en: "Red Pushpin" },
  { id: "pushpin_gold", ar: "دبوس ذهبي", en: "Gold Pushpin" },
  { id: "paperclip", ar: "مشبك ورق", en: "Paperclip" },
];

const ENTRANCE_ANIMS: Array<{ id: LayerEntranceAnim; ar: string; en: string }> = [
  { id: "tear_reveal", ar: "تمزيق وكشف ورقي", en: "Tear Reveal" },
  { id: "drop_bounce", ar: "سقوط وارتداد", en: "Drop Bounce" },
  { id: "slide_left", ar: "انزلاق من اليسار", en: "Slide Left" },
  { id: "slide_right", ar: "انزلاق من اليمين", en: "Slide Right" },
  { id: "slide_up", ar: "صعود من الأسفل", en: "Slide Up" },
  { id: "zoom_punch", ar: "تكبير سريع", en: "Zoom Punch" },
  { id: "flip_tilt", ar: "ميلان ودوران", en: "Flip Tilt" },
  { id: "fade_pop", ar: "ظهور ناعم", en: "Fade Pop" },
];

const IDLE_ANIMS: Array<{ id: LayerIdleAnim; ar: string; en: string }> = [
  { id: "none", ar: "ثابت", en: "Static" },
  { id: "paper_wiggle", ar: "اهتزاز ستوب موشن", en: "Paper Wiggle" },
  { id: "gentle_float", ar: "طفو ناعم", en: "Gentle Float" },
  { id: "ken_burns", ar: "تقريب سينمائي", en: "Ken Burns" },
  { id: "pulse_beat", ar: "نبض إيقاعي", en: "Pulse Beat" },
  { id: "pendulum_swing", ar: "تأرجح بندولي", en: "Pendulum" },
];

const CAMERA_MOVES: Array<{ id: CollageCameraMove; ar: string; en: string }> = [
  { id: "slow_push_in", ar: "دخول سينمائي بطيء", en: "Slow Push In" },
  { id: "slow_pull_out", ar: "تراجع واسع", en: "Slow Pull Out" },
  { id: "pan_left_to_right", ar: "مسح يسار ← يمين", en: "Pan L → R" },
  { id: "pan_right_to_left", ar: "مسح يمين ← يسار", en: "Pan R → L" },
  { id: "handheld_doc", ar: "كاميرا وثائقية محمولة", en: "Handheld Doc" },
  { id: "whip_punch", ar: "لكمة كاميرا خاطفة", en: "Whip Punch" },
  { id: "static", ar: "ثابت (بدون حركة)", en: "Static" },
];

const TRANSITIONS: Array<{ id: CollageTransitionId; ar: string; en: string }> = [
  { id: "paper_tear_wipe", ar: "مسحة تمزيق الورق", en: "Paper Tear Wipe" },
  { id: "slide_push", ar: "دفع أفقي", en: "Slide Push" },
  { id: "crossfade", ar: "تلاشي ناعم", en: "Crossfade" },
  { id: "film_flash", ar: "فلاش فيلم أرشيفي", en: "Film Flash" },
  { id: "cut", ar: "قطع مباشر", en: "Hard Cut" },
];

const FPS_MODES: Array<{ id: CollageMotionFpsMode; ar: string; en: string }> = [
  { id: "stop_12", ar: "ستوب موشن 12 إطار/ث", en: "Stop-Motion 12fps" },
  { id: "stop_8", ar: "تقطيع كلاسيكي 8 إطار/ث", en: "Posterized 8fps" },
  { id: "smooth_60", ar: "انسيابي 60 إطار/ث", en: "Smooth 60fps" },
];

const LAYER_KIND_LABELS: Record<CollageLayerKind, { ar: string; en: string }> = {
  cutout_photo: { ar: "صورة مقصوصة", en: "Cutout Photo" },
  atlas_icon: { ar: "أيقونة فيكتور", en: "Vector Icon" },
  newspaper_clipping: { ar: "قصاصة صحيفة", en: "News Clipping" },
  kinetic_stat: { ar: "مؤشر رقمي", en: "Kinetic Stat" },
  sticky_note: { ar: "ملاحظة ورقية", en: "Sticky Note" },
  animated_chart: { ar: "رسم بياني متحرك", en: "Animated Chart" },
  callout_arrow: { ar: "سهم / دائرة إبراز", en: "Callout Arrow" },
};

const ICON_STYLE_OPTIONS: Array<{ id: IconPresentationStyle; ar: string; en: string }> = [
  { id: "editorial_seal", ar: "ختم تحريري", en: "Editorial Seal" },
  { id: "glass_carbon", ar: "زجاج كربوني", en: "Glass Carbon" },
  { id: "ceramic_3d", ar: "سيراميك ثلاثي الأبعاد", en: "Ceramic 3D" },
  { id: "astra_minimal", ar: "بسيط عصري", en: "Minimal" },
];

const ENHANCE_GOALS: Array<{ id: EnhanceGoal; ar: string; en: string }> = [
  { id: "balanced", ar: "تحسين شامل متوازن", en: "Balanced Polish" },
  { id: "viral_hook", ar: "تقوية الخطّاف الافتتاحي", en: "Viral Hook" },
  { id: "deep_facts", ar: "إضافة حقائق وأرقام دقيقة", en: "Deeper Facts" },
  { id: "dramatic_arc", ar: "تصعيد تشويقي درامي", en: "Dramatic Arc" },
  { id: "comedy_wit", ar: "لمسة ذكاء وخفة ظل", en: "Witty Edge" },
  { id: "fast_pace", ar: "إيقاع سريع ومكثف", en: "Fast Pacing" },
];

function formatTimeSec(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

function cleanText(raw: string): string {
  return String(raw || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export const MotionCollageStudioModal: React.FC<MotionCollageStudioModalProps> = ({
  lang = "ar",
  onClose,
  onCaptureFrame,
}) => {
  const isAr = lang === "ar";

  // ─── Project & Scenes State ───
  const [projectTitle, setProjectTitle] = useState(
    isAr ? "ملف تحقيقي: القصة الكاملة" : "Investigation File: The Full Story"
  );
  const [aspectId, setAspectId] = useState<CollageAspectId>("16:9");
  const [subtitleStyle, setSubtitleStyle] = useState<CollageSubtitleStyle>("word_tiles");
  const [defaultThemeId, setDefaultThemeId] = useState<CollageThemeId>("vox_editorial");
  const [defaultFpsMode, setDefaultFpsMode] = useState<CollageMotionFpsMode>("stop_12");
  const [scenes, setScenes] = useState<MotionCollageScene[]>(() => [
    createDefaultCollageScene("vox_editorial", isAr, 0),
    createDefaultCollageScene("dark_doc_cinema", isAr, 1),
    createDefaultCollageScene("newsprint_classic", isAr, 2),
  ]);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(
    () => scenes[0]?.layers[0]?.id ?? null
  );

  // ─── UI Navigation State ───
  const [leftTab, setLeftTab] = useState<LeftTab>("create");
  const [rightTab, setRightTab] = useState<RightTab>("layer");
  const [activeStudioTemplateId, setActiveStudioTemplateId] = useState<string | null>(
    MOTION_COLLAGE_TEMPLATES[0]?.id ?? null
  );
  const [showGraphicModal, setShowGraphicModal] = useState(false);
  const [showIconModal, setShowIconModal] = useState(false);
  const [replaceLayerId, setReplaceLayerId] = useState<string | null>(null);

  // ─── Multi-Source AI Generator State ───
  const [sourceMode, setSourceMode] = useState<InputSourceMode>("topic");
  const [topicInput, setTopicInput] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [pastedText, setPastedText] = useState("");
  const [pdfBase64, setPdfBase64] = useState<string | null>(null);
  const [pdfName, setPdfName] = useState<string>("");
  const [scriptType, setScriptType] = useState<ScriptType>("documentary");
  const [tone, setTone] = useState("analytical");
  const [outputLang, setOutputLang] = useState<StoryLanguage>(isAr ? "ar" : "en");
  const [targetDurationSec, setTargetDurationSec] = useState<number>(45);
  const [sceneCount, setSceneCount] = useState<number>(5);
  const [autoEnhanceScript, setAutoEnhanceScript] = useState(true);
  const [autoAttachPhotos, setAutoAttachPhotos] = useState(true);
  const [autoAttachIcons, setAutoAttachIcons] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [genStatus, setGenStatus] = useState<string | null>(null);

  // ─── Script Doctor State ───
  const [enhanceGoal, setEnhanceGoal] = useState<EnhanceGoal>("balanced");
  const [enhanceCustomNote, setEnhanceCustomNote] = useState("");
  const [isEnhancing, setIsEnhancing] = useState(false);

  // ─── Audio & Export State ───
  const [enableVoice, setEnableVoice] = useState(true);
  const [voiceId, setVoiceId] = useState<string>(() => getDefaultVoiceForLang(isAr ? "ar" : "en"));
  const [voiceDeliveryStyle, setVoiceDeliveryStyle] = useState<VoiceDeliveryStyle>("documentary");
  const [voiceRate, setVoiceRate] = useState(1.0);
  const [voicePitchHz, setVoicePitchHz] = useState(0);
  const [musicMood, setMusicMood] = useState<MusicMood>("cinematic");
  const [customMusicName, setCustomMusicName] = useState<string | null>(null);
  const [voiceVol, setVoiceVol] = useState(1.05);
  const [musicVol, setMusicVol] = useState(0.24);
  const [isSyncingAudio, setIsSyncingAudio] = useState(false);
  const [audioStatus, setAudioStatus] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordProgress, setRecordProgress] = useState(0);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);

  // ─── Refs for RAF Loop & Drag Interaction ───
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileUploadInputRef = useRef<HTMLInputElement | null>(null);
  const jsonLoadInputRef = useRef<HTMLInputElement | null>(null);
  const customAudioInputRef = useRef<HTMLInputElement | null>(null);
  const dragStateRef = useRef<{
    layerId: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const mixerRef = useRef<StoryAudioMixer | null>(null);
  const clipsMapRef = useRef<Map<string, StoryVoiceClip>>(new Map());
  const scheduleRef = useRef<SyncedScheduleEntry[]>([]);
  const audioSigRef = useRef<string>("");
  const timelineSecRef = useRef<number>(0);
  const elapsedRef = useRef<number>(0);

  const scenesRef = useRef(scenes);
  const activeIdxRef = useRef(activeSceneIdx);
  const selectedLayerRef = useRef(selectedLayerId);
  const projectTitleRef = useRef(projectTitle);
  const subtitleStyleRef = useRef(subtitleStyle);
  const outputLangRef = useRef(outputLang);
  const enableVoiceRef = useRef(enableVoice);
  const musicMoodRef = useRef(musicMood);
  const isPlayingRef = useRef(isPlaying);
  const isRecordingRef = useRef(isRecording);

  scenesRef.current = scenes;
  activeIdxRef.current = activeSceneIdx;
  selectedLayerRef.current = selectedLayerId;
  projectTitleRef.current = projectTitle;
  subtitleStyleRef.current = subtitleStyle;
  outputLangRef.current = outputLang;
  enableVoiceRef.current = enableVoice;
  musicMoodRef.current = musicMood;
  isPlayingRef.current = isPlaying;
  isRecordingRef.current = isRecording;

  const isOutputRtl = useMemo(
    () => STORY_LANGUAGES.find((l) => l.id === outputLang)?.rtl ?? isAr,
    [outputLang, isAr]
  );
  const voicesForLang = useMemo(() => getVoicesForLang(outputLang), [outputLang]);
  const activeScene = scenes[activeSceneIdx] ?? scenes[0];
  const selectedLayer = useMemo(
    () => activeScene?.layers.find((l) => l.id === selectedLayerId) ?? null,
    [activeScene, selectedLayerId]
  );
  const totalDurationSec = useMemo(
    () => scenes.reduce((acc, s) => acc + Math.max(2, s.durationSec), 0),
    [scenes]
  );

  // Sync canvas logical dimensions with chosen aspect
  const aspectDims = ASPECT_DIMS[aspectId];

  const getMixer = useCallback(() => {
    if (!mixerRef.current) {
      mixerRef.current = new StoryAudioMixer();
      mixerRef.current.setVolumes(voiceVol, musicVol);
    }
    return mixerRef.current;
  }, [voiceVol, musicVol]);

  useEffect(() => {
    mixerRef.current?.setVolumes(voiceVol, musicVol);
  }, [voiceVol, musicVol]);

  useEffect(() => {
    return () => {
      mixerRef.current?.dispose();
      mixerRef.current = null;
      if (recordedVideoUrl) URL.revokeObjectURL(recordedVideoUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearRecordedVideo = useCallback(() => {
    setRecordedVideoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, []);

  const buildSchedule = useCallback((sceneList: MotionCollageScene[]): SyncedScheduleEntry[] => {
    let cursor = 0;
    const out: SyncedScheduleEntry[] = [];
    for (let i = 0; i < sceneList.length; i++) {
      const sc = sceneList[i];
      const clip = clipsMapRef.current.get(sc.id) ?? null;
      const leadInSec = 0.25;
      const dur = Math.max(
        sc.durationSec,
        clip ? Math.ceil((clip.durationSec + leadInSec + 0.35) * 10) / 10 : sc.durationSec
      );
      out.push({ sceneIdx: i, startSec: cursor, endSec: cursor + dur, leadInSec, clip });
      cursor += dur;
    }
    return out;
  }, []);

  const getExpectedAudioSig = useCallback(
    (list: MotionCollageScene[], vId: string, outLang: StoryLanguage) =>
      `${vId}|${outLang}|${voiceDeliveryStyle}|${voiceRate.toFixed(2)}|${voicePitchHz}|${list
        .map((s) => `${s.id}:${s.narration}`)
        .join(";")}`,
    [voiceDeliveryStyle, voicePitchHz, voiceRate]
  );

  const syncAllVoices = useCallback(
    async (
      sceneList: MotionCollageScene[],
      opts?: { startPlayback?: boolean; startAtSec?: number }
    ): Promise<SyncedScheduleEntry[]> => {
      const startAtSec = opts?.startAtSec ?? 0;
      const mixer = getMixer();
      await mixer.ensureRunning();

      if (!enableVoiceRef.current) {
        const emptySched = buildSchedule(sceneList);
        scheduleRef.current = emptySched;
        if (opts?.startPlayback) {
          mixer.stopTimeline();
          if (musicMoodRef.current !== "none") mixer.startMusic(musicMoodRef.current);
          timelineSecRef.current = startAtSec;
          setCurrentTimeSec(startAtSec);
          setIsPlaying(true);
        }
        return emptySched;
      }

      setIsSyncingAudio(true);
      let okCount = 0;
      try {
        for (let i = 0; i < sceneList.length; i++) {
          const sc = sceneList[i];
          const text = sc.narration.trim();
          if (!text) continue;
          setAudioStatus(
            isAr
              ? `جارٍ توليد التعليق الصوتي (${i + 1}/${sceneList.length})...`
              : `Synthesizing voice (${i + 1}/${sceneList.length})...`
          );
          const clip = await mixer.fetchSyncedClip(
            text,
            outputLangRef.current,
            voiceId,
            voiceRate,
            voicePitchHz,
            voiceDeliveryStyle
          );
          if (clip) {
            clipsMapRef.current.set(sc.id, clip);
            okCount++;
          }
        }
        const sched = buildSchedule(sceneList);
        scheduleRef.current = sched;
        audioSigRef.current = getExpectedAudioSig(sceneList, voiceId, outputLangRef.current);

        setScenes((prev) =>
          prev.map((sc, idx) => {
            const entry = sched[idx];
            if (!entry) return sc;
            const d = Math.max(3, Math.round((entry.endSec - entry.startSec) * 10) / 10);
            return Math.abs(sc.durationSec - d) > 0.1 ? { ...sc, durationSec: d } : sc;
          })
        );

        setAudioStatus(
          okCount > 0
            ? isAr
              ? `تمت مزامنة ${okCount}/${sceneList.length} مشاهد بالصوت`
              : `Synced ${okCount}/${sceneList.length} scenes`
            : isAr
            ? "تعذر جلب الصوت — يعمل بدون صوت"
            : "Voice unavailable — silent playback"
        );

        if (opts?.startPlayback) {
          mixer.stopTimeline();
          if (musicMoodRef.current !== "none") mixer.startMusic(musicMoodRef.current);
          mixer.startSyncedTimeline(sched, startAtSec);
          timelineSecRef.current = startAtSec;
          setCurrentTimeSec(startAtSec);
          setIsPlaying(true);
        }
        return sched;
      } finally {
        setIsSyncingAudio(false);
      }
    },
    [buildSchedule, getExpectedAudioSig, getMixer, isAr, voiceDeliveryStyle, voiceId, voicePitchHz, voiceRate]
  );

  const handleChangeOutputLang = (nextLang: StoryLanguage) => {
    setOutputLang(nextLang);
    setVoiceId(getDefaultVoiceForLang(nextLang));
    audioSigRef.current = "";
  };

  // ─── Playback Controls ───
  const handleTogglePlay = async () => {
    const mixer = getMixer();
    if (isPlayingRef.current) {
      mixer.stopTimeline();
      mixer.stopMusic();
      setIsPlaying(false);
      return;
    }
    await mixer.ensureRunning();
    const curScenes = scenesRef.current;
    const total = curScenes.reduce((a, b) => a + Math.max(2, b.durationSec), 0);
    const resumeAt = timelineSecRef.current >= total - 0.15 ? 0 : timelineSecRef.current;
    const expectedSig = getExpectedAudioSig(curScenes, voiceId, outputLangRef.current);

    if (
      enableVoiceRef.current &&
      (scheduleRef.current.length !== curScenes.length || audioSigRef.current !== expectedSig)
    ) {
      await syncAllVoices(curScenes, { startPlayback: true, startAtSec: resumeAt });
      return;
    }

    const sched =
      scheduleRef.current.length === curScenes.length ? scheduleRef.current : buildSchedule(curScenes);
    scheduleRef.current = sched;
    if (musicMoodRef.current !== "none") mixer.startMusic(musicMoodRef.current);
    if (enableVoiceRef.current) mixer.startSyncedTimeline(sched, resumeAt);
    timelineSecRef.current = resumeAt;
    setCurrentTimeSec(resumeAt);
    setIsPlaying(true);
  };

  const handleRestart = async () => {
    const mixer = getMixer();
    await mixer.ensureRunning();
    timelineSecRef.current = 0;
    setCurrentTimeSec(0);
    setActiveSceneIdx(0);
    if (isPlayingRef.current) {
      const sched = scheduleRef.current.length ? scheduleRef.current : buildSchedule(scenesRef.current);
      if (musicMoodRef.current !== "none") mixer.startMusic(musicMoodRef.current);
      if (enableVoiceRef.current) mixer.startSyncedTimeline(sched, 0);
    }
  };

  const handleJumpToScene = async (idx: number) => {
    const list = scenesRef.current;
    if (idx < 0 || idx >= list.length) return;
    let startAt = 0;
    for (let i = 0; i < idx; i++) startAt += Math.max(2, list[i].durationSec);
    setActiveSceneIdx(idx);
    setSelectedLayerId(list[idx]?.layers[0]?.id ?? null);
    timelineSecRef.current = startAt;
    setCurrentTimeSec(startAt);
    if (isPlayingRef.current && enableVoiceRef.current && scheduleRef.current.length === list.length) {
      const mixer = getMixer();
      await mixer.ensureRunning();
      mixer.startSyncedTimeline(scheduleRef.current, startAt);
    }
  };

  // ─── RAF Canvas Render Loop ───
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const loop = (ts: number) => {
      const dt = Math.min(0.08, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      elapsedRef.current += dt;

      const list = scenesRef.current;
      const sched =
        scheduleRef.current.length === list.length ? scheduleRef.current : buildSchedule(list);
      const total = Math.max(
        0.1,
        sched[sched.length - 1]?.endSec ?? list.reduce((a, b) => a + b.durationSec, 0)
      );

      if (isPlayingRef.current || isRecordingRef.current) {
        const audioClock = enableVoiceRef.current ? mixerRef.current?.getTimelineClockSec() : null;
        if (audioClock !== null && audioClock !== undefined) {
          timelineSecRef.current = audioClock;
        } else {
          timelineSecRef.current += dt;
        }
        if (timelineSecRef.current >= total) {
          if (isRecordingRef.current) {
            timelineSecRef.current = total;
          } else {
            mixerRef.current?.stopTimeline();
            mixerRef.current?.stopMusic();
            timelineSecRef.current = 0;
            setIsPlaying(false);
          }
        }
        setCurrentTimeSec(timelineSecRef.current);
        if (isRecordingRef.current) {
          setRecordProgress(Math.min(99, Math.round((timelineSecRef.current / total) * 100)));
        }
      }

      let entry = sched.find(
        (e) => timelineSecRef.current >= e.startSec && timelineSecRef.current < e.endSec
      );
      if (!entry) entry = sched[Math.min(sched.length - 1, activeIdxRef.current)] ?? sched[0];

      const scIdx = entry?.sceneIdx ?? activeIdxRef.current;
      if (scIdx !== activeIdxRef.current && (isPlayingRef.current || isRecordingRef.current)) {
        setActiveSceneIdx(scIdx);
      }

      const sceneObj = list[scIdx] ?? list[0];
      const canvas = canvasRef.current;
      if (canvas && sceneObj && entry) {
        const dur = Math.max(0.5, entry.endSec - entry.startSec);
        const localTime = Math.max(0, timelineSecRef.current - entry.startSec);
        // When paused for editing, ensure entrance animations are completed (~0.62) unless user scrubs explicitly!
        const tNorm =
          isPlayingRef.current || isRecordingRef.current || localTime > 0.08
            ? Math.max(0, Math.min(1, localTime / dur))
            : 0.65;
        const voiceClock = Math.max(0, localTime - entry.leadInSec);
        const clip = entry.clip;
        const isSpeakingNow =
          Boolean(clip) &&
          (isPlayingRef.current || isRecordingRef.current) &&
          voiceClock >= 0 &&
          voiceClock <= (clip?.durationSec ?? 0);

        renderMotionCollageFrame({
          canvas,
          scene: sceneObj,
          projectTitle: projectTitleRef.current,
          sceneIndex: scIdx,
          totalScenes: list.length,
          tNorm,
          elapsedSec: elapsedRef.current,
          isRtl: outputLangRef.current === "ar",
          isSpeaking: isSpeakingNow,
          voiceTimeSec: voiceClock,
          wordTimings: clip?.wordTimings,
          subtitleStyle: subtitleStyleRef.current,
          selectedLayerId: isRecordingRef.current ? null : selectedLayerRef.current,
          showSelectionGizmo: !isPlayingRef.current && !isRecordingRef.current,
        });
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [buildSchedule]);

  // ─── Scene & Layer Helpers ───
  const updateActiveScene = useCallback(
    (patch: Partial<MotionCollageScene>) => {
      setScenes((prev) =>
        prev.map((sc, idx) => (idx === activeSceneIdx ? { ...sc, ...patch } : sc))
      );
      if (patch.narration !== undefined) audioSigRef.current = "";
    },
    [activeSceneIdx]
  );

  const updateLayerById = useCallback(
    (layerId: string, patch: Partial<CollageLayer>) => {
      setScenes((prev) =>
        prev.map((sc, idx) => {
          if (idx !== activeSceneIdx) return sc;
          return {
            ...sc,
            layers: sc.layers.map((l) => (l.id === layerId ? { ...l, ...patch } : l)),
          };
        })
      );
    },
    [activeSceneIdx]
  );

  const addLayerToActiveScene = (layer: CollageLayer) => {
    setScenes((prev) =>
      prev.map((sc, idx) =>
        idx === activeSceneIdx ? { ...sc, layers: [...sc.layers, layer] } : sc
      )
    );
    setSelectedLayerId(layer.id);
    setRightTab("layer");
  };

  const handleQuickAddKind = (kind: CollageLayerKind) => {
    const theme = getCollageTheme(activeScene?.themeId || defaultThemeId);
    const id = makeCollageId("lyr");
    const count = activeScene?.layers.length ?? 0;
    const jitterX = 0.25 + ((count * 0.19) % 0.5);
    const jitterY = 0.3 + ((count * 0.17) % 0.4);

    if (kind === "cutout_photo") {
      setReplaceLayerId(null);
      setShowGraphicModal(true);
      return;
    }
    if (kind === "atlas_icon") {
      setReplaceLayerId(null);
      setShowIconModal(true);
      return;
    }
    if (kind === "newspaper_clipping") {
      addLayerToActiveScene({
        id,
        kind,
        name: isAr ? "قصاصة صحفية جديدة" : "News Clipping",
        visible: true,
        x: jitterX,
        y: jitterY,
        scale: 1,
        rotation: -2,
        opacity: 1,
        startPct: 0.04,
        endPct: 1,
        entrance: "tear_reveal",
        idle: "paper_wiggle",
        cutoutStyle: "torn_paper",
        attachment: "tape_top",
        title: isAr ? "وثيقة استقصائية حصرية" : "Investigative Document",
        bodyText: isAr
          ? "تفاصيل حاسمة تكشف المسار الحقيقي خلف الأحداث المتسارعة."
          : "Decisive evidence revealing the true sequence behind the events.",
        highlightPhrase: isAr ? "المسار الحقيقي" : "true sequence",
        sourceTag: isAr ? "ملف أرشيف #04" : "ARCHIVE #04",
        accentColor: theme.highlightColor,
      });
      return;
    }
    if (kind === "kinetic_stat") {
      addLayerToActiveScene({
        id,
        kind,
        name: isAr ? "مؤشر رقمي" : "Kinetic Stat",
        visible: true,
        x: jitterX,
        y: jitterY,
        scale: 1,
        rotation: 2,
        opacity: 1,
        startPct: 0.12,
        endPct: 1,
        entrance: "drop_bounce",
        idle: "gentle_float",
        cutoutStyle: "archival_clip",
        attachment: "pushpin_red",
        statValue: 285,
        statPrefix: "+",
        statSuffix: "%",
        statLabel: isAr ? "نسبة النمو الموثقة" : "Verified Growth",
        statDelta: isAr ? "موثّق" : "VERIFIED",
        accentColor: theme.accent,
      });
      return;
    }
    if (kind === "sticky_note") {
      addLayerToActiveScene({
        id,
        kind,
        name: isAr ? "ملاحظة ميدانية" : "Sticky Note",
        visible: true,
        x: jitterX,
        y: jitterY,
        scale: 0.95,
        rotation: -4,
        opacity: 1,
        startPct: 0.16,
        endPct: 1,
        entrance: "flip_tilt",
        idle: "paper_wiggle",
        cutoutStyle: "clean_shadow",
        attachment: "tape_top",
        title: isAr ? "ملاحظة هامة:" : "Key Note:",
        bodyText: isAr
          ? "تقاطع التواريخ يثبت وجود علاقة مباشرة بين الحدثين."
          : "Overlapping dates confirm a direct causal link between events.",
        accentColor: "#FEF08A",
      });
      return;
    }
    if (kind === "animated_chart") {
      addLayerToActiveScene({
        id,
        kind,
        name: isAr ? "رسم بياني متحرك" : "Animated Chart",
        visible: true,
        x: jitterX,
        y: jitterY,
        scale: 1,
        rotation: 0,
        opacity: 1,
        startPct: 0.2,
        endPct: 1,
        entrance: "slide_up",
        idle: "none",
        cutoutStyle: "clean_shadow",
        attachment: "tape_corners",
        chartKind: "bar_rise",
        chartTitle: isAr ? "منحنى التطور" : "Trend Breakdown",
        chartValues: [22, 46, 68, 94],
        chartLabels: ["2021", "2022", "2023", "2024"],
        accentColor: theme.accent,
      });
      return;
    }
    // callout_arrow
    addLayerToActiveScene({
      id,
      kind: "callout_arrow",
      name: isAr ? "سهم إبراز" : "Callout Arrow",
      visible: true,
      x: jitterX,
      y: jitterY,
      scale: 1,
      rotation: 0,
      opacity: 1,
      startPct: 0.24,
      endPct: 1,
      entrance: "fade_pop",
      idle: "pulse_beat",
      cutoutStyle: "clean_shadow",
      attachment: "none",
      calloutKind: "curved_arrow",
      calloutTargetDx: 0.14,
      calloutTargetDy: -0.07,
      accentColor: theme.accent,
    });
  };

  // Handle MegaGraphicLibrary photo selection (adds new layer or replaces image on existing layer)
  const handleSelectGraphicOverlay = (overlay: SceneGraphicOverlay) => {
    const theme = getCollageTheme(activeScene?.themeId || defaultThemeId);
    if (replaceLayerId) {
      updateLayerById(replaceLayerId, {
        imageUrl: overlay.imageUrl,
        proxyUrl: overlay.proxyUrl,
        caption: overlay.title,
        name: overlay.title,
      });
      setReplaceLayerId(null);
      setShowGraphicModal(false);
      return;
    }
    addLayerToActiveScene({
      id: makeCollageId("photo"),
      kind: "cutout_photo",
      name: overlay.title.slice(0, 28) || (isAr ? "صورة مكتبة" : "Library Cutout"),
      visible: true,
      x: isOutputRtl ? 0.24 : 0.76,
      y: 0.44,
      scale: 1.0,
      rotation: -2.5,
      opacity: 1,
      startPct: 0.08,
      endPct: 1,
      entrance: "drop_bounce",
      idle: "gentle_float",
      cutoutStyle: "polaroid_tape",
      attachment: "tape_top",
      imageUrl: overlay.imageUrl,
      proxyUrl: overlay.proxyUrl,
      caption: overlay.title.slice(0, 32),
      showCaption: true,
      accentColor: theme.accent,
    });
    setShowGraphicModal(false);
  };

  const handleSelectAtlasIcon = (item: UniversalIconItem) => {
    const theme = getCollageTheme(activeScene?.themeId || defaultThemeId);
    const label = isOutputRtl ? item.ar : item.en;
    if (replaceLayerId) {
      updateLayerById(replaceLayerId, {
        iconId: item.id,
        name: label,
      });
      setReplaceLayerId(null);
      setShowIconModal(false);
      return;
    }
    addLayerToActiveScene({
      id: makeCollageId("ico"),
      kind: "atlas_icon",
      name: label,
      visible: true,
      x: 0.5,
      y: 0.36,
      scale: 1.05,
      rotation: 0,
      opacity: 1,
      startPct: 0.14,
      endPct: 1,
      entrance: "zoom_punch",
      idle: "gentle_float",
      cutoutStyle: "clean_shadow",
      attachment: "none",
      iconId: item.id,
      iconStyle: "editorial_seal",
      accentColor: theme.accent,
    });
    setShowIconModal(false);
  };

  // Upload user photos directly from disk as torn-paper/polaroid layers!
  const handleLocalImagesUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const theme = getCollageTheme(activeScene?.themeId || defaultThemeId);
    Array.from(files).forEach((file, idx) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || "");
        if (!dataUrl) return;
        addLayerToActiveScene({
          id: makeCollageId("up"),
          kind: "cutout_photo",
          name: file.name.replace(/\.[^.]+$/, "").slice(0, 26),
          visible: true,
          x: 0.32 + idx * 0.12,
          y: 0.42 + idx * 0.08,
          scale: 1.0,
          rotation: idx % 2 === 0 ? -3 : 3,
          opacity: 1,
          startPct: 0.06,
          endPct: 1,
          entrance: "tear_reveal",
          idle: "gentle_float",
          cutoutStyle: "torn_paper",
          attachment: "tape_top",
          imageUrl: dataUrl,
          caption: file.name.replace(/\.[^.]+$/, "").slice(0, 28),
          showCaption: true,
          accentColor: theme.accent,
        });
      };
      reader.readAsDataURL(file);
    });
  };

  const handleMoveLayerOrder = (layerId: string, dir: "up" | "down") => {
    if (!activeScene) return;
    const list = [...activeScene.layers];
    const idx = list.findIndex((l) => l.id === layerId);
    if (idx < 0) return;
    const targetIdx = dir === "up" ? idx + 1 : idx - 1; // up = closer to front (higher index)
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const [moved] = list.splice(idx, 1);
    list.splice(targetIdx, 0, moved);
    updateActiveScene({ layers: list });
  };

  const handleDuplicateLayer = (layer: CollageLayer) => {
    const copy: CollageLayer = {
      ...layer,
      id: makeCollageId("dup"),
      name: `${layer.name} (${isAr ? "نسخة" : "Copy"})`,
      x: Math.min(0.92, layer.x + 0.05),
      y: Math.min(0.9, layer.y + 0.05),
    };
    addLayerToActiveScene(copy);
  };

  const handleDeleteLayer = (layerId: string) => {
    if (!activeScene) return;
    const next = activeScene.layers.filter((l) => l.id !== layerId);
    updateActiveScene({ layers: next });
    if (selectedLayerId === layerId) {
      setSelectedLayerId(next[next.length - 1]?.id ?? null);
    }
  };

  // ─── Direct Canvas Pointer Select & Drag ───
  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !activeScene) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const normX = (e.clientX - rect.left) / rect.width;
    const normY = (e.clientY - rect.top) / rect.height;
    const hit = hitTestCollageLayer(activeScene, normX, normY, canvas.width, canvas.height);
    if (!hit) {
      setSelectedLayerId(null);
      setRightTab("scene");
      return;
    }
    setSelectedLayerId(hit.id);
    setRightTab("layer");
    dragStateRef.current = {
      layerId: hit.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: hit.x,
      origY: hit.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ds = dragStateRef.current;
    const canvas = canvasRef.current;
    if (!ds || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dxNorm = (e.clientX - ds.startClientX) / rect.width;
    const dyNorm = (e.clientY - ds.startClientY) / rect.height;
    updateLayerById(ds.layerId, {
      x: Math.max(0.04, Math.min(0.96, Number((ds.origX + dxNorm).toFixed(3)))),
      y: Math.max(0.04, Math.min(0.94, Number((ds.origY + dyNorm).toFixed(3)))),
    });
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragStateRef.current) {
      dragStateRef.current = null;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
    }
  };

  // ─── Theme & Template Application ───
  const handleApplyThemeToScene = (themeId: CollageThemeId, applyAll: boolean) => {
    const th = getCollageTheme(themeId);
    setDefaultThemeId(themeId);
    setScenes((prev) =>
      prev.map((sc, idx) => {
        if (!applyAll && idx !== activeSceneIdx) return sc;
        return {
          ...sc,
          themeId,
          grainAmount: th.defaultGrain,
          halftoneAmount: th.defaultHalftone,
          paperFolds: th.defaultPaperFolds,
          showStringLinks: th.defaultStringLinks,
        };
      })
    );
  };

  const activeStudioTemplate = useMemo(
    () => MOTION_COLLAGE_TEMPLATES.find((t) => t.id === activeStudioTemplateId) ?? null,
    [activeStudioTemplateId]
  );

  const handleLoadTemplate = (tplId: string) => {
    const tpl = MOTION_COLLAGE_TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) return;
    clipsMapRef.current.clear();
    audioSigRef.current = "";
    setActiveStudioTemplateId(tpl.id);
    setDefaultThemeId(tpl.themeId);
    setDefaultFpsMode(tpl.defaultFps);
    setAspectId(tpl.defaultAspect);
    setScriptType(tpl.recommendedScriptType);
    setTone(tpl.recommendedTone);
    setMusicMood(tpl.recommendedMusicMood);
    setProjectTitle(isAr ? tpl.projectTitleAr : tpl.projectTitleEn);
    const next: MotionCollageScene[] = tpl.scenes.map((sc) => ({
      ...sc,
      id: makeCollageId("sc"),
      layers: sc.layers.map((l) => ({ ...l, id: makeCollageId("lyr") })),
    }));
    setScenes(next);
    scenesRef.current = next;
    setActiveSceneIdx(0);
    setSelectedLayerId(next[0]?.layers[0]?.id ?? null);
    timelineSecRef.current = 0;
    setCurrentTimeSec(0);
    clearRecordedVideo();
  };

  // ─── Scene Stack Operations ───
  const handleAddScene = () => {
    const nextScene = createDefaultCollageScene(
      activeScene?.themeId || defaultThemeId,
      isOutputRtl,
      scenes.length
    );
    const nextList = [...scenes, nextScene];
    setScenes(nextList);
    setActiveSceneIdx(nextList.length - 1);
    setSelectedLayerId(nextScene.layers[0]?.id ?? null);
    audioSigRef.current = "";
  };

  const handleDuplicateActiveScene = () => {
    if (!activeScene) return;
    const copy: MotionCollageScene = {
      ...activeScene,
      id: makeCollageId("sc"),
      sceneNumber: activeSceneIdx + 2,
      layers: activeScene.layers.map((l) => ({ ...l, id: makeCollageId("lyr") })),
    };
    const nextList = [
      ...scenes.slice(0, activeSceneIdx + 1),
      copy,
      ...scenes.slice(activeSceneIdx + 1),
    ].map((s, i) => ({ ...s, sceneNumber: i + 1 }));
    setScenes(nextList);
    setActiveSceneIdx(activeSceneIdx + 1);
    setSelectedLayerId(copy.layers[0]?.id ?? null);
    audioSigRef.current = "";
  };

  const handleDeleteActiveScene = () => {
    if (scenes.length <= 1) return;
    const nextList = scenes
      .filter((_, i) => i !== activeSceneIdx)
      .map((s, i) => ({ ...s, sceneNumber: i + 1 }));
    const nextIdx = Math.max(0, Math.min(activeSceneIdx, nextList.length - 1));
    setScenes(nextList);
    setActiveSceneIdx(nextIdx);
    setSelectedLayerId(nextList[nextIdx]?.layers[0]?.id ?? null);
    audioSigRef.current = "";
  };

  // ─── Auto Match Real Photos & Icons for Current Scene or All Scenes ───
  const handleAutoPopulateCollage = async (scope: "current" | "all", customScenes?: MotionCollageScene[]) => {
    const list = customScenes ?? scenesRef.current;
    const targets = scope === "current" && list[activeSceneIdx] ? [list[activeSceneIdx]] : list;
    if (targets.length === 0) return;

    setGenStatus(isAr ? "جارٍ مطابقة الصور والأيقونات مع كل مشهد..." : "Matching topic-relevant photos & icons...");
    try {
      const res = await autoPopulateSceneMedia(
        targets.map((s) => ({ id: s.id, headline: s.headline, narration: s.narration })),
        {
          lang: isOutputRtl ? "ar" : "en",
          isRtl: isOutputRtl,
          topic: topicInput || projectTitle,
          includePhotos: autoAttachPhotos,
          includeIcons: autoAttachIcons,
          frame: "polaroid",
          iconStyle: "editorial_seal",
          onProgress: (m) => setGenStatus(m),
        }
      );

      const targetIds = new Set(targets.map((t) => t.id));
      const updated = list.map((sc) => {
        if (!targetIds.has(sc.id)) return sc;
        const theme = getCollageTheme(sc.themeId);
        let layers = [...sc.layers];
        const photos = res.photoOverlays[sc.id] || [];
        const icons = res.iconOverlays[sc.id] || [];

        if (photos.length > 0) {
          // Remove old auto photos to keep canvas clean
          layers = layers.filter((l) => !(l.kind === "cutout_photo" && l.name.startsWith("AUTO:")));
          const p = photos[0];
          layers.push({
            id: makeCollageId("auto_p"),
            kind: "cutout_photo",
            name: `AUTO: ${p.title.slice(0, 22)}`,
            visible: true,
            x: isOutputRtl ? 0.23 : 0.77,
            y: 0.42,
            scale: 1.02,
            rotation: isOutputRtl ? 3 : -3,
            opacity: 1,
            startPct: 0.08,
            endPct: 1,
            entrance: "tear_reveal",
            idle: "gentle_float",
            cutoutStyle: "polaroid_tape",
            attachment: "tape_top",
            imageUrl: p.imageUrl,
            proxyUrl: p.proxyUrl,
            caption: p.title,
            showCaption: true,
            accentColor: theme.accent,
          });
        }
        if (icons.length > 0) {
          layers = layers.filter((l) => !(l.kind === "atlas_icon" && l.name.startsWith("AUTO:")));
          const ic = icons[0];
          layers.push({
            id: makeCollageId("auto_i"),
            kind: "atlas_icon",
            name: `AUTO: ${ic.label}`,
            visible: true,
            x: isOutputRtl ? 0.14 : 0.86,
            y: 0.72,
            scale: 0.92,
            rotation: 0,
            opacity: 1,
            startPct: 0.2,
            endPct: 1,
            entrance: "zoom_punch",
            idle: "pulse_beat",
            cutoutStyle: "clean_shadow",
            attachment: "none",
            iconId: ic.iconId,
            iconStyle: "editorial_seal",
            accentColor: theme.accent,
          });
        }
        return { ...sc, layers };
      });

      setScenes(updated);
      scenesRef.current = updated;
      setGenStatus(isAr ? "تمت مطابقة الصور والأيقونات بنجاح" : "Topic photos & icons populated");
      return updated;
    } catch {
      setGenStatus(null);
      return list;
    }
  };

  // ─── Multi-Source Story Generator ───
  const handleGenerateCollageStory = async () => {
    setGenError(null);
    setGenStatus(null);
    if (sourceMode === "topic" && !topicInput.trim()) {
      setGenError(isAr ? "اكتب موضوع الفيديو أولاً." : "Enter a topic first.");
      return;
    }
    if (sourceMode === "youtube" && !youtubeUrl.trim()) {
      setGenError(isAr ? "أدخل رابط فيديو يوتيوب." : "Enter a YouTube URL.");
      return;
    }
    if (sourceMode === "file_url" && !fileUrl.trim()) {
      setGenError(isAr ? "أدخل رابط المقال أو الملف." : "Enter an article/file URL.");
      return;
    }
    if (sourceMode === "paste" && !pastedText.trim()) {
      setGenError(isAr ? "ألصق النص أو السيناريو المراد تحويله." : "Paste your script/article text.");
      return;
    }
    if (sourceMode === "pdf" && !pdfBase64) {
      setGenError(isAr ? "اختر ملف PDF أولاً." : "Upload a PDF file first.");
      return;
    }

    setIsGenerating(true);
    clearRecordedVideo();
    clipsMapRef.current.clear();
    audioSigRef.current = "";

    try {
      setGenStatus(isAr ? "جارٍ تحليل المصدر وبناء مشاهد الموشن كولاج..." : "Generating storyboard & collage scenes...");
      const resp = await fetch("/api/stickman/generate-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceType: sourceMode,
          topic: sourceMode === "topic" ? topicInput.trim() : "",
          youtubeUrl: sourceMode === "youtube" ? youtubeUrl.trim() : "",
          fileUrl: sourceMode === "file_url" ? fileUrl.trim() : "",
          pastedText: sourceMode === "paste" ? pastedText.trim() : "",
          pdfName: sourceMode === "pdf" ? pdfName : undefined,
          pdfBase64: sourceMode === "pdf" ? pdfBase64 : undefined,
          lang: isAr ? "ar" : "en",
          voiceId,
          scriptType,
          tone,
          outputLang,
          sceneCount,
          targetDurationSec,
        }),
      });
      if (!resp.ok) {
        const errBody = await resp.json().catch(() => ({}));
        throw new Error(errBody.error || `HTTP ${resp.status}`);
      }
      const data = (await resp.json()) as {
        storyTitle?: string;
        sourceSummary?: string;
        scenes?: Array<Record<string, unknown>>;
      };
      if (!Array.isArray(data.scenes) || data.scenes.length === 0) {
        throw new Error(isAr ? "لم يتم توليد أي مشاهد صالحة." : "No valid scenes returned.");
      }

      if (data.storyTitle) {
        setProjectTitle(cleanText(data.storyTitle).slice(0, 48));
      }

      const th = getCollageTheme(defaultThemeId);
      const cameras: CollageCameraMove[] = [
        "slow_push_in",
        "pan_left_to_right",
        "slow_pull_out",
        "handheld_doc",
        "whip_punch",
      ];
      const transitions: CollageTransitionId[] = [
        "paper_tear_wipe",
        "slide_push",
        "crossfade",
        "film_flash",
      ];

      let generated: MotionCollageScene[] = data.scenes.map((raw, idx) => {
        const headline = cleanText(
          String(raw.title || raw.headline || (isOutputRtl ? `الفصل ${idx + 1}` : `Chapter ${idx + 1}`))
        ).slice(0, 54);
        const narration = cleanText(
          String(raw.narration || raw.voiceover || raw.dialogue || headline)
        );
        const dur = Math.max(4, Math.min(16, Number(raw.durationSec) || Math.round(targetDurationSec / Math.max(1, data.scenes!.length))));
        return {
          id: makeCollageId("sc"),
          sceneNumber: idx + 1,
          headline,
          narration,
          subtitleEmphasis: headline.split(/\s+/)[0] || "",
          themeId: defaultThemeId,
          cameraMove: cameras[idx % cameras.length],
          transition: transitions[idx % transitions.length],
          motionFps: defaultFpsMode,
          durationSec: dur,
          grainAmount: th.defaultGrain,
          halftoneAmount: th.defaultHalftone,
          paperFolds: th.defaultPaperFolds,
          showStringLinks: th.defaultStringLinks,
          showViewfinder: idx === 0,
          layers: createStarterCollageLayers(headline, narration, defaultThemeId, idx, isOutputRtl),
        };
      });

      if (autoEnhanceScript && generated.length > 0) {
        setGenStatus(isAr ? "جارٍ تحسين السيناريو وتكثيفه بالذكاء الاصطناعي..." : "Polishing script with AI Script Doctor...");
        try {
          const enhResp = await fetch("/api/stickman/enhance-script", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              topic: topicInput.trim() || String(data.sourceSummary || "").slice(0, 120),
              scriptType,
              tone,
              outputLang,
              goal: enhanceGoal,
              scenes: generated.map((s) => ({
                id: s.id,
                headline: s.headline,
                narration: s.narration,
                dialogue: "",
              })),
            }),
          });
          if (enhResp.ok) {
            const enh = (await enhResp.json()) as {
              storyTitle?: string;
              scenes?: Array<{ id?: string; headline?: string; narration?: string }>;
            };
            if (enh.storyTitle) setProjectTitle(cleanText(enh.storyTitle).slice(0, 48));
            if (Array.isArray(enh.scenes)) {
              const byId = new Map(enh.scenes.map((x) => [String(x.id || ""), x]));
              generated = generated.map((orig, idx) => {
                const hit = byId.get(orig.id) || enh.scenes?.[idx];
                if (!hit) return orig;
                return {
                  ...orig,
                  headline: hit.headline ? cleanText(hit.headline).slice(0, 54) : orig.headline,
                  narration: hit.narration ? cleanText(hit.narration) : orig.narration,
                };
              });
            }
          }
        } catch {
          // Keep original scenes gracefully
        }
      }

      if (autoAttachPhotos || autoAttachIcons) {
        generated = (await handleAutoPopulateCollage("all", generated)) || generated;
      }

      setScenes(generated);
      scenesRef.current = generated;
      setActiveSceneIdx(0);
      setSelectedLayerId(generated[0]?.layers[0]?.id ?? null);
      timelineSecRef.current = 0;
      setCurrentTimeSec(0);

      if (enableVoiceRef.current) {
        await syncAllVoices(generated, { startPlayback: true, startAtSec: 0 });
      }
      setGenStatus(isAr ? "تم بناء مشروع الموشن كولاج بنجاح" : "Motion Collage story ready");
    } catch (err) {
      setGenError(err instanceof Error ? err.message : "Failed to generate story");
    } finally {
      setIsGenerating(false);
    }
  };

  // ─── AI Script Doctor (On-demand in Inspector) ───
  const handleEnhanceScenes = async (scope: "current" | "all") => {
    const targets = scope === "current" && activeScene ? [activeScene] : scenes;
    if (targets.length === 0) return;
    setIsEnhancing(true);
    try {
      const resp = await fetch("/api/stickman/enhance-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: topicInput.trim() || projectTitle,
          scriptType,
          tone,
          outputLang,
          goal: enhanceGoal,
          customInstruction: enhanceCustomNote,
          scenes: targets.map((s) => ({ id: s.id, headline: s.headline, narration: s.narration })),
        }),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = (await resp.json()) as {
        scenes?: Array<{ id?: string; headline?: string; narration?: string }>;
      };
      if (Array.isArray(data.scenes)) {
        const byId = new Map(data.scenes.map((x) => [String(x.id || ""), x]));
        setScenes((prev) =>
          prev.map((sc) => {
            const hit = byId.get(sc.id);
            if (!hit) return sc;
            return {
              ...sc,
              headline: hit.headline ? cleanText(hit.headline).slice(0, 54) : sc.headline,
              narration: hit.narration ? cleanText(hit.narration) : sc.narration,
            };
          })
        );
        audioSigRef.current = "";
      }
    } catch (err) {
      setGenError(err instanceof Error ? err.message : "Enhance failed");
    } finally {
      setIsEnhancing(false);
    }
  };

  // ─── Video (.webm), PNG, and JSON Project Export/Import ───
  const handleExportVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isRecordingRef.current) return;
    clearRecordedVideo();

    const mixer = getMixer();
    await mixer.ensureRunning();

    let sched = scheduleRef.current;
    const expectedSig = getExpectedAudioSig(scenesRef.current, voiceId, outputLangRef.current);
    if (
      enableVoiceRef.current &&
      (sched.length !== scenesRef.current.length || audioSigRef.current !== expectedSig)
    ) {
      sched = await syncAllVoices(scenesRef.current, { startPlayback: false });
    } else if (sched.length !== scenesRef.current.length) {
      sched = buildSchedule(scenesRef.current);
      scheduleRef.current = sched;
    }

    const totalSec = Math.max(1, sched[sched.length - 1]?.endSec ?? totalDurationSec);
    const canvasStream = canvas.captureStream(30);
    const tracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];
    const audioTrack = mixer.getRecordingAudioTrack();
    if (audioTrack) tracks.push(audioTrack);
    const mixed = new MediaStream(tracks);

    const mimeCandidates = [
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm",
    ];
    const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";
    const chunks: BlobPart[] = [];
    const rec = new MediaRecorder(
      mixed,
      mimeType ? { mimeType, videoBitsPerSecond: 5_000_000 } : undefined
    );

    rec.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };
    const donePromise = new Promise<void>((resolve) => {
      rec.onstop = () => resolve();
    });

    timelineSecRef.current = 0;
    setCurrentTimeSec(0);
    setActiveSceneIdx(0);
    setRecordProgress(0);
    setIsRecording(true);
    isRecordingRef.current = true;
    setIsPlaying(true);
    isPlayingRef.current = true;

    mixer.stopTimeline();
    if (musicMoodRef.current !== "none") mixer.startMusic(musicMoodRef.current);
    if (enableVoiceRef.current) mixer.startSyncedTimeline(sched, 0);

    rec.start(200);
    await new Promise<void>((resolve) => {
      const check = () => {
        if (timelineSecRef.current >= totalSec - 0.05 || !isRecordingRef.current) {
          resolve();
        } else {
          setTimeout(check, 120);
        }
      };
      setTimeout(check, 250);
    });

    mixer.stopTimeline();
    mixer.stopMusic();
    setIsPlaying(false);
    isPlayingRef.current = false;
    setIsRecording(false);
    isRecordingRef.current = false;
    if (rec.state !== "inactive") rec.stop();
    await donePromise;

    const blob = new Blob(chunks, { type: mimeType || "video/webm" });
    const url = URL.createObjectURL(blob);
    setRecordedVideoUrl(url);
    setRecordProgress(100);
  };

  const handleSavePng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `motion_collage_scene_${activeSceneIdx + 1}.png`;
    a.click();
  };

  const handleSendToCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !onCaptureFrame) return;
    onCaptureFrame(canvas.toDataURL("image/png"), `${projectTitle} — #${activeSceneIdx + 1}`);
  };

  const handleSaveProjectJson = () => {
    const payload = {
      version: 1,
      projectTitle,
      aspectId,
      subtitleStyle,
      defaultThemeId,
      defaultFpsMode,
      outputLang,
      voiceId,
      musicMood,
      scenes,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${projectTitle.replace(/\s+/g, "_").slice(0, 28) || "motion_collage"}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleLoadProjectJson = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        if (!Array.isArray(parsed.scenes) || parsed.scenes.length === 0) return;
        clipsMapRef.current.clear();
        audioSigRef.current = "";
        if (parsed.projectTitle) setProjectTitle(String(parsed.projectTitle));
        if (parsed.aspectId) setAspectId(parsed.aspectId);
        if (parsed.subtitleStyle) setSubtitleStyle(parsed.subtitleStyle);
        if (parsed.defaultThemeId) setDefaultThemeId(parsed.defaultThemeId);
        if (parsed.defaultFpsMode) setDefaultFpsMode(parsed.defaultFpsMode);
        if (parsed.outputLang) setOutputLang(parsed.outputLang);
        if (parsed.voiceId) setVoiceId(parsed.voiceId);
        if (parsed.musicMood) setMusicMood(parsed.musicMood);
        setScenes(parsed.scenes);
        setActiveSceneIdx(0);
        setSelectedLayerId(parsed.scenes[0]?.layers?.[0]?.id ?? null);
        timelineSecRef.current = 0;
        setCurrentTimeSec(0);
      } catch {
        setGenError(isAr ? "ملف المشروع غير صالح." : "Invalid project JSON file.");
      }
    };
    reader.readAsText(file);
  };

  const handlePdfUpload = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || "");
      const b64 = res.includes(",") ? res.split(",")[1] : res;
      setPdfBase64(b64);
      setPdfName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleCustomAudioUpload = async (file: File | null) => {
    if (!file) return;
    try {
      const name = await getMixer().loadCustomMusic(file);
      setCustomMusicName(name);
      setMusicMood("custom");
    } catch {
      setGenError(isAr ? "تعذر فك ترميز ملف الصوت." : "Failed to decode custom audio.");
    }
  };

  const activeThemeDef = getCollageTheme(activeScene?.themeId || defaultThemeId);

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      className="fixed inset-0 z-50 bg-[#080B11] text-slate-100 flex flex-col overflow-hidden select-none"
    >
      {/* Hidden File Inputs */}
      <input
        ref={fileUploadInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          handleLocalImagesUpload(e.target.files);
          e.currentTarget.value = "";
        }}
      />
      <input
        ref={jsonLoadInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          handleLoadProjectJson(e.target.files?.[0] || null);
          e.currentTarget.value = "";
        }}
      />
      <input
        ref={customAudioInputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(e) => {
          handleCustomAudioUpload(e.target.files?.[0] || null);
          e.currentTarget.value = "";
        }}
      />

      {/* ─── TOP STUDIO HEADER (3-Zone, Single Row, Zero Wrapping) ─── */}
      <header className="h-12 shrink-0 bg-[#0D111A] border-b border-slate-800/90 px-3 flex items-center justify-between gap-3">
        {/* Zone 1: Brand + Project Title */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-md bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
            <Scissors className="w-4 h-4" />
          </div>
          <span className="text-xs font-extrabold tracking-tight text-white whitespace-nowrap shrink-0">
            {isAr ? "ستوديو الموشن كولاج" : "Motion Collage Studio"}
          </span>
          <span className="text-slate-600">•</span>
          <input
            value={projectTitle}
            onChange={(e) => setProjectTitle(e.target.value)}
            aria-label={isAr ? "عنوان المشروع" : "Project Title"}
            className="bg-[#090C12] border border-slate-800 focus:border-amber-400 rounded-md px-2 py-1 text-[11px] font-semibold text-slate-100 w-44 outline-none truncate"
          />
        </div>

        {/* Zone 2: Transport + Aspect + Captions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleTogglePlay}
            disabled={isSyncingAudio || isRecording}
            className="px-2.5 py-1 rounded-md bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 text-[11px] font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
          >
            {isSyncingAudio ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            <span>{isPlaying ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل" : "Play"}</span>
          </button>

          <button
            type="button"
            onClick={handleRestart}
            title={isAr ? "إعادة من البداية" : "Restart"}
            className="p-1.5 rounded-md bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-300 shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <span className="text-[11px] font-mono tabular-nums text-slate-300 px-1.5 whitespace-nowrap shrink-0">
            {formatTimeSec(currentTimeSec)} / {formatTimeSec(totalDurationSec)}
          </span>

          <div className="h-4 w-px bg-slate-800 mx-0.5" />

          <select
            value={aspectId}
            onChange={(e) => setAspectId(e.target.value as CollageAspectId)}
            aria-label={isAr ? "أبعاد الفيديو" : "Aspect Ratio"}
            className="bg-[#090C12] border border-slate-800 rounded-md px-2 py-1 text-[11px] font-semibold text-slate-200 outline-none shrink-0"
          >
            {(Object.keys(ASPECT_DIMS) as CollageAspectId[]).map((aid) => (
              <option key={aid} value={aid}>
                {isAr ? ASPECT_DIMS[aid].ar : ASPECT_DIMS[aid].en}
              </option>
            ))}
          </select>

          <select
            value={subtitleStyle}
            onChange={(e) => setSubtitleStyle(e.target.value as CollageSubtitleStyle)}
            aria-label={isAr ? "نمط الترجمة" : "Subtitle Style"}
            className="bg-[#090C12] border border-slate-800 rounded-md px-2 py-1 text-[11px] font-semibold text-slate-200 outline-none shrink-0"
          >
            <option value="word_tiles">{isAr ? "ترجمة: مكعبات متزامنة" : "Captions: Word Tiles"}</option>
            <option value="doc_lower_third">{isAr ? "ترجمة: شريط وثائقي" : "Captions: Doc Bar"}</option>
            <option value="minimal_clean">{isAr ? "ترجمة: نص سينمائي" : "Captions: Minimal"}</option>
            <option value="none">{isAr ? "بدون ترجمة" : "No Captions"}</option>
          </select>
        </div>

        {/* Zone 3: Export / Save / Load / Close */}
        <div className="flex items-center gap-1.5 shrink-0">
          {recordedVideoUrl && (
            <a
              href={recordedVideoUrl}
              download={`${projectTitle.replace(/\s+/g, "_") || "motion_collage"}.webm`}
              className="px-2.5 py-1 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isAr ? "تنزيل الفيديو" : "Download"}</span>
            </a>
          )}

          <button
            type="button"
            disabled={isRecording}
            onClick={handleExportVideo}
            className="px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-500 disabled:opacity-60 text-white text-[11px] font-bold flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
          >
            {isRecording ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Film className="w-3.5 h-3.5" />}
            <span className="tabular-nums">
              {isRecording ? `${recordProgress}%` : isAr ? "تصدير فيديو" : "Export Video"}
            </span>
          </button>

          <button
            type="button"
            onClick={handleSavePng}
            className="px-2 py-1 rounded-md bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-200 text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>PNG</span>
          </button>

          <button
            type="button"
            onClick={handleSaveProjectJson}
            title={isAr ? "حفظ المشروع (JSON)" : "Save Project JSON"}
            className="p-1.5 rounded-md bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-300 shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => jsonLoadInputRef.current?.click()}
            title={isAr ? "فتح مشروع (JSON)" : "Load Project JSON"}
            className="p-1.5 rounded-md bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-300 shrink-0"
          >
            <FolderOpen className="w-3.5 h-3.5" />
          </button>

          {onCaptureFrame && (
            <button
              type="button"
              onClick={handleSendToCanvas}
              className="px-2 py-1 rounded-md bg-sky-600/20 border border-sky-500/40 hover:bg-sky-600/30 text-sky-200 text-[11px] font-semibold whitespace-nowrap shrink-0"
            >
              {isAr ? "أرسل للوحة" : "To Canvas"}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              getMixer().stopAll();
              onClose();
            }}
            className="p-1.5 rounded-md bg-slate-900 border border-slate-800 hover:border-rose-500/60 hover:text-rose-300 text-slate-300 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* ─── MAIN WORKSPACE GRID ─── */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* LEFT PANEL: Generator / Themes / Layer Stack / Audio */}
        <aside className="w-[336px] shrink-0 bg-[#0D111A] border-e border-slate-800/90 flex flex-col min-h-0">
          <div className="grid grid-cols-4 border-b border-slate-800/90 shrink-0">
            {(
              [
                { id: "create", ar: "توليد ذكي", en: "AI Story", icon: Sparkles },
                { id: "themes", ar: "استوديوهات (10)", en: "Studios (10)", icon: Palette },
                { id: "layers", ar: "الطبقات", en: "Layers", icon: Layers },
                { id: "audio", ar: "الصوت", en: "Audio", icon: Volume2 },
              ] as Array<{ id: LeftTab; ar: string; en: string; icon: React.ComponentType<{ className?: string }> }>
            ).map((tab) => {
              const Icon = tab.icon;
              const active = leftTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLeftTab(tab.id)}
                  className={`py-2.5 px-1 flex flex-col items-center gap-1 text-[10px] font-bold border-b-2 transition-colors ${
                    active
                      ? "border-amber-400 text-amber-300 bg-slate-900/50"
                      : "border-transparent text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="truncate">{isAr ? tab.ar : tab.en}</span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {/* TAB 1: MULTI-SOURCE AI STORY GENERATOR */}
            {leftTab === "create" && (
              <div className="space-y-3">
                <div className="grid grid-cols-5 gap-1 bg-[#080B11] p-1 rounded-lg border border-slate-800">
                  {(
                    [
                      { id: "topic", ar: "موضوع", en: "Topic", icon: Sparkles },
                      { id: "youtube", ar: "يوتيوب", en: "YT", icon: Youtube },
                      { id: "file_url", ar: "رابط", en: "Link", icon: Link2 },
                      { id: "pdf", ar: "PDF", en: "PDF", icon: FileText },
                      { id: "paste", ar: "نص", en: "Text", icon: Newspaper },
                    ] as Array<{ id: InputSourceMode; ar: string; en: string; icon: React.ComponentType<{ className?: string }> }>
                  ).map((m) => {
                    const Icon = m.icon;
                    const active = sourceMode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSourceMode(m.id)}
                        className={`py-1.5 rounded text-[9.5px] font-bold flex flex-col items-center gap-0.5 transition-colors ${
                          active ? "bg-amber-500 text-slate-950" : "text-slate-400 hover:text-slate-100"
                        }`}
                      >
                        <Icon className="w-3 h-3" />
                        <span>{isAr ? m.ar : m.en}</span>
                      </button>
                    );
                  })}
                </div>

                {sourceMode === "topic" && (
                  <textarea
                    rows={3}
                    value={topicInput}
                    onChange={(e) => setTopicInput(e.target.value)}
                    placeholder={
                      isAr
                        ? "اكتب موضوع الموشن كولاج بالتفصيل: مثال (كيف غير أينشتاين الفيزياء، أو قصة صعود الذكاء الاصطناعي، أو لغز مثلث برمودا...)"
                        : "Describe your topic in detail: e.g. How Einstein reshaped physics, Rise of AI chips..."
                    }
                    className="w-full bg-[#080B11] border border-slate-800 focus:border-amber-400 rounded-lg p-2.5 text-xs text-slate-100 outline-none resize-none"
                  />
                )}

                {sourceMode === "youtube" && (
                  <input
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full bg-[#080B11] border border-slate-800 focus:border-amber-400 rounded-lg px-2.5 py-2 text-xs text-slate-100 outline-none"
                    dir="ltr"
                  />
                )}

                {sourceMode === "file_url" && (
                  <input
                    value={fileUrl}
                    onChange={(e) => setFileUrl(e.target.value)}
                    placeholder="https://example.com/article"
                    className="w-full bg-[#080B11] border border-slate-800 focus:border-amber-400 rounded-lg px-2.5 py-2 text-xs text-slate-100 outline-none"
                    dir="ltr"
                  />
                )}

                {sourceMode === "pdf" && (
                  <label className="block border border-dashed border-slate-700 hover:border-amber-400 rounded-lg p-3 text-center cursor-pointer bg-[#080B11]">
                    <input
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      onChange={(e) => handlePdfUpload(e.target.files?.[0] || null)}
                    />
                    <Upload className="w-4 h-4 mx-auto text-amber-400 mb-1" />
                    <span className="text-[11px] font-semibold text-slate-200 block truncate">
                      {pdfName || (isAr ? "اختر ملف PDF لاستخلاص القصة" : "Choose PDF Document")}
                    </span>
                  </label>
                )}

                {sourceMode === "paste" && (
                  <textarea
                    rows={4}
                    value={pastedText}
                    onChange={(e) => setPastedText(e.target.value)}
                    placeholder={isAr ? "ألصق المقال أو النص أو السيناريو هنا..." : "Paste article or script text here..."}
                    className="w-full bg-[#080B11] border border-slate-800 focus:border-amber-400 rounded-lg p-2.5 text-xs text-slate-100 outline-none resize-none"
                  />
                )}

                {/* Script Type & Tone */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-semibold text-slate-400 block mb-1">
                      {isAr ? "نوع السيناريو" : "Script Style"}
                    </label>
                    <select
                      value={scriptType}
                      onChange={(e) => setScriptType(e.target.value as ScriptType)}
                      className="w-full bg-[#080B11] border border-slate-800 rounded-md px-2 py-1.5 text-[11px] text-slate-100 outline-none"
                    >
                      {SCRIPT_TYPES.map((st) => (
                        <option key={st.id} value={st.id}>
                          {isAr ? st.ar : st.en}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-slate-400 block mb-1">
                      {isAr ? "لغة الإخراج" : "Output Language"}
                    </label>
                    <select
                      value={outputLang}
                      onChange={(e) => handleChangeOutputLang(e.target.value as StoryLanguage)}
                      className="w-full bg-[#080B11] border border-slate-800 rounded-md px-2 py-1.5 text-[11px] text-slate-100 outline-none"
                    >
                      {STORY_LANGUAGES.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Duration & Scenes */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-semibold text-slate-400 block mb-1">
                      {isAr ? "المدة المستهدفة" : "Target Duration"}
                    </label>
                    <select
                      value={targetDurationSec}
                      onChange={(e) => setTargetDurationSec(Number(e.target.value))}
                      className="w-full bg-[#080B11] border border-slate-800 rounded-md px-2 py-1.5 text-[11px] text-slate-100 outline-none tabular-nums"
                    >
                      {TARGET_DURATION_PRESETS.map((p) => (
                        <option key={p.sec} value={p.sec}>
                          {isAr ? p.ar : p.en}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-slate-400 block mb-1">
                      {isAr ? `عدد المشاهد (${sceneCount})` : `Scenes (${sceneCount})`}
                    </label>
                    <input
                      type="range"
                      min={2}
                      max={12}
                      value={sceneCount}
                      onChange={(e) => setSceneCount(Number(e.target.value))}
                      className="w-full accent-amber-400 mt-1.5"
                    />
                  </div>
                </div>

                {/* Theme & Posterize FPS */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-semibold text-slate-400 block mb-1">
                      {isAr ? "ثيم الكولاج" : "Collage Theme"}
                    </label>
                    <select
                      value={defaultThemeId}
                      onChange={(e) => setDefaultThemeId(e.target.value as CollageThemeId)}
                      className="w-full bg-[#080B11] border border-slate-800 rounded-md px-2 py-1.5 text-[11px] text-slate-100 outline-none"
                    >
                      {COLLAGE_THEMES.map((t) => (
                        <option key={t.id} value={t.id}>
                          {isAr ? t.ar : t.en}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-slate-400 block mb-1">
                      {isAr ? "معدل الحركة (FPS)" : "Motion Feel"}
                    </label>
                    <select
                      value={defaultFpsMode}
                      onChange={(e) => setDefaultFpsMode(e.target.value as CollageMotionFpsMode)}
                      className="w-full bg-[#080B11] border border-slate-800 rounded-md px-2 py-1.5 text-[11px] text-slate-100 outline-none"
                    >
                      {FPS_MODES.map((m) => (
                        <option key={m.id} value={m.id}>
                          {isAr ? m.ar : m.en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Tone & Voice */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-semibold text-slate-400 block mb-1">
                      {isAr ? "النبرة" : "Tone"}
                    </label>
                    <select
                      value={tone}
                      onChange={(e) => setTone(e.target.value)}
                      className="w-full bg-[#080B11] border border-slate-800 rounded-md px-2 py-1.5 text-[11px] text-slate-100 outline-none"
                    >
                      <option value="analytical">{isAr ? "تحليلي فوكس" : "Analytical"}</option>
                      <option value="suspense">{isAr ? "تحقيقي غامض" : "Investigative"}</option>
                      <option value="educational">{isAr ? "تعليمي شيق" : "Educational"}</option>
                      <option value="epic">{isAr ? "ملحمي وثائقي" : "Epic Doc"}</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-slate-400 block mb-1">
                      {isAr ? "المعلّق الصوتي" : "Narrator Voice"}
                    </label>
                    <select
                      value={voiceId}
                      onChange={(e) => {
                        setVoiceId(e.target.value);
                        audioSigRef.current = "";
                      }}
                      className="w-full bg-[#080B11] border border-slate-800 rounded-md px-2 py-1.5 text-[11px] text-slate-100 outline-none"
                    >
                      {voicesForLang.map((v) => (
                        <option key={v.id} value={v.id}>
                          {isAr ? v.labelAr : v.labelEn}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Smart Auto Pipeline Options */}
                <div className="border-t border-slate-800 pt-2.5 space-y-1.5 text-[11px]">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-200">
                    <input
                      type="checkbox"
                      checked={autoEnhanceScript}
                      onChange={(e) => setAutoEnhanceScript(e.target.checked)}
                      className="accent-amber-400"
                    />
                    <span>{isAr ? "تلميع وتقوية السيناريو بالذكاء الاصطناعي" : "Auto-polish script with AI"}</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-slate-200">
                    <input
                      type="checkbox"
                      checked={autoAttachPhotos}
                      onChange={(e) => setAutoAttachPhotos(e.target.checked)}
                      className="accent-amber-400"
                    />
                    <span>{isAr ? "جلب صور حقيقية مطابقة للموضوع تلقائياً" : "Auto-match real topic photos"}</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-slate-200">
                    <input
                      type="checkbox"
                      checked={autoAttachIcons}
                      onChange={(e) => setAutoAttachIcons(e.target.checked)}
                      className="accent-amber-400"
                    />
                    <span>{isAr ? "إضافة أيقونات فيكتور مطابقة للمشهد" : "Auto-attach relevant icons"}</span>
                  </label>
                </div>

                {genError && (
                  <p className="text-[11px] text-rose-300 bg-rose-950/50 border border-rose-500/40 rounded-md p-2">
                    {genError}
                  </p>
                )}
                {genStatus && !genError && (
                  <p className="text-[11px] text-amber-300">{genStatus}</p>
                )}

                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={handleGenerateCollageStory}
                  className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 text-xs font-extrabold flex items-center justify-center gap-2 transition-colors"
                >
                  {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>
                    {isGenerating
                      ? isAr
                        ? "جارٍ بناء الموشن كولاج..."
                        : "Building Collage..."
                      : isAr
                      ? "توليد فيديو الموشن كولاج بالصوت"
                      : "Generate Motion Collage Video"}
                  </span>
                </button>
              </div>
            )}

            {/* TAB 2: 10 INDEPENDENT STUDIOS & COLLAGE THEMES */}
            {leftTab === "themes" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[11px] font-bold text-slate-200 uppercase tracking-wider">
                      {isAr ? "استوديوهات الموشن كولاج (10)" : "Independent Studios (10)"}
                    </h3>
                    <span className="text-[10px] text-slate-400 tabular-nums">
                      {isAr ? "هوية + مشاهد + موسيقى" : "Theme + Scenes + Audio"}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {MOTION_COLLAGE_TEMPLATES.map((tpl) => {
                      const th = getCollageTheme(tpl.themeId);
                      const isActiveTpl = activeStudioTemplateId === tpl.id;
                      const fpsText =
                        tpl.defaultFps === "stop_8"
                          ? "8 FPS"
                          : tpl.defaultFps === "stop_12"
                          ? "12 FPS"
                          : "60 FPS";
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => handleLoadTemplate(tpl.id)}
                          className={`w-full p-2.5 rounded-lg border text-start transition-colors ${
                            isActiveTpl
                              ? "bg-slate-900 border-amber-400"
                              : "bg-[#090C12] border-slate-800 hover:border-slate-600"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className={`text-[10px] font-extrabold tabular-nums shrink-0 ${
                                  isActiveTpl ? "text-amber-300" : "text-slate-400"
                                }`}
                              >
                                {String(tpl.studioNumber).padStart(2, "0")}
                              </span>
                              <span className="text-xs font-bold text-white truncate">
                                {isAr ? tpl.ar : tpl.en}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              {[th.bg1, th.paperColor, th.accent, th.secondary].map((c, i) => (
                                <span
                                  key={i}
                                  className="w-2.5 h-2.5 rounded-full border border-white/20"
                                  style={{ backgroundColor: c }}
                                />
                              ))}
                            </div>
                          </div>
                          <div className="text-[10px] text-amber-300/90 mt-1 tabular-nums truncate">
                            {isAr ? tpl.studioTagAr : tpl.studioTagEn} · {fpsText} · {tpl.defaultAspect}
                          </div>
                          <p className="text-[10px] text-slate-400 mt-1 leading-snug line-clamp-2">
                            {isAr ? tpl.descAr : tpl.descEn}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-slate-800 pt-3 space-y-2">
                  <h3 className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                    {isAr
                      ? `ثيمات الألوان المستقلة (${COLLAGE_THEMES.length})`
                      : `Visual Themes (${COLLAGE_THEMES.length})`}
                  </h3>
                  <div className="space-y-2">
                    {COLLAGE_THEMES.map((th) => {
                      const isCur = activeScene?.themeId === th.id;
                      return (
                        <div
                          key={th.id}
                          className={`p-2.5 rounded-lg border transition-colors ${
                            isCur
                              ? "bg-slate-900 border-amber-400"
                              : "bg-[#090C12] border-slate-800 hover:border-slate-700"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-white truncate">
                              {isAr ? th.ar : th.en}
                            </span>
                            <div className="flex items-center gap-1 shrink-0">
                              {[th.bg1, th.paperColor, th.accent, th.secondary].map((c, i) => (
                                <span
                                  key={i}
                                  className="w-3 h-3 rounded-full border border-white/20"
                                  style={{ backgroundColor: c }}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                            {isAr ? th.descAr : th.descEn}
                          </p>
                          <div className="flex gap-1.5 mt-2">
                            <button
                              type="button"
                              onClick={() => handleApplyThemeToScene(th.id, false)}
                              className="flex-1 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-bold text-slate-200 whitespace-nowrap"
                            >
                              {isAr ? "للمشهد الحالي" : "Current Scene"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleApplyThemeToScene(th.id, true)}
                              className="flex-1 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-[10px] font-bold text-amber-200 whitespace-nowrap"
                            >
                              {isAr ? "لكل المشاهد" : "All Scenes"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: FULL LAYER STACK MANAGER */}
            {leftTab === "layers" && activeScene && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setReplaceLayerId(null);
                      setShowGraphicModal(true);
                    }}
                    className="py-1.5 px-2 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 text-[10.5px] font-extrabold flex items-center justify-center gap-1"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>{isAr ? "مكتبة الصور (398+)" : "Photo Library"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileUploadInputRef.current?.click()}
                    className="py-1.5 px-2 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-100 text-[10.5px] font-bold flex items-center justify-center gap-1"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isAr ? "رفع صورة من جهازك" : "Upload Photo"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickAddKind("atlas_icon")}
                    className="py-1.5 px-2 rounded-md bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-200 text-[10.5px] font-semibold flex items-center justify-center gap-1"
                  >
                    <Sparkles className="w-3 h-3 text-sky-400" />
                    <span>{isAr ? "+ أيقونة فيكتور" : "+ Vector Icon"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickAddKind("newspaper_clipping")}
                    className="py-1.5 px-2 rounded-md bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-200 text-[10.5px] font-semibold flex items-center justify-center gap-1"
                  >
                    <Newspaper className="w-3 h-3 text-amber-400" />
                    <span>{isAr ? "+ قصاصة صحيفة" : "+ Clipping"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickAddKind("kinetic_stat")}
                    className="py-1.5 px-2 rounded-md bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-200 text-[10.5px] font-semibold flex items-center justify-center gap-1"
                  >
                    <TrendingUp className="w-3 h-3 text-emerald-400" />
                    <span>{isAr ? "+ مؤشر رقمي" : "+ Kinetic Stat"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickAddKind("animated_chart")}
                    className="py-1.5 px-2 rounded-md bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-200 text-[10.5px] font-semibold flex items-center justify-center gap-1"
                  >
                    <BarChart3 className="w-3 h-3 text-rose-400" />
                    <span>{isAr ? "+ رسم بياني" : "+ Chart"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickAddKind("sticky_note")}
                    className="py-1.5 px-2 rounded-md bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-200 text-[10.5px] font-semibold flex items-center justify-center gap-1"
                  >
                    <StickyNote className="w-3 h-3 text-yellow-300" />
                    <span>{isAr ? "+ ملاحظة لاصقة" : "+ Sticky Note"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickAddKind("callout_arrow")}
                    className="py-1.5 px-2 rounded-md bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-200 text-[10.5px] font-semibold flex items-center justify-center gap-1"
                  >
                    <ArrowUpRight className="w-3 h-3 text-amber-300" />
                    <span>{isAr ? "+ سهم إبراز" : "+ Arrow"}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleAutoPopulateCollage("current")}
                  className="w-full py-1.5 px-2.5 rounded-md bg-sky-500/15 border border-sky-400/40 hover:bg-sky-500/25 text-sky-200 text-[11px] font-bold flex items-center justify-center gap-1.5"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>{isAr ? "توزيع صور وأيقونات ذكية للمشهد" : "Smart Match Media for Scene"}</span>
                </button>

                <div className="border-t border-slate-800 pt-2.5 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <span>{isAr ? `ترتيب الطبقات (${activeScene.layers.length})` : `Layer Stack (${activeScene.layers.length})`}</span>
                    <span>{isAr ? "الأعلى بالأمام" : "Top = Front"}</span>
                  </div>

                  {[...activeScene.layers].reverse().map((lyr) => {
                    const isSel = lyr.id === selectedLayerId;
                    const kindLabel = LAYER_KIND_LABELS[lyr.kind];
                    return (
                      <div
                        key={lyr.id}
                        onClick={() => {
                          setSelectedLayerId(lyr.id);
                          setRightTab("layer");
                        }}
                        className={`p-2 rounded-lg border cursor-pointer flex items-center justify-between gap-1.5 transition-colors ${
                          isSel
                            ? "bg-slate-800/90 border-amber-400"
                            : "bg-[#090C12] border-slate-800 hover:border-slate-700"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-bold text-slate-100 truncate">
                            {lyr.name}
                          </div>
                          <div className="text-[9.5px] text-slate-400 tabular-nums">
                            {isAr ? kindLabel.ar : kindLabel.en} • {Math.round(lyr.startPct * 100)}%–{Math.round(lyr.endPct * 100)}%
                          </div>
                        </div>

                        <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            title={isAr ? "تقديم للأمام" : "Bring Forward"}
                            onClick={() => handleMoveLayerOrder(lyr.id, "up")}
                            className="p-1 rounded hover:bg-slate-700 text-slate-400 hover:text-white"
                          >
                            <ChevronUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            title={isAr ? "إرسال للخلف" : "Send Backward"}
                            onClick={() => handleMoveLayerOrder(lyr.id, "down")}
                            className="p-1 rounded hover:bg-slate-700 text-slate-400 hover:text-white"
                          >
                            <ChevronDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            title={lyr.visible ? (isAr ? "إخفاء" : "Hide") : (isAr ? "إظهار" : "Show")}
                            onClick={() => updateLayerById(lyr.id, { visible: !lyr.visible })}
                            className="p-1 rounded hover:bg-slate-700 text-slate-400 hover:text-white"
                          >
                            {lyr.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3 text-rose-400" />}
                          </button>
                          <button
                            type="button"
                            title={lyr.locked ? (isAr ? "فك القفل" : "Unlock") : (isAr ? "قفل" : "Lock")}
                            onClick={() => updateLayerById(lyr.id, { locked: !lyr.locked })}
                            className="p-1 rounded hover:bg-slate-700 text-slate-400 hover:text-white"
                          >
                            {lyr.locked ? <Lock className="w-3 h-3 text-amber-400" /> : <Unlock className="w-3 h-3" />}
                          </button>
                          <button
                            type="button"
                            title={isAr ? "تكرار" : "Duplicate"}
                            onClick={() => handleDuplicateLayer(lyr)}
                            className="p-1 rounded hover:bg-slate-700 text-slate-400 hover:text-white"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            title={isAr ? "حذف" : "Delete"}
                            onClick={() => handleDeleteLayer(lyr.id)}
                            className="p-1 rounded hover:bg-rose-950 text-slate-400 hover:text-rose-300"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 4: VOICEOVER & SOUNDTRACK */}
            {leftTab === "audio" && (
              <div className="space-y-3">
                <label className="flex items-center justify-between p-2.5 rounded-lg bg-[#080B11] border border-slate-800 cursor-pointer">
                  <span className="text-xs font-bold text-slate-100">
                    {isAr ? "تفعيل التعليق الصوتي الطبيعي" : "Enable Neural Voiceover"}
                  </span>
                  <input
                    type="checkbox"
                    checked={enableVoice}
                    onChange={(e) => setEnableVoice(e.target.checked)}
                    className="accent-amber-400"
                  />
                </label>

                <div className="space-y-2">
                  <div>
                    <label className="text-[10px] font-semibold text-slate-400 block mb-1">
                      {isAr ? "الصوت المختار" : "Narrator Voice"}
                    </label>
                    <select
                      value={voiceId}
                      onChange={(e) => {
                        setVoiceId(e.target.value);
                        audioSigRef.current = "";
                      }}
                      className="w-full bg-[#080B11] border border-slate-800 rounded-md px-2 py-1.5 text-[11px] text-slate-100 outline-none"
                    >
                      {voicesForLang.map((v) => (
                        <option key={v.id} value={v.id}>
                          {isAr ? v.labelAr : v.labelEn}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-semibold text-slate-400 block mb-1">
                      {isAr ? "أسلوب الإلقاء" : "Delivery Style"}
                    </label>
                    <select
                      value={voiceDeliveryStyle}
                      onChange={(e) => {
                        setVoiceDeliveryStyle(e.target.value as VoiceDeliveryStyle);
                        audioSigRef.current = "";
                      }}
                      className="w-full bg-[#080B11] border border-slate-800 rounded-md px-2 py-1.5 text-[11px] text-slate-100 outline-none"
                    >
                      {VOICE_DELIVERY_STYLES.map((st) => (
                        <option key={st.id} value={st.id}>
                          {isAr ? st.ar : st.en}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                        <span>{isAr ? "سرعة الكلام" : "Rate"}</span>
                        <span className="tabular-nums">{voiceRate.toFixed(2)}x</span>
                      </div>
                      <input
                        type="range"
                        min={0.8}
                        max={1.3}
                        step={0.05}
                        value={voiceRate}
                        onChange={(e) => {
                          setVoiceRate(Number(e.target.value));
                          audioSigRef.current = "";
                        }}
                        className="w-full accent-amber-400"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                        <span>{isAr ? "طبقة الصوت" : "Pitch"}</span>
                        <span className="tabular-nums">{voicePitchHz > 0 ? `+${voicePitchHz}` : voicePitchHz}Hz</span>
                      </div>
                      <input
                        type="range"
                        min={-12}
                        max={12}
                        step={1}
                        value={voicePitchHz}
                        onChange={(e) => {
                          setVoicePitchHz(Number(e.target.value));
                          audioSigRef.current = "";
                        }}
                        className="w-full accent-amber-400"
                      />
                    </div>
                  </div>

                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (!activeScene?.narration.trim()) return;
                        getMixer().ensureRunning().then(() =>
                          getMixer().playVoicePreview(
                            activeScene.narration,
                            outputLang,
                            voiceId,
                            voiceRate,
                            voicePitchHz,
                            voiceDeliveryStyle
                          )
                        );
                      }}
                      className="flex-1 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-100 text-[11px] font-bold"
                    >
                      {isAr ? "تجربة صوت المشهد" : "Preview Scene Voice"}
                    </button>
                    <button
                      type="button"
                      disabled={isSyncingAudio}
                      onClick={() => syncAllVoices(scenes)}
                      className="flex-1 py-1.5 rounded-md bg-amber-500/20 border border-amber-400/40 hover:bg-amber-500/30 text-amber-200 text-[11px] font-bold"
                    >
                      {isSyncingAudio ? (isAr ? "جارٍ المزامنة..." : "Syncing...") : (isAr ? "مزامنة كل الأصوات" : "Sync All")}
                    </button>
                  </div>
                </div>

                <div className="border-t border-slate-800 pt-3 space-y-2">
                  <label className="text-[10px] font-semibold text-slate-400 block">
                    {isAr ? "الموسيقى الخلفية" : "Background Score"}
                  </label>
                  <select
                    value={musicMood}
                    onChange={(e) => setMusicMood(e.target.value as MusicMood)}
                    className="w-full bg-[#080B11] border border-slate-800 rounded-md px-2 py-1.5 text-[11px] text-slate-100 outline-none"
                  >
                    {MUSIC_MOODS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {isAr ? m.ar : m.en}
                      </option>
                    ))}
                    {customMusicName && (
                      <option value="custom">
                        {isAr ? `مخصص: ${customMusicName}` : `Custom: ${customMusicName}`}
                      </option>
                    )}
                  </select>

                  <button
                    type="button"
                    onClick={() => customAudioInputRef.current?.click()}
                    className="w-full py-1.5 rounded-md bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-200 text-[11px] font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Music className="w-3.5 h-3.5 text-amber-400" />
                    <span>{isAr ? "رفع موسيقى من جهازك (MP3/WAV)" : "Upload Custom Music"}</span>
                  </button>

                  <div>
                    <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                      <span>{isAr ? "مستوى صوت الراوي" : "Voice Level"}</span>
                      <span className="tabular-nums">{Math.round(voiceVol * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1.4}
                      step={0.05}
                      value={voiceVol}
                      onChange={(e) => setVoiceVol(Number(e.target.value))}
                      className="w-full accent-amber-400"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                      <span>{isAr ? "مستوى الموسيقى" : "Music Level"}</span>
                      <span className="tabular-nums">{Math.round(musicVol * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={0.8}
                      step={0.02}
                      value={musicVol}
                      onChange={(e) => setMusicVol(Number(e.target.value))}
                      className="w-full accent-sky-400"
                    />
                  </div>
                </div>

                {audioStatus && <p className="text-[10.5px] text-amber-300">{audioStatus}</p>}
              </div>
            )}
          </div>
        </aside>

        {/* CENTER: INTERACTIVE STAGE + QUICK DOCK + MULTI-SCENE TIMELINE */}
        <main className="flex-1 min-w-0 flex flex-col bg-[#06080D] overflow-hidden">
          {/* Clean Unboxed Stage Context Line */}
          <div className="h-8 px-4 border-b border-slate-800/70 flex items-center justify-between text-[11px] text-slate-400 shrink-0 gap-3">
            <div className="flex items-center gap-2 truncate">
              <span className="font-bold text-slate-200 tabular-nums">
                {isAr
                  ? `المشهد ${activeSceneIdx + 1} من ${scenes.length}`
                  : `Scene ${activeSceneIdx + 1} of ${scenes.length}`}
              </span>
              {activeStudioTemplate && (
                <>
                  <span>·</span>
                  <span className="text-amber-300 font-semibold truncate">
                    {isAr ? activeStudioTemplate.ar : activeStudioTemplate.en}
                  </span>
                </>
              )}
              <span>·</span>
              <span className="truncate">{isAr ? activeThemeDef.ar : activeThemeDef.en}</span>
              <span>·</span>
              <span className="tabular-nums">
                {activeScene?.motionFps === "stop_8"
                  ? "8 FPS"
                  : activeScene?.motionFps === "stop_12"
                  ? "12 FPS"
                  : "60 FPS"}
              </span>
            </div>
            <div className="text-[10.5px] text-slate-400 truncate">
              {selectedLayer
                ? `${isAr ? "المحدد:" : "Selected:"} ${selectedLayer.name} (${Math.round(selectedLayer.x * 100)}%, ${Math.round(selectedLayer.y * 100)}%)`
                : isAr
                ? "انقر واسحب أي عنصر على اللوحة لتحريكه مباشرة"
                : "Click and drag any layer directly on the canvas"}
            </div>
          </div>

          {/* Interactive Canvas Container */}
          <div className="flex-1 min-h-0 p-3 flex items-center justify-center overflow-hidden">
            <div className="relative max-w-full max-h-full flex items-center justify-center shadow-2xl rounded-lg overflow-hidden border border-slate-800">
              <canvas
                ref={canvasRef}
                width={aspectDims.w}
                height={aspectDims.h}
                onPointerDown={handleCanvasPointerDown}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={handleCanvasPointerUp}
                onPointerCancel={handleCanvasPointerUp}
                style={{
                  maxHeight: "calc(100vh - 230px)",
                  maxWidth: "100%",
                  aspectRatio: `${aspectDims.w} / ${aspectDims.h}`,
                  touchAction: "none",
                }}
                className="block bg-black cursor-grab active:cursor-grabbing"
              />
            </div>
          </div>

          {/* Quick Collage Layer Creation Bar */}
          <div className="px-3 py-1.5 bg-[#0D111A] border-t border-slate-800/80 flex items-center gap-1.5 overflow-x-auto shrink-0">
            <button
              type="button"
              onClick={() => setLeftTab("themes")}
              className="px-2 py-1 rounded bg-slate-900 border border-slate-700 hover:border-amber-400 text-amber-300 text-[10.5px] font-bold whitespace-nowrap shrink-0 flex items-center gap-1"
            >
              <Palette className="w-3 h-3" />
              <span>{isAr ? "10 استوديوهات" : "10 Studios"}</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickAddKind("cutout_photo")}
              className="px-2 py-1 rounded bg-amber-500/15 border border-amber-400/40 hover:bg-amber-500/25 text-amber-200 text-[10.5px] font-bold whitespace-nowrap shrink-0 flex items-center gap-1"
            >
              <ImageIcon className="w-3 h-3" />
              <span>{isAr ? "+ صورة من المكتبة" : "+ Photo"}</span>
            </button>
            <button
              type="button"
              onClick={() => fileUploadInputRef.current?.click()}
              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10.5px] font-semibold whitespace-nowrap shrink-0 flex items-center gap-1"
            >
              <Upload className="w-3 h-3" />
              <span>{isAr ? "+ رفع صورة" : "+ Upload"}</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickAddKind("atlas_icon")}
              className="px-2 py-1 rounded bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-200 text-[10.5px] font-semibold whitespace-nowrap shrink-0"
            >
              {isAr ? "+ أيقونة" : "+ Icon"}
            </button>
            <button
              type="button"
              onClick={() => handleQuickAddKind("newspaper_clipping")}
              className="px-2 py-1 rounded bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-200 text-[10.5px] font-semibold whitespace-nowrap shrink-0"
            >
              {isAr ? "+ قصاصة صحيفة" : "+ Clipping"}
            </button>
            <button
              type="button"
              onClick={() => handleQuickAddKind("kinetic_stat")}
              className="px-2 py-1 rounded bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-200 text-[10.5px] font-semibold whitespace-nowrap shrink-0"
            >
              {isAr ? "+ مؤشر رقمي" : "+ Stat"}
            </button>
            <button
              type="button"
              onClick={() => handleQuickAddKind("animated_chart")}
              className="px-2 py-1 rounded bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-200 text-[10.5px] font-semibold whitespace-nowrap shrink-0"
            >
              {isAr ? "+ رسم بياني" : "+ Chart"}
            </button>
            <button
              type="button"
              onClick={() => handleQuickAddKind("sticky_note")}
              className="px-2 py-1 rounded bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-200 text-[10.5px] font-semibold whitespace-nowrap shrink-0"
            >
              {isAr ? "+ ملاحظة" : "+ Note"}
            </button>
            <button
              type="button"
              onClick={() => handleQuickAddKind("callout_arrow")}
              className="px-2 py-1 rounded bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-200 text-[10.5px] font-semibold whitespace-nowrap shrink-0"
            >
              {isAr ? "+ سهم" : "+ Arrow"}
            </button>
            <button
              type="button"
              onClick={() => handleAutoPopulateCollage("current")}
              className="px-2 py-1 rounded bg-sky-500/15 border border-sky-400/40 hover:bg-sky-500/25 text-sky-200 text-[10.5px] font-bold whitespace-nowrap shrink-0 ms-auto flex items-center gap-1"
            >
              <Wand2 className="w-3 h-3" />
              <span>{isAr ? "مطابقة صور بالذكاء الاصطناعي" : "AI Match Photos"}</span>
            </button>
          </div>

          {/* Scrubber + Multi-Scene Storyboard Strip */}
          <div className="bg-[#0B0F17] border-t border-slate-800/90 px-3 py-2 space-y-2 shrink-0">
            <input
              type="range"
              min={0}
              max={Math.max(0.1, totalDurationSec)}
              step={0.05}
              value={Math.min(currentTimeSec, totalDurationSec)}
              onChange={(e) => {
                const nextT = Number(e.target.value);
                timelineSecRef.current = nextT;
                setCurrentTimeSec(nextT);
              }}
              aria-label={isAr ? "شريط الزمن" : "Timeline Scrubber"}
              className="w-full h-1.5 accent-amber-400 cursor-pointer"
            />

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {scenes.map((sc, idx) => {
                const active = idx === activeSceneIdx;
                const scTheme = getCollageTheme(sc.themeId);
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => handleJumpToScene(idx)}
                    className={`min-w-[140px] max-w-[170px] p-1.5 rounded-md border text-start shrink-0 transition-colors ${
                      active
                        ? "bg-slate-800 border-amber-400"
                        : "bg-[#090C12] border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-extrabold text-amber-300 tabular-nums">
                        #{idx + 1}
                      </span>
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white/20"
                        style={{ backgroundColor: scTheme.accent }}
                      />
                      <span className="text-[10px] font-mono tabular-nums text-slate-400 ms-auto">
                        {sc.durationSec}s
                      </span>
                    </div>
                    <div className="text-[10.5px] font-semibold text-slate-100 truncate mt-0.5">
                      {sc.headline}
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleAddScene}
                className="px-2.5 py-2 rounded-md border border-dashed border-slate-700 hover:border-amber-400 text-slate-300 hover:text-amber-300 text-[10.5px] font-bold shrink-0 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isAr ? "مشهد" : "Scene"}</span>
              </button>

              <button
                type="button"
                onClick={handleDuplicateActiveScene}
                title={isAr ? "تكرار المشهد الحالي" : "Duplicate Current Scene"}
                className="p-2 rounded-md bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-300 shrink-0"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                disabled={scenes.length <= 1}
                onClick={handleDeleteActiveScene}
                title={isAr ? "حذف المشهد الحالي" : "Delete Current Scene"}
                className="p-2 rounded-md bg-slate-900 border border-slate-800 hover:border-rose-500/50 disabled:opacity-40 text-slate-300 hover:text-rose-300 shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </main>

        {/* RIGHT INSPECTOR: Layer Properties & Scene / Script Doctor */}
        <aside className="w-[320px] shrink-0 bg-[#0D111A] border-s border-slate-800/90 flex flex-col min-h-0">
          <div className="grid grid-cols-2 border-b border-slate-800/90 shrink-0">
            <button
              type="button"
              onClick={() => setRightTab("layer")}
              className={`py-2.5 text-[11px] font-bold border-b-2 flex items-center justify-center gap-1.5 ${
                rightTab === "layer"
                  ? "border-amber-400 text-amber-300 bg-slate-900/50"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>{isAr ? "خصائص الطبقة" : "Layer"}</span>
            </button>
            <button
              type="button"
              onClick={() => setRightTab("scene")}
              className={`py-2.5 text-[11px] font-bold border-b-2 flex items-center justify-center gap-1.5 ${
                rightTab === "scene"
                  ? "border-amber-400 text-amber-300 bg-slate-900/50"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              <span>{isAr ? "المشهد والسيناريو" : "Scene & Script"}</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {/* RIGHT TAB 1: SELECTED LAYER INSPECTOR */}
            {rightTab === "layer" && !selectedLayer && (
              <div className="p-4 rounded-lg bg-[#080B11] border border-slate-800 text-center space-y-2">
                <p className="text-xs font-semibold text-slate-300">
                  {isAr ? "لم يتم تحديد أي طبقة" : "No Layer Selected"}
                </p>
                <p className="text-[11px] text-slate-400">
                  {isAr
                    ? "انقر على أي صورة أو قصاصة أو مؤشر فوق اللوحة أو من قائمة الطبقات لتعديل حركته وأسلوبه."
                    : "Click any element on the canvas or from the Layers tab to edit its animation and styling."}
                </p>
              </div>
            )}

            {rightTab === "layer" && selectedLayer && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <input
                    value={selectedLayer.name}
                    onChange={(e) => updateLayerById(selectedLayer.id, { name: e.target.value })}
                    className="flex-1 bg-[#080B11] border border-slate-800 focus:border-amber-400 rounded-md px-2 py-1 text-xs font-bold text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleDeleteLayer(selectedLayer.id)}
                    className="p-1.5 rounded-md bg-rose-950/50 border border-rose-500/40 text-rose-300 hover:bg-rose-900/60"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Kind-Specific Editors */}
                {selectedLayer.kind === "cutout_photo" && (
                  <div className="space-y-2 p-2.5 rounded-lg bg-[#080B11] border border-slate-800">
                    <input
                      value={selectedLayer.caption || ""}
                      onChange={(e) => updateLayerById(selectedLayer.id, { caption: e.target.value })}
                      placeholder={isAr ? "التعليق أسفل الصورة..." : "Photo caption..."}
                      className="w-full bg-[#0D111A] border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-100 outline-none"
                    />
                    <div className="flex items-center gap-3 text-[11px]">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedLayer.showCaption ?? true}
                          onChange={(e) =>
                            updateLayerById(selectedLayer.id, { showCaption: e.target.checked })
                          }
                          className="accent-amber-400"
                        />
                        <span>{isAr ? "إظهار التعليق" : "Caption"}</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(selectedLayer.grayscale)}
                          onChange={(e) =>
                            updateLayerById(selectedLayer.id, { grayscale: e.target.checked })
                          }
                          className="accent-amber-400"
                        />
                        <span>{isAr ? "أبيض وأسود" : "B&W"}</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(selectedLayer.duotone)}
                          onChange={(e) =>
                            updateLayerById(selectedLayer.id, { duotone: e.target.checked })
                          }
                          className="accent-amber-400"
                        />
                        <span>{isAr ? "ثنائي اللون" : "Duotone"}</span>
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setReplaceLayerId(selectedLayer.id);
                        setShowGraphicModal(true);
                      }}
                      className="w-full py-1 rounded bg-slate-800 hover:bg-slate-700 text-[10.5px] font-bold text-amber-200"
                    >
                      {isAr ? "استبدال من المكتبة" : "Replace From Library"}
                    </button>
                  </div>
                )}

                {selectedLayer.kind === "atlas_icon" && (
                  <div className="space-y-2 p-2.5 rounded-lg bg-[#080B11] border border-slate-800">
                    <label className="text-[10px] text-slate-400 block">
                      {isAr ? "نمط عرض الأيقونة" : "Icon Presentation"}
                    </label>
                    <select
                      value={selectedLayer.iconStyle || "editorial_seal"}
                      onChange={(e) =>
                        updateLayerById(selectedLayer.id, {
                          iconStyle: e.target.value as IconPresentationStyle,
                        })
                      }
                      className="w-full bg-[#0D111A] border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-100 outline-none"
                    >
                      {ICON_STYLE_OPTIONS.map((st) => (
                        <option key={st.id} value={st.id}>
                          {isAr ? st.ar : st.en}
                        </option>
                      ))}
                    </select>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setReplaceLayerId(selectedLayer.id);
                          setShowIconModal(true);
                        }}
                        className="flex-1 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[10.5px] font-bold text-sky-200"
                      >
                        {isAr ? "تغيير الأيقونة" : "Pick Icon"}
                      </button>
                      <span className="text-[10px] text-slate-500 self-center">
                        {UNIVERSAL_ICON_ATLAS.find((i) => i.id === selectedLayer.iconId)?.en || ""}
                      </span>
                    </div>
                  </div>
                )}

                {(selectedLayer.kind === "newspaper_clipping" ||
                  selectedLayer.kind === "sticky_note") && (
                  <div className="space-y-2 p-2.5 rounded-lg bg-[#080B11] border border-slate-800">
                    {selectedLayer.kind === "newspaper_clipping" && (
                      <input
                        value={selectedLayer.sourceTag || ""}
                        onChange={(e) =>
                          updateLayerById(selectedLayer.id, { sourceTag: e.target.value })
                        }
                        placeholder={isAr ? "المصدر / الكود الأرشيفي" : "Source Tag"}
                        className="w-full bg-[#0D111A] border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-100 outline-none"
                      />
                    )}
                    <input
                      value={selectedLayer.title || ""}
                      onChange={(e) => updateLayerById(selectedLayer.id, { title: e.target.value })}
                      placeholder={isAr ? "العنوان الرئيسي" : "Headline"}
                      className="w-full bg-[#0D111A] border border-slate-800 rounded px-2 py-1 text-[11px] font-bold text-slate-100 outline-none"
                    />
                    <textarea
                      rows={3}
                      value={selectedLayer.bodyText || ""}
                      onChange={(e) =>
                        updateLayerById(selectedLayer.id, { bodyText: e.target.value })
                      }
                      placeholder={isAr ? "النص الداخلي للوثيقة..." : "Document body copy..."}
                      className="w-full bg-[#0D111A] border border-slate-800 rounded p-2 text-[11px] text-slate-100 outline-none resize-none"
                    />
                    {selectedLayer.kind === "newspaper_clipping" && (
                      <input
                        value={selectedLayer.highlightPhrase || ""}
                        onChange={(e) =>
                          updateLayerById(selectedLayer.id, { highlightPhrase: e.target.value })
                        }
                        placeholder={isAr ? "عبارة الهايلايتر المضيء" : "Highlighter sweep phrase"}
                        className="w-full bg-[#0D111A] border border-slate-800 rounded px-2 py-1 text-[11px] text-amber-200 outline-none"
                      />
                    )}
                  </div>
                )}

                {selectedLayer.kind === "kinetic_stat" && (
                  <div className="space-y-2 p-2.5 rounded-lg bg-[#080B11] border border-slate-800">
                    <div className="grid grid-cols-3 gap-1.5">
                      <input
                        value={selectedLayer.statPrefix || ""}
                        onChange={(e) =>
                          updateLayerById(selectedLayer.id, { statPrefix: e.target.value })
                        }
                        placeholder="+"
                        className="bg-[#0D111A] border border-slate-800 rounded px-2 py-1 text-[11px] text-center text-slate-100 outline-none"
                      />
                      <input
                        type="number"
                        value={selectedLayer.statValue ?? 0}
                        onChange={(e) =>
                          updateLayerById(selectedLayer.id, { statValue: Number(e.target.value) })
                        }
                        className="bg-[#0D111A] border border-slate-800 rounded px-2 py-1 text-[11px] text-center font-bold text-amber-300 tabular-nums outline-none"
                      />
                      <input
                        value={selectedLayer.statSuffix || ""}
                        onChange={(e) =>
                          updateLayerById(selectedLayer.id, { statSuffix: e.target.value })
                        }
                        placeholder="%"
                        className="bg-[#0D111A] border border-slate-800 rounded px-2 py-1 text-[11px] text-center text-slate-100 outline-none"
                      />
                    </div>
                    <input
                      value={selectedLayer.statLabel || ""}
                      onChange={(e) =>
                        updateLayerById(selectedLayer.id, { statLabel: e.target.value })
                      }
                      placeholder={isAr ? "تسمية المؤشر" : "Metric Label"}
                      className="w-full bg-[#0D111A] border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-100 outline-none"
                    />
                    <input
                      value={selectedLayer.statDelta || ""}
                      onChange={(e) =>
                        updateLayerById(selectedLayer.id, { statDelta: e.target.value })
                      }
                      placeholder={isAr ? "وسم إضافي (مثلاً: رقم قياسي)" : "Badge label"}
                      className="w-full bg-[#0D111A] border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-100 outline-none"
                    />
                  </div>
                )}

                {selectedLayer.kind === "animated_chart" && (
                  <div className="space-y-2 p-2.5 rounded-lg bg-[#080B11] border border-slate-800">
                    <select
                      value={selectedLayer.chartKind || "bar_rise"}
                      onChange={(e) =>
                        updateLayerById(selectedLayer.id, { chartKind: e.target.value as ChartKind })
                      }
                      className="w-full bg-[#0D111A] border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-100 outline-none"
                    >
                      <option value="bar_rise">{isAr ? "أعمدة صاعدة" : "Rising Bars"}</option>
                      <option value="line_trend">{isAr ? "منحنى خطي متسارع" : "Line Trend"}</option>
                      <option value="donut_share">{isAr ? "نسبة دائرية (Donut)" : "Donut Share"}</option>
                    </select>
                    <input
                      value={selectedLayer.chartTitle || ""}
                      onChange={(e) =>
                        updateLayerById(selectedLayer.id, { chartTitle: e.target.value })
                      }
                      placeholder={isAr ? "عنوان الرسم البياني" : "Chart Title"}
                      className="w-full bg-[#0D111A] border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-100 outline-none"
                    />
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">
                        {isAr ? "القيم الرقمية (مفصولة بفاصلة)" : "Values (comma-separated)"}
                      </label>
                      <input
                        value={(selectedLayer.chartValues || []).join(", ")}
                        onChange={(e) => {
                          const nums = e.target.value
                            .split(",")
                            .map((s) => Number(s.trim()))
                            .filter((n) => Number.isFinite(n));
                          if (nums.length > 0) updateLayerById(selectedLayer.id, { chartValues: nums });
                        }}
                        dir="ltr"
                        className="w-full bg-[#0D111A] border border-slate-800 rounded px-2 py-1 text-[11px] font-mono text-slate-100 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">
                        {isAr ? "التسميات (مفصولة بفاصلة)" : "Labels (comma-separated)"}
                      </label>
                      <input
                        value={(selectedLayer.chartLabels || []).join(", ")}
                        onChange={(e) =>
                          updateLayerById(selectedLayer.id, {
                            chartLabels: e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        className="w-full bg-[#0D111A] border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-100 outline-none"
                      />
                    </div>
                  </div>
                )}

                {selectedLayer.kind === "callout_arrow" && (
                  <div className="space-y-2 p-2.5 rounded-lg bg-[#080B11] border border-slate-800">
                    <select
                      value={selectedLayer.calloutKind || "curved_arrow"}
                      onChange={(e) =>
                        updateLayerById(selectedLayer.id, {
                          calloutKind: e.target.value as "curved_arrow" | "highlight_circle" | "red_underline",
                        })
                      }
                      className="w-full bg-[#0D111A] border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-100 outline-none"
                    >
                      <option value="curved_arrow">{isAr ? "سهم منحني مرسوم" : "Hand-Drawn Curved Arrow"}</option>
                      <option value="highlight_circle">{isAr ? "دائرة إبراز حمراء" : "Red Marker Circle"}</option>
                      <option value="red_underline">{isAr ? "تسطير مزدوج" : "Double Underline"}</option>
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] text-slate-400">{isAr ? "اتجاه أفقي dX" : "Target dX"}</span>
                        <input
                          type="range"
                          min={-0.35}
                          max={0.35}
                          step={0.01}
                          value={selectedLayer.calloutTargetDx ?? 0.14}
                          onChange={(e) =>
                            updateLayerById(selectedLayer.id, { calloutTargetDx: Number(e.target.value) })
                          }
                          className="w-full accent-amber-400"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400">{isAr ? "اتجاه رأسي dY" : "Target dY"}</span>
                        <input
                          type="range"
                          min={-0.35}
                          max={0.35}
                          step={0.01}
                          value={selectedLayer.calloutTargetDy ?? -0.07}
                          onChange={(e) =>
                            updateLayerById(selectedLayer.id, { calloutTargetDy: Number(e.target.value) })
                          }
                          className="w-full accent-amber-400"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Paper Cutout Style & Attachment */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">
                      {isAr ? "أسلوب القص" : "Cutout Style"}
                    </label>
                    <select
                      value={selectedLayer.cutoutStyle}
                      onChange={(e) =>
                        updateLayerById(selectedLayer.id, { cutoutStyle: e.target.value as CutoutStyle })
                      }
                      className="w-full bg-[#080B11] border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-100 outline-none"
                    >
                      {CUTOUT_STYLES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {isAr ? c.ar : c.en}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">
                      {isAr ? "مثبّت ورقي" : "Attachment"}
                    </label>
                    <select
                      value={selectedLayer.attachment}
                      onChange={(e) =>
                        updateLayerById(selectedLayer.id, {
                          attachment: e.target.value as CollageAttachment,
                        })
                      }
                      className="w-full bg-[#080B11] border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-100 outline-none"
                    >
                      {ATTACHMENTS.map((a) => (
                        <option key={a.id} value={a.id}>
                          {isAr ? a.ar : a.en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Entrance & Idle Loop Animations */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">
                      {isAr ? "حركة الدخول" : "Entrance"}
                    </label>
                    <select
                      value={selectedLayer.entrance}
                      onChange={(e) =>
                        updateLayerById(selectedLayer.id, {
                          entrance: e.target.value as LayerEntranceAnim,
                        })
                      }
                      className="w-full bg-[#080B11] border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-100 outline-none"
                    >
                      {ENTRANCE_ANIMS.map((an) => (
                        <option key={an.id} value={an.id}>
                          {isAr ? an.ar : an.en}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">
                      {isAr ? "الحركة المستمرة" : "Idle Motion"}
                    </label>
                    <select
                      value={selectedLayer.idle}
                      onChange={(e) =>
                        updateLayerById(selectedLayer.id, { idle: e.target.value as LayerIdleAnim })
                      }
                      className="w-full bg-[#080B11] border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-100 outline-none"
                    >
                      {IDLE_ANIMS.map((id) => (
                        <option key={id.id} value={id.id}>
                          {isAr ? id.ar : id.en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Transform Controls */}
                <div className="space-y-2 border-t border-slate-800 pt-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>X</span>
                        <span className="tabular-nums">{Math.round(selectedLayer.x * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0.05}
                        max={0.95}
                        step={0.01}
                        value={selectedLayer.x}
                        onChange={(e) => updateLayerById(selectedLayer.id, { x: Number(e.target.value) })}
                        className="w-full accent-amber-400"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Y</span>
                        <span className="tabular-nums">{Math.round(selectedLayer.y * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0.05}
                        max={0.92}
                        step={0.01}
                        value={selectedLayer.y}
                        onChange={(e) => updateLayerById(selectedLayer.id, { y: Number(e.target.value) })}
                        className="w-full accent-amber-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>{isAr ? "الحجم" : "Scale"}</span>
                        <span className="tabular-nums">{selectedLayer.scale.toFixed(2)}x</span>
                      </div>
                      <input
                        type="range"
                        min={0.4}
                        max={1.9}
                        step={0.02}
                        value={selectedLayer.scale}
                        onChange={(e) =>
                          updateLayerById(selectedLayer.id, { scale: Number(e.target.value) })
                        }
                        className="w-full accent-amber-400"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>{isAr ? "الدوران" : "Rotation"}</span>
                        <span className="tabular-nums">{Math.round(selectedLayer.rotation)}°</span>
                      </div>
                      <input
                        type="range"
                        min={-30}
                        max={30}
                        step={0.5}
                        value={selectedLayer.rotation}
                        onChange={(e) =>
                          updateLayerById(selectedLayer.id, { rotation: Number(e.target.value) })
                        }
                        className="w-full accent-amber-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>{isAr ? "بداية الظهور" : "In %"}</span>
                        <span className="tabular-nums">{Math.round(selectedLayer.startPct * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={0.85}
                        step={0.02}
                        value={selectedLayer.startPct}
                        onChange={(e) =>
                          updateLayerById(selectedLayer.id, {
                            startPct: Math.min(Number(e.target.value), selectedLayer.endPct - 0.1),
                          })
                        }
                        className="w-full accent-sky-400"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>{isAr ? "نهاية الظهور" : "Out %"}</span>
                        <span className="tabular-nums">{Math.round(selectedLayer.endPct * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0.15}
                        max={1}
                        step={0.02}
                        value={selectedLayer.endPct}
                        onChange={(e) =>
                          updateLayerById(selectedLayer.id, {
                            endPct: Math.max(Number(e.target.value), selectedLayer.startPct + 0.1),
                          })
                        }
                        className="w-full accent-sky-400"
                      />
                    </div>
                  </div>
                </div>

                {/* Accent Swatches */}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] text-slate-400">{isAr ? "لون الإبراز" : "Accent"}</span>
                  <div className="flex gap-1.5">
                    {["#F59E0B", "#EF4444", "#38BDF8", "#10B981", "#FDE047", "#EC4899"].map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => updateLayerById(selectedLayer.id, { accentColor: hex })}
                        className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                          selectedLayer.accentColor === hex ? "border-white scale-110" : "border-white/20"
                        }`}
                        style={{ backgroundColor: hex }}
                      >
                        {selectedLayer.accentColor === hex && <Check className="w-3 h-3 text-slate-950" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* RIGHT TAB 2: SCENE CAMERA, TEXTURE & AI SCRIPT DOCTOR */}
            {rightTab === "scene" && activeScene && (
              <div className="space-y-3">
                {/* AI Script Doctor */}
                <div className="p-2.5 rounded-lg bg-[#080B11] border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
                      <Wand2 className="w-3.5 h-3.5" />
                      <span>{isAr ? "محسّن السيناريو الذكي" : "AI Script Doctor"}</span>
                    </span>
                  </div>
                  <select
                    value={enhanceGoal}
                    onChange={(e) => setEnhanceGoal(e.target.value as EnhanceGoal)}
                    className="w-full bg-[#0D111A] border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-100 outline-none"
                  >
                    {ENHANCE_GOALS.map((g) => (
                      <option key={g.id} value={g.id}>
                        {isAr ? g.ar : g.en}
                      </option>
                    ))}
                  </select>
                  <input
                    value={enhanceCustomNote}
                    onChange={(e) => setEnhanceCustomNote(e.target.value)}
                    placeholder={isAr ? "توجيه خاص (اختياري)..." : "Optional custom note..."}
                    className="w-full bg-[#0D111A] border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-100 outline-none"
                  />
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      disabled={isEnhancing}
                      onClick={() => handleEnhanceScenes("current")}
                      className="flex-1 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[10.5px] font-bold text-slate-100"
                    >
                      {isEnhancing ? "..." : isAr ? "تحسين المشهد" : "Polish Scene"}
                    </button>
                    <button
                      type="button"
                      disabled={isEnhancing}
                      onClick={() => handleEnhanceScenes("all")}
                      className="flex-1 py-1 rounded bg-amber-500/20 border border-amber-400/40 hover:bg-amber-500/30 text-[10.5px] font-bold text-amber-200"
                    >
                      {isEnhancing ? "..." : isAr ? "تحسين كل المشاهد" : "Polish All"}
                    </button>
                  </div>
                </div>

                {/* Headline & Narration */}
                <div className="space-y-2">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">
                      {isAr ? "عنوان المشهد" : "Scene Headline"}
                    </label>
                    <input
                      value={activeScene.headline}
                      onChange={(e) => updateActiveScene({ headline: e.target.value })}
                      className="w-full bg-[#080B11] border border-slate-800 focus:border-amber-400 rounded-md px-2.5 py-1.5 text-xs font-bold text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">
                      {isAr ? "نص التعليق الصوتي والترجمة" : "Voiceover & Subtitle Script"}
                    </label>
                    <textarea
                      rows={3}
                      value={activeScene.narration}
                      onChange={(e) => updateActiveScene({ narration: e.target.value })}
                      className="w-full bg-[#080B11] border border-slate-800 focus:border-amber-400 rounded-md p-2 text-xs text-slate-100 outline-none resize-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">
                        {isAr ? "كلمة التمييز" : "Highlight Word"}
                      </label>
                      <input
                        value={activeScene.subtitleEmphasis || ""}
                        onChange={(e) => updateActiveScene({ subtitleEmphasis: e.target.value })}
                        className="w-full bg-[#080B11] border border-slate-800 rounded px-2 py-1 text-[11px] text-amber-200 outline-none"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                        <span>{isAr ? "المدة" : "Duration"}</span>
                        <span className="tabular-nums">{activeScene.durationSec}s</span>
                      </div>
                      <input
                        type="range"
                        min={3}
                        max={20}
                        step={0.5}
                        value={activeScene.durationSec}
                        onChange={(e) =>
                          updateActiveScene({ durationSec: Number(e.target.value) })
                        }
                        className="w-full accent-amber-400"
                      />
                    </div>
                  </div>
                </div>

                {/* Camera, Transition, FPS */}
                <div className="space-y-2 border-t border-slate-800 pt-2.5">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">
                      {isAr ? "حركة الكاميرا" : "Camera Move"}
                    </label>
                    <select
                      value={activeScene.cameraMove}
                      onChange={(e) =>
                        updateActiveScene({ cameraMove: e.target.value as CollageCameraMove })
                      }
                      className="w-full bg-[#080B11] border border-slate-800 rounded px-2 py-1.5 text-[11px] text-slate-100 outline-none"
                    >
                      {CAMERA_MOVES.map((cm) => (
                        <option key={cm.id} value={cm.id}>
                          {isAr ? cm.ar : cm.en}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">
                        {isAr ? "الانتقال" : "Transition"}
                      </label>
                      <select
                        value={activeScene.transition}
                        onChange={(e) =>
                          updateActiveScene({ transition: e.target.value as CollageTransitionId })
                        }
                        className="w-full bg-[#080B11] border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-100 outline-none"
                      >
                        {TRANSITIONS.map((tr) => (
                          <option key={tr.id} value={tr.id}>
                            {isAr ? tr.ar : tr.en}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">
                        {isAr ? "تقطيع الحركة" : "Posterize FPS"}
                      </label>
                      <select
                        value={activeScene.motionFps}
                        onChange={(e) =>
                          updateActiveScene({ motionFps: e.target.value as CollageMotionFpsMode })
                        }
                        className="w-full bg-[#080B11] border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-100 outline-none"
                      >
                        {FPS_MODES.map((f) => (
                          <option key={f.id} value={f.id}>
                            {isAr ? f.ar : f.en}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Paper Grain, Halftone, Evidence Strings & REC Viewfinder */}
                <div className="space-y-2 border-t border-slate-800 pt-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>{isAr ? "تحبب الفيلم" : "Film Grain"}</span>
                        <span className="tabular-nums">{Math.round(activeScene.grainAmount * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={0.6}
                        step={0.02}
                        value={activeScene.grainAmount}
                        onChange={(e) =>
                          updateActiveScene({ grainAmount: Number(e.target.value) })
                        }
                        className="w-full accent-amber-400"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>{isAr ? "نقاط هالفتون" : "Halftone"}</span>
                        <span className="tabular-nums">{Math.round(activeScene.halftoneAmount * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={0.5}
                        step={0.02}
                        value={activeScene.halftoneAmount}
                        onChange={(e) =>
                          updateActiveScene({ halftoneAmount: Number(e.target.value) })
                        }
                        className="w-full accent-amber-400"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 text-[11px]">
                    <label className="flex items-center gap-2 cursor-pointer text-slate-200">
                      <input
                        type="checkbox"
                        checked={activeScene.paperFolds}
                        onChange={(e) => updateActiveScene({ paperFolds: e.target.checked })}
                        className="accent-amber-400"
                      />
                      <span>{isAr ? "طيات الورق المجعد على الخلفية" : "Crumpled Paper Fold Creases"}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-slate-200">
                      <input
                        type="checkbox"
                        checked={activeScene.showStringLinks}
                        onChange={(e) => updateActiveScene({ showStringLinks: e.target.checked })}
                        className="accent-rose-400"
                      />
                      <span>{isAr ? "خيوط التحقيق الحمراء بين العناصر" : "Red Investigation Evidence Threads"}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-slate-200">
                      <input
                        type="checkbox"
                        checked={activeScene.showViewfinder}
                        onChange={(e) => updateActiveScene({ showViewfinder: e.target.checked })}
                        className="accent-amber-400"
                      />
                      <span>{isAr ? "إطار كاميرا وثائقي (REC Viewfinder)" : "REC Camera Viewfinder Overlay"}</span>
                    </label>
                  </div>
                </div>

                {/* Prev / Next Scene Quick Navigation */}
                <div className="flex gap-2 border-t border-slate-800 pt-2">
                  <button
                    type="button"
                    disabled={activeSceneIdx <= 0}
                    onClick={() => handleJumpToScene(activeSceneIdx - 1)}
                    className="flex-1 py-1.5 rounded bg-slate-900 border border-slate-800 disabled:opacity-40 text-[11px] font-bold flex items-center justify-center gap-1"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>{isAr ? "السابق" : "Prev"}</span>
                  </button>
                  <button
                    type="button"
                    disabled={activeSceneIdx >= scenes.length - 1}
                    onClick={() => handleJumpToScene(activeSceneIdx + 1)}
                    className="flex-1 py-1.5 rounded bg-slate-900 border border-slate-800 disabled:opacity-40 text-[11px] font-bold flex items-center justify-center gap-1"
                  >
                    <span>{isAr ? "التالي" : "Next"}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Embedded Mega Graphic Library Modal */}
      {showGraphicModal && (
        <MegaGraphicLibraryModal
          lang={isAr ? "ar" : "en"}
          onClose={() => {
            setReplaceLayerId(null);
            setShowGraphicModal(false);
          }}
          onInsertOverlay={handleSelectGraphicOverlay}
        />
      )}

      {/* Embedded Universal Icon Library Modal */}
      {showIconModal && (
        <UniversalIconLibraryModal
          lang={isAr ? "ar" : "en"}
          onClose={() => {
            setReplaceLayerId(null);
            setShowIconModal(false);
          }}
          onSelectIcon={handleSelectAtlasIcon}
        />
      )}
    </div>
  );
};
