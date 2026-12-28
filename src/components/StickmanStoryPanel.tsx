import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  AudioLines,
  Car,
  ClipboardPaste,
  Clock,
  FileText,
  Film,
  Globe,
  Loader2,
  Lock,
  MapPin,
  Music,
  Palette,
  Plus,
  Shirt,
  Sparkles,
  Trash2,
  Upload,
  Users,
  Volume2,
  VolumeX,
  Youtube,
} from "lucide-react";
import { Language } from "../types";
import {
  AspectOption,
  BACKGROUND_THEMES,
  CAMERA_MOVES,
  CameraMoveKind,
  CharacterArchetype,
  CharacterBibleEntry,
  GeneratedStoryScript,
  HEAD_STYLES,
  HeadStyle,
  OUTFIT_STYLES,
  OutfitStyle,
  PROP_CATALOG,
  PixarLightingMood,
  SCENE_SETTINGS,
  SCRIPT_TYPES,
  STICKMAN_ARCHETYPES,
  SceneSetting,
  ScriptType,
  StoryLanguage,
  StoryScene,
  StorySourceType,
  StoryTone,
  VIDEO_STYLE_PRESETS,
  VideoStyleId,
  getStylizedStudioMeta,
  inferActionFromScript,
  isExtendedStyle,
} from "../utils/stickmanEngine";
import {
  MUSIC_MOODS,
  MusicMood,
  STORY_LANGUAGES,
  TARGET_DURATION_PRESETS,
  getVoicesForLang,
} from "../utils/storyAudioEngine";

const BIBLE_COLORS = [
  "#22d3ee",
  "#f59e0b",
  "#fb7185",
  "#a3e635",
  "#e879f9",
  "#0f172a",
  "#0284c7",
  "#ef4444",
  "#16a34a",
  "#f8fafc",
];

interface StickmanStoryPanelProps {
  lang: Language;
  aspect: AspectOption;
  onChangeAspect: (a: AspectOption) => void;
  outputLang: StoryLanguage;
  onChangeOutputLang: (l: StoryLanguage) => void;
  videoStyle: VideoStyleId;
  onChangeVideoStyle: (s: VideoStyleId) => void;
  styleLocked: boolean;
  onToggleStyleLocked: () => void;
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
  story: GeneratedStoryScript | null;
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
  onSelectScene: (idx: number) => void;
  onStoryGenerated: (story: GeneratedStoryScript) => void;
  onUpdateStoryScenes: (scenes: StoryScene[]) => void;
  onUpdateCharacterBible: (nextBible: CharacterBibleEntry[]) => void;
  onAddBlankScene: () => void;
  forcedVideoStyle?: VideoStyleId;
  pixarMood?: PixarLightingMood;
  threeJsEnabled?: boolean;
  onToggleThreeJs?: () => void;
}

const MAX_PDF_BYTES = 10 * 1024 * 1024;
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

