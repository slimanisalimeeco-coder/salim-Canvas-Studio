import { useState } from "react";
import {
  Camera,
  Loader2,
  Mic,
  Newspaper,
  Radio,
  Sparkles,
  Tv,
  Users,
  Video,
} from "lucide-react";
import { Language } from "../types";
import {
  AspectOption,
  GeneratedStoryScript,
  StoryLanguage,
  VideoStyleId,
} from "../utils/stickmanEngine";
import {
  JOURNALIST_FORMATS,
  JournalistFormatId,
  JournalistOverlayConfig,
  getJournalistFormatMeta,
} from "../utils/journalistStudioTypes";

interface JournalistStudioPanelProps {
  lang: Language;
  aspect: AspectOption;
  outputLang: StoryLanguage;
  videoStyle: VideoStyleId;
  config: JournalistOverlayConfig;
  onChangeConfig: (next: JournalistOverlayConfig) => void;
  onSelectFormat: (formatId: JournalistFormatId) => void;
  onStoryGenerated: (story: GeneratedStoryScript) => void;
}

const FORMAT_ICONS: Record<JournalistFormatId, typeof Tv> = {
  news_desk: Tv,
  interview: Mic,
  field_report: Radio,
  press_conference: Camera,
  live_audience: Users,
  documentary: Video,
};

