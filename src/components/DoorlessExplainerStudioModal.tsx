import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  Code2,
  Download,
  FileText,
  Film,
  Globe2,
  Image as ImageIcon,
  Languages,
  Layers,
  Link2,
  Loader2,
  Mic,
  Pause,
  Play,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  Wand2,
  X,
  Youtube,
} from "lucide-react";
import {
  DOORLESS_FOLEY_CUES,
  DOORLESS_STATIONS,
  DOORLESS_STYLES,
  DoorlessFoleyCue,
  DoorlessStyleTemplate,
} from "../data/doorlessStylesCatalog";
import {
  DoorlessFoleyAudioEngine,
  ExplainerAspect,
  ExplainerBeat,
  ExplainerProject,
  HOOK_FORMULAS,
  HookFormulaId,
  ThumbnailLayoutId,
  VISUAL_STRUCTURES,
  VisualStructureId,
  buildExplainerSrt,
  buildStandaloneExplainerHtml,
  buildThumbnailSvg,
  createDefaultExplainerProject,
  hashString,
  inferVisualForStyle,
  renderExplainerFrame,
  runDualAspectReadCheck,
} from "../utils/doorlessExplainerEngine";
import {
  ImportedSourceItem,
  LanguageMeta,
  STORYMOTION_LANGUAGES,
  StoryMotionLangCode,
  VoiceProfileRole,
} from "../utils/storyMotionTypes";

interface DoorlessExplainerStudioModalProps {
  lang?: "ar" | "en";
  onClose: () => void;
  onCaptureFrame?: (dataUrl: string, title: string) => void;
}

type StudioTab = "catalog" | "director" | "stage" | "thumbnails" | "export";
type SourcePanelTab = "youtube" | "website" | "file" | "text";

const DURATION_PRESETS = [15, 30, 45, 60, 90, 120, 180] as const;

function computeExplainerDurationPlan(targetSec: number): {
  clampedSec: number;
  beatCount: number;
  secPerBeat: number;
} {
  const clampedSec = Math.max(10, Math.min(300, Math.round(targetSec || 45)));
  const beatCount =
    clampedSec <= 18
      ? 3
      : clampedSec <= 35
      ? 5
      : clampedSec <= 55
      ? 7
      : clampedSec <= 80
      ? 9
      : clampedSec <= 115
      ? 11
      : clampedSec <= 155
      ? 14
      : 16;
  const secPerBeat = Math.max(2.5, Math.round((clampedSec / beatCount) * 10) / 10);
  return { clampedSec, beatCount, secPerBeat };
}

