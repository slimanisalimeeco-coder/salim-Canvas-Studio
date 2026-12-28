import { useRef, useState } from "react";
import {
  AudioLines,
  Car,
  ClipboardPaste,
  Clock,
  FileText,
  Film,
  Globe,
  Loader2,
  MapPin,
  Music,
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
  OUTFIT_STYLES,
  PROP_CATALOG,
  SCENE_SETTINGS,
  type OutfitStyle,
  type SceneSetting,
} from "../utils/stickmanArt";
import {
  PIXAR_ACCESSORIES,
  PIXAR_ARCHETYPES,
  PIXAR_HAIR_STYLES,
  type PixarAspect,
  type PixarCharacterAccessory,
  type PixarCharacterArchetype,
  type PixarCharacterBibleEntry,
  type PixarCharacterHairStyle,
  type PixarLightingMood,
  type PixarStoryLanguage,
  type PixarStoryScene,
  type PixarStoryScript,
  type PixarStoryTone,
  type PixarWorldBeautyLevel,
} from "../utils/pixar3DTypes";
import {
  MUSIC_MOODS,
  STORY_LANGUAGES,
  TARGET_DURATION_PRESETS,
  getVoicesForLang,
  type MusicMood,
} from "../utils/storyAudioEngine";

const BIBLE_COLORS = [
  "#0ea5e9",
  "#f59e0b",
  "#fb7185",
  "#10b981",
  "#a855f7",
  "#ef4444",
  "#f8fafc",
  "#ea580c",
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

interface PixarStoryPanelProps {
  lang: Language;
  aspect: PixarAspect;
  onChangeAspect: (a: PixarAspect) => void;
  lightingMood: PixarLightingMood;
  outputLang: PixarStoryLanguage;
  onChangeOutputLang: (l: PixarStoryLanguage) => void;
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
  story: PixarStoryScript | null;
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
  onStoryGenerated: (story: PixarStoryScript) => void;
  onUpdateStoryScenes: (scenes: PixarStoryScene[]) => void;
  onUpdateCharacterBible: (nextBible: PixarCharacterBibleEntry[]) => void;
  onAddBlankScene: () => void;
}

export function PixarStoryPanel({
  lang,
  aspect,
  onChangeAspect,
  lightingMood,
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
}: PixarStoryPanelProps) {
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
  const [tone, setTone] = useState<PixarStoryTone>("cinematic");
  const [outfitPreference, setOutfitPreference] = useState<"auto" | OutfitStyle>("auto");
  const [settingPreference, setSettingPreference] = useState<"auto" | "home_mix" | SceneSetting>(
    "auto"
  );
  const [vehiclePreference, setVehiclePreference] = useState<string>("auto");
  const [beautyLevel, setBeautyLevel] = useState<PixarWorldBeautyLevel>("fantastical");
  const [targetDurationSec, setTargetDurationSec] = useState<number>(45);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const availableVoices = getVoicesForLang(outputLang);
  const sceneCount = Math.max(3, Math.min(10, Math.round(targetDurationSec / 8.5)));

  const handleFilePicked = (file: File | undefined) => {
    setErrorMsg(null);
    if (!file) return;
    const lowerName = file.name.toLowerCase();
    const isPdf = file.type === "application/pdf" || lowerName.endsWith(".pdf");
    const isText =
      file.type.startsWith("text/") ||
      lowerName.endsWith(".txt") ||
      lowerName.endsWith(".md") ||
      lowerName.endsWith(".srt");

    if (!isPdf && !isText) {
      setErrorMsg(
        isAr
          ? "يرجى اختيار ملف PDF أو ملف نصي (.txt / .md / .srt)."
          : "Please select a PDF or text file (.txt / .md / .srt)."
      );
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg(
        isAr ? "حجم الملف يتجاوز 10 ميجابايت." : "File size exceeds the 10 MB limit."
      );
      return;
    }

    if (isText) {
      const reader = new FileReader();
      reader.onload = () => {
        const text = typeof reader.result === "string" ? reader.result : "";
        setPdfName(file.name);
        setPdfBase64("");
        setUploadedFileText(text.slice(0, 24000));
        setPdfSizeLabel(`${Math.max(1, Math.round(file.size / 1024))} KB`);
      };
      reader.onerror = () => {
        setErrorMsg(isAr ? "تعذرت قراءة الملف." : "Failed to read the file.");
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
    reader.onerror = () => {
      setErrorMsg(isAr ? "تعذرت قراءة ملف PDF." : "Failed to read the PDF file.");
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    setErrorMsg(null);
    if (sourceType === "topic" && !topic.trim()) {
      setErrorMsg(isAr ? "اكتب فكرة فيلم بيكسار أولاً." : "Enter a Pixar movie idea first.");
      return;
    }
    if (sourceType === "youtube" && !youtubeUrl.trim()) {
      setErrorMsg(isAr ? "أدخل رابط فيديو يوتيوب أولاً." : "Enter a YouTube video URL first.");
      return;
    }
    if (sourceType === "pdf" && !pdfBase64 && !uploadedFileText.trim()) {
      setErrorMsg(
        isAr ? "ارفع ملف PDF أو ملف نصي أولاً." : "Upload a PDF or text file first."
      );
      return;
    }
    if (sourceType === "paste" && pastedText.trim().length < 20) {
      setErrorMsg(
        isAr ? "الصق نص القصة (20 حرفاً على الأقل)." : "Paste story text (at least 20 characters)."
      );
      return;
    }

    setIsGenerating(true);
    try {
      const resp = await fetch("/api/pixar/generate-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceType,
          lang,
          outputLang,
          tone,
          aspect,
          lightingMood,
          outfitPreference,
          settingPreference,
          vehiclePreference,
          beautyLevel,
          voiceId,
          targetDurationSec,
          sceneCount,
          topic: topic.trim(),
          youtubeUrl: youtubeUrl.trim(),
          pdfName,
          pdfBase64,
          pastedText: sourceType === "pdf" && uploadedFileText ? uploadedFileText : pastedText.trim(),
        }),
      });
      const data = (await resp.json()) as PixarStoryScript & { error?: string };
      if (!resp.ok || !Array.isArray(data.scenes) || data.scenes.length === 0) {
        throw new Error(data.error || "Failed to generate Pixar story.");
      }
      onStoryGenerated(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* 4 Story Sources (matching Stickman) */}
      <div>
        <div className="text-[11px] font-semibold text-slate-200 mb-1.5">
          {isAr ? "مصدر القصة" : "Story Source"}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              { id: "topic", label: isAr ? "موضوع / فكرة" : "Movie Idea", icon: Sparkles },
              { id: "youtube", label: isAr ? "رابط فيديو يوتيوب" : "Video URL", icon: Youtube },
              { id: "pdf", label: isAr ? "ملف PDF / نص" : "PDF / File", icon: FileText },
              { id: "paste", label: isAr ? "لصق نص" : "Paste Text", icon: ClipboardPaste },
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
                    ? "bg-amber-500/20 border-amber-400 text-amber-200 font-medium"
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
              ? "مثال: طفل خليجي وروبوت لطيف يكتشفان سر النجم المضيء في ساحة المسجد..."
              : "e.g. A young adventurer & cute robot buddy follow a glowing star across the village..."
          }
          className="w-full bg-[#0B0F19] border border-slate-700 rounded-md px-2.5 py-2 text-xs text-white placeholder:text-slate-500 resize-none focus:outline-none focus:border-amber-400"
        />
      )}

      {sourceType === "youtube" && (
        <div className="space-y-2 rounded-lg bg-slate-900/70 border border-slate-800 p-2.5">
          <div>
            <label className="block text-[10px] text-slate-400 mb-1">
              {isAr ? "رابط فيديو يوتيوب" : "YouTube Video URL"}
            </label>
            <input
              type="url"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full bg-[#0B0F19] border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500"
            />
          </div>
          <div>
            <label className="block text-[10px] text-slate-400 mb-1">
              {isAr ? "تركيز أو زاوية القصة (اختياري)" : "Focus / Story Angle (optional)"}
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={isAr ? "مثال: ملخص مشوّق بستايل بيكسار" : "e.g., Pixar-style adventure summary"}
              className="w-full bg-[#0B0F19] border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500"
            />
          </div>
          <div>
            <label className="block text-[10px] text-slate-400 mb-1">
              {isAr ? "تفريغ أو ملاحظات الفيديو (اختياري)" : "Transcript / notes (optional)"}
            </label>
            <textarea
              rows={2}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder={
                isAr ? "ألصق نص الفيديو أو أهم النقاط إن وجدت..." : "Paste transcript or key notes..."
              }
              className="w-full bg-[#0B0F19] border border-slate-700 rounded-md px-2.5 py-1.5 text-[11px] text-white placeholder:text-slate-500 resize-none"
            />
          </div>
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
            className="w-full flex flex-col items-center justify-center gap-1.5 px-3 py-3.5 rounded-lg border border-dashed border-amber-500/45 bg-[#0B0F19] hover:bg-slate-900 transition-colors text-center"
          >
            <Upload className="w-5 h-5 text-amber-400" />
            <span className="text-[11px] font-medium text-slate-200 truncate max-w-full">
              {pdfName
                ? `${pdfName} (${pdfSizeLabel})`
                : isAr
                ? "اضغط لاختيار ملف PDF أو نص (حتى 10MB)"
                : "Click to upload PDF or Text file (max 10 MB)"}
            </span>
            <span className="text-[9px] text-slate-500">
              {isAr
                ? "يقرأ النظام المحتوى ويحوّله لفيلم بيكسار 3D كامل"
                : "Turns your file into a full 3D Pixar animated movie"}
            </span>
          </button>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={
              isAr ? "ملاحظات أو تركيز مخصص للفيلم (اختياري)" : "Custom focus / instruction (optional)"
            }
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
              ? "الصق القصة هنا لتحويلها إلى فيلم بيكسار 3D كامل..."
              : "Paste your story script to adapt into a 3D Pixar short..."
          }
          className="w-full bg-[#0B0F19] border border-slate-700 rounded-md px-2.5 py-2 text-xs text-white placeholder:text-slate-500 resize-none focus:outline-none focus:border-amber-400"
        />
      )}

      {/* Language + Tone + Aspect */}
      <div className="grid grid-cols-2 gap-1.5 text-[11px]">
        <div className="space-y-1">
          <label className="flex items-center gap-1 text-[10px] text-amber-300 font-medium">
            <Globe className="w-3 h-3" />
            <span>{isAr ? "لغة الصوت والنص" : "Story Language"}</span>
          </label>
          <select
            value={outputLang}
            onChange={(e) => onChangeOutputLang(e.target.value as PixarStoryLanguage)}
            className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-white"
          >
            {STORY_LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="block text-[10px] text-slate-400 font-medium">
            {isAr ? "أسلوب السرد" : "Story Tone"}
          </label>
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value as PixarStoryTone)}
            className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-white"
          >
            <option value="cinematic">{isAr ? "سينمائي مؤثر" : "Cinematic Heart"}</option>
            <option value="kids">{isAr ? "مغامرة عائلية" : "Family Adventure"}</option>
            <option value="comedy">{isAr ? "كوميدي مرح" : "Playful Comedy"}</option>
            <option value="educational">{isAr ? "تعليمي ملهم" : "Educational"}</option>
            <option value="dramatic">{isAr ? "ملحمي درامي" : "Epic Drama"}</option>
          </select>
        </div>
      </div>

      {/* Cultural Outfit + 3D World + Vehicles */}
      <div className="rounded-lg bg-slate-900/75 border border-slate-800 p-2.5 space-y-2">
        <div className="grid grid-cols-1 gap-1.5 text-[11px]">
          <div>
            <label className="flex items-center gap-1 text-[10px] text-amber-300 mb-0.5">
              <Shirt className="w-3 h-3" />
              <span>{isAr ? "الأزياء الثقافية ثلاثية الأبعاد" : "3D Cultural Outfits"}</span>
            </label>
            <select
              value={outfitPreference}
              onChange={(e) => setOutfitPreference(e.target.value as "auto" | OutfitStyle)}
              className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-white"
            >
              <option value="auto">{isAr ? "تلقائي حسب القصة" : "Auto from Story"}</option>
              {OUTFIT_STYLES.map((o) => (
                <option key={o.id} value={o.id}>
                  {isAr ? o.ar : o.en}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="flex items-center gap-1 text-[10px] text-cyan-300 mb-0.5">
              <MapPin className="w-3 h-3" />
              <span>{isAr ? "عالم ومباني بيكسار 3D" : "3D World & Landmarks"}</span>
            </label>
            <select
              value={settingPreference}
              onChange={(e) =>
                setSettingPreference(e.target.value as "auto" | "home_mix" | SceneSetting)
              }
              className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-white"
            >
              <option value="auto">{isAr ? "تلقائي حسب القصة" : "Auto per Scene"}</option>
              <option value="home_mix">{isAr ? "تبديل داخل البيت وخارجه" : "Indoor + Outdoor Home"}</option>
              {SCENE_SETTINGS.filter((s) => s.id !== "none").map((s) => (
                <option key={s.id} value={s.id}>
                  {isAr ? s.ar : s.en}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="flex items-center gap-1 text-[10px] text-emerald-300 mb-0.5">
              <Car className="w-3 h-3" />
              <span>{isAr ? "المركبات ثلاثية الأبعاد" : "3D Vehicles"}</span>
            </label>
            <select
              value={vehiclePreference}
              onChange={(e) => setVehiclePreference(e.target.value)}
              className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-white"
            >
              <option value="auto">{isAr ? "تلقائي عند السفر" : "Auto when traveling"}</option>
              <option value="none">{isAr ? "بدون مركبات" : "No vehicles"}</option>
              {PROP_CATALOG.filter((p) => VEHICLE_PROP_IDS.has(p.id)).map((v) => (
                <option key={v.id} value={v.id}>
                  {v.emoji} {isAr ? v.ar : v.en}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="flex items-center gap-1 text-[10px] text-fuchsia-300 mb-1">
              <Sparkles className="w-3 h-3" />
              <span>
                {isAr
                  ? "مولد Three.js الذكي (شخصيات وأشياء وبيئة جميلة)"
                  : "Smart 3D Beauty & Richness"}
              </span>
            </label>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  { id: "clean", ar: "هادئ وبسيط", en: "Clean" },
                  { id: "rich", ar: "بيئة غنية", en: "Rich 3D" },
                  { id: "fantastical", ar: "ساحر ومتكامل", en: "Fantastical" },
                ] as const
              ).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBeautyLevel(b.id)}
                  className={`py-1 rounded text-[10px] border transition-colors ${
                    beautyLevel === b.id
                      ? "bg-fuchsia-500/25 border-fuchsia-400 text-fuchsia-100 font-medium"
                      : "bg-[#0B0F19] border-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  {isAr ? b.ar : b.en}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Duration & Aspect */}
      <div className="rounded-lg bg-slate-900/75 border border-slate-800 p-2.5 space-y-2">
        <div className="flex items-center justify-between text-[10px]">
          <span className="flex items-center gap-1 text-amber-300 font-medium">
            <Clock className="w-3 h-3" />
            <span>{isAr ? "المدة الكاملة للفيلم" : "Film Duration"}</span>
          </span>
          <span className="font-mono text-white">
            {targetDurationSec}s · {sceneCount} {isAr ? "مشاهد" : "scenes"}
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
                  ? "bg-amber-500/25 border-amber-400 text-amber-100"
                  : "bg-[#0B0F19] border-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              {isAr ? p.ar : p.en}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-1 pt-1">
          {(["16:9", "9:16", "1:1"] as PixarAspect[]).map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => onChangeAspect(a)}
              className={`py-1 rounded text-[10px] font-mono border ${
                aspect === a
                  ? "bg-cyan-500/20 border-cyan-400 text-cyan-200"
                  : "bg-[#0B0F19] border-slate-800 text-slate-400"
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      {/* Voice & Music */}
      <div className="rounded-lg bg-slate-900/75 border border-slate-800 p-2.5 space-y-2">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
            <AudioLines className="w-3.5 h-3.5 text-amber-400" />
            <span>{isAr ? "المعلق الصوتي والموسيقى" : "Voiceover & Score"}</span>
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
              className="w-full accent-amber-400"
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
              className="w-full accent-cyan-400"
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
            disabled={!story || isSyncingAudio}
            className="py-1 rounded text-[10px] bg-emerald-500/20 border border-emerald-500/50 text-emerald-200 disabled:opacity-40"
          >
            {isSyncingAudio
              ? isAr
                ? "جارٍ المزامنة..."
                : "Syncing..."
              : isAr
              ? `مزامنة (${syncedSceneCount}/${story?.scenes.length ?? 0})`
              : `Sync (${syncedSceneCount}/${story?.scenes.length ?? 0})`}
          </button>
        </div>

        <div className="pt-1 border-t border-slate-800/80 space-y-1.5">
          <div className="flex items-center justify-between text-[10px] text-slate-300">
            <span className="flex items-center gap-1">
              <Music className="w-3 h-3 text-fuchsia-400" />
              <span>{isAr ? "الموسيقى التصويرية" : "Cinema Score"}</span>
            </span>
            <button
              type="button"
              onClick={() => musicInputRef.current?.click()}
              className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-800 text-fuchsia-200 text-[9px]"
            >
              <Upload className="w-2.5 h-2.5" />
              <span>{isAr ? "ملف MP3" : "Custom"}</span>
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
              {isAr ? "صوت الراوي" : "Voice Vol"}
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
                className="w-full accent-fuchsia-400"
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
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-slate-950 hover:brightness-110 transition-all disabled:opacity-50"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{isAr ? "جارٍ بناء فيلم بيكسار 3D..." : "Generating Pixar 3D Story..."}</span>
          </>
        ) : (
          <>
            <Film className="w-4 h-4" />
            <span>{isAr ? "توليد فيلم بيكسار 3D كامل" : "Generate Full Pixar 3D Movie"}</span>
          </>
        )}
      </button>

      {/* Character Bible + Scene List */}
      {story && (
        <div className="space-y-2.5 pt-2 border-t border-slate-800">
          <div className="rounded-lg bg-amber-500/10 border border-amber-400/30 p-2">
            <div className="text-xs font-semibold text-amber-200 truncate">{story.storyTitle}</div>
            {story.sourceSummary && (
              <div className="text-[9px] text-cyan-300 mt-0.5 truncate">{story.sourceSummary}</div>
            )}
            {story.summary && (
              <div className="text-[10px] text-slate-300 mt-0.5 line-clamp-2">{story.summary}</div>
            )}
          </div>

          {story.characterBible.length > 0 && (
            <div className="rounded-lg bg-slate-900/75 border border-slate-800 p-2 space-y-1.5">
              <div className="flex items-center gap-1 text-[10px] font-semibold text-cyan-300">
                <Users className="w-3 h-3" />
                <span>{isAr ? "أبطال فيلم بيكسار 3D" : "Pixar 3D Cast"}</span>
              </div>
              {story.characterBible.map((entry, idx) => (
                <div
                  key={entry.id}
                  className="rounded border border-slate-800 bg-[#0B0F19] p-1.5 space-y-1"
                >
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      value={entry.name}
                      onChange={(e) => {
                        const next = story.characterBible.map((c, i) =>
                          i === idx ? { ...c, name: e.target.value } : c
                        );
                        onUpdateCharacterBible(next);
                      }}
                      className="flex-1 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-[10px] text-white"
                    />
                    <select
                      value={entry.archetype}
                      onChange={(e) => {
                        const next = story.characterBible.map((c, i) =>
                          i === idx
                            ? { ...c, archetype: e.target.value as PixarCharacterArchetype }
                            : c
                        );
                        onUpdateCharacterBible(next);
                      }}
                      className="bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-[9px] text-amber-200"
                    >
                      {PIXAR_ARCHETYPES.map((ar) => (
                        <option key={ar.id} value={ar.id}>
                          {isAr ? ar.ar : ar.en}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex gap-1">
                      {BIBLE_COLORS.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => {
                            const next = story.characterBible.map((c, i) =>
                              i === idx ? { ...c, primaryColor: hex } : c
                            );
                            onUpdateCharacterBible(next);
                          }}
                          className={`w-3.5 h-3.5 rounded-full border ${
                            entry.primaryColor === hex ? "border-white scale-110" : "border-slate-700"
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    <select
                      value={entry.outfit}
                      onChange={(e) => {
                        const next = story.characterBible.map((c, i) =>
                          i === idx ? { ...c, outfit: e.target.value as OutfitStyle } : c
                        );
                        onUpdateCharacterBible(next);
                      }}
                      className="bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-[9px] text-slate-200"
                    >
                      {OUTFIT_STYLES.map((os) => (
                        <option key={os.id} value={os.id}>
                          {isAr ? os.ar : os.en}
                        </option>
                      ))}
                    </select>
                  </div>
                  {entry.archetype !== "cute_robot" && entry.archetype !== "fox_companion" && (
                    <div className="grid grid-cols-2 gap-1 pt-0.5">
                      <select
                        value={entry.hairStyle ?? "short_tousled"}
                        onChange={(e) => {
                          const next = story.characterBible.map((c, i) =>
                            i === idx
                              ? { ...c, hairStyle: e.target.value as PixarCharacterHairStyle }
                              : c
                          );
                          onUpdateCharacterBible(next);
                        }}
                        className="bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-[9px] text-cyan-200"
                      >
                        {PIXAR_HAIR_STYLES.map((hs) => (
                          <option key={hs.id} value={hs.id}>
                            {isAr ? hs.ar : hs.en}
                          </option>
                        ))}
                      </select>
                      <select
                        value={entry.accessory ?? "none"}
                        onChange={(e) => {
                          const next = story.characterBible.map((c, i) =>
                            i === idx
                              ? { ...c, accessory: e.target.value as PixarCharacterAccessory }
                              : c
                          );
                          onUpdateCharacterBible(next);
                        }}
                        className="bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-[9px] text-fuchsia-200"
                      >
                        {PIXAR_ACCESSORIES.map((ac) => (
                          <option key={ac.id} value={ac.id}>
                            {isAr ? ac.ar : ac.en}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-200 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-amber-400" />
              <span>{isAr ? `المشاهد (${story.scenes.length})` : `Scenes (${story.scenes.length})`}</span>
            </span>
            <button
              type="button"
              onClick={onAddBlankScene}
              className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-slate-800 hover:bg-slate-700 text-amber-200"
            >
              <Plus className="w-3 h-3" />
              <span>{isAr ? "مشهد" : "Add"}</span>
            </button>
          </div>

          <div className="space-y-1.5 max-h-52 overflow-y-auto pe-0.5">
            {story.scenes.map((sc, idx) => {
              const active = idx === activeSceneIdx;
              return (
                <div
                  key={sc.id}
                  onClick={() => onSelectScene(idx)}
                  className={`rounded-md border p-2 cursor-pointer transition-colors ${
                    active
                      ? "bg-amber-500/15 border-amber-400"
                      : "bg-[#0B0F19] border-slate-800 hover:border-slate-600"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-semibold text-white truncate">
                      #{idx + 1} · {sc.headline}
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-mono text-amber-300">
                        {sc.durationSec.toFixed(1)}s
                      </span>
                      {story.scenes.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const next = story.scenes
                              .filter((_, i) => i !== idx)
                              .map((s, i) => ({ ...s, sceneNumber: i + 1 }));
                            onUpdateStoryScenes(next);
                          }}
                          className="p-0.5 text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 line-clamp-2 mt-0.5">{sc.narration}</p>
                  {((sc.environmentDesign?.heroLandmark &&
                    sc.environmentDesign.heroLandmark !== "auto") ||
                    (sc.customObjects && sc.customObjects.length > 0)) && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {sc.environmentDesign?.heroLandmark &&
                        sc.environmentDesign.heroLandmark !== "auto" && (
                          <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/30 text-[9px] text-cyan-200">
                            {sc.environmentDesign.heroLandmark}
                          </span>
                        )}
                      {sc.customObjects?.map((obj) => (
                        <span
                          key={obj.id}
                          className="px-1.5 py-0.5 rounded bg-fuchsia-500/15 border border-fuchsia-500/30 text-[9px] text-fuchsia-200"
                        >
                          {obj.label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
