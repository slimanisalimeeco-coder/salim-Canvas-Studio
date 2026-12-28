import { useState } from "react";
import {
  Clapperboard,
  Film,
  Image as ImageIcon,
  ImagePlus,
  Orbit,
  Settings2,
  Sparkles,
  Volume2,
  Wand2,
} from "lucide-react";
import {
  AI_MODEL_CATALOG,
  AIModelOption,
  AspectRatioOption,
  CanvasNode,
  GenerationSettings,
  Language,
  NarrativeBeat,
  ResolutionOption,
  VideoAspectRatio,
  VideoCameraMotion,
  VideoGenerationSettings,
  VideoModelId,
} from "../types";

export interface NarrativePlanResult {
  refinedVideoPrompt: string;
  narrativeSummary: string;
  audioCueNote: string;
  beats: NarrativeBeat[];
}

interface CanvasPromptBarProps {
  lang: Language;
  nodes: CanvasNode[];
  settings: GenerationSettings;
  videoSettings: VideoGenerationSettings;
  modelsCatalog?: AIModelOption[];
  autoSwitch?: boolean;
  onToggleAutoSwitch?: (next: boolean) => void;
  selectedReferenceCount: number;
  isGenerating: boolean;
  isEnhancing: boolean;
  isPlanningNarrative: boolean;
  onChangeSettings: (next: GenerationSettings) => void;
  onChangeVideoSettings: (next: VideoGenerationSettings) => void;
  onEnhancePrompt: (rawPrompt: string) => Promise<string | null>;
  onPlanVideoNarrative: (
    rawPrompt: string,
    videoSettings: VideoGenerationSettings
  ) => Promise<NarrativePlanResult | null>;
  onGenerate: (prompt: string, useSelectedReference: boolean) => void;
  onGenerateVideo: (
    prompt: string,
    videoSettings: VideoGenerationSettings,
    plan?: NarrativePlanResult | null
  ) => void;
  onGenerateAudio: (prompt: string, category: string, durationSec: number) => void;
  onGenerateSplat: (prompt: string, pointBudget: number, pointScale: number) => void;
}