function getUniqueVoices(meta: LanguageMeta): Array<{ voiceId: string; label: string; role: VoiceProfileRole }> {
  const seen = new Set<string>();
  const out: Array<{ voiceId: string; label: string; role: VoiceProfileRole }> = [];
  for (const [role, entry] of Object.entries(meta.voices) as Array<
    [VoiceProfileRole, { voiceId: string; label: string }]
  >) {
    if (!seen.has(entry.voiceId)) {
      seen.add(entry.voiceId);
      out.push({ voiceId: entry.voiceId, label: entry.label, role });
    }
  }
  return out;
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const idx = result.indexOf(",");
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

function hasArabicScript(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

function formatDurationBadge(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return rem === 0 ? `${m}m` : `${m}m ${rem}s`;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// Live mini-canvas thumbnail using each style's real palette and station visual structure
const StyleCardPreview: React.FC<{ style: DoorlessStyleTemplate }> = React.memo(({ style }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const tempProject: ExplainerProject = {
      id: `prev_${style.id}`,
      title: style.title,
      topic: style.tagline,
      lang: "en",
      styleId: style.id,
      aspect: "16:9",
      hookFormula: "price_paradox",
      seed: hashString(style.id),
      beats: [
        {
          id: "p1",
          title: style.demoTitle || style.title,
          caption: style.tagline.slice(0, 56),
          narration: style.tagline,
          durationSec: 4.5,
          visual: inferVisualForStyle(style, style.order),
          foley: "whoosh",
          metricBadge: `${String(style.order).padStart(2, "0")}`,
          accentNote: style.stationTitle,
        },
      ],
    };
    renderExplainerFrame(ctx, canvas.width, canvas.height, {
      project: tempProject,
      style,
      beat: tempProject.beats[0],
      beatIndex: 0,
      beatTimeSec: 3.1,
      totalTimeSec: 3.1,
      totalDurationSec: 4.5,
    });
  }, [style]);

  return (
    <canvas
      ref={ref}
      width={320}
      height={180}
      className="w-full aspect-video rounded-md border border-slate-700/70 block bg-[#060A13]"
    />
  );
});
StyleCardPreview.displayName = "StyleCardPreview";

export const DoorlessExplainerStudioModal: React.FC<DoorlessExplainerStudioModalProps> = ({
  lang = "en",
  onClose,
  onCaptureFrame,
}) => {
  const isAr = lang === "ar";
  const tr = useCallback((en: string, ar: string) => (isAr ? ar : en), [isAr]);

  const [activeTab, setActiveTab] = useState<StudioTab>("stage");
  const [selectedStation, setSelectedStation] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSafeGuides, setShowSafeGuides] = useState(false);

  const initialStyle = useMemo(
    () => DOORLESS_STYLES.find((s) => s.id === "vox-halftone") || DOORLESS_STYLES[0],
    []
  );

  const [project, setProject] = useState<ExplainerProject>(() =>
    createDefaultExplainerProject(initialStyle, isAr ? "ar" : "en")
  );
  const activeStyle = useMemo(
    () => DOORLESS_STYLES.find((s) => s.id === project.styleId) || initialStyle,
    [project.styleId, initialStyle]
  );

  // Director / Multi-Source Import state
  const [sourceTab, setSourceTab] = useState<SourcePanelTab>("youtube");
  const [topicInput, setTopicInput] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [youtubeMode, setYoutubeMode] = useState<"summary" | "complete">("complete");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [pasteTitle, setPasteTitle] = useState("");
  const [pasteText, setPasteText] = useState("");
  const [sources, setSources] = useState<ImportedSourceItem[]>([]);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  // Independent Language, Audio Language, Voice & Duration state
  const defaultLangCode: StoryMotionLangCode = isAr ? "ar_msa" : "en";
  const [scriptLang, setScriptLang] = useState<StoryMotionLangCode>(defaultLangCode);
  const [audioLang, setAudioLang] = useState<StoryMotionLangCode>(defaultLangCode);
  const [voiceId, setVoiceId] = useState<string>(() => {
    const meta = STORYMOTION_LANGUAGES.find((l) => l.code === defaultLangCode) || STORYMOTION_LANGUAGES[0];
    return meta.voices.pro_narrator.voiceId;
  });
  const [voiceRate, setVoiceRate] = useState(1.0);
  const [autoVoiceAfterBuild, setAutoVoiceAfterBuild] = useState(true);
  const [targetDurationSec, setTargetDurationSec] = useState<number>(45);
  const [voicePreviewBusy, setVoicePreviewBusy] = useState(false);

  const scriptLangMeta = useMemo(
    () => STORYMOTION_LANGUAGES.find((l) => l.code === scriptLang) || STORYMOTION_LANGUAGES[0],
    [scriptLang]
  );
  const audioLangMeta = useMemo(
    () => STORYMOTION_LANGUAGES.find((l) => l.code === audioLang) || STORYMOTION_LANGUAGES[0],
    [audioLang]
  );
  const availableVoices = useMemo(() => getUniqueVoices(audioLangMeta), [audioLangMeta]);
  const durationPlan = useMemo(() => computeExplainerDurationPlan(targetDurationSec), [targetDurationSec]);

  // Keep voiceId valid whenever audioLang changes
  useEffect(() => {
    if (!availableVoices.some((v) => v.voiceId === voiceId)) {
      setVoiceId(audioLangMeta.voices.pro_narrator.voiceId || availableVoices[0]?.voiceId || "");
    }
  }, [audioLangMeta, availableVoices, voiceId]);

  // Stage playback & Audio
  const [isPlaying, setIsPlaying] = useState(false);
  const [playheadSec, setPlayheadSec] = useState(0.9);
  const [selectedBeatIdx, setSelectedBeatIdx] = useState(0);
  const [ttsBuffers, setTtsBuffers] = useState<Record<string, AudioBuffer>>({});
  const [ttsBusy, setTtsBusy] = useState(false);
  const [exportBusy, setExportBusy] = useState("");
  const [bgmEnabled, setBgmEnabled] = useState(true);

  // Thumbnail Lab state
  const [thumbLayout, setThumbLayout] = useState<ThumbnailLayoutId>("editorial_stamp");
  const [thumbHeadline, setThumbHeadline] = useState(project.beats[0]?.title || activeStyle.title);
  const [thumbSubline, setThumbSubline] = useState(project.beats[0]?.caption || activeStyle.tagline.slice(0, 68));
  const [thumbBadge, setThumbBadge] = useState(isAr ? "تحليل عميق" : "DEEP EXPLAINER");

  const stageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioRef = useRef<DoorlessFoleyAudioEngine | null>(null);
  const lastBeatIdRef = useRef<string | null>(null);
  const ttsSigRef = useRef<Record<string, string>>({});

  const getAudio = useCallback(() => {
    if (!audioRef.current) audioRef.current = new DoorlessFoleyAudioEngine();
    return audioRef.current;
  }, []);

  useEffect(() => {
    return () => {
      audioRef.current?.stopVoice();
      audioRef.current?.stopBgm();
    };
  }, []);

  const totalDurationSec = useMemo(
    () => Math.max(1.5, project.beats.reduce((s, b) => s + Math.max(1.5, b.durationSec), 0)),
    [project.beats]
  );

  const readCheckItems = useMemo(
    () => runDualAspectReadCheck(project, activeStyle),
    [project, activeStyle]
  );

  const filteredStyles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DOORLESS_STYLES.filter((s) => {
      if (selectedStation !== "all" && s.station !== selectedStation) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.tagline.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.stationTitle.toLowerCase().includes(q) ||
        (s.benchmark || "").toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedStation]);

  // Compute active beat from playheadSec
  const activeSlice = useMemo(() => {
    let cursor = 0;
    for (let i = 0; i < project.beats.length; i++) {
      const dur = Math.max(1.5, project.beats[i].durationSec);
      if (playheadSec < cursor + dur || i === project.beats.length - 1) {
        return { index: i, beat: project.beats[i], beatTimeSec: Math.max(0, playheadSec - cursor) };
      }
      cursor += dur;
    }
    return { index: 0, beat: project.beats[0], beatTimeSec: 0 };
  }, [playheadSec, project.beats]);

  // Render live canvas frame whenever state or playhead changes
  useEffect(() => {
    const canvas = stageCanvasRef.current;
    if (!canvas || !activeSlice.beat) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    renderExplainerFrame(ctx, canvas.width, canvas.height, {
      project,
      style: activeStyle,
      beat: activeSlice.beat,
      beatIndex: activeSlice.index,
      beatTimeSec: activeSlice.beatTimeSec,
      totalTimeSec: playheadSec,
      totalDurationSec,
      showSafeGuides,
    });
  }, [project, activeStyle, activeSlice, playheadSec, totalDurationSec, showSafeGuides, activeTab]);

  // Playback RAF loop + Foley & Neural TTS trigger
  useEffect(() => {
    if (!isPlaying) {
      audioRef.current?.stopVoice();
      audioRef.current?.stopBgm();
      lastBeatIdRef.current = null;
      return;
    }
    if (bgmEnabled) getAudio().startBgm(activeStyle.bgm, 0.16);
    let raf = 0;
    let prev = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.1, (now - prev) / 1000);
      prev = now;
      setPlayheadSec((t) => {
        const next = t + dt;
        return next >= totalDurationSec ? 0 : next;
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      audioRef.current?.stopVoice();
      audioRef.current?.stopBgm();
    };
  }, [isPlaying, totalDurationSec, activeStyle.bgm, bgmEnabled, getAudio]);

  useEffect(() => {
    if (!isPlaying || !activeSlice.beat) return;
    if (lastBeatIdRef.current !== activeSlice.beat.id) {
      lastBeatIdRef.current = activeSlice.beat.id;
      setSelectedBeatIdx(activeSlice.index);
      getAudio().stopVoice();
      getAudio().playFoley(activeSlice.beat.foley, 0.5);
      const voiceBuf = ttsBuffers[activeSlice.beat.id];
      if (voiceBuf) getAudio().playDecodedBuffer(voiceBuf, 0.95);
    }
  }, [isPlaying, activeSlice, getAudio, ttsBuffers]);

  const applyStyleTemplate = (style: DoorlessStyleTemplate) => {
    setProject((prev) => ({
      ...prev,
      styleId: style.id,
      seed: hashString(style.id),
      beats: prev.beats.map((b, idx) => ({ ...b, visual: inferVisualForStyle(style, idx) })),
    }));
    setStatusMsg({
      kind: "ok",
      text: tr(`Applied style: ${style.title}`, `تم تطبيق الستايل: ${style.title}`),
    });
    setActiveTab("stage");
  };

  const applyHookFormula = (hookId: HookFormulaId) => {
    const hook = HOOK_FORMULAS.find((h) => h.id === hookId);
    if (!hook) return;
    setProject((prev) => ({
      ...prev,
      hookFormula: hookId,
      beats: prev.beats.map((b, i) =>
        i === 0
          ? {
              ...b,
              caption: isAr ? hook.templateAr : hook.templateEn,
              foley: hook.recommendedFoley,
              visual: hook.recommendedVisual,
            }
          : b
      ),
    }));
  };

  const makeBeatVoiceSig = useCallback(
    (text: string, langCode: StoryMotionLangCode, vId: string, rate: number) =>
      `${text.trim()}|${langCode}|${vId}|${rate.toFixed(2)}`,
    []
  );

  const resolveEffectiveVoice = useCallback(
    (text: string): { ttsLang: string; effectiveVoiceId: string } => {
      const textHasArabic = hasArabicScript(text);
      const voiceIsArabic = /^ar-/i.test(voiceId);
      if (textHasArabic && !voiceIsArabic) {
        return {
          ttsLang: "ar",
          effectiveVoiceId: audioLang === "ar_dz" ? "ar-DZ-IsmaelNeural" : "ar-SA-HamedNeural",
        };
      }
      return {
        ttsLang: audioLangMeta.ttsLangCode,
        effectiveVoiceId: voiceId || audioLangMeta.voices.pro_narrator.voiceId,
      };
    },
    [audioLang, audioLangMeta, voiceId]
  );

  const handleExtractYoutube = async (): Promise<ImportedSourceItem | null> => {
    const raw = youtubeUrl.trim();
    if (!raw) {
      setStatusMsg({
        kind: "error",
        text: tr("Paste a YouTube URL, Shorts link, or 11-character video ID.", "الصق رابط يوتيوب أو Shorts أو معرف الفيديو المكوّن من 11 رمزاً."),
      });
      return null;
    }
    setIsExtracting(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/storymotion/extract-source", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "youtube",
          youtubeUrl: raw,
          youtubeMode,
          preferredLang: scriptLangMeta.ttsLangCode,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "YouTube extraction failed");
      const item: ImportedSourceItem | undefined = json.items?.[0];
      if (!item) throw new Error(tr("No content returned from YouTube.", "لم يتم استخراج محتوى من يوتيوب."));
      setSources((prev) => [item, ...prev]);
      setYoutubeUrl("");
      setStatusMsg({
        kind: "ok",
        text: tr(`Imported YouTube: ${item.title}`, `تم استيراد فيديو يوتيوب: ${item.title}`),
      });
      return item;
    } catch (e) {
      setStatusMsg({
        kind: "error",
        text: e instanceof Error ? e.message : tr("Failed to extract YouTube video.", "تعذر استخراج محتوى الفيديو."),
      });
      return null;
    } finally {
      setIsExtracting(false);
    }
  };

  const handleExtractWebsite = async (): Promise<ImportedSourceItem | null> => {
    const raw = websiteUrl.trim();
    if (!raw) {
      setStatusMsg({
        kind: "error",
        text: tr("Enter a website or article URL first.", "أدخل رابط موقع أو مقال أولاً."),
      });
      return null;
    }
    setIsExtracting(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/storymotion/extract-source", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "website",
          websiteUrl: raw,
          includeSubpages: false,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Website extraction failed");
      const item: ImportedSourceItem | undefined = json.items?.[0];
      if (!item) throw new Error(tr("No readable text found on that URL.", "لم يتم العثور على نص قابل للقراءة في الرابط."));
      setSources((prev) => [item, ...prev]);
      setWebsiteUrl("");
      setStatusMsg({
        kind: "ok",
        text: tr(`Imported website: ${item.title}`, `تم استيراد المقال: ${item.title}`),
      });
      return item;
    } catch (e) {
      setStatusMsg({
        kind: "error",
        text: e instanceof Error ? e.message : tr("Failed to extract website.", "تعذر استخراج محتوى الموقع."),
      });
      return null;
    } finally {
      setIsExtracting(false);
    }
  };

  const handleUploadFiles = async (fileList: FileList | File[]) => {
    const filesArr = Array.from(fileList).slice(0, 10);
    if (filesArr.length === 0) return;
    setIsExtracting(true);
    setStatusMsg(null);
    try {
      const encoded = await Promise.all(
        filesArr.map(async (file) => ({
          name: file.name,
          mimeType: file.type || "application/octet-stream",
          base64: await readFileAsBase64(file),
        }))
      );
      const res = await fetch("/api/storymotion/extract-source", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "file", files: encoded }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "File extraction failed");
      const items: ImportedSourceItem[] = Array.isArray(json.items) ? json.items : [];
      if (items.length === 0) throw new Error(tr("Could not extract text from uploaded files.", "تعذر استخراج نص من الملفات المرفوعة."));
      setSources((prev) => [...items, ...prev]);
      setStatusMsg({
        kind: "ok",
        text: tr(`Imported ${items.length} file(s).`, `تم استيراد ${items.length} ملف/ملفات بنجاح.`),
      });
    } catch (e) {
      setStatusMsg({
        kind: "error",
        text: e instanceof Error ? e.message : tr("File upload failed.", "فشل رفع الملفات."),
      });
    } finally {
      setIsExtracting(false);
    }
  };

  const handleAddPasteSource = () => {
    const raw = pasteText.trim();
    if (!raw) {
      setStatusMsg({
        kind: "error",
        text: tr("Paste or type some text first.", "الصق أو اكتب نصاً أولاً."),
      });
      return;
    }
    const newItem: ImportedSourceItem = {
      id: `src_txt_${Date.now()}`,
      kind: "text",
      title: pasteTitle.trim() || raw.slice(0, 48) || tr("Pasted Notes", "نص ملصوق"),
      metaLabel: `Text · ${raw.length} chars`,
      rawText: raw.slice(0, 24000),
      detectedLang: hasArabicScript(raw) ? "ar" : "en",
      extractionMethod: "direct_text",
    };
    setSources((prev) => [newItem, ...prev]);
    setPasteTitle("");
    setPasteText("");
    setStatusMsg({
      kind: "ok",
      text: tr("Added pasted text source.", "تمت إضافة النص كمصدر."),
    });
  };

  const handlePreviewVoice = async () => {
    setVoicePreviewBusy(true);
    setStatusMsg(null);
    try {
      const sampleText =
        audioLang === "ar_dz"
          ? "مرحباً، هذا اختبار للصوت الجزائري في استوديو Explainer Video."
          : audioLang === "ar_msa"
          ? "مرحباً، هذا اختبار للصوت العربي الفصيح في استوديو Explainer Video."
          : audioLang === "fr"
          ? "Bonjour, ceci est un test de la voix neurale pour votre vidéo explicative."
          : audioLang === "es"
          ? "Hola, esta es una prueba de la voz neuronal para tu video explicativo."
          : audioLang === "de"
          ? "Hallo, dies ist ein Test der neuronalen Stimme für dein Erklärvideo."
          : audioLang === "tr"
          ? "Merhaba, bu açıklayıcı videonuz için nöral ses testidir."
          : "Hello, this is a live preview of your selected neural explainer voice.";
      const { ttsLang, effectiveVoiceId } = resolveEffectiveVoice(sampleText);
      const res = await fetch("/api/stickman/tts-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: sampleText,
          lang: ttsLang,
          voiceId: effectiveVoiceId,
          rate: voiceRate,
        }),
      });
      if (!res.ok) throw new Error(tr("Voice preview failed.", "تعذر تشغيل تجربة الصوت."));
      const data = await res.json();
      if (!data.audioBase64) throw new Error(tr("No preview audio returned.", "لم يرجع صوت للتجربة."));
      const binary = atob(data.audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const engine = getAudio();
      const buf = await engine.decodeAudio(bytes.buffer);
      if (buf) engine.playDecodedBuffer(buf, 0.95);
      setStatusMsg({
        kind: "ok",
        text: tr(`Previewing ${effectiveVoiceId}`, `معاينة الصوت: ${effectiveVoiceId}`),
      });
    } catch (e) {
      setStatusMsg({ kind: "error", text: e instanceof Error ? e.message : "Voice preview error" });
    } finally {
      setVoicePreviewBusy(false);
    }
  };

  const handleApplyDurationToExisting = () => {
    const { clampedSec } = computeExplainerDurationPlan(targetDurationSec);
    setProject((prev) => {
      if (prev.beats.length === 0) return prev;
      const per = Math.max(1.5, Math.round((clampedSec / prev.beats.length) * 10) / 10);
      const beats = prev.beats.map((b, i) => {
        if (i === prev.beats.length - 1) {
          const used = per * (prev.beats.length - 1);
          return { ...b, durationSec: Math.max(1.5, Math.round((clampedSec - used) * 10) / 10) };
        }
        return { ...b, durationSec: per };
      });
      return { ...prev, beats };
    });
    setStatusMsg({
      kind: "ok",
      text: tr(
        `Scaled ${project.beats.length} beats to ${formatDurationBadge(clampedSec)}.`,
        `تم ضبط مدة المشاهد الـ ${project.beats.length} لتساوي ${formatDurationBadge(clampedSec)}.`
      ),
    });
  };

  const handleGenerateVoices = async (
    beatsOverride?: ExplainerBeat[],
    forceRegenerate = false
  ): Promise<Record<string, AudioBuffer>> => {
    const targetBeats = beatsOverride || project.beats;
    setTtsBusy(true);
    setStatusMsg(null);
    const engine = getAudio();
    const map: Record<string, AudioBuffer> = beatsOverride ? {} : { ...ttsBuffers };
    const sigMap: Record<string, string> = beatsOverride ? {} : { ...ttsSigRef.current };
    let ok = 0;
    let skipped = 0;
    try {
      for (const b of targetBeats) {
        const text = (b.narration || b.caption || b.title).trim();
        if (!text) continue;
        const sig = makeBeatVoiceSig(text, audioLang, voiceId, voiceRate);
        if (!forceRegenerate && map[b.id] && sigMap[b.id] === sig) {
          skipped++;
          ok++;
          continue;
        }
        const { ttsLang, effectiveVoiceId } = resolveEffectiveVoice(text);
        const res = await fetch("/api/stickman/tts-sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text,
            voiceId: effectiveVoiceId,
            lang: ttsLang,
            rate: voiceRate,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.audioBase64) {
            const binary = atob(data.audioBase64);
            const bytes = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
            const buf = await engine.decodeAudio(bytes.buffer);
            if (buf) {
              map[b.id] = buf;
              sigMap[b.id] = sig;
              ok++;
            }
          }
        }
      }
      ttsSigRef.current = sigMap;
      setTtsBuffers(map);
      if (ok > 0) {
        setStatusMsg({
          kind: "ok",
          text: tr(
            `Audio (${audioLangMeta.nameEn}) synced for ${ok}/${targetBeats.length} beats${skipped === ok ? " (cached)" : ""}.`,
            `تمت مزامنة صوت (${audioLangMeta.nativeName}) لـ ${ok}/${targetBeats.length} مشاهد.`
          ),
        });
      } else {
        setStatusMsg({
          kind: "error",
          text: tr("Voice synthesis returned no audio.", "تعذر توليد الصوت حالياً."),
        });
      }
    } catch (e) {
      setStatusMsg({ kind: "error", text: e instanceof Error ? e.message : "TTS error" });
    } finally {
      setTtsBusy(false);
    }
    return map;
  };

  const handleBuildScriptFromSource = async () => {
    setIsAnalyzing(true);
    setStatusMsg(null);
    audioRef.current?.stopVoice();
    setIsPlaying(false);
    try {
      const gathered: ImportedSourceItem[] = [...sources];

      // Auto-extract pending inputs if user pasted URL or text and clicked Build directly
      if (youtubeUrl.trim()) {
        const ytItem = await handleExtractYoutube();
        if (ytItem) gathered.unshift(ytItem);
      }
      if (websiteUrl.trim()) {
        const webItem = await handleExtractWebsite();
        if (webItem) gathered.unshift(webItem);
      }
      if (pasteText.trim()) {
        const pItem: ImportedSourceItem = {
          id: `src_txt_${Date.now()}`,
          kind: "text",
          title: pasteTitle.trim() || pasteText.trim().slice(0, 48),
          metaLabel: `Text · ${pasteText.trim().length} chars`,
          rawText: pasteText.trim().slice(0, 24000),
          detectedLang: hasArabicScript(pasteText) ? "ar" : "en",
          extractionMethod: "direct_text",
        };
        gathered.unshift(pItem);
        setSources((prev) => [pItem, ...prev]);
        setPasteTitle("");
        setPasteText("");
      }

      const topic = topicInput.trim();
      const combinedParts = [
        topic ? `Main Topic / Focus: ${topic}` : "",
        ...gathered.map((s) => `${s.title}\n${s.rawText}`),
      ].filter(Boolean);
      const combinedText = combinedParts.join("\n\n").trim();

      if (!combinedText) {
        setStatusMsg({
          kind: "error",
          text: tr(
            "Add a YouTube link, website URL, uploaded file, pasted text, or topic first.",
            "أضف رابط يوتيوب أو موقعاً أو ملفاً أو نصاً ملصوقاً أو موضوعاً أولاً."
          ),
        });
        return;
      }

      const { clampedSec, beatCount, secPerBeat } = computeExplainerDurationPlan(targetDurationSec);

      const aiRes = await fetch("/api/storymotion/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          combinedText: combinedText.slice(0, 22000),
          outputLangName: scriptLangMeta.nameEn,
          storyLangName: scriptLangMeta.nameEn,
          narrationLangName: audioLangMeta.nameEn,
          dialogueLangName: scriptLangMeta.nameEn,
          subtitleLangName: scriptLangMeta.nameEn,
          storytellingMode: "educational",
          storyGenre: "documentary",
          styleName: activeStyle.title,
          sceneCount: beatCount,
          secPerScene: Math.max(4, secPerBeat),
          preserveTechTerms: true,
        }),
      });
      const aiJson = await aiRes.json();
      if (!aiRes.ok) throw new Error(aiJson.error || "Script analysis failed");

      const scenes: Array<{
        title?: string;
        overlayText?: string;
        narration?: string;
        dialogue?: string;
        visualDescription?: string;
      }> = Array.isArray(aiJson.scenes) ? aiJson.scenes.slice(0, Math.max(beatCount, 3)) : [];

      if (scenes.length === 0) {
        throw new Error(tr("AI returned zero scenes. Try adding more text.", "لم يُنشئ النموذج مشاهد. حاول إضافة نص أطول."));
      }

      const perExact = Math.max(1.5, Math.round((clampedSec / scenes.length) * 10) / 10);
      const extractedTitle = (
        aiJson.projectName ||
        topic ||
        gathered[0]?.title ||
        activeStyle.title
      ).slice(0, 64);

      const nextBeats: ExplainerBeat[] = scenes.map((sc, i) => {
        const beatDur =
          i === scenes.length - 1
            ? Math.max(1.5, Math.round((clampedSec - perExact * (scenes.length - 1)) * 10) / 10)
            : perExact;
        const captionText = (sc.overlayText || sc.dialogue || sc.visualDescription || sc.narration || "").trim();
        const narrationText = (sc.narration || sc.dialogue || sc.overlayText || sc.title || "").trim();
        return {
          id: `db_${Date.now()}_${i}`,
          title: (sc.title || `${extractedTitle} ${i + 1}`).slice(0, 56),
          caption: captionText.slice(0, 96),
          narration: narrationText.slice(0, 320),
          durationSec: beatDur,
          visual: inferVisualForStyle(activeStyle, i),
          foley: DOORLESS_FOLEY_CUES[i % DOORLESS_FOLEY_CUES.length],
          metricBadge: i === 0 ? "01 · HOOK" : String(i + 1).padStart(2, "0"),
          accentNote: activeStyle.stationTitle,
        };
      });

      // Clear stale voice buffers before updating project
      ttsSigRef.current = {};
      setTtsBuffers({});

      const canvasLang: "ar" | "en" = scriptLangMeta.rtl ? "ar" : "en";
      setProject((prev) => ({
        ...prev,
        title: extractedTitle,
        topic: (aiJson.mainTopic || topic || gathered[0]?.title || "").slice(0, 140),
        lang: canvasLang,
        beats: nextBeats,
      }));
      setThumbHeadline(nextBeats[0].title);
      setThumbSubline(nextBeats[0].caption);
      setPlayheadSec(0.5);
      setSelectedBeatIdx(0);
      setActiveTab("stage");

      if (autoVoiceAfterBuild) {
        setStatusMsg({
          kind: "ok",
          text: tr(
            `Built ${nextBeats.length} beats (${formatDurationBadge(clampedSec)}) in ${scriptLangMeta.nameEn}. Syncing ${audioLangMeta.nameEn} voice...`,
            `تم إنشاء ${nextBeats.length} مشاهد (${formatDurationBadge(clampedSec)}) بلغة ${scriptLangMeta.nativeName}. جاري توليد صوت ${audioLangMeta.nativeName}...`
          ),
        });
        await handleGenerateVoices(nextBeats, true);
      } else {
        setStatusMsg({
          kind: "ok",
          text: tr(
            `Built ${nextBeats.length} beats (${formatDurationBadge(clampedSec)}) in ${scriptLangMeta.nameEn}.`,
            `تم إنشاء ${nextBeats.length} مشاهد (${formatDurationBadge(clampedSec)}) بلغة ${scriptLangMeta.nativeName}.`
          ),
        });
      }
    } catch (e) {
      setStatusMsg({ kind: "error", text: e instanceof Error ? e.message : "Failed to build script" });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExportVideo = async (format: "mp4" | "webm") => {
    setIsPlaying(false);
    audioRef.current?.stopVoice();
    setExportBusy(tr("Syncing voiceover...", "جاري مزامنة الصوت..."));
    try {
      // Ensure every beat has a fresh audio buffer matching current audioLang/voiceId/narration
      const activeVoiceMap = await handleGenerateVoices(undefined, false);
      setExportBusy(tr(`Rendering ${format.toUpperCase()}...`, `جاري تصدير ${format.toUpperCase()}...`));

      const mixer = getAudio();
      const canvas = document.createElement("canvas");
      canvas.width = project.aspect === "9:16" ? 720 : 1280;
      canvas.height = project.aspect === "9:16" ? 1280 : 720;
      const ctx = canvas.getContext("2d")!;

      const cStream = canvas.captureStream(30);
      const aStream = mixer.getStream();
      const combined = new MediaStream([
        ...cStream.getVideoTracks(),
        ...(aStream ? aStream.getAudioTracks() : []),
      ]);
      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
        ? "video/webm;codecs=vp9,opus"
        : "video/webm";
      const rec = new MediaRecorder(combined, { mimeType, videoBitsPerSecond: 4_000_000 });
      const chunks: BlobPart[] = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      const done = new Promise<Blob>((resolve) => {
        rec.onstop = () => resolve(new Blob(chunks, { type: "video/webm" }));
      });
      rec.start(200);
      if (bgmEnabled) mixer.startBgm(activeStyle.bgm, 0.16);

      let cursor = 0;
      const fps = 30;
      for (let i = 0; i < project.beats.length; i++) {
        const b = project.beats[i];
        const dur = Math.max(1.5, b.durationSec);
        mixer.stopVoice();
        mixer.playFoley(b.foley, 0.5);
        const vb = activeVoiceMap[b.id];
        if (vb) mixer.playDecodedBuffer(vb, 0.95);
        const frames = Math.round(dur * fps);
        for (let f = 0; f < frames; f++) {
          const bt = f / fps;
          setExportBusy(`${format.toUpperCase()} · ${i + 1}/${project.beats.length}`);
          renderExplainerFrame(ctx, canvas.width, canvas.height, {
            project,
            style: activeStyle,
            beat: b,
            beatIndex: i,
            beatTimeSec: bt,
            totalTimeSec: cursor + bt,
            totalDurationSec,
          });
          await new Promise((r) => setTimeout(r, 1000 / fps));
        }
        cursor += dur;
      }

      mixer.stopVoice();
      mixer.stopBgm();
      rec.stop();
      const webmBlob = await done;
      const slug = (project.title || activeStyle.id).toLowerCase().replace(/[^a-z0-9]+/gi, "_").slice(0, 32) || "explainer";

      if (format === "webm") {
        downloadBlob(webmBlob, `${slug}.webm`);
      } else {
        setExportBusy(tr("Transcoding MP4 via FFmpeg...", "التحويل إلى MP4 عبر FFmpeg..."));
        const res = await fetch(
          `/api/storymotion/export-transcode?format=mp4&filename=${encodeURIComponent(slug)}`,
          { method: "POST", headers: { "Content-Type": "video/webm" }, body: webmBlob }
        );
        if (!res.ok) {
          const j = await res.json().catch(() => ({}));
          throw new Error(j.error || "FFmpeg MP4 export failed");
        }
        downloadBlob(await res.blob(), `${slug}.mp4`);
      }
      setStatusMsg({ kind: "ok", text: tr(`Downloaded ${slug}.${format}`, `تم تحميل ${slug}.${format}`) });
    } catch (e) {
      setStatusMsg({ kind: "error", text: e instanceof Error ? e.message : "Export failed" });
    } finally {
      setExportBusy("");
    }
  };

  const thumbSvg = useMemo(
    () =>
      buildThumbnailSvg({
        headline: thumbHeadline,
        subline: thumbSubline,
        badge: thumbBadge,
        style: activeStyle,
        layout: thumbLayout,
        isAr,
      }),
    [thumbHeadline, thumbSubline, thumbBadge, activeStyle, thumbLayout, isAr]
  );

  const handleDownloadThumbPng = () => {
    const img = new Image();
    const svgBlob = new Blob([thumbSvg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = 1280;
      c.height = 720;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(img, 0, 0, 1280, 720);
      c.toBlob((blob) => {
        if (blob) downloadBlob(blob, `${activeStyle.id}_thumbnail.png`);
        URL.revokeObjectURL(url);
      }, "image/png");
    };
    img.src = url;
  };

  const updateBeat = (idx: number, patch: Partial<ExplainerBeat>) => {
    setProject((prev) => ({
      ...prev,
      beats: prev.beats.map((b, i) => (i === idx ? { ...b, ...patch } : b)),
    }));
  };

  const stageW = project.aspect === "9:16" ? 720 : 1280;
  const stageH = project.aspect === "9:16" ? 1280 : 720;

  return (
    <div dir={isAr ? "rtl" : "ltr"} className="fixed inset-0 z-50 flex flex-col bg-[#060A13] text-slate-100 overflow-hidden">
      {/* Header */}
      <header className="h-14 shrink-0 px-4 border-b border-slate-800 bg-[#0A101F] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 flex items-center justify-center text-white shrink-0">
            <Film className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-bold tracking-tight">
              <span className="whitespace-nowrap">{tr("Explainer Video Studio", "استوديو Explainer Video")}</span>
              <span className="text-slate-500 hidden md:inline">·</span>
              <span className="text-xs font-medium text-emerald-300 hidden md:inline whitespace-nowrap tabular-nums">
                {DOORLESS_STYLES.length} {tr("Styles", "ستايل")} · {totalDurationSec.toFixed(1)}s
              </span>
            </div>
            <div className="text-[11px] text-slate-400 truncate max-w-[300px]">
              {activeStyle.title} ({activeStyle.stationTitle})
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("director")}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-teal-700/80 bg-teal-950/50 hover:bg-teal-900/60 text-teal-200 text-xs font-semibold whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{tr("Sources & Audio", "المصادر والصوت")}</span>
          </button>

          {/* Dual Aspect Switch */}
          <div className="flex items-center rounded-md border border-slate-700 overflow-hidden shrink-0">
            {(["16:9", "9:16"] as ExplainerAspect[]).map((asp) => (
              <button
                key={asp}
                type="button"
                onClick={() => setProject((p) => ({ ...p, aspect: asp }))}
                className={`px-2.5 py-1 text-[11px] font-bold tabular-nums whitespace-nowrap ${
                  project.aspect === asp ? "bg-teal-600 text-white" : "bg-slate-900 text-slate-300 hover:bg-slate-800"
                }`}
              >
                {asp}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={Boolean(exportBusy)}
            onClick={() => void handleExportVideo("mp4")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            {exportBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            <span>{exportBusy || tr("Export MP4", "تصدير MP4")}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md border border-slate-700 hover:bg-rose-950/60 hover:text-rose-300 shrink-0"
            title={tr("Close Studio", "إغلاق الاستوديو")}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {statusMsg && (
        <div
          className={`px-4 py-1.5 text-xs font-medium flex items-center justify-between border-b ${
            statusMsg.kind === "error"
              ? "bg-rose-950/70 text-rose-200 border-rose-900"
              : "bg-emerald-950/60 text-emerald-200 border-emerald-900"
          }`}
        >
          <span>{statusMsg.text}</span>
          <button type="button" onClick={() => setStatusMsg(null)} className="opacity-70 hover:opacity-100">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Body */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Sidebar Navigation */}
        <aside className="w-52 shrink-0 border-e border-slate-800 bg-[#0A101F]/90 p-2.5 flex flex-col gap-1 overflow-y-auto">
          {(
            [
              { id: "stage", icon: Play, label: tr("Stage & ReadCheck", "المسرح وفحص القراءة") },
              { id: "director", icon: Wand2, label: tr("Sources, Audio & Time", "المصادر والصوت والوقت") },
              { id: "catalog", icon: Layers, label: tr("133 Style Catalog", "كتالوج 133 ستايل") },
              { id: "thumbnails", icon: ImageIcon, label: tr("Thumbnail Lab", "مختبر الصور المصغّرة") },
              { id: "export", icon: Download, label: tr("Export & Code", "التصدير والكود") },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-start whitespace-nowrap transition-colors ${
                  active
                    ? "bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-sm"
                    : "text-slate-300 hover:bg-slate-800/80"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          <div className="mt-4 pt-3 border-t border-slate-800 px-2 space-y-2 text-[11px] text-slate-400">
            <div className="font-semibold text-slate-300">{tr("Active Palette", "الألوان النشطة")}</div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {activeStyle.palette.slice(0, 6).map((hex, i) => (
                <span
                  key={i}
                  title={hex}
                  className="w-5 h-5 rounded border border-white/20 shrink-0"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            {activeStyle.benchmark && (
              <div className="pt-1 leading-relaxed text-[10px] text-slate-400">
                {tr("Benchmark:", "المرجع:")} <strong className="text-slate-200">{activeStyle.benchmark}</strong>
              </div>
            )}
          </div>
        </aside>

        {/* Main Panel */}
        <main className="flex-1 min-w-0 overflow-y-auto p-5">
          {/* 1. STAGE & DUAL-ASPECT READCHECK */}
          {activeTab === "stage" && (
            <div className="max-w-6xl mx-auto grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-5">
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-800 bg-[#0A101F] p-4 flex flex-col items-center gap-3">
                  <div className={`w-full flex items-center justify-center ${project.aspect === "9:16" ? "max-h-[540px]" : ""}`}>
                    <canvas
                      ref={stageCanvasRef}
                      width={stageW}
                      height={stageH}
                      className={`rounded-lg border border-slate-700/80 shadow-2xl block ${
                        project.aspect === "9:16" ? "h-[480px] w-auto" : "w-full aspect-video"
                      }`}
                    />
                  </div>

                  {/* Transport Bar */}
                  <div className="w-full flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold whitespace-nowrap"
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{isPlaying ? tr("Pause", "إيقاف") : tr("Play", "تشغيل")}</span>
                    </button>

                    <input
                      type="range"
                      min={0}
                      max={totalDurationSec}
                      step={0.05}
                      value={Math.min(playheadSec, totalDurationSec)}
                      onChange={(e) => {
                        setIsPlaying(false);
                        setPlayheadSec(Number(e.target.value));
                      }}
                      className="flex-1 min-w-[140px] accent-teal-500"
                    />

                    <span className="text-xs font-mono text-slate-300 tabular-nums whitespace-nowrap">
                      {playheadSec.toFixed(1)}s / {totalDurationSec.toFixed(1)}s
                    </span>

                    <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={showSafeGuides}
                        onChange={(e) => setShowSafeGuides(e.target.checked)}
                      />
                      <span>{tr("Safe Margins", "هوامش الأمان")}</span>
                    </label>

                    <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={bgmEnabled}
                        onChange={(e) => setBgmEnabled(e.target.checked)}
                      />
                      <span>{tr("BGM", "موسيقى")}</span>
                    </label>
                  </div>

                  <div className="w-full flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setActiveTab("director")}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-teal-700/80 hover:bg-teal-600 text-white text-xs font-semibold whitespace-nowrap"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                        <span>{tr("Import Source", "إضافة مصدر خارجي")}</span>
                      </button>

                      <button
                        type="button"
                        disabled={ttsBusy}
                        onClick={() => void handleGenerateVoices(undefined, true)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold disabled:opacity-60 whitespace-nowrap"
                      >
                        {ttsBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mic className="w-3.5 h-3.5" />}
                        <span>
                          {tr("Sync Voice", "توليد الصوت")} ({audioLangMeta.nativeName})
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => getAudio().playFoley(activeSlice.beat?.foley || "whoosh", 0.65)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-700 hover:bg-slate-800 text-xs whitespace-nowrap"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                        <span>{tr("Test Foley:", "اختبر المؤثر:")} {activeSlice.beat?.foley}</span>
                      </button>
                    </div>

                    {onCaptureFrame && (
                      <button
                        type="button"
                        onClick={() => {
                          const c = stageCanvasRef.current;
                          if (c) onCaptureFrame(c.toDataURL("image/png"), activeStyle.title);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-700 hover:bg-slate-800 text-xs whitespace-nowrap"
                      >
                        <Camera className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{tr("Send Frame to Canvas", "إرسال الإطار للوحة")}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Beat Timeline Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {project.beats.map((b, i) => {
                    const active = activeSlice.index === i;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          let off = 0;
                          for (let k = 0; k < i; k++) off += Math.max(1.5, project.beats[k].durationSec);
                          audioRef.current?.stopVoice();
                          setPlayheadSec(off + 0.8);
                          setSelectedBeatIdx(i);
                        }}
                        className={`p-2.5 rounded-lg border text-start transition-colors ${
                          active
                            ? "border-teal-400 bg-teal-950/50 text-white"
                            : "border-slate-800 bg-[#0A101F] text-slate-300 hover:border-slate-600"
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                          <span>#{i + 1}</span>
                          <span className="tabular-nums">{b.durationSec.toFixed(1)}s</span>
                        </div>
                        <div className="text-xs font-semibold truncate mt-1">{b.title}</div>
                        <div className="text-[10px] text-teal-300 truncate mt-0.5">{b.visual}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dual-Aspect ReadCheck QA Sidebar */}
              <div className="rounded-xl border border-slate-800 bg-[#0A101F] p-4 space-y-3 h-fit">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <h2 className="text-sm font-bold">{tr("Dual-Aspect ReadCheck QA", "فحص الجودة (16:9 + 9:16)")}</h2>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {tr(
                    "Automatic contrast, pacing, hook timing, and safe-margin verification for both landscape and vertical outputs.",
                    "فحص تلقائي للتباين، إيقاع المشاهد، خطاف البداية، والهوامش الآمنة للعرض الأفقي والعمودي."
                  )}
                </p>
                <div className="space-y-2">
                  {readCheckItems.map((item) => (
                    <div
                      key={item.id}
                      className={`p-2.5 rounded-lg border text-xs ${
                        item.status === "pass"
                          ? "border-emerald-900/70 bg-emerald-950/25"
                          : "border-amber-800/70 bg-amber-950/25"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-semibold">
                        <span className="flex items-center gap-1.5">
                          {item.status === "pass" ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          )}
                          <span>{isAr ? item.labelAr : item.labelEn}</span>
                        </span>
                        <span className="text-[10px] font-mono uppercase text-slate-400">{item.aspect}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">{isAr ? item.detailAr : item.detailEn}</div>
                    </div>
                  ))}
                </div>

                {/* 14-Cue Foley Pad */}
                <div className="pt-3 border-t border-slate-800 space-y-2">
                  <div className="text-xs font-bold text-slate-200">{tr("14 Procedural Foley Cues", "14 مؤثراً صوتياً فورياً")}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {DOORLESS_FOLEY_CUES.map((cue) => (
                      <button
                        key={cue}
                        type="button"
                        onClick={() => getAudio().playFoley(cue, 0.55)}
                        className="px-2 py-1 rounded bg-slate-900 border border-slate-700 hover:border-teal-400 text-[10px] font-mono text-slate-300 hover:text-white"
                      >
                        {cue}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. 133-STYLE CATALOG */}
          {activeTab === "catalog" && (
            <div className="max-w-7xl mx-auto space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">{tr("133 Deterministic Explainer Templates", "كتالوج 133 ستايل حتمي")}</h2>
                  <p className="text-xs text-slate-400">
                    {tr(
                      "Imported directly from doorlessai/explainer-video across 8 stations.",
                      "مستوردة بالكامل من مستودع doorlessai/explainer-video عبر 8 محطات إنتاج."
                    )}
                  </p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={tr("Search 133 styles or channels...", "ابحث في 133 ستايل...")}
                    className="w-full ps-9 pe-3 py-2 rounded-lg bg-[#0A101F] border border-slate-700 text-xs focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* 8 Station Filter Tabs */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedStation("all")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    selectedStation === "all" ? "bg-teal-600 text-white" : "bg-[#0A101F] border border-slate-800 text-slate-300 hover:border-slate-600"
                  }`}
                >
                  {tr("All Stations", "كل المحطات")} ({DOORLESS_STATIONS.reduce((a, b) => a + b.count, 0)})
                </button>
                {DOORLESS_STATIONS.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setSelectedStation(st.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                      selectedStation === st.id ? "bg-teal-600 text-white" : "bg-[#0A101F] border border-slate-800 text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    {st.title} ({st.count})
                  </button>
                ))}
              </div>

              {/* Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredStyles.map((st) => {
                  const isActive = st.id === activeStyle.id;
                  return (
                    <div
                      key={st.id}
                      className={`rounded-xl border p-3 bg-[#0A101F] flex flex-col gap-2.5 transition-colors ${
                        isActive ? "border-teal-400" : "border-slate-800 hover:border-slate-600"
                      }`}
                    >
                      <StyleCardPreview style={st} />
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">{st.title}</div>
                          <div className="text-[10px] text-slate-400 truncate">{st.stationTitle}</div>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500 shrink-0">#{st.order}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 line-clamp-2 flex-1">{st.tagline}</p>
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-1">
                          {st.palette.slice(0, 4).map((hex, i) => (
                            <span key={i} className="w-3.5 h-3.5 rounded-sm border border-white/15" style={{ backgroundColor: hex }} />
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => applyStyleTemplate(st)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap ${
                            isActive ? "bg-emerald-600 text-white" : "bg-teal-600 hover:bg-teal-500 text-white"
                          }`}
                        >
                          {isActive ? tr("Active", "مفعّل") : tr("Use Style", "استخدام")}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. DIRECTOR: EXTERNAL SOURCES, LANGUAGE/AUDIO, DURATION & HOOKS */}
          {activeTab === "director" && (
            <div className="max-w-5xl mx-auto space-y-5">
              {/* External Sources Importer */}
              <div className="rounded-xl border border-slate-800 bg-[#0A101F] p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    <Sparkles className="w-4 h-4 text-teal-400" />
                    <span>{tr("External Sources (Combine YouTube, Files, Web & Text)", "المصادر الخارجية (دمج يوتيوب، ملفات، مواقع، أو لصق نص)")}</span>
                  </div>
                  <span className="text-[11px] font-mono text-teal-300">
                    {sources.length} {tr("source(s) ready", "مصدر جاهز")}
                  </span>
                </div>

                {/* Source Kind Selector */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: "youtube", icon: Youtube, label: tr("YouTube URL", "رابط يوتيوب") },
                      { id: "file", icon: Upload, label: tr("Upload Files", "رفع ملفات") },
                      { id: "website", icon: Globe2, label: tr("Website URL", "رابط موقع/مقال") },
                      { id: "text", icon: FileText, label: tr("Paste Text", "لصق نص مباشر") },
                    ] as const
                  ).map((st) => {
                    const Icon = st.icon;
                    const active = sourceTab === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setSourceTab(st.id)}
                        className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                          active
                            ? "border-teal-400 bg-teal-950/60 text-white"
                            : "border-slate-800 bg-[#060A13] text-slate-300 hover:border-slate-600"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{st.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* YouTube Source Panel */}
                {sourceTab === "youtube" && (
                  <div className="space-y-2.5 p-3 rounded-lg bg-[#060A13] border border-slate-800">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={youtubeUrl}
                        onChange={(e) => setYoutubeUrl(e.target.value)}
                        placeholder={tr(
                          "Paste youtube.com/watch?v=..., youtu.be/..., Shorts, studio URL, or 11-char ID",
                          "الصق رابط يوتيوب، Shorts، رابط مشاركة، أو معرف الفيديو (11 رمزاً)"
                        )}
                        className="flex-1 px-3 py-2 rounded-lg bg-[#0A101F] border border-slate-700 text-xs"
                      />
                      <select
                        value={youtubeMode}
                        onChange={(e) => setYoutubeMode(e.target.value as "summary" | "complete")}
                        className="px-2.5 py-2 rounded-lg bg-[#0A101F] border border-slate-700 text-xs"
                      >
                        <option value="complete">{tr("Full Transcript", "تفريغ كامل")}</option>
                        <option value="summary">{tr("Summary Mode", "ملخص سريع")}</option>
                      </select>
                      <button
                        type="button"
                        disabled={isExtracting}
                        onClick={() => void handleExtractYoutube()}
                        className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold disabled:opacity-60 whitespace-nowrap"
                      >
                        {isExtracting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Youtube className="w-3.5 h-3.5" />}
                        <span>{tr("Extract", "استخراج")}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* File Upload Panel */}
                {sourceTab === "file" && (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingFiles(true);
                    }}
                    onDragLeave={() => setIsDraggingFiles(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingFiles(false);
                      if (e.dataTransfer.files?.length) void handleUploadFiles(e.dataTransfer.files);
                    }}
                    className={`p-5 rounded-lg border-2 border-dashed text-center space-y-2 transition-colors ${
                      isDraggingFiles ? "border-teal-400 bg-teal-950/30" : "border-slate-700 bg-[#060A13]"
                    }`}
                  >
                    <Upload className="w-6 h-6 text-teal-400 mx-auto" />
                    <div className="text-xs font-semibold text-slate-200">
                      {tr(
                        "Drag & drop PDF, DOCX, PPTX, TXT, CSV, XLSX, SRT/VTT, MP3/WAV, or images",
                        "اسحب وأفلت ملفات PDF أو DOCX أو PPTX أو TXT أو CSV أو XLSX أو ترجمة أو صوت أو صور"
                      )}
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.csv,.xlsx,.html,.srt,.vtt,.mp3,.wav,.png,.jpg,.jpeg,.webp"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.length) void handleUploadFiles(e.target.files);
                        e.target.value = "";
                      }}
                    />
                    <button
                      type="button"
                      disabled={isExtracting}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold disabled:opacity-60"
                    >
                      {isExtracting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                      <span>{tr("Choose Files", "اختيار ملفات")}</span>
                    </button>
                  </div>
                )}

                {/* Website Source Panel */}
                {sourceTab === "website" && (
                  <div className="flex flex-col sm:flex-row gap-2 p-3 rounded-lg bg-[#060A13] border border-slate-800">
                    <input
                      type="text"
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      placeholder={tr("Paste article or webpage URL (https://...)", "الصق رابط مقال أو صفحة ويب (https://...)")}
                      className="flex-1 px-3 py-2 rounded-lg bg-[#0A101F] border border-slate-700 text-xs"
                    />
                    <button
                      type="button"
                      disabled={isExtracting}
                      onClick={() => void handleExtractWebsite()}
                      className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold disabled:opacity-60 whitespace-nowrap"
                    >
                      {isExtracting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Globe2 className="w-3.5 h-3.5" />}
                      <span>{tr("Extract Page", "استخراج الصفحة")}</span>
                    </button>
                  </div>
                )}

                {/* Direct Paste Text Panel */}
                {sourceTab === "text" && (
                  <div className="space-y-2 p-3 rounded-lg bg-[#060A13] border border-slate-800">
                    <input
                      type="text"
                      value={pasteTitle}
                      onChange={(e) => setPasteTitle(e.target.value)}
                      placeholder={tr("Optional title for these notes", "عنوان اختياري للنص")}
                      className="w-full px-3 py-2 rounded-lg bg-[#0A101F] border border-slate-700 text-xs"
                    />
                    <textarea
                      rows={4}
                      value={pasteText}
                      onChange={(e) => setPasteText(e.target.value)}
                      placeholder={tr(
                        "Paste an article, script, transcript, lesson, or your own notes...",
                        "الصق هنا مقالاً، نصاً تعليمياً، سكريبت، تفريغ صوتي، أو ملاحظاتك..."
                      )}
                      className="w-full px-3 py-2 rounded-lg bg-[#0A101F] border border-slate-700 text-xs resize-y"
                    />
                    <button
                      type="button"
                      onClick={handleAddPasteSource}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{tr("Add Text Source", "إضافة النص كمصدر")}</span>
                    </button>
                  </div>
                )}

                {/* Optional Topic / Focus Input */}
                <input
                  type="text"
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  placeholder={tr(
                    "Optional topic / creative angle (or leave blank to adapt imported sources directly)",
                    "الموضوع أو زاوية المعالجة (اختياري — أو اتركه فارغاً للاعتماد المباشر على المصادر)"
                  )}
                  className="w-full px-3 py-2 rounded-lg bg-[#060A13] border border-slate-700 text-xs"
                />

                {/* Imported Sources List */}
                {sources.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>{tr("Imported Sources Queue", "قائمة المصادر المدمجة")}</span>
                      <button
                        type="button"
                        onClick={() => setSources([])}
                        className="text-rose-400 hover:text-rose-300"
                      >
                        {tr("Clear all", "مسح الكل")}
                      </button>
                    </div>
                    <div className="space-y-1.5 max-h-40 overflow-y-auto">
                      {sources.map((src) => (
                        <div
                          key={src.id}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#060A13] border border-slate-800 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 font-semibold">
                              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-800 text-teal-300 shrink-0">
                                {src.kind}
                              </span>
                              <span className="truncate">{src.title}</span>
                            </div>
                            <div className="text-[10px] text-slate-400 truncate mt-0.5">{src.metaLabel}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSources((prev) => prev.filter((item) => item.id !== src.id))}
                            className="p-1 text-slate-400 hover:text-rose-400 shrink-0"
                            title={tr("Remove source", "إزالة المصدر")}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Language, Audio Language, Voice & Target Duration Panel */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Independent Script Language & Audio Voice Controls */}
                <div className="rounded-xl border border-slate-800 bg-[#0A101F] p-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-sm">
                      <Languages className="w-4 h-4 text-indigo-400" />
                      <span>{tr("Script & Audio Languages", "لغة الفيديو ولغة الصوت")}</span>
                    </div>
                    {scriptLang !== audioLang && (
                      <button
                        type="button"
                        onClick={() => setAudioLang(scriptLang)}
                        className="text-[11px] text-teal-300 hover:underline"
                      >
                        {tr("Match Audio to Script", "مطابقة الصوت مع اللغة")}
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="space-y-1">
                      <span className="text-slate-400 block">{tr("On-Screen / Script Language", "لغة الفيديو والنصوص")}</span>
                      <select
                        value={scriptLang}
                        onChange={(e) => setScriptLang(e.target.value as StoryMotionLangCode)}
                        className="w-full px-2.5 py-2 rounded-lg bg-[#060A13] border border-slate-700"
                      >
                        {STORYMOTION_LANGUAGES.map((l) => (
                          <option key={l.code} value={l.code}>
                            {l.nativeName} ({l.nameEn})
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="space-y-1">
                      <span className="text-slate-400 block">{tr("Audio / Voiceover Language", "لغة الصوت والتعليق الصوتي")}</span>
                      <select
                        value={audioLang}
                        onChange={(e) => setAudioLang(e.target.value as StoryMotionLangCode)}
                        className="w-full px-2.5 py-2 rounded-lg bg-[#060A13] border border-slate-700"
                      >
                        {STORYMOTION_LANGUAGES.map((l) => (
                          <option key={l.code} value={l.code}>
                            {l.nativeName} ({l.nameEn})
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2 items-end">
                    <label className="space-y-1">
                      <span className="text-slate-400 block">{tr("Neural Voice", "المعلّق الصوتي")}</span>
                      <select
                        value={voiceId}
                        onChange={(e) => setVoiceId(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-lg bg-[#060A13] border border-slate-700"
                      >
                        {availableVoices.map((v) => (
                          <option key={v.voiceId} value={v.voiceId}>
                            {v.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      disabled={voicePreviewBusy}
                      onClick={() => void handlePreviewVoice()}
                      className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold disabled:opacity-60 whitespace-nowrap"
                    >
                      {voicePreviewBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mic className="w-3.5 h-3.5" />}
                      <span>{tr("Test Voice", "تجربة الصوت")}</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <label className="flex items-center gap-2 flex-1">
                      <span className="text-slate-400 whitespace-nowrap">{tr("Speed:", "السرعة:")}</span>
                      <input
                        type="range"
                        min={0.85}
                        max={1.25}
                        step={0.05}
                        value={voiceRate}
                        onChange={(e) => setVoiceRate(Number(e.target.value))}
                        className="flex-1 accent-indigo-500"
                      />
                      <span className="font-mono tabular-nums text-slate-200 w-10 text-end">{voiceRate.toFixed(2)}x</span>
                    </label>
                  </div>

                  <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoVoiceAfterBuild}
                      onChange={(e) => setAutoVoiceAfterBuild(e.target.checked)}
                    />
                    <span>{tr("Auto-generate Neural voice right after script creation", "توليد الصوت تلقائياً فور بناء السيناريو")}</span>
                  </label>
                </div>

                {/* Target Duration Selector */}
                <div className="rounded-xl border border-slate-800 bg-[#0A101F] p-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-sm">
                      <Clock className="w-4 h-4 text-emerald-400" />
                      <span>{tr("Video Duration", "اختيار وقت الفيديو")}</span>
                    </div>
                    <span className="font-mono text-emerald-300 font-bold tabular-nums">
                      {formatDurationBadge(durationPlan.clampedSec)}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {DURATION_PRESETS.map((sec) => {
                      const active = Math.round(targetDurationSec) === sec;
                      return (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => setTargetDurationSec(sec)}
                          className={`px-2.5 py-1.5 rounded-md border font-mono text-[11px] font-bold tabular-nums ${
                            active
                              ? "border-emerald-400 bg-emerald-950/60 text-white"
                              : "border-slate-700 bg-[#060A13] text-slate-300 hover:border-slate-500"
                          }`}
                        >
                          {formatDurationBadge(sec)}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={10}
                      max={300}
                      step={5}
                      value={targetDurationSec}
                      onChange={(e) => setTargetDurationSec(Number(e.target.value))}
                      className="flex-1 accent-emerald-500"
                    />
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min={10}
                        max={300}
                        value={targetDurationSec}
                        onChange={(e) => setTargetDurationSec(Math.max(10, Math.min(300, Number(e.target.value) || 45)))}
                        className="w-16 px-2 py-1 rounded bg-[#060A13] border border-slate-700 text-xs font-mono tabular-nums"
                      />
                      <span className="text-slate-400">s</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-[#060A13] border border-slate-800 flex items-center justify-between gap-2">
                    <span className="text-slate-300">
                      {tr(
                        `Plan: ${durationPlan.beatCount} beats × ~${durationPlan.secPerBeat.toFixed(1)}s`,
                        `الخطة: ${durationPlan.beatCount} مشاهد × ~${durationPlan.secPerBeat.toFixed(1)} ثانية`
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={handleApplyDurationToExisting}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-emerald-300 font-semibold whitespace-nowrap"
                    >
                      {tr("Rescale Current", "تطبيق على الحالي")}
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={isAnalyzing || isExtracting}
                    onClick={() => void handleBuildScriptFromSource()}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white text-xs font-bold disabled:opacity-60"
                  >
                    {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                    <span>
                      {isAnalyzing
                        ? tr("Building Script & Syncing...", "جاري بناء الفيديو والمزامنة...")
                        : tr(
                            `Generate ${formatDurationBadge(durationPlan.clampedSec)} Video (${scriptLangMeta.nativeName} / ${audioLangMeta.nativeName})`,
                            `إنشاء فيديو (${formatDurationBadge(durationPlan.clampedSec)}) — نص: ${scriptLangMeta.nativeName} · صوت: ${audioLangMeta.nativeName}`
                          )}
                    </span>
                  </button>
                </div>
              </div>

              {/* 5 Opening Hook Formulas */}
              <div className="rounded-xl border border-slate-800 bg-[#0A101F] p-4 space-y-3">
                <div className="font-bold text-sm">{tr("Opening 3-Second Hook Formulas", "صيغ خطاف الثواني الثلاث الأولى")}</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                  {HOOK_FORMULAS.map((h) => {
                    const active = project.hookFormula === h.id;
                    return (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => applyHookFormula(h.id)}
                        className={`p-3 rounded-lg border text-start transition-colors ${
                          active ? "border-amber-400 bg-amber-950/35" : "border-slate-800 bg-[#060A13] hover:border-slate-600"
                        }`}
                      >
                        <div className="text-xs font-bold text-amber-300">{isAr ? h.labelAr : h.labelEn}</div>
                        <div className="text-[11px] text-slate-300 mt-1 line-clamp-2">{isAr ? h.templateAr : h.templateEn}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Beat-by-Beat Editor */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">{tr("Storyboard Beats & Visual Structures", "تحرير المشاهد والبُنى البصرية الثمانية")}</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setProject((p) => ({
                        ...p,
                        beats: [
                          ...p.beats,
                          {
                            id: `b_${Date.now()}`,
                            title: isAr ? "مشهد جديد" : "New Beat",
                            caption: isAr ? "اشرح الفكرة الرئيسية بإيجاز." : "State the next insight crisply.",
                            narration: isAr ? "تفصيل صوتي واضح لهذا المشهد." : "Clear narration for this beat.",
                            durationSec: 4.5,
                            visual: inferVisualForStyle(activeStyle, p.beats.length),
                            foley: "whoosh",
                            metricBadge: `0${p.beats.length + 1}`,
                            accentNote: "BEAT",
                          },
                        ],
                      }))
                    }
                    className="flex items-center gap-1 px-3 py-1.5 rounded-md bg-teal-600 hover:bg-teal-500 text-xs font-bold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{tr("Add Beat", "إضافة مشهد")}</span>
                  </button>
                </div>

                {project.beats.map((b, idx) => (
                  <div
                    key={b.id}
                    className={`rounded-xl border p-4 bg-[#0A101F] space-y-3 ${
                      selectedBeatIdx === idx ? "border-teal-500/80" : "border-slate-800"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-mono font-bold text-teal-400">
                        {tr("BEAT", "مشهد")} {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={2}
                          max={12}
                          step={0.5}
                          value={b.durationSec}
                          onChange={(e) => updateBeat(idx, { durationSec: Number(e.target.value) || 4 })}
                          className="w-16 px-2 py-1 rounded bg-[#060A13] border border-slate-700 text-xs tabular-nums"
                        />
                        <span className="text-[11px] text-slate-400">s</span>
                        {project.beats.length > 2 && (
                          <button
                            type="button"
                            onClick={() =>
                              setProject((p) => ({
                                ...p,
                                beats: p.beats.filter((_, i) => i !== idx),
                              }))
                            }
                            className="p-1 text-slate-400 hover:text-rose-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <input
                        type="text"
                        value={b.title}
                        onChange={(e) => updateBeat(idx, { title: e.target.value })}
                        placeholder={tr("On-screen headline", "العنوان الرئيسي")}
                        className="px-3 py-2 rounded-lg bg-[#060A13] border border-slate-700 font-semibold"
                      />
                      <input
                        type="text"
                        value={b.metricBadge}
                        onChange={(e) => updateBeat(idx, { metricBadge: e.target.value })}
                        placeholder={tr("Metric / badge", "شارة رقمية")}
                        className="px-3 py-2 rounded-lg bg-[#060A13] border border-slate-700 font-mono"
                      />
                      <input
                        type="text"
                        value={b.caption}
                        onChange={(e) => updateBeat(idx, { caption: e.target.value })}
                        placeholder={tr("Supporting screen caption", "نص داعم على الشاشة")}
                        className="px-3 py-2 rounded-lg bg-[#060A13] border border-slate-700"
                      />
                      <input
                        type="text"
                        value={b.narration}
                        onChange={(e) => updateBeat(idx, { narration: e.target.value })}
                        placeholder={tr("Voice-over narration", "التعليق الصوتي")}
                        className="px-3 py-2 rounded-lg bg-[#060A13] border border-slate-700"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <label className="flex items-center gap-2">
                        <span className="text-slate-400">{tr("Visual Structure:", "البنية البصرية:")}</span>
                        <select
                          value={b.visual}
                          onChange={(e) => updateBeat(idx, { visual: e.target.value as VisualStructureId })}
                          className="px-2.5 py-1.5 rounded bg-[#060A13] border border-slate-700"
                        >
                          {VISUAL_STRUCTURES.map((v) => (
                            <option key={v.id} value={v.id}>
                              {isAr ? v.labelAr : v.labelEn}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="flex items-center gap-2">
                        <span className="text-slate-400">{tr("Foley Cue:", "المؤثر الصوتي:")}</span>
                        <select
                          value={b.foley}
                          onChange={(e) => {
                            const cue = e.target.value as DoorlessFoleyCue;
                            updateBeat(idx, { foley: cue });
                            getAudio().playFoley(cue, 0.55);
                          }}
                          className="px-2.5 py-1.5 rounded bg-[#060A13] border border-slate-700 font-mono"
                        >
                          {DOORLESS_FOLEY_CUES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. THUMBNAIL LAB */}
          {activeTab === "thumbnails" && (
            <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-5">
              <div className="space-y-3">
                <div
                  className="w-full aspect-video rounded-xl overflow-hidden border border-slate-700 shadow-2xl bg-[#060A13]"
                  dangerouslySetInnerHTML={{ __html: thumbSvg }}
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => downloadBlob(new Blob([thumbSvg], { type: "image/svg+xml;charset=utf-8" }), `${activeStyle.id}_thumbnail.svg`)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-xs font-bold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{tr("Download Editable SVG", "تحميل SVG قابل للتعديل")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadThumbPng}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>{tr("Download 1280×720 PNG", "تحميل PNG بدقة عالية")}</span>
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#0A101F] p-4 space-y-3 text-xs">
                <h2 className="text-sm font-bold">{tr("Thumbnail Lab (Editable SVG)", "مختبر الصور المصغّرة")}</h2>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: "editorial_stamp", label: tr("Stamp", "ختم") },
                      { id: "split_shock", label: tr("Split", "انقسام") },
                      { id: "spotlight_data", label: tr("Spotlight", "بيانات") },
                    ] as const
                  ).map((lay) => (
                    <button
                      key={lay.id}
                      type="button"
                      onClick={() => setThumbLayout(lay.id)}
                      className={`py-2 rounded-md border font-semibold ${
                        thumbLayout === lay.id ? "border-teal-400 bg-teal-950/60 text-white" : "border-slate-700 bg-[#060A13] text-slate-300"
                      }`}
                    >
                      {lay.label}
                    </button>
                  ))}
                </div>
                <label className="block space-y-1">
                  <span className="text-slate-400">{tr("Badge Text", "شارة الغلاف")}</span>
                  <input
                    type="text"
                    value={thumbBadge}
                    onChange={(e) => setThumbBadge(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#060A13] border border-slate-700"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-slate-400">{tr("Headline", "العنوان البارز")}</span>
                  <input
                    type="text"
                    value={thumbHeadline}
                    onChange={(e) => setThumbHeadline(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#060A13] border border-slate-700 font-bold"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-slate-400">{tr("Subline", "النص الفرعي")}</span>
                  <input
                    type="text"
                    value={thumbSubline}
                    onChange={(e) => setThumbSubline(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#060A13] border border-slate-700"
                  />
                </label>
                <div className="pt-2 space-y-1.5">
                  <div className="text-slate-400 font-semibold">{tr("5 Hook Headline Variants", "5 عناوين خطاف جاهزة")}</div>
                  {HOOK_FORMULAS.map((hf) => (
                    <button
                      key={hf.id}
                      type="button"
                      onClick={() => {
                        setThumbBadge(isAr ? hf.labelAr : hf.labelEn.toUpperCase());
                        setThumbHeadline(isAr ? hf.labelAr : hf.labelEn);
                        setThumbSubline(isAr ? hf.templateAr : hf.templateEn);
                      }}
                      className="w-full text-start px-2.5 py-1.5 rounded bg-[#060A13] border border-slate-800 hover:border-teal-500 text-[11px]"
                    >
                      {isAr ? hf.templateAr : hf.templateEn}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. EXPORT CENTER */}
          {activeTab === "export" && (
            <div className="max-w-4xl mx-auto space-y-4">
              <h2 className="text-lg font-bold">{tr("Export Video, Subtitles & Deterministic Source", "التصدير والكود الحتمي")}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-slate-800 bg-[#0A101F] space-y-2.5">
                  <div className="font-bold text-sm flex items-center gap-2">
                    <Film className="w-4 h-4 text-emerald-400" />
                    <span>{tr("MP4 Video (FFmpeg H.264/AAC)", "فيديو MP4 حقيقي عبر FFmpeg")}</span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {tr(
                      `Renders ${project.aspect} (${stageW}×${stageH}) with Foley bus, BGM, and synced Neural TTS.`,
                      `تصدير ${project.aspect} (${stageW}×${stageH}) مع المؤثرات الصوتية والموسيقى والصوت العصبي.`
                    )}
                  </p>
                  <button
                    type="button"
                    disabled={Boolean(exportBusy)}
                    onClick={() => void handleExportVideo("mp4")}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold disabled:opacity-60"
                  >
                    {exportBusy || tr("Export MP4", "تصدير MP4")}
                  </button>
                </div>

                <div className="p-4 rounded-xl border border-slate-800 bg-[#0A101F] space-y-2.5">
                  <div className="font-bold text-sm flex items-center gap-2">
                    <Download className="w-4 h-4 text-cyan-400" />
                    <span>{tr("WebM Direct Capture", "تصدير WebM مباشر")}</span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {tr("Fast browser-side VP9/Opus export with zero server round-trip.", "تصدير سريع بصيغة WebM من المتصفح مباشرة.")}
                  </p>
                  <button
                    type="button"
                    disabled={Boolean(exportBusy)}
                    onClick={() => void handleExportVideo("webm")}
                    className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-bold disabled:opacity-60"
                  >
                    {tr("Export WebM", "تصدير WebM")}
                  </button>
                </div>

                <div className="p-4 rounded-xl border border-slate-800 bg-[#0A101F] space-y-2.5">
                  <div className="font-bold text-sm flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-amber-400" />
                    <span>{tr("Standalone Deterministic HTML", "ملف HTML مستقل")}</span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {tr("Single-file Canvas player with scrubbing controls and style tokens.", "ملف HTML واحد يعمل بدون خادم مع شريط تمرير وتحكم كامل.")}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      downloadBlob(
                        new Blob([buildStandaloneExplainerHtml(project, activeStyle)], { type: "text/html;charset=utf-8" }),
                        `${activeStyle.id}_explainer.html`
                      )
                    }
                    className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-xs font-bold"
                  >
                    {tr("Download .HTML", "تحميل ملف HTML")}
                  </button>
                </div>

                <div className="p-4 rounded-xl border border-slate-800 bg-[#0A101F] space-y-2.5">
                  <div className="font-bold text-sm flex items-center gap-2">
                    <Layers className="w-4 h-4 text-indigo-400" />
                    <span>{tr("Subtitles (.SRT)", "ملف الترجمة (.SRT)")}</span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {tr("Time-synced captions matching every storyboard beat duration.", "ترجمة متزامنة مع توقيت كل مشهد في القصة.")}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      downloadBlob(
                        new Blob([buildExplainerSrt(project.beats)], { type: "text/plain;charset=utf-8" }),
                        `${activeStyle.id}_subtitles.srt`
                      )
                    }
                    className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold"
                  >
                    {tr("Download .SRT", "تحميل ملف SRT")}
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
