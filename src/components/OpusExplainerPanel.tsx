import { useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  AudioLines,
  ClipboardPaste,
  Clock,
  Copy,
  FileText,
  Film,
  Globe,
  Layers,
  Loader2,
  Music,
  Palette,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  Youtube,
} from "lucide-react";
import { Language } from "../types";
import {
  OPUS_SCENE_LAYOUTS,
  OPUS_THEMES,
  type OpusAspect,
  type OpusCompletionMode,
  type OpusExplainerScene,
  type OpusExplainerScript,
  type OpusThemeId,
} from "../utils/opusExplainerTypes";
import { detectOpusObjectsFromText } from "../utils/opusExplainerIcons";
import { detectDomainItemsAndPeople } from "../utils/opusDomainLibraries";
import {
  MUSIC_MOODS,
  STORY_LANGUAGES,
  TARGET_DURATION_PRESETS,
  getVoicesForLang,
  type MusicMood,
} from "../utils/storyAudioEngine";
import type { StoryLanguage } from "../utils/stickmanEngine";

interface OpusExplainerPanelProps {
  lang: Language;
  aspect: OpusAspect;
  onChangeAspect: (a: OpusAspect) => void;
  themeId: OpusThemeId;
  onChangeThemeId: (t: OpusThemeId) => void;
  outputLang: StoryLanguage;
  onChangeOutputLang: (l: StoryLanguage) => void;
  voiceId: string;
  onChangeVoiceId: (v: string) => void;
  voiceRate: number;
  onChangeVoiceRate: (r: number) => void;
  voicePitchHz: number;
  onChangeVoicePitchHz: (p: number) => void;
  onTestVoice: () => void;
  onSyncAllVoices: () => void;
  isSyncingAudio: boolean;
  syncedSceneCount: number;
  script: OpusExplainerScript;
  activeSceneIdx: number;
  voiceOverEnabled: boolean;
  onToggleVoiceOver: () => void;
  voiceVolume: number;
  onChangeVoiceVolume: (v: number) => void;
  musicMood: MusicMood;
  onChangeMusicMood: (m: MusicMood) => void;
  musicVolume: number;
  onChangeMusicVolume: (v: number) => void;
  customMusicName: string;
  onUploadCustomMusic: (file: File) => void;
  completionMode: OpusCompletionMode;
  onChangeCompletionMode: (m: OpusCompletionMode) => void;
  onSelectScene: (idx: number) => void;
  onScriptGenerated: (nextScript: OpusExplainerScript) => void;
  onUpdateScriptTitle: (title: string) => void;
  onUpdateScenes: (scenes: OpusExplainerScene[]) => void;
  onDuplicateScene: (idx: number) => void;
  onMoveScene: (idx: number, dir: -1 | 1) => void;
  onAddScene: () => void;
  onOpenLibraries: () => void;
}