export function StickmanStoryPanel({
  lang,
  aspect,
  onChangeAspect,
  outputLang,
  onChangeOutputLang,
  videoStyle,
  onChangeVideoStyle,
  styleLocked,
  onToggleStyleLocked,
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
  story,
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
  onSelectScene,
  onStoryGenerated,
  onUpdateStoryScenes,
  onUpdateCharacterBible,
  onAddBlankScene,
  forcedVideoStyle,
  pixarMood,
  threeJsEnabled = false,
  onToggleThreeJs,
}: StickmanStoryPanelProps) {
  const effectiveVideoStyle = forcedVideoStyle ?? videoStyle;
  const isPixar = effectiveVideoStyle === "pixar_3d";
  const isPixar2D = effectiveVideoStyle === "pixar_2d";
  const isGhibli = effectiveVideoStyle === "ghibli";
  const isLego = effectiveVideoStyle === "lego";
  const extendedMeta = isExtendedStyle(effectiveVideoStyle)
    ? getStylizedStudioMeta(effectiveVideoStyle)
    : undefined;
  const isAr = lang === "ar";
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const musicInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceType, setSourceType] = useState<StorySourceType>("topic");
  const [topic, setTopic] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [pastedText, setPastedText] = useState("");
  const [pdfName, setPdfName] = useState("");
  const [pdfBase64, setPdfBase64] = useState("");
  const [pdfSizeLabel, setPdfSizeLabel] = useState("");
  const [scriptType, setScriptType] = useState<ScriptType>("faithful_facts");
  const [tone, setTone] = useState<StoryTone>("cinematic");
  const [outfitPreference, setOutfitPreference] = useState<"auto" | OutfitStyle>("auto");
  const [settingPreference, setSettingPreference] = useState<"auto" | "home_mix" | SceneSetting>("auto");
  const [vehiclePreference, setVehiclePreference] = useState<string>("auto");
  const [targetDurationSec, setTargetDurationSec] = useState<number>(45);
  const [sceneCount, setSceneCount] = useState<number>(6);
  const [autoSceneCount, setAutoSceneCount] = useState<boolean>(true);
  const [selectedModel, setSelectedModel] = useState<string>("auto");
  const [modelOptions, setModelOptions] = useState<Array<{ id: string; label: string }>>([
    { id: "nvidia/nemotron-3.5-super-vl-120b-a12b", label: "Nemotron 3.5 Super VL 120B (Recommended Free)" },
    { id: "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning", label: "Nemotron 3 Nano Omni 30B (Fast Free)" },
    { id: "nvidia/nemotron-3.5-lightning-30b-a3b", label: "Nemotron 3.5 Lightning 30B (Free)" },
  ]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const availableVoices = getVoicesForLang(outputLang);
  const recommendedScenes = Math.max(3, Math.min(14, Math.round(targetDurationSec / 8.5)));
  const effectiveSceneCount = autoSceneCount ? recommendedScenes : sceneCount;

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

  const handlePdfPicked = (file: File | undefined) => {
    setErrorMsg(null);
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setErrorMsg(
        isAr ? "يرجى اختيار ملف PDF فقط." : "Please select a PDF file only."
      );
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      setErrorMsg(
        isAr
          ? "حجم الملف يتجاوز 10 ميجابايت."
          : "File size exceeds the 10 MB limit."
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      setPdfName(file.name);
      setPdfBase64(base64);
      setPdfSizeLabel(`${(file.size / (1024 * 1024)).toFixed(2)} MB`);
    };
    reader.onerror = () => {
      setErrorMsg(
        isAr ? "تعذرت قراءة ملف PDF." : "Failed to read the PDF file."
      );
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    setErrorMsg(null);
    if (sourceType === "topic" && !topic.trim()) {
      setErrorMsg(
        isAr ? "اكتب موضوع أو عنوان القصة أولاً." : "Enter a story topic or title first."
      );
      return;
    }
    if (sourceType === "youtube" && !youtubeUrl.trim()) {
      setErrorMsg(
        isAr ? "أدخل رابط فيديو يوتيوب أولاً." : "Enter a YouTube video URL first."
      );
      return;
    }
    if (sourceType === "pdf" && !pdfBase64) {
      setErrorMsg(isAr ? "ارفع ملف PDF أولاً." : "Upload a PDF file first.");
      return;
    }
    if (sourceType === "paste" && !pastedText.trim()) {
      setErrorMsg(isAr ? "ألصق نص المصدر أولاً." : "Paste source text first.");
      return;
    }

    setIsGenerating(true);
    try {
      const resp = await fetch("/api/stickman/generate-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceType,
          topic: topic.trim(),
          youtubeUrl: youtubeUrl.trim(),
          pastedText: pastedText.trim(),
          pdfName,
          pdfBase64,
          scriptType,
          tone,
          targetDurationSec,
          sceneCount: autoSceneCount ? undefined : sceneCount,
          videoStyle: effectiveVideoStyle,
          pixarMood: isPixar ? pixarMood ?? "golden_toybox" : undefined,
          styleLocked: isPixar ? true : styleLocked,
          voiceId,
          aspect,
          lang,
          outputLang,
          outfitPreference,
          settingPreference,
          vehiclePreference,
          enableThreeJs: Boolean(threeJsEnabled || isPixar),
          modelId: selectedModel === "auto" ? undefined : selectedModel,
        }),
      });
      const data = (await resp.json()) as GeneratedStoryScript & { error?: string };
      if (!resp.ok || data.error) {
        throw new Error(
          data.error ||
            (isAr ? "فشل توليد القصة من الخادم." : "Failed to generate story from server.")
        );
      }
      if (!Array.isArray(data.scenes) || data.scenes.length === 0) {
        throw new Error(
          isAr ? "لم يتم إرجاع أي مشاهد صالحة." : "No valid scenes were returned."
        );
      }
      onStoryGenerated(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setIsGenerating(false);
    }
  };

  const moveScene = (idx: number, dir: -1 | 1) => {
    if (!story) return;
    const target = idx + dir;
    if (target < 0 || target >= story.scenes.length) return;
    const next = [...story.scenes];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    const renumbered = next.map((s, i) => ({ ...s, sceneNumber: i + 1 }));
    onUpdateStoryScenes(renumbered);
    onSelectScene(target);
  };

  const deleteScene = (idx: number) => {
    if (!story || story.scenes.length <= 1) return;
    const next = story.scenes
      .filter((_, i) => i !== idx)
      .map((s, i) => ({ ...s, sceneNumber: i + 1 }));
    onUpdateStoryScenes(next);
    onSelectScene(Math.max(0, Math.min(idx, next.length - 1)));
  };

  const totalSec = story
    ? story.scenes.reduce((acc, s) => acc + s.durationSec, 0)
    : 0;

  return (
    <div className="space-y-3.5">
      {/* Source Type Selector */}
      <div>
        <div className="text-[11px] font-semibold text-slate-200 mb-1.5">
          {isAr ? "مصدر القصة" : "Story Source"}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              {
                id: "topic",
                label: isAr ? "موضوع / عنوان" : "Topic / Title",
                icon: Sparkles,
              },
              {
                id: "youtube",
                label: isAr ? "فيديو يوتيوب" : "YouTube",
                icon: Youtube,
              },
              {
                id: "pdf",
                label: isAr ? "ملف PDF" : "PDF File",
                icon: FileText,
              },
              {
                id: "paste",
                label: isAr ? "لصق نص" : "Paste Text",
                icon: ClipboardPaste,
              },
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
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] transition-colors ${
                  active
                    ? "bg-amber-500/20 border-amber-400/70 text-amber-100 font-medium"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-600"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? "text-amber-300" : ""}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Source Input Fields */}
      <div className="space-y-2 rounded-lg bg-slate-900/70 border border-slate-800 p-2.5">
        {sourceType === "topic" && (
          <div>
            <label className="block text-[10px] text-slate-400 mb-1">
              {isAr
                ? "اكتب عنوان أو فكرة القصة الكاملة"
                : "Write your story title or idea"}
            </label>
            <textarea
              rows={3}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={
                isAr
                  ? "مثال: مبرمج صغير يخترع روبوتاً ذكياً لإنقاذ مدينته من انقطاع الكهرباء..."
                  : "e.g., A young inventor builds a tiny robot to save their city from a blackout..."
              }
              className="w-full bg-[#0D111A] border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 resize-none"
            />
          </div>
        )}

        {sourceType === "youtube" && (
          <div className="space-y-2">
            <div>
              <label className="block text-[10px] text-slate-400 mb-1">
                {isAr ? "رابط فيديو يوتيوب" : "YouTube Video URL"}
              </label>
              <input
                type="url"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full bg-[#0D111A] border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 mb-1">
                {isAr
                  ? "تركيز أو زاوية القصة (اختياري)"
                  : "Focus / Story Angle (optional)"}
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={
                  isAr ? "مثال: ملخص مشوّق للأطفال" : "e.g., Fun explainer summary"
                }
                className="w-full bg-[#0D111A] border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 mb-1">
                {isAr
                  ? "نص التفريغ أو ملاحظات الفيديو (اختياري لدقة أعلى)"
                  : "Transcript / notes (optional for richer accuracy)"}
              </label>
              <textarea
                rows={2}
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder={
                  isAr
                    ? "ألصق نص الفيديو أو أهم النقاط إن وجدت..."
                    : "Paste video transcript or key points if available..."
                }
                className="w-full bg-[#0D111A] border border-slate-700 rounded-md px-2.5 py-1.5 text-[11px] text-white placeholder:text-slate-500 resize-none"
              />
            </div>
          </div>
        )}

        {sourceType === "pdf" && (
          <div className="space-y-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={(e) => handlePdfPicked(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex flex-col items-center justify-center gap-1.5 px-3 py-4 rounded-lg border border-dashed border-amber-500/45 bg-[#0D111A] hover:bg-slate-900 transition-colors text-center"
            >
              <Upload className="w-5 h-5 text-amber-400" />
              <span className="text-[11px] font-medium text-slate-200 truncate max-w-full">
                {pdfName
                  ? `${pdfName} (${pdfSizeLabel})`
                  : isAr
                  ? "اضغط لاختيار ملف PDF (حتى 10MB)"
                  : "Click to upload PDF (max 10 MB)"}
              </span>
              <span className="text-[9px] text-slate-500">
                {isAr
                  ? "سيقرأ الذكاء الاصطناعي المحتوى ويحوّله لمشاهد ستيك مان"
                  : "AI reads the PDF and turns it into animated stickman scenes"}
              </span>
            </button>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={
                isAr
                  ? "تعليمات إضافية (اختياري): ركّز على أهم 5 نقاط..."
                  : "Extra instruction (optional): Focus on the top 5 lessons..."
              }
              className="w-full bg-[#0D111A] border border-slate-700 rounded-md px-2.5 py-1.5 text-[11px] text-white placeholder:text-slate-500"
            />
          </div>
        )}

        {sourceType === "paste" && (
          <div className="space-y-2">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={
                isAr ? "عنوان القصة (اختياري)" : "Story title (optional)"
              }
              className="w-full bg-[#0D111A] border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500"
            />
            <textarea
              rows={5}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder={
                isAr
                  ? "ألصق مقالاً، سيناريو، ملخصاً، أو قصة طويلة هنا..."
                  : "Paste an article, script, transcript, or notes here..."
              }
              className="w-full bg-[#0D111A] border border-slate-700 rounded-md px-2.5 py-1.5 text-[11px] text-white placeholder:text-slate-500 resize-y"
            />
            <div className="text-[9px] text-slate-500 text-end">
              {pastedText.length.toLocaleString()} / 24,000
            </div>
          </div>
        )}

        {/* Script Type Selector (Default: Faithful Facts with Light Editing) */}
        <div className="space-y-1 pt-1.5 border-t border-slate-800/80">
          <div className="flex items-center justify-between text-[10px]">
            <label className="text-slate-200 font-medium flex items-center gap-1">
              <FileText className="w-3 h-3 text-cyan-400" />
              <span>{isAr ? "نوع السيناريو" : "Script Type"}</span>
            </label>
            {scriptType === "faithful_facts" && (
              <span className="text-[9px] text-emerald-300">
                {isAr ? "افتراضي" : "Default"}
              </span>
            )}
          </div>
          <select
            value={scriptType}
            onChange={(e) => setScriptType(e.target.value as ScriptType)}
            className="w-full bg-[#0D111A] border border-slate-700 rounded-md px-2 py-1.5 text-[10px] text-white"
          >
            {SCRIPT_TYPES.map((st) => (
              <option key={st.id} value={st.id}>
                {isAr ? st.ar : st.en}
              </option>
            ))}
          </select>
          <p className="text-[9px] text-slate-400 leading-relaxed">
            {isAr
              ? (SCRIPT_TYPES.find((s) => s.id === scriptType)?.hintAr ?? "")
              : (SCRIPT_TYPES.find((s) => s.id === scriptType)?.hintEn ?? "")}
          </p>
        </div>

        {/* Target Video Duration + Auto Scene Count */}
        <div className="space-y-1.5 pt-1.5 border-t border-slate-800/80">
          <div className="flex items-center justify-between text-[10px]">
            <span className="flex items-center gap-1 text-slate-200 font-medium">
              <Clock className="w-3 h-3 text-amber-400" />
              <span>{isAr ? "زمن الفيديو المطلوب" : "Target Video Duration"}</span>
            </span>
            <span className="font-mono text-amber-300">
              {targetDurationSec}s • {effectiveSceneCount} {isAr ? "مشاهد" : "scenes"}
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {TARGET_DURATION_PRESETS.map((p) => (
              <button
                key={p.sec}
                type="button"
                onClick={() => {
                  setTargetDurationSec(p.sec);
                  if (autoSceneCount) {
                    setSceneCount(Math.max(3, Math.min(14, Math.round(p.sec / 8.5))));
                  }
                }}
                className={`py-1 rounded text-[9px] font-medium border transition-colors ${
                  targetDurationSec === p.sec
                    ? "bg-amber-500/25 border-amber-400 text-amber-100"
                    : "bg-[#0D111A] border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                {isAr ? p.ar : p.en}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="flex items-center justify-between text-[9px] text-slate-400 mb-0.5">
                <span>
                  {isAr ? "المشاهد" : "Scenes"}: {effectiveSceneCount}
                </span>
                <label className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoSceneCount}
                    onChange={(e) => setAutoSceneCount(e.target.checked)}
                    className="accent-amber-400"
                  />
                  <span>{isAr ? "تلقائي" : "Auto"}</span>
                </label>
              </div>
              <input
                type="range"
                min={3}
                max={14}
                step={1}
                disabled={autoSceneCount}
                value={effectiveSceneCount}
                onChange={(e) => setSceneCount(parseInt(e.target.value, 10))}
                className="w-full accent-amber-400 disabled:opacity-40"
              />
            </div>
            <div>
              <label className="block text-[9px] text-slate-400 mb-0.5">
                {isAr ? "الأسلوب" : "Tone"}
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value as StoryTone)}
                className="w-full bg-[#0D111A] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
              >
                <option value="cinematic">{isAr ? "سينمائي أكشن" : "Cinematic"}</option>
                <option value="educational">{isAr ? "تعليمي وشرح" : "Educational"}</option>
                <option value="comedy">{isAr ? "كوميدي ممتع" : "Comedy"}</option>
                <option value="dramatic">{isAr ? "درامي ملهم" : "Dramatic"}</option>
                <option value="kids">{isAr ? "قصص أطفال" : "Kids Story"}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Outfits, Buildings/Indoor-Outdoor Locations & Vehicles (Auto or Manual) */}
        <div className="space-y-1.5 pt-1.5 border-t border-slate-800/80">
          <div className="text-[10px] font-medium text-slate-200 flex items-center gap-1">
            <Shirt className="w-3 h-3 text-amber-400" />
            <span>{isAr ? "الأزياء، المباني والمركبات" : "Outfits, Locations & Vehicles"}</span>
          </div>
          <div className="space-y-1.5">
            <div>
              <label className="flex items-center gap-1 text-[9px] text-slate-400 mb-0.5">
                <Shirt className="w-2.5 h-2.5 text-amber-300" />
                <span>{isAr ? "الزي الثقافي للشخصيات" : "Character Cultural Outfit"}</span>
              </label>
              <select
                value={outfitPreference}
                onChange={(e) => setOutfitPreference(e.target.value as "auto" | OutfitStyle)}
                className="w-full bg-[#0D111A] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
              >
                <option value="auto">
                  {isAr ? "✨ تلقائي حسب موضوع القصة" : "✨ Auto (Match Story)"}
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
                  <span>{isAr ? "المكان / المبنى" : "Location / Building"}</span>
                </label>
                <select
                  value={settingPreference}
                  onChange={(e) =>
                    setSettingPreference(e.target.value as "auto" | "home_mix" | SceneSetting)
                  }
                  className="w-full bg-[#0D111A] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                >
                  <option value="auto">{isAr ? "✨ تلقائي حسب المشهد" : "✨ Auto"}</option>
                  <option value="home_mix">
                    {isAr ? "🏠 داخل وخارج البيت" : "🏠 Inside & Outside Home"}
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
                  <span>{isAr ? "السيارات والمركبات" : "Cars & Vehicles"}</span>
                </label>
                <select
                  value={vehiclePreference}
                  onChange={(e) => setVehiclePreference(e.target.value)}
                  className="w-full bg-[#0D111A] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                >
                  <option value="auto">{isAr ? "✨ تلقائي حسب القصة" : "✨ Auto"}</option>
                  <option value="any_vehicle">
                    {isAr ? "🚘 مركبة مناسبة تلقائياً" : "🚘 Auto Suitable Vehicle"}
                  </option>
                  <option value="none">{isAr ? "🚫 بدون مركبات" : "🚫 No Vehicles"}</option>
                  {PROP_CATALOG.filter((p) => VEHICLE_PROP_IDS.has(p.id)).map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.emoji} {isAr ? v.ar : v.en}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Visual Style Lock (Hidden when locked inside Pixar 3D Studio) */}
        {!forcedVideoStyle && (
          <div className="space-y-1.5 pt-1.5 border-t border-slate-800/80">
            <div className="flex items-center justify-between text-[10px]">
              <span className="flex items-center gap-1 text-slate-200 font-medium">
                <Palette className="w-3 h-3 text-cyan-400" />
                <span>{isAr ? "ستايل الفيديو الموحد" : "Locked Video Style"}</span>
              </span>
              <label className="flex items-center gap-1 text-[9px] text-cyan-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={styleLocked}
                  onChange={onToggleStyleLocked}
                  className="accent-cyan-400"
                />
                <Lock className="w-2.5 h-2.5" />
                <span>{isAr ? "تثبيت" : "Lock"}</span>
              </label>
            </div>
            <div className="grid grid-cols-2 gap-1">
              {VIDEO_STYLE_PRESETS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onChangeVideoStyle(st.id)}
                  className={`flex items-center gap-1.5 px-2 py-1 rounded border text-[9px] transition-colors ${
                    videoStyle === st.id
                      ? "bg-cyan-500/20 border-cyan-400 text-white font-medium"
                      : "bg-[#0D111A] border-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-sm border border-white/25 shrink-0"
                    style={{ backgroundColor: st.swatch }}
                  />
                  <span className="truncate">{isAr ? st.ar : st.en}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-3 gap-1">
          {(["16:9", "9:16", "1:1"] as AspectOption[]).map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => onChangeAspect(a)}
              className={`py-1 rounded text-[10px] font-mono border ${
                aspect === a
                  ? "bg-amber-500/20 border-amber-400 text-amber-200"
                  : "bg-[#0D111A] border-slate-800 text-slate-400"
              }`}
            >
              {a}
            </button>
          ))}
        </div>

        <div>
          <label className="flex items-center gap-1 text-[10px] text-slate-300 mb-0.5">
            <Globe className="w-3 h-3 text-cyan-400" />
            <span>{isAr ? "لغة القصة والكتابة والصوت" : "Story, Caption & Voice Language"}</span>
          </label>
          <select
            value={outputLang}
            onChange={(e) => onChangeOutputLang(e.target.value as StoryLanguage)}
            className="w-full bg-[#0D111A] border border-cyan-500/40 rounded px-2 py-1 text-[10px] text-white"
          >
            {STORY_LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        {/* Studio Neural Voice-Over & Optional Background Music */}
        <div className="rounded-md bg-[#0D111A] border border-slate-800 p-2 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-1.5 text-[10px] text-slate-200 cursor-pointer font-medium">
              <input
                type="checkbox"
                checked={voiceOverEnabled}
                onChange={onToggleVoiceOver}
                className="accent-lime-400 rounded"
              />
              <span>{isAr ? "صوت راوي عصبي احترافي" : "Neural Voice Narrator"}</span>
            </label>
            <button
              type="button"
              onClick={onTestVoice}
              disabled={!voiceOverEnabled}
              className="px-1.5 py-0.5 rounded text-[9px] border border-lime-500/40 bg-lime-500/10 text-lime-200 hover:bg-lime-500/20 disabled:opacity-40"
            >
              {isAr ? "تجربة" : "Test"}
            </button>
          </div>
          {voiceOverEnabled && (
            <div className="space-y-1.5">
              <select
                value={voiceId}
                onChange={(e) => onChangeVoiceId(e.target.value)}
                className="w-full bg-slate-900 border border-lime-500/35 rounded px-2 py-1 text-[10px] text-white"
              >
                {availableVoices.map((v) => (
                  <option key={v.id} value={v.id}>
                    {isAr ? v.labelAr : v.labelEn}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-3 gap-1.5 text-[9px] text-slate-400">
                <label className="space-y-0.5">
                  <div className="flex justify-between">
                    <span>{isAr ? "السرعة" : "Rate"}</span>
                    <span className="font-mono text-lime-300">{voiceRate.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min={0.8}
                    max={1.25}
                    step={0.05}
                    value={voiceRate}
                    onChange={(e) => onChangeVoiceRate(parseFloat(e.target.value))}
                    className="w-full accent-lime-400 h-1"
                  />
                </label>
                <label className="space-y-0.5">
                  <div className="flex justify-between">
                    <span>{isAr ? "النبرة" : "Pitch"}</span>
                    <span className="font-mono text-lime-300">
                      {voicePitchHz >= 0 ? `+${voicePitchHz}` : voicePitchHz}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-15}
                    max={15}
                    step={1}
                    value={voicePitchHz}
                    onChange={(e) => onChangeVoicePitchHz(parseInt(e.target.value, 10))}
                    className="w-full accent-lime-400 h-1"
                  />
                </label>
                <label className="space-y-0.5">
                  <div className="flex justify-between">
                    <span>{isAr ? "الصوت" : "Vol"}</span>
                    <span className="font-mono text-lime-300">{Math.round(voiceVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1.35}
                    step={0.05}
                    value={voiceVolume}
                    onChange={(e) => onChangeVoiceVolume(parseFloat(e.target.value))}
                    className="w-full accent-lime-400 h-1"
                  />
                </label>
              </div>
            </div>
          )}

          <div className="pt-1 border-t border-slate-800/80 space-y-1.5">
            <div className="flex items-center justify-between text-[10px] text-slate-300">
              <span className="flex items-center gap-1">
                <Music className="w-3 h-3 text-fuchsia-400" />
                <span>{isAr ? "موسيقى خلفية (اختياري)" : "Background Music (Optional)"}</span>
              </span>
              {musicMood !== "none" && (
                <span className="text-[9px] font-mono text-fuchsia-300">
                  {Math.round(musicVolume * 100)}%
                </span>
              )}
            </div>
            <div className="flex gap-1">
              <select
                value={musicMood}
                onChange={(e) => onChangeMusicMood(e.target.value as MusicMood)}
                className="flex-1 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[10px] text-white min-w-0"
              >
                {MUSIC_MOODS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {isAr ? m.ar : m.en}
                  </option>
                ))}
                {customMusicName && (
                  <option value="custom">
                    {isAr ? `ملف مخصص: ${customMusicName}` : `Custom: ${customMusicName}`}
                  </option>
                )}
              </select>
              <input
                ref={musicInputRef}
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onUploadCustomMusic(file);
                }}
              />
              <button
                type="button"
                onClick={() => musicInputRef.current?.click()}
                title={isAr ? "رفع ملف موسيقى MP3/WAV" : "Upload MP3/WAV music"}
                className="px-2 py-1 rounded border border-fuchsia-500/40 bg-fuchsia-500/10 text-fuchsia-200 hover:bg-fuchsia-500/20 text-[10px] shrink-0"
              >
                <Upload className="w-3 h-3" />
              </button>
            </div>
            {musicMood !== "none" && (
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={musicVolume}
                onChange={(e) => onChangeMusicVolume(parseFloat(e.target.value))}
                className="w-full accent-fuchsia-400 h-1"
              />
            )}
          </div>
        </div>

        <div>
          <label className="block text-[10px] text-slate-400 mb-0.5">
            {isAr ? "النموذج المجاني للذكاء الاصطناعي" : "Free AI Model"}
          </label>
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="w-full bg-[#0D111A] border border-slate-700 rounded px-2 py-1 text-[10px] text-slate-100"
          >
            <option value="auto">
              {isAr ? "⚡ تلقائي (الأسرع والأكثر توفراً)" : "⚡ Auto (Fastest Available)"}
            </option>
            {modelOptions.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        {!forcedVideoStyle && onToggleThreeJs && (
          <button
            type="button"
            onClick={onToggleThreeJs}
            className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border text-start transition-colors ${
              threeJsEnabled
                ? "bg-gradient-to-r from-cyan-500/20 to-amber-500/15 border-cyan-400/70 text-cyan-100"
                : "bg-[#0D111A] border-slate-800 text-slate-300 hover:border-cyan-500/40"
            }`}
          >
            <div className="min-w-0">
              <div className="text-[10.5px] font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-cyan-300 shrink-0" />
                <span>{isAr ? "مولد Three.js 3D الذكي" : "Three.js Smart 3D Generator"}</span>
              </div>
              <div className="text-[9px] text-slate-400 truncate mt-0.5">
                {isAr
                  ? "يولّد مجسمات وشخصيات وبيئة ثلاثية الأبعاد حسب القصة"
                  : "Generates custom 3D objects, sculpted cast & world for story"}
              </div>
            </div>
            <span
              className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${
                threeJsEnabled
                  ? "bg-cyan-400 text-slate-950"
                  : "bg-slate-800 text-slate-400"
              }`}
            >
              {threeJsEnabled ? (isAr ? "مفعّل" : "ON") : isAr ? "إيقاف" : "OFF"}
            </span>
          </button>
        )}

        {errorMsg && (
          <div className="rounded-md border border-red-500/40 bg-red-500/10 px-2.5 py-1.5 text-[10px] text-red-200 leading-relaxed">
            {errorMsg}
          </div>
        )}

        <button
          type="button"
          onClick={handleGenerate}
          disabled={isGenerating}
          className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg font-semibold text-xs shadow-lg transition-all disabled:opacity-60 ${
            isPixar || isPixar2D
              ? "bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 hover:brightness-110 text-slate-950 shadow-orange-500/20"
              : isGhibli
              ? "bg-gradient-to-r from-emerald-400 via-teal-400 to-lime-300 hover:brightness-110 text-slate-950 shadow-emerald-500/20"
              : isLego
              ? "bg-gradient-to-r from-yellow-400 via-amber-400 to-red-400 hover:brightness-110 text-slate-950 shadow-yellow-500/20"
              : extendedMeta
              ? `bg-gradient-to-r ${extendedMeta.buttonGradient} hover:brightness-110 text-slate-950`
              : "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-amber-500/15"
          }`}
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>
                {isPixar
                  ? isAr
                    ? "جارٍ إخراج فيلم بيكسار 3D..."
                    : "Directing Pixar 3D Story..."
                  : isPixar2D
                  ? isAr
                    ? "جارٍ توليد فيديو بيكسار 2D..."
                    : "Generating Pixar 2D Video..."
                  : isGhibli
                  ? isAr
                    ? "جارٍ رسم فيديو جيبلي..."
                    : "Painting Ghibli Story..."
                  : isLego
                  ? isAr
                    ? "جارٍ بناء فيديو ليغو..."
                    : "Building LEGO Story..."
                  : extendedMeta
                  ? isAr
                    ? `جارٍ توليد فيديو ${extendedMeta.ar}...`
                    : `Generating ${extendedMeta.en} Video...`
                  : isAr
                  ? "جارٍ تأليف وإخراج القصة..."
                  : "Generating Storyboard..."}
              </span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {isPixar
                  ? isAr
                    ? "توليد فيديو بيكسار 3D بالذكاء"
                    : "Generate Pixar 3D Story"
                  : isPixar2D
                  ? isAr
                    ? "توليد فيديو بيكسار 2D بالذكاء"
                    : "Generate Pixar 2D Video"
                  : isGhibli
                  ? isAr
                    ? "توليد فيديو جيبلي بالذكاء"
                    : "Generate Ghibli Video"
                  : isLego
                  ? isAr
                    ? "توليد فيديو ليغو بالذكاء"
                    : "Generate LEGO Video"
                  : extendedMeta
                  ? isAr
                    ? `توليد فيديو ${extendedMeta.ar} بالذكاء`
                    : `Generate ${extendedMeta.en} Video`
                  : isAr
                  ? "توليد فيديو القصة بالذكاء"
                  : "Generate AI Story Video"}
              </span>
            </>
          )}
        </button>
      </div>

      {/* Storyboard Scenes List + Locked Character Bible + Sync Button */}
      {story && (
        <div className="space-y-2.5 pt-2 border-t border-slate-800">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                <Film className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">{story.storyTitle}</span>
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">
                {story.summary || story.sourceSummary}
              </div>
              <div className="text-[9px] font-mono text-amber-300/90 mt-1">
                {story.scenes.length} {isAr ? "مشاهد" : "scenes"} • {totalSec.toFixed(1)}s
                {syncedSceneCount > 0 && (
                  <span className="text-lime-300">
                    {" "}
                    • {syncedSceneCount}/{story.scenes.length}{" "}
                    {isAr ? "متزامن" : "synced"}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onSyncAllVoices}
                disabled={isSyncingAudio || !voiceOverEnabled}
                title={
                  isAr
                    ? "توليد ومزامنة الصوت العصبي لجميع المشاهد وضبط التوقيت"
                    : "Sync neural voice across all scenes & fit durations"
                }
                className="p-1.5 rounded-md border border-cyan-500/50 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-40"
              >
                {isSyncingAudio ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <AudioLines className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={onToggleVoiceOver}
                title={isAr ? "تشغيل/كتم التعليق الصوتي" : "Toggle Voice-Over"}
                className={`p-1.5 rounded-md border shrink-0 transition-colors ${
                  voiceOverEnabled
                    ? "bg-lime-500/20 border-lime-400/60 text-lime-200"
                    : "bg-slate-900 border-slate-700 text-slate-400 hover:text-white"
                }`}
              >
                {voiceOverEnabled ? (
                  <Volume2 className="w-3.5 h-3.5" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Persistent Character Bible (Cast Continuity across ALL scenes) */}
          {story.characterBible && story.characterBible.length > 0 && (
            <div className="rounded-lg bg-[#0D111A] border border-slate-800 p-2 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-200">
                <Users className="w-3 h-3 text-lime-400" />
                <span>
                  {isAr ? "الشخصيات الثابتة (تُطبق على كل المشاهد)" : "Cast Bible (Locked Across Scenes)"}
                </span>
              </div>
              <div className="space-y-1.5">
                {story.characterBible.map((ch, ci) => (
                  <div
                    key={ch.id}
                    className="rounded border border-slate-800 bg-slate-900/70 p-1.5 space-y-1"
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-3 h-3 rounded-full border border-white/30 shrink-0"
                        style={{ backgroundColor: ch.color }}
                      />
                      <input
                        type="text"
                        value={ch.name}
                        onChange={(e) => {
                          const next = (story.characterBible ?? []).map((item, idx) =>
                            idx === ci ? { ...item, name: e.target.value } : item
                          );
                          onUpdateCharacterBible(next);
                        }}
                        className="flex-1 min-w-0 bg-[#0D111A] border border-slate-700 rounded px-1.5 py-0.5 text-[10px] text-white"
                      />
                      <select
                        value={ch.headStyle}
                        onChange={(e) => {
                          const next = (story.characterBible ?? []).map((item, idx) =>
                            idx === ci
                              ? { ...item, headStyle: e.target.value as HeadStyle }
                              : item
                          );
                          onUpdateCharacterBible(next);
                        }}
                        className="bg-[#0D111A] border border-slate-700 rounded px-1 py-0.5 text-[9px] text-slate-200"
                      >
                        {HEAD_STYLES.map((hs) => (
                          <option key={hs.id} value={hs.id}>
                            {isAr ? hs.ar : hs.en}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] text-slate-400 shrink-0">
                        {isAr ? "الدور:" : "Role:"}
                      </span>
                      <select
                        value={ch.archetype ?? "standard"}
                        onChange={(e) => {
                          const nextArch = e.target.value as CharacterArchetype;
                          const next = (story.characterBible ?? []).map((item, idx) =>
                            idx === ci ? { ...item, archetype: nextArch } : item
                          );
                          onUpdateCharacterBible(next);
                        }}
                        className="flex-1 bg-[#0D111A] border border-slate-700 rounded px-1.5 py-0.5 text-[9px] text-cyan-200"
                      >
                        {STICKMAN_ARCHETYPES.map((arItem) => (
                          <option key={arItem.id} value={arItem.id}>
                            {isAr ? arItem.ar : arItem.en}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] text-slate-400 shrink-0">
                        {isAr ? "الزي:" : "Outfit:"}
                      </span>
                      <select
                        value={ch.outfit ?? "none"}
                        onChange={(e) => {
                          const nextOutfit = e.target.value as OutfitStyle;
                          const next = (story.characterBible ?? []).map((item, idx) =>
                            idx === ci
                              ? {
                                  ...item,
                                  outfit: nextOutfit,
                                  headStyle:
                                    nextOutfit !== "none" &&
                                    item.headStyle !== "crown" &&
                                    item.headStyle !== "visor"
                                      ? "classic"
                                      : item.headStyle,
                                }
                              : item
                          );
                          onUpdateCharacterBible(next);
                        }}
                        className="flex-1 bg-[#0D111A] border border-slate-700 rounded px-1.5 py-0.5 text-[9px] text-amber-200"
                      >
                        {OUTFIT_STYLES.map((os) => (
                          <option key={os.id} value={os.id}>
                            {isAr ? os.ar : os.en}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center gap-1">
                      {BIBLE_COLORS.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => {
                            const next = (story.characterBible ?? []).map((item, idx) =>
                              idx === ci ? { ...item, color: hex } : item
                            );
                            onUpdateCharacterBible(next);
                          }}
                          className={`w-3.5 h-3.5 rounded-full border ${
                            ch.color.toLowerCase() === hex.toLowerCase()
                              ? "border-amber-300 scale-110"
                              : "border-slate-700"
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5 max-h-[260px] overflow-y-auto pe-0.5">
            {story.scenes.map((sc, idx) => {
              const bgSwatch =
                BACKGROUND_THEMES.find((b) => b.id === sc.background)?.swatch ?? "#090d16";
              const isSelected = idx === activeSceneIdx;
              return (
                <div
                  key={sc.id}
                  onClick={() => onSelectScene(idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") onSelectScene(idx);
                  }}
                  className={`rounded-lg border p-2 cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-amber-500/15 border-amber-400/70"
                      : "bg-slate-900/75 border-slate-800 hover:border-slate-600"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-3 h-3 rounded-sm border border-white/25 shrink-0"
                        style={{ backgroundColor: bgSwatch }}
                      />
                      <span className="text-[10px] font-mono text-amber-300 shrink-0">
                        #{idx + 1}
                      </span>
                      <span className="text-[11px] font-medium text-white truncate">
                        {sc.headline}
                      </span>
                    </div>
                    <span className="text-[9px] font-mono text-slate-400 shrink-0">
                      {sc.durationSec.toFixed(1)}s
                    </span>
                  </div>
                  {sc.narration && (
                    <div className="text-[10px] text-slate-300/90 mt-1 line-clamp-2 leading-snug">
                      {sc.narration}
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-1 mt-1.5 pt-1 border-t border-slate-800/70">
                    <span className="text-[9px] font-mono text-slate-400 truncate">
                      {sc.actors.length} {isAr ? "شخصية" : "cast"} •{" "}
                      {sc.setting && sc.setting !== "none" ? `${sc.setting} • ` : ""}
                      {sc.actors[0]?.action ?? "present"}
                    </span>
                    <div
                      className="flex items-center gap-0.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        value={sc.cameraMove}
                        onChange={(e) => {
                          const nextCam = e.target.value as CameraMoveKind;
                          onUpdateStoryScenes(
                            story.scenes.map((item, sIdx) =>
                              sIdx === idx ? { ...item, cameraMove: nextCam } : item
                            )
                          );
                        }}
                        className="bg-[#0D111A] border border-slate-700 rounded px-1 py-0.5 text-[8.5px] text-cyan-200 max-w-[82px]"
                        title={isAr ? "حركة الكاميرا" : "Camera Move"}
                      >
                        {CAMERA_MOVES.map((cm) => (
                          <option key={cm.id} value={cm.id}>
                            {isAr ? cm.ar : cm.en}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        title={isAr ? "توجيه حركة الشخصيات تلقائياً حسب النص" : "Auto-match character motion to script"}
                        onClick={() => {
                          const nextCam = CAMERA_MOVES[(idx + 1) % (CAMERA_MOVES.length - 1)].id;
                          onUpdateStoryScenes(
                            story.scenes.map((item, sIdx) =>
                              sIdx !== idx
                                ? item
                                : {
                                    ...item,
                                    cameraMove: nextCam,
                                    actors: item.actors.map((a, aIdx) => ({
                                      ...a,
                                      action: inferActionFromScript(
                                        `${item.headline} ${item.narration}`,
                                        item.setting,
                                        item.emotion ?? a.expression,
                                        aIdx
                                      ),
                                    })),
                                  }
                            )
                          );
                        }}
                        className="p-0.5 text-amber-300 hover:text-amber-200"
                      >
                        <Sparkles className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveScene(idx, -1)}
                        className="p-0.5 text-slate-400 hover:text-white disabled:opacity-30"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === story.scenes.length - 1}
                        onClick={() => moveScene(idx, 1)}
                        className="p-0.5 text-slate-400 hover:text-white disabled:opacity-30"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={story.scenes.length <= 1}
                        onClick={() => deleteScene(idx)}
                        className="p-0.5 text-slate-400 hover:text-red-400 disabled:opacity-30"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onAddBlankScene}
            className="w-full flex items-center justify-center gap-1 py-1.5 rounded-md border border-slate-700 bg-slate-900 text-[11px] text-slate-200 hover:border-amber-400/60"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isAr ? "إضافة مشهد للقصة" : "Add Scene to Story"}</span>
          </button>
        </div>
      )}
    </div>
  );
}
