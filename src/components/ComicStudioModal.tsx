import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Copy,
  Download,
  FileText,
  Film,
  ImagePlus,
  Layers,
  Link2,
  Loader2,
  Music,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  Wand2,
  X,
  Youtube,
} from "lucide-react";
import { SCRIPT_TYPES, type ScriptType, type StoryLanguage } from "../utils/stickmanEngine";
import {
  getDefaultVoiceForLang,
  getVoicesForLang,
  MUSIC_MOODS,
  STORY_LANGUAGES,
  StoryAudioMixer,
  TARGET_DURATION_PRESETS,
  VOICE_DELIVERY_STYLES,
  type MusicMood,
  type StoryVoiceClip,
  type SyncedScheduleEntry,
  type VoiceDeliveryStyle,
} from "../utils/storyAudioEngine";
import {
  COMIC_BUBBLES,
  COMIC_CHARACTERS,
  COMIC_EMOTIONS,
  COMIC_LAYOUTS,
  COMIC_POSES,
  COMIC_PROP_CATEGORIES,
  COMIC_PROPS,
  COMIC_SETTINGS,
  COMIC_SFX_LIST,
  COMIC_STARTER_TEMPLATES,
  COMIC_STYLE_CATEGORIES,
  COMIC_STYLES,
  createDefaultComicScene,
  getComicStyleDef,
  makeComicSceneId,
  type ComicBubbleKind,
  type ComicCharacterRole,
  type ComicEmotionId,
  type ComicLayoutId,
  type ComicPoseId,
  type ComicPropCategory,
  type ComicPropId,
  type ComicScene,
  type ComicSettingId,
  type ComicSfxId,
  type ComicStyleCategory,
  type ComicStyleId,
  type SceneMotionConfig,
  type SceneMotionSyncAxes,
} from "../utils/comicStudioTypes";
import { MegaGraphicLibraryModal } from "./MegaGraphicLibraryModal";
import { UniversalIconLibraryModal } from "./UniversalIconLibraryModal";
import type { GraphicOverlayFrame, SceneGraphicOverlay } from "../utils/megaGraphicLibrary";
import {
  autoPopulateSceneMedia,
  type SceneIconOverlay,
} from "../utils/autoMediaMatcher";
import {
  UNIVERSAL_ICON_ATLAS,
  type IconPresentationStyle,
  type UniversalIconItem,
} from "../utils/universalIconAtlas";
import {
  createDefaultMotionConfig,
  DEFAULT_SYNC_AXES,
  mapRawEmotionToComicEmotion,
  resolveSmartSceneMotion,
} from "../utils/smartMotionChoreographer";
import { renderComicStudioFrame } from "../utils/comicStudioEngine";

interface ComicStudioModalProps {
  lang: "ar" | "en";
  onClose: () => void;
  onCaptureFrame?: (dataUrl: string, title: string) => void;
}

type AspectId = "16:9" | "9:16" | "1:1";
type SourceType = "topic" | "youtube" | "file_url" | "pdf" | "paste";

function getCanvasDims(aspect: AspectId): { w: number; h: number } {
  if (aspect === "9:16") return { w: 720, h: 1280 };
  if (aspect === "1:1") return { w: 960, h: 960 };
  return { w: 1280, h: 720 };
}

function mapStorySettingToComic(raw?: string, fallback: ComicSettingId = "city_rooftops"): ComicSettingId {
  const s = (raw || "").toLowerCase();
  if (s.includes("space") || s.includes("galaxy") || s.includes("moon")) return "space_station";
  if (s.includes("rain") || s.includes("night") || s.includes("street") || s.includes("alley")) return "gotham_rain";
  if (s.includes("desert") || s.includes("sand") || s.includes("canyon")) return "desert_canyon";
  if (s.includes("school") || s.includes("class") || s.includes("campus")) return "school_hallway";
  if (s.includes("beach") || s.includes("sea") || s.includes("ocean")) return "beach_day";
  if (s.includes("lab") || s.includes("science") || s.includes("tech")) return "lab_portal";
  if (s.includes("castle") || s.includes("forest") || s.includes("mountain")) return "castle_storm";
  if (s.includes("sunset") || s.includes("dojo") || s.includes("japan")) return "dojo_sunset";
  if (s.includes("cyber") || s.includes("neon")) return "cyber_alley";
  if (s.includes("studio") || s.includes("stage")) return "slime_studio";
  if (s.includes("arena") || s.includes("battle")) return "neon_arena";
  return fallback;
}

