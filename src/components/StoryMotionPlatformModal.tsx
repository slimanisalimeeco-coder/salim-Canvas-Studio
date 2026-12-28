import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import JSZip from "jszip";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Copy,
  Download,
  FileAudio,
  FileText,
  Film,
  FolderOpen,
  Globe2,
  Home,
  ImagePlus,
  Layers,
  Loader2,
  Mic,
  Moon,
  Music,
  Palette,
  Pause,
  Play,
  Plus,
  Printer,
  Redo2,
  RefreshCw,
  Save,
  Share2,
  Sparkles,
  Square,
  Sun,
  Trash2,
  Undo2,
  Upload,
  Users,
  Volume2,
  VolumeX,
  Wand2,
  X,
  Youtube,
} from "lucide-react";
import {
  AI_PRODUCTION_AGENTS,
  CARTOON_ANIMATION_STYLES,
  CartoonStyleDef,
  CartoonStyleId,
  DURATION_PRESETS,
  ExportFileFormat,
  ImportedSourceItem,
  PipelineAgentStage,
  STORY_GENRE_LABELS,
  STORYMOTION_LANGUAGES,
  StoryGenre,
  StoryMotionCharacter,
  StoryMotionLangCode,
  StoryMotionNavTab,
  StoryMotionProject,
  StoryMotionScene,
  StorytellingMode,
  UiLang,
  VOICE_ROLE_LABELS,
  VoiceProfileRole,
  calculateScenePlanForDuration,
  createStarterStoryMotionProject,
  generateSrtSubtitles,
  generateVttSubtitles,
  getResolutionForProject,
} from "../utils/storyMotionTypes";
import {
  StoryMotionAudioMixer,
  renderStoryMotionFrame,
  renderStyleThumbnail,
} from "../utils/storyMotionEngine";

interface StoryMotionPlatformModalProps {
  lang?: "ar" | "en";
  onClose: () => void;
  onSaveFrameToCanvas?: (dataUrl: string, title: string) => void;
}

const LOCAL_PROJECTS_KEY = "storymotion_ai_local_projects_v2";
const AUTOSAVE_KEY = "storymotion_ai_autosave_v2";

const NAV_ITEMS: Array<{
  id: StoryMotionNavTab;
  icon: React.ComponentType<{ className?: string }>;
  labels: Record<UiLang, string>;
}> = [
  { id: "dashboard", icon: Home, labels: { en: "Dashboard", ar: "الرئيسية", fr: "Tableau de bord" } },
  { id: "import_sources", icon: Upload, labels: { en: "Import Sources", ar: "استيراد المصادر", fr: "Importer sources" } },
  { id: "story_generator", icon: Sparkles, labels: { en: "Story Generator", ar: "مولّد القصة", fr: "Générateur" } },
  { id: "characters_studio", icon: Users, labels: { en: "Characters", ar: "الشخصيات", fr: "Personnages" } },
  { id: "animation_studio", icon: Palette, labels: { en: "Visual Styles", ar: "الأساليب البصرية", fr: "Styles visuels" } },
  { id: "voice_studio", icon: Mic, labels: { en: "Voice Studio", ar: "استوديو الصوت", fr: "Voix & Audio" } },
  { id: "storyboard", icon: Layers, labels: { en: "Storyboard", ar: "لوحة المشاهد", fr: "Storyboard" } },
  { id: "video_editor", icon: Film, labels: { en: "Motion Editor", ar: "محرر الحركة", fr: "Éditeur" } },
  { id: "export_center", icon: Download, labels: { en: "Export Center", ar: "مركز التصدير", fr: "Exportation" } },
  { id: "my_projects", icon: FolderOpen, labels: { en: "My Projects", ar: "مشاريعي", fr: "Mes projets" } },
];

function StyleThumbCanvas({ styleDef }: { styleDef: CartoonStyleDef }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (ref.current) {
      renderStyleThumbnail(ref.current, styleDef);
    }
  }, [styleDef]);
  return (
    <canvas
      ref={ref}
      width={260}
      height={146}
      className="w-full aspect-video rounded-md border border-slate-200 dark:border-slate-700/80 block"
    />
  );
}

function DashboardPreviewCanvas({
  project,
  showSubtitles,
  imageCache,
}: {
  project: StoryMotionProject;
  showSubtitles: boolean;
  imageCache: Map<string, HTMLImageElement>;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    const start = performance.now();
    const activeScene = project.scenes[0];
    if (!activeScene) return;
    const draw = (now: number) => {
      const elapsed = ((now - start) / 1000) % Math.max(2, activeScene.durationSec || 5);
      renderStoryMotionFrame(ctx, canvas.width, canvas.height, {
        project,
        scene: activeScene,
        sceneTimeSec: elapsed,
        totalProjectTimeSec: elapsed,
        isSpeaking: false,
        showSubtitles,
        imageCache,
      });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [project, showSubtitles, imageCache]);

  return (
    <canvas
      ref={ref}
      width={480}
      height={270}
      className="w-full aspect-video rounded-lg border border-cyan-400/30 bg-[#050911] block shadow-lg"
    />
  );
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = typeof reader.result === "string" ? reader.result : "";
      const comma = res.indexOf(",");
      resolve(comma >= 0 ? res.slice(comma + 1) : res);
    };
    reader.onerror = () => reject(new Error("File read failed"));
    reader.readAsDataURL(file);
  });
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => reject(new Error("Image read failed"));
    reader.readAsDataURL(file);
  });
}

function triggerDownloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export const StoryMotionPlatformModal: React.FC<StoryMotionPlatformModalProps> = ({
  lang,
  onClose,
  onSaveFrameToCanvas,
}) => {
  const [isDark, setIsDark] = useState(true);
  const [uiLang, setUiLang] = useState<UiLang>(() => (lang === "ar" ? "ar" : "en"));
  useEffect(() => {
    if (lang === "ar" || lang === "en") setUiLang(lang);
  }, [lang]);
  const [activeTab, setActiveTab] = useState<StoryMotionNavTab>("dashboard");
  const [project, setProject] = useState<StoryMotionProject>(() => {
    try {
      const auto = localStorage.getItem(AUTOSAVE_KEY);
      if (auto) {
        const parsed = JSON.parse(auto) as StoryMotionProject;
        if (parsed?.id && Array.isArray(parsed?.scenes) && parsed.scenes.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore invalid autosave
    }
    return createStarterStoryMotionProject(lang === "ar" ? "ar_msa" : "en");
  });

  const [undoStack, setUndoStack] = useState<StoryMotionScene[][]>([]);
  const [redoStack, setRedoStack] = useState<StoryMotionScene[][]>([]);
  const [savedProjects, setSavedProjects] = useState<StoryMotionProject[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_PROJECTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  // 10-Agent AI Production Pipeline Tracker
  const [agentStages, setAgentStages] = useState<PipelineAgentStage[]>(() =>
    AI_PRODUCTION_AGENTS.map((a) => ({ ...a, status: "idle", outputNote: "Ready" }))
  );

  // Import inputs
  const [ytUrl, setYtUrl] = useState("");
  const [ytMode, setYtMode] = useState<"summary" | "complete">("complete");
  const [ytSectionNote, setYtSectionNote] = useState("");
  const [webUrl, setWebUrl] = useState("");
  const [webSubpages, setWebSubpages] = useState(false);
  const [directTitle, setDirectTitle] = useState("");
  const [directText, setDirectText] = useState("");
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [sourceLoading, setSourceLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiNotice, setAiNotice] = useState("");
  const [statusBanner, setStatusBanner] = useState<{ kind: "info" | "error" | "ok"; text: string } | null>(null);

  // Playback, Timeline Drag, Audio & Exports
  const [selectedSceneIdx, setSelectedSceneIdx] = useState(0);
  const [dragSceneIdx, setDragSceneIdx] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playheadSec, setPlayheadSec] = useState(0);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [ttsBuffers, setTtsBuffers] = useState<Record<string, AudioBuffer>>({});
  const [ttsProgress, setTtsProgress] = useState("");
  const [externalAudioName, setExternalAudioName] = useState("");
  const [exportProgress, setExportProgress] = useState("");
  const [showPrintableBoard, setShowPrintableBoard] = useState(false);
  const [lastExportUrl, setLastExportUrl] = useState<{ url: string; filename: string } | null>(null);
  const [usageStats, setUsageStats] = useState<{
    extractions?: number;
    aiGenerations?: number;
    exports?: number;
    lastProvider?: string;
    adapters?: Record<string, boolean>;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mixerRef = useRef<StoryMotionAudioMixer | null>(null);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const lastSpokenSceneIdRef = useRef<string | null>(null);
  const ttsSignatureMapRef = useRef<Record<string, string>>({});
  const lastAnalyzedSourceKeyRef = useRef<string>("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const refImgInputRef = useRef<HTMLInputElement | null>(null);
  const extAudioInputRef = useRef<HTMLInputElement | null>(null);

  const getMixer = useCallback(() => {
    if (!mixerRef.current) mixerRef.current = new StoryMotionAudioMixer();
    return mixerRef.current;
  }, []);

  const isRtlUi = uiLang === "ar";
  const tr = useCallback(
    (en: string, ar: string, fr?: string) => (uiLang === "ar" ? ar : uiLang === "fr" && fr ? fr : en),
    [uiLang]
  );

  // Auto-save project cleanly every edit
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(project));
      } catch {
        // ignore quota errors
      }
    }, 600);
    return () => window.clearTimeout(timer);
  }, [project]);

  const totalDurationSec = useMemo(
    () => Math.max(1, project.scenes.reduce((acc, sc) => acc + Math.max(1, sc.durationSec), 0)),
    [project.scenes]
  );

  const storyLangMeta = useMemo(
    () => STORYMOTION_LANGUAGES.find((l) => l.code === project.storyLang) ?? STORYMOTION_LANGUAGES[2],
    [project.storyLang]
  );
  const narrationLangMeta = useMemo(
    () => STORYMOTION_LANGUAGES.find((l) => l.code === project.narrationLang) ?? storyLangMeta,
    [project.narrationLang, storyLangMeta]
  );
  const dialogueLangMeta = useMemo(
    () => STORYMOTION_LANGUAGES.find((l) => l.code === project.dialogueLang) ?? storyLangMeta,
    [project.dialogueLang, storyLangMeta]
  );

  // Scene mutation with Undo/Redo
  const updateScenesWithHistory = useCallback(
    (updater: (prev: StoryMotionScene[]) => StoryMotionScene[]) => {
      setProject((prev) => {
        const nextScenes = updater(prev.scenes).map((s, idx) => ({ ...s, sceneNumber: idx + 1 }));
        setUndoStack((u) => [...u.slice(-19), prev.scenes]);
        setRedoStack([]);
        return { ...prev, updatedAt: new Date().toISOString(), scenes: nextScenes };
      });
    },
    []
  );

  const handleUndo = useCallback(() => {
    setUndoStack((u) => {
      if (u.length === 0) return u;
      const last = u[u.length - 1];
      setProject((prev) => {
        setRedoStack((r) => [...r, prev.scenes]);
        return { ...prev, scenes: last };
      });
      return u.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setRedoStack((r) => {
      if (r.length === 0) return r;
      const next = r[r.length - 1];
      setProject((prev) => {
        setUndoStack((u) => [...u, prev.scenes]);
        return { ...prev, scenes: next };
      });
      return r.slice(0, -1);
    });
  }, []);

  const refreshProjectsAndUsage = useCallback(async () => {
    try {
      const [projRes, usageRes] = await Promise.all([
        fetch("/api/storymotion/projects"),
        fetch("/api/storymotion/usage"),
      ]);
      if (projRes.ok) {
        const d = await projRes.json();
        if (Array.isArray(d.projects) && d.projects.length > 0) {
          setSavedProjects((prev) => {
            const byId = new Map<string, StoryMotionProject>();
            [...prev, ...d.projects].forEach((p: StoryMotionProject) => byId.set(p.id, p));
            return Array.from(byId.values()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
          });
        }
      }
      if (usageRes.ok) {
        setUsageStats(await usageRes.json());
      }
    } catch {
      // ignore offline usage probe
    }
  }, []);

  useEffect(() => {
    void refreshProjectsAndUsage();
    return () => {
      mixerRef.current?.stopAll();
    };
  }, [refreshProjectsAndUsage]);

  const handleSaveProject = useCallback(async () => {
    const stamped = { ...project, updatedAt: new Date().toISOString() };
    setProject(stamped);
    setSavedProjects((prev) => {
      const next = [stamped, ...prev.filter((p) => p.id !== stamped.id)];
      try {
        localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(next.slice(0, 30)));
      } catch {
        // ignore quota
      }
      return next;
    });
    try {
      await fetch("/api/storymotion/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(stamped),
      });
    } catch {
      // saved locally
    }
    setStatusBanner({ kind: "ok", text: tr("Project saved & synced.", "تم حفظ المشروع بنجاح.", "Projet enregistré.") });
  }, [project, tr]);

  const activePlaybackSlice = useMemo(() => {
    let cursor = 0;
    for (let i = 0; i < project.scenes.length; i++) {
      const sc = project.scenes[i];
      const end = cursor + Math.max(1, sc.durationSec);
      if (playheadSec < end || i === project.scenes.length - 1) {
        return { index: i, scene: sc, sceneTimeSec: Math.max(0, playheadSec - cursor) };
      }
      cursor = end;
    }
    return { index: 0, scene: project.scenes[0], sceneTimeSec: 0 };
  }, [playheadSec, project.scenes]);

  // Render preview frame cleanly
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !activePlaybackSlice.scene) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    renderStoryMotionFrame(ctx, canvas.width, canvas.height, {
      project,
      scene: activePlaybackSlice.scene,
      sceneTimeSec: activePlaybackSlice.sceneTimeSec,
      totalProjectTimeSec: playheadSec,
      isSpeaking: isPlaying && Boolean(ttsBuffers[activePlaybackSlice.scene.id]),
      showSubtitles,
      imageCache: imageCacheRef.current,
    });
  }, [activePlaybackSlice, isPlaying, playheadSec, project, showSubtitles, ttsBuffers]);

  // 60 FPS Preview Loop
  useEffect(() => {
    if (!isPlaying) {
      mixerRef.current?.stopAll();
      lastSpokenSceneIdRef.current = null;
      return;
    }
    const mixer = getMixer();
    mixer.startBackgroundTrack(
      project.bgmSettings.mood,
      project.bgmSettings.volume,
      project.bgmSettings.enabled,
      playheadSec
    );

    let rafId = 0;
    let lastTs = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      setPlayheadSec((prev) => {
        const next = prev + dt;
        if (next >= totalDurationSec) {
          setIsPlaying(false);
          return 0;
        }
        return next;
      });
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      mixer.stopBackgroundTrack();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, totalDurationSec, project.bgmSettings.enabled, project.bgmSettings.mood, project.bgmSettings.volume]);

  // Sync voiceover + SFX cleanly on scene transitions
  useEffect(() => {
    if (!isPlaying || !activePlaybackSlice.scene) return;
    const sc = activePlaybackSlice.scene;
    setSelectedSceneIdx(activePlaybackSlice.index);
    if (lastSpokenSceneIdRef.current !== sc.id) {
      lastSpokenSceneIdRef.current = sc.id;
      const mixer = getMixer();
      if (sc.sfx) mixer.playSfx(sc.sfx);
      const buf = ttsBuffers[sc.id];
      if (buf && !project.voiceSettings.muted) {
        void mixer.playDecodedBuffer(buf, project.voiceSettings.volume);
      }
    }
  }, [activePlaybackSlice, getMixer, isPlaying, project.voiceSettings.muted, project.voiceSettings.volume, ttsBuffers]);

  const jumpToScene = useCallback(
    (idx: number) => {
      let offset = 0;
      for (let i = 0; i < Math.min(idx, project.scenes.length); i++) {
        offset += Math.max(1, project.scenes[i].durationSec);
      }
      setSelectedSceneIdx(idx);
      setPlayheadSec(offset + 0.05);
      lastSpokenSceneIdRef.current = null;
    },
    [project.scenes]
  );

  // Helper: compute stable fingerprint for current user sources
  const getSourcesFingerprint = useCallback((sources: ImportedSourceItem[]) => {
    return sources
      .filter((s) => s.id !== "src_starter_1")
      .map((s) => `${s.id}:${s.title}:${s.rawText.length}`)
      .join("|");
  }, []);

  // Helper: detect if text is predominantly Arabic script
  const isPredominantlyArabic = useCallback((text: string) => {
    const ar = (text.match(/[\u0600-\u06FF]/g) || []).length;
    const lat = (text.match(/[A-Za-z]/g) || []).length;
    return ar >= 4 && ar >= lat * 0.4;
  }, []);

  // ── Multi-Source Import Actions (aligned to server.ts) ────────────────────
  const appendExtractedItems = useCallback((items: ImportedSourceItem[]) => {
    if (items.length === 0) return;
    const firstImage = items.find((x) => x.thumbnailDataUrl)?.thumbnailDataUrl;
    const combinedNewText = items.map((x) => `${x.title} ${x.rawText}`).join(" ");
    const detectedAr = isPredominantlyArabic(combinedNewText);
    const arMeta = STORYMOTION_LANGUAGES.find((l) => l.code === "ar_msa") ?? STORYMOTION_LANGUAGES[0];

    // Drop stale TTS buffers immediately when user adds new source material
    setTtsBuffers({});
    ttsSignatureMapRef.current = {};
    lastSpokenSceneIdRef.current = null;
    mixerRef.current?.stopVoice();

    setProject((prev) => {
      // Remove the hardcoded starter demo source ("src_starter_1") once the user imports real material
      const prevRealSources = prev.sources.filter((s) => s.id !== "src_starter_1");
      const switchToAr = detectedAr && (prev.storyLang === "en" || prev.narrationLang === "en" || prev.dialogueLang === "en");
      return {
        ...prev,
        updatedAt: new Date().toISOString(),
        detectedSourceLang: detectedAr ? "Arabic" : items[0].detectedLang || prev.detectedSourceLang,
        ...(switchToAr
          ? {
              storyLang: "ar_msa" as StoryMotionLangCode,
              narrationLang: "ar_msa" as StoryMotionLangCode,
              dialogueLang: "ar_msa" as StoryMotionLangCode,
              subtitleLang: "ar_msa" as StoryMotionLangCode,
              voiceSettings: {
                ...prev.voiceSettings,
                voiceId: arMeta.voices[prev.voiceSettings.role]?.voiceId || arMeta.voices.pro_narrator.voiceId,
              },
            }
          : {}),
        referenceStyleImageDataUrl: prev.referenceStyleImageDataUrl || firstImage,
        sources: [...items, ...prevRealSources],
      };
    });
  }, [isPredominantlyArabic]);

  const handleImportYouTube = async () => {
    if (!ytUrl.trim()) return;
    setSourceLoading(true);
    setStatusBanner(null);
    try {
      const res = await fetch("/api/storymotion/extract-source", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "youtube",
          youtubeUrl: ytUrl.trim(),
          youtubeMode: ytMode,
          preferredLang: storyLangMeta.ttsLangCode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "YouTube extraction failed");
      const items: ImportedSourceItem[] = (data.items || []).map((it: ImportedSourceItem) =>
        ytSectionNote.trim()
          ? {
              ...it,
              metaLabel: `${it.metaLabel} · Focus: ${ytSectionNote.trim()}`,
              rawText: `Section Focus (${ytSectionNote.trim()}):\n${it.rawText}`,
            }
          : it
      );
      appendExtractedItems(items);
      setYtUrl("");
      setYtSectionNote("");
      const first = items[0];
      const msg =
        first?.extractionMethod === "youtube_title_only"
          ? tr(
              `Imported video metadata: "${first.title}" (no captions available — add extra notes below if desired).`,
              `تم استيراد عنوان الفيديو: "${first.title}" (لا توجد ترجمة متاحة — يمكنك إضافة ملاحظاتك يدوياً).`
            )
          : tr(`Imported YouTube: ${first?.title || "Video"}`, `تم استيراد يوتيوب: ${first?.title}`);
      setStatusBanner({ kind: "ok", text: msg });
    } catch (e) {
      setStatusBanner({ kind: "error", text: e instanceof Error ? e.message : "YouTube import error" });
    } finally {
      setSourceLoading(false);
    }
  };

  const handleImportWebsite = async () => {
    if (!webUrl.trim()) return;
    setSourceLoading(true);
    setStatusBanner(null);
    try {
      const res = await fetch("/api/storymotion/extract-source", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "website", websiteUrl: webUrl.trim(), includeSubpages: webSubpages }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Website extraction failed");
      appendExtractedItems(data.items || []);
      setWebUrl("");
      setStatusBanner({ kind: "ok", text: tr(`Extracted website content.`, `تم استخراج محتوى الموقع بنجاح.`) });
    } catch (e) {
      setStatusBanner({ kind: "error", text: e instanceof Error ? e.message : "Website import error" });
    } finally {
      setSourceLoading(false);
    }
  };

  const handleImportFiles = async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (list.length === 0) return;
    setSourceLoading(true);
    setStatusBanner(null);
    try {
      const encoded = await Promise.all(
        list.slice(0, 10).map(async (file) => ({
          name: file.name,
          mimeType: file.type || "application/octet-stream",
          base64: await fileToBase64(file),
        }))
      );
      const res = await fetch("/api/storymotion/extract-source", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "file", files: encoded }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "File upload failed");
      const items = (data.items || []) as ImportedSourceItem[];
      appendExtractedItems(items);
      setStatusBanner({
        kind: "ok",
        text: tr(`Extracted ${items.length} file(s) cleanly into Unified Sources.`, `تم استخراج ${items.length} ملف إلى حزمة المصادر.`),
      });
    } catch (e) {
      setStatusBanner({ kind: "error", text: e instanceof Error ? e.message : "File import failed" });
    } finally {
      setSourceLoading(false);
    }
  };

  const handleAddDirectText = async () => {
    if (!directText.trim()) return;
    setSourceLoading(true);
    try {
      const res = await fetch("/api/storymotion/extract-source", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "text",
          title: directTitle.trim() || "Direct Story Material",
          rawText: directText.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Text import failed");
      appendExtractedItems(data.items || []);
      setDirectTitle("");
      setDirectText("");
      setStatusBanner({ kind: "ok", text: tr("Added written material to sources.", "تمت إضافة النص إلى المصادر.") });
    } catch (e) {
      setStatusBanner({ kind: "error", text: e instanceof Error ? e.message : "Error adding text" });
    } finally {
      setSourceLoading(false);
    }
  };

  // ── 10-Agent AI Story & Production Synthesis ──────────────────────────────
  const updateAgentRange = (uptoId: number, status: PipelineAgentStage["status"], note: string) => {
    setAgentStages((prev) =>
      prev.map((st) => (st.id <= uptoId ? { ...st, status, outputNote: st.id === uptoId ? note : st.outputNote } : st))
    );
  };

  const runUnifiedStoryAnalysis = async (): Promise<StoryMotionProject | null> => {
    if (project.sources.length === 0) {
      setStatusBanner({
        kind: "error",
        text: tr("Please import at least one source first (YouTube, File, Website, or Text).", "يرجى استيراد مصدر واحد على الأقل أولاً."),
      });
      setActiveTab("import_sources");
      return null;
    }

    setAiLoading(true);
    setAiNotice("");
    setStatusBanner(null);
    setAgentStages(AI_PRODUCTION_AGENTS.map((a) => ({ ...a, status: "running", outputNote: "Processing..." })));

    try {
      const plan = calculateScenePlanForDuration(project.targetDurationSec);
      const realSources = project.sources.filter((s) => s.id !== "src_starter_1");
      const sourcesForAnalysis = realSources.length > 0 ? realSources : project.sources;
      const combinedText = sourcesForAnalysis
        .map((s) => `${s.title ? `${s.title}.\n` : ""}${s.rawText}`)
        .join("\n\n");
      const activeStyle = CARTOON_ANIMATION_STYLES.find((s) => s.id === project.styleId);

      updateAgentRange(3, "running", "Synthesizing factual narrative...");
      const res = await fetch("/api/storymotion/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          combinedText,
          outputLangName: storyLangMeta.nameEn,
          storyLangName: storyLangMeta.nameEn,
          narrationLangName: narrationLangMeta.nameEn,
          dialogueLangName: dialogueLangMeta.nameEn,
          subtitleLangName: (STORYMOTION_LANGUAGES.find((l) => l.code === project.subtitleLang) ?? storyLangMeta).nameEn,
          storytellingMode: project.storytellingMode,
          storyGenre: project.storyGenre,
          styleName: activeStyle?.nameEn || "Motion Collage",
          sceneCount: plan.sceneCount,
          secPerScene: plan.secPerScene,
          preserveTechTerms: project.preserveTechTerms,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");

      const usedFallback = data._modelMeta?.usedModel === "factual-source-adapter";
      updateAgentRange(7, usedFallback ? "fallback" : "done", usedFallback ? "Source-grounded adapter" : "Completed by AI Director");

      const mappedChars: StoryMotionCharacter[] =
        Array.isArray(data.characters) && data.characters.length > 0
          ? data.characters.map((c: Partial<StoryMotionCharacter>, i: number) => ({
              id: c.id || `char_${i + 1}`,
              name: c.name || (i === 0 ? "Rami" : `Guide ${i + 1}`),
              role: c.role || "Story Host",
              personality: c.personality || "Clear & expressive",
              voiceRole: (c.voiceRole as VoiceProfileRole) || (i % 2 === 0 ? "male_narrator" : "female_narrator"),
              voiceId:
                dialogueLangMeta.voices[(c.voiceRole as VoiceProfileRole) || (i % 2 === 0 ? "male_narrator" : "female_narrator")]?.voiceId ??
                dialogueLangMeta.voices.pro_narrator.voiceId,
              skinTone: c.skinTone || "#F2C49B",
              hairColor: c.hairColor || "#1E293B",
              outfitColor: c.outfitColor || (i === 0 ? "#0EA5E9" : "#8B5CF6"),
              accentColor: c.accentColor || "#F59E0B",
              posX: 0.35 + (i % 2) * 0.3,
            }))
          : project.characters;

      const sourceThumbnails = project.sources.filter((s) => s.thumbnailDataUrl).map((s) => s.thumbnailDataUrl!);
      const mappedScenes: StoryMotionScene[] = (data.scenes || []).map((s: Partial<StoryMotionScene>, idx: number) => {
        const speakerMatch = mappedChars.find((c) => c.name === s.speakerName) ?? mappedChars[idx % mappedChars.length];
        return {
          id: s.id || `sm_sc_${Date.now()}_${idx}`,
          sceneNumber: idx + 1,
          title: s.title || `Scene ${idx + 1}`,
          durationSec: Math.max(3, Number(s.durationSec) || plan.secPerScene),
          visualDescription: s.visualDescription || s.dialogue || "",
          visualPrompt: s.visualPrompt || `${activeStyle?.nameEn || "Motion Collage"}, ${s.visualDescription || ""}`,
          backgroundDesc: s.backgroundDesc || "Layered collage backdrop",
          cameraAngle: (s.cameraAngle as StoryMotionScene["cameraAngle"]) || "wide",
          cameraMovement: (s.cameraMovement as StoryMotionScene["cameraMovement"]) || "zoom_in",
          animationInstructions: s.animationInstructions || "Parallax cutout layers + character gesture",
          speakerName: speakerMatch?.name || s.speakerName || "Narrator",
          speakerCharId: speakerMatch?.id || mappedChars[0]?.id || "char_hero",
          dialogue: s.dialogue || "",
          narration: s.narration || s.title || "",
          overlayText: s.overlayText || s.title || "",
          sfx: s.sfx || "warm_chime",
          musicMood: s.musicMood || project.bgmSettings.mood,
          transition: (s.transition as StoryMotionScene["transition"]) || activeStyle?.transitionDefault || "morph",
          charPosX: typeof s.charPosX === "number" ? s.charPosX : idx % 2 === 0 ? 0.38 : 0.62,
          charPosY: 0.78,
          charScale: 1.0,
          expression: (s.expression as StoryMotionScene["expression"]) || "happy",
          action: (s.action as StoryMotionScene["action"]) || "explain",
          customImageDataUrl: sourceThumbnails[idx % Math.max(1, sourceThumbnails.length)],
          sourceGrounded: s.sourceGrounded !== false,
        };
      });

      const updated: StoryMotionProject = {
        ...project,
        name: data.projectName || project.name,
        mainTopic: data.mainTopic || project.mainTopic,
        keyFacts: Array.isArray(data.keyFacts) ? data.keyFacts : project.keyFacts,
        creativeNotes: Array.isArray(data.creativeNotes) ? data.creativeNotes : project.creativeNotes,
        characters: mappedChars,
        scenes: mappedScenes.length > 0 ? mappedScenes : project.scenes,
        updatedAt: new Date().toISOString(),
      };
      setProject(updated);
      lastAnalyzedSourceKeyRef.current = getSourcesFingerprint(updated.sources);
      setPlayheadSec(0);
      setSelectedSceneIdx(0);
      setTtsBuffers({});
      ttsSignatureMapRef.current = {};
      lastSpokenSceneIdRef.current = null;
      mixerRef.current?.stopVoice();

      if (usedFallback) {
        setAiNotice(data._modelMeta.note || "Cloud AI quota unavailable; built strictly from verified source sentences.");
      } else if (data._modelMeta?.usedModel) {
        setAiNotice(`Active AI Engine: ${data._modelMeta.usedModel}`);
      }
      setStatusBanner({
        kind: "ok",
        text: tr(`Agents 1–7 generated ${mappedScenes.length} grounded scenes.`, `تم بناء ${mappedScenes.length} مشاهد مبنية على مصادرك.`),
      });
      void refreshProjectsAndUsage();
      return updated;
    } catch (e) {
      updateAgentRange(10, "idle", "Failed");
      setStatusBanner({ kind: "error", text: e instanceof Error ? e.message : "Story generation failed" });
      return null;
    } finally {
      setAiLoading(false);
    }
  };

  // ── Real Neural Voice Synthesis (Agents 8 & 9) ────────────────────────────
  const resolveVoiceForText = (
    text: string,
    preferredVoiceId: string,
    preferredLangCode: string
  ): { voiceId: string; langCode: string } => {
    const looksAr = isPredominantlyArabic(text);
    if (looksAr && preferredLangCode !== "ar") {
      const arMeta = STORYMOTION_LANGUAGES.find((l) => l.code === "ar_msa") ?? STORYMOTION_LANGUAGES[0];
      return {
        voiceId: arMeta.voices[project.voiceSettings.role]?.voiceId || "ar-SA-HamedNeural",
        langCode: "ar",
      };
    }
    if (!looksAr && preferredLangCode === "ar" && /[A-Za-z]{4,}/.test(text)) {
      const enMeta = STORYMOTION_LANGUAGES.find((l) => l.code === "en") ?? STORYMOTION_LANGUAGES[2];
      return {
        voiceId: enMeta.voices[project.voiceSettings.role]?.voiceId || "en-US-AndrewMultilingualNeural",
        langCode: "en",
      };
    }
    return { voiceId: preferredVoiceId, langCode: preferredLangCode };
  };

  const synthesizeVoiceClip = async (
    text: string,
    voiceId: string,
    langCode: string,
    speed = project.voiceSettings.speed,
    pitchHz = project.voiceSettings.pitchHz,
    emotion = project.voiceSettings.emotion
  ): Promise<AudioBuffer | null> => {
    const cleanText = text.trim();
    if (!cleanText) return null;
    const resolved = resolveVoiceForText(cleanText, voiceId, langCode);
    const res = await fetch("/api/stickman/tts-sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: cleanText,
        lang: resolved.langCode,
        voiceId: resolved.voiceId,
        rate: speed,
        pitchHz,
        emotion,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.audioBase64) return null;
    return getMixer().decodeBase64Audio(data.audioBase64);
  };

  const getSpokenLineForScene = (sc: StoryMotionScene): string => {
    const n = (sc.narration || "").trim();
    const d = (sc.dialogue || "").trim();
    if (n && d) return n.length >= d.length * 0.8 ? n : d;
    return (n || d || sc.title || "").trim();
  };

  const synthesizeAllSceneVoices = async (
    targetProj: StoryMotionProject = project,
    forceFresh = false
  ): Promise<Record<string, AudioBuffer>> => {
    const mixer = getMixer();
    mixer.ensureContext();
    mixer.stopVoice();
    setAgentStages((prev) =>
      prev.map((st) => (st.id >= 8 ? { ...st, status: "running", outputNote: "Synthesizing audio..." } : st))
    );
    const nextMap: Record<string, AudioBuffer> = {};
    const nextSigs: Record<string, string> = {};
    const targetNarMeta = STORYMOTION_LANGUAGES.find((l) => l.code === targetProj.narrationLang) ?? narrationLangMeta;
    let okCount = 0;

    for (let i = 0; i < targetProj.scenes.length; i++) {
      const sc = targetProj.scenes[i];
      setTtsProgress(`${i + 1} / ${targetProj.scenes.length}`);
      const char = targetProj.characters.find((c) => c.id === sc.speakerCharId);
      const rawVoiceId = targetProj.voiceSettings.voiceId || char?.voiceId || targetNarMeta.voices.pro_narrator.voiceId;
      const line = getSpokenLineForScene(sc);
      const resolved = resolveVoiceForText(line, rawVoiceId, targetNarMeta.ttsLangCode);
      const sig = `${sc.id}|${resolved.voiceId}|${resolved.langCode}|${targetProj.voiceSettings.speed}|${targetProj.voiceSettings.pitchHz}|${targetProj.voiceSettings.emotion}|${line}`;

      if (!forceFresh && ttsBuffers[sc.id] && ttsSignatureMapRef.current[sc.id] === sig) {
        nextMap[sc.id] = ttsBuffers[sc.id];
        nextSigs[sc.id] = sig;
        okCount++;
        continue;
      }

      const buf = await synthesizeVoiceClip(
        line,
        resolved.voiceId,
        resolved.langCode,
        targetProj.voiceSettings.speed,
        targetProj.voiceSettings.pitchHz,
        targetProj.voiceSettings.emotion
      );
      if (buf) {
        nextMap[sc.id] = buf;
        nextSigs[sc.id] = sig;
        okCount++;
      }
    }
    ttsSignatureMapRef.current = nextSigs;
    setTtsBuffers(nextMap);
    setTtsProgress("");
    lastSpokenSceneIdRef.current = null;
    setAgentStages((prev) =>
      prev.map((st) =>
        st.id >= 8
          ? { ...st, status: okCount > 0 ? "done" : "fallback", outputNote: `${okCount}/${targetProj.scenes.length} voice clips synced` }
          : st
      )
    );
    return nextMap;
  };

  const handleTestVoice = async () => {
    setTtsProgress("...");
    try {
      const sample = narrationLangMeta.rtl
        ? "مرحباً! هذه معاينة حقيقية للتعليق الصوتي في استوديو موشن كولاج."
        : "Hello! This is a real neural voice preview from AI Motion Collage Studio.";
      const buf = await synthesizeVoiceClip(sample, project.voiceSettings.voiceId, narrationLangMeta.ttsLangCode);
      if (buf) {
        await getMixer().playDecodedBuffer(buf, project.voiceSettings.volume);
      } else {
        setStatusBanner({ kind: "error", text: "TTS provider returned no audio." });
      }
    } finally {
      setTtsProgress("");
    }
  };

  // ── Full Production Orchestrator (Agents 1 -> 10) ─────────────────────────
  const handleGenerateCartoonVideo = async () => {
    let activeProj = project;
    const hasRealUserSources = project.sources.some((s) => s.id !== "src_starter_1");
    const currentSourceKey = getSourcesFingerprint(project.sources);
    const isStillStarterStory =
      project.name.includes("Solar Smart Cities") ||
      project.name.includes("مدن الطاقة النظيفة") ||
      project.mainTopic.includes("Solar Smart Grids");
    const needsFreshAnalysis =
      hasRealUserSources &&
      (activeTab === "import_sources" ||
        lastAnalyzedSourceKeyRef.current !== currentSourceKey ||
        isStillStarterStory);

    if (needsFreshAnalysis) {
      const built = await runUnifiedStoryAnalysis();
      if (built) activeProj = built;
    }
    await synthesizeAllSceneVoices(activeProj, needsFreshAnalysis);
    setActiveTab("video_editor");
    setPlayheadSec(0);
    setSelectedSceneIdx(0);
    lastSpokenSceneIdRef.current = null;
    setIsPlaying(true);
    setStatusBanner({
      kind: "ok",
      text: tr("Motion collage story & voice tracks synced to your topic — playing preview.", "تم مزامنة القصة والصوت مع موضوعك بدقة — العرض قيد التشغيل."),
    });
  };

  const applyTargetDuration = (sec: number) => {
    const plan = calculateScenePlanForDuration(sec);
    setProject((prev) => {
      const current = prev.scenes;
      const nextScenes: StoryMotionScene[] = [];
      for (let i = 0; i < plan.sceneCount; i++) {
        const template = current[i % current.length];
        nextScenes.push({
          ...template,
          id: i < current.length ? template.id : `sm_sc_${Date.now()}_${i}`,
          sceneNumber: i + 1,
          durationSec: plan.secPerScene,
        });
      }
      return { ...prev, targetDurationSec: sec, scenes: nextScenes, updatedAt: new Date().toISOString() };
    });
  };

  // ── Real Video Rendering & Export Pipeline (/api/storymotion/export-transcode) ─
  const handleExport = async (format: ExportFileFormat) => {
    const safeSlug = project.name.toLowerCase().replace(/[^a-z0-9]+/gi, "_").slice(0, 32) || "motion_collage";
    setExportProgress(tr(`Exporting ${format.toUpperCase()}...`, `جاري تصدير ${format.toUpperCase()}...`));

    try {
      if (format === "srt") {
        triggerDownloadBlob(new Blob([generateSrtSubtitles(project.scenes)], { type: "text/plain;charset=utf-8" }), `${safeSlug}.srt`);
        return;
      }
      if (format === "vtt") {
        triggerDownloadBlob(new Blob([generateVttSubtitles(project.scenes)], { type: "text/vtt;charset=utf-8" }), `${safeSlug}.vtt`);
        return;
      }
      if (format === "project_json") {
        triggerDownloadBlob(new Blob([JSON.stringify(project, null, 2)], { type: "application/json" }), `${safeSlug}_project.json`);
        return;
      }
      if (format === "storyboard_pdf") {
        setShowPrintableBoard(true);
        return;
      }
      if (format === "scene_pngs") {
        const zip = new JSZip();
        const res = getResolutionForProject(project.aspectRatio, project.quality, project.customWidth, project.customHeight);
        const off = document.createElement("canvas");
        off.width = res.w;
        off.height = res.h;
        const ctx = off.getContext("2d")!;
        for (let i = 0; i < project.scenes.length; i++) {
          setExportProgress(`PNG ${i + 1}/${project.scenes.length}`);
          renderStoryMotionFrame(ctx, off.width, off.height, {
            project,
            scene: project.scenes[i],
            sceneTimeSec: project.scenes[i].durationSec * 0.5,
            totalProjectTimeSec: i * 5 + 2.5,
            showSubtitles,
            imageCache: imageCacheRef.current,
          });
          const dataUrl = off.toDataURL("image/png");
          zip.file(`scene_${String(i + 1).padStart(2, "0")}.png`, dataUrl.split(",")[1], { base64: true });
        }
        const blob = await zip.generateAsync({ type: "blob" });
        triggerDownloadBlob(blob, `${safeSlug}_scenes.zip`);
        return;
      }

      // Video / Audio Rendering Pass: mp4 | webm | gif | mp3
      setIsPlaying(false);
      // Ensure voiceover clips match the current scenes & topic before recording!
      let activeProj = project;
      const hasRealUserSources = project.sources.some((s) => s.id !== "src_starter_1");
      const currentSourceKey = getSourcesFingerprint(project.sources);
      if (hasRealUserSources && lastAnalyzedSourceKeyRef.current !== currentSourceKey) {
        const built = await runUnifiedStoryAnalysis();
        if (built) activeProj = built;
      }
      const syncedBuffers =
        format !== "gif" && !activeProj.voiceSettings.muted
          ? await synthesizeAllSceneVoices(activeProj, false)
          : ttsBuffers;

      const mixer = getMixer();
      const res = getResolutionForProject(activeProj.aspectRatio, activeProj.quality, activeProj.customWidth, activeProj.customHeight);
      const recCanvas = document.createElement("canvas");
      const scaleDown = Math.min(1, 1920 / Math.max(res.w, res.h));
      recCanvas.width = Math.round((res.w * scaleDown) / 2) * 2;
      recCanvas.height = Math.round((res.h * scaleDown) / 2) * 2;
      const recCtx = recCanvas.getContext("2d")!;

      const canvasStream = recCanvas.captureStream(30);
      const audioStream = mixer.getStream();
      const combined = new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...(audioStream ? audioStream.getAudioTracks() : []),
      ]);

      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
        ? "video/webm;codecs=vp9,opus"
        : "video/webm";
      const recorder = new MediaRecorder(combined, { mimeType, videoBitsPerSecond: 4_500_000 });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      const recDone = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: "video/webm" }));
      });

      recorder.start(200);
      mixer.startBackgroundTrack(activeProj.bgmSettings.mood, activeProj.bgmSettings.volume, activeProj.bgmSettings.enabled, 0);

      let globalT = 0;
      for (let idx = 0; idx < activeProj.scenes.length; idx++) {
        const sc = activeProj.scenes[idx];
        const dur = Math.max(1.5, sc.durationSec);
        mixer.stopVoice();
        if (sc.sfx) mixer.playSfx(sc.sfx);
        const buf = syncedBuffers[sc.id];
        if (buf && !activeProj.voiceSettings.muted) void mixer.playDecodedBuffer(buf, activeProj.voiceSettings.volume);

        const fps = 30;
        const frames = Math.round(dur * fps);
        for (let f = 0; f < frames; f++) {
          const st = f / fps;
          setExportProgress(`${format.toUpperCase()} · ${idx + 1}/${activeProj.scenes.length}`);
          renderStoryMotionFrame(recCtx, recCanvas.width, recCanvas.height, {
            project: activeProj,
            scene: sc,
            sceneTimeSec: st,
            totalProjectTimeSec: globalT + st,
            isSpeaking: Boolean(buf) && !activeProj.voiceSettings.muted,
            showSubtitles,
            imageCache: imageCacheRef.current,
          });
          await new Promise((r) => setTimeout(r, 1000 / fps));
        }
        globalT += dur;
      }

      mixer.stopAll();
      recorder.stop();
      const webmBlob = await recDone;

      if (format === "webm") {
        const url = URL.createObjectURL(webmBlob);
        setLastExportUrl({ url, filename: `${safeSlug}.webm` });
        triggerDownloadBlob(webmBlob, `${safeSlug}.webm`);
      } else {
        setExportProgress(tr(`Transcoding ${format.toUpperCase()} via FFmpeg...`, `التحويل عبر FFmpeg إلى ${format.toUpperCase()}...`));
        const transRes = await fetch(
          `/api/storymotion/export-transcode?format=${encodeURIComponent(format)}&filename=${encodeURIComponent(safeSlug)}`,
          {
            method: "POST",
            headers: { "Content-Type": "video/webm" },
            body: webmBlob,
          }
        );
        if (!transRes.ok) {
          const errJson = await transRes.json().catch(() => ({}));
          throw new Error(errJson.error || "FFmpeg transcode failed on server.");
        }
        const outBlob = await transRes.blob();
        const url = URL.createObjectURL(outBlob);
        setLastExportUrl({ url, filename: `${safeSlug}.${format}` });
        triggerDownloadBlob(outBlob, `${safeSlug}.${format}`);
      }
      setStatusBanner({ kind: "ok", text: tr(`Rendered and downloaded ${safeSlug}.${format}`, `تم تصدير وتحميل ${safeSlug}.${format}`) });
      void refreshProjectsAndUsage();
    } catch (e) {
      setStatusBanner({ kind: "error", text: e instanceof Error ? e.message : "Export failed" });
    } finally {
      setExportProgress("");
    }
  };

  const targetRes = useMemo(
    () => getResolutionForProject(project.aspectRatio, project.quality, project.customWidth, project.customHeight),
    [project.aspectRatio, project.quality, project.customWidth, project.customHeight]
  );

  const activeEditorScene = project.scenes[selectedSceneIdx] ?? project.scenes[0];

  return (
    <div className={`${isDark ? "dark" : ""} fixed inset-0 z-50 flex flex-col`}>
      <div
        dir={isRtlUi ? "rtl" : "ltr"}
        className="flex flex-col h-full w-full bg-slate-50 text-slate-900 dark:bg-[#070B14] dark:text-slate-100 overflow-hidden"
      >
        {/* ── STUDIO HEADER ──────────────────────────────────────────────── */}
        <header className="h-14 shrink-0 px-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 via-sky-500 to-cyan-400 flex items-center justify-center text-white shrink-0">
              <Clapperboard className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold tracking-tight whitespace-nowrap text-sm">AI MOTION COLLAGE</span>
                <span className="text-slate-400 hidden lg:inline" aria-hidden="true">·</span>
                <span className="text-slate-500 dark:text-slate-400 hidden lg:inline whitespace-nowrap tabular-nums">
                  {project.scenes.length} {tr("scenes", "مشاهد")} · {totalDurationSec}s · {storyLangMeta.nativeName}
                </span>
              </div>
              <input
                type="text"
                value={project.name}
                onChange={(e) => setProject((p) => ({ ...p, name: e.target.value }))}
                className="text-xs bg-transparent border-b border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-cyan-500 focus:outline-none truncate max-w-[260px] text-slate-600 dark:text-slate-300"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleGenerateCartoonVideo()}
              disabled={aiLoading || Boolean(ttsProgress)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 hover:brightness-110 text-white text-xs font-bold shadow-sm whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              {aiLoading || ttsProgress ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
              <span>
                {ttsProgress
                  ? `${tr("Voices", "الصوت")} ${ttsProgress}`
                  : tr("Generate Cartoon Video", "أنشئ فيديو الكرتون", "Générer la vidéo")}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleExport("mp4")}
              disabled={Boolean(exportProgress) || aiLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              {exportProgress ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              <span className="hidden md:inline">
                {exportProgress ? exportProgress : tr("Export MP4", "تصدير MP4", "Exporter MP4")}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleSaveProject()}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium whitespace-nowrap shrink-0"
            >
              <Save className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{tr("Save", "حفظ", "Sauver")}</span>
            </button>

            <div className="flex items-center rounded-md border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0">
              {(["en", "ar", "fr"] as UiLang[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setUiLang(l)}
                  className={`px-2 py-1 text-[11px] font-semibold uppercase whitespace-nowrap ${
                    uiLang === l
                      ? "bg-cyan-600 text-white"
                      : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              title="Toggle Theme"
              className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-500 shrink-0"
              title="Close Studio"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {statusBanner && (
          <div
            className={`px-4 py-1.5 text-xs font-medium flex items-center justify-between border-b ${
              statusBanner.kind === "error"
                ? "bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-900"
                : "bg-cyan-50 text-cyan-900 border-cyan-200 dark:bg-cyan-950/50 dark:text-cyan-200 dark:border-cyan-900"
            }`}
          >
            <span>{statusBanner.text}</span>
            <button type="button" onClick={() => setStatusBanner(null)} className="opacity-70 hover:opacity-100">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* ── WORKSPACE BODY ─────────────────────────────────────────────── */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <aside className="w-52 shrink-0 border-e border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120]/90 p-2.5 flex flex-col gap-1 overflow-y-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors text-start whitespace-nowrap ${
                    active
                      ? "bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-sm"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.labels[uiLang]}</span>
                </button>
              );
            })}
          </aside>

          <main className="flex-1 min-w-0 overflow-y-auto p-5">
            {/* 1. DASHBOARD */}
            {activeTab === "dashboard" && (
              <div className="max-w-6xl mx-auto space-y-6">
                <div className="rounded-xl p-5 bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#083344] text-white border border-cyan-500/30 grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-5 items-center">
                  <div className="space-y-3">
                    <h1 className="text-xl font-bold tracking-tight">
                      {tr("AI Motion Collage – Smart Cartoon Story Studio", "استوديو AI Motion Collage لصناعة قصص الكرتون")}
                    </h1>
                    <p className="text-xs text-cyan-100/90 max-w-2xl leading-relaxed">
                      {tr(
                        "Transform YouTube videos, articles, documents, or raw text into animated motion collage stories with 16 visual styles, neural voiceover, synchronized subtitles, and real FFmpeg MP4 export.",
                        "حوّل فيديوهات يوتيوب والمقالات والمستندات أو النصوص إلى قصص موشن كولاج متحركة عبر 16 أسلوباً بصرياً وتعليق صوتي عصبي وترجمة متزامنة وتصدير MP4 حقيقي."
                      )}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setActiveTab("import_sources")}
                        className="px-3.5 py-2 rounded-lg bg-white text-slate-900 text-xs font-bold hover:bg-cyan-50 whitespace-nowrap"
                      >
                        {tr("Import Sources", "استيراد المصادر")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab("video_editor")}
                        className="px-3.5 py-2 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-white text-xs font-semibold hover:bg-cyan-500/30 whitespace-nowrap"
                      >
                        {tr("Open Motion Editor", "فتح محرر الحركة")}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleGenerateCartoonVideo()}
                        disabled={aiLoading || Boolean(ttsProgress)}
                        className="px-3.5 py-2 rounded-lg bg-emerald-500/25 border border-emerald-400/50 text-emerald-100 text-xs font-semibold hover:bg-emerald-500/35 whitespace-nowrap disabled:opacity-60"
                      >
                        {tr("Quick Demo & Voice", "تشغيل عرض وصوت")}
                      </button>
                    </div>
                  </div>
                  <div className="w-full max-w-[440px] justify-self-end">
                    <DashboardPreviewCanvas
                      project={project}
                      showSubtitles={showSubtitles}
                      imageCache={imageCacheRef.current}
                    />
                  </div>
                </div>

                {/* Clean Summary Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="p-4 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800">
                    <div className="text-xs text-slate-500 dark:text-slate-400">{tr("Sources Combined", "المصادر المدمجة")}</div>
                    <div className="text-2xl font-bold mt-1 tabular-nums">{project.sources.length}</div>
                  </div>
                  <div className="p-4 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800">
                    <div className="text-xs text-slate-500 dark:text-slate-400">{tr("Scenes & Duration", "المشاهد والمدة")}</div>
                    <div className="text-2xl font-bold mt-1 tabular-nums">
                      {project.scenes.length} · {totalDurationSec}s
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800">
                    <div className="text-xs text-slate-500 dark:text-slate-400">{tr("Active Visual Style", "الأسلوب البصري")}</div>
                    <div className="text-sm font-bold mt-2 truncate">
                      {CARTOON_ANIMATION_STYLES.find((s) => s.id === project.styleId)?.nameEn}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800">
                    <div className="text-xs text-slate-500 dark:text-slate-400">{tr("Voice + Subtitles", "الصوت + الترجمة")}</div>
                    <div className="text-sm font-bold mt-2 truncate">
                      {narrationLangMeta.nameEn} → {(STORYMOTION_LANGUAGES.find((l) => l.code === project.subtitleLang) ?? storyLangMeta).nameEn}
                    </div>
                  </div>
                </div>

                {/* Source Truth vs Creative Elements + Server Connection Status */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 space-y-2.5">
                    <h2 className="text-sm font-bold">{tr("Factual Extraction & Creative Framing", "الحقائق المستخلصة والعناصر الإبداعية")}</h2>
                    <div className="text-xs font-semibold text-cyan-600 dark:text-cyan-400">{project.mainTopic}</div>
                    <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                      {project.keyFacts.map((f, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    {project.creativeNotes?.length > 0 && (
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
                        {tr("Creative direction:", "التوجيه الإبداعي:")} {project.creativeNotes[0]}
                      </div>
                    )}
                  </div>

                  {/* Backend Provider Connection Status (zero client secrets) */}
                  <div className="p-4 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-bold">{tr("Server Provider Connections", "حالة مزودي الخدمة في الخادم")}</h2>
                      <button type="button" onClick={() => void refreshProjectsAndUsage()} className="text-cyan-500 hover:underline">
                        {tr("Refresh", "تحديث")}
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {tr(
                        "API keys remain securely on the Node.js server environment. If a cloud LLM key is unavailable or over quota, the source-grounded engine stays active.",
                        "تُحفظ المفاتيح بأمان في الخادم فقط، مع توفير محرك تحليل مصدر بديل عند تعذر الاتصال السحابي."
                      )}
                    </p>
                    <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                      <div>Gemini AI: <strong>{usageStats?.adapters?.geminiConfigured ? "Configured" : "Server Fallback Ready"}</strong></div>
                      <div>Neural TTS (Edge): <strong>{usageStats?.adapters?.edgeTtsActive ? "Connected" : "Checking"}</strong></div>
                      <div>FFmpeg Renderer: <strong>{usageStats?.adapters?.ffmpegActive ? "Connected" : "Checking"}</strong></div>
                      <div>Last Provider: <strong>{usageStats?.lastProvider || "Ready"}</strong></div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. IMPORT SOURCES */}
            {activeTab === "import_sources" && (
              <div className="max-w-6xl mx-auto space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">{tr("Multi-Source Content Import", "استيراد المحتوى متعدد المصادر")}</h2>
                    <p className="text-xs text-slate-500">
                      {tr("Combine YouTube + PDF/Office/Media + Website URLs + Direct Text into one unified story.", "ادمج يوتيوب + ملفات + مواقع + نصوص في قصة واحدة موحدة.")}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={aiLoading || project.sources.length === 0}
                    onClick={async () => {
                      const res = await runUnifiedStoryAnalysis();
                      if (res) setActiveTab("storyboard");
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-600 text-white text-xs font-bold whitespace-nowrap disabled:opacity-50"
                  >
                    {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    <span>{tr("Run 10-Agent Story Analysis", "تشغيل محرك الذكاء الاصطناعي")}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* A. YouTube */}
                  <div className="p-4 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
                    <div className="font-bold flex items-center gap-2">
                      <Youtube className="w-4 h-4 text-rose-500" />
                      <span>{tr("YouTube Video Import", "استيراد فيديو يوتيوب")}</span>
                    </div>
                    <input
                      type="text"
                      inputMode="url"
                      placeholder={tr("https://youtu.be/... , Shorts, share text, or 11-char ID", "https://youtu.be/... أو رابط Shorts أو معرف 11 حرفاً")}
                      value={ytUrl}
                      onChange={(e) => setYtUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && ytUrl.trim() && !sourceLoading) {
                          e.preventDefault();
                          void handleImportYouTube();
                        }
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                    />
                    <input
                      type="text"
                      placeholder={tr("Specific section/topic focus (optional, leave empty for full video)", "قسم محدد من الفيديو (اختياري)")}
                      value={ytSectionNote}
                      onChange={(e) => setYtSectionNote(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                    />
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input type="radio" checked={ytMode === "complete"} onChange={() => setYtMode("complete")} />
                          <span>{tr("Full Video", "كامل الفيديو")}</span>
                        </label>
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input type="radio" checked={ytMode === "summary"} onChange={() => setYtMode("summary")} />
                          <span>{tr("Summary", "ملخص")}</span>
                        </label>
                      </div>
                      <button
                        type="button"
                        disabled={sourceLoading || !ytUrl.trim()}
                        onClick={() => void handleImportYouTube()}
                        className="px-3 py-1.5 rounded-md bg-rose-600 hover:bg-rose-500 text-white font-semibold disabled:opacity-50"
                      >
                        {tr("Extract YouTube", "استخراج يوتيوب")}
                      </button>
                    </div>
                  </div>

                  {/* C. Website */}
                  <div className="p-4 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
                    <div className="font-bold flex items-center gap-2">
                      <Globe2 className="w-4 h-4 text-cyan-500" />
                      <span>{tr("Website / Article Import", "استيراد مقال أو موقع")}</span>
                    </div>
                    <input
                      type="text"
                      inputMode="url"
                      placeholder="https://example.com/article..."
                      value={webUrl}
                      onChange={(e) => setWebUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && webUrl.trim() && !sourceLoading) {
                          e.preventDefault();
                          void handleImportWebsite();
                        }
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                    />
                    <div className="flex items-center justify-between pt-1">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input type="checkbox" checked={webSubpages} onChange={(e) => setWebSubpages(e.target.checked)} />
                        <span>{tr("Extract Accessible Headings & Links", "استخراج العناوين والروابط")}</span>
                      </label>
                      <button
                        type="button"
                        disabled={sourceLoading || !webUrl.trim()}
                        onClick={() => void handleImportWebsite()}
                        className="px-3 py-1.5 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white font-semibold disabled:opacity-50"
                      >
                        {tr("Extract Website", "استخراج الموقع")}
                      </button>
                    </div>
                  </div>

                  {/* B. Drag-Drop Multi-File */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingFiles(true);
                    }}
                    onDragLeave={() => setIsDraggingFiles(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingFiles(false);
                      if (e.dataTransfer.files?.length) void handleImportFiles(e.dataTransfer.files);
                    }}
                    className={`p-5 rounded-xl border-2 border-dashed flex flex-col items-center justify-center text-center gap-2 ${
                      isDraggingFiles
                        ? "border-cyan-500 bg-cyan-50 dark:bg-cyan-950/30"
                        : "border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120]"
                    }`}
                  >
                    <Upload className="w-7 h-7 text-cyan-500" />
                    <div className="text-xs font-bold">{tr("Drag & Drop Multiple Files", "اسحب وأفلت عدة ملفات هنا")}</div>
                    <p className="text-[11px] text-slate-500 max-w-md">
                      PDF, DOC/DOCX, PPT/PPTX, TXT, CSV/XLSX, JPG/PNG/WEBP, MP3/WAV, MP4/MOV, SRT/VTT
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.csv,.xlsx,.xls,.jpg,.jpeg,.png,.webp,.mp3,.wav,.mp4,.mov,.srt,.vtt"
                      className="hidden"
                      onChange={(e) => e.target.files && void handleImportFiles(e.target.files)}
                    />
                    <button
                      type="button"
                      disabled={sourceLoading}
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-1 px-3.5 py-1.5 rounded-md bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold hover:bg-slate-700"
                    >
                      {sourceLoading ? tr("Processing...", "جاري المعالجة...") : tr("Choose Files", "اختر الملفات")}
                    </button>
                  </div>

                  {/* D. Direct Text */}
                  <div className="p-4 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-emerald-500" />
                        <span>{tr("Direct Text Editor", "محرر النص المباشر")}</span>
                      </span>
                      <button
                        type="button"
                        disabled={!directText.trim() || sourceLoading}
                        onClick={() => void handleAddDirectText()}
                        className="px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-semibold disabled:opacity-50"
                      >
                        {tr("Add Text", "إضافة النص")}
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder={tr("Title (optional)", "عنوان القصة (اختياري)")}
                      value={directTitle}
                      onChange={(e) => setDirectTitle(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                    />
                    <textarea
                      rows={4}
                      placeholder={tr("Paste lessons, articles, stories, or scripts...", "الصق القصة أو المقال أو السيناريو هنا...")}
                      value={directText}
                      onChange={(e) => setDirectText(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                    />
                  </div>
                </div>

                {/* Combined Unified Dossier */}
                <div className="p-4 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <h3 className="font-bold text-sm">
                      {tr("Combined Multi-Source Dossier", "حزمة المصادر الموحدة")} ({project.sources.length})
                    </h3>
                    {project.detectedSourceLang && (
                      <span className="text-cyan-600 dark:text-cyan-400">
                        {tr("Detected:", "اللغة المكتشفة:")} {project.detectedSourceLang}
                      </span>
                    )}
                  </div>
                  {project.sources.map((src) => (
                    <div key={src.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-bold uppercase text-[11px] text-cyan-500">{src.kind}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-bold truncate">{src.title}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-slate-500 truncate">{src.metaLabel}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setProject((p) => ({ ...p, sources: p.sources.filter((x) => x.id !== src.id) }))}
                          className="text-slate-400 hover:text-rose-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={src.rawText}
                        onChange={(e) => {
                          const val = e.target.value;
                          setProject((p) => ({
                            ...p,
                            sources: p.sources.map((x) => (x.id === src.id ? { ...x, rawText: val } : x)),
                          }));
                        }}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[11px] font-mono"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. STORY GENERATOR (Modes, Genres, 4 Language Channels, Duration 15s-20m, 10 Agents) */}
            {activeTab === "story_generator" && (
              <div className="max-w-6xl mx-auto space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">{tr("Story Engine, 4 Language Channels & 10 AI Agents", "محرك القصة واللغات المستقلة والوكلاء العشرة")}</h2>
                    {aiNotice && <p className="text-[11px] text-amber-500 mt-0.5">{aiNotice}</p>}
                  </div>
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={() => void runUnifiedStoryAnalysis()}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-600 text-white text-xs font-bold whitespace-nowrap disabled:opacity-50"
                  >
                    {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    <span>{tr("Generate Unified Story", "توليد القصة الموحدة")}</span>
                  </button>
                </div>

                {/* Story Modes & Genres + 4 Independent Languages */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="font-bold text-sm">{tr("Storytelling Mode & Genre", "نمط ونوع القصة")}</div>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: "educational", en: "Educational", ar: "تعليمي" },
                          { id: "cinematic_cartoon", en: "Cinematic Cartoon", ar: "كرتون سينمائي" },
                          { id: "documentary_motion", en: "Documentary Motion", ar: "موشن وثائقي" },
                        ] as Array<{ id: StorytellingMode; en: string; ar: string }>
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setProject((p) => ({ ...p, storytellingMode: m.id }))}
                          className={`px-2.5 py-2 rounded-lg border font-semibold ${
                            project.storytellingMode === m.id
                              ? "border-cyan-500 bg-cyan-50 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-300"
                              : "border-slate-200 dark:border-slate-800"
                          }`}
                        >
                          {tr(m.en, m.ar)}
                        </button>
                      ))}
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-500 block mb-1">{tr("Story Genre", "التصنيف القصصي")}</label>
                      <select
                        value={project.storyGenre}
                        onChange={(e) => setProject((p) => ({ ...p, storyGenre: e.target.value as StoryGenre }))}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                      >
                        {(Object.keys(STORY_GENRE_LABELS) as StoryGenre[]).map((g) => (
                          <option key={g} value={g}>
                            {uiLang === "ar" ? STORY_GENRE_LABELS[g].ar : STORY_GENRE_LABELS[g].en}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* 4 Independent Language Channels */}
                  <div className="p-4 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm">{tr("4 Independent Language Channels", "4 قنوات لغوية مستقلة")}</span>
                      <label className="flex items-center gap-1.5 text-[11px] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={project.preserveTechTerms}
                          onChange={(e) => setProject((p) => ({ ...p, preserveTechTerms: e.target.checked }))}
                        />
                        <span>{tr("Preserve Tech Terms", "حفظ المصطلحات")}</span>
                      </label>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {(
                        [
                          { k: "storyLang", label: tr("A. Story Language", "لغة القصة") },
                          { k: "narrationLang", label: tr("B. Narration Language", "لغة الراوي") },
                          { k: "dialogueLang", label: tr("C. Character Dialogue", "لغة الحوار") },
                          { k: "subtitleLang", label: tr("D. Subtitle Language", "لغة الترجمة") },
                        ] as const
                      ).map((field) => (
                        <div key={field.k}>
                          <label className="text-[11px] text-slate-500 block mb-1">{field.label}</label>
                          <select
                            value={project[field.k]}
                            onChange={(e) => {
                              const code = e.target.value as StoryMotionLangCode;
                              const meta = STORYMOTION_LANGUAGES.find((l) => l.code === code) ?? STORYMOTION_LANGUAGES[2];
                              setProject((p) => ({
                                ...p,
                                [field.k]: code,
                                outputLang: field.k === "storyLang" ? code : p.outputLang,
                                voiceSettings:
                                  field.k === "narrationLang"
                                    ? { ...p.voiceSettings, voiceId: meta.voices[p.voiceSettings.role].voiceId }
                                    : p.voiceSettings,
                                characters:
                                  field.k === "dialogueLang"
                                    ? p.characters.map((ch) => ({
                                        ...ch,
                                        voiceId: meta.voices[ch.voiceRole]?.voiceId || meta.voices.pro_narrator.voiceId,
                                      }))
                                    : p.characters,
                              }));
                            }}
                            className="w-full px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                          >
                            {STORYMOTION_LANGUAGES.map((l) => (
                              <option key={l.code} value={l.code}>
                                {l.nativeName} ({l.nameEn})
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Duration Control (15s to 20m) */}
                <div className="p-4 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-sm">{tr("Target Video Duration (15s – 20m)", "مدة الفيديو المستهدفة")}</span>
                    <span className="font-mono tabular-nums text-cyan-500 font-semibold">
                      {calculateScenePlanForDuration(project.targetDurationSec).sceneCount} {tr("scenes", "مشاهد")} ×{" "}
                      {calculateScenePlanForDuration(project.targetDurationSec).secPerScene}s
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 items-center">
                    {DURATION_PRESETS.map((d) => (
                      <button
                        key={d.sec}
                        type="button"
                        onClick={() => applyTargetDuration(d.sec)}
                        className={`px-3 py-1.5 rounded-md font-semibold border whitespace-nowrap ${
                          project.targetDurationSec === d.sec
                            ? "bg-cyan-600 text-white border-cyan-600"
                            : "border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                    <div className="flex items-center gap-1.5 ms-auto">
                      <span className="text-slate-500">{tr("Custom (sec):", "مخصص:")}</span>
                      <input
                        type="number"
                        min={15}
                        max={1200}
                        value={project.targetDurationSec}
                        onChange={(e) => applyTargetDuration(Math.max(15, Math.min(1200, Number(e.target.value) || 30)))}
                        className="w-20 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 tabular-nums"
                      />
                    </div>
                  </div>
                </div>

                {/* 10 Specialized AI Production Agents Tracker */}
                <div className="p-4 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 space-y-3">
                  <h3 className="text-sm font-bold">{tr("10-Agent AI Production Pipeline", "خط إنتاج الوكلاء العشرة بالذكاء الاصطناعي")}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
                    {agentStages.map((ag) => (
                      <div
                        key={ag.id}
                        className={`p-2.5 rounded-lg border ${
                          ag.status === "done"
                            ? "border-emerald-500/40 bg-emerald-500/10"
                            : ag.status === "running"
                            ? "border-cyan-500/50 bg-cyan-500/10"
                            : ag.status === "fallback"
                            ? "border-amber-500/40 bg-amber-500/10"
                            : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60"
                        }`}
                      >
                        <div className="font-bold truncate">{ag.name}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{ag.role}</div>
                        <div className="text-[10px] font-mono mt-1.5 text-cyan-600 dark:text-cyan-400 truncate">
                          {ag.outputNote}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 4. CHARACTERS STUDIO */}
            {activeTab === "characters_studio" && (
              <div className="max-w-5xl mx-auto space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold">{tr("Consistent Character Designers", "تثبيت الشخصيات والملامح")}</h2>
                    <p className="text-xs text-slate-500">
                      {tr("Locked face proportions, outfits, color palettes & assigned voices across every scene.", "تثبيت الملامح والألوان والأزياء والأصوات في كل المشاهد.")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setProject((p) => ({
                        ...p,
                        characters: [
                          ...p.characters,
                          {
                            id: `char_${Date.now()}`,
                            name: `Hero ${p.characters.length + 1}`,
                            role: "Co-Host",
                            personality: "Expressive storyteller",
                            voiceRole: "conversational_voice",
                            voiceId: dialogueLangMeta.voices.conversational_voice.voiceId,
                            skinTone: "#F2C49B",
                            hairColor: "#334155",
                            outfitColor: "#10B981",
                            accentColor: "#F59E0B",
                            posX: 0.5,
                          },
                        ],
                      }))
                    }
                    className="flex items-center gap-1 px-3 py-1.5 rounded-md bg-cyan-600 text-white text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{tr("Add Character", "إضافة شخصية")}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {project.characters.map((ch) => (
                    <div key={ch.id} className="p-4 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center bg-slate-100 dark:bg-slate-950">
                            <div className="w-5 h-5 rounded-full border border-slate-800" style={{ backgroundColor: ch.skinTone }} />
                            <div className="w-7 h-4 rounded-t-md mt-0.5" style={{ backgroundColor: ch.outfitColor }} />
                          </div>
                          <div>
                            <input
                              type="text"
                              value={ch.name}
                              onChange={(e) => {
                                const v = e.target.value;
                                setProject((p) => ({
                                  ...p,
                                  characters: p.characters.map((c) => (c.id === ch.id ? { ...c, name: v } : c)),
                                }));
                              }}
                              className="font-bold text-sm bg-transparent border-b border-transparent focus:border-cyan-500 focus:outline-none"
                            />
                            <input
                              type="text"
                              value={ch.role}
                              onChange={(e) => {
                                const v = e.target.value;
                                setProject((p) => ({
                                  ...p,
                                  characters: p.characters.map((c) => (c.id === ch.id ? { ...c, role: v } : c)),
                                }));
                              }}
                              className="block text-[11px] text-slate-500 bg-transparent focus:outline-none"
                            />
                          </div>
                        </div>
                        {project.characters.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setProject((p) => ({ ...p, characters: p.characters.filter((c) => c.id !== ch.id) }))}
                            className="p-1 text-slate-400 hover:text-rose-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-4 gap-2 text-[11px]">
                        {(
                          [
                            { k: "skinTone", label: tr("Skin", "البشرة") },
                            { k: "hairColor", label: tr("Hair", "الشعر") },
                            { k: "outfitColor", label: tr("Outfit", "الملابس") },
                            { k: "accentColor", label: tr("Accent", "الإكسسوار") },
                          ] as const
                        ).map((item) => (
                          <label key={item.k} className="space-y-1 block">
                            <span className="text-slate-500 block">{item.label}</span>
                            <input
                              type="color"
                              value={ch[item.k]}
                              onChange={(e) => {
                                const val = e.target.value;
                                setProject((p) => ({
                                  ...p,
                                  characters: p.characters.map((c) => (c.id === ch.id ? { ...c, [item.k]: val } : c)),
                                }));
                              }}
                              className="w-full h-7 rounded cursor-pointer border border-slate-200 dark:border-slate-700"
                            />
                          </label>
                        ))}
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <label className="text-[11px] text-slate-500 block mb-1">{tr("Voice Style", "نمط الصوت")}</label>
                          <select
                            value={ch.voiceRole}
                            onChange={(e) => {
                              const role = e.target.value as VoiceProfileRole;
                              setProject((p) => ({
                                ...p,
                                characters: p.characters.map((c) =>
                                  c.id === ch.id
                                    ? { ...c, voiceRole: role, voiceId: dialogueLangMeta.voices[role].voiceId }
                                    : c
                                ),
                              }));
                            }}
                            className="w-full px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                          >
                            {(Object.keys(VOICE_ROLE_LABELS) as VoiceProfileRole[]).map((role) => (
                              <option key={role} value={role}>
                                {uiLang === "ar" ? VOICE_ROLE_LABELS[role].ar : VOICE_ROLE_LABELS[role].en}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-500 block mb-1">{tr("Personality", "السمات")}</label>
                          <input
                            type="text"
                            value={ch.personality}
                            onChange={(e) => {
                              const v = e.target.value;
                              setProject((p) => ({
                                ...p,
                                characters: p.characters.map((c) => (c.id === ch.id ? { ...c, personality: v } : c)),
                              }));
                            }}
                            className="w-full px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. VISUAL STYLES GALLERY (16 Styles + Reference Visual Guide Upload) */}
            {activeTab === "animation_studio" && (
              <div className="max-w-6xl mx-auto space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">{tr("16 Visual & Motion Collage Styles", "معرض 16 أسلوباً بصرياً للكرتون والموشن كولاج")}</h2>
                    <p className="text-xs text-slate-500">
                      {tr("Select visual style, upload reference direction image, format ratio & 4K export resolution.", "اختر الأسلوب البصري وارفع صورة مرجعية وحدد أبعاد وجودة الفيديو.")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <input
                      ref={refImgInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const dataUrl = await fileToDataUrl(f);
                        setProject((p) => ({ ...p, referenceStyleImageDataUrl: dataUrl }));
                        setStatusBanner({ kind: "ok", text: tr("Reference style image attached to Motion Collage renderer.", "تم إرفاق الصورة المرجعية بمحرك الموشن كولاج.") });
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => refImgInputRef.current?.click()}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
                    >
                      <ImagePlus className="w-3.5 h-3.5 text-cyan-500" />
                      <span>{project.referenceStyleImageDataUrl ? tr("Change Reference Image", "تغيير الصورة المرجعية") : tr("Upload Reference Image", "رفع صورة مرجعية")}</span>
                    </button>
                    {project.referenceStyleImageDataUrl && (
                      <button
                        type="button"
                        onClick={() => setProject((p) => ({ ...p, referenceStyleImageDataUrl: undefined }))}
                        className="text-rose-500 hover:underline"
                      >
                        {tr("Clear", "إزالة")}
                      </button>
                    )}
                  </div>
                </div>

                {/* Format & Quality Bar */}
                <div className="p-4 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">{tr("Video Format", "أبعاد الفيديو")}</label>
                    <select
                      value={project.aspectRatio}
                      onChange={(e) => setProject((p) => ({ ...p, aspectRatio: e.target.value as StoryMotionProject["aspectRatio"] }))}
                      className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                    >
                      <option value="16:9">16:9 YouTube</option>
                      <option value="9:16">9:16 TikTok / Reels / Shorts</option>
                      <option value="1:1">1:1 Instagram</option>
                      <option value="4:5">4:5 Social Media</option>
                      <option value="custom">Custom ({targetRes.w}×{targetRes.h})</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">{tr("Quality", "الدقة")}</label>
                    <select
                      value={project.quality}
                      onChange={(e) => setProject((p) => ({ ...p, quality: e.target.value as StoryMotionProject["quality"] }))}
                      className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                    >
                      <option value="720p">720p HD</option>
                      <option value="1080p">1080p Full HD</option>
                      <option value="4k">4K Ultra HD</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">{tr("Lighting", "الإضاءة")}</label>
                    <select
                      value={project.lightingMode}
                      onChange={(e) => setProject((p) => ({ ...p, lightingMode: e.target.value as StoryMotionProject["lightingMode"] }))}
                      className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                    >
                      <option value="studio_warm">Studio Warm</option>
                      <option value="cinematic_dramatic">Cinematic Dramatic</option>
                      <option value="bright_day">Bright Daylight</option>
                      <option value="neon_cyber">Neon Cyber</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                      {tr("Motion Intensity", "شدة الحركة")}: {project.animationIntensity.toFixed(1)}x
                    </label>
                    <input
                      type="range"
                      min={0.3}
                      max={1.5}
                      step={0.1}
                      value={project.animationIntensity}
                      onChange={(e) => setProject((p) => ({ ...p, animationIntensity: Number(e.target.value) }))}
                      className="w-full mt-2"
                    />
                  </div>
                </div>

                {/* 16 Style Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {CARTOON_ANIMATION_STYLES.map((styleDef) => {
                    const selected = project.styleId === styleDef.id;
                    return (
                      <button
                        key={styleDef.id}
                        type="button"
                        onClick={() => setProject((p) => ({ ...p, styleId: styleDef.id as CartoonStyleId }))}
                        className={`p-3 rounded-xl border text-start transition-all space-y-2 ${
                          selected
                            ? "border-cyan-500 ring-2 ring-cyan-500/30 bg-cyan-50/70 dark:bg-cyan-950/35"
                            : "border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] hover:border-cyan-400"
                        }`}
                      >
                        <StyleThumbCanvas styleDef={styleDef} />
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-xs font-bold truncate">
                            {uiLang === "ar" ? styleDef.nameAr : styleDef.nameEn}
                          </span>
                          <span className="flex items-center gap-1 shrink-0">
                            <span className="w-2.5 h-2.5 rounded-full border border-white/40" style={{ backgroundColor: styleDef.bg1 }} />
                            <span className="w-2.5 h-2.5 rounded-full border border-white/40" style={{ backgroundColor: styleDef.accent }} />
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">{styleDef.descEn}</p>
                        <div className="text-[10px] text-slate-400 truncate">
                          {styleDef.animBehavior} · {styleDef.transitionDefault}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 6. VOICE STUDIO */}
            {activeTab === "voice_studio" && (
              <div className="max-w-5xl mx-auto space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">{tr("Voice & Audio Production Studio", "استوديو الصوت والتعليق والموسيقى")}</h2>
                    <p className="text-xs text-slate-500">
                      {tr("8 neural voice styles, mute/preview/regenerate/replace controls, SFX & external MP3/WAV sync.", "8 أنماط صوتية عصبية حقيقية مع تجربة وتوليد وكتم ومزامنة ملف صوتي.")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setProject((p) => ({
                          ...p,
                          voiceSettings: { ...p.voiceSettings, muted: !p.voiceSettings.muted },
                        }))
                      }
                      className="flex items-center gap-1 px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                    >
                      {project.voiceSettings.muted ? <VolumeX className="w-3.5 h-3.5 text-rose-500" /> : <Volume2 className="w-3.5 h-3.5 text-cyan-500" />}
                      <span>{project.voiceSettings.muted ? tr("Muted", "صامت") : tr("Unmuted", "مفعّل")}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleTestVoice()}
                      className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      {tr("Preview Voice", "معاينة الصوت")}
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(ttsProgress)}
                      onClick={() => void synthesizeAllSceneVoices()}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold disabled:opacity-50"
                    >
                      <Mic className="w-3.5 h-3.5" />
                      <span>
                        {ttsProgress ? `${tr("Synthesizing", "توليد")} ${ttsProgress}` : tr("Generate All Voices", "توليد صوت المشاهد")}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="font-bold text-sm">{tr("Voice Selection & Expression", "اختيار الصوت والنبرة")}</div>
                    <div>
                      <label className="text-[11px] text-slate-500 block mb-1">{tr("Voice Archetype (8 Styles)", "نمط الصوت")}</label>
                      <select
                        value={project.voiceSettings.role}
                        onChange={(e) => {
                          const role = e.target.value as VoiceProfileRole;
                          setProject((p) => ({
                            ...p,
                            voiceSettings: {
                              ...p.voiceSettings,
                              role,
                              voiceId: narrationLangMeta.voices[role].voiceId,
                            },
                          }));
                        }}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                      >
                        {(Object.keys(VOICE_ROLE_LABELS) as VoiceProfileRole[]).map((role) => (
                          <option key={role} value={role}>
                            {uiLang === "ar" ? VOICE_ROLE_LABELS[role].ar : VOICE_ROLE_LABELS[role].en} — {narrationLangMeta.voices[role].label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-slate-500 block">
                          {tr("Speed", "السرعة")}: {project.voiceSettings.speed.toFixed(2)}x
                        </label>
                        <input
                          type="range"
                          min={0.7}
                          max={1.4}
                          step={0.05}
                          value={project.voiceSettings.speed}
                          onChange={(e) =>
                            setProject((p) => ({ ...p, voiceSettings: { ...p.voiceSettings, speed: Number(e.target.value) } }))
                          }
                          className="w-full mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-500 block">
                          {tr("Pitch", "الحدة")}: {project.voiceSettings.pitchHz} Hz
                        </label>
                        <input
                          type="range"
                          min={-25}
                          max={25}
                          step={1}
                          value={project.voiceSettings.pitchHz}
                          onChange={(e) =>
                            setProject((p) => ({ ...p, voiceSettings: { ...p.voiceSettings, pitchHz: Number(e.target.value) } }))
                          }
                          className="w-full mt-1"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-slate-500 block mb-1">{tr("Emotion", "العاطفة")}</label>
                        <select
                          value={project.voiceSettings.emotion}
                          onChange={(e) =>
                            setProject((p) => ({
                              ...p,
                              voiceSettings: {
                                ...p.voiceSettings,
                                emotion: e.target.value as StoryMotionProject["voiceSettings"]["emotion"],
                              },
                            }))
                          }
                          className="w-full px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                        >
                          <option value="natural">Natural</option>
                          <option value="enthusiastic">Enthusiastic</option>
                          <option value="calm">Calm</option>
                          <option value="dramatic">Dramatic</option>
                          <option value="storyteller">Storyteller</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-500 block">
                          {tr("Pause Duration", "الوقفات")}: {project.voiceSettings.sentencePauseMs}ms
                        </label>
                        <input
                          type="range"
                          min={0}
                          max={800}
                          step={50}
                          value={project.voiceSettings.sentencePauseMs}
                          onChange={(e) =>
                            setProject((p) => ({ ...p, voiceSettings: { ...p.voiceSettings, sentencePauseMs: Number(e.target.value) } }))
                          }
                          className="w-full mt-2"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Music & External Audio Replacement */}
                  <div className="p-4 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm flex items-center gap-1.5">
                        <Music className="w-4 h-4 text-indigo-500" />
                        <span>{tr("Music & External Audio", "الموسيقى والملف الصوتي")}</span>
                      </span>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={project.bgmSettings.enabled}
                          onChange={(e) => setProject((p) => ({ ...p, bgmSettings: { ...p.bgmSettings, enabled: e.target.checked } }))}
                        />
                        <span>{tr("Enabled", "مفعّل")}</span>
                      </label>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-slate-500 block mb-1">{tr("Music Mood", "نمط الموسيقى")}</label>
                        <select
                          value={project.bgmSettings.mood}
                          onChange={(e) =>
                            setProject((p) => ({
                              ...p,
                              bgmSettings: { ...p.bgmSettings, mood: e.target.value as StoryMotionProject["bgmSettings"]["mood"] },
                            }))
                          }
                          className="w-full px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                        >
                          <option value="cinematic">Cinematic Score</option>
                          <option value="upbeat">Upbeat Cartoon</option>
                          <option value="calm">Calm Educational</option>
                          <option value="action">Dynamic Action</option>
                          <option value="mystery">Mystery & Discovery</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-500 block">
                          {tr("Music Mix", "مستوى الموسيقى")}: {Math.round(project.bgmSettings.volume * 100)}%
                        </label>
                        <input
                          type="range"
                          min={0.05}
                          max={0.7}
                          step={0.05}
                          value={project.bgmSettings.volume}
                          onChange={(e) =>
                            setProject((p) => ({ ...p, bgmSettings: { ...p.bgmSettings, volume: Number(e.target.value) } }))
                          }
                          className="w-full mt-2"
                        />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                      <div className="font-semibold flex items-center gap-1.5">
                        <FileAudio className="w-4 h-4 text-emerald-500" />
                        <span>{tr("Replace / Sync External Audio (MP3 / WAV)", "استبدال أو مزامنة ملف صوتي خارجي")}</span>
                      </div>
                      <input
                        ref={extAudioInputRef}
                        type="file"
                        accept=".mp3,.wav,.ogg,.m4a"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const info = await getMixer().loadExternalAudioFile(file);
                            setExternalAudioName(`${info.name} (${info.durationSec.toFixed(1)}s)`);
                            setStatusBanner({ kind: "ok", text: tr(`Synced audio: ${info.name}`, `تمت مزامنة: ${info.name}`) });
                          } catch {
                            setStatusBanner({ kind: "error", text: "Audio decode failed." });
                          }
                        }}
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => extAudioInputRef.current?.click()}
                          className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 font-semibold"
                        >
                          {tr("Upload Audio File", "رفع ملف صوتي")}
                        </button>
                        {externalAudioName && (
                          <div className="flex items-center gap-2 text-emerald-500">
                            <span className="truncate max-w-[180px]">{externalAudioName}</span>
                            <button
                              type="button"
                              onClick={() => {
                                getMixer().clearExternalAudio();
                                setExternalAudioName("");
                              }}
                              className="text-rose-500 hover:underline"
                            >
                              {tr("Remove", "حذف")}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 7. STORYBOARD & SCENE EDITOR */}
            {activeTab === "storyboard" && (
              <div className="max-w-6xl mx-auto space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-bold">{tr("Storyboard & Visual Prompt Editor", "لوحة المشاهد والأوامر البصرية")}</h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={aiLoading}
                      onClick={() => void runUnifiedStoryAnalysis()}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-cyan-600 text-white text-xs font-semibold disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${aiLoading ? "animate-spin" : ""}`} />
                      <span>{tr("Regenerate Storyboard", "إعادة التوليد")}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateScenesWithHistory((prev) => [
                          ...prev,
                          {
                            ...(prev[prev.length - 1] ?? createStarterStoryMotionProject().scenes[0]),
                            id: `sm_sc_${Date.now()}`,
                            sceneNumber: prev.length + 1,
                            title: `Scene ${prev.length + 1}`,
                          },
                        ])
                      }
                      className="flex items-center gap-1 px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{tr("Add Scene", "إضافة مشهد")}</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {project.scenes.map((sc, idx) => (
                    <div key={sc.id} className="p-4 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-cyan-500 tabular-nums">0{idx + 1}.</span>
                          <input
                            type="text"
                            value={sc.title}
                            onChange={(e) => {
                              const v = e.target.value;
                              updateScenesWithHistory((prev) => prev.map((x) => (x.id === sc.id ? { ...x, title: v } : x)));
                            }}
                            className="font-bold text-sm bg-transparent border-b border-transparent focus:border-cyan-500 focus:outline-none"
                          />
                        </div>
                        <div className="flex items-center gap-1.5">
                          <label className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800">
                            <span>{sc.customImageDataUrl ? tr("Image Attached", "تم إرفاق صورة") : tr("Change Image", "تغيير الصورة")}</span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              className="hidden"
                              onChange={async (e) => {
                                const f = e.target.files?.[0];
                                if (!f) return;
                                const dataUrl = await fileToDataUrl(f);
                                updateScenesWithHistory((prev) =>
                                  prev.map((x) => (x.id === sc.id ? { ...x, customImageDataUrl: dataUrl } : x))
                                );
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              updateScenesWithHistory((prev) => [
                                ...prev.slice(0, idx + 1),
                                { ...sc, id: `sm_sc_${Date.now()}` },
                                ...prev.slice(idx + 1),
                              ])
                            }
                            title="Duplicate"
                            className="p-1 rounded border border-slate-200 dark:border-slate-700"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() =>
                              updateScenesWithHistory((prev) => {
                                const copy = [...prev];
                                [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                                return copy;
                              })
                            }
                            className="p-1 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30"
                          >
                            <ChevronUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === project.scenes.length - 1}
                            onClick={() =>
                              updateScenesWithHistory((prev) => {
                                const copy = [...prev];
                                [copy[idx], copy[idx + 1]] = [copy[idx + 1], copy[idx]];
                                return copy;
                              })
                            }
                            className="p-1 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30"
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              jumpToScene(idx);
                              setActiveTab("video_editor");
                              setIsPlaying(true);
                            }}
                            className="px-2.5 py-1 rounded bg-cyan-600 text-white font-semibold"
                          >
                            {tr("Preview", "معاينة")}
                          </button>
                          {project.scenes.length > 1 && (
                            <button
                              type="button"
                              onClick={() => updateScenesWithHistory((prev) => prev.filter((x) => x.id !== sc.id))}
                              className="p-1 text-slate-400 hover:text-rose-500"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div>
                          <label className="text-[11px] text-slate-500 block mb-1">{tr("Dialogue", "الحوار")}</label>
                          <textarea
                            rows={2}
                            value={sc.dialogue}
                            onChange={(e) => {
                              const v = e.target.value;
                              updateScenesWithHistory((prev) => prev.map((x) => (x.id === sc.id ? { ...x, dialogue: v } : x)));
                            }}
                            className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-500 block mb-1">{tr("Visual Description & Background", "الوصف البصري والخلفية")}</label>
                          <textarea
                            rows={2}
                            value={sc.visualDescription}
                            onChange={(e) => {
                              const v = e.target.value;
                              updateScenesWithHistory((prev) => prev.map((x) => (x.id === sc.id ? { ...x, visualDescription: v } : x)));
                            }}
                            className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-500 block mb-1">{tr("AI Visual Prompt & SFX", "أمر الصورة والمؤثرات")}</label>
                          <textarea
                            rows={2}
                            value={sc.visualPrompt}
                            onChange={(e) => {
                              const v = e.target.value;
                              updateScenesWithHistory((prev) => prev.map((x) => (x.id === sc.id ? { ...x, visualPrompt: v } : x)));
                            }}
                            className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-[11px]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                        <div>
                          <span className="text-[10px] text-slate-500 block">{tr("Speaker", "المتحدث")}</span>
                          <select
                            value={sc.speakerCharId}
                            onChange={(e) => {
                              const ch = project.characters.find((c) => c.id === e.target.value);
                              updateScenesWithHistory((prev) =>
                                prev.map((x) =>
                                  x.id === sc.id ? { ...x, speakerCharId: e.target.value, speakerName: ch?.name || x.speakerName } : x
                                )
                              );
                            }}
                            className="w-full px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                          >
                            {project.characters.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">{tr("Duration (s)", "المدة")}</span>
                          <input
                            type="number"
                            min={2}
                            max={60}
                            value={sc.durationSec}
                            onChange={(e) => {
                              const v = Math.max(2, Number(e.target.value) || 5);
                              updateScenesWithHistory((prev) => prev.map((x) => (x.id === sc.id ? { ...x, durationSec: v } : x)));
                            }}
                            className="w-full px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 tabular-nums"
                          />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">{tr("Camera", "الكاميرا")}</span>
                          <select
                            value={sc.cameraMovement}
                            onChange={(e) => {
                              const v = e.target.value as StoryMotionScene["cameraMovement"];
                              updateScenesWithHistory((prev) => prev.map((x) => (x.id === sc.id ? { ...x, cameraMovement: v } : x)));
                            }}
                            className="w-full px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                          >
                            <option value="static">Static</option>
                            <option value="zoom_in">Zoom In</option>
                            <option value="zoom_out">Zoom Out</option>
                            <option value="pan_left">Pan Left</option>
                            <option value="pan_right">Pan Right</option>
                            <option value="dolly_push">Dolly Push</option>
                            <option value="rotate_tilt">Rotate Tilt</option>
                          </select>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">{tr("Action", "الحركة")}</span>
                          <select
                            value={sc.action}
                            onChange={(e) => {
                              const v = e.target.value as StoryMotionScene["action"];
                              updateScenesWithHistory((prev) => prev.map((x) => (x.id === sc.id ? { ...x, action: v } : x)));
                            }}
                            className="w-full px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                          >
                            <option value="idle">Idle</option>
                            <option value="walk">Walk</option>
                            <option value="point">Point</option>
                            <option value="explain">Explain</option>
                            <option value="celebrate">Celebrate</option>
                          </select>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">{tr("Transition", "الانتقال")}</span>
                          <select
                            value={sc.transition}
                            onChange={(e) => {
                              const v = e.target.value as StoryMotionScene["transition"];
                              updateScenesWithHistory((prev) => prev.map((x) => (x.id === sc.id ? { ...x, transition: v } : x)));
                            }}
                            className="w-full px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                          >
                            <option value="morph">Morph</option>
                            <option value="wipe_mask">Mask Wipe</option>
                            <option value="fade">Fade</option>
                            <option value="slide_left">Slide</option>
                            <option value="iris">Iris</option>
                            <option value="zoom_dissolve">Zoom Dissolve</option>
                          </select>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">SFX</span>
                          <input
                            type="text"
                            value={sc.sfx}
                            onChange={(e) => {
                              const v = e.target.value;
                              updateScenesWithHistory((prev) => prev.map((x) => (x.id === sc.id ? { ...x, sfx: v } : x)));
                            }}
                            className="w-full px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 8. MOTION EDITOR & 7-TRACK TIMELINE */}
            {activeTab === "video_editor" && (
              <div className="max-w-7xl mx-auto space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-8 space-y-3">
                    <div className="rounded-xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center p-2">
                      <canvas
                        ref={canvasRef}
                        width={960}
                        height={project.aspectRatio === "9:16" ? 1280 : project.aspectRatio === "1:1" ? 960 : 540}
                        className="max-h-[380px] w-auto rounded-lg"
                      />
                    </div>

                    <div className="p-2.5 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setIsPlaying((p) => !p)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold"
                        >
                          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                          <span>{isPlaying ? tr("Pause", "إيقاف") : tr("Play", "تشغيل")}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsPlaying(false);
                            setPlayheadSec(0);
                            setSelectedSceneIdx(0);
                          }}
                          className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700"
                        >
                          <Square className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-mono tabular-nums px-2">
                          {playheadSec.toFixed(1)}s / {totalDurationSec.toFixed(1)}s
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={undoStack.length === 0}
                          onClick={handleUndo}
                          className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 disabled:opacity-35"
                        >
                          <Undo2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={redoStack.length === 0}
                          onClick={handleRedo}
                          className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 disabled:opacity-35"
                        >
                          <Redo2 className="w-3.5 h-3.5" />
                        </button>
                        <label className="flex items-center gap-1 text-xs px-2 cursor-pointer">
                          <input type="checkbox" checked={showSubtitles} onChange={(e) => setShowSubtitles(e.target.checked)} />
                          <span>{tr("Subtitles", "الترجمة")}</span>
                        </label>
                        {onSaveFrameToCanvas && (
                          <button
                            type="button"
                            onClick={() => {
                              if (canvasRef.current) {
                                onSaveFrameToCanvas(canvasRef.current.toDataURL("image/png"), `MotionCollage · ${activeEditorScene?.title}`);
                              }
                            }}
                            className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium"
                          >
                            {tr("Send Frame", "إرسال إطار")}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Scene Trim, Character Motion & Typography Inspector */}
                  <div className="lg:col-span-4 space-y-3 text-xs">
                    {activeEditorScene && (
                      <div className="p-4 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 space-y-3">
                        <div className="font-bold text-sm">
                          {tr("Motion Trim & Staging", "التوقيت والتحريك")} · #{activeEditorScene.sceneNumber}
                        </div>
                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="text-[10px] text-slate-500 block">
                              {tr("Trim Duration", "قص المدة")}: {activeEditorScene.durationSec}s
                            </label>
                            <input
                              type="range"
                              min={2}
                              max={25}
                              step={0.5}
                              value={activeEditorScene.durationSec}
                              onChange={(e) => {
                                const v = Number(e.target.value);
                                updateScenesWithHistory((prev) =>
                                  prev.map((x) => (x.id === activeEditorScene.id ? { ...x, durationSec: v } : x))
                                );
                              }}
                              className="w-full"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-slate-500 block">
                              {tr("Char X", "موقع الشخصية")}: {Math.round(activeEditorScene.charPosX * 100)}%
                            </label>
                            <input
                              type="range"
                              min={0.15}
                              max={0.85}
                              step={0.02}
                              value={activeEditorScene.charPosX}
                              onChange={(e) => {
                                const v = Number(e.target.value);
                                updateScenesWithHistory((prev) =>
                                  prev.map((x) => (x.id === activeEditorScene.id ? { ...x, charPosX: v } : x))
                                );
                              }}
                              className="w-full"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-500 block">{tr("Kinetic Headline Overlay", "النص الحركي")}</label>
                          <input
                            type="text"
                            value={activeEditorScene.overlayText}
                            onChange={(e) => {
                              const v = e.target.value;
                              updateScenesWithHistory((prev) =>
                                prev.map((x) => (x.id === activeEditorScene.id ? { ...x, overlayText: v } : x))
                              );
                            }}
                            className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-500 block">{tr("Subtitle / Dialogue Edit", "تعديل الترجمة والحوار")}</label>
                          <textarea
                            rows={2}
                            value={activeEditorScene.dialogue}
                            onChange={(e) => {
                              const v = e.target.value;
                              updateScenesWithHistory((prev) =>
                                prev.map((x) => (x.id === activeEditorScene.id ? { ...x, dialogue: v } : x))
                              );
                            }}
                            className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => setActiveTab("export_center")}
                          className="w-full py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-600 text-white font-bold"
                        >
                          {tr("Open Export Center", "الانتقال إلى التصدير")}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* 7-Track Professional Timeline (Drag & Drop Reorderable Video Track) */}
                <div className="p-3.5 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs overflow-x-auto">
                  <div className="font-bold flex items-center justify-between pb-1">
                    <span>{tr("7-Track Motion Timeline (Drag scenes to reorder)", "الخط الزمني (اسحب المشاهد لإعادة الترتيب)")}</span>
                    <span className="text-[11px] text-slate-500">{tr("Auto-save active", "حفظ تلقائي")}</span>
                  </div>

                  {/* Track 1: Video Scenes (Drag-Drop) */}
                  <div className="flex items-center gap-2 min-w-[660px]">
                    <span className="w-28 shrink-0 text-[11px] font-semibold text-slate-500">1. Video</span>
                    <div className="flex-1 flex gap-1">
                      {project.scenes.map((sc, i) => (
                        <button
                          key={sc.id}
                          type="button"
                          draggable
                          onDragStart={() => setDragSceneIdx(i)}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={() => {
                            if (dragSceneIdx === null || dragSceneIdx === i) return;
                            const from = dragSceneIdx;
                            setDragSceneIdx(null);
                            updateScenesWithHistory((prev) => {
                              const copy = [...prev];
                              const [moved] = copy.splice(from, 1);
                              copy.splice(i, 0, moved);
                              return copy;
                            });
                          }}
                          onClick={() => jumpToScene(i)}
                          style={{ flexGrow: Math.max(1, sc.durationSec) }}
                          className={`px-2 py-1.5 rounded border text-start truncate ${
                            i === selectedSceneIdx
                              ? "border-cyan-500 bg-cyan-600 text-white font-bold"
                              : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                          }`}
                        >
                          <span className="truncate">#{i + 1} {sc.title} ({sc.durationSec}s)</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Track 2: Cutouts & Images */}
                  <div className="flex items-center gap-2 min-w-[660px]">
                    <span className="w-28 shrink-0 text-[11px] font-semibold text-slate-500">2. Collage / Img</span>
                    <div className="flex-1 flex gap-1">
                      {project.scenes.map((sc) => (
                        <div
                          key={sc.id}
                          style={{ flexGrow: Math.max(1, sc.durationSec) }}
                          className="px-2 py-1 rounded border border-purple-500/30 bg-purple-500/10 text-[10px] truncate"
                        >
                          {sc.customImageDataUrl ? "Photo Layer" : project.styleId}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Track 3: Character Rig */}
                  <div className="flex items-center gap-2 min-w-[660px]">
                    <span className="w-28 shrink-0 text-[11px] font-semibold text-slate-500">3. Characters</span>
                    <div className="flex-1 flex gap-1">
                      {project.scenes.map((sc) => (
                        <div
                          key={sc.id}
                          style={{ flexGrow: Math.max(1, sc.durationSec) }}
                          className="px-2 py-1 rounded border border-sky-500/30 bg-sky-500/10 text-[10px] truncate"
                        >
                          {sc.speakerName} · {sc.action}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Track 4: Voiceover */}
                  <div className="flex items-center gap-2 min-w-[660px]">
                    <span className="w-28 shrink-0 text-[11px] font-semibold text-slate-500">4. Voice-Over</span>
                    <div className="flex-1 flex gap-1">
                      {project.scenes.map((sc) => (
                        <div
                          key={sc.id}
                          style={{ flexGrow: Math.max(1, sc.durationSec) }}
                          className={`px-2 py-1 rounded border text-[10px] truncate ${
                            ttsBuffers[sc.id]
                              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-500"
                              : "border-slate-200 dark:border-slate-800 text-slate-400"
                          }`}
                        >
                          {ttsBuffers[sc.id] ? "Synced Voice" : "Pending TTS"}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Track 5: Music */}
                  <div className="flex items-center gap-2 min-w-[660px]">
                    <span className="w-28 shrink-0 text-[11px] font-semibold text-slate-500">5. Music Track</span>
                    <div className="flex-1 px-3 py-1 rounded border border-indigo-500/30 bg-indigo-500/10 text-[10px]">
                      {externalAudioName || `BGM · ${project.bgmSettings.mood} (${Math.round(project.bgmSettings.volume * 100)}%)`}
                    </div>
                  </div>

                  {/* Track 6: Subtitles */}
                  <div className="flex items-center gap-2 min-w-[660px]">
                    <span className="w-28 shrink-0 text-[11px] font-semibold text-slate-500">6. Subtitles</span>
                    <div className="flex-1 flex gap-1">
                      {project.scenes.map((sc) => (
                        <div
                          key={sc.id}
                          style={{ flexGrow: Math.max(1, sc.durationSec) }}
                          className="px-2 py-1 rounded border border-amber-500/30 bg-amber-500/10 text-[10px] truncate"
                        >
                          {sc.dialogue || sc.narration}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Track 7: SFX */}
                  <div className="flex items-center gap-2 min-w-[660px]">
                    <span className="w-28 shrink-0 text-[11px] font-semibold text-slate-500">7. Sound FX</span>
                    <div className="flex-1 flex gap-1">
                      {project.scenes.map((sc) => (
                        <div
                          key={sc.id}
                          style={{ flexGrow: Math.max(1, sc.durationSec) }}
                          className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 text-[10px] truncate"
                        >
                          {sc.sfx || "ambient"}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 9. EXPORT CENTER */}
            {activeTab === "export_center" && (
              <div className="max-w-5xl mx-auto space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">{tr("FFmpeg Video & Production Export Center", "مركز التصدير والريندر الحقيقي")}</h2>
                    <p className="text-xs text-slate-500">
                      {tr("Real frame-by-frame canvas capture mixed with neural voiceovers and server-side FFmpeg encoding.", "تصيير فعلي للإطارات مع مزج الأصوات والتحويل عبر FFmpeg.")}
                    </p>
                  </div>
                  {exportProgress && (
                    <div className="flex items-center gap-2 text-xs font-mono text-cyan-500 font-bold">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{exportProgress}</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                  {(
                    [
                      { id: "mp4", title: "Final Video (MP4)", sub: `H.264 AAC · ${targetRes.w}×${targetRes.h}` },
                      { id: "webm", title: "WebM Video", sub: "VP9 + Opus Direct Recording" },
                      { id: "mp3", title: "Separate Audio (MP3)", sub: "192kbps Mixed Voice + BGM + SFX" },
                      { id: "srt", title: "Subtitles (SRT)", sub: "Timecoded Multi-Language Captions" },
                      { id: "vtt", title: "Web Subtitles (VTT)", sub: "HTML5 Track Subtitles" },
                      { id: "storyboard_pdf", title: "Storyboard PDF", sub: "Printable Director Sheet" },
                      { id: "scene_pngs", title: "Scene Frames (ZIP)", sub: `${project.scenes.length} High-Res PNGs` },
                      { id: "gif", title: "Animated GIF", sub: "Palette-Optimized Loop" },
                      { id: "project_json", title: "Project Package (JSON)", sub: "Full Re-importable State" },
                    ] as Array<{ id: ExportFileFormat; title: string; sub: string }>
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      disabled={Boolean(exportProgress)}
                      onClick={() => void handleExport(item.id)}
                      className="p-4 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 hover:border-cyan-500 text-start space-y-1 transition-colors disabled:opacity-50"
                    >
                      <div className="font-bold text-sm">{item.title}</div>
                      <div className="text-[11px] text-slate-500">{item.sub}</div>
                    </button>
                  ))}
                </div>

                {lastExportUrl && (
                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 font-semibold text-emerald-600 dark:text-emerald-300">
                      <Share2 className="w-4 h-4" />
                      <span>{tr("Rendered Asset Ready:", "الملف المصدّر جاهز:")} {lastExportUrl.filename}</span>
                    </div>
                    <a
                      href={lastExportUrl.url}
                      download={lastExportUrl.filename}
                      className="px-3 py-1.5 rounded-md bg-emerald-600 text-white font-bold"
                    >
                      {tr("Download Again", "تحميل مجدداً")}
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* 10. MY PROJECTS */}
            {activeTab === "my_projects" && (
              <div className="max-w-5xl mx-auto space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold">{tr("My Saved Projects", "مشاريعي المحفوظة")}</h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const fresh = createStarterStoryMotionProject(project.storyLang);
                        setProject({ ...fresh, id: `proj_${Date.now()}`, sources: [] });
                        setTtsBuffers({});
                        setActiveTab("import_sources");
                      }}
                      className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                    >
                      {tr("New Blank Project", "مشروع فارغ جديد")}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSaveProject()}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-cyan-600 text-white text-xs font-semibold"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{tr("Save Current", "حفظ الحالي")}</span>
                    </button>
                  </div>
                </div>

                {savedProjects.length === 0 ? (
                  <div className="p-8 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500">
                    {tr("No saved projects yet. Auto-save keeps your active session safe; click Save Current to archive.", "لا توجد مشاريع مؤرشفة بعد.")}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {savedProjects.map((sp) => (
                      <div
                        key={sp.id}
                        className="p-4 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold truncate">{sp.name}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {sp.scenes?.length || 0} {tr("scenes", "مشاهد")} · {sp.styleId} · {new Date(sp.updatedAt).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setProject(sp);
                              setTtsBuffers({});
                              setPlayheadSec(0);
                              setActiveTab("video_editor");
                            }}
                            className="px-2.5 py-1 rounded bg-cyan-600 text-white text-xs font-semibold"
                          >
                            {tr("Open", "فتح")}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setSavedProjects((prev) => [
                                { ...sp, id: `proj_${Date.now()}`, name: `${sp.name} (Copy)` },
                                ...prev,
                              ])
                            }
                            className="p-1.5 rounded border border-slate-200 dark:border-slate-700"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setSavedProjects((prev) => {
                                const next = prev.filter((x) => x.id !== sp.id);
                                try {
                                  localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(next));
                                } catch {
                                  // ignore
                                }
                                return next;
                              })
                            }
                            className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-rose-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </main>
        </div>

        {/* Printable Storyboard Overlay */}
        {showPrintableBoard && (
          <div className="fixed inset-0 z-[70] bg-slate-950/80 flex items-center justify-center p-4">
            <div className="bg-white text-slate-900 rounded-xl max-w-4xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
              <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between print:hidden">
                <span className="font-bold text-sm">{project.name} — Storyboard PDF</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-cyan-600 text-white text-xs font-bold"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print / Save as PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPrintableBoard(false)}
                    className="px-3 py-1.5 rounded-md border border-slate-300 text-xs font-semibold"
                  >
                    Close
                  </button>
                </div>
              </div>
              <div className="p-6 overflow-y-auto space-y-4">
                <div>
                  <h1 className="text-xl font-bold">{project.name}</h1>
                  <p className="text-xs text-slate-600">
                    {project.mainTopic} · {project.scenes.length} Scenes · {totalDurationSec}s
                  </p>
                </div>
                <div className="space-y-3">
                  {project.scenes.map((sc) => (
                    <div key={sc.id} className="p-3 rounded-lg border border-slate-200 text-xs space-y-1">
                      <div className="font-bold">
                        Scene {sc.sceneNumber}: {sc.title} ({sc.durationSec}s · {sc.cameraMovement})
                      </div>
                      <div><strong>Visual:</strong> {sc.visualDescription}</div>
                      <div><strong>Prompt:</strong> {sc.visualPrompt}</div>
                      <div><strong>{sc.speakerName}:</strong> {sc.dialogue}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