export function JournalistStudioPanel({
  lang,
  aspect,
  outputLang,
  videoStyle,
  config,
  onChangeConfig,
  onSelectFormat,
  onStoryGenerated,
}: JournalistStudioPanelProps) {
  const isAr = lang === "ar";
  const [topic, setTopic] = useState("");
  const [sceneCount, setSceneCount] = useState(4);
  const [durationSec, setDurationSec] = useState(30);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const activeMeta = getJournalistFormatMeta(config.format);

  const handleGenerateBroadcast = async () => {
    const cleanTopic = topic.trim();
    if (!cleanTopic) {
      setErrorMsg(
        isAr
          ? "يرجى كتابة موضوع النشرة أو الحوار أو التقرير أولاً."
          : "Please enter a news, interview, or documentary topic first."
      );
      return;
    }
    setErrorMsg(null);
    setIsGenerating(true);
    try {
      const resp = await fetch("/api/stickman/generate-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceType: "topic",
          topic: cleanTopic,
          aspect,
          lang: isAr ? "ar" : "en",
          outputLang,
          scriptType: activeMeta.defaultScriptType,
          journalistFormat: config.format,
          anchorName: config.anchorName.trim(),
          guestName: activeMeta.hasGuest ? config.guestName.trim() : "",
          videoStyle,
          styleLocked: true,
          sceneCount,
          targetDurationSec: durationSec,
          settingPreference: activeMeta.defaultSetting,
          tone: config.format === "documentary" ? "educational" : "cinematic",
        }),
      });
      const json = (await resp.json()) as GeneratedStoryScript & { error?: string };
      if (!resp.ok || json.error || !Array.isArray(json.scenes)) {
        throw new Error(json.error || "Broadcast generation failed");
      }
      onStoryGenerated({
        ...json,
        outputLang,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Studio Banner */}
      <div className="rounded-xl border border-red-500/35 bg-gradient-to-br from-red-950/50 via-slate-900 to-slate-950 p-2.5">
        <div className="flex items-center gap-2 text-red-200 font-semibold text-xs">
          <Newspaper className="w-4 h-4 text-red-400" />
          <span>{isAr ? "استوديو الصحفي والإعلام" : "Journalist Broadcast Studio"}</span>
        </div>
        <p className="text-[10px] text-slate-300/90 mt-1 leading-relaxed">
          {isAr
            ? "اختر صيغة التغطية الصحفية: نشرة أخبار، حوار، قلب الحدث، ملتقى صحفي، حصة بالجمهور، أو وثائقي."
            : "Choose your broadcast format: news desk, 1-on-1 interview, live field report, press conference, audience show, or documentary."}
        </p>
      </div>

      {/* 6 Broadcast Formats Grid */}
      <div className="grid grid-cols-2 gap-1.5">
        {JOURNALIST_FORMATS.map((fmt) => {
          const Icon = FORMAT_ICONS[fmt.id];
          const isActive = config.format === fmt.id;
          return (
            <button
              key={fmt.id}
              type="button"
              onClick={() => onSelectFormat(fmt.id)}
              className={`rounded-lg border p-2 text-start transition-all ${
                isActive
                  ? "bg-red-500/20 border-red-400 text-white shadow-sm"
                  : "bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600"
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Icon
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: isActive ? fmt.accentColor : "#94a3b8" }}
                />
                <span className="text-[10.5px] font-semibold truncate">
                  {isAr ? fmt.ar : fmt.en}
                </span>
              </div>
              <div className="text-[9px] text-slate-400 mt-1 line-clamp-2 leading-tight">
                {isAr ? fmt.descAr : fmt.descEn}
              </div>
            </button>
          );
        })}
      </div>

      {/* Broadcast Identity Fields */}
      <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5 space-y-2">
        <div className="text-[10px] font-semibold text-slate-200">
          {isAr ? "بيانات البث والشريط" : "Broadcast Identity & HUD"}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <div>
            <label className="block text-[9px] text-slate-400 mb-0.5">
              {isAr ? "اسم القناة" : "Channel Name"}
            </label>
            <input
              type="text"
              value={config.channelName}
              onChange={(e) => onChangeConfig({ ...config, channelName: e.target.value })}
              className="w-full bg-[#0D111A] border border-slate-700 rounded px-2 py-1 text-[10.5px] text-white"
            />
          </div>
          <div>
            <label className="block text-[9px] text-slate-400 mb-0.5">
              {isAr ? "الموقع / الشارة" : "Location Tag"}
            </label>
            <input
              type="text"
              value={config.locationLabel}
              onChange={(e) => onChangeConfig({ ...config, locationLabel: e.target.value })}
              className="w-full bg-[#0D111A] border border-slate-700 rounded px-2 py-1 text-[10.5px] text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <div>
            <label className="block text-[9px] text-slate-400 mb-0.5">
              {isAr ? "اسم الصحفي / المقدم" : "Journalist / Host"}
            </label>
            <input
              type="text"
              value={config.anchorName}
              onChange={(e) => onChangeConfig({ ...config, anchorName: e.target.value })}
              className="w-full bg-[#0D111A] border border-slate-700 rounded px-2 py-1 text-[10.5px] text-white"
            />
          </div>
          {activeMeta.hasGuest && (
            <div>
              <label className="block text-[9px] text-slate-400 mb-0.5">
                {isAr ? "اسم الضيف" : "Guest Name"}
              </label>
              <input
                type="text"
                value={config.guestName}
                onChange={(e) => onChangeConfig({ ...config, guestName: e.target.value })}
                className="w-full bg-[#0D111A] border border-slate-700 rounded px-2 py-1 text-[10.5px] text-white"
              />
            </div>
          )}
        </div>

        <div>
          <label className="block text-[9px] text-slate-400 mb-0.5">
            {isAr ? "نص شريط الأخبار العاجلة" : "Breaking Ticker Text"}
          </label>
          <input
            type="text"
            value={config.tickerText}
            onChange={(e) => onChangeConfig({ ...config, tickerText: e.target.value })}
            className="w-full bg-[#0D111A] border border-slate-700 rounded px-2 py-1 text-[10.5px] text-white"
          />
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <label className="flex items-center gap-1 text-[10px] text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={config.showLiveBadge}
              onChange={(e) => onChangeConfig({ ...config, showLiveBadge: e.target.checked })}
              className="accent-red-500"
            />
            {isAr ? "شارة مباشر" : "LIVE Badge"}
          </label>
          <label className="flex items-center gap-1 text-[10px] text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={config.showLowerThird}
              onChange={(e) => onChangeConfig({ ...config, showLowerThird: e.target.checked })}
              className="accent-sky-500"
            />
            {isAr ? "بطاقة الأسماء" : "Lower-Third"}
          </label>
          <label className="flex items-center gap-1 text-[10px] text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={config.showTicker}
              onChange={(e) => onChangeConfig({ ...config, showTicker: e.target.checked })}
              className="accent-amber-500"
            />
            {isAr ? "شريط الأخبار" : "News Ticker"}
          </label>
        </div>
      </div>

      {/* AI Episode / Report Generator */}
      <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5 space-y-2">
        <div className="text-[10px] font-semibold text-amber-300 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>
            {isAr ? "توليد تغطية صحفية كاملة بالذكاء" : "AI Full Broadcast Generator"}
          </span>
        </div>
        <textarea
          rows={3}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder={
            isAr
              ? "مثال: تغطية إطلاق مشروع طاقة شمسية جديد في الصحراء مع لقاء الخبير..."
              : "e.g. Live coverage of a new solar energy landmark with expert interview..."
          }
          className="w-full bg-[#0D111A] border border-slate-700 rounded-md px-2.5 py-1.5 text-[11px] text-white placeholder-slate-500 resize-none"
        />
        <div className="grid grid-cols-2 gap-1.5">
          <div>
            <label className="block text-[9px] text-slate-400 mb-0.5">
              {isAr ? "عدد المشاهد" : "Scenes"}
            </label>
            <select
              value={sceneCount}
              onChange={(e) => setSceneCount(Number(e.target.value))}
              className="w-full bg-[#0D111A] border border-slate-700 rounded px-2 py-1 text-[10.5px] text-white"
            >
              {[2, 3, 4, 5, 6, 8].map((n) => (
                <option key={n} value={n}>
                  {n} {isAr ? "مشاهد" : "scenes"}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[9px] text-slate-400 mb-0.5">
              {isAr ? "المدة التقريبية" : "Duration"}
            </label>
            <select
              value={durationSec}
              onChange={(e) => setDurationSec(Number(e.target.value))}
              className="w-full bg-[#0D111A] border border-slate-700 rounded px-2 py-1 text-[10.5px] text-white"
            >
              {[15, 25, 30, 45, 60, 90].map((s) => (
                <option key={s} value={s}>
                  {s}s
                </option>
              ))}
            </select>
          </div>
        </div>

        {errorMsg && (
          <div className="text-[10px] text-red-300 bg-red-950/50 border border-red-500/30 rounded px-2 py-1">
            {errorMsg}
          </div>
        )}

        <button
          type="button"
          disabled={isGenerating}
          onClick={() => void handleGenerateBroadcast()}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 disabled:opacity-50 text-white text-[11px] font-semibold transition-all"
        >
          {isGenerating ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Sparkles className="w-3.5 h-3.5" />
          )}
          {isGenerating
            ? isAr
              ? "جاري إعداد البث والمشاهد..."
              : "Directing broadcast..."
            : isAr
            ? `توليد ${activeMeta.ar} كاملة`
            : `Generate Full ${activeMeta.en}`}
        </button>
      </div>
    </div>
  );
}