export const ComicStudioModal: React.FC<ComicStudioModalProps> = ({
  lang,
  onClose,
  onCaptureFrame,
}) => {
  const isAr = lang === "ar";
  const initialTemplate = COMIC_STARTER_TEMPLATES[0];

  // Story & Project State
  const [issueTitle, setIssueTitle] = useState(
    isAr ? initialTemplate.issueTitleAr : initialTemplate.issueTitleEn
  );
  const [issueNumber, setIssueNumber] = useState(1);
  const [aspect, setAspect] = useState<AspectId>("16:9");
  const [globalStyle, setGlobalStyle] = useState<ComicStyleId>("marvel_heroic");
  const [scenes, setScenes] = useState<ComicScene[]>(() =>
    initialTemplate.scenes.map((sc) => ({ ...sc, id: makeComicSceneId() }))
  );
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [leftTab, setLeftTab] = useState<"source" | "styles" | "assets" | "templates">("source");
  const [rightTab, setRightTab] = useState<"panel" | "audio">("panel");
  const [styleCategoryFilter, setStyleCategoryFilter] = useState<ComicStyleCategory | "all">("all");
  const [styleSearch, setStyleSearch] = useState("");
  const [assetCategoryFilter, setAssetCategoryFilter] = useState<ComicPropCategory | "all">("all");
  const [assetSearch, setAssetSearch] = useState("");

  // External Source Generation Controls
  const [sourceType, setSourceType] = useState<SourceType>("topic");
  const [topic, setTopic] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [pastedText, setPastedText] = useState("");
  const [pdfName, setPdfName] = useState("");
  const [pdfBase64, setPdfBase64] = useState("");
  const [pdfSizeLabel, setPdfSizeLabel] = useState("");
  const [outputLang, setOutputLang] = useState<StoryLanguage>(isAr ? "ar" : "en");
  const [voiceId, setVoiceId] = useState<string>(() => getDefaultVoiceForLang(isAr ? "ar" : "en"));
  const [scriptType, setScriptType] = useState<ScriptType>("story");
  const [tone, setTone] = useState<"cinematic" | "comedy" | "dramatic" | "kids" | "educational">("cinematic");
  const [targetDurationSec, setTargetDurationSec] = useState(45);
  const [autoSceneCount, setAutoSceneCount] = useState(true);
  const [manualSceneCount, setManualSceneCount] = useState(5);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [sourceSummary, setSourceSummary] = useState("");

  // Display Overlays
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [showBubbles, setShowBubbles] = useState(true);

  // Audio & Sync State
  const [enableVoice, setEnableVoice] = useState(true);
  const [voiceDeliveryStyle, setVoiceDeliveryStyle] = useState<VoiceDeliveryStyle>("natural");
  const [voiceRate, setVoiceRate] = useState(0.97);
  const [voicePitchHz, setVoicePitchHz] = useState(-1);
  const [musicMood, setMusicMood] = useState<MusicMood>("action");
  const [customMusicName, setCustomMusicName] = useState("");
  const [voiceVol, setVoiceVol] = useState(0.95);
  const [musicVol, setMusicVol] = useState(0.24);
  const [isSyncingAudio, setIsSyncingAudio] = useState(false);
  const [audioStatus, setAudioStatus] = useState("");
  const [isPreviewingVoice, setIsPreviewingVoice] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  // AI Scenario Enhancer State
  const [autoEnhanceScript, setAutoEnhanceScript] = useState(true);
  const [enhanceGoal, setEnhanceGoal] = useState<
    "balanced" | "viral_hook" | "deep_facts" | "dramatic_arc" | "comedy_wit" | "fast_pace"
  >("balanced");
  const [enhanceCustomNote, setEnhanceCustomNote] = useState("");
  const [isEnhancingScript, setIsEnhancingScript] = useState(false);
  const [enhanceSummary, setEnhanceSummary] = useState("");
  const [enhanceError, setEnhanceError] = useState<string | null>(null);

  // Playback & Video Export State
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordProgress, setRecordProgress] = useState(0);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [recordedMimeExt, setRecordedMimeExt] = useState<"webm" | "mp4">("webm");
  const [showGraphicsLibrary, setShowGraphicsLibrary] = useState(false);
  const [showIconsLibrary, setShowIconsLibrary] = useState(false);
  const [autoAttachPhotos, setAutoAttachPhotos] = useState(true);
  const [autoAttachIcons, setAutoAttachIcons] = useState(true);
  const [isAutoPopulating, setIsAutoPopulating] = useState(false);
  const [autoMediaStatus, setAutoMediaStatus] = useState("");
  const [autoSmartMotion, setAutoSmartMotion] = useState(true);
  const [defaultMotionAxes, setDefaultMotionAxes] = useState<SceneMotionSyncAxes>(() => ({
    ...DEFAULT_SYNC_AXES,
  }));

  // Refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mixerRef = useRef<StoryAudioMixer | null>(null);
  const scheduleRef = useRef<SyncedScheduleEntry[]>([]);
  const clipsMapRef = useRef<Map<string, StoryVoiceClip>>(new Map());
  const audioSigRef = useRef("");
  const timelineSecRef = useRef(0);
  const elapsedRef = useRef(0);
  const isPlayingRef = useRef(false);
  const isRecordingRef = useRef(false);
  const scenesRef = useRef(scenes);
  const activeIdxRef = useRef(activeSceneIdx);
  const issueTitleRef = useRef(issueTitle);
  const issueNumberRef = useRef(issueNumber);
  const outputLangRef = useRef(outputLang);
  const showSubtitlesRef = useRef(showSubtitles);
  const showBubblesRef = useRef(showBubbles);
  const enableVoiceRef = useRef(enableVoice);
  const musicMoodRef = useRef(musicMood);

  scenesRef.current = scenes;
  activeIdxRef.current = activeSceneIdx;
  issueTitleRef.current = issueTitle;
  issueNumberRef.current = issueNumber;
  outputLangRef.current = outputLang;
  showSubtitlesRef.current = showSubtitles;
  showBubblesRef.current = showBubbles;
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

  const totalDurationSec = useMemo(
    () => scenes.reduce((acc, s) => acc + Math.max(2, s.durationSec), 0),
    [scenes]
  );

  const getMixer = useCallback(() => {
    if (!mixerRef.current) {
      mixerRef.current = new StoryAudioMixer();
      mixerRef.current.setVolumes(voiceVol, musicVol);
    }
    return mixerRef.current;
  }, [voiceVol, musicVol]);

  // Keep mixer volumes synced
  useEffect(() => {
    mixerRef.current?.setVolumes(voiceVol, musicVol);
  }, [voiceVol, musicVol]);

  // Cleanup on unmount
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

  const buildSchedule = useCallback((sceneList: ComicScene[]): SyncedScheduleEntry[] => {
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
      out.push({
        sceneIdx: i,
        startSec: cursor,
        endSec: cursor + dur,
        leadInSec,
        clip,
      });
      cursor += dur;
    }
    return out;
  }, []);

  const getExpectedAudioSig = useCallback(
    (sceneList: ComicScene[], vId: string, outLang: StoryLanguage) =>
      `${outLang}|${vId}|${voiceDeliveryStyle}|${voiceRate.toFixed(2)}|${voicePitchHz}|${sceneList
        .map((s) => `${s.id}:${s.narration.trim()}`)
        .join("||")}`,
    [voiceDeliveryStyle, voicePitchHz, voiceRate]
  );

  // Sync voiceover clips for all panels (reliable pause/resume + startAtSec!)
  const syncAllVoices = useCallback(
    async (
      sceneList: ComicScene[],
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
      setAudioError(null);
      let okCount = 0;
      try {
        for (let i = 0; i < sceneList.length; i++) {
          const sc = sceneList[i];
          const text = sc.narration.trim();
          if (!text) continue;
          setAudioStatus(
            isAr
              ? `جارٍ توليد صوت اللوحة ${i + 1} من ${sceneList.length}...`
              : `Synthesizing voice ${i + 1}/${sceneList.length}...`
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

        // Update panel durations to match audio cleanly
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
              ? `جاهز: تمت مزامنة الصوت (${okCount}/${sceneList.length})`
              : `Synced ${okCount}/${sceneList.length} voice panels`
            : isAr
            ? "تعذر جلب الصوت حالياً — يعمل بدون صوت"
            : "Voice unavailable — playing silently"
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
      } catch (err) {
        setAudioError(err instanceof Error ? err.message : "Voice sync failed");
        const fallback = buildSchedule(sceneList);
        scheduleRef.current = fallback;
        return fallback;
      } finally {
        setIsSyncingAudio(false);
      }
    },
    [buildSchedule, getExpectedAudioSig, getMixer, isAr, voiceDeliveryStyle, voiceId, voicePitchHz, voiceRate]
  );

  // Sync voice list when language changes
  const handleChangeOutputLang = (nextLang: StoryLanguage) => {
    setOutputLang(nextLang);
    setVoiceId(getDefaultVoiceForLang(nextLang));
    audioSigRef.current = "";
  };

  // Switch Play / Pause cleanly without losing audio!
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

    const sched = scheduleRef.current.length === curScenes.length ? scheduleRef.current : buildSchedule(curScenes);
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
    timelineSecRef.current = startAt;
    setCurrentTimeSec(startAt);
    if (isPlayingRef.current && enableVoiceRef.current && scheduleRef.current.length === list.length) {
      const mixer = getMixer();
      await mixer.ensureRunning();
      mixer.startSyncedTimeline(scheduleRef.current, startAt);
    }
  };

  // Animation loop driving Canvas 2D comic frames
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const loop = (ts: number) => {
      const dt = Math.min(0.08, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      elapsedRef.current += dt;

      const list = scenesRef.current;
      const sched = scheduleRef.current.length === list.length ? scheduleRef.current : buildSchedule(list);
      const total = Math.max(0.1, sched[sched.length - 1]?.endSec ?? list.reduce((a, b) => a + b.durationSec, 0));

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
      }

      // Determine active panel + local time + voice clock
      let entry = sched.find((e) => timelineSecRef.current >= e.startSec && timelineSecRef.current < e.endSec);
      if (!entry) entry = sched[Math.min(sched.length - 1, activeIdxRef.current)] ?? sched[0];
      if (entry && entry.sceneIdx !== activeIdxRef.current && (isPlayingRef.current || isRecordingRef.current)) {
        setActiveSceneIdx(entry.sceneIdx);
      }

      const sceneToDraw = list[entry?.sceneIdx ?? activeIdxRef.current] ?? list[0];
      const canvas = canvasRef.current;
      if (canvas && sceneToDraw) {
        const dims = getCanvasDims(aspect);
        if (canvas.width !== dims.w || canvas.height !== dims.h) {
          canvas.width = dims.w;
          canvas.height = dims.h;
        }
        const entryStart = entry?.startSec ?? 0;
        const entryDur = Math.max(0.1, (entry?.endSec ?? sceneToDraw.durationSec) - entryStart);
        const localSec = isPlayingRef.current || isRecordingRef.current
          ? Math.max(0, timelineSecRef.current - entryStart)
          : (elapsedRef.current % Math.max(2, sceneToDraw.durationSec));
        const tNorm = Math.max(0, Math.min(1, localSec / entryDur));
        const leadIn = entry?.leadInSec ?? 0.25;
        const clip = entry?.clip;
        const voiceTimeSec =
          (isPlayingRef.current || isRecordingRef.current) && clip
            ? Math.max(0, localSec - leadIn)
            : undefined;
        const isSpeaking =
          enableVoiceRef.current &&
          (isPlayingRef.current || isRecordingRef.current) &&
          clip != null &&
          voiceTimeSec !== undefined &&
          voiceTimeSec >= 0 &&
          voiceTimeSec <= clip.durationSec;

        renderComicStudioFrame({
          canvas,
          scene: sceneToDraw,
          issueTitle: issueTitleRef.current,
          issueNumber: issueNumberRef.current,
          sceneIndex: entry?.sceneIdx ?? activeIdxRef.current,
          totalScenes: list.length,
          tNorm,
          elapsedSec: elapsedRef.current,
          isRtl: STORY_LANGUAGES.find((l) => l.id === outputLangRef.current)?.rtl ?? true,
          isSpeaking: isSpeaking || (!isPlayingRef.current && Math.sin(elapsedRef.current * 2.2) > 0.2),
          voiceTimeSec,
          wordTimings: clip?.wordTimings,
          showSubtitles: showSubtitlesRef.current,
          showBubbles: showBubblesRef.current,
        });
      }

      if (isRecordingRef.current) {
        setRecordProgress(Math.min(100, Math.round((timelineSecRef.current / total) * 100)));
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [aspect, buildSchedule]);

  // Upload PDF/DOCX/TXT source file
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 12 * 1024 * 1024) {
      setGenError(isAr ? "حجم الملف يتجاوز 12 ميجابايت." : "File exceeds 12MB limit.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const res = typeof reader.result === "string" ? reader.result : "";
      const b64 = res.includes(",") ? res.split(",")[1] : res;
      if (!b64) return;
      setPdfName(file.name);
      setPdfBase64(b64);
      setPdfSizeLabel(`${(file.size / 1024).toFixed(0)} KB`);
      setGenError(null);
    };
    reader.readAsDataURL(file);
  };

  // Generate complete Comic Book story from Topic / YouTube / File URL / PDF / Paste!
  const handleGenerateComicStory = async () => {
    const cleanTopic = topic.trim();
    const cleanYt = youtubeUrl.trim();
    const cleanUrl = fileUrl.trim();
    const cleanPaste = pastedText.trim();

    if (sourceType === "topic" && !cleanTopic) {
      setGenError(isAr ? "أدخل فكرة القصة المصورة أولاً." : "Please enter a comic story topic first.");
      return;
    }
    if (sourceType === "youtube" && !cleanYt) {
      setGenError(isAr ? "ألصق رابط فيديو يوتيوب أولاً." : "Please paste a YouTube URL first.");
      return;
    }
    if (sourceType === "file_url" && !cleanUrl) {
      setGenError(isAr ? "أدخل رابط الملف أو المقال الخارجي أولاً." : "Please enter a file or article URL first.");
      return;
    }
    if (sourceType === "pdf" && !pdfBase64) {
      setGenError(isAr ? "ارفع ملفاً (PDF أو DOCX أو TXT) أولاً." : "Please upload a file first.");
      return;
    }
    if (sourceType === "paste" && !cleanPaste) {
      setGenError(isAr ? "ألصق النص أو القصة أولاً." : "Please paste your source text first.");
      return;
    }

    setGenError(null);
    setSourceSummary("");
    setIsGenerating(true);
    clearRecordedVideo();
    getMixer().ensureContext();

    try {
      const effectiveScenes = autoSceneCount
        ? Math.max(3, Math.min(12, Math.round(targetDurationSec / 8)))
        : manualSceneCount;

      const resp = await fetch("/api/stickman/generate-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceType,
          topic: cleanTopic,
          youtubeUrl: cleanYt,
          fileUrl: cleanUrl,
          pdfName,
          pdfBase64,
          pastedText: cleanPaste,
          aspect,
          lang: isAr ? "ar" : "en",
          outputLang,
          voiceId,
          scriptType,
          videoStyle:
            globalStyle === "dc_noir" || globalStyle === "batman_gotham"
              ? "noir"
              : getComicStyleDef(globalStyle).category === "anime_series" ||
                getComicStyleDef(globalStyle).category === "anime_studio"
              ? "manga"
              : "comic",
          styleLocked: true,
          sceneCount: effectiveScenes,
          targetDurationSec,
          tone,
          enableThreeJs: false,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || data.error || !Array.isArray(data.scenes) || data.scenes.length === 0) {
        throw new Error(data.error || "Failed to generate comic story");
      }

      const sanitizeComicText = (raw: string): string =>
        raw
          .split(/\r?\n+/)
          .map((line) => line.trim())
          .filter(
            (line) =>
              line &&
              !/^(?:SOURCE\s*TYPE|URL|VIDEO\s*TITLE|SOURCE\s*TITLE|TITLE\s*\/\s*FOCUS|USER\s*FOCUS(?:\s*\/\s*ANGLE)?|USER\s*ANGLE(?:\s*\/\s*(?:FOCUS|INSTRUCTION))?|VIDEO\s*DESCRIPTION|EXTRACTED\s+(?:VIDEO\s+)?(?:TRANSCRIPT|CONTENT)|USER-PROVIDED\s+TRANSCRIPT\s+OR\s+NOTES|NOTE|FILE|CONTENT)\s*:/i.test(
                line
              )
          )
          .join(" ")
          .replace(
            /\b(?:SOURCE\s*TYPE|VIDEO\s*TITLE|SOURCE\s*TITLE|USER\s*FOCUS(?:\s*\/\s*ANGLE)?|USER\s*ANGLE(?:\s*\/\s*(?:FOCUS|INSTRUCTION))?|EXTRACTED\s+(?:VIDEO\s+)?(?:TRANSCRIPT|CONTENT)|VIDEO\s*DESCRIPTION|USER-PROVIDED\s+TRANSCRIPT\s+OR\s+NOTES|TITLE\s*\/\s*FOCUS)\s*:[^.!؟\n]*/gi,
            " "
          )
          .replace(/\b(?:URL|FILE|NOTE|CONTENT)\s*:\s*\S+/gi, " ")
          .replace(/https?:\/\/\S+/gi, " ")
          .replace(/\bwww\.\S+/gi, " ")
          .replace(/\b(?:m\.)?(?:youtube\.com|youtu\.be)\/\S*/gi, " ")
          .replace(/\bwatch\?v=[A-Za-z0-9_-]+/gi, " ")
          .replace(/\bv=[A-Za-z0-9_-]{6,}\b/gi, " ")
          .replace(/\s+/g, " ")
          .trim();

      if (data.sourceSummary) setSourceSummary(String(data.sourceSummary));
      const cleanIssueTitle = sanitizeComicText(String(data.storyTitle || data.title || ""));
      if (cleanIssueTitle) setIssueTitle(cleanIssueTitle.slice(0, 42));

      const layoutsCycle: ComicLayoutId[] = [
        "splash_cover",
        "split_2",
        "diagonal_action",
        "classic_3",
        "manga_grid_4",
        "single_hero",
      ];
      const sfxCycle: ComicSfxId[] = ["boom", "whoosh", "pow", "zap", "bam", "wow", "magic", "none"];
      const charCycle: ComicCharacterRole[] = COMIC_CHARACTERS.map((c) => c.id);

      const genStyleDef = getComicStyleDef(globalStyle);
      const newScenes: ComicScene[] = data.scenes.map((raw: Record<string, unknown>, idx: number) => {
        const narration = sanitizeComicText(String(raw.narration || raw.voiceover || raw.caption || ""));
        const headline = (
          sanitizeComicText(String(raw.title || raw.headline || "")) ||
          (isOutputRtl ? `مشهد ${idx + 1}` : `Panel ${idx + 1}`)
        ).slice(0, 56);
        const normBubble = (s: string) => s.replace(/[^\p{L}\p{N}]+/gu, "").toLowerCase();
        const explicitDialogue = sanitizeComicText(String(raw.dialogue || raw.quote || ""));
        const isEchoOfNarration =
          !explicitDialogue ||
          (narration && normBubble(narration).includes(normBubble(explicitDialogue)));
        const fallbackBubbleLine = isOutputRtl
          ? `${headline}!`
          : `${headline}!`;
        const dialogue = (isEchoOfNarration ? fallbackBubbleLine : explicitDialogue).slice(0, 72);
        const rawSpeaker = sanitizeComicText(String(raw.speaker || ""));
        const styleSpeaker = isOutputRtl
          ? scriptType === "news_bulletin"
            ? "المذيع"
            : scriptType === "press_report" || scriptType === "news_article"
            ? "المراسل"
            : scriptType === "scientific_article"
            ? "الباحث"
            : scriptType === "political_story"
            ? "المحلل"
            : scriptType === "documentary" ||
              scriptType === "summary" ||
              scriptType === "faithful_facts" ||
              scriptType === "coded_allegory" ||
              scriptType === "novel"
            ? "الراوي"
            : "البطل"
          : scriptType === "news_bulletin"
          ? "Anchor"
          : scriptType === "press_report" || scriptType === "news_article"
          ? "Reporter"
          : scriptType === "scientific_article"
          ? "Scientist"
          : scriptType === "political_story"
          ? "Analyst"
          : scriptType === "documentary" ||
            scriptType === "summary" ||
            scriptType === "faithful_facts" ||
            scriptType === "coded_allegory" ||
            scriptType === "novel"
          ? "Narrator"
          : "Hero";

        const sceneSetting = mapStorySettingToComic(
          String(raw.setting || raw.background || ""),
          genStyleDef.defaultSetting
        );
        const sceneChar =
          idx === 0 || idx % 2 === 0
            ? genStyleDef.defaultChar
            : genStyleDef.defaultChar || charCycle[idx % charCycle.length];
        const sceneSecondChar: ComicCharacterRole | "none" =
          idx % 2 === 1 ? genStyleDef.defaultSecondChar : "none";
        const sceneProps = genStyleDef.defaultProps.slice(0, 3);
        const sceneEmotion = mapRawEmotionToComicEmotion(
          String(raw.emotion || ""),
          `${headline} ${narration} ${dialogue}`
        );

        const smart = autoSmartMotion
          ? resolveSmartSceneMotion({
              headline,
              narration,
              dialogue,
              rawEmotion: String(raw.emotion || ""),
              emotion: sceneEmotion,
              character: sceneChar,
              secondCharacter: sceneSecondChar,
              props: sceneProps,
              settingId: sceneSetting,
              syncBy: defaultMotionAxes,
              sceneIndex: idx,
            })
          : null;

        return {
          id: makeComicSceneId(),
          sceneNumber: idx + 1,
          headline,
          narration: narration || dialogue,
          dialogue,
          speaker: (rawSpeaker || styleSpeaker).slice(0, 22),
          styleId: globalStyle,
          layoutId: layoutsCycle[idx % layoutsCycle.length],
          settingId: sceneSetting,
          character: sceneChar,
          secondCharacter: sceneSecondChar,
          props: sceneProps,
          pose: smart ? smart.pose : "hero_stance",
          emotion: smart ? smart.emotion : sceneEmotion,
          motion: createDefaultMotionConfig(
            autoSmartMotion,
            defaultMotionAxes,
            autoSmartMotion ? "auto" : "minimal"
          ),
          bubbleKind: (idx === 0 ? "caption" : idx % 3 === 1 ? "shout" : "speech") as ComicBubbleKind,
          sfx: smart
            ? smart.sfxSuggestion
            : autoSmartMotion
            ? sfxCycle[idx % sfxCycle.length]
            : "none",
          durationSec: Math.max(5, Math.min(12, Number(raw.durationSec) || 7)),
          cameraZoom: smart ? smart.cameraZoom : 1.04,
        };
      });

      let enrichedScenes = newScenes;
      const resolvedTopic = [cleanTopic, cleanIssueTitle].filter(Boolean).join(" — ");

      if (autoEnhanceScript && enrichedScenes.length > 0) {
        try {
          setIsEnhancingScript(true);
          setEnhanceError(null);
          setAutoMediaStatus(
            isAr ? "جارٍ تلميع السيناريو وتقوية الخطّاف بالذكاء الاصطناعي..." : "Polishing script with AI..."
          );
          const enhResp = await fetch("/api/stickman/enhance-script", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              topic: resolvedTopic || String(data.sourceSummary || "").slice(0, 120),
              scriptType,
              tone,
              outputLang,
              goal: enhanceGoal,
              customInstruction: enhanceCustomNote,
              scenes: enrichedScenes,
            }),
          });
          if (enhResp.ok) {
            const enhData = (await enhResp.json()) as {
              storyTitle?: string;
              improvementSummary?: string;
              scenes?: Array<Partial<ComicScene> & { id?: string }>;
            };
            if (enhData.storyTitle) setIssueTitle(enhData.storyTitle.slice(0, 42));
            if (enhData.improvementSummary) setEnhanceSummary(enhData.improvementSummary);
            if (Array.isArray(enhData.scenes) && enhData.scenes.length > 0) {
              const byId = new Map(enhData.scenes.map((x) => [String(x.id || ""), x]));
              enrichedScenes = enrichedScenes.map((orig, idx) => {
                const hit = byId.get(orig.id) || enhData.scenes?.[idx];
                if (!hit) return orig;
                const nextHeadline = hit.headline || orig.headline;
                const nextNarration = hit.narration || orig.narration;
                const nextDialogue = hit.dialogue || orig.dialogue;
                const motionEnabled = orig.motion ? orig.motion.enabled : autoSmartMotion;
                const reMotion = motionEnabled
                  ? resolveSmartSceneMotion({
                      headline: nextHeadline,
                      narration: nextNarration,
                      dialogue: nextDialogue,
                      emotion: orig.emotion,
                      character: orig.character,
                      secondCharacter: orig.secondCharacter,
                      props: orig.props,
                      settingId: orig.settingId,
                      syncBy: orig.motion?.syncBy || defaultMotionAxes,
                      sceneIndex: idx,
                    })
                  : null;
                return {
                  ...orig,
                  headline: nextHeadline,
                  narration: nextNarration,
                  dialogue: nextDialogue,
                  speaker: hit.speaker || orig.speaker,
                  pose: (hit.pose as ComicPoseId) || reMotion?.pose || orig.pose,
                  emotion: reMotion?.emotion || orig.emotion,
                  cameraZoom: reMotion ? reMotion.cameraZoom : orig.cameraZoom,
                  sfx: (hit.sfx as ComicSfxId) || reMotion?.sfxSuggestion || orig.sfx,
                };
              });
            }
          }
        } catch {
          // keep initial LLM scenes cleanly if enhancer hiccups
        } finally {
          setIsEnhancingScript(false);
        }
      }

      if (autoAttachPhotos || autoAttachIcons) {
        try {
          setIsAutoPopulating(true);
          const autoRes = await autoPopulateSceneMedia(enrichedScenes, {
            lang: isOutputRtl ? "ar" : "en",
            isRtl: isOutputRtl,
            topic: resolvedTopic || String(data.sourceSummary || "").slice(0, 120),
            sourceSummary: String(data.sourceSummary || ""),
            includePhotos: autoAttachPhotos,
            includeIcons: autoAttachIcons,
            onProgress: (msg) => setAutoMediaStatus(msg),
          });
          enrichedScenes = enrichedScenes.map((sc) => ({
            ...sc,
            ...(autoRes.photoOverlays[sc.id] ? { graphicOverlays: autoRes.photoOverlays[sc.id] } : {}),
            ...(autoRes.iconOverlays[sc.id] ? { iconOverlays: autoRes.iconOverlays[sc.id] } : {}),
          }));
        } finally {
          setIsAutoPopulating(false);
          setAutoMediaStatus("");
        }
      }

      clipsMapRef.current.clear();
      audioSigRef.current = "";
      setScenes(enrichedScenes);
      scenesRef.current = enrichedScenes;
      setActiveSceneIdx(0);
      activeIdxRef.current = 0;
      timelineSecRef.current = 0;
      setCurrentTimeSec(0);
      setIssueNumber((n) => n + 1);

      // Automatically synthesize voiceover & start animated comic preview!
      await syncAllVoices(enrichedScenes, { startPlayback: true, startAtSec: 0 });
    } catch (err) {
      setGenError(err instanceof Error ? err.message : "Failed to generate comic story");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEnhanceScript = async () => {
    const curScenes = scenesRef.current;
    if (curScenes.length === 0 || isEnhancingScript) return;
    setIsEnhancingScript(true);
    setEnhanceError(null);
    setEnhanceSummary("");
    clearRecordedVideo();
    try {
      const resolvedTopic = [topic.trim(), issueTitle.trim()].filter(Boolean).join(" — ");
      const resp = await fetch("/api/stickman/enhance-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: resolvedTopic || sourceSummary.slice(0, 120),
          scriptType,
          tone,
          outputLang,
          goal: enhanceGoal,
          customInstruction: enhanceCustomNote,
          scenes: curScenes,
        }),
      });
      const data = (await resp.json()) as {
        error?: string;
        storyTitle?: string;
        improvementSummary?: string;
        scenes?: Array<Partial<ComicScene> & { id?: string }>;
      };
      if (!resp.ok || !Array.isArray(data.scenes) || data.scenes.length === 0) {
        throw new Error(data.error || (isAr ? "تعذر تحسين السيناريو" : "Failed to enhance script"));
      }
      if (data.storyTitle) setIssueTitle(data.storyTitle.slice(0, 42));
      if (data.improvementSummary) setEnhanceSummary(data.improvementSummary);
      const byId = new Map(data.scenes.map((x) => [String(x.id || ""), x]));
      const upgraded = curScenes.map((orig, idx) => {
        const hit = byId.get(orig.id) || data.scenes?.[idx];
        if (!hit) return orig;
        const nextHeadline = hit.headline || orig.headline;
        const nextNarration = hit.narration || orig.narration;
        const nextDialogue = hit.dialogue || orig.dialogue;
        const motionEnabled = orig.motion ? orig.motion.enabled : autoSmartMotion;
        const reMotion = motionEnabled
          ? resolveSmartSceneMotion({
              headline: nextHeadline,
              narration: nextNarration,
              dialogue: nextDialogue,
              emotion: orig.emotion,
              character: orig.character,
              secondCharacter: orig.secondCharacter,
              props: orig.props,
              settingId: orig.settingId,
              syncBy: orig.motion?.syncBy || defaultMotionAxes,
              sceneIndex: idx,
            })
          : null;
        return {
          ...orig,
          headline: nextHeadline,
          narration: nextNarration,
          dialogue: nextDialogue,
          speaker: hit.speaker || orig.speaker,
          pose: (hit.pose as ComicPoseId) || reMotion?.pose || orig.pose,
          emotion: reMotion?.emotion || orig.emotion,
          cameraZoom: reMotion ? reMotion.cameraZoom : orig.cameraZoom,
          sfx: (hit.sfx as ComicSfxId) || reMotion?.sfxSuggestion || orig.sfx,
        };
      });
      clipsMapRef.current.clear();
      audioSigRef.current = "";
      setScenes(upgraded);
      scenesRef.current = upgraded;
      if (enableVoiceRef.current) {
        await syncAllVoices(upgraded, { startPlayback: false, startAtSec: 0 });
      }
    } catch (err) {
      setEnhanceError(err instanceof Error ? err.message : "Enhancement failed");
    } finally {
      setIsEnhancingScript(false);
    }
  };

  const handleAutoPopulateMedia = async (scope: "all" | "current") => {
    const targets = scope === "current" ? [scenesRef.current[activeIdxRef.current]].filter(Boolean) : scenesRef.current;
    if (targets.length === 0) return;
    setIsAutoPopulating(true);
    setAutoMediaStatus(
      isAr
        ? "جارٍ تحليل الموضوع واختيار الصور والأيقونات المطابقة..."
        : "Analyzing topic & matching relevant photos/icons..."
    );
    try {
      const resolvedTopic = [topic.trim(), issueTitle.trim()].filter(Boolean).join(" — ");
      const autoRes = await autoPopulateSceneMedia(targets, {
        lang: isOutputRtl ? "ar" : "en",
        isRtl: isOutputRtl,
        topic: resolvedTopic || sourceSummary.slice(0, 120),
        sourceSummary,
        includePhotos: true,
        includeIcons: true,
        onProgress: (msg) => setAutoMediaStatus(msg),
      });
      const targetIds = new Set(targets.map((t) => t.id));
      const matchedPhotos = Object.keys(autoRes.photoOverlays).length;
      const matchedIcons = Object.keys(autoRes.iconOverlays).length;
      setScenes((prev) =>
        prev.map((sc) => {
          if (!targetIds.has(sc.id)) return sc;
          return {
            ...sc,
            graphicOverlays: autoRes.photoOverlays[sc.id] ?? [],
            iconOverlays: autoRes.iconOverlays[sc.id] ?? [],
          };
        })
      );
      setAutoMediaStatus(
        isAr
          ? `تمت مطابقة ${matchedPhotos} صورة و${matchedIcons} أيقونة مع الموضوع`
          : `Matched ${matchedPhotos} photo(s) and ${matchedIcons} icon(s) to the topic`
      );
    } finally {
      setIsAutoPopulating(false);
    }
  };

  // Export Downloadable Comic Video (.webm / .mp4) WITH Voiceover + Music
  const handleExportVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isRecordingRef.current) return;
    clearRecordedVideo();

    const mixer = getMixer();
    await mixer.ensureRunning();

    // Ensure voice clips are synced first!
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
    const rec = new MediaRecorder(mixed, mimeType ? { mimeType, videoBitsPerSecond: 4_500_000 } : undefined);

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
    setRecordedMimeExt("webm");
    setRecordedVideoUrl(url);
    setRecordProgress(100);
  };

  const handleSavePng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `comic_panel_${activeSceneIdx + 1}.png`;
    a.click();
  };

  const handleSendToCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !onCaptureFrame) return;
    onCaptureFrame(canvas.toDataURL("image/png"), `${issueTitle} #${issueNumber}`);
  };

  const handleApplyGlobalStyle = (id: ComicStyleId) => {
    const st = getComicStyleDef(id);
    setGlobalStyle(id);
    setScenes((prev) =>
      prev.map((sc) => ({
        ...sc,
        styleId: id,
        settingId: st.defaultSetting,
        character: st.defaultChar,
        secondCharacter:
          sc.secondCharacter && sc.secondCharacter !== "none" ? st.defaultSecondChar : "none",
        props: st.defaultProps.slice(0, 3),
      }))
    );
  };

  const handleApplyStyleKitToActivePanel = () => {
    if (!activeScene) return;
    const st = getComicStyleDef(activeScene.styleId || globalStyle);
    updateActiveScene({
      settingId: st.defaultSetting,
      character: st.defaultChar,
      secondCharacter: st.defaultSecondChar,
      props: st.defaultProps.slice(0, 3),
    });
  };

  const handleToggleProp = (propId: ComicPropId) => {
    if (!activeScene) return;
    const st = getComicStyleDef(activeScene.styleId || globalStyle);
    const current: ComicPropId[] = activeScene.props ?? st.defaultProps.slice(0, 3);
    const next = current.includes(propId)
      ? current.filter((p) => p !== propId)
      : [...current, propId].slice(-4);
    updateActiveScene({ props: next });
  };

  const handleLoadTemplate = async (tplId: string) => {
    const tpl = COMIC_STARTER_TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) return;
    clipsMapRef.current.clear();
    audioSigRef.current = "";
    setGlobalStyle(tpl.styleId);
    setIssueTitle(isAr ? tpl.issueTitleAr : tpl.issueTitleEn);
    const next = tpl.scenes.map((s) => ({ ...s, id: makeComicSceneId() }));
    setScenes(next);
    scenesRef.current = next;
    setActiveSceneIdx(0);
    timelineSecRef.current = 0;
    setCurrentTimeSec(0);
    clearRecordedVideo();
  };

  const updateActiveScene = (patch: Partial<ComicScene>) => {
    setScenes((prev) =>
      prev.map((sc, i) => {
        if (i !== activeSceneIdx) return sc;
        const merged: ComicScene = { ...sc, ...patch };
        const motionCfg: SceneMotionConfig = merged.motion ?? createDefaultMotionConfig(autoSmartMotion, defaultMotionAxes);
        const contextChanged =
          patch.pose === undefined &&
          motionCfg.enabled &&
          ((patch.emotion !== undefined && motionCfg.syncBy.emotion) ||
            (patch.character !== undefined && motionCfg.syncBy.character) ||
            (patch.settingId !== undefined && motionCfg.syncBy.setting) ||
            (patch.props !== undefined && motionCfg.syncBy.props));
        if (contextChanged) {
          const smart = resolveSmartSceneMotion({
            headline: merged.headline,
            narration: merged.narration,
            dialogue: merged.dialogue,
            emotion: merged.emotion,
            character: merged.character,
            secondCharacter: merged.secondCharacter,
            props: merged.props,
            settingId: merged.settingId,
            syncBy: motionCfg.syncBy,
            sceneIndex: i,
          });
          return {
            ...merged,
            pose: smart.pose,
            emotion: smart.emotion,
            cameraZoom: smart.cameraZoom,
            motion: motionCfg,
          };
        }
        return merged;
      })
    );
    if (patch.narration !== undefined) {
      audioSigRef.current = "";
    }
  };

  const handleSyncMotionCurrentPanel = (overrideMotion?: SceneMotionConfig) => {
    if (!activeScene) return;
    const motionCfg =
      overrideMotion ?? activeScene.motion ?? createDefaultMotionConfig(true, defaultMotionAxes);
    if (!motionCfg.enabled) {
      updateActiveScene({ motion: motionCfg, cameraZoom: 1.03 });
      return;
    }
    const smart = resolveSmartSceneMotion({
      headline: activeScene.headline,
      narration: activeScene.narration,
      dialogue: activeScene.dialogue,
      emotion: activeScene.emotion,
      character: activeScene.character,
      secondCharacter: activeScene.secondCharacter,
      props: activeScene.props,
      settingId: activeScene.settingId,
      syncBy: motionCfg.syncBy,
      sceneIndex: activeSceneIdx,
    });
    updateActiveScene({
      motion: motionCfg,
      pose: smart.pose,
      emotion: smart.emotion,
      cameraZoom: smart.cameraZoom,
      sfx: activeScene.sfx === "none" ? smart.sfxSuggestion : activeScene.sfx,
    });
  };

  const handleSyncMotionAllPanels = (overrideMotion?: SceneMotionConfig) => {
    const baseMotion =
      overrideMotion ?? activeScene?.motion ?? createDefaultMotionConfig(autoSmartMotion, defaultMotionAxes);
    setScenes((prev) =>
      prev.map((sc, i) => {
        const cfg: SceneMotionConfig = overrideMotion
          ? { ...baseMotion, syncBy: { ...baseMotion.syncBy } }
          : sc.motion ?? { ...baseMotion, syncBy: { ...baseMotion.syncBy } };
        if (!cfg.enabled) {
          return { ...sc, motion: cfg, cameraZoom: 1.03 };
        }
        const smart = resolveSmartSceneMotion({
          headline: sc.headline,
          narration: sc.narration,
          dialogue: sc.dialogue,
          emotion: sc.emotion,
          character: sc.character,
          secondCharacter: sc.secondCharacter,
          props: sc.props,
          settingId: sc.settingId,
          syncBy: cfg.syncBy,
          sceneIndex: i,
        });
        return {
          ...sc,
          motion: cfg,
          pose: smart.pose,
          emotion: smart.emotion,
          cameraZoom: smart.cameraZoom,
        };
      })
    );
  };

  const handleAddScene = () => {
    const next = createDefaultComicScene(globalStyle, isAr, scenes.length);
    next.motion = createDefaultMotionConfig(autoSmartMotion, defaultMotionAxes, autoSmartMotion ? "auto" : "minimal");
    if (autoSmartMotion) {
      const smart = resolveSmartSceneMotion({
        headline: next.headline,
        narration: next.narration,
        dialogue: next.dialogue,
        character: next.character,
        secondCharacter: next.secondCharacter,
        props: next.props,
        settingId: next.settingId,
        syncBy: defaultMotionAxes,
        sceneIndex: scenes.length,
      });
      next.pose = smart.pose;
      next.emotion = smart.emotion;
      next.cameraZoom = smart.cameraZoom;
    }
    setScenes((prev) => [...prev, next]);
    setActiveSceneIdx(scenes.length);
  };

  const handleDuplicateScene = () => {
    if (!activeScene) return;
    const copy: ComicScene = {
      ...activeScene,
      id: makeComicSceneId(),
      sceneNumber: scenes.length + 1,
    };
    const next = [...scenes.slice(0, activeSceneIdx + 1), copy, ...scenes.slice(activeSceneIdx + 1)];
    setScenes(next.map((s, i) => ({ ...s, sceneNumber: i + 1 })));
    setActiveSceneIdx(activeSceneIdx + 1);
  };

  const handleDeleteScene = () => {
    if (scenes.length <= 1) return;
    const next = scenes.filter((_, i) => i !== activeSceneIdx).map((s, i) => ({ ...s, sceneNumber: i + 1 }));
    setScenes(next);
    setActiveSceneIdx(Math.max(0, activeSceneIdx - 1));
  };

  const handlePreviewVoice = async () => {
    if (isPreviewingVoice) {
      mixerRef.current?.stopVoice();
      setIsPreviewingVoice(false);
      return;
    }
    setIsPreviewingVoice(true);
    try {
      const sample =
        outputLang === "ar"
          ? "مرحباً بك في استوديو القصص المصورة! صوتي جاهز لرواية قصتك."
          : outputLang === "fr"
          ? "Bienvenue dans le studio de bande dessinée !"
          : outputLang === "es"
          ? "¡Bienvenido al estudio de cómics!"
          : outputLang === "tr"
          ? "Çizgi roman stüdyosuna hoş geldiniz!"
          : outputLang === "de"
          ? "Willkommen im Comic-Studio!"
          : "Welcome to the Comic Book Studio! Ready to narrate your story.";
      await getMixer().playVoicePreview(
        sample,
        outputLang,
        voiceId,
        voiceRate,
        voicePitchHz,
        voiceDeliveryStyle
      );
    } finally {
      setIsPreviewingVoice(false);
    }
  };

  const activeStyleDef = getComicStyleDef(activeScene?.styleId || globalStyle);

  const filteredStyles = useMemo(() => {
    const q = styleSearch.trim().toLowerCase();
    return COMIC_STYLES.filter((st) => {
      if (styleCategoryFilter !== "all" && st.category !== styleCategoryFilter) return false;
      if (!q) return true;
      return (
        st.ar.toLowerCase().includes(q) ||
        st.en.toLowerCase().includes(q) ||
        st.taglineAr.toLowerCase().includes(q) ||
        st.taglineEn.toLowerCase().includes(q)
      );
    });
  }, [styleCategoryFilter, styleSearch]);

  const filteredCharacters = useMemo(() => {
    const q = assetSearch.trim().toLowerCase();
    return COMIC_CHARACTERS.filter((c) => {
      if (assetCategoryFilter !== "all" && c.category !== assetCategoryFilter) return false;
      if (!q) return true;
      return c.ar.toLowerCase().includes(q) || c.en.toLowerCase().includes(q);
    });
  }, [assetCategoryFilter, assetSearch]);

  const filteredProps = useMemo(() => {
    const q = assetSearch.trim().toLowerCase();
    return COMIC_PROPS.filter((p) => {
      if (assetCategoryFilter !== "all" && p.category !== assetCategoryFilter) return false;
      if (!q) return true;
      return p.ar.toLowerCase().includes(q) || p.en.toLowerCase().includes(q);
    });
  }, [assetCategoryFilter, assetSearch]);

  const activeSceneProps: ComicPropId[] = activeScene
    ? activeScene.props ?? activeStyleDef.defaultProps.slice(0, 3)
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#06080E]/96 text-slate-100 backdrop-blur-md"
      dir={isAr ? "rtl" : "ltr"}
    >
      {/* Top Studio Header */}
      <header className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#0C101A] border-b border-amber-500/30 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-500 via-amber-400 to-sky-500 flex items-center justify-center shadow-lg shadow-rose-500/20 shrink-0">
            <BookOpen className="w-4.5 h-4.5 text-slate-950" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-extrabold text-white tracking-tight truncate">
              {isAr ? "استوديو القصص المصورة (Comic Studio)" : "Comic Book Studio"}
            </h2>
            <p className="text-[10px] text-amber-300/90 truncate">
              {isAr
                ? `${COMIC_STYLES.length} ستايل عالمي • ${COMIC_CHARACTERS.length} شخصية • ${COMIC_PROPS.length} أداة • ${COMIC_SETTINGS.length} عالم وخلفية • صوت ومصادر خارجية`
                : `${COMIC_STYLES.length} Styles • ${COMIC_CHARACTERS.length} Characters • ${COMIC_PROPS.length} Props • ${COMIC_SETTINGS.length} Worlds • Voice & Sources`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowGraphicsLibrary(true)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-cyan-600/30 to-indigo-600/30 hover:from-cyan-500/40 hover:to-indigo-500/40 border border-cyan-400/50 text-cyan-100 text-[11px] font-bold"
            title={isAr ? "مكتبة الجرافيك والصور العلمية والشاملة" : "Mega Graphic & Science Photo Library"}
          >
            <ImagePlus className="w-3.5 h-3.5 text-cyan-300" />
            <span className="hidden sm:inline">{isAr ? "الصور والعلوم" : "Photos"}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowIconsLibrary(true)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-600/25 to-sky-600/25 hover:from-emerald-500/35 hover:to-sky-500/35 border border-emerald-400/50 text-emerald-100 text-[11px] font-bold"
            title={isAr ? "أطلس الأيقونات (310+)" : "Universal Icon Atlas (310+)"}
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
            <span className="hidden md:inline">{isAr ? "الأيقونات (310+)" : "Icons"}</span>
          </button>
          <button
            type="button"
            onClick={handleSavePng}
            className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-semibold"
          >
            <ImagePlus className="w-3.5 h-3.5 text-sky-300" />
            <span>PNG</span>
          </button>
          {onCaptureFrame && (
            <button
              type="button"
              onClick={handleSendToCanvas}
              className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-600/25 hover:bg-sky-600/40 border border-sky-400/50 text-sky-100 text-[11px] font-semibold"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{isAr ? "إرسال للكانفس" : "Send to Canvas"}</span>
            </button>
          )}
          <button
            type="button"
            disabled={isRecording || isSyncingAudio}
            onClick={handleExportVideo}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 disabled:opacity-60 text-white text-[11px] font-extrabold shadow-md"
          >
            {isRecording ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Film className="w-3.5 h-3.5" />}
            <span>
              {isRecording
                ? `${recordProgress}%`
                : isAr
                ? "تصدير فيديو بالصوت"
                : "Export Video + Voice"}
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600/80 text-slate-300 hover:text-white transition-colors"
            title={isAr ? "إغلاق" : "Close"}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main 3-Column Studio Body */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[310px_1fr_290px] overflow-hidden">
        {/* LEFT COLUMN: External Sources + 46 Styles + Characters/Props Library + Starter Decks */}
        <aside className="bg-[#0B0F18] border-e border-slate-800/80 flex flex-col min-h-0 overflow-hidden">
          <div className="grid grid-cols-4 gap-1 p-2 border-b border-slate-800 shrink-0">
            {[
              { id: "source", ar: "المصادر", en: "Sources" },
              { id: "styles", ar: `ستايلات (${COMIC_STYLES.length})`, en: `Styles` },
              { id: "assets", ar: "شخصيات/أشياء", en: "Cast & Props" },
              { id: "templates", ar: "جاهزة", en: "Decks" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLeftTab(tab.id as "source" | "styles" | "assets" | "templates")}
                className={`py-1.5 px-0.5 rounded-md text-[9.5px] font-bold transition-colors leading-tight ${
                  leftTab === tab.id
                    ? "bg-amber-500 text-slate-950"
                    : "bg-slate-900 text-slate-400 hover:text-white"
                }`}
              >
                {isAr ? tab.ar : tab.en}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {leftTab === "source" && (
              <>
                {/* Source Mode Switcher */}
                <div>
                  <label className="block text-[10px] text-amber-300 font-bold mb-1.5">
                    {isAr ? "مصدر القصة المصورة" : "Story Source"}
                  </label>
                  <div className="grid grid-cols-5 gap-1">
                    {[
                      { id: "topic", ar: "فكرة", en: "Topic", icon: Sparkles },
                      { id: "youtube", ar: "يوتيوب", en: "YT", icon: Youtube },
                      { id: "file_url", ar: "رابط", en: "URL", icon: Link2 },
                      { id: "pdf", ar: "ملف", en: "File", icon: Upload },
                      { id: "paste", ar: "لصق", en: "Paste", icon: FileText },
                    ].map((src) => {
                      const Icon = src.icon;
                      const active = sourceType === src.id;
                      return (
                        <button
                          key={src.id}
                          type="button"
                          onClick={() => setSourceType(src.id as SourceType)}
                          className={`flex flex-col items-center gap-0.5 py-1.5 rounded-md border text-[9px] font-bold transition-colors ${
                            active
                              ? "bg-rose-600/25 border-rose-400 text-rose-100"
                              : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{isAr ? src.ar : src.en}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Source Input Box */}
                {sourceType === "topic" && (
                  <textarea
                    rows={3}
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder={
                      isAr
                        ? "مثال: قصة بطل خارق يكتشف بوابة زمنية فوق أسطح المدينة في معركة مثيرة..."
                        : "E.g. A superhero discovers a time portal above the city rooftops..."
                    }
                    className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-2 text-xs text-white focus:border-amber-400 outline-none resize-none"
                  />
                )}
                {sourceType === "youtube" && (
                  <div className="space-y-1.5">
                    <input
                      value={youtubeUrl}
                      onChange={(e) => setYoutubeUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=... أو youtu.be/..."
                      className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white focus:border-rose-400 outline-none"
                    />
                    <p className="text-[10px] text-slate-400">
                      {isAr
                        ? "يستخلص التطبيق محتوى الفيديو ويحوّله إلى قصة مصورة بلوحات وحوارات وصوت."
                        : "Extracts video context and turns it into voiced comic panels."}
                    </p>
                  </div>
                )}
                {sourceType === "file_url" && (
                  <div className="space-y-1.5">
                    <input
                      value={fileUrl}
                      onChange={(e) => setFileUrl(e.target.value)}
                      placeholder="https://example.com/story.pdf أو رابط مقال..."
                      className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white focus:border-sky-400 outline-none"
                    />
                    <p className="text-[10px] text-slate-400">
                      {isAr
                        ? "يدعم روابط PDF، TXT، DOCX، ومقالات الويب المباشرة."
                        : "Supports direct PDF, TXT, DOCX, and web article URLs."}
                    </p>
                  </div>
                )}
                {sourceType === "pdf" && (
                  <label className="flex flex-col items-center justify-center gap-1.5 p-4 border-2 border-dashed border-slate-700 hover:border-amber-400 rounded-lg bg-[#070A10] cursor-pointer text-center">
                    <Upload className="w-5 h-5 text-amber-400" />
                    <span className="text-[11px] font-semibold text-slate-200">
                      {pdfName ? `${pdfName} (${pdfSizeLabel})` : isAr ? "اختر ملف PDF / DOCX / TXT" : "Upload PDF / DOCX / TXT"}
                    </span>
                    <input type="file" accept=".pdf,.docx,.txt,.md" className="hidden" onChange={handleFileUpload} />
                  </label>
                )}
                {sourceType === "paste" && (
                  <textarea
                    rows={4}
                    value={pastedText}
                    onChange={(e) => setPastedText(e.target.value)}
                    placeholder={isAr ? "ألصق النص، المقال، أو السيناريو هنا..." : "Paste your script, article, or story text here..."}
                    className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-2 text-xs text-white focus:border-amber-400 outline-none resize-none"
                  />
                )}

                {/* Language & Voice */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">
                      {isAr ? "لغة القصة والصوت" : "Language"}
                    </label>
                    <select
                      value={outputLang}
                      onChange={(e) => handleChangeOutputLang(e.target.value as StoryLanguage)}
                      className="w-full bg-[#070A10] border border-slate-700 rounded px-2 py-1.5 text-[11px] text-white"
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
                      {isAr ? "الطابع الفني" : "Tone"}
                    </label>
                    <select
                      value={tone}
                      onChange={(e) => setTone(e.target.value as typeof tone)}
                      className="w-full bg-[#070A10] border border-slate-700 rounded px-2 py-1.5 text-[11px] text-white"
                    >
                      <option value="cinematic">{isAr ? "ملحمي سينمائي" : "Cinematic"}</option>
                      <option value="dramatic">{isAr ? "درامي ومشوّق" : "Dramatic"}</option>
                      <option value="comedy">{isAr ? "كوميدي ومرح" : "Comedy"}</option>
                      <option value="kids">{isAr ? "للأطفال" : "Kids Friendly"}</option>
                      <option value="educational">{isAr ? "تعليمي ومبسّط" : "Educational"}</option>
                    </select>
                  </div>
                </div>

                {/* Voice Selection + Delivery Style + Preview */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] text-slate-400">
                    {isAr ? "الراوي الصوتي الطبيعي (HD Neural)" : "Natural HD Voice Narrator"}
                  </label>
                  <div className="flex gap-1.5">
                    <select
                      value={voiceId}
                      onChange={(e) => {
                        setVoiceId(e.target.value);
                        audioSigRef.current = "";
                      }}
                      className="flex-1 min-w-0 bg-[#070A10] border border-slate-700 rounded px-2 py-1.5 text-[11px] text-white"
                    >
                      {voicesForLang.map((v) => (
                        <option key={v.id} value={v.id}>
                          {isAr ? v.labelAr : v.labelEn}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handlePreviewVoice}
                      className="px-2 py-1.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300"
                      title={isAr ? "تجربة الصوت" : "Preview Voice"}
                    >
                      {isPreviewingVoice ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <select
                    value={voiceDeliveryStyle}
                    onChange={(e) => {
                      setVoiceDeliveryStyle(e.target.value as VoiceDeliveryStyle);
                      audioSigRef.current = "";
                    }}
                    className="w-full bg-[#070A10] border border-slate-700 rounded px-2 py-1 text-[10.5px] text-emerald-200"
                  >
                    {VOICE_DELIVERY_STYLES.map((st) => (
                      <option key={st.id} value={st.id}>
                        {isAr ? `نبرة الإلقاء: ${st.ar}` : `Delivery: ${st.en}`}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Script Style + Duration + Aspect */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">
                      {isAr ? "الأبعاد" : "Aspect"}
                    </label>
                    <select
                      value={aspect}
                      onChange={(e) => setAspect(e.target.value as AspectId)}
                      className="w-full bg-[#070A10] border border-slate-700 rounded px-2 py-1.5 text-[11px] text-white"
                    >
                      <option value="16:9">16:9 (YouTube)</option>
                      <option value="9:16">9:16 (Reels / Shorts)</option>
                      <option value="1:1">1:1 (Square)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">
                      {isAr ? "أسلوب كتابة السيناريو" : "Script Style"}
                    </label>
                    <select
                      value={scriptType}
                      onChange={(e) => setScriptType(e.target.value as ScriptType)}
                      className="w-full bg-[#070A10] border border-slate-700 rounded px-2 py-1.5 text-[11px] text-white"
                    >
                      {SCRIPT_TYPES.map((st) => (
                        <option key={st.id} value={st.id}>
                          {isAr ? st.ar : st.en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <p className="text-[9.5px] text-sky-200/80 bg-sky-950/30 border border-sky-500/25 rounded px-2 py-1 leading-snug">
                  {isAr
                    ? SCRIPT_TYPES.find((s) => s.id === scriptType)?.hintAr
                    : SCRIPT_TYPES.find((s) => s.id === scriptType)?.hintEn}
                </p>

                {/* Target Duration & Panel Count */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>{isAr ? "مدة الفيديو المستهدفة" : "Target Duration"}</span>
                    <span className="text-amber-300 font-bold">{targetDurationSec}s</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {TARGET_DURATION_PRESETS.map((pr) => (
                      <button
                        key={pr.sec}
                        type="button"
                        onClick={() => setTargetDurationSec(pr.sec)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          targetDurationSec === pr.sec
                            ? "bg-amber-500 border-amber-300 text-slate-950"
                            : "bg-slate-900 border-slate-700 text-slate-300"
                        }`}
                      >
                        {isAr ? pr.ar : pr.en}
                      </button>
                    ))}
                  </div>
                  <label className="flex items-center gap-2 text-[10px] text-slate-300 pt-1">
                    <input
                      type="checkbox"
                      checked={autoSceneCount}
                      onChange={(e) => setAutoSceneCount(e.target.checked)}
                    />
                    <span>{isAr ? "تحديد عدد اللوحات تلقائياً" : "Auto panel count"}</span>
                    {!autoSceneCount && (
                      <input
                        type="number"
                        min={3}
                        max={12}
                        value={manualSceneCount}
                        onChange={(e) => setManualSceneCount(Number(e.target.value) || 5)}
                        className="w-12 bg-[#070A10] border border-slate-700 rounded px-1 py-0.5 text-center text-[10px]"
                      />
                    )}
                  </label>
                </div>

                {/* Active Style Quick Picker */}
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">
                    {isAr ? "ستايل الرسم المختار" : "Selected Comic Style"}
                  </label>
                  <select
                    value={globalStyle}
                    onChange={(e) => handleApplyGlobalStyle(e.target.value as ComicStyleId)}
                    className="w-full bg-[#070A10] border border-amber-500/50 rounded px-2 py-1.5 text-[11px] font-bold text-amber-200"
                  >
                    {COMIC_STYLES.map((st) => (
                      <option key={st.id} value={st.id}>
                        {isAr ? st.ar : st.en}
                      </option>
                    ))}
                  </select>
                </div>

                {genError && (
                  <div className="p-2 rounded bg-rose-950/70 border border-rose-500/50 text-[11px] text-rose-200">
                    {genError}
                  </div>
                )}
                {sourceSummary && (
                  <div className="p-2 rounded bg-emerald-950/60 border border-emerald-500/40 text-[10px] text-emerald-200">
                    {sourceSummary}
                  </div>
                )}

                {/* Auto Media, Smart Script & Optional 5-Axis Motion */}
                <div className="p-2 rounded-lg bg-cyan-950/25 border border-cyan-500/30 space-y-2">
                  <div className="text-[10px] font-bold text-cyan-200">
                    {isAr ? "تحسين ذكي للسيناريو + صور وأيقونات + حركات" : "Smart Script, Media & Optional Motion"}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-200">
                    <label className="flex items-center gap-1.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={autoEnhanceScript}
                        onChange={(e) => setAutoEnhanceScript(e.target.checked)}
                        className="accent-amber-400"
                      />
                      <span className="text-amber-200 font-semibold">
                        {isAr ? "تحسين ذكي للسيناريو" : "AI Script Polish"}
                      </span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={autoAttachPhotos}
                        onChange={(e) => setAutoAttachPhotos(e.target.checked)}
                        className="accent-cyan-400"
                      />
                      <span>{isAr ? "صور مطابقة (398+)" : "Topic Photos"}</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={autoAttachIcons}
                        onChange={(e) => setAutoAttachIcons(e.target.checked)}
                        className="accent-emerald-400"
                      />
                      <span>{isAr ? "أيقونات الأطلس (310+)" : "Atlas Icons"}</span>
                    </label>
                  </div>

                  {/* Optional 5-Axis Smart Motion Toggle */}
                  <div className="pt-1.5 border-t border-cyan-500/20 space-y-1.5">
                    <label className="flex items-center justify-between gap-2 text-[10px] cursor-pointer select-none">
                      <span className="flex items-center gap-1.5 text-fuchsia-200 font-bold">
                        <input
                          type="checkbox"
                          checked={autoSmartMotion}
                          onChange={(e) => setAutoSmartMotion(e.target.checked)}
                          className="accent-fuchsia-400"
                        />
                        <span>
                          {isAr
                            ? "حركات ذكية تلقائية (اختياري)"
                            : "Smart Context Movements (Optional)"}
                        </span>
                      </span>
                      <span className="text-[9px] text-slate-400">
                        {autoSmartMotion ? (isAr ? "مفعّلة" : "ON") : (isAr ? "هادئة/ثابتة" : "Static")}
                      </span>
                    </label>
                    {autoSmartMotion && (
                      <div className="flex flex-wrap gap-1">
                        {(
                          [
                            { key: "topic", ar: "الموضوع", en: "Topic" },
                            { key: "emotion", ar: "المشاعر", en: "Emotion" },
                            { key: "character", ar: "الشخصيات", en: "Cast" },
                            { key: "props", ar: "الأدوات", en: "Props" },
                            { key: "setting", ar: "الخلفية", en: "Background" },
                          ] as Array<{ key: keyof SceneMotionSyncAxes; ar: string; en: string }>
                        ).map((ax) => {
                          const on = defaultMotionAxes[ax.key];
                          return (
                            <button
                              key={ax.key}
                              type="button"
                              onClick={() =>
                                setDefaultMotionAxes((prev) => ({ ...prev, [ax.key]: !prev[ax.key] }))
                              }
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold border transition-colors ${
                                on
                                  ? "bg-fuchsia-500/25 border-fuchsia-400/70 text-fuchsia-100"
                                  : "bg-slate-900 border-slate-700 text-slate-400"
                              }`}
                            >
                              {on ? "✓ " : ""}{isAr ? ax.ar : ax.en}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {autoMediaStatus && (
                    <p className="text-[9px] text-cyan-300">{autoMediaStatus}</p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={isGenerating || isAutoPopulating || isEnhancingScript}
                  onClick={handleGenerateComicStory}
                  className="w-full py-2.5 rounded-lg bg-gradient-to-r from-rose-600 via-amber-500 to-sky-500 hover:brightness-110 disabled:opacity-60 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-lg"
                >
                  {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>
                    {isGenerating
                      ? isAr
                        ? "جارٍ رسم القصة وتوليد الصوت..."
                        : "Creating Comic & Voice..."
                      : isAr
                      ? "توليد القصة المصورة + الفيديو بالصوت"
                      : "Generate Comic Story + Voice"}
                  </span>
                </button>
              </>
            )}

            {leftTab === "styles" && (
              <div className="space-y-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-2.5 pointer-events-none" />
                  <input
                    value={styleSearch}
                    onChange={(e) => setStyleSearch(e.target.value)}
                    placeholder={isAr ? "ابحث: بات مان، ماريو، جيبلي، كونان..." : "Search Batman, Mario, Ghibli..."}
                    className="w-full bg-[#070A10] border border-slate-700 rounded-lg ps-8 pe-2.5 py-1.5 text-[11px] text-white focus:border-amber-400 outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-1">
                  {COMIC_STYLE_CATEGORIES.map((cat) => {
                    const active = styleCategoryFilter === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setStyleCategoryFilter(cat.id)}
                        className={`px-2 py-1 rounded text-[9.5px] font-bold border transition-colors ${
                          active
                            ? "bg-amber-500 border-amber-300 text-slate-950"
                            : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600"
                        }`}
                      >
                        {isAr ? cat.ar : cat.en}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span>
                    {isAr
                      ? "تطبيق الستايل يبدّل الشخصية والعالم والأشياء تلقائياً"
                      : "Applies matched cast, world & props"}
                  </span>
                  <span className="font-mono text-amber-300 font-bold">
                    {filteredStyles.length}/{COMIC_STYLES.length}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {filteredStyles.map((st) => {
                    const active = globalStyle === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => handleApplyGlobalStyle(st.id)}
                        className={`p-2 rounded-lg border text-start transition-all ${
                          active
                            ? "bg-slate-800/95 border-amber-400 shadow-md"
                            : "bg-slate-900/70 border-slate-800 hover:border-slate-600"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold text-white truncate">
                            {isAr ? st.ar : st.en}
                          </span>
                          <div className="flex gap-1 shrink-0">
                            {[st.primary, st.secondary, st.accent].map((col, idx) => (
                              <span
                                key={idx}
                                className="w-3 h-3 rounded-full border border-black/50"
                                style={{ backgroundColor: col }}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-[9px] text-slate-400 mt-0.5 leading-snug">
                          {isAr ? st.taglineAr : st.taglineEn}
                        </p>
                      </button>
                    );
                  })}
                  {filteredStyles.length === 0 && (
                    <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-center text-[10px] text-slate-400">
                      {isAr ? "لا توجد ستايلات مطابقة للبحث." : "No matching styles found."}
                    </div>
                  )}
                </div>
              </div>
            )}

            {leftTab === "assets" && (
              <div className="space-y-2.5">
                {/* 1-Click Style Kit Apply */}
                <button
                  type="button"
                  onClick={handleApplyStyleKitToActivePanel}
                  className="w-full p-2 rounded-lg border border-amber-400/50 bg-gradient-to-r from-amber-500/15 via-rose-500/10 to-sky-500/15 hover:from-amber-500/25 hover:to-sky-500/25 text-start transition-all"
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-amber-200">
                    <Wand2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {isAr ? "تطبيق طاقم وأشياء الستايل الحالي" : "Apply Current Style Kit"}
                    </span>
                  </div>
                  <p className="text-[9.5px] text-slate-300 mt-0.5 truncate">
                    {isAr ? activeStyleDef.ar : activeStyleDef.en} • {activeStyleDef.defaultProps.length}{" "}
                    {isAr ? "أدوات مقترحة" : "suggested props"}
                  </p>
                </button>

                {/* Search + Category Filters */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-2.5 pointer-events-none" />
                  <input
                    value={assetSearch}
                    onChange={(e) => setAssetSearch(e.target.value)}
                    placeholder={isAr ? "ابحث عن شخصية أو أداة..." : "Search character or prop..."}
                    className="w-full bg-[#070A10] border border-slate-700 rounded-lg ps-8 pe-2.5 py-1.5 text-[11px] text-white focus:border-amber-400 outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-1">
                  {COMIC_PROP_CATEGORIES.map((cat) => {
                    const active = assetCategoryFilter === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setAssetCategoryFilter(cat.id)}
                        className={`px-2 py-1 rounded text-[9.5px] font-bold border transition-colors ${
                          active
                            ? "bg-sky-500 border-sky-300 text-slate-950"
                            : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600"
                        }`}
                      >
                        {isAr ? cat.ar : cat.en}
                      </button>
                    );
                  })}
                </div>

                {/* Characters Library */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-extrabold text-amber-300">
                      {isAr ? `مكتبة الأشخاص (${filteredCharacters.length})` : `Characters (${filteredCharacters.length})`}
                    </span>
                    <span className="text-slate-400 text-[9px]">
                      {isAr ? "اختر: بطل / مشارك" : "Set Hero / Co-Star"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-1">
                    {filteredCharacters.map((ch) => {
                      const isHero = activeScene?.character === ch.id;
                      const isCoStar = activeScene?.secondCharacter === ch.id;
                      return (
                        <div
                          key={ch.id}
                          className={`flex items-center justify-between gap-1.5 p-1.5 rounded-lg border transition-colors ${
                            isHero || isCoStar
                              ? "bg-slate-800/90 border-amber-400/60"
                              : "bg-slate-900/70 border-slate-800"
                          }`}
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              className="w-3 h-3 rounded-full shrink-0 border border-white/25"
                              style={{ backgroundColor: ch.color }}
                            />
                            <span className="text-[10px] font-bold text-slate-100 truncate">
                              {isAr ? ch.ar : ch.en}
                            </span>
                          </div>
                          <div className="flex gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => updateActiveScene({ character: ch.id })}
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                                isHero
                                  ? "bg-amber-500 border-amber-300 text-slate-950"
                                  : "bg-slate-950 border-slate-700 text-slate-300 hover:border-amber-400"
                              }`}
                            >
                              {isAr ? "بطل" : "Hero"}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateActiveScene({
                                  secondCharacter: isCoStar ? "none" : ch.id,
                                })
                              }
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                                isCoStar
                                  ? "bg-sky-500 border-sky-300 text-slate-950"
                                  : "bg-slate-950 border-slate-700 text-slate-300 hover:border-sky-400"
                              }`}
                            >
                              {isAr ? "مشارك" : "Co"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Props & Objects Library */}
                <div className="space-y-1.5 pt-1 border-t border-slate-800/80">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-extrabold text-emerald-300">
                      {isAr ? `مكتبة الأشياء (${filteredProps.length})` : `Props (${filteredProps.length})`}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-slate-400 text-[9px]">
                        {activeSceneProps.length}/4
                      </span>
                      {activeSceneProps.length > 0 && (
                        <button
                          type="button"
                          onClick={() => updateActiveScene({ props: [] })}
                          className="text-[9px] text-rose-300 hover:text-rose-200 underline"
                        >
                          {isAr ? "مسح" : "Clear"}
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {filteredProps.map((pr) => {
                      const active = activeSceneProps.includes(pr.id);
                      return (
                        <button
                          key={pr.id}
                          type="button"
                          onClick={() => handleToggleProp(pr.id)}
                          className={`flex items-center gap-1.5 p-1.5 rounded-lg border text-start transition-all ${
                            active
                              ? "bg-emerald-950/70 border-emerald-400 text-emerald-100"
                              : "bg-slate-900/70 border-slate-800 text-slate-200 hover:border-slate-600"
                          }`}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-sm shrink-0 border border-white/25"
                            style={{ backgroundColor: pr.color }}
                          />
                          <span className="text-[9.5px] font-bold leading-tight truncate flex-1">
                            {isAr ? pr.ar : pr.en}
                          </span>
                          {active && (
                            <span className="text-[9px] font-black text-emerald-300 shrink-0">✓</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {leftTab === "templates" && (
              <div className="space-y-2">
                <p className="text-[10px] text-slate-400">
                  {isAr
                    ? "قصص مصورة متكاملة جاهزة للتشغيل أو التعديل:"
                    : "Ready-to-play multi-panel comic stories:"}
                </p>
                {COMIC_STARTER_TEMPLATES.map((tpl) => {
                  const st = getComicStyleDef(tpl.styleId);
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleLoadTemplate(tpl.id)}
                      className="w-full p-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-amber-400/60 text-start transition-all"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-white">
                          {isAr ? tpl.ar : tpl.en}
                        </span>
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: st.badgeColor }}
                        />
                      </div>
                      <div className="text-[9px] text-slate-400 mt-0.5">
                        {isAr ? st.ar : st.en} • {tpl.scenes.length} {isAr ? "لوحات" : "panels"}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        {/* CENTER COLUMN: Live Comic Canvas Stage + Playback + Storyboard Strip */}
        <main className="flex flex-col min-h-0 bg-[#05070C] overflow-hidden">
          {/* Canvas Stage */}
          <div className="flex-1 min-h-0 flex items-center justify-center p-3 relative overflow-hidden">
            <canvas
              ref={canvasRef}
              className="max-w-full max-h-full rounded-lg border-2 shadow-2xl shadow-black/70"
              style={{ borderColor: activeStyleDef.badgeColor }}
            />
            {isSyncingAudio && (
              <div className="absolute top-5 start-5 px-3 py-1 rounded-full bg-slate-950/90 border border-amber-400/60 text-[11px] text-amber-200 flex items-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{audioStatus || (isAr ? "جارٍ مزامنة الصوت..." : "Syncing voice...")}</span>
              </div>
            )}
          </div>

          {/* Recorded Video Ready Banner */}
          {recordedVideoUrl && (
            <div className="mx-3 mb-2 px-3 py-2 rounded-lg bg-emerald-950/80 border border-emerald-500/50 flex items-center justify-between gap-3 shrink-0">
              <span className="text-[11px] font-bold text-emerald-200">
                {isAr ? "تم تجهيز فيديو القصة المصورة بالصوت!" : "Comic video with voice is ready!"}
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={recordedVideoUrl}
                  download={`comic_story_${issueNumber}.${recordedMimeExt}`}
                  className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-extrabold"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isAr ? "تحميل الفيديو" : "Download"}</span>
                </a>
                <button
                  type="button"
                  onClick={clearRecordedVideo}
                  className="text-slate-300 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Playback Transport Bar */}
          <div className="px-4 py-2 bg-[#0C101A] border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePlay}
                disabled={isSyncingAudio}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? (isAr ? "إيقاف مؤقت" : "Pause") : isAr ? "تشغيل مع الصوت" : "Play + Voice"}</span>
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
                title={isAr ? "إعادة من البداية" : "Restart"}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-mono text-slate-300 tabular-nums">
                {currentTimeSec.toFixed(1)}s / {totalDurationSec.toFixed(1)}s
              </span>
            </div>

            <div className="flex items-center gap-3 text-[11px]">
              <label className="flex items-center gap-1 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showBubbles}
                  onChange={(e) => setShowBubbles(e.target.checked)}
                />
                <span>{isAr ? "فقاعات الحوار" : "Bubbles"}</span>
              </label>
              <label className="flex items-center gap-1 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showSubtitles}
                  onChange={(e) => setShowSubtitles(e.target.checked)}
                />
                <span>{isAr ? "الترجمة المتزامنة" : "Captions"}</span>
              </label>
            </div>
          </div>

          {/* Bottom Panels Timeline Strip */}
          <div className="px-3 py-2 bg-[#080B12] border-t border-slate-800 flex items-center gap-2 overflow-x-auto shrink-0">
            {scenes.map((sc, idx) => {
              const st = getComicStyleDef(sc.styleId);
              const active = idx === activeSceneIdx;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => handleJumpToScene(idx)}
                  className={`shrink-0 w-32 p-2 rounded-lg border text-start transition-all ${
                    active
                      ? "bg-slate-800 border-amber-400 shadow-md"
                      : "bg-slate-900/80 border-slate-800 hover:border-slate-600"
                  }`}
                >
                  <div className="flex items-center justify-between text-[9px] mb-0.5">
                    <span className="font-mono text-amber-300">#{idx + 1}</span>
                    <span className="font-mono text-slate-400">{sc.durationSec.toFixed(1)}s</span>
                  </div>
                  <div className="text-[10px] font-bold text-white truncate">{sc.headline}</div>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: st.badgeColor }} />
                    <span className="text-[9px] text-slate-400 truncate">
                      {isAr ? st.ar.split("(")[0].trim() : st.en}
                    </span>
                  </div>
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleAddScene}
              className="shrink-0 w-16 h-[62px] rounded-lg border border-dashed border-slate-700 hover:border-amber-400 flex flex-col items-center justify-center gap-0.5 text-[10px] text-slate-400 hover:text-amber-300"
            >
              <Plus className="w-4 h-4" />
              <span>{isAr ? "لوحة" : "Add"}</span>
            </button>
          </div>
        </main>

        {/* RIGHT COLUMN: Panel Inspector & Audio Mixer */}
        <aside className="bg-[#0B0F18] border-s border-slate-800/80 flex flex-col min-h-0 overflow-hidden">
          <div className="grid grid-cols-2 gap-1 p-2 border-b border-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => setRightTab("panel")}
              className={`py-1.5 rounded-md text-[10px] font-bold ${
                rightTab === "panel" ? "bg-sky-500 text-slate-950" : "bg-slate-900 text-slate-400"
              }`}
            >
              {isAr ? "تحرير اللوحة" : "Panel Editor"}
            </button>
            <button
              type="button"
              onClick={() => setRightTab("audio")}
              className={`py-1.5 rounded-md text-[10px] font-bold ${
                rightTab === "audio" ? "bg-emerald-500 text-slate-950" : "bg-slate-900 text-slate-400"
              }`}
            >
              {isAr ? "الصوت والموسيقى" : "Audio & Music"}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 text-[11px]">
            {rightTab === "panel" && activeScene && (
              <>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-bold text-amber-300">
                    {isAr ? `اللوحة #${activeSceneIdx + 1}` : `Panel #${activeSceneIdx + 1}`}
                  </span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={handleDuplicateScene}
                      className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                      title={isAr ? "تكرار" : "Duplicate"}
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={handleDeleteScene}
                      disabled={scenes.length <= 1}
                      className="p-1 rounded bg-slate-800 hover:bg-rose-600/80 disabled:opacity-40 text-slate-300"
                      title={isAr ? "حذف" : "Delete"}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* AI Scenario Optimizer Box */}
                <div className="p-2 rounded-lg bg-gradient-to-br from-amber-950/40 via-slate-900 to-indigo-950/35 border border-amber-500/40 space-y-1.5">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[10px] font-extrabold text-amber-300 flex items-center gap-1">
                      <Wand2 className="w-3 h-3" />
                      {isAr ? "مُحسِّن السيناريو الذكي" : "AI Script Doctor"}
                    </span>
                    <button
                      type="button"
                      disabled={isEnhancingScript || isGenerating || scenes.length === 0}
                      onClick={() => void handleEnhanceScript()}
                      className="px-2 py-0.5 rounded bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-[9.5px] font-black flex items-center gap-1"
                    >
                      {isEnhancingScript ? (
                        <Loader2 className="w-2.5 h-2.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-2.5 h-2.5" />
                      )}
                      <span>{isAr ? "تحسين السيناريو" : "Enhance All"}</span>
                    </button>
                  </div>
                  <select
                    value={enhanceGoal}
                    onChange={(e) => setEnhanceGoal(e.target.value as typeof enhanceGoal)}
                    className="w-full bg-[#070A10] border border-slate-700 rounded px-2 py-1 text-[10px] text-white"
                  >
                    <option value="balanced">
                      {isAr ? "تحسين شامل: خطّاف + ترابط + سرد طبيعي" : "Balanced: Hook + Flow + Voice"}
                    </option>
                    <option value="viral_hook">
                      {isAr ? "خطّاف قوي وتشويق يمنع تخطي الفيديو" : "Viral Retention & Hooks"}
                    </option>
                    <option value="deep_facts">
                      {isAr ? "تعميق الحقائق والأرقام والأمثلة" : "Deeper Facts & Concrete Numbers"}
                    </option>
                    <option value="dramatic_arc">
                      {isAr ? "تصعيد درامي ومشاعر وحوارات أقوى" : "Dramatic Arc & Sharp Dialogue"}
                    </option>
                    <option value="comedy_wit">
                      {isAr ? "لمسة كوميدية ذكية وتباين طريف" : "Smart Comedy & Wit"}
                    </option>
                    <option value="fast_pace">
                      {isAr ? "تكثيف وإيقاع سريع للريلز والشورتس" : "Fast-Paced Shorts/Reels"}
                    </option>
                  </select>
                  <input
                    value={enhanceCustomNote}
                    onChange={(e) => setEnhanceCustomNote(e.target.value)}
                    placeholder={
                      isAr
                        ? "توجيه إضافي (اختياري): مثلاً أضف إحصائية أو اجعله بلهجة مشوّقة..."
                        : "Optional custom note (e.g. add stats, punchier ending)..."
                    }
                    className="w-full bg-[#070A10] border border-slate-700 rounded px-2 py-1 text-[9.5px] text-slate-200 focus:border-amber-400 outline-none"
                  />
                  {enhanceSummary && (
                    <p className="text-[9px] text-emerald-300 leading-snug">{enhanceSummary}</p>
                  )}
                  {enhanceError && (
                    <p className="text-[9px] text-rose-300 leading-snug">{enhanceError}</p>
                  )}
                </div>

                {/* Issue Title & Number */}
                <div className="grid grid-cols-[1fr_64px] gap-1.5">
                  <div>
                    <label className="block text-[9px] text-slate-400 mb-0.5">
                      {isAr ? "عنوان العدد" : "Issue Title"}
                    </label>
                    <input
                      value={issueTitle}
                      onChange={(e) => setIssueTitle(e.target.value)}
                      className="w-full bg-[#070A10] border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-slate-400 mb-0.5">
                      {isAr ? "رقم العدد" : "No."}
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={issueNumber}
                      onChange={(e) => setIssueNumber(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full bg-[#070A10] border border-slate-700 rounded px-2 py-1 text-[11px] text-white text-center"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] text-slate-400 mb-0.5">
                    {isAr ? "عنوان اللوحة" : "Panel Headline"}
                  </label>
                  <input
                    value={activeScene.headline}
                    onChange={(e) => updateActiveScene({ headline: e.target.value })}
                    className="w-full bg-[#070A10] border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
                  />
                </div>

                <div>
                  <label className="block text-[9px] text-slate-400 mb-0.5">
                    {isAr ? "نص الراوي (يتحول لصوت + ترجمة)" : "Narration (Voice + Captions)"}
                  </label>
                  <textarea
                    rows={3}
                    value={activeScene.narration}
                    onChange={(e) => updateActiveScene({ narration: e.target.value })}
                    className="w-full bg-[#070A10] border border-slate-700 rounded p-2 text-[11px] text-white resize-none"
                  />
                </div>

                <div className="grid grid-cols-[1fr_92px] gap-1.5">
                  <div>
                    <label className="block text-[9px] text-slate-400 mb-0.5">
                      {isAr ? "حوار الفقاعة" : "Bubble Dialogue"}
                    </label>
                    <input
                      value={activeScene.dialogue}
                      onChange={(e) => updateActiveScene({ dialogue: e.target.value })}
                      className="w-full bg-[#070A10] border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-slate-400 mb-0.5">
                      {isAr ? "المتحدث" : "Speaker"}
                    </label>
                    <input
                      value={activeScene.speaker}
                      onChange={(e) => updateActiveScene({ speaker: e.target.value })}
                      className="w-full bg-[#070A10] border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
                    />
                  </div>
                </div>

                {/* Per-panel Style Override */}
                <div>
                  <label className="block text-[9px] text-slate-400 mb-0.5">
                    {isAr ? "ستايل هذه اللوحة" : "Panel Style"}
                  </label>
                  <select
                    value={activeScene.styleId}
                    onChange={(e) => updateActiveScene({ styleId: e.target.value as ComicStyleId })}
                    className="w-full bg-[#070A10] border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
                  >
                    {COMIC_STYLES.map((st) => (
                      <option key={st.id} value={st.id}>
                        {isAr ? st.ar : st.en}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Layout & Setting */}
                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <label className="block text-[9px] text-slate-400 mb-0.5">
                      {isAr ? "تخطيط اللوحات" : "Layout"}
                    </label>
                    <select
                      value={activeScene.layoutId}
                      onChange={(e) => updateActiveScene({ layoutId: e.target.value as ComicLayoutId })}
                      className="w-full bg-[#070A10] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                    >
                      {COMIC_LAYOUTS.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.icon} {isAr ? l.ar : l.en}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[9px] text-slate-400 mb-0.5">
                      {isAr ? "الخلفية" : "Setting"}
                    </label>
                    <select
                      value={activeScene.settingId}
                      onChange={(e) => updateActiveScene({ settingId: e.target.value as ComicSettingId })}
                      className="w-full bg-[#070A10] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                    >
                      {COMIC_SETTINGS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {isAr ? s.ar : s.en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Characters */}
                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <label className="block text-[9px] text-slate-400 mb-0.5">
                      {isAr ? "البطل الرئيسي" : "Hero"}
                    </label>
                    <select
                      value={activeScene.character}
                      onChange={(e) => updateActiveScene({ character: e.target.value as ComicCharacterRole })}
                      className="w-full bg-[#070A10] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                    >
                      {COMIC_CHARACTERS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {isAr ? c.ar : c.en}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[9px] text-slate-400 mb-0.5">
                      {isAr ? "شخصية ثانية" : "Co-Star"}
                    </label>
                    <select
                      value={activeScene.secondCharacter || "none"}
                      onChange={(e) =>
                        updateActiveScene({ secondCharacter: e.target.value as ComicCharacterRole | "none" })
                      }
                      className="w-full bg-[#070A10] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                    >
                      <option value="none">{isAr ? "بدون" : "None"}</option>
                      {COMIC_CHARACTERS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {isAr ? c.ar : c.en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Active Scene Props Chips */}
                <div className="p-2 rounded-lg bg-slate-900/70 border border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[9.5px] font-bold text-emerald-300">
                      {isAr ? `أشياء اللوحة (${activeSceneProps.length}/4)` : `Panel Props (${activeSceneProps.length}/4)`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setLeftTab("assets")}
                      className="text-[9px] font-bold text-amber-300 hover:text-amber-200 underline"
                    >
                      {isAr ? "تعديل الأشياء" : "Edit Library"}
                    </button>
                  </div>
                  {activeSceneProps.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {activeSceneProps.map((propId) => {
                        const def = COMIC_PROPS.find((p) => p.id === propId);
                        if (!def) return null;
                        return (
                          <button
                            key={propId}
                            type="button"
                            onClick={() => handleToggleProp(propId)}
                            className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-950 border border-slate-700 hover:border-rose-400 text-[9px] text-slate-200"
                            title={isAr ? "إزالة الأداة" : "Remove prop"}
                          >
                            <span
                              className="w-2 h-2 rounded-sm shrink-0"
                              style={{ backgroundColor: def.color }}
                            />
                            <span className="truncate max-w-[92px]">{isAr ? def.ar : def.en}</span>
                            <X className="w-2.5 h-2.5 text-slate-400" />
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-[9px] text-slate-400">
                      {isAr ? "لا توجد أشياء مضافة — اختر من مكتبة الأشخاص والأشياء." : "No props selected — pick from Cast & Props."}
                    </p>
                  )}
                </div>

                {/* Real Graphic & Scientific Photo Overlays */}
                <div className="p-2 rounded-lg bg-cyan-950/20 border border-cyan-500/30 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold text-cyan-200">
                      {isAr
                        ? `صور وجرافيك المشهد (${(activeScene.graphicOverlays || []).length})`
                        : `Scene Photos (${(activeScene.graphicOverlays || []).length})`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowGraphicsLibrary(true)}
                      className="text-[9px] px-2 py-0.5 rounded bg-cyan-600/30 hover:bg-cyan-500/40 border border-cyan-400/50 text-cyan-100 font-semibold"
                    >
                      {isAr ? "+ إضافة من المكتبة" : "+ Add Graphic"}
                    </button>
                  </div>
                  {(activeScene.graphicOverlays || []).length > 0 ? (
                    <div className="space-y-1.5">
                      {(activeScene.graphicOverlays || []).map((ov) => (
                        <div
                          key={ov.id}
                          className="p-1.5 rounded bg-[#070A10] border border-slate-700/80 space-y-1"
                        >
                          <div className="flex items-center gap-1.5">
                            <img
                              src={ov.proxyUrl || ov.imageUrl}
                              alt={ov.title}
                              className="w-7 h-7 rounded object-cover shrink-0 border border-white/10"
                            />
                            <span className="flex-1 truncate text-[10px] text-white font-semibold">
                              {ov.title}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateActiveScene({
                                  graphicOverlays: (activeScene.graphicOverlays || []).filter(
                                    (item) => item.id !== ov.id
                                  ),
                                })
                              }
                              className="p-0.5 rounded text-slate-400 hover:text-rose-400"
                              title={isAr ? "إزالة" : "Remove"}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-1 text-[9px] text-slate-400">
                            <label className="flex items-center gap-1">
                              <span>{isAr ? "حجم" : "Size"}</span>
                              <input
                                type="range"
                                min={0.35}
                                max={1.35}
                                step={0.05}
                                value={ov.scale}
                                onChange={(e) =>
                                  updateActiveScene({
                                    graphicOverlays: (activeScene.graphicOverlays || []).map((item) =>
                                      item.id === ov.id ? { ...item, scale: Number(e.target.value) } : item
                                    ),
                                  })
                                }
                                className="w-full accent-cyan-400"
                              />
                            </label>
                            <select
                              value={ov.frame}
                              onChange={(e) =>
                                updateActiveScene({
                                  graphicOverlays: (activeScene.graphicOverlays || []).map((item) =>
                                    item.id === ov.id
                                      ? { ...item, frame: e.target.value as GraphicOverlayFrame }
                                      : item
                                  ),
                                })
                              }
                              className="bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-[9px] text-slate-200"
                            >
                              <option value="card">{isAr ? "بطاقة" : "Card"}</option>
                              <option value="circle">{isAr ? "دائري" : "Circle"}</option>
                              <option value="polaroid">{isAr ? "بولارويد" : "Polaroid"}</option>
                              <option value="sticker">{isAr ? "ملصق" : "Sticker"}</option>
                              <option value="clean">{isAr ? "نظيف" : "Clean"}</option>
                            </select>
                            <label className="flex items-center gap-1">
                              <span>X</span>
                              <input
                                type="range"
                                min={0.12}
                                max={0.88}
                                step={0.02}
                                value={ov.x}
                                onChange={(e) =>
                                  updateActiveScene({
                                    graphicOverlays: (activeScene.graphicOverlays || []).map((item) =>
                                      item.id === ov.id ? { ...item, x: Number(e.target.value) } : item
                                    ),
                                  })
                                }
                                className="w-full accent-cyan-400"
                              />
                            </label>
                            <label className="flex items-center gap-1">
                              <span>Y</span>
                              <input
                                type="range"
                                min={0.15}
                                max={0.82}
                                step={0.02}
                                value={ov.y}
                                onChange={(e) =>
                                  updateActiveScene({
                                    graphicOverlays: (activeScene.graphicOverlays || []).map((item) =>
                                      item.id === ov.id ? { ...item, y: Number(e.target.value) } : item
                                    ),
                                  })
                                }
                                className="w-full accent-cyan-400"
                              />
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[9px] text-slate-400">
                      {isAr
                        ? "أضف صوراً حقيقية لعلماء أو أدوات علمية أو سيارات أو حيوانات لتظهر داخل الفيديو."
                        : "Insert real photos of scientists, lab tools, cars, or animals directly into this video frame."}
                    </p>
                  )}

                  {/* Quick Auto-Populate Toolbar */}
                  <div className="grid grid-cols-2 gap-1 pt-1 border-t border-cyan-500/20">
                    <button
                      type="button"
                      disabled={isAutoPopulating}
                      onClick={() => void handleAutoPopulateMedia("all")}
                      className="flex items-center justify-center gap-1 rounded bg-gradient-to-r from-cyan-600/40 to-emerald-600/40 hover:brightness-110 disabled:opacity-50 border border-cyan-400/40 px-1.5 py-1 text-[9px] font-bold text-white"
                    >
                      {isAutoPopulating ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : <Sparkles className="w-2.5 h-2.5 text-cyan-200" />}
                      <span>{isAr ? "توزيع تلقائي للكل" : "Auto-fill All"}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isAutoPopulating}
                      onClick={() => void handleAutoPopulateMedia("current")}
                      className="flex items-center justify-center gap-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-50 border border-slate-600 px-1.5 py-1 text-[9px] font-semibold text-cyan-100"
                    >
                      <Sparkles className="w-2.5 h-2.5 text-amber-300" />
                      <span>{isAr ? "تلقائي للمشهد" : "Auto Scene"}</span>
                    </button>
                  </div>
                </div>

                {/* Universal Vector Icon Atlas Overlays (Manual + Auto) */}
                <div className="p-2 rounded-lg bg-emerald-950/20 border border-emerald-500/30 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold text-emerald-200">
                      {isAr
                        ? `أيقونات الأطلس للمشهد (${(activeScene.iconOverlays || []).length})`
                        : `Atlas Icons (${(activeScene.iconOverlays || []).length})`}
                    </span>
                    <div className="flex items-center gap-1">
                      {(activeScene.iconOverlays || []).length > 0 && (
                        <button
                          type="button"
                          onClick={() => updateActiveScene({ iconOverlays: [] })}
                          className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 hover:bg-rose-900/60 border border-slate-700 text-slate-300"
                        >
                          {isAr ? "مسح" : "Clear"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowIconsLibrary(true)}
                        className="text-[9px] px-2 py-0.5 rounded bg-emerald-600/30 hover:bg-emerald-500/40 border border-emerald-400/50 text-emerald-100 font-semibold"
                      >
                        {isAr ? "+ أيقونة يدوياً" : "+ Add Icon"}
                      </button>
                    </div>
                  </div>
                  {(activeScene.iconOverlays || []).length > 0 ? (
                    <div className="space-y-1.5">
                      {(activeScene.iconOverlays || []).map((ico) => {
                        const found = UNIVERSAL_ICON_ATLAS.find((x) => x.id === ico.iconId);
                        return (
                          <div
                            key={ico.id}
                            className="p-1.5 rounded bg-[#070A10] border border-slate-700/80 space-y-1"
                          >
                            <div className="flex items-center gap-1.5">
                              <span
                                className="w-5 h-5 rounded flex items-center justify-center text-[9px] font-black text-white shrink-0"
                                style={{ backgroundColor: found?.primary || "#10b981" }}
                              >
                                {(found?.code || "★").slice(0, 2)}
                              </span>
                              <span className="flex-1 truncate text-[10px] text-white font-semibold">
                                {ico.label}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateActiveScene({
                                    iconOverlays: (activeScene.iconOverlays || []).filter(
                                      (item) => item.id !== ico.id
                                    ),
                                  })
                                }
                                className="p-0.5 rounded text-slate-400 hover:text-rose-400"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                            <div className="grid grid-cols-2 gap-1 text-[9px] text-slate-400">
                              <label className="flex items-center gap-1">
                                <span>{isAr ? "حجم" : "Size"}</span>
                                <input
                                  type="range"
                                  min={0.5}
                                  max={1.6}
                                  step={0.05}
                                  value={ico.scale}
                                  onChange={(e) =>
                                    updateActiveScene({
                                      iconOverlays: (activeScene.iconOverlays || []).map((item) =>
                                        item.id === ico.id ? { ...item, scale: Number(e.target.value) } : item
                                      ),
                                    })
                                  }
                                  className="w-full accent-emerald-400"
                                />
                              </label>
                              <select
                                value={ico.styleMode}
                                onChange={(e) =>
                                  updateActiveScene({
                                    iconOverlays: (activeScene.iconOverlays || []).map((item) =>
                                      item.id === ico.id
                                        ? { ...item, styleMode: e.target.value as IconPresentationStyle }
                                        : item
                                    ),
                                  })
                                }
                                className="bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-[9px] text-slate-200"
                              >
                                <option value="glass_carbon">{isAr ? "زجاج داكن" : "Glass"}</option>
                                <option value="ceramic_3d">{isAr ? "سيراميك 3D" : "3D Tile"}</option>
                                <option value="astra_minimal">{isAr ? "مينيمال" : "Minimal"}</option>
                                <option value="editorial_seal">{isAr ? "ختم صحفي" : "Seal"}</option>
                              </select>
                              <label className="flex items-center gap-1">
                                <span>X</span>
                                <input
                                  type="range"
                                  min={0.08}
                                  max={0.92}
                                  step={0.02}
                                  value={ico.x}
                                  onChange={(e) =>
                                    updateActiveScene({
                                      iconOverlays: (activeScene.iconOverlays || []).map((item) =>
                                        item.id === ico.id ? { ...item, x: Number(e.target.value) } : item
                                      ),
                                    })
                                  }
                                  className="w-full accent-emerald-400"
                                />
                              </label>
                              <label className="flex items-center gap-1">
                                <span>Y</span>
                                <input
                                  type="range"
                                  min={0.14}
                                  max={0.84}
                                  step={0.02}
                                  value={ico.y}
                                  onChange={(e) =>
                                    updateActiveScene({
                                      iconOverlays: (activeScene.iconOverlays || []).map((item) =>
                                        item.id === ico.id ? { ...item, y: Number(e.target.value) } : item
                                      ),
                                    })
                                  }
                                  className="w-full accent-emerald-400"
                                />
                              </label>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-[9px] text-slate-400">
                      {isAr
                        ? "أضف أيقونات الشركات أو العلوم أو الاقتصاد أو المدن يدوياً أو عبر التوزيع التلقائي."
                        : "Add company, science, chart, or city icons manually or with auto-fill."}
                    </p>
                  )}
                </div>

                {/* Optional Context-Aware Movements & Emotion Box */}
                {(() => {
                  const curMotion: SceneMotionConfig =
                    activeScene.motion ?? createDefaultMotionConfig(autoSmartMotion, defaultMotionAxes);
                  const smartPreview = resolveSmartSceneMotion({
                    headline: activeScene.headline,
                    narration: activeScene.narration,
                    dialogue: activeScene.dialogue,
                    emotion: activeScene.emotion,
                    character: activeScene.character,
                    secondCharacter: activeScene.secondCharacter,
                    props: activeScene.props,
                    settingId: activeScene.settingId,
                    syncBy: curMotion.syncBy,
                    sceneIndex: activeSceneIdx,
                  });
                  return (
                    <div className="p-2 rounded-lg bg-fuchsia-950/20 border border-fuchsia-500/35 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <label className="flex items-center gap-1.5 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={curMotion.enabled}
                            onChange={(e) => {
                              const nextMotion: SceneMotionConfig = {
                                ...curMotion,
                                enabled: e.target.checked,
                                mode: e.target.checked
                                  ? curMotion.mode === "minimal"
                                    ? "auto"
                                    : curMotion.mode
                                  : "minimal",
                              };
                              handleSyncMotionCurrentPanel(nextMotion);
                            }}
                            className="accent-fuchsia-400"
                          />
                          <span className="text-[10px] font-extrabold text-fuchsia-200">
                            {isAr ? "الحركات التفاعلية (اختياري)" : "Smart Motion (Optional)"}
                          </span>
                        </label>
                        <select
                          value={curMotion.mode}
                          disabled={!curMotion.enabled}
                          onChange={(e) =>
                            updateActiveScene({
                              motion: {
                                ...curMotion,
                                mode: e.target.value as SceneMotionConfig["mode"],
                              },
                            })
                          }
                          className="bg-[#070A10] border border-slate-700 disabled:opacity-45 rounded px-1.5 py-0.5 text-[9px] text-fuchsia-100"
                        >
                          <option value="auto">{isAr ? "تلقائي متوازن" : "Balanced"}</option>
                          <option value="dynamic">{isAr ? "حركة نشطة" : "Dynamic"}</option>
                          <option value="minimal">{isAr ? "حركة خفيفة" : "Subtle"}</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5">
                        <div>
                          <label className="block text-[9px] text-slate-400 mb-0.5">
                            {isAr ? "المشاعر" : "Emotion"}
                          </label>
                          <select
                            value={activeScene.emotion || smartPreview.emotion}
                            onChange={(e) =>
                              updateActiveScene({ emotion: e.target.value as ComicEmotionId })
                            }
                            className="w-full bg-[#070A10] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                          >
                            {COMIC_EMOTIONS.map((em) => (
                              <option key={em.id} value={em.id}>
                                {isAr ? em.ar : em.en}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[9px] text-slate-400 mb-0.5">
                            {isAr ? "وضعية البطل" : "Pose"}
                          </label>
                          <select
                            value={activeScene.pose}
                            onChange={(e) => updateActiveScene({ pose: e.target.value as ComicPoseId })}
                            className="w-full bg-[#070A10] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                          >
                            {COMIC_POSES.map((p) => (
                              <option key={p.id} value={p.id}>
                                {isAr ? p.ar : p.en}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {curMotion.enabled && (
                        <>
                          <div className="space-y-1">
                            <span className="block text-[9px] text-slate-400">
                              {isAr ? "مزامنة الحركة بناءً على:" : "Choreograph movement by:"}
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {(
                                [
                                  { key: "topic", ar: "الموضوع", en: "Topic" },
                                  { key: "emotion", ar: "المشاعر", en: "Emotion" },
                                  { key: "character", ar: "الشخصية", en: "Character" },
                                  { key: "props", ar: "الأداة", en: "Props" },
                                  { key: "setting", ar: "الخلفية", en: "Background" },
                                ] as Array<{ key: keyof SceneMotionSyncAxes; ar: string; en: string }>
                              ).map((ax) => {
                                const on = curMotion.syncBy[ax.key];
                                return (
                                  <button
                                    key={ax.key}
                                    type="button"
                                    onClick={() => {
                                      const nextMotion: SceneMotionConfig = {
                                        ...curMotion,
                                        syncBy: {
                                          ...curMotion.syncBy,
                                          [ax.key]: !on,
                                        },
                                      };
                                      handleSyncMotionCurrentPanel(nextMotion);
                                    }}
                                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold border transition-colors ${
                                      on
                                        ? "bg-fuchsia-500/30 border-fuchsia-400 text-fuchsia-100"
                                        : "bg-slate-900 border-slate-700 text-slate-400"
                                    }`}
                                  >
                                    {on ? "✓ " : ""}{isAr ? ax.ar : ax.en}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                          <p className="text-[9px] text-fuchsia-200/80">
                            {isAr ? smartPreview.reasonAr : smartPreview.reasonEn}
                          </p>
                        </>
                      )}

                      <div className="grid grid-cols-2 gap-1 pt-1 border-t border-fuchsia-500/20">
                        <button
                          type="button"
                          onClick={() => handleSyncMotionCurrentPanel({ ...curMotion, enabled: true })}
                          className="rounded bg-fuchsia-600/30 hover:bg-fuchsia-500/40 border border-fuchsia-400/50 px-1.5 py-1 text-[9px] font-bold text-fuchsia-100"
                        >
                          {isAr ? "مزامنة هذه اللوحة" : "Sync This Panel"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSyncMotionAllPanels(curMotion)}
                          className="rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 px-1.5 py-1 text-[9px] font-semibold text-slate-100"
                        >
                          {isAr ? "تطبيق على كل اللوحات" : "Apply to All Panels"}
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* Bubble */}
                <div>
                  <label className="block text-[9px] text-slate-400 mb-0.5">
                    {isAr ? "نوع الفقاعة" : "Bubble"}
                  </label>
                  <select
                    value={activeScene.bubbleKind}
                    onChange={(e) => updateActiveScene({ bubbleKind: e.target.value as ComicBubbleKind })}
                    className="w-full bg-[#070A10] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                  >
                    {COMIC_BUBBLES.map((b) => (
                      <option key={b.id} value={b.id}>
                        {isAr ? b.ar : b.en}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <label className="block text-[9px] text-slate-400 mb-0.5">
                      {isAr ? "مؤثر صوتي مرئي (SFX)" : "SFX Burst"}
                    </label>
                    <select
                      value={activeScene.sfx}
                      onChange={(e) => updateActiveScene({ sfx: e.target.value as ComicSfxId })}
                      className="w-full bg-[#070A10] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                    >
                      {COMIC_SFX_LIST.map((sf) => (
                        <option key={sf.id} value={sf.id}>
                          {isAr ? sf.ar : sf.en}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[9px] text-slate-400 mb-0.5">
                      {isAr ? "مدة اللوحة (ث)" : "Duration (s)"}
                    </label>
                    <input
                      type="number"
                      min={3}
                      max={20}
                      step={0.5}
                      value={activeScene.durationSec}
                      onChange={(e) =>
                        updateActiveScene({ durationSec: Math.max(3, Math.min(20, Number(e.target.value) || 6)) })
                      }
                      className="w-full bg-[#070A10] border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
                    />
                  </div>
                </div>
              </>
            )}

            {rightTab === "audio" && (
              <div className="space-y-3">
                <label className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
                  <span className="font-bold text-white">
                    {isAr ? "تفعيل الراوي الصوتي" : "Enable Voice Narration"}
                  </span>
                  <input
                    type="checkbox"
                    checked={enableVoice}
                    onChange={(e) => setEnableVoice(e.target.checked)}
                  />
                </label>

                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">
                    <Music className="w-3 h-3 inline me-1" />
                    {isAr ? "الموسيقى الخلفية" : "Background Music"}
                  </label>
                  <select
                    value={musicMood}
                    onChange={(e) => {
                      const next = e.target.value as MusicMood;
                      setMusicMood(next);
                      if (isPlayingRef.current) {
                        if (next === "none") mixerRef.current?.stopMusic();
                        else mixerRef.current?.startMusic(next);
                      }
                    }}
                    className="w-full bg-[#070A10] border border-slate-700 rounded px-2 py-1.5 text-[11px] text-white"
                  >
                    {MUSIC_MOODS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {isAr ? m.ar : m.en}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800 space-y-2">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">
                      {isAr ? "أسلوب الإلقاء الصوتي الطبيعي" : "Voice Delivery Style"}
                    </label>
                    <div className="flex gap-1.5">
                      <select
                        value={voiceDeliveryStyle}
                        onChange={(e) => {
                          setVoiceDeliveryStyle(e.target.value as VoiceDeliveryStyle);
                          audioSigRef.current = "";
                        }}
                        className="flex-1 min-w-0 bg-[#070A10] border border-slate-700 rounded px-2 py-1 text-[10.5px] text-white"
                      >
                        {VOICE_DELIVERY_STYLES.map((st) => (
                          <option key={st.id} value={st.id}>
                            {isAr ? st.ar : st.en}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={handlePreviewVoice}
                        className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300"
                        title={isAr ? "تجربة الصوت" : "Preview Voice"}
                      >
                        {isPreviewingVoice ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="flex items-center justify-between text-[10px] text-slate-400 mb-0.5">
                      <span>{isAr ? "سرعة الإلقاء" : "Speech Rate"}</span>
                      <span className="font-mono text-amber-300">{voiceRate.toFixed(2)}x</span>
                    </label>
                    <input
                      type="range"
                      min={0.82}
                      max={1.2}
                      step={0.02}
                      value={voiceRate}
                      onChange={(e) => {
                        setVoiceRate(Number(e.target.value));
                        audioSigRef.current = "";
                      }}
                      className="w-full accent-sky-400"
                    />
                  </div>
                  <div>
                    <label className="flex items-center justify-between text-[10px] text-slate-400 mb-0.5">
                      <span>{isAr ? "دفء وطبقة الصوت" : "Vocal Warmth / Pitch"}</span>
                      <span className="font-mono text-emerald-300">
                        {voicePitchHz >= 0 ? `+${voicePitchHz}` : voicePitchHz} Hz
                      </span>
                    </label>
                    <input
                      type="range"
                      min={-8}
                      max={8}
                      step={1}
                      value={voicePitchHz}
                      onChange={(e) => {
                        setVoicePitchHz(Number(e.target.value));
                        audioSigRef.current = "";
                      }}
                      className="w-full accent-emerald-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                    <span>{isAr ? "مستوى صوت الراوي" : "Voice Volume"}</span>
                    <span>{Math.round(voiceVol * 100)}%</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={voiceVol}
                    onChange={(e) => setVoiceVol(Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </div>

                <div>
                  <label className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                    <span>{isAr ? "مستوى الموسيقى" : "Music Volume"}</span>
                    <span>{Math.round(musicVol * 100)}%</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={0.8}
                    step={0.02}
                    value={musicVol}
                    onChange={(e) => setMusicVol(Number(e.target.value))}
                    className="w-full accent-emerald-400"
                  />
                </div>

                <label className="flex items-center justify-center gap-1.5 p-2 rounded-lg border border-dashed border-slate-700 hover:border-emerald-400 bg-[#070A10] cursor-pointer text-[10px] text-slate-300">
                  <Upload className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{customMusicName || (isAr ? "رفع موسيقى مخصصة (MP3/WAV)" : "Upload Custom Music")}</span>
                  <input
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const label = await getMixer().loadCustomMusic(f);
                      setCustomMusicName(label);
                      setMusicMood("custom");
                    }}
                  />
                </label>

                <button
                  type="button"
                  disabled={isSyncingAudio}
                  onClick={() => syncAllVoices(scenesRef.current, { startPlayback: true, startAtSec: 0 })}
                  className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                >
                  {isSyncingAudio ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{isAr ? "مزامنة وتشغيل الصوت لكل اللوحات" : "Sync & Play All Voices"}</span>
                </button>

                {audioStatus && <p className="text-[10px] text-emerald-300">{audioStatus}</p>}
                {audioError && <p className="text-[10px] text-rose-300">{audioError}</p>}
              </div>
            )}
          </div>
        </aside>
      </div>

      {showGraphicsLibrary && (
        <MegaGraphicLibraryModal
          lang={isAr ? "ar" : "en"}
          onClose={() => setShowGraphicsLibrary(false)}
          onInsertOverlay={(overlay: SceneGraphicOverlay) => {
            const current = activeScene.graphicOverlays || [];
            // Auto-stagger position when adding multiple overlays to the same scene
            const staggerPositions = [
              { x: 0.78, y: 0.34 },
              { x: 0.22, y: 0.34 },
              { x: 0.78, y: 0.66 },
              { x: 0.22, y: 0.66 },
            ];
            const slot = staggerPositions[current.length % staggerPositions.length];
            updateActiveScene({
              graphicOverlays: [...current.slice(0, 3), { ...overlay, x: slot.x, y: slot.y }],
            });
          }}
        />
      )}

      {showIconsLibrary && (
        <UniversalIconLibraryModal
          lang={isAr ? "ar" : "en"}
          onClose={() => setShowIconsLibrary(false)}
          onSelectIcon={(item: UniversalIconItem) => {
            const current = activeScene.iconOverlays || [];
            const slots = [
              { x: isOutputRtl ? 0.14 : 0.86, y: 0.68 },
              { x: isOutputRtl ? 0.86 : 0.14, y: 0.68 },
              { x: isOutputRtl ? 0.14 : 0.86, y: 0.3 },
              { x: isOutputRtl ? 0.86 : 0.14, y: 0.3 },
            ];
            const slot = slots[current.length % slots.length];
            const nextIcon: SceneIconOverlay = {
              id: `ico_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              iconId: item.id,
              label: isAr ? item.ar : item.en,
              x: slot.x,
              y: slot.y,
              scale: 0.92,
              styleMode: "glass_carbon",
              showLabel: true,
            };
            updateActiveScene({
              iconOverlays: [...current.slice(0, 3), nextIcon],
            });
            setShowIconsLibrary(false);
          }}
        />
      )}
    </div>
  );
};
