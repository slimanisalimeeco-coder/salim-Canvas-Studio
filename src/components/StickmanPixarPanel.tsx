import { Atom, RotateCcw, Sparkles, Sun, Wand2 } from "lucide-react";
import { Language } from "../types";
import {
  AspectOption,
  CharacterBibleEntry,
  GeneratedStoryScript,
  PIXAR_DEMO_PRESETS,
  PIXAR_LIGHTING_MOODS,
  PixarDemoPreset,
  PixarLightingMood,
  StoryLanguage,
  StoryScene,
  VideoStyleId,
} from "../utils/stickmanEngine";
import {
  PIXAR_PHYSICS_PRESETS,
  type PixarPhysicsBodyKind,
  type PixarPhysicsConfig,
  type PixarPhysicsPreset,
} from "../utils/pixar3DTypes";
import { MusicMood } from "../utils/storyAudioEngine";
import { StickmanStoryPanel } from "./StickmanStoryPanel";

interface StickmanPixarPanelProps {
  lang: Language;
  aspect: AspectOption;
  onChangeAspect: (a: AspectOption) => void;
  pixarMood: PixarLightingMood;
  onChangePixarMood: (m: PixarLightingMood) => void;
  pixarEngineMode: "threejs" | "stylized2d";
  onChangePixarEngineMode: (m: "threejs" | "stylized2d") => void;
  physicsConfig: PixarPhysicsConfig;
  onChangePhysicsConfig: (cfg: PixarPhysicsConfig) => void;
  onSpawnPhysicsBurst: (kind: PixarPhysicsBodyKind) => void;
  onResetPhysics: () => void;
  activePixarPresetId: string | null;
  onLoadPixarPreset: (preset: PixarDemoPreset) => void;
  outputLang: StoryLanguage;
  onChangeOutputLang: (l: StoryLanguage) => void;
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
}

