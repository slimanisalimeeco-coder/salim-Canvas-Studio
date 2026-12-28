import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  Check,
  Clapperboard,
  Copy,
  Download,
  FileText,
  Film,
  Loader2,
  Music,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Language } from "../types";
import {
  CLOCKWORK_CLOUD_STORY,
  CartoonCameraMove,
  CartoonSceneProduction,
  CartoonStoryProject,
  CartoonTransitionType,
  buildProductionBibleMarkdown,
} from "../utils/cartoonStoryData";
import {
  CartoonFilmAudioMixer,
  computeCartoonSchedule,
  renderCartoonFilmFrame,
} from "../utils/cartoonStoryEngine";

interface CartoonStoryStudioModalProps {
  lang: Language;
  onClose: () => void;
  onCaptureFrame?: (dataUrl: string, title: string) => void;
}

type PackageTab = "storyboard" | "characters" | "script_prompts" | "audio_edit";

export const CartoonStoryStudioModal: React.FC<CartoonStoryStudioModalProps> = ({
  lang,
  onClose,
  onCaptureFrame,
}) => {
  const isAr = lang === "ar";
  const [story, setStory] = useState<CartoonStoryProject>(CLOCKWORK_CLOUD_STORY);
  const [activeTab, setActiveTab] = useState<PackageTab>("storyboard");
  const [selectedSceneIdx, setSelectedSceneIdx] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Playback & Audio State
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [enableMusic, setEnableMusic] = useState(true);
  const [enableVoices, setEnableVoices] = useState(true);
  const [resolution, setResolution] = useState<"1080p" | "720p">("1080p");

  // AI Custom Story Builder State
  const [customIdea, setCustomIdea] = useState("");
  const [customSceneCount, setCustomSceneCount] = useState(12);
  const [isGeneratingStory, setIsGeneratingStory] = useState(false);

  // Render & MP4 Export State
  const [isPreparingVoices, setIsPreparingVoices] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [renderStatus, setRenderStatus] = useState("");
  const [exportError, setExportError] = useState<string | null>(null);
  const [mp4Url, setMp4Url] = useState<string | null>(null);
  const [webmUrl, setWebmUrl] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<CartoonFilmAudioMixer | null>(null);
  const voiceCacheRef = useRef<Map<string, AudioBuffer>>(new Map());
  const storyRef = useRef(story);
  const timeRef = useRef(0);
  const isPlayingRef = useRef(true);
  const isRecordingRef = useRef(false);
  const enableMusicRef = useRef(enableMusic);
  const enableVoicesRef = useRef(enableVoices);
  const lastMoodRef = useRef<string>("");
  const firedSfxKeysRef = useRef<Set<string>>(new Set());

  storyRef.current = story;
  enableMusicRef.current = enableMusic;
  enableVoicesRef.current = enableVoices;

  const schedule = useMemo(() => computeCartoonSchedule(story), [story]);
  const dims = useMemo(
    () => (resolution === "1080p" ? { w: 1920, h: 1080 } : { w: 1280, h: 720 }),
    [resolution]
  );

  const getAudio = useCallback(() => {
    if (!audioRef.current) audioRef.current = new CartoonFilmAudioMixer();
    return audioRef.current;
  }, []);

  const prepareVoicesForStory = useCallback(
    async (targetStory: CartoonStoryProject): Promise<Map<string, AudioBuffer>> => {
      setIsPreparingVoices(true);
      const mixer = getAudio();
      await mixer.resume();
      const charMap = new Map(targetStory.characters.map((c) => [c.id, c]));

      for (const sc of targetStory.scenes) {
        for (const line of sc.dialogueLines) {
          const cacheKey = `${line.id}:${line.text}`;
          if (voiceCacheRef.current.has(line.id) && voiceCacheRef.current.get(cacheKey)) continue;
          const spk = charMap.get(line.speakerId);
          const voiceId = spk?.voiceId ?? "en-US-AndrewMultilingualNeural";
          const pitchHz = spk?.pitchHz ?? 0;
          const rate = spk?.speakingRate ?? 1.0;

          try {
            const resp = await fetch("/api/stickman/tts-sync", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                text: line.text,
                lang: "en",
                voiceId,
                rate,
                pitchHz,
              }),
            });
            if (resp.ok) {
              const data = (await resp.json()) as { audioBase64?: string };
              if (data.audioBase64) {
                const binStr = atob(data.audioBase64);
                const bytes = new Uint8Array(binStr.length);
                for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
                const audioBuf = await mixer.decodeAudio(bytes.buffer);
                voiceCacheRef.current.set(line.id, audioBuf);
              }
            }
          } catch {
            // Keep smooth visual lip-sync fallback if TTS fails
          }
        }
      }
      setIsPreparingVoices(false);
      return voiceCacheRef.current;
    },
    [getAudio]
  );

  // 60 FPS Main Animation Render Loop
  useEffect(() => {
    let raf = 0;
    let prevTs = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - prevTs) / 1000);
      prevTs = now;
      const curStory = storyRef.current;
      const sched = computeCartoonSchedule(curStory);

      if (isPlayingRef.current) {
        let nextT = timeRef.current + dt;
        if (nextT >= sched.totalSec) {
          if (isRecordingRef.current) {
            nextT = sched.totalSec;
          } else {
            nextT = 0;
            firedSfxKeysRef.current.clear();
          }
        }
        timeRef.current = nextT;
        setCurrentTimeSec(nextT);

        // Adaptive BGM mood + scheduled Foley SFX triggers
        const activeEntry =
          sched.entries.find((e) => nextT >= e.startSec && nextT < e.endSec) ??
          sched.entries[sched.entries.length - 1];
        if (activeEntry) {
          if (audioRef.current && lastMoodRef.current !== activeEntry.scene.bgmMood) {
            lastMoodRef.current = activeEntry.scene.bgmMood;
            audioRef.current.setMood(activeEntry.scene.bgmMood);
          }
          const localT = nextT - activeEntry.startSec;
          activeEntry.scene.sfxCues.forEach((cue, ci) => {
            const cueUid = `${activeEntry.scene.id}_${ci}`;
            if (
              enableMusicRef.current &&
              audioRef.current &&
              localT >= cue.timeOffsetSec &&
              localT < cue.timeOffsetSec + 0.25 &&
              !firedSfxKeysRef.current.has(cueUid)
            ) {
              firedSfxKeysRef.current.add(cueUid);
              audioRef.current.playSfx(cue.key);
            }
          });
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          renderCartoonFilmFrame(ctx, curStory, {
            timeSec: timeRef.current,
            width: canvas.width,
            height: canvas.height,
          });
        }
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Sync active scene inspector selection with playback playhead when playing
  const playingSceneIdx = useMemo(() => {
    const hit = schedule.entries.find(
      (e) => currentTimeSec >= e.startSec && currentTimeSec < e.endSec
    );
    return hit ? hit.index : 0;
  }, [schedule, currentTimeSec]);

  useEffect(() => {
    if (isPlaying) setSelectedSceneIdx(playingSceneIdx);
  }, [isPlaying, playingSceneIdx]);

  useEffect(() => {
    return () => {
      isPlayingRef.current = false;
      isRecordingRef.current = false;
      audioRef.current?.dispose();
      audioRef.current = null;
      if (mp4Url) URL.revokeObjectURL(mp4Url);
      if (webmUrl) URL.revokeObjectURL(webmUrl);
    };
  }, [mp4Url, webmUrl]);

  const startPlaybackAt = async (sec: number) => {
    const mixer = getAudio();
    await mixer.resume();
    firedSfxKeysRef.current.clear();
    timeRef.current = sec;
    setCurrentTimeSec(sec);
    isPlayingRef.current = true;
    setIsPlaying(true);

    if (enableMusicRef.current) mixer.startMusic();
    else mixer.stopMusic();

    if (enableVoicesRef.current) {
      const bufs = await prepareVoicesForStory(storyRef.current);
      if (isPlayingRef.current) {
        mixer.startDialogueSchedule(storyRef.current, bufs, sec);
      }
    } else {
      mixer.stopDialogue();
    }
  };

  const pausePlayback = () => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    audioRef.current?.stopMusic();
    audioRef.current?.stopDialogue();
  };

  const handleTogglePlay = async () => {
    if (isRecordingRef.current) return;
    if (isPlayingRef.current) pausePlayback();
    else await startPlaybackAt(timeRef.current);
  };

  const handleSeekToScene = async (idx: number) => {
    const entry = schedule.entries[idx];
    if (!entry || isRecordingRef.current) return;
    setSelectedSceneIdx(idx);
    timeRef.current = entry.startSec;
    setCurrentTimeSec(entry.startSec);
    if (isPlayingRef.current) await startPlaybackAt(entry.startSec);
  };

  const handleCopyText = (id: string, txt: string) => {
    navigator.clipboard?.writeText(txt).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  const handleUpdateScene = (
    idx: number,
    patch: Partial<CartoonSceneProduction>
  ) => {
    setStory((prev) => ({
      ...prev,
      scenes: prev.scenes.map((sc, i) => (i === idx ? { ...sc, ...patch } : sc)),
    }));
  };

  // Generate fresh custom 10-15 scene story using locked cast & AI director endpoint
  const handleGenerateCustomStory = async () => {
    if (!customIdea.trim() || isGeneratingStory || isRecording) return;
    setIsGeneratingStory(true);
    try {
      const count = Math.max(10, Math.min(15, customSceneCount));
      const resp = await fetch("/api/stickman/generate-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceType: "topic",
          topic: `${customIdea.trim()}. Feature Leo, Maya, and Pip across ${count} dramatic cartoon scenes.`,
          sceneCount: count,
          lang: "en",
          scriptType: "story",
          tone: "educational",
        }),
      });
      if (!resp.ok) throw new Error(`Generation error (${resp.status})`);
      const data = (await resp.json()) as {
        title?: string;
        scenes?: Array<{ headline?: string; narration?: string; durationSec?: number }>;
      };

      const rawScenes = Array.isArray(data.scenes) && data.scenes.length > 0 ? data.scenes : [];
      if (rawScenes.length === 0) throw new Error("No scenes returned");

      const themes = [
        "observatory_hill",
        "town_plaza",
        "clockwork_workshop",
        "whispering_woods",
        "crystal_bridge",
        "storm_valley",
        "starlight_core",
        "sky_lighthouse",
      ] as const;
      const cams: CartoonCameraMove[] = [
        "crane_up",
        "zoom_in",
        "tracking_follow",
        "pan_right",
        "dolly_push",
        "zoom_out",
      ];
      const transitions: CartoonTransitionType[] = [
        "parallax_slide",
        "iris_wipe",
        "flash_dissolve",
        "cloud_wipe",
        "crossfade",
      ];

      const builtScenes: CartoonSceneProduction[] = rawScenes.map((rs, idx) => {
        const title = rs.headline?.trim() || `Act ${idx + 1}`;
        const text = rs.narration?.trim() || `Leo, Maya, and Pip advance through ${title}.`;
        const splitIdx = text.indexOf(". ");
        const l1 = splitIdx > 12 ? text.slice(0, splitIdx + 1) : text;
        const l2 =
          splitIdx > 12 && text.length > splitIdx + 5
            ? text.slice(splitIdx + 2)
            : "Stay sharp—our team can solve this together!";
        const theme = themes[idx % themes.length];
        const cam = cams[idx % cams.length];
        const isAction = idx % 3 === 1;

        return {
          id: `custom_sc_${idx + 1}`,
          sceneNumber: idx + 1,
          title,
          durationSec: Math.max(5, Math.min(10, rs.durationSec || 6)),
          envTheme: theme,
          visualDescription: `${title}: Stylized 2D/3D cinematic environment in ${theme.replace("_", " ")} with Leo, Maya, and Pip interacting expressively.`,
          blocking: [
            {
              characterId: "leo",
              startX: isAction ? 0.2 : 0.34,
              startY: 0.77,
              endX: isAction ? 0.48 : 0.38,
              endY: 0.77,
              scale: 1.0,
              facing: "right",
              action: isAction ? "walk" : "gesture",
              expression: idx >= rawScenes.length - 2 ? "inspired" : "curious",
            },
            {
              characterId: "maya",
              startX: isAction ? 0.1 : 0.62,
              startY: 0.78,
              endX: isAction ? 0.35 : 0.58,
              endY: 0.78,
              scale: 1.0,
              facing: isAction ? "right" : "left",
              action: isAction ? "walk" : "idle",
              expression: "determined",
            },
            {
              characterId: "pip",
              startX: 0.48,
              startY: 0.47,
              endX: 0.5,
              endY: 0.44,
              scale: 0.95,
              facing: "right",
              action: "excited",
              expression: "happy",
            },
          ],
          blockingSummary: "Leo and Maya act across foreground plane while Pip hovers dynamically.",
          cameraMove: cam,
          cameraDescription: `Smooth cinematic ${cam.replace("_", " ")} framing the cast and background parallax.`,
          facialExpressionsSummary: "Expressive blinking, arched brows, and lively reactions.",
          dialogueLines: [
            {
              id: `cd_${idx}_1`,
              speakerId: idx % 2 === 0 ? "leo" : "maya",
              speakerName: idx % 2 === 0 ? "Leo" : "Maya",
              text: l1,
              emotion: "Engaged & expressive",
              speakingSpeed: "1.04x natural",
              startFrac: 0.1,
              endFrac: 0.54,
            },
            {
              id: `cd_${idx}_2`,
              speakerId: idx % 2 === 0 ? "maya" : "pip",
              speakerName: idx % 2 === 0 ? "Maya" : "Pip",
              text: l2,
              emotion: "Responsive & lively",
              speakingSpeed: "1.05x bright",
              startFrac: 0.56,
              endFrac: 0.96,
            },
          ],
          bgmMood:
            idx === 0
              ? "playful_wonder"
              : idx >= rawScenes.length - 2
              ? "triumphant_finale"
              : idx % 2 === 1
              ? "adventurous_stride"
              : "curious_mystery",
          bgmDescription: "Dynamic cartoon orchestral underscoring synced to emotional beat.",
          sfxCues: [{ timeOffsetSec: 1.0, key: "wind_chime", label: "Scene beat accent chime" }],
          sfxDescription: "Matched footsteps, prop Foley, and melodic transition chime.",
          transitionToNext: transitions[idx % transitions.length],
          transitionDescription: `Animated ${transitions[idx % transitions.length].replace("_", " ")} transition.`,
          aiImagePrompt: `Stylized 2D/3D cinematic cartoon frame, locked cast (Leo teal hoodie & brass goggles, Maya marigold vest & glasses, Pip floating teal owl-bot): ${title} — ${l1}`,
          aiVideoPrompt: `Smooth ${cam.replace("_", " ")} motion shot, natural walking, blinking, and lip-synced dialogue in ${theme.replace("_", " ")}.`,
        };
      });

      voiceCacheRef.current.clear();
      setStory({
        ...CLOCKWORK_CLOUD_STORY,
        id: `story_${Date.now()}`,
        title: data.title?.trim() || customIdea.trim(),
        logline: `Original ${builtScenes.length}-scene animated adventure starring Leo, Maya, and Pip: ${customIdea.trim()}.`,
        scenes: builtScenes,
      });
      setSelectedSceneIdx(0);
      timeRef.current = 0;
      setCurrentTimeSec(0);
      setActiveTab("storyboard");
    } catch (err) {
      setExportError(err instanceof Error ? err.message : "Story generation failed");
    } finally {
      setIsGeneratingStory(false);
    }
  };

  // Download Complete Production Bible (.md) covering A-H
  const handleDownloadBibleMarkdown = () => {
    const md = buildProductionBibleMarkdown(story);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${story.title.replace(/[^a-zA-Z0-9_-]+/g, "_")}_Production_Bible.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadJsonSpec = () => {
    const blob = new Blob([JSON.stringify(story, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${story.title.replace(/[^a-zA-Z0-9_-]+/g, "_")}_Spec.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Full End-to-End MP4 Video Export
  const handleRenderAndExportMp4 = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isRecordingRef.current) return;
    setExportError(null);
    if (mp4Url) URL.revokeObjectURL(mp4Url);
    if (webmUrl) URL.revokeObjectURL(webmUrl);
    setMp4Url(null);
    setWebmUrl(null);

    const mixer = getAudio();
    await mixer.resume();
    let voiceBufs = voiceCacheRef.current;
    if (enableVoicesRef.current) {
      setRenderStatus(isAr ? "توليد أصوات الشخصيات العصبية..." : "Synthesizing character dialogue voices...");
      voiceBufs = await prepareVoicesForStory(storyRef.current);
    }

    const canvasStream = canvas.captureStream(30);
    const tracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];
    const audioTrack = mixer.getRecordingTrack();
    if (audioTrack) tracks.push(audioTrack);
    const mixed = new MediaStream(tracks);

    const mime =
      ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find((m) =>
        MediaRecorder.isTypeSupported(m)
      ) || "";
    const chunks: BlobPart[] = [];
    const rec = new MediaRecorder(mixed, mime ? { mimeType: mime, videoBitsPerSecond: 7_500_000 } : undefined);
    rec.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };
    const donePromise = new Promise<void>((res) => {
      rec.onstop = () => res();
    });

    isRecordingRef.current = true;
    setIsRecording(true);
    firedSfxKeysRef.current.clear();
    timeRef.current = 0;
    setCurrentTimeSec(0);
    isPlayingRef.current = true;
    setIsPlaying(true);

    if (enableMusicRef.current) mixer.startMusic();
    if (enableVoicesRef.current) mixer.startDialogueSchedule(storyRef.current, voiceBufs, 0);

    setRenderStatus(
      isAr
        ? `تصوير فيلم الكرتون الكامل (${Math.round(schedule.totalSec)} ث)...`
        : `Rendering ${story.scenes.length}-Scene Film (${Math.round(schedule.totalSec)}s)...`
    );
    rec.start(250);

    await new Promise<void>((resolve) => {
      const check = () => {
        if (!isRecordingRef.current || timeRef.current >= schedule.totalSec - 0.05) resolve();
        else setTimeout(check, 150);
      };
      setTimeout(check, 300);
    });

    const cancelled = !isRecordingRef.current;
    mixer.stopMusic();
    mixer.stopDialogue();
    isPlayingRef.current = false;
    setIsPlaying(false);
    isRecordingRef.current = false;
    if (rec.state !== "inactive") rec.stop();
    await donePromise;

    if (cancelled) {
      setIsRecording(false);
      setRenderStatus("");
      return;
    }

    const webmBlob = new Blob(chunks, { type: mime || "video/webm" });
    setWebmUrl(URL.createObjectURL(webmBlob));
    setRenderStatus(isAr ? "تحويل الفيلم إلى MP4 (H.264)..." : "Encoding Master MP4 (H.264)...");

    try {
      const fname = story.title.replace(/[^a-zA-Z0-9_-]+/g, "_").slice(0, 48) || "cartoon_film";
      const resp = await fetch(`/api/stickman/export-mp4?filename=${encodeURIComponent(fname)}`, {
        method: "POST",
        headers: { "Content-Type": "video/webm" },
        body: webmBlob,
      });
      if (!resp.ok) throw new Error(`MP4 export failed (${resp.status})`);
      const mp4Blob = await resp.blob();
      const url = URL.createObjectURL(mp4Blob);
      setMp4Url(url);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${fname}.mp4`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      setExportError(err instanceof Error ? err.message : "MP4 encode error; WebM saved.");
    } finally {
      setIsRecording(false);
      setRenderStatus("");
    }
  };

  const activeScene = story.scenes[selectedSceneIdx] ?? story.scenes[0];
  const progressPct = Math.min(100, (currentTimeSec / schedule.totalSec) * 100);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#070B14]/95 backdrop-blur-md flex flex-col text-slate-100"
      dir={isAr ? "rtl" : "ltr"}
    >
      {/* Top Bar */}
      <header className="h-14 px-5 border-b border-slate-800/90 bg-[#0B101D] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Clapperboard className="w-5 h-5 text-amber-400 shrink-0" />
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-white truncate">{story.title}</h1>
            <p className="text-[11px] text-slate-400 truncate">
              {story.scenes.length} Scenes · {Math.round(schedule.totalSec)}s · Locked 3-Character Cast · Lip-Sync & AI Prompts
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <select
            value={resolution}
            disabled={isRecording}
            onChange={(e) => setResolution(e.target.value as "1080p" | "720p")}
            className="bg-slate-900 border border-slate-800 rounded-md px-2.5 py-1.5 text-[11px] font-mono text-slate-200 outline-none"
          >
            <option value="1080p">1920x1080 Full HD</option>
            <option value="720p">1280x720 HD</option>
          </select>

          <button
            type="button"
            onClick={handleDownloadBibleMarkdown}
            className="px-3 py-1.5 rounded-md bg-slate-900 border border-slate-700 hover:border-sky-400 text-xs font-semibold text-sky-200 flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{isAr ? "تصدير كتاب الإنتاج (A-H)" : "Production Bible (.md)"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const c = canvasRef.current;
              if (!c) return;
              const u = c.toDataURL("image/png");
              if (onCaptureFrame) onCaptureFrame(u, `${story.title} · Sc ${activeScene?.sceneNumber}`);
            }}
            className="px-2.5 py-1.5 rounded-md bg-slate-900 border border-slate-700 hover:border-slate-500 text-xs font-medium text-slate-200 flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Camera className="w-3.5 h-3.5 text-amber-400" />
            <span>{isAr ? "لقطة" : "Frame"}</span>
          </button>

          {isRecording ? (
            <button
              type="button"
              onClick={() => {
                isRecordingRef.current = false;
              }}
              className="px-3.5 py-1.5 rounded-md bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>{isAr ? "إلغاء" : "Cancel"}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleRenderAndExportMp4}
              className="px-4 py-1.5 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Film className="w-3.5 h-3.5" />
              <span>{isAr ? "تصدير فيلم MP4" : "Export MP4"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Split Studio */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* LEFT + CENTER: Live Animated Cartoon Stage + 12-Scene Storyboard Strip */}
        <main className="flex-1 min-w-0 flex flex-col bg-[#060911] overflow-hidden">
          {/* Context Metadata Line */}
          <div className="h-8 px-4 border-b border-slate-800/70 flex items-center justify-between text-[11px] text-slate-400 shrink-0">
            <div className="flex items-center gap-2 truncate">
              <span className="font-bold text-amber-300 tabular-nums">
                Scene {String(playingSceneIdx + 1).padStart(2, "0")} / {story.scenes.length}
              </span>
              <span>·</span>
              <span className="text-slate-200 truncate">{story.scenes[playingSceneIdx]?.title}</span>
              <span>·</span>
              <span className="text-sky-300 font-mono">
                {story.scenes[playingSceneIdx]?.cameraMove.replace("_", " ")}
              </span>
            </div>
            <div className="font-mono tabular-nums text-slate-300">
              {currentTimeSec.toFixed(1)}s / {schedule.totalSec.toFixed(0)}s
            </div>
          </div>

          {/* 16:9 Canvas Stage */}
          <div className="flex-1 min-h-0 p-3 flex items-center justify-center overflow-hidden">
            <div className="relative max-w-full max-h-full rounded-lg overflow-hidden border border-slate-800 shadow-2xl">
              <canvas
                ref={canvasRef}
                width={dims.w}
                height={dims.h}
                style={{
                  maxHeight: "calc(100vh - 285px)",
                  maxWidth: "100%",
                  aspectRatio: "16 / 9",
                }}
                className="block bg-black"
              />
            </div>
          </div>

          {/* Export Status / Ready MP4 Banner */}
          {(isRecording || isPreparingVoices || mp4Url || exportError) && (
            <div className="mx-4 mb-2 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-between gap-3 shrink-0 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                {(isRecording || isPreparingVoices) && (
                  <Loader2 className="w-4 h-4 animate-spin text-amber-400 shrink-0" />
                )}
                <span className={exportError ? "text-rose-300" : "text-slate-200 truncate"}>
                  {exportError || renderStatus || (isAr ? "الفيلم جاهز للتنزيل بصيغة MP4" : "Master MP4 film ready!")}
                </span>
                {isRecording && (
                  <span className="font-mono text-amber-300 tabular-nums">{Math.round(progressPct)}%</span>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {mp4Url && (
                  <a
                    href={mp4Url}
                    download="Cartoon_Motion_Film.mp4"
                    className="px-3 py-1 rounded bg-amber-400 text-slate-950 font-bold whitespace-nowrap"
                  >
                    Download MP4
                  </a>
                )}
                {webmUrl && (
                  <a
                    href={webmUrl}
                    download="Cartoon_Motion_Film.webm"
                    className="px-2.5 py-1 rounded bg-slate-800 text-slate-200 whitespace-nowrap"
                  >
                    WebM
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Scrubber, Playback Controls & 12-Scene Strip */}
          <div className="px-4 py-2.5 bg-[#0B101D] border-t border-slate-800/90 space-y-2 shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isRecording}
                onClick={handleTogglePlay}
                className="px-3 py-1.5 rounded-md bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? "Pause" : "Play"}</span>
              </button>

              <button
                type="button"
                disabled={isRecording}
                onClick={() => handleSeekToScene(0)}
                className="p-1.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  const next = !enableMusic;
                  setEnableMusic(next);
                  enableMusicRef.current = next;
                  if (next && isPlayingRef.current) audioRef.current?.startMusic();
                  else audioRef.current?.stopMusic();
                }}
                className={`px-2.5 py-1.5 rounded-md border text-[11px] font-medium flex items-center gap-1 whitespace-nowrap ${
                  enableMusic
                    ? "bg-sky-500/15 border-sky-400/40 text-sky-200"
                    : "bg-slate-900 border-slate-800 text-slate-400"
                }`}
              >
                <Music className="w-3 h-3" />
                <span>BGM & SFX</span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  const next = !enableVoices;
                  setEnableVoices(next);
                  enableVoicesRef.current = next;
                  if (next && isPlayingRef.current) {
                    const b = await prepareVoicesForStory(storyRef.current);
                    audioRef.current?.startDialogueSchedule(storyRef.current, b, timeRef.current);
                  } else {
                    audioRef.current?.stopDialogue();
                  }
                }}
                className={`px-2.5 py-1.5 rounded-md border text-[11px] font-medium flex items-center gap-1 whitespace-nowrap ${
                  enableVoices
                    ? "bg-amber-500/15 border-amber-400/40 text-amber-200"
                    : "bg-slate-900 border-slate-800 text-slate-400"
                }`}
              >
                {enableVoices ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
                <span>Character Voices</span>
              </button>

              <input
                type="range"
                min={0}
                max={schedule.totalSec}
                step={0.1}
                value={currentTimeSec}
                disabled={isRecording}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  timeRef.current = v;
                  setCurrentTimeSec(v);
                }}
                className="flex-1 accent-amber-400 cursor-pointer"
              />
            </div>

            {/* Interactive 10–15 Scene Filmstrip */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {story.scenes.map((sc, idx) => {
                const isSel = selectedSceneIdx === idx;
                const isLive = playingSceneIdx === idx;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => handleSeekToScene(idx)}
                    className={`px-2.5 py-1.5 rounded-md border text-start shrink-0 transition-colors min-w-[126px] max-w-[152px] ${
                      isSel
                        ? "bg-slate-900 border-amber-400"
                        : isLive
                        ? "bg-slate-900/70 border-sky-400/50"
                        : "bg-[#080C15] border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-slate-400">
                      <span className={isSel ? "text-amber-300 font-bold" : ""}>
                        SC {String(sc.sceneNumber).padStart(2, "0")}
                      </span>
                      <span>{sc.durationSec}s</span>
                    </div>
                    <div className="text-[11px] font-semibold text-white truncate mt-0.5">
                      {sc.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </main>

        {/* RIGHT PRODUCTION BIBLE INSPECTOR (Sections A through H) */}
        <aside className="w-[430px] shrink-0 bg-[#0B101D] border-s border-slate-800/90 flex flex-col min-h-0">
          <div className="grid grid-cols-4 border-b border-slate-800/90 shrink-0">
            {(
              [
                { id: "storyboard", label: "Storyboard", icon: Clapperboard },
                { id: "characters", label: "Characters", icon: Users },
                { id: "script_prompts", label: "AI Story", icon: Sparkles },
                { id: "audio_edit", label: "Audio & Edit", icon: Music },
              ] as Array<{ id: PackageTab; label: string; icon: React.ComponentType<{ className?: string }> }>
            ).map((t) => {
              const Icon = t.icon;
              const act = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`py-2.5 px-1 flex flex-col items-center gap-1 text-[10.5px] font-bold border-b-2 transition-colors ${
                    act
                      ? "border-amber-400 text-amber-300 bg-slate-900/50"
                      : "border-transparent text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
            {/* TAB 1: FULL 12-FIELD SCENE PRODUCTION BREAKDOWN */}
            {activeTab === "storyboard" && activeScene && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-mono text-amber-300 tabular-nums">
                      Scene {activeScene.sceneNumber} of {story.scenes.length} · {activeScene.durationSec}s
                    </div>
                    <h2 className="text-sm font-bold text-white">{activeScene.title}</h2>
                  </div>
                  <select
                    value={activeScene.cameraMove}
                    onChange={(e) =>
                      handleUpdateScene(selectedSceneIdx, {
                        cameraMove: e.target.value as CartoonCameraMove,
                      })
                    }
                    className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] font-mono text-sky-300 outline-none"
                  >
                    <option value="zoom_in">Camera: Zoom In</option>
                    <option value="zoom_out">Camera: Zoom Out</option>
                    <option value="pan_left">Camera: Pan Left</option>
                    <option value="pan_right">Camera: Pan Right</option>
                    <option value="dolly_push">Camera: Dolly Push</option>
                    <option value="tracking_follow">Camera: Tracking</option>
                    <option value="crane_up">Camera: Crane Up</option>
                  </select>
                </div>

                <div className="space-y-2 border-t border-slate-800 pt-3">
                  <div>
                    <span className="text-[10.5px] font-bold text-slate-400 block">
                      3. Visual Description
                    </span>
                    <p className="text-slate-200 leading-relaxed mt-0.5">
                      {activeScene.visualDescription}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10.5px] font-bold text-slate-400 block">
                      4. Character Positions & Actions
                    </span>
                    <p className="text-slate-200 leading-relaxed mt-0.5">
                      {activeScene.blockingSummary}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10.5px] font-bold text-slate-400 block">
                      5–6. Camera Movement & Facial Expressions
                    </span>
                    <p className="text-slate-300 leading-relaxed mt-0.5">
                      {activeScene.cameraDescription} — {activeScene.facialExpressionsSummary}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10.5px] font-bold text-slate-400 block mb-1">
                      7. Dialogue & Voice-Over Lines (Editable)
                    </span>
                    <div className="space-y-2">
                      {activeScene.dialogueLines.map((line, li) => (
                        <div key={line.id} className="p-2 rounded bg-[#070B14] border border-slate-800 space-y-1">
                          <div className="flex items-center justify-between text-[10.5px]">
                            <span className="font-bold text-amber-300">{line.speakerName}</span>
                            <span className="text-slate-400">
                              {line.emotion} · {line.speakingSpeed}
                            </span>
                          </div>
                          <textarea
                            rows={2}
                            value={line.text}
                            onChange={(e) => {
                              const nextLines = activeScene.dialogueLines.map((x, xi) =>
                                xi === li ? { ...x, text: e.target.value } : x
                              );
                              handleUpdateScene(selectedSceneIdx, { dialogueLines: nextLines });
                            }}
                            className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded p-1.5 text-[11.5px] text-white outline-none resize-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-[10.5px] font-bold text-slate-400 block">
                      8–10. Music, SFX & Transition
                    </span>
                    <p className="text-slate-300 leading-relaxed mt-0.5">
                      <strong className="text-sky-300">BGM ({activeScene.bgmMood}):</strong>{" "}
                      {activeScene.bgmDescription}
                    </p>
                    <p className="text-slate-300 leading-relaxed mt-0.5">
                      <strong className="text-emerald-300">SFX:</strong> {activeScene.sfxDescription}
                    </p>
                    <p className="text-slate-300 leading-relaxed mt-0.5">
                      <strong className="text-amber-300">
                        Transition ({activeScene.transitionToNext}):
                      </strong>{" "}
                      {activeScene.transitionDescription}
                    </p>
                  </div>

                  {/* 11. AI Image Prompt */}
                  <div className="p-2.5 rounded-lg bg-[#070B14] border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10.5px] font-bold text-cyan-300">
                        11. AI Image Generation Prompt
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyText(`img_${activeScene.id}`, activeScene.aiImagePrompt)}
                        className="text-[10px] text-slate-300 hover:text-white flex items-center gap-1"
                      >
                        {copiedId === `img_${activeScene.id}` ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>{copiedId === `img_${activeScene.id}` ? "Copied" : "Copy"}</span>
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      {activeScene.aiImagePrompt}
                    </p>
                  </div>

                  {/* 12. AI Video Prompt */}
                  <div className="p-2.5 rounded-lg bg-[#070B14] border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10.5px] font-bold text-amber-300">
                        12. AI Video Animation Prompt
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyText(`vid_${activeScene.id}`, activeScene.aiVideoPrompt)}
                        className="text-[10px] text-slate-300 hover:text-white flex items-center gap-1"
                      >
                        {copiedId === `vid_${activeScene.id}` ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>{copiedId === `vid_${activeScene.id}` ? "Copied" : "Copy"}</span>
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      {activeScene.aiVideoPrompt}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: LOCKED CHARACTER DESIGN SHEETS */}
            {activeTab === "characters" && (
              <div className="space-y-3">
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Exact visual consistency lock across all {story.scenes.length} scenes—colors, proportions, outfits, and accessories remain fixed.
                </p>
                {story.characters.map((c) => (
                  <div key={c.id} className="p-3 rounded-lg bg-[#070B14] border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-white">{c.name}</h3>
                        <div className="text-[11px] text-amber-300">{c.role} · {c.age}</div>
                      </div>
                      <div className="flex items-center gap-1">
                        {[
                          c.rig.primaryColor,
                          c.rig.secondaryColor,
                          c.rig.pantsColor,
                          c.rig.accentColor,
                        ].map((hex, hi) => (
                          <span
                            key={hi}
                            title={hex}
                            className="w-3.5 h-3.5 rounded-full border border-white/25"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-300"><strong>Personality:</strong> {c.personality}</p>
                    <p className="text-[11px] text-slate-300"><strong>Face & Proportions:</strong> {c.facialFeatures} {c.bodyProportions}</p>
                    <p className="text-[11px] text-slate-300"><strong>Clothing & Colors:</strong> {c.clothingDetails}</p>
                    <p className="text-[11px] text-slate-300"><strong>Accessories:</strong> {c.accessories}</p>
                    <p className="text-[11px] text-sky-300"><strong>Voice Spec:</strong> {c.voiceCharacteristics}</p>
                    <p className="text-[11px] text-slate-400"><strong>Acting & Gestures:</strong> {c.expressionsNotes} {c.bodyLanguageNotes}</p>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 3: COMPLETE SCRIPT & AI STORY GENERATOR (10-15 SCENES) */}
            {activeTab === "script_prompts" && (
              <div className="space-y-4">
                <div className="p-3 rounded-lg bg-[#070B14] border border-slate-800 space-y-2.5">
                  <h3 className="text-xs font-bold text-amber-300">
                    Create New Original Cartoon Story (10–15 Scenes)
                  </h3>
                  <textarea
                    rows={3}
                    value={customIdea}
                    onChange={(e) => setCustomIdea(e.target.value)}
                    placeholder="Enter any new cartoon idea (e.g. A space-pirate rescue inside a floating library, or How solar energy powers a treehouse city)..."
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-md p-2 text-xs text-white outline-none resize-none"
                  />
                  <div className="flex items-center justify-between gap-3">
                    <label className="text-[11px] text-slate-300 tabular-nums">
                      Scenes: <strong>{customSceneCount}</strong>
                    </label>
                    <input
                      type="range"
                      min={10}
                      max={15}
                      value={customSceneCount}
                      onChange={(e) => setCustomSceneCount(Number(e.target.value))}
                      className="flex-1 accent-amber-400"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={isGeneratingStory || !customIdea.trim()}
                    onClick={handleGenerateCustomStory}
                    className="w-full py-2 rounded-md bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    {isGeneratingStory ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    <span>{isGeneratingStory ? "Writing Full Production..." : "Generate Animated Story"}</span>
                  </button>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-white">Complete Story Script (A)</h3>
                  <p className="text-[11px] text-slate-300 leading-relaxed">{story.logline}</p>
                  <div className="space-y-2">
                    {story.scenes.map((sc) => (
                      <div key={sc.id} className="p-2.5 rounded bg-[#070B14] border border-slate-800/80 space-y-1">
                        <div className="text-[11px] font-bold text-sky-300">
                          Scene {sc.sceneNumber}: {sc.title} ({sc.durationSec}s)
                        </div>
                        {sc.dialogueLines.map((dl) => (
                          <div key={dl.id} className="text-[11px] text-slate-200">
                            <strong className="text-amber-300">{dl.speakerName}:</strong> "{dl.text}"
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: AUDIO MIXING & POST-PRODUCTION EDITING (F, G, H) */}
            {activeTab === "audio_edit" && (
              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-[#070B14] border border-slate-800 space-y-1.5">
                  <h3 className="text-xs font-bold text-sky-300">Visual Style & Lighting (Sec 3)</h3>
                  <p className="text-[11px] text-slate-300 leading-relaxed">{story.visualStyleGuide}</p>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{story.lightingAndColorNotes}</p>
                </div>

                <div className="p-3 rounded-lg bg-[#070B14] border border-slate-800 space-y-2">
                  <h3 className="text-xs font-bold text-amber-300">Audio Production & Mixing (F & G)</h3>
                  {story.characters.map((c) => (
                    <div key={c.id} className="text-[11px] text-slate-300 border-b border-slate-800/70 pb-1.5">
                      <strong className="text-white">{c.name}:</strong> {c.voiceId} · Rate {c.speakingRate}x · +{c.pitchHz}Hz
                    </div>
                  ))}
                  <p className="text-[11px] text-slate-400">
                    Music auto-ducks cleanly under dialogue; Foley SFX cues fire automatically at exact scene timestamps.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#070B14] border border-slate-800 space-y-2">
                  <h3 className="text-xs font-bold text-emerald-300">Editing & Deliverables (H)</h3>
                  <p className="text-[11px] text-slate-300 leading-relaxed">{story.editingNotes}</p>
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleDownloadBibleMarkdown}
                      className="flex-1 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-semibold flex items-center justify-center gap-1"
                    >
                      <Download className="w-3 h-3" />
                      <span>Download Bible (.md)</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadJsonSpec}
                      className="flex-1 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold flex items-center justify-center gap-1"
                    >
                      <Download className="w-3 h-3" />
                      <span>Export Spec (.json)</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
