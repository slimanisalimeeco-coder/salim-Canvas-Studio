import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileJson,
  Loader2,
  Layers,
  Lock,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Square,
  Star,
  Trash2,
  Type,
  Video,
  Wand2,
  X,
} from "lucide-react";
import { CameraSnapshot, Language } from "../types";
import {
  OPUS_ACCENT_SHIFTS,
  OPUS_BACKDROP_STYLES,
  OPUS_DEPTH_LAYERS,
  OPUS_EXPLAINER_PRESETS,
  OPUS_SCENE_LAYOUTS,
  OPUS_THEMES,
  type OpusAccentShift,
  type OpusAspect,
  type OpusBackdropStyle,
  type OpusCompletionMode,
  type OpusCustomIconSpec,
  type OpusDepthLayer,
  type OpusDiagramNode,
  type OpusEmotion,
  type OpusExplainerPreset,
  type OpusExplainerScene,
  type OpusExplainerScript,
  type OpusSceneLayout,
  type OpusStoryObject,
  type OpusThemeId,
} from "../utils/opusExplainerTypes";
import {
  OPUS_ICON_CATALOG,
  detectOpusObjectsFromText,
  type OpusIconKind,
} from "../utils/opusExplainerIcons";
import {
  composeProceduralOpusIcon,
  diversifyOpusScenesCreatively,
} from "../utils/opusCustomIconGenerator";
import { detectDomainItemsAndPeople } from "../utils/opusDomainLibraries";
import { renderOpusExplainerFrame } from "../utils/opusExplainerEngine";
import { drawStoryObjectVisual } from "../utils/opusSpecialDrawers";
import {
  StoryAudioMixer,
  getDefaultVoiceForLang,
  type MusicMood,
  type StoryVoiceClip,
  type SyncedScheduleEntry,
} from "../utils/storyAudioEngine";
import type { StoryLanguage } from "../utils/stickmanEngine";
import { OpusExplainerPanel } from "./OpusExplainerPanel";
import { OpusLibrariesModal } from "./OpusLibrariesModal";

interface OpusExplainerModalProps {
  lang: Language;
  onClose: () => void;
  onCaptureFrame: (dataUrl: string, camera: CameraSnapshot, title: string) => void;
}

function getCanvasDims(aspect: OpusAspect): { w: number; h: number } {
  if (aspect === "9:16") return { w: 720, h: 1280 };
  if (aspect === "1:1") return { w: 960, h: 960 };
  return { w: 1280, h: 720 };
}

function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function MiniCustomIconCanvas({ obj }: { obj: OpusStoryObject }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawStoryObjectVisual(ctx, obj, 20, 20, 30, OPUS_THEMES.warm_alabaster);
  }, [obj]);

  return (
    <canvas
      ref={ref}
      width={40}
      height={40}
      className="w-9 h-9 rounded-md bg-[#FAF7F2] border border-[#DED5C5] shrink-0"
    />
  );
}

