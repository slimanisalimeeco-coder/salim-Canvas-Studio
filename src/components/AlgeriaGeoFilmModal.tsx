import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  Download,
  Film,
  Globe2,
  Loader2,
  Music,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Language } from "../types";
import {
  ALGERIA_CITIES,
  FILM_SCENES,
  FILM_TOTAL_DURATION_SEC,
  SEVEN_AI_AGENTS,
  STRATEGIC_SECTORS,
} from "../utils/algeriaGeoData";
import {
  AlgeriaFilmAudioEngine,
  FilmLanguage,
  getFilmStateAtTime,
  renderAlgeriaGeoFilmFrame,
} from "../utils/algeriaGeoFilmEngine";

interface AlgeriaGeoFilmModalProps {
  lang: Language;
  onClose: () => void;
  onCaptureFrame?: (dataUrl: string, title: string) => void;
}

const VOICE_FOR_FILM_LANG: Record<FilmLanguage, string> = {
  en: "en-US-AndrewMultilingualNeural",
  ar: "ar-SA-HamedNeural",
  fr: "fr-FR-YvesNeural",
};

function formatTimecode(sec: number): string {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = s - mins * 60;
  return `${String(mins).padStart(2, "0")}:${rem.toFixed(1).padStart(4, "0")}`;
}