export function CanvasPromptBar({
  lang,
  nodes,
  settings,
  videoSettings,
  modelsCatalog = AI_MODEL_CATALOG,
  autoSwitch = true,
  onToggleAutoSwitch,
  selectedReferenceCount,
  isGenerating,
  isEnhancing,
  isPlanningNarrative,
  onChangeSettings,
  onChangeVideoSettings,
  onEnhancePrompt,
  onPlanVideoNarrative,
  onGenerate,
  onGenerateVideo,
  onGenerateAudio,
  onGenerateSplat,
}: CanvasPromptBarProps) {
  const [mode, setMode] = useState<"image" | "video" | "audio" | "splat">("image");
  const [prompt, setPrompt] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [useSelectedRef, setUseSelectedRef] = useState(true);
  const [narrativePlan, setNarrativePlan] = useState<NarrativePlanResult | null>(null);
  const [audioCategory, setAudioCategory] = useState<"ambient" | "foley" | "sfx_impact" | "ui_chime" | "synth_drone">("ambient");
  const [audioDuration, setAudioDuration] = useState(5);
  const [splatPointBudget, setSplatPointBudget] = useState(3200);
  const [splatPointScale, setSplatPointScale] = useState(1.25);

  const visualNodes = nodes.filter(
    (n) => Boolean(n.imageUrl || n.isolatedImageUrl || n.svgArtwork)
  );

  const handleEnhance = async () => {
    if (!prompt.trim() || isEnhancing) return;
    const enhanced = await onEnhancePrompt(prompt.trim());
    if (enhanced) {
      setPrompt(enhanced);
    }
  };

  const handlePlanNarrative = async () => {
    if (!prompt.trim() || isPlanningNarrative) return;
    const plan = await onPlanVideoNarrative(prompt.trim(), videoSettings);
    if (plan) {
      setNarrativePlan(plan);
      setPrompt(plan.refinedVideoPrompt);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isGenerating) return;
    if (mode === "image") {
      onGenerate(prompt.trim(), useSelectedRef && selectedReferenceCount > 0);
    } else if (mode === "video") {
      onGenerateVideo(prompt.trim(), videoSettings, narrativePlan);
    } else if (mode === "audio") {
      onGenerateAudio(prompt.trim(), audioCategory, audioDuration);
    } else {
      onGenerateSplat(prompt.trim(), splatPointBudget, splatPointScale);
    }
  };

  return (
    <div
      dir={lang === "ar" ? "rtl" : "ltr"}
      onPointerDown={(e) => e.stopPropagation()}
      className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-24px)] max-w-4xl"
    >
      {/* Narrative Shot Breakdown Preview (Video Mode) */}
      {mode === "video" && narrativePlan && (
        <div className="mb-2 p-3 rounded-xl bg-[#111622]/96 backdrop-blur-md border border-violet-500/40 shadow-2xl space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-violet-300 flex items-center gap-1.5">
              <Clapperboard className="w-3.5 h-3.5" />
              <span>
                {lang === "ar"
                  ? "تخطيط السرد وتفكيك اللقطات"
                  : "Narrative Plan & Shot Breakdown"}
              </span>
            </span>
            <button
              type="button"
              onClick={() => setNarrativePlan(null)}
              className="text-[11px] text-slate-400 hover:text-white"
            >
              {lang === "ar" ? "إخفاء" : "Dismiss"}
            </button>
          </div>
          <p className="text-[11px] text-slate-300">{narrativePlan.narrativeSummary}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {narrativePlan.beats.slice(0, 3).map((beat, idx) => (
              <div
                key={`${beat.beatTitle}-${idx}`}
                className="p-2 rounded bg-slate-900/90 border border-slate-800 space-y-0.5"
              >
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-amber-400">
                  <span className="truncate">{beat.beatTitle}</span>
                  <span>
                    {beat.startSec.toFixed(1)}–{beat.endSec.toFixed(1)}s
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 line-clamp-2">{beat.cameraDirection}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Model & Generation Settings Popover */}
      {showSettings && mode === "image" && (
        <div className="mb-2 p-4 rounded-xl bg-[#131823]/98 backdrop-blur-md border border-slate-700 shadow-2xl space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
            <span className="font-semibold text-slate-100">
              {lang === "ar"
                ? "إعدادات التوليد والنموذج"
                : "Model & Image Generation Settings"}
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              {onToggleAutoSwitch && (
                <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoSwitch}
                    onChange={(e) => onToggleAutoSwitch(e.target.checked)}
                    className="accent-amber-500"
                  />
                  <span>
                    {lang === "ar" ? "تبديل تلقائي عند الفشل" : "Auto-Switch"}
                  </span>
                </label>
              )}
              <select
                value={settings.model}
                onChange={(e) => onChangeSettings({ ...settings, model: e.target.value })}
                className="bg-slate-900 border border-slate-700 rounded-md px-2 py-1 text-[11px] font-mono text-amber-300 max-w-[270px]"
              >
                <optgroup label="NVIDIA NIM (DeepSeek · Qwen · Nemotron)">
                  {modelsCatalog
                    .filter((m) => m.provider === "nvidia")
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                </optgroup>
                <optgroup label="Google Gemini (Optional)">
                  {modelsCatalog
                    .filter((m) => m.provider === "gemini")
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                </optgroup>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <span className="text-[11px] text-slate-400">
                {lang === "ar" ? "نسبة العرض للارتفاع" : "Aspect Ratio"}
              </span>
              <div className="flex gap-1 p-0.5 bg-slate-900 rounded-md border border-slate-800">
                {(["1:1", "3:2", "4:3", "16:9"] as AspectRatioOption[]).map((ar) => (
                  <button
                    key={ar}
                    type="button"
                    onClick={() => onChangeSettings({ ...settings, aspectRatio: ar })}
                    className={`flex-1 py-1 text-[11px] font-mono rounded transition-colors ${
                      settings.aspectRatio === ar
                        ? "bg-amber-500 text-slate-950 font-semibold"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {ar}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] text-slate-400">
                {lang === "ar" ? "الدقة" : "Resolution"}
              </span>
              <div className="flex gap-1 p-0.5 bg-slate-900 rounded-md border border-slate-800">
                {(["1K", "2K", "4K"] as ResolutionOption[]).map((res) => (
                  <button
                    key={res}
                    type="button"
                    onClick={() => onChangeSettings({ ...settings, resolution: res })}
                    className={`flex-1 py-1 text-[11px] font-mono rounded transition-colors ${
                      settings.resolution === res
                        ? "bg-amber-500 text-slate-950 font-semibold"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {res}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] text-slate-400">
                {lang === "ar" ? "عدد النسخ (Batch)" : "Batch Count"}
              </span>
              <div className="flex gap-1 p-0.5 bg-slate-900 rounded-md border border-slate-800">
                {[1, 2, 3, 4].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => onChangeSettings({ ...settings, batchCount: cnt })}
                    className={`flex-1 py-1 text-[11px] font-mono tabular-nums rounded transition-colors ${
                      settings.batchCount === cnt
                        ? "bg-amber-500 text-slate-950 font-semibold"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    x{cnt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">
                {lang === "ar" ? "البذرة (Seed اختياري)" : "Seed (optional)"}
              </span>
              <input
                type="text"
                value={settings.seed}
                onChange={(e) => onChangeSettings({ ...settings, seed: e.target.value })}
                placeholder="Random"
                className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs font-mono text-slate-100 placeholder:text-slate-500"
              />
            </label>

            <label className="flex items-center justify-between pt-4 cursor-pointer">
              <span className="text-slate-300">
                {lang === "ar"
                  ? "تحسين النص تلقائياً بالذكاء"
                  : "Auto-Enhance Prompt"}
              </span>
              <input
                type="checkbox"
                checked={settings.enhancePrompt}
                onChange={(e) =>
                  onChangeSettings({ ...settings, enhancePrompt: e.target.checked })
                }
                className="accent-amber-500 w-4 h-4"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-[11px] text-slate-400">
              {lang === "ar"
                ? "تعليمات النظام والقيود (System Instruction)"
                : "System Instruction / Style Constraint"}
            </span>
            <input
              type="text"
              value={settings.systemInstruction}
              onChange={(e) =>
                onChangeSettings({ ...settings, systemInstruction: e.target.value })
              }
              placeholder={
                lang === "ar"
                  ? "مثال: حافظ على هندسة المشهد والإضاءة، بدون نصوص..."
                  : "e.g., Preserve geometry, lighting & identity. Clean studio backdrop."
              }
              className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500"
            />
          </label>
        </div>
      )}

      {/* Video Generation Toolbar Settings Popover (UE 5.9 Unreal Canvas Controls) */}
      {showSettings && mode === "video" && (
        <div className="mb-2 p-4 rounded-xl bg-[#131823]/98 backdrop-blur-md border border-slate-700 shadow-2xl space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-semibold text-slate-100">
              {lang === "ar"
                ? "إعدادات توليد الفيديو (Start / End Frame & Model)"
                : "Video Model, Start/End Frame & Motion Settings"}
            </span>
            <span className="font-mono text-[11px] text-amber-400">
              {videoSettings.model}
            </span>
          </div>

          {/* Start Frame & End Frame Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">
                {lang === "ar" ? "إطار البداية (Start Frame)" : "Start Frame Node"}
              </span>
              <select
                value={videoSettings.startFrameNodeId}
                onChange={(e) =>
                  onChangeVideoSettings({
                    ...videoSettings,
                    startFrameNodeId: e.target.value,
                  })
                }
                className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-slate-100"
              >
                <option value="">
                  {lang === "ar" ? "-- تلقائي (العقدة المحددة) --" : "-- Auto (Selected Node) --"}
                </option>
                {visualNodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {lang === "ar" ? n.titleAr : n.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">
                {lang === "ar" ? "إطار النهاية (End Frame اختياري)" : "End Frame Node (Optional)"}
              </span>
              <select
                value={videoSettings.endFrameNodeId}
                onChange={(e) =>
                  onChangeVideoSettings({
                    ...videoSettings,
                    endFrameNodeId: e.target.value,
                  })
                }
                className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-slate-100"
              >
                <option value="">
                  {lang === "ar" ? "-- بدون إطار نهاية --" : "-- None (Single Frame Motion) --"}
                </option>
                {visualNodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {lang === "ar" ? n.titleAr : n.title}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Video Model */}
            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">
                {lang === "ar" ? "نموذج الفيديو" : "Video Model"}
              </span>
              <select
                value={videoSettings.model}
                onChange={(e) =>
                  onChangeVideoSettings({
                    ...videoSettings,
                    model: e.target.value as VideoModelId,
                  })
                }
                className="w-full bg-slate-900 border border-slate-700 rounded-md px-2 py-1.5 text-xs font-mono text-slate-100"
              >
                <option value="veo-3-canvas">Veo 3 Canvas (Audio+Motion)</option>
                <option value="seedance-1.5">Seedance 1.5 (Turnaround)</option>
                <option value="luma-ray-2">Luma Ray 2 (Start-End)</option>
                <option value="kling-2.1">Kling 2.1 (Cinematic)</option>
              </select>
            </label>

            {/* Video Aspect Ratio */}
            <div className="space-y-1">
              <span className="text-[11px] text-slate-400">
                {lang === "ar" ? "الأبعاد" : "Aspect Ratio"}
              </span>
              <div className="flex gap-1 p-0.5 bg-slate-900 rounded-md border border-slate-800">
                {(["16:9", "9:16", "1:1", "4:3"] as VideoAspectRatio[]).map((ar) => (
                  <button
                    key={ar}
                    type="button"
                    onClick={() =>
                      onChangeVideoSettings({ ...videoSettings, aspectRatio: ar })
                    }
                    className={`flex-1 py-1 text-[11px] font-mono rounded transition-colors ${
                      videoSettings.aspectRatio === ar
                        ? "bg-amber-500 text-slate-950 font-semibold"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {ar}
                  </button>
                ))}
              </div>
            </div>

            {/* Duration */}
            <div className="space-y-1">
              <span className="text-[11px] text-slate-400">
                {lang === "ar" ? "المدة" : "Duration"}
              </span>
              <div className="flex gap-1 p-0.5 bg-slate-900 rounded-md border border-slate-800">
                {[4, 6, 8, 10].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() =>
                      onChangeVideoSettings({ ...videoSettings, durationSec: sec })
                    }
                    className={`flex-1 py-1 text-[11px] font-mono tabular-nums rounded transition-colors ${
                      videoSettings.durationSec === sec
                        ? "bg-amber-500 text-slate-950 font-semibold"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">
                {lang === "ar" ? "حركة الكاميرا" : "Camera Motion"}
              </span>
              <select
                value={videoSettings.cameraMotion}
                onChange={(e) =>
                  onChangeVideoSettings({
                    ...videoSettings,
                    cameraMotion: e.target.value as VideoCameraMotion,
                  })
                }
                className="w-full bg-slate-900 border border-slate-700 rounded-md px-2 py-1.5 text-xs text-slate-100"
              >
                <option value="dolly_in">Dolly In (Push Forward)</option>
                <option value="orbit">360° Smooth Orbit</option>
                <option value="pan_sweep">Panoramic Pan Sweep</option>
                <option value="turntable">Character Turntable</option>
                <option value="static">Locked Camera + Subject Motion</option>
              </select>
            </label>

            <label className="flex items-center justify-between pt-4 cursor-pointer">
              <span className="text-slate-300 flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {lang === "ar"
                    ? "توليد مؤثرات صوتية مرافقة"
                    : "Ambient Audio / SFX Synthesis"}
                </span>
              </span>
              <input
                type="checkbox"
                checked={videoSettings.enableAudioCue}
                onChange={(e) =>
                  onChangeVideoSettings({
                    ...videoSettings,
                    enableAudioCue: e.target.checked,
                  })
                }
                className="accent-amber-500 w-4 h-4"
              />
            </label>
          </div>
        </div>
      )}

      {/* Audio Synth Settings Popover */}
      {showSettings && mode === "audio" && (
        <div className="mb-2 p-4 rounded-xl bg-[#131823]/98 backdrop-blur-md border border-slate-700 shadow-2xl space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-semibold text-slate-100">
              {lang === "ar" ? "إعدادات توليد الصوت والمؤثرات (SoundWave)" : "Audio & Foley Synth Settings (SoundWave)"}
            </span>
            <span className="font-mono text-[11px] text-amber-400">WebAudio · 44.1kHz WAV</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">
                {lang === "ar" ? "فئة الصوت" : "Sound Category"}
              </span>
              <select
                value={audioCategory}
                onChange={(e) => setAudioCategory(e.target.value as typeof audioCategory)}
                className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-slate-100"
              >
                <option value="ambient">Ambient Atmosphere</option>
                <option value="foley">Foley Movement / Texture</option>
                <option value="sfx_impact">Cinematic SFX Impact</option>
                <option value="ui_chime">UI Notification Chime</option>
                <option value="synth_drone">Synth Drone Pad</option>
              </select>
            </label>
            <div className="space-y-1">
              <span className="text-[11px] text-slate-400">
                {lang === "ar" ? "مدة المقطع" : "Duration"}
              </span>
              <div className="flex gap-1 p-0.5 bg-slate-900 rounded-md border border-slate-800">
                {[3, 5, 7, 10].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setAudioDuration(sec)}
                    className={`flex-1 py-1 text-[11px] font-mono tabular-nums rounded transition-colors ${
                      audioDuration === sec
                        ? "bg-amber-500 text-slate-950 font-semibold"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Gaussian Splat Settings Popover */}
      {showSettings && mode === "splat" && (
        <div className="mb-2 p-4 rounded-xl bg-[#131823]/98 backdrop-blur-md border border-slate-700 shadow-2xl space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-semibold text-slate-100">
              {lang === "ar" ? "إعدادات السحابة النقطية (Gaussian Splat .PLY)" : "Gaussian Splat Generation (.PLY)"}
            </span>
            <span className="font-mono text-[11px] text-cyan-300">UE 5.9 Radiance Cloud</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>{lang === "ar" ? "عدد النقاط" : "Point Budget"}</span>
                <span className="font-mono tabular-nums text-cyan-300">{splatPointBudget.toLocaleString()} pts</span>
              </div>
              <input
                type="range"
                min={1200}
                max={9000}
                step={400}
                value={splatPointBudget}
                onChange={(e) => setSplatPointBudget(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>{lang === "ar" ? "حجم النقطة" : "Point Scale Factor"}</span>
                <span className="font-mono tabular-nums text-cyan-300">{splatPointScale.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2.6}
                step={0.1}
                value={splatPointScale}
                onChange={(e) => setSplatPointScale(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </label>
          </div>
        </div>
      )}

      {/* Bottom Prompt Toolbar */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-wrap sm:flex-nowrap items-center gap-2 p-2 rounded-xl bg-[#111622]/95 backdrop-blur-md border border-slate-700/90 shadow-2xl"
      >
        {/* Multimodal Mode Switch (Image | Video | Audio | Splat) */}
        <div className="flex items-center p-0.5 rounded-lg bg-slate-900 border border-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => setMode("image")}
            className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              mode === "image"
                ? "bg-amber-500 text-slate-950 font-semibold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <ImageIcon className="w-3 h-3" />
            <span>{lang === "ar" ? "صورة" : "Image"}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("video")}
            className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              mode === "video"
                ? "bg-amber-500 text-slate-950 font-semibold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Film className="w-3 h-3" />
            <span>{lang === "ar" ? "فيديو" : "Video"}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("audio")}
            className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              mode === "audio"
                ? "bg-amber-500 text-slate-950 font-semibold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Volume2 className="w-3 h-3" />
            <span>{lang === "ar" ? "صوت" : "Audio"}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("splat")}
            className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              mode === "splat"
                ? "bg-cyan-400 text-slate-950 font-semibold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Orbit className="w-3 h-3" />
            <span>{lang === "ar" ? "سحابة 3D" : "Splat"}</span>
          </button>
        </div>

        {/* Reference Toggle (Image Mode) */}
        {mode === "image" && selectedReferenceCount > 0 && (
          <button
            type="button"
            onClick={() => setUseSelectedRef((v) => !v)}
            title={
              lang === "ar"
                ? "استخدام العقدة المحددة كصورة مرجعية"
                : "Use selected canvas node as reference image"
            }
            className={`flex items-center gap-1 px-2 py-1.5 rounded-lg border text-[11px] font-mono tabular-nums transition-colors whitespace-nowrap shrink-0 ${
              useSelectedRef
                ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
                : "bg-slate-900 border-slate-800 text-slate-400"
            }`}
          >
            <ImagePlus className="w-3.5 h-3.5" />
            <span>Ref ({selectedReferenceCount})</span>
          </button>
        )}

        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={
            mode === "image"
              ? lang === "ar"
                ? "اكتب وصف الصورة لتوليدها مباشرة على اللوحة..."
                : "Describe an image to generate directly onto the canvas..."
              : mode === "video"
              ? lang === "ar"
                ? "اكتب مشهد الفيديو أو حركة الكاميرا بين إطار البداية والنهاية..."
                : "Describe camera motion, narrative action, or Start→End frame transition..."
              : mode === "audio"
              ? lang === "ar"
                ? "صف المؤثر الصوتي أو البيئة الصوتية (مثال: صدى معبد مع رياح معدنية)..."
                : "Describe sound effect or ambient foley (e.g., cavern stone echo with metallic wind)..."
              : lang === "ar"
              ? "صف مشهد السحابة النقطية 3D (مثال: أعمدة بازلتية مع إضاءة ذهبية متطايرة)..."
              : "Describe 3D Gaussian Splat scene (e.g., sunlit obsidian colonnade point cloud)..."
          }
          className="flex-1 min-w-[160px] bg-transparent px-2 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
        />

        <div className="flex items-center gap-1.5 shrink-0">
          {mode === "image" ? (
            <button
              type="button"
              disabled={!prompt.trim() || isEnhancing}
              onClick={handleEnhance}
              title={
                lang === "ar"
                  ? "تحسين وتوسيع الوصف بالذكاء الاصطناعي"
                  : "Enhance Prompt with AI"
              }
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 hover:border-amber-500 disabled:opacity-45 transition-colors whitespace-nowrap"
            >
              <Wand2 className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">
                {isEnhancing
                  ? lang === "ar"
                    ? "تحسين..."
                    : "Enhancing..."
                  : lang === "ar"
                  ? "تحسين"
                  : "Enhance"}
              </span>
            </button>
          ) : mode === "video" ? (
            <button
              type="button"
              disabled={!prompt.trim() || isPlanningNarrative}
              onClick={handlePlanNarrative}
              title={
                lang === "ar"
                  ? "تخطيط السرد وتفكيك اللقطات بالذكاء"
                  : "Plan Narrative & Breakdown Video Prompt"
              }
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 hover:border-violet-500 disabled:opacity-45 transition-colors whitespace-nowrap"
            >
              <Clapperboard className="w-3.5 h-3.5 text-violet-400" />
              <span className="hidden sm:inline">
                {isPlanningNarrative
                  ? lang === "ar"
                    ? "تخطيط..."
                    : "Planning..."
                  : lang === "ar"
                  ? "تخطيط السرد"
                  : "Plan Shot"}
              </span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => setShowSettings((s) => !s)}
            title={
              mode === "image"
                ? lang === "ar"
                  ? "إعدادات النموذج والأبعاد"
                  : "Model & Aspect Ratio Settings"
                : mode === "video"
                ? lang === "ar"
                  ? "إعدادات نموذج الفيديو وإطارات البداية/النهاية"
                  : "Video Model & Start/End Frame Settings"
                : mode === "audio"
                ? lang === "ar"
                  ? "إعدادات الصوت والمدة"
                  : "Audio Category & Duration Settings"
                : lang === "ar"
                ? "إعدادات السحابة النقطية 3D"
                : "Gaussian Splat Settings"
            }
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-mono tabular-nums transition-colors whitespace-nowrap ${
              showSettings
                ? "bg-slate-800 border-amber-500/60 text-amber-300"
                : "bg-slate-900 border-slate-700 text-slate-300 hover:text-white"
            }`}
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span>
              {mode === "image"
                ? `${
                    modelsCatalog.find((m) => m.id === settings.model)?.family ??
                    "NVIDIA NIM"
                  } · ${settings.aspectRatio} · x${settings.batchCount}`
                : mode === "video"
                ? `${videoSettings.aspectRatio} · ${videoSettings.durationSec}s · ${videoSettings.cameraMotion.replace("_", " ")}`
                : mode === "audio"
                ? `${audioCategory} · ${audioDuration}s`
                : `${splatPointBudget} pts · ${splatPointScale.toFixed(1)}x`}
            </span>
          </button>

          <button
            type="submit"
            disabled={!prompt.trim() || isGenerating}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-slate-950 text-xs font-semibold disabled:opacity-45 transition-colors whitespace-nowrap ${
              mode === "splat"
                ? "bg-cyan-400 hover:bg-cyan-300"
                : "bg-amber-500 hover:bg-amber-400"
            }`}
          >
            {mode === "video" ? (
              <Film className="w-3.5 h-3.5" />
            ) : mode === "audio" ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : mode === "splat" ? (
              <Orbit className="w-3.5 h-3.5" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>
              {isGenerating
                ? lang === "ar"
                  ? "جارٍ التوليد..."
                  : "Generating..."
                : mode === "video"
                ? lang === "ar"
                  ? "توليد فيديو"
                  : "Generate Video"
                : mode === "audio"
                ? lang === "ar"
                  ? "توليد صوت"
                  : "Generate Audio"
                : mode === "splat"
                ? lang === "ar"
                  ? "توليد سحابة 3D"
                  : "Generate Splat"
                : lang === "ar"
                ? "توليد"
                : "Generate"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