export function OpusExplainerModal({
  lang,
  onClose,
  onCaptureFrame,
}: OpusExplainerModalProps) {
  const isAr = lang === "ar";
  const initialPreset = OPUS_EXPLAINER_PRESETS[0];

  const [script, setScript] = useState<OpusExplainerScript>(() =>
    JSON.parse(JSON.stringify(initialPreset.script))
  );
  const [activeSceneIdx, setActiveSceneIdx] = useState<number>(0);
  const [aspect, setAspect] = useState<OpusAspect>(initialPreset.script.aspect);
  const [themeId, setThemeId] = useState<OpusThemeId>(initialPreset.theme);
  const [outputLang, setOutputLang] = useState<StoryLanguage>(initialPreset.script.outputLang);
  const [voiceId, setVoiceId] = useState<string>(() =>
    getDefaultVoiceForLang(initialPreset.script.outputLang)
  );
  const [voiceRate, setVoiceRate] = useState<number>(1.0);
  const [voicePitchHz, setVoicePitchHz] = useState<number>(0);
  const [voiceOverEnabled, setVoiceOverEnabled] = useState<boolean>(true);
  const [voiceVolume, setVoiceVolume] = useState<number>(1.05);
  const [musicMood, setMusicMood] = useState<MusicMood>(initialPreset.musicMood);
  const [musicVolume, setMusicVolume] = useState<number>(0.18);
  const [customMusicName, setCustomMusicName] = useState<string>("");
  const [completionMode, setCompletionMode] = useState<OpusCompletionMode>("all");
  const [newStoryObjLabel, setNewStoryObjLabel] = useState<string>("");
  const [newStoryObjIcon, setNewStoryObjIcon] = useState<OpusIconKind>("claude_spark");
  const [newStoryObjAppearPct, setNewStoryObjAppearPct] = useState<number>(35);
  const [showLibrariesModal, setShowLibrariesModal] = useState<boolean>(false);
  const [isGeneratingCustomIcons, setIsGeneratingCustomIcons] = useState<boolean>(false);
  const [generatedCustomIcons, setGeneratedCustomIcons] = useState<OpusCustomIconSpec[]>([]);

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [timelineSec, setTimelineSec] = useState<number>(0);
  const [isSyncingAudio, setIsSyncingAudio] = useState<boolean>(false);
  const [isPreparingAudio, setIsPreparingAudio] = useState<boolean>(false);
  const [syncedSceneCount, setSyncedSceneCount] = useState<number>(0);

  // Strict Post-Production MP4 Export State
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [producedVideo, setProducedVideo] = useState<{
    blob: Blob;
    url: string;
    durationSec: number;
    sizeBytes: number;
    hasAudio: boolean;
    title: string;
  } | null>(null);
  const [showProducedPreview, setShowProducedPreview] = useState<boolean>(false);
  const [isExportingMp4, setIsExportingMp4] = useState<boolean>(false);
  const [mp4Error, setMp4Error] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mixerRef = useRef<StoryAudioMixer | null>(null);
  const timelineSecRef = useRef<number>(0);
  const activeSceneIdxRef = useRef<number>(0);
  const isRecordingRef = useRef<boolean>(false);
  const producedUrlRef = useRef<string | null>(null);

  const syncedClipsRef = useRef<Map<string, StoryVoiceClip>>(new Map());
  const syncedScheduleRef = useRef<SyncedScheduleEntry[]>([]);

  const dims = useMemo(() => getCanvasDims(aspect), [aspect]);
  const totalDurationSec = useMemo(
    () =>
      Math.max(
        1,
        script.scenes.reduce((sum, sc) => sum + Math.max(1, sc.durationSec), 0)
      ),
    [script.scenes]
  );

  const activeScene = script.scenes[activeSceneIdx] ?? script.scenes[0];

  const latestRef = useRef({
    script,
    aspect,
    themeId,
    outputLang,
    isPlaying,
    voiceOverEnabled,
    musicMood,
    completionMode,
    activeSceneIdx,
  });
  latestRef.current = {
    script,
    aspect,
    themeId,
    outputLang,
    isPlaying,
    voiceOverEnabled,
    musicMood,
    completionMode,
    activeSceneIdx,
  };

  function getSceneWindow(idx: number, scScript: OpusExplainerScript) {
    let startSec = 0;
    const safeIdx = Math.max(0, Math.min(scScript.scenes.length - 1, idx));
    for (let i = 0; i < safeIdx; i++) {
      startSec += Math.max(1, scScript.scenes[i].durationSec);
    }
    const dur = Math.max(1, scScript.scenes[safeIdx]?.durationSec ?? 5);
    return { idx: safeIdx, startSec, endSec: startSec + dur, dur };
  }

  const getMixer = () => {
    if (!mixerRef.current) {
      mixerRef.current = new StoryAudioMixer();
    }
    return mixerRef.current;
  };

  const clearProducedVideo = () => {
    if (producedUrlRef.current) {
      URL.revokeObjectURL(producedUrlRef.current);
      producedUrlRef.current = null;
    }
    setProducedVideo(null);
    setShowProducedPreview(false);
    setMp4Error(null);
  };

  useEffect(() => {
    return () => {
      mixerRef.current?.dispose();
      if (producedUrlRef.current) URL.revokeObjectURL(producedUrlRef.current);
    };
  }, []);

  useEffect(() => {
    getMixer().setVolumes(voiceVolume, musicVolume);
  }, [voiceVolume, musicVolume]);

  function resolveSceneAtTime(sec: number, scScript: OpusExplainerScript) {
    let acc = 0;
    for (let i = 0; i < scScript.scenes.length; i++) {
      const sc = scScript.scenes[i];
      const dur = Math.max(1, sc.durationSec);
      if (sec <= acc + dur || i === scScript.scenes.length - 1) {
        const localSec = Math.max(0, sec - acc);
        const leadIn = sc.audioLeadInSec ?? 0.16;
        const voiceDur = sc.audioDurationSec ?? Math.max(0.4, dur - 0.5);
        const voiceTimeSec = localSec - leadIn;
        const isSpeaking =
          sc.narration.trim().length > 0 && voiceTimeSec >= 0 && voiceTimeSec <= voiceDur;
        return {
          idx: i,
          scene: sc,
          localNorm: Math.min(1, localSec / dur),
          voiceTimeSec,
          isSpeaking,
        };
      }
      acc += dur;
    }
    return {
      idx: 0,
      scene: scScript.scenes[0],
      localNorm: 0,
      voiceTimeSec: -1,
      isSpeaking: false,
    };
  }

  // Real-time 60fps Opus Motion-Graphics Canvas Loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      const st = latestRef.current;
      const canvas = canvasRef.current;

      if (canvas && st.script.scenes.length > 0) {
        const total = Math.max(
          1,
          st.script.scenes.reduce((s, sc) => s + Math.max(1, sc.durationSec), 0)
        );
        const singleWin = getSceneWindow(st.activeSceneIdx, st.script);

        if (st.isPlaying) {
          const hwClock = mixerRef.current?.getTimelineClockSec() ?? null;
          if (st.completionMode === "single") {
            const nextRaw = hwClock !== null ? hwClock : timelineSecRef.current + dt;
            if (isRecordingRef.current) {
              timelineSecRef.current = Math.max(singleWin.startSec, Math.min(singleWin.endSec, nextRaw));
            } else if (nextRaw >= singleWin.endSec || nextRaw < singleWin.startSec) {
              timelineSecRef.current = singleWin.startSec;
              if (
                st.voiceOverEnabled &&
                syncedScheduleRef.current[singleWin.idx]
              ) {
                mixerRef.current?.startSyncedTimeline(
                  [syncedScheduleRef.current[singleWin.idx]],
                  singleWin.startSec
                );
              }
            } else {
              timelineSecRef.current = nextRaw;
            }
          } else {
            if (hwClock !== null) {
              if (isRecordingRef.current) {
                timelineSecRef.current = Math.min(total, hwClock);
              } else if (hwClock >= total) {
                timelineSecRef.current = 0;
                if (st.voiceOverEnabled && syncedScheduleRef.current.length > 0) {
                  mixerRef.current?.startSyncedTimeline(syncedScheduleRef.current, 0);
                }
              } else {
                timelineSecRef.current = hwClock;
              }
            } else {
              const next = timelineSecRef.current + dt;
              timelineSecRef.current = isRecordingRef.current
                ? Math.min(total, next)
                : next >= total
                ? 0
                : next;
            }
          }
          setTimelineSec(timelineSecRef.current);
        }

        const resolved =
          st.completionMode === "single"
            ? (() => {
                const sc = st.script.scenes[singleWin.idx] ?? st.script.scenes[0];
                const clampedSec = Math.max(
                  singleWin.startSec,
                  Math.min(singleWin.endSec, timelineSecRef.current)
                );
                const localSec = Math.max(0, clampedSec - singleWin.startSec);
                const leadIn = sc.audioLeadInSec ?? 0.16;
                const voiceDur = sc.audioDurationSec ?? Math.max(0.4, singleWin.dur - 0.5);
                const voiceTimeSec = localSec - leadIn;
                return {
                  idx: singleWin.idx,
                  scene: sc,
                  localNorm: Math.min(1, localSec / singleWin.dur),
                  voiceTimeSec,
                  isSpeaking:
                    sc.narration.trim().length > 0 && voiceTimeSec >= 0 && voiceTimeSec <= voiceDur,
                };
              })()
            : resolveSceneAtTime(timelineSecRef.current, st.script);

        if (resolved.idx !== activeSceneIdxRef.current) {
          activeSceneIdxRef.current = resolved.idx;
          setActiveSceneIdx(resolved.idx);
        }

        renderOpusExplainerFrame({
          canvas,
          scene: resolved.scene,
          themeId: st.themeId,
          tNorm: resolved.localNorm,
          elapsedSec: now / 1000,
          sceneIndex: resolved.idx,
          totalScenes: st.script.scenes.length,
          seriesTitle: st.script.title,
          isRtl: st.outputLang === "ar",
          isSpeaking: st.voiceOverEnabled && st.isPlaying && resolved.isSpeaking,
          voiceTimeSec: resolved.voiceTimeSec,
        });
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const clipKey = (sc: OpusExplainerScene) =>
    `${sc.id}|${voiceId}|${voiceRate.toFixed(2)}|${voicePitchHz}|${sc.emotion}|${sc.narration.trim()}`;

  const syncAllVoices = async (targetScript?: OpusExplainerScript) => {
    const active = targetScript ?? script;
    if (!active || active.scenes.length === 0) return null;
    setIsSyncingAudio(true);
    const mixer = getMixer();
    mixer.ensureContext();
    try {
      const updatedScenes: OpusExplainerScene[] = [];
      const schedule: SyncedScheduleEntry[] = [];
      const leadInSec = 0.16;
      const tailSec = 0.44;
      let cursor = 0;

      for (let i = 0; i < active.scenes.length; i++) {
        const sc = active.scenes[i];
        const key = clipKey(sc);
        let clip = syncedClipsRef.current.get(key) ?? null;

        if (!clip && sc.narration.trim()) {
          clip = await mixer.fetchSyncedClip(
            sc.narration,
            active.outputLang,
            voiceId,
            voiceRate,
            voicePitchHz,
            sc.emotion
          );
          if (clip) syncedClipsRef.current.set(key, clip);
        }

        const clipNeededDur = clip ? Math.max(2.6, leadInSec + clip.durationSec + tailSec) : sc.durationSec;
        const dur = clip
          ? (active.completionMode ?? completionMode) === "all"
            ? Math.max(sc.durationSec, clipNeededDur)
            : clipNeededDur
          : sc.durationSec;
        const nextScene: OpusExplainerScene = {
          ...sc,
          durationSec: Number(dur.toFixed(2)),
          audioDurationSec: clip?.durationSec ?? sc.audioDurationSec,
          audioLeadInSec: leadInSec,
          wordTimings: clip?.wordTimings ?? sc.wordTimings,
        };
        updatedScenes.push(nextScene);
        schedule.push({
          sceneIdx: i,
          startSec: cursor,
          endSec: cursor + nextScene.durationSec,
          leadInSec,
          clip,
        });
        cursor += nextScene.durationSec;
      }

      syncedScheduleRef.current = schedule;
      setSyncedSceneCount(schedule.filter((s) => s.clip).length);
      const nextScript = { ...active, scenes: updatedScenes };
      setScript(nextScript);
      return { script: nextScript, schedule };
    } finally {
      setIsSyncingAudio(false);
    }
  };

  const handleTestVoice = async () => {
    const mixer = getMixer();
    mixer.ensureContext();
    const sample =
      activeScene?.narration.trim() ||
      (outputLang === "ar"
        ? "مرحباً بكم في فيديو الشرح التفاعلي بأسلوب كلود أوبوس."
        : "Welcome to your Claude Opus style visual explainer.");
    await mixer.playVoicePreview(
      sample,
      outputLang,
      voiceId,
      voiceRate,
      voicePitchHz,
      activeScene?.emotion ?? "calm"
    );
  };

  const togglePlay = () => {
    const next = !isPlaying;
    setIsPlaying(next);
    const mixer = getMixer();
    if (next) {
      mixer.ensureContext();
      if (voiceOverEnabled && syncedScheduleRef.current.length > 0) {
        if (completionMode === "single") {
          const win = getSceneWindow(activeSceneIdx, script);
          const entry = syncedScheduleRef.current[win.idx];
          if (entry) mixer.startSyncedTimeline([entry], timelineSecRef.current);
        } else {
          mixer.startSyncedTimeline(syncedScheduleRef.current, timelineSecRef.current);
        }
      }
      if (musicMood !== "none") mixer.startMusic(musicMood);
    } else {
      mixer.stopAll();
    }
  };

  const handleLoadPreset = (preset: OpusExplainerPreset) => {
    clearProducedVideo();
    getMixer().stopAll();
    const cloned = JSON.parse(JSON.stringify(preset.script)) as OpusExplainerScript;
    setScript(cloned);
    setThemeId(preset.theme);
    setAspect(cloned.aspect);
    setOutputLang(cloned.outputLang);
    setVoiceId(getDefaultVoiceForLang(cloned.outputLang));
    setMusicMood(preset.musicMood);
    timelineSecRef.current = 0;
    setTimelineSec(0);
    activeSceneIdxRef.current = 0;
    setActiveSceneIdx(0);
    syncedScheduleRef.current = [];
    setSyncedSceneCount(0);
    setIsPlaying(true);
  };

  const handleScriptGenerated = async (nextScript: OpusExplainerScript) => {
    clearProducedVideo();
    getMixer().stopAll();
    const nextMode = nextScript.completionMode ?? completionMode;
    setCompletionMode(nextMode);
    setScript(nextScript);
    setThemeId(nextScript.theme);
    setAspect(nextScript.aspect);
    setOutputLang(nextScript.outputLang);
    timelineSecRef.current = 0;
    setTimelineSec(0);
    activeSceneIdxRef.current = 0;
    setActiveSceneIdx(0);
    if (voiceOverEnabled) {
      const synced = await syncAllVoices(nextScript);
      if (synced?.schedule.length) {
        if (nextMode === "single") {
          getMixer().startSyncedTimeline([synced.schedule[0]], 0);
        } else {
          getMixer().startSyncedTimeline(synced.schedule, 0);
        }
      }
    }
    if (musicMood !== "none") getMixer().startMusic(musicMood);
    setIsPlaying(true);
  };

  const jumpToScene = (idx: number, targetScript: OpusExplainerScript = script) => {
    const safeIdx = Math.max(0, Math.min(targetScript.scenes.length - 1, idx));
    const win = getSceneWindow(safeIdx, targetScript);
    timelineSecRef.current = win.startSec + 0.02;
    setTimelineSec(timelineSecRef.current);
    activeSceneIdxRef.current = safeIdx;
    setActiveSceneIdx(safeIdx);
    if (isPlaying && voiceOverEnabled && syncedScheduleRef.current.length > 0) {
      if (completionMode === "single") {
        const entry = syncedScheduleRef.current[safeIdx];
        if (entry) getMixer().startSyncedTimeline([entry], win.startSec);
      } else {
        getMixer().startSyncedTimeline(syncedScheduleRef.current, win.startSec);
      }
    }
  };

  const handleChangeCompletionMode = (nextMode: OpusCompletionMode) => {
    setCompletionMode(nextMode);
    setScript((prev) => ({ ...prev, completionMode: nextMode }));
    if (isPlaying && voiceOverEnabled && syncedScheduleRef.current.length > 0) {
      if (nextMode === "single") {
        const win = getSceneWindow(activeSceneIdx, script);
        const entry = syncedScheduleRef.current[win.idx];
        timelineSecRef.current = win.startSec + 0.02;
        setTimelineSec(timelineSecRef.current);
        if (entry) getMixer().startSyncedTimeline([entry], win.startSec);
      } else {
        getMixer().startSyncedTimeline(syncedScheduleRef.current, timelineSecRef.current);
      }
    }
  };

  const updateActiveScene = (patch: Partial<OpusExplainerScene>) => {
    clearProducedVideo();
    if ("narration" in patch || "durationSec" in patch || "emotion" in patch) {
      syncedScheduleRef.current = [];
      setSyncedSceneCount(0);
    }
    setScript((prev) => ({
      ...prev,
      scenes: prev.scenes.map((sc, i) => (i === activeSceneIdx ? { ...sc, ...patch } : sc)),
    }));
  };

  const handleInsertLibraryObject = (obj: OpusStoryObject) => {
    if (!activeScene) return;
    const curr = activeScene.storyObjects ?? [];
    const filtered = curr.filter((x) => x.label.toLowerCase() !== obj.label.toLowerCase());
    const idxOffset = Math.min(3, filtered.length);
    const inserted: OpusStoryObject = {
      ...obj,
      id: `${obj.id}-${Date.now()}`,
      role: idxOffset === 0 ? "focal" : idxOffset === 1 ? "supporting" : "accent",
      appearAtNorm: Number(Math.min(0.78, 0.1 + idxOffset * 0.2).toFixed(2)),
    };
    const next = [inserted, ...filtered].slice(0, 4);
    const names = next.map((m) => m.label).join(isAr ? "، " : ", ");
    updateActiveScene({
      storyObjects: next,
      scriptDirective: isAr
        ? `الأشياء التي يجب إضافتها للمشهد: ${names}`
        : `Required scene objects: ${names}`,
    });
  };

  const handleAutoDiversifySlides = () => {
    clearProducedVideo();
    syncedScheduleRef.current = [];
    setSyncedSceneCount(0);
    setScript((prev) => ({
      ...prev,
      scenes: diversifyOpusScenesCreatively(prev.scenes, isAr),
    }));
  };

  const handleGenerateSmartIconsForScene = async (conceptOverride?: string) => {
    if (!activeScene || isGeneratingCustomIcons) return;
    const targetConcept =
      (conceptOverride && conceptOverride.trim()) ||
      newStoryObjLabel.trim() ||
      activeScene.headline ||
      script.title;
    setIsGeneratingCustomIcons(true);
    try {
      const resp = await fetch("/api/opus/generate-icons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang: outputLang === "ar" ? "ar" : "en",
          topic: script.title || activeScene.headline,
          concept: targetConcept,
          concepts: [
            targetConcept,
            activeScene.subheadline || activeScene.headline,
            script.title || targetConcept,
          ],
          count: 3,
        }),
      });
      if (!resp.ok) throw new Error("Failed icon synthesis");
      const json = (await resp.json()) as { icons?: OpusCustomIconSpec[] };
      const list = Array.isArray(json.icons) && json.icons.length > 0
        ? json.icons
        : [composeProceduralOpusIcon(targetConcept, isAr, 0)];
      setGeneratedCustomIcons(list);
      const first = list[0];
      if (first) {
        handleInsertLibraryObject({
          id: `custom-${first.id}`,
          label: isAr ? first.nameAr : first.nameEn,
          subtitle: first.concept,
          icon: "claude_spark",
          customIconSpec: first,
          visualKind: "custom_icon",
          role: "focal",
          appearAtNorm: 0.14,
        });
      }
    } catch {
      const fallback = [0, 1, 2].map((i) => composeProceduralOpusIcon(targetConcept, isAr, i));
      setGeneratedCustomIcons(fallback);
      const first = fallback[0];
      handleInsertLibraryObject({
        id: `custom-${first.id}`,
        label: isAr ? first.nameAr : first.nameEn,
        subtitle: first.concept,
        icon: "claude_spark",
        customIconSpec: first,
        visualKind: "custom_icon",
        role: "focal",
        appearAtNorm: 0.14,
      });
    } finally {
      setIsGeneratingCustomIcons(false);
    }
  };

  const handleDuplicateScene = (idx: number) => {
    clearProducedVideo();
    syncedScheduleRef.current = [];
    setSyncedSceneCount(0);
    const src = script.scenes[idx];
    if (!src) return;
    const copy: OpusExplainerScene = {
      ...JSON.parse(JSON.stringify(src)),
      id: `opus-sc-${Date.now()}`,
    };
    const nextScenes = [
      ...script.scenes.slice(0, idx + 1),
      copy,
      ...script.scenes.slice(idx + 1),
    ].map((s, i) => ({ ...s, sceneNumber: i + 1 }));
    const nextScript = { ...script, scenes: nextScenes };
    setScript(nextScript);
    jumpToScene(idx + 1, nextScript);
  };

  const handleMoveScene = (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= script.scenes.length) return;
    clearProducedVideo();
    syncedScheduleRef.current = [];
    setSyncedSceneCount(0);
    const arr = [...script.scenes];
    const [moved] = arr.splice(idx, 1);
    arr.splice(targetIdx, 0, moved);
    const nextScenes = arr.map((s, i) => ({ ...s, sceneNumber: i + 1 }));
    const nextScript = { ...script, scenes: nextScenes };
    setScript(nextScript);
    if (activeSceneIdx === idx) {
      jumpToScene(targetIdx, nextScript);
    } else if (activeSceneIdx === targetIdx) {
      jumpToScene(idx, nextScript);
    }
  };

  const handleAddScene = () => {
    clearProducedVideo();
    syncedScheduleRef.current = [];
    setSyncedSceneCount(0);
    const nextNum = script.scenes.length + 1;
    const newScene: OpusExplainerScene = {
      id: `opus-sc-${Date.now()}`,
      sceneNumber: nextNum,
      layout: "concept_hero",
      kicker: `${String(nextNum).padStart(2, "0")} · ${outputLang === "ar" ? "نقطة جديدة" : "NEW CONCEPT"}`,
      headline: outputLang === "ar" ? "فكرة إضافية مهمة" : "Additional Key Concept",
      subheadline:
        outputLang === "ar"
          ? "شرح واضح ومختصر يربط المفهوم بالتطبيق."
          : "Clear breakdown connecting concept to execution.",
      narration:
        outputLang === "ar"
          ? "هذه النقطة الإضافية توضح العلاقة العملية بين الفكرة والنتيجة."
          : "This additional slide illustrates how the idea works in practice.",
      emotion: "calm",
      durationSec: 6.0,
      items: [
        {
          title: outputLang === "ar" ? "الركن الأول" : "Pillar One",
          subtitle: outputLang === "ar" ? "تفصيل مختصر" : "Key detail",
          badge: "01",
          icon: "claude_spark",
          highlight: true,
        },
        {
          title: outputLang === "ar" ? "الركن الثاني" : "Pillar Two",
          subtitle: outputLang === "ar" ? "أثر عملي" : "Practical impact",
          badge: "02",
          icon: "layers",
        },
      ],
    };
    const nextScenes = [...script.scenes, newScene];
    const nextScript = { ...script, scenes: nextScenes };
    setScript(nextScript);
    jumpToScene(nextScenes.length - 1, nextScript);
  };

  // Step 1: Produce Video
  const handleProduceVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isRecording || isPreparingAudio || isSyncingAudio || isExportingMp4) {
      return;
    }
    if (typeof MediaRecorder === "undefined" || !canvas.captureStream) {
      return;
    }

    clearProducedVideo();
    const mixer = getMixer();
    mixer.ensureContext();
    mixer.setVolumes(voiceVolume, musicVolume);

    let curScript = script;
    const hasVoice = voiceOverEnabled;
    const hasMusic = musicMood !== "none";
    const includeAudio = hasVoice || hasMusic;
    let activeSchedule: SyncedScheduleEntry[] = [];

    if (hasVoice) {
      setIsPreparingAudio(true);
      try {
        if (syncedScheduleRef.current.length !== curScript.scenes.length) {
          const synced = await syncAllVoices(curScript);
          if (synced) {
            curScript = synced.script;
            activeSchedule = synced.schedule;
          }
        } else {
          activeSchedule = syncedScheduleRef.current;
        }
      } finally {
        setIsPreparingAudio(false);
      }
    }

    const isSingleMode = completionMode === "single";
    const singleWin = getSceneWindow(activeSceneIdx, curScript);
    const effectiveStartSec = isSingleMode ? singleWin.startSec : 0;
    const effectiveTotal = isSingleMode
      ? singleWin.dur
      : Math.max(
          1,
          curScript.scenes.reduce((s, sc) => s + Math.max(1, sc.durationSec), 0)
        );

    timelineSecRef.current = effectiveStartSec;
    setTimelineSec(effectiveStartSec);
    activeSceneIdxRef.current = isSingleMode ? singleWin.idx : 0;
    setActiveSceneIdx(isSingleMode ? singleWin.idx : 0);
    isRecordingRef.current = true;
    setIsPlaying(true);
    setIsRecording(true);

    if (hasMusic) mixer.startMusic(musicMood);
    else mixer.stopMusic();

    const recordMs = Math.min(250000, Math.round(effectiveTotal * 1000) + 250);

    try {
      const videoStream = canvas.captureStream(30);
      const tracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()];
      const audioTrack = includeAudio ? mixer.getRecordingAudioTrack() : null;
      if (audioTrack) tracks.push(audioTrack);
      const combined = new MediaStream(tracks);

      const candidates = audioTrack
        ? ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]
        : ["video/webm;codecs=vp9", "video/webm"];
      const mime = candidates.find((c) => MediaRecorder.isTypeSupported(c)) ?? "video/webm";

      const rec = new MediaRecorder(combined, { mimeType: mime });
      const chunks: BlobPart[] = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      rec.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        producedUrlRef.current = url;
        setProducedVideo({
          blob,
          url,
          durationSec: effectiveTotal,
          sizeBytes: blob.size,
          hasAudio: includeAudio,
          title: `claude_opus_explainer_${isSingleMode ? `slide_${singleWin.idx + 1}_` : ""}${aspect.replace(":", "x")}`,
        });
        setShowProducedPreview(true);
        mixer.stopAll();
        isRecordingRef.current = false;
        setIsRecording(false);
        setIsPlaying(false);
      };
      rec.start();

      if (hasVoice && activeSchedule.length > 0) {
        if (isSingleMode) {
          const singleEntry = activeSchedule[singleWin.idx];
          if (singleEntry) mixer.startSyncedTimeline([singleEntry], effectiveStartSec);
        } else {
          mixer.startSyncedTimeline(activeSchedule, 0);
        }
      }

      window.setTimeout(() => {
        if (rec.state !== "inactive") rec.stop();
      }, recordMs);
    } catch {
      isRecordingRef.current = false;
      setIsRecording(false);
    }
  };

  // Step 2: Post-Production Export to MP4
  const handleExportMp4 = async () => {
    if (!producedVideo || isRecording || isPreparingAudio || isSyncingAudio || isExportingMp4) {
      return;
    }
    setMp4Error(null);
    setIsExportingMp4(true);
    try {
      const resp = await fetch(
        `/api/stickman/export-mp4?filename=${encodeURIComponent(producedVideo.title)}`,
        {
          method: "POST",
          headers: { "Content-Type": "video/webm" },
          body: producedVideo.blob,
        }
      );
      if (!resp.ok) {
        const errJson = (await resp.json().catch(() => ({}))) as { error?: string };
        throw new Error(errJson.error || "MP4 export failed.");
      }
      const mp4Blob = await resp.blob();
      downloadBlob(`${producedVideo.title}.mp4`, mp4Blob);
    } catch (err) {
      setMp4Error(err instanceof Error ? err.message : String(err));
    } finally {
      setIsExportingMp4(false);
    }
  };

  const handleCapture = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const snap: CameraSnapshot = {
      position: [0, 0, 5],
      target: [0, 0, 0],
      fovDeg: 45,
      azimuthDeg: 0,
      elevationDeg: 0,
      lightingPreset: "atrium",
    };
    onCaptureFrame(
      canvas.toDataURL("image/png"),
      snap,
      `${isAr ? "شريحة كلود أوبوس" : "Claude Opus Slide"}: ${activeScene?.headline || script.title}`
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 md:p-5"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="flex flex-col w-full max-w-[1440px] h-[93vh] rounded-xl bg-[#0F131C] border border-slate-700/80 overflow-hidden shadow-2xl">
        {/* Studio Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-3 border-b border-slate-800 bg-[#0B0F19] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <Sparkles className="w-5 h-5 text-[#D97757] shrink-0" />
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-white truncate">
                {isAr
                  ? "استوديو فيديوهات الشرح — ستايل كلود أوبوس (Claude Opus)"
                  : "Claude Opus Explainer Video Studio"}
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                {isAr
                  ? "رسوم معلومات تحريرية، مخططات تدفق، رسوم بيانية، كود ومعادلات، وتعليق صوتي متزامن"
                  : "Editorial motion-graphics, flow diagrams, benchmark charts, formulas & synced narration"}
              </p>
            </div>
          </div>

          {/* Preset switcher + Libraries + Creative Diversify */}
          <div className="hidden lg:flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleAutoDiversifySlides}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] bg-amber-500/15 border border-amber-400/50 text-amber-200 hover:bg-amber-400 hover:text-slate-950 font-semibold transition-colors whitespace-nowrap shrink-0"
              title={isAr ? "تنويع إبداعي لتخطيطات وطبقات جميع الشرائح" : "Auto-diversify slide layouts, backdrops & depth layers"}
            >
              <Wand2 className="w-3.5 h-3.5 shrink-0" />
              <span>{isAr ? "تنويع إبداعي للشرائح" : "Diversify Slides"}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowLibrariesModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] bg-[#D97757]/20 border border-[#D97757]/60 text-[#F7CDBF] hover:bg-[#D97757] hover:text-slate-950 font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>{isAr ? "المكتبات والمشاهير (3,900+)" : "Libraries & Figures (3,900+)"}</span>
            </button>
            {OPUS_EXPLAINER_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleLoadPreset(p)}
                className="px-2.5 py-1.5 rounded-md text-[11px] bg-slate-900 border border-slate-700 text-slate-200 hover:border-[#D97757] hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {isAr ? p.ar : p.en}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main 3-Column Studio Body */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
          {/* Left Panel: Generator & Slides Timeline */}
          <div className="lg:col-span-3 border-e border-slate-800 bg-[#0D111A] p-3 overflow-y-auto">
            <OpusExplainerPanel
              lang={lang}
              aspect={aspect}
              onChangeAspect={(a) => {
                clearProducedVideo();
                setAspect(a);
              }}
              themeId={themeId}
              onChangeThemeId={(t) => {
                clearProducedVideo();
                setThemeId(t);
              }}
              outputLang={outputLang}
              onChangeOutputLang={(l) => {
                setOutputLang(l);
                setVoiceId(getDefaultVoiceForLang(l));
                syncedScheduleRef.current = [];
                setSyncedSceneCount(0);
              }}
              voiceId={voiceId}
              onChangeVoiceId={(v) => {
                setVoiceId(v);
                syncedScheduleRef.current = [];
                setSyncedSceneCount(0);
              }}
              voiceRate={voiceRate}
              onChangeVoiceRate={setVoiceRate}
              voicePitchHz={voicePitchHz}
              onChangeVoicePitchHz={setVoicePitchHz}
              onTestVoice={handleTestVoice}
              onSyncAllVoices={() => {
                void syncAllVoices();
              }}
              isSyncingAudio={isSyncingAudio}
              syncedSceneCount={syncedSceneCount}
              script={script}
              activeSceneIdx={activeSceneIdx}
              voiceOverEnabled={voiceOverEnabled}
              onToggleVoiceOver={() => setVoiceOverEnabled((v) => !v)}
              voiceVolume={voiceVolume}
              onChangeVoiceVolume={setVoiceVolume}
              musicMood={musicMood}
              onChangeMusicMood={(m) => {
                setMusicMood(m);
                if (isPlaying) {
                  if (m === "none") getMixer().stopMusic();
                  else getMixer().startMusic(m);
                }
              }}
              musicVolume={musicVolume}
              onChangeMusicVolume={setMusicVolume}
              customMusicName={customMusicName}
              onUploadCustomMusic={(file) => {
                setCustomMusicName(file.name);
                setMusicMood("custom");
                void getMixer().loadCustomMusic(file);
              }}
              completionMode={completionMode}
              onChangeCompletionMode={handleChangeCompletionMode}
              onSelectScene={(idx) => jumpToScene(idx)}
              onScriptGenerated={(s) => {
                void handleScriptGenerated(s);
              }}
              onUpdateScriptTitle={(title) => {
                clearProducedVideo();
                setScript((prev) => ({ ...prev, title }));
              }}
              onUpdateScenes={(scenes) => {
                clearProducedVideo();
                syncedScheduleRef.current = [];
                setSyncedSceneCount(0);
                setScript((prev) => ({ ...prev, scenes }));
                if (activeSceneIdx >= scenes.length) {
                  setActiveSceneIdx(Math.max(0, scenes.length - 1));
                }
              }}
              onDuplicateScene={handleDuplicateScene}
              onMoveScene={handleMoveScene}
              onAddScene={handleAddScene}
              onOpenLibraries={() => setShowLibrariesModal(true)}
            />
          </div>

          {/* Center Stage: Live Canvas Viewport + Post-Production Export */}
          <div className="lg:col-span-6 flex flex-col bg-[#080B12] min-h-0">
            <div className="flex-1 flex items-center justify-center p-4 min-h-0 overflow-hidden relative">
              <div
                className="relative rounded-xl overflow-hidden border border-slate-700/80 shadow-2xl bg-[#FAF7F2]"
                style={{
                  aspectRatio: aspect.replace(":", " / "),
                  maxHeight: "100%",
                  maxWidth: "100%",
                }}
              >
                <canvas
                  ref={canvasRef}
                  width={dims.w}
                  height={dims.h}
                  className="w-full h-full block"
                />
                {showProducedPreview && producedVideo && (
                  <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center p-3 gap-2">
                    <video
                      src={producedVideo.url}
                      controls
                      autoPlay
                      className="max-h-[82%] max-w-full rounded-lg border border-slate-700"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleExportMp4}
                        disabled={isExportingMp4}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-500 text-slate-950 text-xs font-semibold hover:bg-emerald-400 disabled:opacity-50"
                      >
                        {isExportingMp4 ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Download className="w-3.5 h-3.5" />
                        )}
                        <span>{isAr ? "تحميل MP4" : "Download MP4"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowProducedPreview(false)}
                        className="px-3 py-1.5 rounded-md bg-slate-800 text-slate-200 text-xs"
                      >
                        {isAr ? "العودة للمحرر" : "Back to Editor"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Playback + Slide Stepper + Production Transport */}
            <div className="border-t border-slate-800 bg-[#0D111A] p-3 space-y-2.5 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#D97757] text-slate-950 hover:brightness-110 shrink-0"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => jumpToScene(0)}
                  className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white shrink-0"
                  title={isAr ? "من البداية" : "Restart"}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={activeSceneIdx <= 0}
                  onClick={() => jumpToScene(activeSceneIdx - 1)}
                  className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white disabled:opacity-30 shrink-0"
                  title={isAr ? "الشريحة السابقة" : "Previous Slide"}
                >
                  {isAr ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                </button>
                <span className="text-[10px] font-mono text-[#E89B80] tabular-nums whitespace-nowrap shrink-0">
                  {activeSceneIdx + 1}/{script.scenes.length}
                </span>
                <button
                  type="button"
                  disabled={activeSceneIdx >= script.scenes.length - 1}
                  onClick={() => jumpToScene(activeSceneIdx + 1)}
                  className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white disabled:opacity-30 shrink-0"
                  title={isAr ? "الشريحة التالية" : "Next Slide"}
                >
                  {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
                {(() => {
                  const activeWin = getSceneWindow(activeSceneIdx, script);
                  const minVal = completionMode === "single" ? activeWin.startSec : 0;
                  const maxVal = completionMode === "single" ? activeWin.endSec : totalDurationSec;
                  const curVal = Math.max(minVal, Math.min(maxVal, timelineSec));
                  const shownSec = completionMode === "single" ? curVal - minVal : curVal;
                  const shownTotal = completionMode === "single" ? activeWin.dur : totalDurationSec;
                  return (
                    <>
                      <input
                        type="range"
                        min={minVal}
                        max={maxVal}
                        step={0.05}
                        value={curVal}
                        onChange={(e) => {
                          const sec = parseFloat(e.target.value);
                          timelineSecRef.current = sec;
                          setTimelineSec(sec);
                        }}
                        className="flex-1 accent-[#D97757]"
                      />
                      <span className="text-[11px] font-mono text-slate-300 tabular-nums shrink-0">
                        {shownSec.toFixed(1)}s / {shownTotal.toFixed(1)}s
                      </span>
                    </>
                  );
                })()}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCapture}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200 hover:text-white whitespace-nowrap shrink-0"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#D97757]" />
                    <span>{isAr ? "التقاط" : "Capture"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadBlob(
                        `claude_opus_explainer_${Date.now()}.json`,
                        new Blob([JSON.stringify(script, null, 2)], { type: "application/json" })
                      )
                    }
                    className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-300 hover:text-white whitespace-nowrap shrink-0"
                  >
                    <FileJson className="w-3.5 h-3.5 text-amber-400" />
                    <span>JSON</span>
                  </button>
                  <div className="flex items-center bg-[#0B0F19] border border-slate-700 rounded-lg p-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleChangeCompletionMode("all")}
                      className={`px-2 py-1 rounded text-[10px] whitespace-nowrap ${
                        completionMode === "all"
                          ? "bg-[#D97757] text-slate-950 font-semibold"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {isAr ? "كل الشرائح" : "All"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleChangeCompletionMode("single")}
                      className={`px-2 py-1 rounded text-[10px] whitespace-nowrap ${
                        completionMode === "single"
                          ? "bg-[#D97757] text-slate-950 font-semibold"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {isAr ? "بالواحدة" : "Single"}
                    </button>
                  </div>
                </div>

                {/* 2-Step Post-Production MP4 Gate */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleProduceVideo()}
                    disabled={isRecording || isPreparingAudio || isSyncingAudio || isExportingMp4}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D97757] text-slate-950 text-xs font-semibold hover:brightness-110 disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    {isRecording || isPreparingAudio ? (
                      <>
                        <Square className="w-3.5 h-3.5 animate-pulse" />
                        <span>{isAr ? "جارٍ الإنتاج..." : "Producing..."}</span>
                      </>
                    ) : (
                      <>
                        <Video className="w-3.5 h-3.5" />
                        <span>
                          {completionMode === "single"
                            ? isAr
                              ? `1. إنتاج الشريحة #${activeSceneIdx + 1}`
                              : `1. Produce Slide #${activeSceneIdx + 1}`
                            : isAr
                            ? "1. إنتاج القصة الكاملة"
                            : "1. Produce Full Story"}
                        </span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleExportMp4()}
                    disabled={!producedVideo || isRecording || isExportingMp4}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 ${
                      producedVideo
                        ? "bg-emerald-500 border-emerald-400 text-slate-950 hover:bg-emerald-400"
                        : "bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed"
                    }`}
                  >
                    {isExportingMp4 ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : producedVideo ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <Lock className="w-3.5 h-3.5" />
                    )}
                    <span>{isAr ? "2. تصدير MP4" : "2. Export MP4"}</span>
                  </button>
                </div>
              </div>

              {mp4Error && (
                <div className="rounded bg-red-500/15 border border-red-500/40 px-2.5 py-1.5 text-[11px] text-red-200">
                  {mp4Error}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel: Live Editorial Slide Inspector */}
          <div className="lg:col-span-3 border-s border-slate-800 bg-[#0D111A] p-3 overflow-y-auto space-y-3">
            {activeScene && (
              <>
                <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-2.5 space-y-2">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-white">
                      {isAr
                        ? `تحرير الشريحة #${activeSceneIdx + 1}`
                        : `Edit Slide #${activeSceneIdx + 1}`}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDuplicateScene(activeSceneIdx)}
                        title={isAr ? "تكرار هذه الشريحة" : "Duplicate slide"}
                        className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-800 text-[9px] text-amber-200 hover:text-white"
                      >
                        <Copy className="w-2.5 h-2.5" />
                        <span>{isAr ? "تكرار" : "Dup"}</span>
                      </button>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/20 shrink-0"
                        style={{ backgroundColor: OPUS_THEMES[themeId].accent }}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">
                      {isAr ? "نمط العرض التحليلي" : "Visual Layout"}
                    </label>
                    <select
                      value={activeScene.layout}
                      onChange={(e) =>
                        updateActiveScene({ layout: e.target.value as OpusSceneLayout })
                      }
                      className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[11px] text-[#F7CDBF]"
                    >
                      {OPUS_SCENE_LAYOUTS.map((l) => (
                        <option key={l.id} value={l.id}>
                          {isAr ? l.ar : l.en}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Per-Slide Multi-Layer Styles & Accent Rotation */}
                  <div className="rounded-md bg-[#0B0F19] border border-slate-800 p-2 space-y-1.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className="flex items-center gap-1 text-[10px] font-medium text-[#E89B80]">
                        <Layers className="w-3 h-3" />
                        <span>{isAr ? "الطبقات والستايل الإبداعي للشريحة" : "Slide Style & Depth Layers"}</span>
                      </span>
                      <button
                        type="button"
                        onClick={handleAutoDiversifySlides}
                        className="text-[9px] text-amber-300 hover:text-amber-200 underline whitespace-nowrap"
                      >
                        {isAr ? "تنويع الكل" : "Diversify All"}
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      <div>
                        <label className="block text-[9px] text-slate-400 mb-0.5">
                          {isAr ? "نقش الخلفية" : "Backdrop"}
                        </label>
                        <select
                          value={activeScene.visualLayers?.backdropStyle ?? "dot_grid"}
                          onChange={(e) =>
                            updateActiveScene({
                              visualLayers: {
                                backdropStyle: e.target.value as OpusBackdropStyle,
                                depthLayer: activeScene.visualLayers?.depthLayer ?? "layered_cards",
                                accentShift: activeScene.visualLayers?.accentShift ?? "primary",
                              },
                            })
                          }
                          className="w-full bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-[9.5px] text-white"
                        >
                          {OPUS_BACKDROP_STYLES.map((b) => (
                            <option key={b.id} value={b.id}>
                              {isAr ? b.ar : b.en}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[9px] text-slate-400 mb-0.5">
                          {isAr ? "عمق الطبقات" : "Depth"}
                        </label>
                        <select
                          value={activeScene.visualLayers?.depthLayer ?? "layered_cards"}
                          onChange={(e) =>
                            updateActiveScene({
                              visualLayers: {
                                backdropStyle: activeScene.visualLayers?.backdropStyle ?? "dot_grid",
                                depthLayer: e.target.value as OpusDepthLayer,
                                accentShift: activeScene.visualLayers?.accentShift ?? "primary",
                              },
                            })
                          }
                          className="w-full bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-[9.5px] text-white"
                        >
                          {OPUS_DEPTH_LAYERS.map((d) => (
                            <option key={d.id} value={d.id}>
                              {isAr ? d.ar : d.en}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[9px] text-slate-400 mb-0.5">
                          {isAr ? "نبرة اللون" : "Accent"}
                        </label>
                        <select
                          value={activeScene.visualLayers?.accentShift ?? "primary"}
                          onChange={(e) =>
                            updateActiveScene({
                              visualLayers: {
                                backdropStyle: activeScene.visualLayers?.backdropStyle ?? "dot_grid",
                                depthLayer: activeScene.visualLayers?.depthLayer ?? "layered_cards",
                                accentShift: e.target.value as OpusAccentShift,
                              },
                            })
                          }
                          className="w-full bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-[9.5px] text-white"
                        >
                          {OPUS_ACCENT_SHIFTS.map((a) => (
                            <option key={a.id} value={a.id}>
                              {isAr ? a.ar : a.en}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-0.5">
                        {isAr ? `مدة الشريحة (${activeScene.durationSec.toFixed(1)}s)` : `Duration (${activeScene.durationSec.toFixed(1)}s)`}
                      </label>
                      <input
                        type="number"
                        min={2}
                        max={25}
                        step={0.5}
                        value={activeScene.durationSec}
                        onChange={(e) => {
                          const val = Math.max(2, Math.min(25, Number(e.target.value) || 5));
                          updateActiveScene({ durationSec: val });
                        }}
                        className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[11px] text-amber-200 font-mono tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-0.5">
                        {isAr ? "نبرة المشهد" : "Emotion"}
                      </label>
                      <select
                        value={activeScene.emotion}
                        onChange={(e) =>
                          updateActiveScene({ emotion: e.target.value as OpusEmotion })
                        }
                        className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
                      >
                        <option value="calm">{isAr ? "هادئ تحليلي" : "Calm"}</option>
                        <option value="curious">{isAr ? "فضولي متسائل" : "Curious"}</option>
                        <option value="determined">{isAr ? "حاسم واثق" : "Determined"}</option>
                        <option value="excited">{isAr ? "حماسي" : "Excited"}</option>
                        <option value="happy">{isAr ? "إيجابي مشرق" : "Happy"}</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 mb-0.5">
                      {isAr ? "وسم القسم" : "Section Kicker"}
                    </label>
                    <input
                      type="text"
                      value={activeScene.kicker}
                      onChange={(e) => updateActiveScene({ kicker: e.target.value })}
                      className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 mb-0.5">
                      {isAr ? "العنوان الرئيسي" : "Headline"}
                    </label>
                    <input
                      type="text"
                      value={activeScene.headline}
                      onChange={(e) => updateActiveScene({ headline: e.target.value })}
                      className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 mb-0.5">
                      {isAr ? "الشرح المختصر" : "Subheadline"}
                    </label>
                    <textarea
                      rows={2}
                      value={activeScene.subheadline}
                      onChange={(e) => updateActiveScene({ subheadline: e.target.value })}
                      className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[11px] text-white resize-none"
                    />
                  </div>
                </div>

                {/* Items / Steps / Chart Bars Editor */}
                <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-2.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">
                      {activeScene.layout === "comparison_chart"
                        ? isAr
                          ? "عناصر المقارنة الرقمية"
                          : "Chart Metrics"
                        : isAr
                        ? "بطاقات وعناصر الرسم"
                        : "Diagram Cards / Steps"}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateActiveScene({
                          items: [
                            ...activeScene.items,
                            {
                              title: isAr ? "عنصر جديد" : "New Point",
                              subtitle: isAr ? "وصف مختصر" : "Short note",
                              badge: String(activeScene.items.length + 1).padStart(2, "0"),
                              value: 72,
                              unit: "%",
                            },
                          ].slice(0, 5),
                        })
                      }
                      className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 text-[10px] text-[#E89B80]"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{isAr ? "عنصر" : "Add"}</span>
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    {activeScene.items.map((it: OpusDiagramNode, idx: number) => (
                      <div
                        key={idx}
                        className="rounded border border-slate-800 bg-[#0B0F19] p-2 space-y-1"
                      >
                        <div className="flex items-center gap-1">
                          <select
                            value={it.icon ?? "claude_spark"}
                            onChange={(e) => {
                              const next = activeScene.items.map((x, i) =>
                                i === idx ? { ...x, icon: e.target.value as OpusIconKind } : x
                              );
                              updateActiveScene({ items: next });
                            }}
                            title={isAr ? "أيقونة كلود أوبوس" : "Claude Opus Icon"}
                            className="w-24 bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-[9px] text-[#E89B80] shrink-0"
                          >
                            {OPUS_ICON_CATALOG.map((ic) => (
                              <option key={ic.id} value={ic.id}>
                                {isAr ? ic.ar.split("/")[0].trim() : ic.en}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={it.title}
                            onChange={(e) => {
                              const next = activeScene.items.map((x, i) =>
                                i === idx ? { ...x, title: e.target.value } : x
                              );
                              updateActiveScene({ items: next });
                            }}
                            className="flex-1 min-w-0 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-[10px] text-white"
                          />
                          {activeScene.layout === "comparison_chart" && (
                            <input
                              type="number"
                              min={5}
                              max={100}
                              value={it.value ?? 70}
                              onChange={(e) => {
                                const next = activeScene.items.map((x, i) =>
                                  i === idx ? { ...x, value: Number(e.target.value) } : x
                                );
                                updateActiveScene({ items: next });
                              }}
                              className="w-12 bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-[10px] text-[#E89B80] font-mono tabular-nums"
                            />
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              const next = activeScene.items.map((x, i) =>
                                i === idx ? { ...x, highlight: !x.highlight } : x
                              );
                              updateActiveScene({ items: next });
                            }}
                            title={isAr ? "تمييز البطاقة" : "Highlight card"}
                            className={`p-0.5 shrink-0 ${
                              it.highlight ? "text-amber-400" : "text-slate-600 hover:text-slate-300"
                            }`}
                          >
                            <Star className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateActiveScene({
                                items: activeScene.items.filter((_, i) => i !== idx),
                              })
                            }
                            className="p-0.5 text-red-400 hover:text-red-300 shrink-0"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            value={it.badge ?? ""}
                            onChange={(e) => {
                              const next = activeScene.items.map((x, i) =>
                                i === idx ? { ...x, badge: e.target.value } : x
                              );
                              updateActiveScene({ items: next });
                            }}
                            placeholder="01"
                            className="w-10 bg-slate-900 border border-slate-800 rounded px-1 py-0.5 text-[9px] font-mono text-amber-200 text-center shrink-0"
                          />
                          <input
                            type="text"
                            value={it.subtitle ?? ""}
                            onChange={(e) => {
                              const next = activeScene.items.map((x, i) =>
                                i === idx ? { ...x, subtitle: e.target.value } : x
                              );
                              updateActiveScene({ items: next });
                            }}
                            placeholder={isAr ? "تفصيل إضافي..." : "Optional detail..."}
                            className="flex-1 min-w-0 bg-slate-900 border border-slate-800 rounded px-1.5 py-0.5 text-[9px] text-slate-300"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pros & Cons Split Column Editor */}
                {activeScene.layout === "pros_cons_split" && (
                  <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-2.5 space-y-2">
                    <span className="block text-xs font-semibold text-white">
                      {isAr ? "تحرير عمودي المقارنة (قبل / بعد)" : "Comparison Columns"}
                    </span>
                    <div className="space-y-1.5">
                      <input
                        type="text"
                        value={activeScene.leftColumn?.heading ?? ""}
                        onChange={(e) =>
                          updateActiveScene({
                            leftColumn: {
                              heading: e.target.value,
                              tone: "neutral",
                              points: activeScene.leftColumn?.points ?? [],
                            },
                          })
                        }
                        placeholder={isAr ? "عنوان العمود الأول" : "Left column heading"}
                        className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[10px] text-white"
                      />
                      <textarea
                        rows={3}
                        value={(activeScene.leftColumn?.points ?? []).join("\n")}
                        onChange={(e) =>
                          updateActiveScene({
                            leftColumn: {
                              heading: activeScene.leftColumn?.heading ?? (isAr ? "قبل" : "Before"),
                              tone: "neutral",
                              points: e.target.value.split("\n"),
                            },
                          })
                        }
                        placeholder={isAr ? "نقطة في كل سطر..." : "One point per line..."}
                        className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[10px] text-slate-200 resize-none"
                      />
                    </div>
                    <div className="space-y-1.5 pt-1 border-t border-slate-800">
                      <input
                        type="text"
                        value={activeScene.rightColumn?.heading ?? ""}
                        onChange={(e) =>
                          updateActiveScene({
                            rightColumn: {
                              heading: e.target.value,
                              tone: "accent",
                              points: activeScene.rightColumn?.points ?? [],
                            },
                          })
                        }
                        placeholder={isAr ? "عنوان العمود الثاني" : "Right column heading"}
                        className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[10px] text-[#F7CDBF]"
                      />
                      <textarea
                        rows={3}
                        value={(activeScene.rightColumn?.points ?? []).join("\n")}
                        onChange={(e) =>
                          updateActiveScene({
                            rightColumn: {
                              heading: activeScene.rightColumn?.heading ?? (isAr ? "بعد" : "After"),
                              tone: "accent",
                              points: e.target.value.split("\n"),
                            },
                          })
                        }
                        placeholder={isAr ? "نقطة في كل سطر..." : "One point per line..."}
                        className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[10px] text-slate-200 resize-none"
                      />
                    </div>
                  </div>
                )}

                {/* Story-Driven Visual Objects & Script Additions */}
                <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-2.5 space-y-2">
                  <div className="flex items-center justify-between gap-1 flex-wrap">
                    <span className="text-xs font-semibold text-white">
                      {isAr ? "أشياء القصة والشخصيات" : "Story Objects & Figures"}
                    </span>
                    <div className="flex items-center gap-1 flex-wrap">
                      <button
                        type="button"
                        disabled={isGeneratingCustomIcons}
                        onClick={() => void handleGenerateSmartIconsForScene()}
                        className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-[9px] text-emerald-200 hover:bg-emerald-500/30 disabled:opacity-50 whitespace-nowrap"
                        title={isAr ? "توليد أيقونة جديدة مخصصة لموضوع الشريحة بستايل أوبوس" : "AI synthesize custom Opus vector icon for this topic"}
                      >
                        {isGeneratingCustomIcons ? (
                          <Loader2 className="w-2.5 h-2.5 animate-spin" />
                        ) : (
                          <Wand2 className="w-2.5 h-2.5" />
                        )}
                        <span>{isAr ? "توليد أيقونة ذكية" : "AI Icon"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowLibrariesModal(true)}
                        className="flex items-center gap-1 px-2 py-0.5 rounded bg-sky-500/20 border border-sky-500/40 text-[9px] text-sky-200 hover:bg-sky-500/30 whitespace-nowrap"
                      >
                        <BookOpen className="w-2.5 h-2.5" />
                        <span>{isAr ? "المكتبات" : "Library"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const combinedTxt = `${activeScene.headline} ${activeScene.subheadline} ${activeScene.narration}`;
                          const domainHits = detectDomainItemsAndPeople(combinedTxt, isAr, 2);
                          const iconHits = detectOpusObjectsFromText(combinedTxt, isAr, 3);
                          const combined: OpusStoryObject[] = [];
                          const seenL = new Set<string>();
                          for (const d of [...domainHits, ...iconHits]) {
                            if (seenL.has(d.label)) continue;
                            seenL.add(d.label);
                            combined.push({
                              ...d,
                              id: `so-${Date.now()}-${combined.length}`,
                              role: combined.length === 0 ? "focal" : combined.length === 1 ? "supporting" : "accent",
                              appearAtNorm: Number(Math.min(0.76, 0.1 + combined.length * 0.2).toFixed(2)),
                            });
                            if (combined.length >= 4) break;
                          }
                          const names = combined.map((m) => m.label).join(isAr ? "، " : ", ");
                          updateActiveScene({
                            storyObjects: combined,
                            scriptDirective: isAr
                              ? `الأشياء التي يجب إضافتها للمشهد: ${names}`
                              : `Required scene objects: ${names}`,
                          });
                        }}
                        className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#D97757]/20 border border-[#D97757]/40 text-[9px] text-[#F7CDBF] hover:bg-[#D97757]/30 whitespace-nowrap"
                      >
                        <Sparkles className="w-2.5 h-2.5" />
                        <span>{isAr ? "استخراج تلقائي" : "Extract"}</span>
                      </button>
                    </div>
                  </div>

                  {generatedCustomIcons.length > 0 && (
                    <div className="rounded bg-[#0B0F19] border border-emerald-500/30 p-1.5 space-y-1">
                      <div className="text-[9px] text-emerald-300 font-medium">
                        {isAr ? "أيقونات مولدة لموضوعك (اضغط للإدراج):" : "Generated topic icons (click to insert):"}
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        {generatedCustomIcons.map((spec) => {
                          const previewObj: OpusStoryObject = {
                            id: `prev-${spec.id}`,
                            label: isAr ? spec.nameAr : spec.nameEn,
                            icon: "claude_spark",
                            customIconSpec: spec,
                            visualKind: "custom_icon",
                            role: "focal",
                            appearAtNorm: 0.14,
                          };
                          return (
                            <button
                              key={spec.id}
                              type="button"
                              onClick={() => handleInsertLibraryObject(previewObj)}
                              className="flex flex-col items-center gap-1 p-1 rounded bg-slate-900 border border-slate-800 hover:border-emerald-400/60 transition-colors"
                            >
                              <MiniCustomIconCanvas obj={previewObj} />
                              <span className="text-[8.5px] text-slate-200 truncate w-full text-center">
                                {previewObj.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] text-[#E89B80] mb-0.5">
                      {isAr
                        ? "الأشياء التي يجب إضافتها (تُكتب مع السيناريو)"
                        : "Script Object Requirements"}
                    </label>
                    <input
                      type="text"
                      value={activeScene.scriptDirective ?? ""}
                      onChange={(e) => updateActiveScene({ scriptDirective: e.target.value })}
                      placeholder={
                        isAr
                          ? "الأشياء التي يجب إضافتها للمشهد..."
                          : "Objects that must be added to illustrate this scene..."
                      }
                      className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[10px] text-[#F7CDBF]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    {(activeScene.storyObjects ?? []).map((so, sIdx) => (
                      <div
                        key={so.id}
                        className="rounded border border-slate-800 bg-[#0B0F19] p-1.5 space-y-1"
                      >
                        <div className="flex items-center gap-1">
                          <select
                            value={so.icon}
                            onChange={(e) => {
                              const next = (activeScene.storyObjects ?? []).map((x, i) =>
                                i === sIdx ? { ...x, icon: e.target.value as OpusIconKind } : x
                              );
                              updateActiveScene({ storyObjects: next });
                            }}
                            className="w-24 bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-[9px] text-[#E89B80] shrink-0"
                          >
                            {OPUS_ICON_CATALOG.map((ic) => (
                              <option key={ic.id} value={ic.id}>
                                {isAr ? ic.ar.split("/")[0].trim() : ic.en}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={so.label}
                            onChange={(e) => {
                              const next = (activeScene.storyObjects ?? []).map((x, i) =>
                                i === sIdx ? { ...x, label: e.target.value } : x
                              );
                              const names = next.map((m) => m.label).join(isAr ? "، " : ", ");
                              updateActiveScene({
                                storyObjects: next,
                                scriptDirective: isAr
                                  ? `الأشياء التي يجب إضافتها للمشهد: ${names}`
                                  : `Required scene objects: ${names}`,
                              });
                            }}
                            className="flex-1 min-w-0 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-[10px] text-white"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = (activeScene.storyObjects ?? []).filter((_, i) => i !== sIdx);
                              const names = next.map((m) => m.label).join(isAr ? "، " : ", ");
                              updateActiveScene({
                                storyObjects: next,
                                scriptDirective: next.length
                                  ? isAr
                                    ? `الأشياء التي يجب إضافتها للمشهد: ${names}`
                                    : `Required scene objects: ${names}`
                                  : "",
                              });
                            }}
                            className="p-0.5 text-red-400 hover:text-red-300 shrink-0"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[9px] text-slate-400">
                          <span>
                            {isAr
                              ? `توقيت الظهور في القصة: ${Math.round(so.appearAtNorm * 100)}%`
                              : `Story Cue: ${Math.round(so.appearAtNorm * 100)}%`}
                          </span>
                          <input
                            type="range"
                            min={5}
                            max={85}
                            step={5}
                            value={Math.round(so.appearAtNorm * 100)}
                            onChange={(e) => {
                              const nextVal = Math.max(0.05, Math.min(0.85, parseInt(e.target.value, 10) / 100));
                              const next = (activeScene.storyObjects ?? []).map((x, i) =>
                                i === sIdx ? { ...x, appearAtNorm: nextVal } : x
                              );
                              updateActiveScene({ storyObjects: next });
                            }}
                            className="w-24 accent-[#D97757]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add Custom Story Object Row */}
                  <div className="pt-1 border-t border-slate-800 space-y-1">
                    <div className="flex items-center gap-1">
                      <select
                        value={newStoryObjIcon}
                        onChange={(e) => setNewStoryObjIcon(e.target.value as OpusIconKind)}
                        className="w-24 bg-[#0B0F19] border border-slate-700 rounded px-1 py-1 text-[9px] text-[#E89B80] shrink-0"
                      >
                        {OPUS_ICON_CATALOG.map((ic) => (
                          <option key={ic.id} value={ic.id}>
                            {isAr ? ic.ar.split("/")[0].trim() : ic.en}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={newStoryObjLabel}
                        onChange={(e) => setNewStoryObjLabel(e.target.value)}
                        placeholder={isAr ? "اسم عنصر جديد للقصة..." : "Add story object..."}
                        className="flex-1 min-w-0 bg-[#0B0F19] border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const label = newStoryObjLabel.trim();
                          if (!label) return;
                          const curr = activeScene.storyObjects ?? [];
                          const nextObj: OpusStoryObject = {
                            id: `so-custom-${Date.now()}`,
                            label: label.slice(0, 36),
                            icon: newStoryObjIcon,
                            role: curr.length === 0 ? "focal" : curr.length === 1 ? "supporting" : "accent",
                            appearAtNorm: Math.max(0.05, Math.min(0.85, newStoryObjAppearPct / 100)),
                          };
                          const next = [...curr, nextObj].slice(0, 4);
                          const names = next.map((m) => m.label).join(isAr ? "، " : ", ");
                          updateActiveScene({
                            storyObjects: next,
                            scriptDirective: isAr
                              ? `الأشياء التي يجب إضافتها للمشهد: ${names}`
                              : `Required scene objects: ${names}`,
                          });
                          setNewStoryObjLabel("");
                        }}
                        className="px-2 py-1 rounded bg-[#D97757] text-slate-950 text-[10px] font-semibold whitespace-nowrap shrink-0"
                      >
                        {isAr ? "إضافة" : "Add"}
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[9px] text-slate-400">
                      <span>
                        {isAr
                          ? `ظهور العنصر الجديد عند: ${newStoryObjAppearPct}%`
                          : `New object appears at: ${newStoryObjAppearPct}%`}
                      </span>
                      <input
                        type="range"
                        min={5}
                        max={85}
                        step={5}
                        value={newStoryObjAppearPct}
                        onChange={(e) => setNewStoryObjAppearPct(parseInt(e.target.value, 10))}
                        className="w-24 accent-[#D97757]"
                      />
                    </div>
                  </div>
                </div>

                {/* Formula / Takeaway / Narration Editor */}
                <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-2.5 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                    <Type className="w-3.5 h-3.5 text-[#D97757]" />
                    <span>{isAr ? "النص الصوتي والخلاصة" : "Narration & Takeaway"}</span>
                  </div>

                  {activeScene.layout === "code_formula" && (
                    <div className="space-y-1.5">
                      <div>
                        <label className="block text-[10px] text-slate-400 mb-0.5">
                          {isAr ? "المعادلة أو القاعدة" : "Formula / Rule Line"}
                        </label>
                        <input
                          type="text"
                          value={activeScene.formulaLine ?? ""}
                          onChange={(e) => updateActiveScene({ formulaLine: e.target.value })}
                          className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[10px] font-mono text-amber-200"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 mb-0.5">
                          {isAr ? "مقتطف الكود البرمجي" : "Code Snippet Lines"}
                        </label>
                        <textarea
                          rows={4}
                          value={(activeScene.codeSnippet ?? []).join("\n")}
                          onChange={(e) =>
                            updateActiveScene({ codeSnippet: e.target.value.split("\n") })
                          }
                          className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[10px] font-mono text-slate-200 resize-none"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] text-slate-400 mb-0.5">
                      {isAr ? "نص التعليق الصوتي" : "Voiceover Script"}
                    </label>
                    <textarea
                      rows={3}
                      value={activeScene.narration}
                      onChange={(e) => updateActiveScene({ narration: e.target.value })}
                      className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1.5 text-[11px] text-white resize-none"
                    />
                    {(() => {
                      const combinedTxt = `${activeScene.headline} ${activeScene.narration}`;
                      const domainHits = detectDomainItemsAndPeople(combinedTxt, isAr, 2);
                      const iconHits = detectOpusObjectsFromText(combinedTxt, isAr, 3);
                      const suggestions: OpusStoryObject[] = [...domainHits, ...iconHits].filter(
                        (sg, idx, arr) =>
                          arr.findIndex((a) => a.label === sg.label) === idx &&
                          !(activeScene.storyObjects ?? []).some(
                            (existing) => existing.label === sg.label
                          )
                      ).slice(0, 4);
                      if (suggestions.length === 0) return null;
                      return (
                        <div className="flex flex-wrap items-center gap-1 pt-1">
                          <span className="text-[9px] text-slate-400">
                            {isAr ? "أشياء مقترحة للإضافة:" : "Suggested objects:"}
                          </span>
                          {suggestions.map((sg) => (
                            <button
                              key={sg.id}
                              type="button"
                              onClick={() => handleInsertLibraryObject(sg)}
                              className="px-1.5 py-0.5 rounded bg-[#D97757]/15 border border-[#D97757]/40 text-[9px] text-[#F7CDBF] hover:bg-[#D97757]/30 whitespace-nowrap"
                            >
                              + {sg.label}
                            </button>
                          ))}
                        </div>
                      );
                    })()}
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 mb-0.5">
                      {isAr ? "جملة الخلاصة (اختياري)" : "Key Takeaway (optional)"}
                    </label>
                    <input
                      type="text"
                      value={activeScene.takeaway ?? ""}
                      onChange={(e) => updateActiveScene({ takeaway: e.target.value })}
                      className="w-full bg-[#0B0F19] border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      {showLibrariesModal && (
        <OpusLibrariesModal
          lang={lang}
          onClose={() => setShowLibrariesModal(false)}
          onInsertObject={(obj) => handleInsertLibraryObject(obj)}
        />
      )}
    </div>
  );
}