export const AlgeriaGeoFilmModal: React.FC<AlgeriaGeoFilmModalProps> = ({
  lang,
  onClose,
  onCaptureFrame,
}) => {
  const isUiAr = lang === "ar";

  const [filmLang, setFilmLang] = useState<FilmLanguage>(isUiAr ? "ar" : "en");
  const [resolution, setResolution] = useState<"1080p" | "720p">("1080p");
  const [enableMusic, setEnableMusic] = useState(true);
  const [enableVoice, setEnableVoice] = useState(true);

  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);

  const [isPreparingVoice, setIsPreparingVoice] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordPhaseLabel, setRecordPhaseLabel] = useState("");
  const [exportError, setExportError] = useState<string | null>(null);
  const [mp4Url, setMp4Url] = useState<string | null>(null);
  const [webmFallbackUrl, setWebmFallbackUrl] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<AlgeriaFilmAudioEngine | null>(null);
  const voiceClipsRef = useRef<Map<string, Map<number, AudioBuffer>>>(new Map());

  const timeRef = useRef(0);
  const isPlayingRef = useRef(true);
  const isRecordingRef = useRef(false);
  const filmLangRef = useRef<FilmLanguage>(filmLang);
  const enableMusicRef = useRef(enableMusic);
  const enableVoiceRef = useRef(enableVoice);

  filmLangRef.current = filmLang;
  enableMusicRef.current = enableMusic;
  enableVoiceRef.current = enableVoice;

  const dims = useMemo(
    () =>
      resolution === "1080p"
        ? { w: 1920, h: 1080 }
        : { w: 1280, h: 720 },
    [resolution]
  );

  const getAudio = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new AlgeriaFilmAudioEngine();
    }
    return audioRef.current;
  }, []);

  // Pre-synthesize Neural TTS documentary narration clips for the active film language
  const prepareVoiceClips = useCallback(
    async (targetLang: FilmLanguage): Promise<Map<number, AudioBuffer>> => {
      const existing = voiceClipsRef.current.get(targetLang);
      if (existing && existing.size === FILM_SCENES.length) return existing;

      setIsPreparingVoice(true);
      const audio = getAudio();
      await audio.resume();
      const map = new Map<number, AudioBuffer>(existing ?? []);
      const voiceId = VOICE_FOR_FILM_LANG[targetLang];

      for (const sc of FILM_SCENES) {
        if (map.has(sc.index)) continue;
        const text =
          targetLang === "ar"
            ? sc.narrationAr
            : targetLang === "fr"
            ? sc.narrationFr
            : sc.narrationEn;
        try {
          const url = `/api/stickman/tts?text=${encodeURIComponent(text)}&voice=${encodeURIComponent(
            voiceId
          )}&rate=-2&pitchHz=0`;
          const resp = await fetch(url);
          if (resp.ok) {
            const arr = await resp.arrayBuffer();
            const buf = await audio.decodeAudio(arr);
            map.set(sc.index, buf);
          }
        } catch {
          // Graceful degrade if TTS unavailable offline; ambient documentary score still renders cleanly
        }
      }
      voiceClipsRef.current.set(targetLang, map);
      setIsPreparingVoice(false);
      return map;
    },
    [getAudio]
  );

  // Main 60 FPS Cinema Render Loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;

      if (isPlayingRef.current) {
        let nextT = timeRef.current + dt;
        if (nextT >= FILM_TOTAL_DURATION_SEC) {
          if (isRecordingRef.current) {
            nextT = FILM_TOTAL_DURATION_SEC;
          } else {
            nextT = 0;
          }
        }
        timeRef.current = nextT;
        setCurrentTimeSec(nextT);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          renderAlgeriaGeoFilmFrame(ctx, {
            timeSec: timeRef.current,
            width: canvas.width,
            height: canvas.height,
            lang: filmLangRef.current,
          });
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Cleanup WebAudio + Object URLs on close
  useEffect(() => {
    return () => {
      isPlayingRef.current = false;
      isRecordingRef.current = false;
      audioRef.current?.dispose();
      audioRef.current = null;
      if (mp4Url) URL.revokeObjectURL(mp4Url);
      if (webmFallbackUrl) URL.revokeObjectURL(webmFallbackUrl);
    };
  }, [mp4Url, webmFallbackUrl]);

  const startPlaybackAt = async (sec: number) => {
    const audio = getAudio();
    await audio.resume();
    timeRef.current = sec;
    setCurrentTimeSec(sec);
    isPlayingRef.current = true;
    setIsPlaying(true);

    if (enableMusicRef.current) {
      audio.startAmbientScore();
    } else {
      audio.stopAmbientScore();
    }

    if (enableVoiceRef.current) {
      const clips = await prepareVoiceClips(filmLangRef.current);
      if (isPlayingRef.current) {
        audio.startVoiceTimeline(clips, sec);
      }
    } else {
      audio.stopVoiceTimeline();
    }
  };

  const pausePlayback = () => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    audioRef.current?.stopAmbientScore();
    audioRef.current?.stopVoiceTimeline();
  };

  const handleTogglePlay = async () => {
    if (isRecordingRef.current) return;
    if (isPlayingRef.current) {
      pausePlayback();
    } else {
      await startPlaybackAt(timeRef.current);
    }
  };

  const handleSeek = async (sec: number) => {
    if (isRecordingRef.current) return;
    timeRef.current = sec;
    setCurrentTimeSec(sec);
    if (isPlayingRef.current) {
      await startPlaybackAt(sec);
    }
  };

  const handleToggleMusic = async () => {
    const next = !enableMusic;
    setEnableMusic(next);
    enableMusicRef.current = next;
    const audio = getAudio();
    await audio.resume();
    if (next && isPlayingRef.current) {
      audio.startAmbientScore();
    } else {
      audio.stopAmbientScore();
    }
  };

  const handleToggleVoice = async () => {
    const next = !enableVoice;
    setEnableVoice(next);
    enableVoiceRef.current = next;
    const audio = getAudio();
    await audio.resume();
    if (next && isPlayingRef.current) {
      const clips = await prepareVoiceClips(filmLangRef.current);
      audio.startVoiceTimeline(clips, timeRef.current);
    } else {
      audio.stopVoiceTimeline();
    }
  };

  // Full End-to-End MP4 Render & Export Workflow (Canvas Stream + Audio -> WebM -> FFmpeg H.264 MP4)
  const handleRenderAndExportMp4 = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isRecordingRef.current) return;

    setExportError(null);
    if (mp4Url) {
      URL.revokeObjectURL(mp4Url);
      setMp4Url(null);
    }
    if (webmFallbackUrl) {
      URL.revokeObjectURL(webmFallbackUrl);
      setWebmFallbackUrl(null);
    }

    const audio = getAudio();
    await audio.resume();

    let clips = new Map<number, AudioBuffer>();
    if (enableVoiceRef.current) {
      setRecordPhaseLabel(
        isUiAr ? "تحضير التعليق الصوتي العصبي للمشاهد..." : "Preparing neural voiceover..."
      );
      clips = await prepareVoiceClips(filmLangRef.current);
    }

    const canvasStream = canvas.captureStream(30);
    const tracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];
    const audioTrack = audio.getRecordingTrack();
    if (audioTrack) tracks.push(audioTrack);
    const mixed = new MediaStream(tracks);

    const candidates = [
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm",
    ];
    const mimeType = candidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";
    const chunks: BlobPart[] = [];
    const rec = new MediaRecorder(
      mixed,
      mimeType ? { mimeType, videoBitsPerSecond: 7_500_000 } : undefined
    );

    rec.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };
    const stoppedPromise = new Promise<void>((resolve) => {
      rec.onstop = () => resolve();
    });

    // Lock into full real-time capture pass from 0.0s -> 98.0s
    isRecordingRef.current = true;
    setIsRecording(true);
    timeRef.current = 0;
    setCurrentTimeSec(0);
    isPlayingRef.current = true;
    setIsPlaying(true);

    if (enableMusicRef.current) audio.startAmbientScore();
    if (enableVoiceRef.current && clips.size > 0) audio.startVoiceTimeline(clips, 0);

    setRecordPhaseLabel(
      isUiAr ? "جارٍ تصوير الفيلم بدقة عالية (98 ثانية)..." : "Capturing 98s Master Film..."
    );
    rec.start(250);

    await new Promise<void>((resolve) => {
      const poll = () => {
        if (!isRecordingRef.current || timeRef.current >= FILM_TOTAL_DURATION_SEC - 0.05) {
          resolve();
        } else {
          setTimeout(poll, 150);
        }
      };
      setTimeout(poll, 300);
    });

    const wasCancelled = !isRecordingRef.current;
    audio.stopAmbientScore();
    audio.stopVoiceTimeline();
    isPlayingRef.current = false;
    setIsPlaying(false);
    isRecordingRef.current = false;
    if (rec.state !== "inactive") rec.stop();
    await stoppedPromise;

    if (wasCancelled) {
      setIsRecording(false);
      setRecordPhaseLabel("");
      return;
    }

    const webmBlob = new Blob(chunks, { type: mimeType || "video/webm" });
    const webmObjUrl = URL.createObjectURL(webmBlob);
    setWebmFallbackUrl(webmObjUrl);

    // Transcode to crisp H.264 MP4 via backend FFmpeg
    setRecordPhaseLabel(
      isUiAr ? "تحويل الفيديو إلى صيغة MP4 (H.264)..." : "Transcoding Master to MP4 (H.264)..."
    );
    try {
      const filename = `GIS_MAP_Algeria_2030_${filmLangRef.current}`;
      const resp = await fetch(`/api/stickman/export-mp4?filename=${encodeURIComponent(filename)}`, {
        method: "POST",
        headers: { "Content-Type": "video/webm" },
        body: webmBlob,
      });
      if (!resp.ok) {
        const err = (await resp.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || `MP4 export failed (${resp.status})`);
      }
      const mp4Blob = await resp.blob();
      const outUrl = URL.createObjectURL(mp4Blob);
      setMp4Url(outUrl);

      // Auto-trigger MP4 download cleanly
      const a = document.createElement("a");
      a.href = outUrl;
      a.download = `${filename}.mp4`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      setExportError(
        err instanceof Error
          ? `${err.message} — WebM master is ready below.`
          : "MP4 conversion error; WebM master saved below."
      );
    } finally {
      setIsRecording(false);
      setRecordPhaseLabel("");
    }
  };

  const handleCancelRecording = () => {
    isRecordingRef.current = false;
  };

  const handleExportFramePng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    if (onCaptureFrame) {
      onCaptureFrame(url, `GIS MAP Algeria · Act ${activeState.sceneIdx + 1}`);
    } else {
      const a = document.createElement("a");
      a.href = url;
      a.download = `gis_map_algeria_act_${activeState.sceneIdx + 1}.png`;
      a.click();
    }
  };

  const handleExportProjectSpec = () => {
    const spec = {
      project: "GIS MAP – GEO-INTELLIGENCE FOR ALGERIA",
      tagline: "AI + GIS + QUANTITATIVE FORECASTING",
      durationSec: FILM_TOTAL_DURATION_SEC,
      scenes: FILM_SCENES,
      agents: SEVEN_AI_AGENTS,
      sectors: STRATEGIC_SECTORS,
      strategicCities: ALGERIA_CITIES,
    };
    const blob = new Blob([JSON.stringify(spec, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "GIS_MAP_Algeria_2030_Film_Spec.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeState = getFilmStateAtTime(currentTimeSec);
  const pct = Math.min(100, (currentTimeSec / FILM_TOTAL_DURATION_SEC) * 100);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#02050D]/95 backdrop-blur-md flex flex-col text-slate-100"
      dir={isUiAr ? "rtl" : "ltr"}
    >
      {/* Top Studio Header */}
      <header className="h-14 px-5 border-b border-slate-800/90 bg-[#040918] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Globe2 className="w-5 h-5 text-cyan-400 shrink-0" />
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-white truncate">
              GIS MAP – GEO-INTELLIGENCE FOR ALGERIA
            </h1>
            <p className="text-[11px] text-slate-400 truncate">
              AI + GIS + Quantitative Forecasting · Horizon 2030 · 9-Act Motion Graphics Film
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Film Script & Subtitle Language Selector */}
          <div className="flex items-center bg-[#081229] border border-slate-800 rounded-md p-0.5">
            {(["en", "ar", "fr"] as FilmLanguage[]).map((l) => (
              <button
                key={l}
                type="button"
                disabled={isRecording}
                onClick={() => setFilmLang(l)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded transition-colors ${
                  filmLang === l
                    ? "bg-cyan-500/20 text-cyan-200"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Resolution Switch */}
          <select
            value={resolution}
            disabled={isRecording}
            onChange={(e) => setResolution(e.target.value as "1080p" | "720p")}
            className="bg-[#081229] border border-slate-800 rounded-md px-2.5 py-1.5 text-[11px] font-mono text-slate-200 outline-none"
          >
            <option value="1080p">1920x1080 Full HD</option>
            <option value="720p">1280x720 HD</option>
          </select>

          <button
            type="button"
            onClick={handleExportFramePng}
            className="px-3 py-1.5 rounded-md bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs font-medium text-slate-200 flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Camera className="w-3.5 h-3.5 text-cyan-400" />
            <span>{isUiAr ? "التقاط إطار" : "Capture Frame"}</span>
          </button>

          <button
            type="button"
            onClick={handleExportProjectSpec}
            className="px-3 py-1.5 rounded-md bg-slate-900 border border-slate-700 hover:border-slate-500 text-xs font-medium text-slate-200 flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            <span>{isUiAr ? "بيانات الفيلم" : "Spec JSON"}</span>
          </button>

          {isRecording ? (
            <button
              type="button"
              onClick={handleCancelRecording}
              className="px-3.5 py-1.5 rounded-md bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>{isUiAr ? "إلغاء التسجيل" : "Cancel Render"}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleRenderAndExportMp4}
              className="px-4 py-1.5 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Film className="w-3.5 h-3.5" />
              <span>{isUiAr ? "تصدير فيلم MP4" : "Render & Export MP4"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
            aria-label="Close Studio"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Screening Workspace */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Left Act Storyboard & Script Inspector */}
        <aside className="w-80 shrink-0 bg-[#040918] border-e border-slate-800/90 flex flex-col min-h-0">
          <div className="px-4 py-3 border-b border-slate-800/80 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-200">
              {isUiAr ? "تسلسل مشاهد الفيلم (9)" : "Film Storyline (9 Acts)"}
            </span>
            <span className="text-[11px] font-mono text-cyan-400 tabular-nums">
              98.0s
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {FILM_SCENES.map((sc) => {
              const active = activeState.sceneIdx === sc.index;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => handleSeek(sc.startSec)}
                  className={`w-full p-2.5 rounded-lg border text-start transition-colors ${
                    active
                      ? "bg-[#0A1836] border-cyan-400"
                      : "bg-[#060E22] border-slate-800/90 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                    <span className={active ? "text-cyan-300 font-bold" : "text-slate-400"}>
                      0{sc.index + 1}
                    </span>
                    <span className="text-slate-400">
                      {sc.startSec}s – {sc.endSec}s
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-white mt-1 leading-snug">
                    {isUiAr ? sc.titleAr : sc.titleEn.replace(/^Scene \d+ · /, "")}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {filmLang === "ar"
                      ? sc.narrationAr
                      : filmLang === "fr"
                      ? sc.narrationFr
                      : sc.narrationEn}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Center 16:9 Cinema Stage */}
        <main className="flex-1 min-w-0 flex flex-col bg-[#02050D] overflow-hidden">
          {/* Clean Unboxed Status Metadata Line */}
          <div className="h-9 px-5 border-b border-slate-800/70 flex items-center justify-between text-xs text-slate-400 shrink-0">
            <div className="flex items-center gap-2 truncate">
              <span className="font-semibold text-cyan-300 tabular-nums">
                Act 0{activeState.sceneIdx + 1} / 09
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-200 truncate">
                {isUiAr ? activeState.scene.titleAr : activeState.scene.titleEn}
              </span>
            </div>
            <div className="font-mono text-[11px] text-amber-300 tabular-nums shrink-0">
              {dims.w}x{dims.h} · {formatTimecode(currentTimeSec)} / {formatTimecode(FILM_TOTAL_DURATION_SEC)}
            </div>
          </div>

          {/* Dominant Canvas Screening Area */}
          <div className="flex-1 min-h-0 p-4 flex items-center justify-center overflow-hidden">
            <div className="relative max-w-full max-h-full rounded-lg overflow-hidden border border-slate-800 shadow-2xl">
              <canvas
                ref={canvasRef}
                width={dims.w}
                height={dims.h}
                style={{
                  maxHeight: "calc(100vh - 230px)",
                  maxWidth: "100%",
                  aspectRatio: "16 / 9",
                }}
                className="block bg-[#02050D]"
              />
            </div>
          </div>

          {/* Export Status / Ready MP4 Download Banner */}
          {(isRecording || isPreparingVoice || mp4Url || exportError) && (
            <div className="mx-5 mb-2 px-4 py-2.5 rounded-lg bg-[#081229] border border-slate-700 flex items-center justify-between gap-4 shrink-0">
              <div className="min-w-0 text-xs">
                {isRecording || isPreparingVoice ? (
                  <div className="flex items-center gap-2 text-cyan-200">
                    <Loader2 className="w-4 h-4 animate-spin text-cyan-400 shrink-0" />
                    <span className="truncate">{recordPhaseLabel}</span>
                    <span className="font-mono text-amber-300 tabular-nums shrink-0">
                      {Math.round(pct)}%
                    </span>
                  </div>
                ) : exportError ? (
                  <span className="text-amber-300">{exportError}</span>
                ) : (
                  <span className="text-emerald-300 font-semibold">
                    {isUiAr
                      ? "تم تصدير الفيلم الكامل بصيغة MP4 (H.264 + Audio) بنجاح."
                      : "Master MP4 film rendered and ready for download."}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {mp4Url && (
                  <a
                    href={mp4Url}
                    download={`GIS_MAP_Algeria_2030_${filmLang}.mp4`}
                    className="px-3 py-1 rounded bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold whitespace-nowrap"
                  >
                    {isUiAr ? "تنزيل MP4" : "Download MP4"}
                  </a>
                )}
                {webmFallbackUrl && (
                  <a
                    href={webmFallbackUrl}
                    download={`GIS_MAP_Algeria_2030_${filmLang}.webm`}
                    className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium whitespace-nowrap"
                  >
                    WebM Master
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Transport Scrubber & Audio Controls */}
          <div className="px-5 py-3 bg-[#040918] border-t border-slate-800/90 space-y-2.5 shrink-0">
            <input
              type="range"
              min={0}
              max={FILM_TOTAL_DURATION_SEC}
              step={0.1}
              value={currentTimeSec}
              disabled={isRecording}
              onChange={(e) => handleSeek(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isRecording}
                  onClick={handleTogglePlay}
                  className="px-3.5 py-1.5 rounded-md bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlaying ? (isUiAr ? "إيقاف" : "Pause") : (isUiAr ? "تشغيل" : "Play Film")}</span>
                </button>

                <button
                  type="button"
                  disabled={isRecording}
                  onClick={() => handleSeek(0)}
                  className="p-1.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
                  title="Restart Film"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={handleToggleMusic}
                  className={`px-2.5 py-1.5 rounded-md border text-xs font-medium flex items-center gap-1.5 whitespace-nowrap ${
                    enableMusic
                      ? "bg-cyan-500/15 border-cyan-500/40 text-cyan-200"
                      : "bg-slate-900 border-slate-800 text-slate-400"
                  }`}
                >
                  <Music className="w-3.5 h-3.5" />
                  <span>{isUiAr ? "موسيقى وثائقية" : "Cinema Score"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleVoice}
                  className={`px-2.5 py-1.5 rounded-md border text-xs font-medium flex items-center gap-1.5 whitespace-nowrap ${
                    enableVoice
                      ? "bg-amber-500/15 border-amber-400/40 text-amber-200"
                      : "bg-slate-900 border-slate-800 text-slate-400"
                  }`}
                >
                  {enableVoice ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  <span>{isUiAr ? "التعليق الصوتي" : "Documentary Voice"}</span>
                </button>
              </div>

              <div className="text-[11px] text-slate-400 hidden lg:block truncate">
                From Geographic Data to Strategic Intelligence · From Analysis to Forecasting · Better Decisions
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