export function OpusExplainerPanel({
  lang,
  aspect,
  onChangeAspect,
  themeId,
  onChangeThemeId,
  outputLang,
  onChangeOutputLang,
  voiceId,
  onChangeVoiceId,
  voiceRate,
  onChangeVoiceRate,
  voicePitchHz,
  onChangeVoicePitchHz,
  onTestVoice,
  onSyncAllVoices,
  isSyncingAudio,
  syncedSceneCount,
  script,
  activeSceneIdx,
  voiceOverEnabled,
  onToggleVoiceOver,
  voiceVolume,
  onChangeVoiceVolume,
  musicMood,
  onChangeMusicMood,
  musicVolume,
  onChangeMusicVolume,
  customMusicName,
  onUploadCustomMusic,
  completionMode,
  onChangeCompletionMode,
  onSelectScene,
  onScriptGenerated,
  onUpdateScriptTitle,
  onUpdateScenes,
  onDuplicateScene,
  onMoveScene,
  onAddScene,
  onOpenLibraries,
}: OpusExplainerPanelProps) {
  const isAr = lang === "ar";
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const musicInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceType, setSourceType] = useState<"topic" | "youtube" | "pdf" | "paste">("topic");
  const [topic, setTopic] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [pastedText, setPastedText] = useState("");
  const [pdfName, setPdfName] = useState("");
  const [pdfBase64, setPdfBase64] = useState("");
  const [uploadedFileText, setUploadedFileText] = useState("");
  const [pdfSizeLabel, setPdfSizeLabel] = useState("");
  const [depthLevel, setDepthLevel] = useState<"concise" | "balanced" | "deep">("balanced");
  const [targetDurationSec, setTargetDurationSec] = useState<number>(45);
  const [manualSlideCount, setManualSlideCount] = useState<number | null>(null);
  const [requiredObjectsNote, setRequiredObjectsNote] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const availableVoices = getVoicesForLang(outputLang);
  const autoSceneCount = Math.max(3, Math.min(10, Math.round(targetDurationSec / 8.5)));
  const sceneCount = manualSlideCount !== null ? manualSlideCount : autoSceneCount;

  const liveScenarioText =
    sourceType === "topic"
      ? topic
      : sourceType === "paste"
      ? pastedText
      : sourceType === "youtube"
      ? `${topic} ${pastedText}`
      : `${topic} ${uploadedFileText}`;

  const liveDetectedObjects = useMemo(() => {
    if (liveScenarioText.trim().length < 3) return [];
    const domainHits = detectDomainItemsAndPeople(liveScenarioText, isAr, 3);
    const iconHits = detectOpusObjectsFromText(liveScenarioText, isAr, 3);
    const merged: Array<{ id: string; label: string }> = [];
    const seen = new Set<string>();
    for (const o of [...domainHits, ...iconHits]) {
      if (!seen.has(o.label)) {
        seen.add(o.label);
        merged.push({ id: o.id, label: o.label });
      }
      if (merged.length >= 4) break;
    }
    return merged;
  }, [liveScenarioText, isAr]);

  const handleFilePicked = (file: File | undefined) => {
    setErrorMsg(null);
    if (!file) return;
    const lower = file.name.toLowerCase();
    const isPdf = file.type === "application/pdf" || lower.endsWith(".pdf");
    const isText =
      file.type.startsWith("text/") ||
      lower.endsWith(".txt") ||
      lower.endsWith(".md") ||
      lower.endsWith(".srt");

    if (!isPdf && !isText) {
      setErrorMsg(
        isAr
          ? "يرجى اختيار ملف PDF أو ملف نصي (.txt / .md / .srt)."
          : "Please select a PDF or text file (.txt / .md / .srt)."
      );
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg(isAr ? "حجم الملف يتجاوز 10 ميجابايت." : "File size exceeds 10 MB.");
      return;
    }

    if (isText) {
      const reader = new FileReader();
      reader.onload = () => {
        const txt = typeof reader.result === "string" ? reader.result : "";
        setPdfName(file.name);
        setPdfBase64("");
        setUploadedFileText(txt.slice(0, 24000));
        setPdfSizeLabel(`${Math.max(1, Math.round(file.size / 1024))} KB`);
      };
      reader.readAsText(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      setPdfName(file.name);
      setUploadedFileText("");
      setPdfBase64(base64);
      setPdfSizeLabel(`${(file.size / (1024 * 1024)).toFixed(2)} MB`);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    setErrorMsg(null);
    if (sourceType === "topic" && !topic.trim()) {
      setErrorMsg(isAr ? "اكتب الموضوع المراد شرحه أولاً." : "Enter a topic to explain first.");
      return;
    }
    if (sourceType === "youtube" && !youtubeUrl.trim()) {
      setErrorMsg(isAr ? "أدخل رابط فيديو يوتيوب أولاً." : "Enter a YouTube URL first.");
      return;
    }
    if (sourceType === "pdf" && !pdfBase64 && !uploadedFileText.trim()) {
      setErrorMsg(isAr ? "ارفع ملف PDF أو ملف نصي أولاً." : "Upload a PDF or text file first.");
      return;
    }
    if (sourceType === "paste" && pastedText.trim().length < 20) {
      setErrorMsg(isAr ? "الصق النص (20 حرفاً على الأقل)." : "Paste at least 20 characters.");
      return;
    }

    setIsGenerating(true);
    try {
      const resp = await fetch("/api/explainer/generate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceType,
          lang,
          outputLang,
          aspect,
          theme: themeId,
          depthLevel,
          targetDurationSec,
          sceneCount,
          completionMode,
          topic: topic.trim(),
          youtubeUrl: youtubeUrl.trim(),
          pdfName,
          pdfBase64,
          pastedText: sourceType === "pdf" && uploadedFileText ? uploadedFileText : pastedText.trim(),
          requiredObjectsNote: requiredObjectsNote.trim(),
        }),
      });
      const data = (await resp.json()) as OpusExplainerScript & { error?: string };
      if (!resp.ok || !Array.isArray(data.scenes) || data.scenes.length === 0) {
        throw new Error(data.error || "Failed to generate explainer video.");
      }
      onScriptGenerated(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* 4 Sources */}
      <div>
        <div className="text-[11px] font-semibold text-slate-200 mb-1.5">
          {isAr ? "مصدر الشرح" : "Explainer Source"}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              { id: "topic", label: isAr ? "موضوع للشرح" : "Explain Topic", icon: Sparkles },
              { id: "youtube", label: isAr ? "رابط يوتيوب" : "YouTube URL", icon: Youtube },
              { id: "pdf", label: isAr ? "ملف PDF / نص" : "PDF / Notes", icon: FileText },
              { id: "paste", label: isAr ? "لصق مقال" : "Paste Script", icon: ClipboardPaste },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = sourceType === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSourceType(item.id);
                  setErrorMsg(null);
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? "bg-[#D97757]/20 border-[#D97757] text-[#F7CDBF] font-medium"
                    : "bg-[#0B0F19] border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {sourceType === "topic" && (
        <textarea
          rows={3}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder={
            isAr
              ? "مثال: اشرح كيف تعمل آلية الانتباه Transformers في الذكاء الاصطناعي ببساطة..."
              : "e.g. Explain how Transformer Self-Attention works with visual steps and metrics..."
          }
          className="w-full bg-[#0B0F19] border border-slate-700 rounded-md px-2.5 py-2 text-xs text-white placeholder:text-slate-500 resize-none focus:outline-none focus:border-[#D97757]"
        />
      )}

      {sourceType === "youtube" && (
        <div className="space-y-2 rounded-lg bg-slate-900/70 border border-slate-800 p-2.5">
          <input
            type="url"
            value={youtubeUrl}
            onChange={(e) => setYoutubeUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            className="w-full bg-[#0B0F19] border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500"
          />
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={isAr ? "زاوية الشرح (اختياري)" : "Explanation focus (optional)"}
            className="w-full bg-[#0B0F19] border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500"
          />
        </div>
      )}

      {sourceType === "pdf" && (
        <div className="space-y-2 rounded-lg bg-slate-900/70 border border-slate-800 p-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf,.txt,.md,.srt"
            className="hidden"
            onChange={(e) => handleFilePicked(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex flex-col items-center justify-center gap-1.5 px-3 py-3 rounded-lg border border-dashed border-[#D97757]/50 bg-[#0B0F19] hover:bg-slate-900 transition-colors text-center"
          >
            <Upload className="w-5 h-5 text-[#D97757]" />
            <span className="text-[11px] font-medium text-slate-200 truncate max-w-full">
              {pdfName
                ? `${pdfName} (${pdfSizeLabel})`
                : isAr
                ? "اختر ملف PDF أو مستند نصي (حتى 10MB)"
                : "Upload PDF or Text File (max 10 MB)"}
            </span>
          </button>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={isAr ? "التركيز المطلوب في الشرح (اختياري)" : "Focus angle (optional)"}
            className="w-full bg-[#0B0F19] border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500"
          />
        </div>
      )}

      {sourceType === "paste" && (
        <textarea
          rows={4}
          value={pastedText}
          onChange={(e) => setPastedText(e.target.value)}
          placeholder={
            isAr
              ? "الصق المقال أو السيناريو لتحويله إلى شرائح شرح متحركة بأسلوب كلود أوبوس..."
              : "Paste your article or script to convert into animated Claude Opus explainer slides..."
          }
          className="w-full bg-[#0B0F19] border border-slate-700 rounded-md px-2.5 py-2 text-xs text-white placeholder:text-slate-500 resize-none focus:outline-none focus:border-[#D97757]"
        />
      )}

      {/* Required Visual Objects Written Into Script */}
      <div className="rounded-lg bg-slate-900/75 border border-slate-800 p-2.5 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-semibold text-[#E89B80]">
            {isAr
              ? "الأشياء والشخصيات المضافة مع السيناريو"
              : "Visual Objects & Figures in Script"}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenLibraries}
              className="text-[9px] text-sky-300 hover:text-sky-200 underline whitespace-nowrap"
            >
              {isAr ? "تصفح 3,900+ شخصية ومكتبة" : "Browse 3,900+ Library"}
            </button>
            {liveDetectedObjects.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const autoText = liveDetectedObjects.map((o) => o.label).join(isAr ? "، " : ", ");
                  setRequiredObjectsNote(autoText);
                }}
                className="text-[9px] text-amber-300 hover:text-amber-200 underline whitespace-nowrap"
              >
                {isAr ? "إدراج التلقائي" : "Auto-fill"}
              </button>
            )}
          </div>
        </div>
        <input
          type="text"
          value={requiredObjectsNote}
          onChange={(e) => setRequiredObjectsNote(e.target.value)}
          placeholder={
            isAr
              ? "اكتب شخصيات أو أشياء (مثال: ابن سينا، تفاح، علم السعودية، سيارة)..."
              : "List figures/objects (e.g. Einstein, Apple, Saudi Flag, Car)..."
          }
          className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[11px] text-white placeholder:text-slate-500 focus:outline-none focus:border-[#D97757]"
        />
        {liveDetectedObjects.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 pt-0.5">
            <span className="text-[9px] text-slate-400">
              {isAr ? "مقترح من نصك:" : "Detected:"}
            </span>
            {liveDetectedObjects.map((obj) => (
              <button
                key={obj.id}
                type="button"
                onClick={() => {
                  setRequiredObjectsNote((prev) => {
                    const clean = prev.trim();
                    if (!clean) return obj.label;
                    if (clean.includes(obj.label)) return prev;
                    return `${clean}${isAr ? "، " : ", "}${obj.label}`;
                  });
                }}
                className="px-1.5 py-0.5 rounded bg-[#D97757]/15 border border-[#D97757]/40 text-[9px] text-[#F7CDBF] hover:bg-[#D97757]/30 whitespace-nowrap"
              >
                + {obj.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Claude Opus Visual Palette + Language + Depth */}
      <div className="rounded-lg bg-slate-900/75 border border-slate-800 p-2.5 space-y-2 text-[11px]">
        <div>
          <label className="flex items-center gap-1 text-[10px] text-[#E89B80] font-medium mb-1">
            <Palette className="w-3 h-3" />
            <span>{isAr ? "السمة البصرية (أوبوس / أسترا / كاربون)" : "Visual Style Theme"}</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1">
            {(Object.keys(OPUS_THEMES) as OpusThemeId[]).map((tid) => {
              const t = OPUS_THEMES[tid];
              const active = themeId === tid;
              const shortLabelAr: Record<OpusThemeId, string> = {
                warm_alabaster: "أوبوس كريمي",
                claude_obsidian: "أوبوس داكن",
                chatgpt_astra: "أسترا 6.3",
                gemini_carbon: "جيميناي كاربون",
                editorial_sage: "أخضر حكيم",
                midnight_indigo: "نيلي سينمائي",
                sandstone_editorial: "رملي دافئ",
                botanical_slate: "أردواز علمي",
              };
              const shortLabelEn: Record<OpusThemeId, string> = {
                warm_alabaster: "Opus Alabaster",
                claude_obsidian: "Opus Obsidian",
                chatgpt_astra: "Astra 6.3",
                gemini_carbon: "Gemini Carbon",
                editorial_sage: "Sage",
                midnight_indigo: "Indigo",
                sandstone_editorial: "Sandstone",
                botanical_slate: "Slate",
              };
              return (
                <button
                  key={tid}
                  type="button"
                  onClick={() => onChangeThemeId(tid)}
                  title={isAr ? t.ar : t.en}
                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded border text-[10px] transition-colors ${
                    active
                      ? "bg-[#D97757]/20 border-[#D97757] text-white font-medium"
                      : "bg-[#0B0F19] border-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full shrink-0 border"
                    style={{ backgroundColor: t.bg, borderColor: t.accent }}
                  />
                  <span className="truncate">{isAr ? shortLabelAr[tid] : shortLabelEn[tid]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <div>
            <label className="flex items-center gap-1 text-[10px] text-slate-400 mb-0.5">
              <Globe className="w-3 h-3" />
              <span>{isAr ? "لغة الشرح" : "Language"}</span>
            </label>
            <select
              value={outputLang}
              onChange={(e) => onChangeOutputLang(e.target.value as StoryLanguage)}
              className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-white"
            >
              {STORY_LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] text-slate-400 mb-0.5">
              {isAr ? "عمق التحليل" : "Explanation Depth"}
            </label>
            <select
              value={depthLevel}
              onChange={(e) => setDepthLevel(e.target.value as "concise" | "balanced" | "deep")}
              className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-white"
            >
              <option value="concise">{isAr ? "مختصر ومباشر" : "Concise"}</option>
              <option value="balanced">{isAr ? "تحليلي متوازن" : "Balanced Opus"}</option>
              <option value="deep">{isAr ? "عميق بالأمثلة والأرقام" : "Deep Technical"}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Completion Mode (All vs One-by-One), Slide Count, Duration & Aspect */}
      <div className="rounded-lg bg-slate-900/75 border border-slate-800 p-2.5 space-y-2.5">
        {/* All Slides vs One-by-One Toggle */}
        <div>
          <div className="flex items-center justify-between text-[10px] mb-1">
            <span className="font-semibold text-[#E89B80]">
              {isAr ? "نمط التشغيل وإكمال السلايدس" : "Slide Completion Mode"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => onChangeCompletionMode("all")}
              className={`px-2 py-1.5 rounded text-[10px] font-medium border transition-colors whitespace-nowrap ${
                completionMode === "all"
                  ? "bg-[#D97757]/25 border-[#D97757] text-white"
                  : "bg-[#0B0F19] border-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              {isAr ? "إكمال كل الشرائح (القصة كاملة)" : "All Slides (Full Story)"}
            </button>
            <button
              type="button"
              onClick={() => onChangeCompletionMode("single")}
              className={`px-2 py-1.5 rounded text-[10px] font-medium border transition-colors whitespace-nowrap ${
                completionMode === "single"
                  ? "bg-[#D97757]/25 border-[#D97757] text-white"
                  : "bg-[#0B0F19] border-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              {isAr ? "بالواحدة (شريحة بشريحة)" : "One by One (Single Slide)"}
            </button>
          </div>
          <p className="text-[9px] text-slate-400 mt-1 leading-relaxed">
            {completionMode === "all"
              ? isAr
                ? "يكمل القصة من البداية إلى النهاية عبر جميع الشرائح مع توزيع الزمن بدقة على الوقت المختار."
                : "Completes the entire story across all slides timed precisely to your chosen duration."
              : isAr
              ? "يعرض ويُشغّل كل شريحة على حدة حتى تنتقل يدوياً أو تعدّلها بالواحدة."
              : "Plays and loops one slide at a time so you can inspect, edit, and step manually."}
          </p>
        </div>

        {/* Slide Count Picker (1..12 or Auto) */}
        <div className="pt-1.5 border-t border-slate-800/80 space-y-1.5">
          <div className="flex items-center justify-between text-[10px]">
            <span className="flex items-center gap-1 text-[#E89B80] font-medium">
              <Layers className="w-3 h-3" />
              <span>{isAr ? "عدد الشرائح (السلايدس)" : "Number of Slides"}</span>
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setManualSlideCount(null)}
                className={`px-1.5 py-0.5 rounded text-[9px] border ${
                  manualSlideCount === null
                    ? "bg-amber-500/20 border-amber-400 text-amber-200"
                    : "bg-[#0B0F19] border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                {isAr ? "تلقائي" : "Auto"}
              </button>
              <button
                type="button"
                onClick={() => setManualSlideCount(Math.max(1, sceneCount - 1))}
                className="w-5 h-5 rounded bg-[#0B0F19] border border-slate-700 text-slate-200 hover:text-white text-xs leading-none"
              >
                -
              </button>
              <span className="font-mono text-white tabular-nums min-w-[24px] text-center">
                {sceneCount}
              </span>
              <button
                type="button"
                onClick={() => setManualSlideCount(Math.min(12, sceneCount + 1))}
                className="w-5 h-5 rounded bg-[#0B0F19] border border-slate-700 text-slate-200 hover:text-white text-xs leading-none"
              >
                +
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {[3, 4, 5, 6, 8, 10, 12].map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => setManualSlideCount(cnt)}
                className={`py-1 rounded text-[9px] font-mono border tabular-nums transition-colors ${
                  sceneCount === cnt
                    ? "bg-[#D97757]/25 border-[#D97757] text-white font-semibold"
                    : "bg-[#0B0F19] border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                {cnt}
              </button>
            ))}
          </div>
        </div>

        {/* Duration & Aspect */}
        <div className="pt-1.5 border-t border-slate-800/80 space-y-2">
          <div className="flex items-center justify-between text-[10px]">
            <span className="flex items-center gap-1 text-[#E89B80] font-medium">
              <Clock className="w-3 h-3" />
              <span>{isAr ? "مدة القصة الكاملة" : "Total Story Duration"}</span>
            </span>
            <span className="font-mono text-white tabular-nums">
              {targetDurationSec}s · ~{(targetDurationSec / Math.max(1, sceneCount)).toFixed(1)}s/{isAr ? "شريحة" : "slide"}
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {TARGET_DURATION_PRESETS.map((p) => (
              <button
                key={p.sec}
                type="button"
                onClick={() => setTargetDurationSec(p.sec)}
                className={`py-1 rounded text-[9px] font-medium border transition-colors ${
                  targetDurationSec === p.sec
                    ? "bg-[#D97757]/25 border-[#D97757] text-white"
                    : "bg-[#0B0F19] border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                {isAr ? p.ar : p.en}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-1 pt-0.5">
            {(["16:9", "9:16", "1:1"] as OpusAspect[]).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => onChangeAspect(a)}
                className={`py-1 rounded text-[10px] font-mono border ${
                  aspect === a
                    ? "bg-amber-500/20 border-amber-400 text-amber-200"
                    : "bg-[#0B0F19] border-slate-800 text-slate-400"
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Voice & Score */}
      <div className="rounded-lg bg-slate-900/75 border border-slate-800 p-2.5 space-y-2">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
            <AudioLines className="w-3.5 h-3.5 text-[#D97757]" />
            <span>{isAr ? "التعليق الصوتي والموسيقى" : "Voiceover & Score"}</span>
          </span>
          <button
            type="button"
            onClick={onToggleVoiceOver}
            className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] border ${
              voiceOverEnabled
                ? "bg-emerald-500/20 border-emerald-400 text-emerald-200"
                : "bg-slate-800 border-slate-700 text-slate-400"
            }`}
          >
            {voiceOverEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
            <span>{voiceOverEnabled ? (isAr ? "مفعّل" : "ON") : isAr ? "مكتوم" : "OFF"}</span>
          </button>
        </div>

        <select
          value={voiceId}
          onChange={(e) => onChangeVoiceId(e.target.value)}
          className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
        >
          {availableVoices.map((v) => (
            <option key={v.id} value={v.id}>
              {isAr ? v.labelAr : v.labelEn}
            </option>
          ))}
        </select>

        <div className="grid grid-cols-2 gap-1.5 text-[9px] text-slate-400">
          <label>
            {isAr ? `السرعة (${voiceRate.toFixed(2)}x)` : `Speed (${voiceRate.toFixed(2)}x)`}
            <input
              type="range"
              min={0.8}
              max={1.25}
              step={0.05}
              value={voiceRate}
              onChange={(e) => onChangeVoiceRate(parseFloat(e.target.value))}
              className="w-full accent-[#D97757]"
            />
          </label>
          <label>
            {isAr ? `النبرة (${voicePitchHz}Hz)` : `Pitch (${voicePitchHz}Hz)`}
            <input
              type="range"
              min={-15}
              max={15}
              step={3}
              value={voicePitchHz}
              onChange={(e) => onChangeVoicePitchHz(parseInt(e.target.value, 10))}
              className="w-full accent-amber-400"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onTestVoice}
            className="py-1 rounded text-[10px] bg-slate-800 border border-slate-700 text-slate-200 hover:text-white"
          >
            {isAr ? "معاينة الصوت" : "Test Voice"}
          </button>
          <button
            type="button"
            onClick={onSyncAllVoices}
            disabled={isSyncingAudio}
            className="py-1 rounded text-[10px] bg-emerald-500/20 border border-emerald-500/50 text-emerald-200 disabled:opacity-40"
          >
            {isSyncingAudio
              ? isAr
                ? "جارٍ المزامنة..."
                : "Syncing..."
              : isAr
              ? `مزامنة (${syncedSceneCount}/${script.scenes.length})`
              : `Sync (${syncedSceneCount}/${script.scenes.length})`}
          </button>
        </div>

        <div className="pt-1 border-t border-slate-800/80 space-y-1.5">
          <div className="flex items-center justify-between text-[10px] text-slate-300">
            <span className="flex items-center gap-1">
              <Music className="w-3 h-3 text-amber-400" />
              <span>{isAr ? "الخلفية الموسيقية" : "Background Score"}</span>
            </span>
            <button
              type="button"
              onClick={() => musicInputRef.current?.click()}
              className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-800 text-amber-200 text-[9px]"
            >
              <Upload className="w-2.5 h-2.5" />
              <span>{isAr ? "ملف صوتي" : "Custom"}</span>
            </button>
            <input
              ref={musicInputRef}
              type="file"
              accept="audio/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onUploadCustomMusic(f);
              }}
              className="hidden"
            />
          </div>
          <select
            value={musicMood}
            onChange={(e) => onChangeMusicMood(e.target.value as MusicMood)}
            className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
          >
            {MUSIC_MOODS.map((m) => (
              <option key={m.id} value={m.id}>
                {isAr ? m.ar : m.en}
              </option>
            ))}
            {customMusicName && <option value="custom">{customMusicName}</option>}
          </select>
          <div className="grid grid-cols-2 gap-1.5 text-[9px] text-slate-400">
            <label>
              {isAr ? "صوت الشرح" : "Voice Vol"}
              <input
                type="range"
                min={0.2}
                max={1.4}
                step={0.05}
                value={voiceVolume}
                onChange={(e) => onChangeVoiceVolume(parseFloat(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </label>
            <label>
              {isAr ? "صوت الموسيقى" : "Music Vol"}
              <input
                type="range"
                min={0}
                max={0.8}
                step={0.04}
                value={musicVolume}
                onChange={(e) => onChangeMusicVolume(parseFloat(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded bg-red-500/15 border border-red-500/40 px-2.5 py-2 text-[11px] text-red-200">
          {errorMsg}
        </div>
      )}

      <button
        type="button"
        onClick={handleGenerate}
        disabled={isGenerating}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold bg-[#D97757] text-slate-950 hover:bg-[#e58464] transition-colors disabled:opacity-50"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{isAr ? "جارٍ تصميم شرائح كلود أوبوس..." : "Generating Opus Explainer..."}</span>
          </>
        ) : (
          <>
            <Film className="w-4 h-4" />
            <span>{isAr ? "توليد فيديو شرح كلود أوبوس" : "Generate Claude Opus Explainer"}</span>
          </>
        )}
      </button>

      {/* Scene / Slide Timeline List + Reorder/Duplicate/Title Edit */}
      <div className="space-y-2 pt-2 border-t border-slate-800">
        <div>
          <label className="block text-[10px] text-slate-400 mb-0.5">
            {isAr ? "عنوان الفيديو / السلسلة" : "Series Title"}
          </label>
          <input
            type="text"
            value={script.title}
            onChange={(e) => onUpdateScriptTitle(e.target.value)}
            className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
          />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-slate-200">
            {isAr ? `شرائح الشرح (${script.scenes.length})` : `Slides (${script.scenes.length})`}
          </span>
          <button
            type="button"
            onClick={onAddScene}
            className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-slate-800 hover:bg-slate-700 text-amber-200 whitespace-nowrap"
          >
            <Plus className="w-3 h-3" />
            <span>{isAr ? "شريحة جديدة" : "Add Slide"}</span>
          </button>
        </div>

        <div className="space-y-1.5 max-h-60 overflow-y-auto pe-0.5">
          {script.scenes.map((sc, idx) => {
            const active = idx === activeSceneIdx;
            const layoutMeta = OPUS_SCENE_LAYOUTS.find((l) => l.id === sc.layout);
            return (
              <div
                key={sc.id}
                onClick={() => onSelectScene(idx)}
                className={`rounded-md border p-2 cursor-pointer transition-colors ${
                  active
                    ? "bg-[#D97757]/15 border-[#D97757]"
                    : "bg-[#0B0F19] border-slate-800 hover:border-slate-600"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-semibold text-white truncate">
                    #{idx + 1} · {sc.headline}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-[9px] font-mono text-[#E89B80] tabular-nums">
                      {sc.durationSec.toFixed(1)}s
                    </span>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        onMoveScene(idx, -1);
                      }}
                      title={isAr ? "تحريك للأعلى" : "Move Up"}
                      className="p-0.5 text-slate-400 hover:text-white disabled:opacity-30"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === script.scenes.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        onMoveScene(idx, 1);
                      }}
                      title={isAr ? "تحريك للأسفل" : "Move Down"}
                      className="p-0.5 text-slate-400 hover:text-white disabled:opacity-30"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDuplicateScene(idx);
                      }}
                      title={isAr ? "تكرار الشريحة" : "Duplicate Slide"}
                      className="p-0.5 text-slate-400 hover:text-amber-300"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    {script.scenes.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          const next = script.scenes
                            .filter((_, i) => i !== idx)
                            .map((s, i) => ({ ...s, sceneNumber: i + 1 }));
                          onUpdateScenes(next);
                        }}
                        title={isAr ? "حذف الشريحة" : "Delete Slide"}
                        className="p-0.5 text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="text-[9px] text-slate-400 mt-0.5 truncate">
                  {isAr ? layoutMeta?.ar : layoutMeta?.en} · {sc.narration}
                </div>
                {(sc.scriptDirective || (sc.storyObjects && sc.storyObjects.length > 0)) && (
                  <div className="text-[9px] text-[#E89B80]/90 mt-0.5 truncate">
                    {sc.scriptDirective ||
                      sc.storyObjects!.map((o) => o.label).join(" · ")}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