export function StickmanPixarPanel({
  lang,
  aspect,
  onChangeAspect,
  pixarMood,
  onChangePixarMood,
  pixarEngineMode,
  onChangePixarEngineMode,
  physicsConfig,
  onChangePhysicsConfig,
  onSpawnPhysicsBurst,
  onResetPhysics,
  activePixarPresetId,
  onLoadPixarPreset,
  outputLang,
  onChangeOutputLang,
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
}: StickmanPixarPanelProps) {
  const isAr = lang === "ar";

  return (
    <div className="space-y-3">
      {/* Pixar 3D Studio Identity & Engine Switcher */}
      <div className="rounded-lg bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-fuchsia-500/15 border border-amber-400/40 p-2.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-200">
            <Wand2 className="w-3.5 h-3.5 text-amber-300" />
            <span>{isAr ? "استوديو بيكسار 3D والفيزياء" : "Pixar 3D & Three.js Physics"}</span>
          </div>
          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-200 border border-cyan-400/40">
            {pixarEngineMode === "threejs" ? "THREE.JS 3D" : "2.5D BLEND"}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1 p-0.5 rounded-md bg-[#0B0F19] border border-slate-800">
          <button
            type="button"
            onClick={() => onChangePixarEngineMode("threejs")}
            className={`py-1 px-1.5 rounded text-[10px] font-medium transition-colors ${
              pixarEngineMode === "threejs"
                ? "bg-cyan-500/25 border border-cyan-400/60 text-cyan-100"
                : "text-slate-400 hover:text-white border border-transparent"
            }`}
          >
            {isAr ? "Three.js 3D + فيزياء" : "Three.js 3D + Physics"}
          </button>
          <button
            type="button"
            onClick={() => onChangePixarEngineMode("stylized2d")}
            className={`py-1 px-1.5 rounded text-[10px] font-medium transition-colors ${
              pixarEngineMode === "stylized2d"
                ? "bg-amber-500/25 border border-amber-400/60 text-amber-100"
                : "text-slate-400 hover:text-white border border-transparent"
            }`}
          >
            {isAr ? "بيكسار 2.5D المدمج" : "Stylized 2.5D Blend"}
          </button>
        </div>

        <p className="text-[10px] text-slate-300 leading-relaxed">
          {pixarEngineMode === "threejs"
            ? isAr
              ? "يولد الفيديو مباشرة من Three.js مع فيزياء الجاذبية والارتداد، اصطدام الشخصيات بالأجسام، وتفاعل النقر."
              : "Renders video directly via Three.js WebGL with real rigid-body gravity, collisions, and squash-stretch."
            : isAr
            ? "محرك الدمج الكلاسيكي بين ستيك مان وستايل بيكسار الناعم."
            : "Classic blended 2.5D Stickman-Pixar stylized shading engine."}
        </p>
      </div>

      {/* Three.js Physics Controls (when Three.js mode is active) */}
      {pixarEngineMode === "threejs" && (
        <div className="rounded-lg bg-slate-900/75 border border-cyan-500/35 p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-cyan-200">
              <Atom className="w-3.5 h-3.5 text-cyan-400" />
              <span>{isAr ? "إعدادات الفيزياء 3D" : "3D Physics Controls"}</span>
            </div>
            <label className="flex items-center gap-1 text-[10px] text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={physicsConfig.enabled}
                onChange={(e) =>
                  onChangePhysicsConfig({ ...physicsConfig, enabled: e.target.checked })
                }
                className="accent-cyan-400"
              />
              <span>{physicsConfig.enabled ? (isAr ? "مفعّلة" : "On") : isAr ? "معطّلة" : "Off"}</span>
            </label>
          </div>

          <select
            value={physicsConfig.preset}
            onChange={(e) => {
              const found = PIXAR_PHYSICS_PRESETS.find(
                (p) => p.id === (e.target.value as PixarPhysicsPreset)
              );
              if (found) {
                onChangePhysicsConfig({
                  enabled: true,
                  preset: found.id,
                  gravity: found.gravity,
                  restitution: found.restitution,
                  windX: found.windX,
                  squashIntensity: found.squashIntensity,
                });
              }
            }}
            className="w-full bg-[#0D111A] border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
          >
            {PIXAR_PHYSICS_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {isAr ? p.ar : p.en}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-1.5 text-[10px]">
            <label className="space-y-0.5">
              <div className="flex justify-between text-slate-300">
                <span>{isAr ? "الجاذبية" : "Gravity"}</span>
                <span className="font-mono text-cyan-300">{physicsConfig.gravity.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={18}
                step={0.4}
                value={physicsConfig.gravity}
                onChange={(e) =>
                  onChangePhysicsConfig({
                    ...physicsConfig,
                    gravity: parseFloat(e.target.value),
                  })
                }
                className="w-full accent-cyan-400"
              />
            </label>
            <label className="space-y-0.5">
              <div className="flex justify-between text-slate-300">
                <span>{isAr ? "الارتداد" : "Bounce"}</span>
                <span className="font-mono text-amber-300">
                  {Math.round(physicsConfig.restitution * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.95}
                step={0.05}
                value={physicsConfig.restitution}
                onChange={(e) =>
                  onChangePhysicsConfig({
                    ...physicsConfig,
                    restitution: parseFloat(e.target.value),
                  })
                }
                className="w-full accent-amber-400"
              />
            </label>
            <label className="space-y-0.5">
              <div className="flex justify-between text-slate-300">
                <span>{isAr ? "الرياح" : "Wind"}</span>
                <span className="font-mono text-emerald-300">{physicsConfig.windX.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={-7}
                max={7}
                step={0.3}
                value={physicsConfig.windX}
                onChange={(e) =>
                  onChangePhysicsConfig({
                    ...physicsConfig,
                    windX: parseFloat(e.target.value),
                  })
                }
                className="w-full accent-emerald-400"
              />
            </label>
            <label className="space-y-0.5">
              <div className="flex justify-between text-slate-300">
                <span>{isAr ? "مرونة" : "Squash"}</span>
                <span className="font-mono text-fuchsia-300">
                  {physicsConfig.squashIntensity.toFixed(2)}x
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1.5}
                step={0.05}
                value={physicsConfig.squashIntensity}
                onChange={(e) =>
                  onChangePhysicsConfig({
                    ...physicsConfig,
                    squashIntensity: parseFloat(e.target.value),
                  })
                }
                className="w-full accent-fuchsia-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-1 text-[10px]">
            {(
              [
                ["ball", isAr ? "+ كرات 3D" : "+ 3D Balls"],
                ["star_orb", isAr ? "+ نجوم متوهجة" : "+ Star Orbs"],
                ["gift_box", isAr ? "+ هدايا 3D" : "+ Gift Boxes"],
                ["domino", isAr ? "+ دومينو" : "+ Dominoes"],
              ] as Array<[PixarPhysicsBodyKind, string]>
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => onSpawnPhysicsBurst(k)}
                className="px-2 py-1 rounded bg-[#0D111A] border border-slate-700 hover:border-cyan-400 text-slate-200"
              >
                {lbl}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onResetPhysics}
            className="w-full flex items-center justify-center gap-1 py-1 rounded bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 hover:bg-cyan-500/25 text-[10px]"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{isAr ? "إعادة إسقاط الأجسام والكاميرا" : "Reset 3D Physics & Camera"}</span>
          </button>
        </div>
      )}

      {/* Pixar Lighting Mood Selector */}
      <div className="rounded-lg bg-slate-900/70 border border-slate-800 p-2.5 space-y-1.5">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-200">
          <Sun className="w-3.5 h-3.5 text-amber-400" />
          <span>{isAr ? "إضاءة وأجواء بيكسار" : "Pixar Lighting Mood"}</span>
        </div>
        <div className="grid grid-cols-1 gap-1">
          {PIXAR_LIGHTING_MOODS.map((m) => {
            const active = pixarMood === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onChangePixarMood(m.id)}
                className={`flex items-center gap-2 px-2 py-1.5 rounded border text-[10px] transition-colors ${
                  active
                    ? "bg-amber-500/20 border-amber-400 text-amber-100 font-medium"
                    : "bg-[#0D111A] border-slate-800 text-slate-300 hover:border-slate-600"
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full border border-white/30 shrink-0"
                  style={{ backgroundColor: m.swatch }}
                />
                <span className="truncate">{isAr ? m.ar : m.en}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Instant 1-Click Pixar 3D Demo Scenes */}
      <div className="rounded-lg bg-slate-900/70 border border-slate-800 p-2.5 space-y-1.5">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-200">
          <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" />
          <span>{isAr ? "مشاهد بيكسار 3D جاهزة (تشغيل فوري)" : "Quick Pixar 3D Presets"}</span>
        </div>
        <div className="space-y-1">
          {PIXAR_DEMO_PRESETS.map((p) => {
            const active = activePixarPresetId === p.id && !story;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onLoadPixarPreset(p)}
                className={`w-full text-start px-2.5 py-1.5 rounded border transition-colors ${
                  active
                    ? "bg-fuchsia-500/20 border-fuchsia-400 text-white"
                    : "bg-[#0D111A] border-slate-800 text-slate-300 hover:border-slate-600"
                }`}
              >
                <div className="text-[11px] font-medium">{isAr ? p.nameAr : p.nameEn}</div>
                <div className="text-[9px] text-slate-400 leading-snug">
                  {isAr ? p.descAr : p.descEn}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full Pixar 3D AI Story Generator */}
      <div className="pt-1 border-t border-slate-800">
        <StickmanStoryPanel
          lang={lang}
          aspect={aspect}
          onChangeAspect={onChangeAspect}
          outputLang={outputLang}
          onChangeOutputLang={onChangeOutputLang}
          videoStyle="pixar_3d"
          onChangeVideoStyle={onChangeVideoStyle}
          styleLocked={styleLocked}
          onToggleStyleLocked={onToggleStyleLocked}
          voiceId={voiceId}
          onChangeVoiceId={onChangeVoiceId}
          voiceRate={voiceRate}
          onChangeVoiceRate={onChangeVoiceRate}
          voicePitchHz={voicePitchHz}
          onChangeVoicePitchHz={onChangeVoicePitchHz}
          onTestVoice={onTestVoice}
          onSyncAllVoices={onSyncAllVoices}
          isSyncingAudio={isSyncingAudio}
          syncedSceneCount={syncedSceneCount}
          story={story}
          activeSceneIdx={activeSceneIdx}
          voiceOverEnabled={voiceOverEnabled}
          onToggleVoiceOver={onToggleVoiceOver}
          voiceVolume={voiceVolume}
          onChangeVoiceVolume={onChangeVoiceVolume}
          musicMood={musicMood}
          onChangeMusicMood={onChangeMusicMood}
          musicVolume={musicVolume}
          onChangeMusicVolume={onChangeMusicVolume}
          customMusicName={customMusicName}
          onUploadCustomMusic={onUploadCustomMusic}
          onSelectScene={onSelectScene}
          onStoryGenerated={onStoryGenerated}
          onUpdateStoryScenes={onUpdateStoryScenes}
          onUpdateCharacterBible={onUpdateCharacterBible}
          onAddBlankScene={onAddBlankScene}
          forcedVideoStyle="pixar_3d"
          pixarMood={pixarMood}
        />
      </div>
    </div>
  );
}
