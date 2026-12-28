import { useEffect, useRef, useState } from "react";
import {
  Clapperboard,
  Download,
  Film,
  Pause,
  Play,
  Plus,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  AI_MODEL_CATALOG,
  AIModelOption,
  CanvasNode,
  DEFAULT_AI_MODEL,
  Language,
  ModelFailoverMeta,
  NarrativeBeat,
  VideoAspectRatio,
  VideoCameraMotion,
  VideoKeyframeSpec,
  VideoModelId,
  VideoMotionPreset,
  VideoSequenceSpec,
} from "../types";
import { getSafeNodeImageSrc } from "./GenerationCanvas";

export interface VideoSequenceResult {
  sequenceTitle: string;
  videoPrompt: string;
  narrativeSummary: string;
  audioCueNote: string;
  technicalNotes: string;
  beats: NarrativeBeat[];
  keyframes: VideoKeyframeSpec[];
  _modelMeta?: ModelFailoverMeta;
}

interface VideoTurnaroundModalProps {
  lang: Language;
  nodes: CanvasNode[];
  initialNodeId: string | null;
  activeModel?: string;
  autoSwitch?: boolean;
  modelsCatalog?: AIModelOption[];
  onModelSwitched?: (meta: ModelFailoverMeta) => void;
  onClose: () => void;
  onSaveVideoNode: (
    result: VideoSequenceResult,
    spec: VideoSequenceSpec,
    previewPosterUrl: string | undefined,
    sourceNodeIds: string[]
  ) => void;
}

export function VideoTurnaroundModal({
  lang,
  nodes,
  initialNodeId,
  activeModel = DEFAULT_AI_MODEL,
  autoSwitch = true,
  modelsCatalog = AI_MODEL_CATALOG,
  onModelSwitched,
  onClose,
  onSaveVideoNode,
}: VideoTurnaroundModalProps) {
  const [selectedAiModel, setSelectedAiModel] = useState(activeModel || DEFAULT_AI_MODEL);
  const initialNode = nodes.find((n) => n.id === initialNodeId) ?? null;
  const visualNodes = nodes.filter(
    (n) =>
      n.type === "character_sheet" ||
      Boolean(n.imageUrl || n.isolatedImageUrl || n.svgArtwork)
  );

  const existingSpec = initialNode?.videoSequence;
  const defaultStartId =
    existingSpec?.startFrameNodeId ||
    (initialNode && initialNode.type !== "video_generator"
      ? initialNode.id
      : nodes.find((n) => n.type === "character_sheet")?.id ||
        visualNodes[0]?.id ||
        "");

  const [startFrameId, setStartFrameId] = useState<string>(defaultStartId);
  const [endFrameId, setEndFrameId] = useState<string>(
    existingSpec?.endFrameNodeId ?? ""
  );
  const [model, setModel] = useState<VideoModelId>(
    existingSpec?.model ?? "veo-3-canvas"
  );
  const [aspectRatio, setAspectRatio] = useState<VideoAspectRatio>(
    existingSpec?.aspectRatio ?? "16:9"
  );
  const [cameraMotion, setCameraMotion] = useState<VideoCameraMotion>(
    existingSpec?.cameraMotion ?? "dolly_in"
  );
  const [motionPreset, setMotionPreset] = useState<VideoMotionPreset>(
    existingSpec?.motionPreset ?? "cinematic_dolly"
  );
  const [durationSec, setDurationSec] = useState<number>(
    existingSpec?.durationSec ?? 6
  );
  const [fps, setFps] = useState<number>(existingSpec?.fps ?? 24);
  const [enableAudioCue, setEnableAudioCue] = useState<boolean>(
    existingSpec?.enableAudioCue ?? true
  );
  const [audioMuted, setAudioMuted] = useState<boolean>(false);

  const [prompt, setPrompt] = useState(
    initialNode?.prompt ||
      "Cinematic camera push with volumetric light shafts smoothly transitioning between Start Frame and End Frame while preserving silhouette and material lighting."
  );

  const [loading, setLoading] = useState(false);
  const [planning, setPlanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VideoSequenceResult | null>(() =>
    existingSpec
      ? {
          sequenceTitle:
            lang === "ar"
              ? initialNode?.titleAr || "تسلسل فيديو"
              : initialNode?.title || "Video Sequence",
          videoPrompt: initialNode?.prompt || "",
          narrativeSummary:
            existingSpec.narrativeSummary ||
            "Loaded generated Unreal Canvas sequence.",
          audioCueNote:
            existingSpec.audioCueNote || "Ambient wind & metallic resonance.",
          technicalNotes: `${existingSpec.model ?? "veo-3-canvas"} · ${existingSpec.aspectRatio ?? "16:9"}`,
          beats: existingSpec.narrativeBeats ?? [],
          keyframes: existingSpec.keyframes ?? [],
        }
      : null
  );

  const [playing, setPlaying] = useState(Boolean(existingSpec));
  const [progress, setProgress] = useState(0);
  const [exportingWebm, setExportingWebm] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const startImgRef = useRef<HTMLImageElement | null>(null);
  const endImgRef = useRef<HTMLImageElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const startNode = nodes.find((n) => n.id === startFrameId) ?? null;
  const endNode = nodes.find((n) => n.id === endFrameId) ?? null;
  const startSrc = startNode ? getSafeNodeImageSrc(startNode) : null;
  const endSrc = endNode ? getSafeNodeImageSrc(endNode) : null;

  useEffect(() => {
    if (!startSrc) {
      startImgRef.current = null;
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      startImgRef.current = img;
    };
    img.src = startSrc;
  }, [startSrc]);

  useEffect(() => {
    if (!endSrc) {
      endImgRef.current = null;
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      endImgRef.current = img;
    };
    img.src = endSrc;
  }, [endSrc]);

  // Procedural Web Audio ambient synth during playback when audio cue is enabled
  useEffect(() => {
    const shouldPlayAudio = playing && result && enableAudioCue && !audioMuted;
    if (!shouldPlayAudio) {
      try {
        oscRef.current?.stop();
        oscRef.current?.disconnect();
        gainRef.current?.disconnect();
        oscRef.current = null;
        gainRef.current = null;
      } catch {
        // ignore audio teardown errors
      }
      return;
    }

    try {
      const AudioCtor = window.AudioContext;
      if (!AudioCtor) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtor();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => undefined);
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 110;
      gain.gain.value = 0.03;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      oscRef.current = osc;
      gainRef.current = gain;

      return () => {
        try {
          osc.stop();
          osc.disconnect();
          gain.disconnect();
        } catch {
          // ignore
        }
      };
    } catch {
      return;
    }
  }, [playing, result, enableAudioCue, audioMuted]);

  useEffect(() => {
    if (oscRef.current && audioCtxRef.current) {
      const targetFreq = 95 + Math.sin(progress * Math.PI) * 55;
      oscRef.current.frequency.setTargetAtTime(
        targetFreq,
        audioCtxRef.current.currentTime,
        0.08
      );
    }
  }, [progress]);

  // Playback RAF loop
  useEffect(() => {
    if (!playing || !result) return;
    let last = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setProgress((prev) => (prev + dt / durationSec) % 1);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, result, durationSec]);

  const dimsByAspect: Record<VideoAspectRatio, { w: number; h: number }> = {
    "16:9": { w: 640, h: 360 },
    "9:16": { w: 320, h: 520 },
    "1:1": { w: 460, h: 460 },
    "4:3": { w: 560, h: 420 },
  };
  const canvasDims = dimsByAspect[aspectRatio];

  // Interpolate Start Frame -> End Frame, camera motion, and active keyframe on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = "#080b11";
    ctx.fillRect(0, 0, w, h);

    const kfs = result?.keyframes ?? [];
    const currentT = progress * durationSec;
    let activeKf: VideoKeyframeSpec = kfs[0] ?? {
      t: 0,
      angleDeg: progress * 360,
      expression: "Neutral",
      cameraNote: cameraMotion,
      actionNote: "Frame hold",
      cameraZoom: 1 + progress * 0.14,
      frameBlend: progress,
      lightingTint: "#f59e0b",
    };
    let nextKf = activeKf;
    for (let i = 0; i < kfs.length; i++) {
      if (kfs[i].t <= currentT) {
        activeKf = kfs[i];
        nextKf = kfs[Math.min(kfs.length - 1, i + 1)];
      }
    }

    const span = Math.max(0.01, nextKf.t - activeKf.t);
    const localAlpha = Math.min(1, Math.max(0, (currentT - activeKf.t) / span));
    const angleDeg =
      activeKf.angleDeg + (nextKf.angleDeg - activeKf.angleDeg) * localAlpha;
    const blend =
      (activeKf.frameBlend ?? progress) +
      ((nextKf.frameBlend ?? progress) - (activeKf.frameBlend ?? progress)) *
        localAlpha;
    const baseZoom =
      (activeKf.cameraZoom ?? 1.0) +
      ((nextKf.cameraZoom ?? 1.0) - (activeKf.cameraZoom ?? 1.0)) * localAlpha;

    const zoomFactor =
      cameraMotion === "dolly_in"
        ? Math.max(1, baseZoom + progress * 0.18)
        : cameraMotion === "static"
        ? 1.0
        : baseZoom;
    const panX =
      cameraMotion === "pan_sweep"
        ? (progress - 0.5) * 70
        : cameraMotion === "orbit"
        ? Math.sin(progress * Math.PI * 2) * 32
        : 0;
    const scaleXTurn =
      cameraMotion === "turntable" || motionPreset === "turntable_360"
        ? 0.45 + 0.55 * Math.abs(Math.cos((angleDeg * Math.PI) / 180))
        : 1;

    const startImg = startImgRef.current;
    const endImg = endImgRef.current;

    const drawLayer = (img: HTMLImageElement | null, alpha: number) => {
      if (!img || alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.translate(w / 2 + panX, (h - 52) / 2);
      ctx.scale(zoomFactor * scaleXTurn, zoomFactor);
      const scaleCover = Math.max(w / img.width, (h - 52) / img.height) * 0.9;
      const dw = img.width * scaleCover;
      const dh = img.height * scaleCover;
      ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
    };

    if (startImg && endImg) {
      drawLayer(startImg, 1 - blend);
      drawLayer(endImg, blend);
    } else if (startImg) {
      drawLayer(startImg, 1);
    } else if (endImg) {
      drawLayer(endImg, 1);
    } else {
      ctx.fillStyle = "#111827";
      ctx.fillRect(0, 0, w, h - 52);
    }

    // Subtle atmospheric lighting tint sweep
    const tint = activeKf.lightingTint || "#f59e0b";
    ctx.save();
    ctx.globalAlpha = 0.09 + 0.08 * Math.sin(progress * Math.PI);
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, w, h - 52);
    ctx.restore();

    // Active narrative beat banner at top-right
    const activeBeat = (result?.beats ?? []).find(
      (b) => currentT >= b.startSec && currentT <= b.endSec
    );
    if (activeBeat) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.fillRect(12, 12, Math.min(w - 24, 340), 26);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "600 11px monospace";
      ctx.fillText(
        `${activeBeat.beatTitle} · ${activeBeat.cameraDirection.slice(0, 34)}`,
        20,
        29
      );
    }

    // Palette consistency swatches (if character sheet)
    const palette = startNode?.characterSheet?.identityAnchors.palette ?? [];
    palette.slice(0, 5).forEach((hex, idx) => {
      ctx.fillStyle = hex;
      ctx.fillRect(12 + idx * 20, 44, 16, 16);
      ctx.strokeStyle = "rgba(255,255,255,0.25)";
      ctx.strokeRect(12 + idx * 20, 44, 16, 16);
    });

    // Bottom Timeline Telemetry HUD
    ctx.fillStyle = "rgba(9, 12, 18, 0.88)";
    ctx.fillRect(0, h - 52, w, 52);
    ctx.fillStyle = "#f59e0b";
    ctx.font = "600 11px monospace";
    ctx.fillText(
      `t=${currentT.toFixed(2)}s/${durationSec}s · ${model} · ${aspectRatio} · Blend ${Math.round(blend * 100)}%`,
      14,
      h - 30
    );
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "11px sans-serif";
    ctx.fillText(`${activeKf.cameraNote} — ${activeKf.actionNote}`, 14, h - 12);
  }, [
    progress,
    result,
    durationSec,
    motionPreset,
    cameraMotion,
    model,
    aspectRatio,
    startNode,
  ]);

  const gatherRefDataUrls = (): string[] => {
    return [startSrc, endSrc].filter(
      (s): s is string =>
        Boolean(s && s.startsWith("data:image/") && !s.startsWith("data:image/svg+xml"))
    );
  };

  const handlePlanNarrative = async () => {
    if (!prompt.trim()) return;
    setPlanning(true);
    setError(null);
    try {
      const resp = await fetch("/api/agent/plan-video-narrative", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          model: selectedAiModel,
          autoSwitch,
          durationSec,
          cameraMotion,
          startFrameTitle: startNode?.title ?? "",
          endFrameTitle: endNode?.title ?? "",
          enableAudioCue,
          referenceImages: gatherRefDataUrls(),
          lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Narrative planning failed");
      if (data._modelMeta?.switchedFrom) {
        setSelectedAiModel(data._modelMeta.usedModel);
        onModelSwitched?.(data._modelMeta);
      }
      setPrompt(data.refinedVideoPrompt || prompt);
      setResult((prev) => ({
        sequenceTitle: prev?.sequenceTitle || "Planned Sequence",
        videoPrompt: data.refinedVideoPrompt || prompt,
        narrativeSummary: data.narrativeSummary,
        audioCueNote: data.audioCueNote,
        technicalNotes: prev?.technicalNotes || `${model} · ${aspectRatio}`,
        beats: data.beats ?? [],
        keyframes: prev?.keyframes ?? [],
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Narrative planning failed");
    } finally {
      setPlanning(false);
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch("/api/agent/generate-video-sequence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          aiModel: selectedAiModel,
          autoSwitch,
          motionPreset,
          model,
          aspectRatio,
          cameraMotion,
          durationSec,
          fps,
          startFrameTitle: startNode?.title ?? "",
          endFrameTitle: endNode?.title ?? "",
          enableAudioCue,
          characterSheet: startNode?.characterSheet ?? null,
          referenceImages: gatherRefDataUrls(),
          lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Video sequence generation failed");
      if (data._modelMeta?.switchedFrom) {
        setSelectedAiModel(data._modelMeta.usedModel);
        onModelSwitched?.(data._modelMeta);
      }
      setResult(data);
      setProgress(0);
      setPlaying(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate video sequence");
    } finally {
      setLoading(false);
    }
  };

  const handleExportWebm = async () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === "undefined") return;
    setExportingWebm(true);
    setProgress(0);
    setPlaying(true);

    try {
      const stream = canvas.captureStream(fps);
      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm";
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${(result?.sequenceTitle || "unreal_canvas_video").replace(/[^a-zA-Z0-9_-]+/g, "_")}.webm`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setExportingWebm(false);
      };
      recorder.start();
      setTimeout(() => {
        if (recorder.state !== "inactive") recorder.stop();
      }, durationSec * 1000);
    } catch {
      setExportingWebm(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-6xl bg-[#111622] border border-slate-800 rounded-xl overflow-hidden flex flex-col max-h-[93vh]">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Film className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              {lang === "ar"
                ? "استوديو توليد الفيديو (Start/End Frame & Narrative)"
                : "Unreal Canvas Video Generation Studio"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
          {/* Controls Sidebar */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-e border-slate-800 p-4 space-y-3 overflow-y-auto text-xs bg-[#10141E]">
            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">
                {lang === "ar" ? "نموذج الذكاء الاصطناعي" : "AI Director Model (NVIDIA NIM)"}
              </span>
              <select
                value={selectedAiModel}
                onChange={(e) => setSelectedAiModel(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-md px-2 py-1.5 text-[11px] font-mono text-slate-100"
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
            </label>

            {/* Start Frame & End Frame */}
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-[11px] text-slate-400">
                  {lang === "ar" ? "إطار البداية (Start)" : "Start Frame"}
                </span>
                <select
                  value={startFrameId}
                  onChange={(e) => setStartFrameId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md px-2 py-1.5 text-xs text-slate-100"
                >
                  {visualNodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.type === "character_sheet" ? "[Sheet] " : ""}
                      {lang === "ar" ? n.titleAr : n.title}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] text-slate-400">
                  {lang === "ar" ? "إطار النهاية (End)" : "End Frame (Opt.)"}
                </span>
                <select
                  value={endFrameId}
                  onChange={(e) => setEndFrameId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md px-2 py-1.5 text-xs text-slate-100"
                >
                  <option value="">
                    {lang === "ar" ? "بدون إطار نهاية" : "None"}
                  </option>
                  {visualNodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {lang === "ar" ? n.titleAr : n.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Video Model + Aspect Ratio */}
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-[11px] text-slate-400">
                  {lang === "ar" ? "النموذج" : "Video Model"}
                </span>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value as VideoModelId)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs font-mono text-slate-100"
                >
                  <option value="veo-3-canvas">Veo 3 Canvas</option>
                  <option value="seedance-1.5">Seedance 1.5</option>
                  <option value="luma-ray-2">Luma Ray 2</option>
                  <option value="kling-2.1">Kling 2.1</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] text-slate-400">
                  {lang === "ar" ? "الأبعاد" : "Aspect Ratio"}
                </span>
                <select
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value as VideoAspectRatio)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs font-mono text-slate-100"
                >
                  <option value="16:9">16:9 Widescreen</option>
                  <option value="9:16">9:16 Vertical</option>
                  <option value="1:1">1:1 Square</option>
                  <option value="4:3">4:3 Classic</option>
                </select>
              </label>
            </div>

            {/* Motion & Camera */}
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-[11px] text-slate-400">
                  {lang === "ar" ? "حركة الكاميرا" : "Camera Motion"}
                </span>
                <select
                  value={cameraMotion}
                  onChange={(e) => setCameraMotion(e.target.value as VideoCameraMotion)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs text-slate-100"
                >
                  <option value="dolly_in">Dolly In</option>
                  <option value="orbit">360° Orbit</option>
                  <option value="pan_sweep">Pan Sweep</option>
                  <option value="turntable">Turntable</option>
                  <option value="static">Static Frame</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] text-slate-400">
                  {lang === "ar" ? "نمط التحريك" : "Motion Preset"}
                </span>
                <select
                  value={motionPreset}
                  onChange={(e) =>
                    setMotionPreset(e.target.value as VideoMotionPreset)
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs text-slate-100"
                >
                  <option value="cinematic_dolly">Cinematic Dolly</option>
                  <option value="start_to_end_morph">Start → End Morph</option>
                  <option value="turntable_360">360° Turnaround</option>
                  <option value="idle_head_turn">Idle + Head Turn</option>
                  <option value="expression_reel">Expression Reel</option>
                  <option value="action_stance">Action Stance</option>
                </select>
              </label>
            </div>

            {/* Duration & FPS */}
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-[11px] text-slate-400">Duration</span>
                <select
                  value={durationSec}
                  onChange={(e) => setDurationSec(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs font-mono text-slate-100"
                >
                  <option value={4}>4s</option>
                  <option value={6}>6s</option>
                  <option value={8}>8s</option>
                  <option value={10}>10s</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] text-slate-400">FPS</span>
                <select
                  value={fps}
                  onChange={(e) => setFps(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs font-mono text-slate-100"
                >
                  <option value={24}>24 fps</option>
                  <option value={30}>30 fps</option>
                </select>
              </label>
            </div>

            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span className="text-slate-300 flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {lang === "ar"
                    ? "مؤثرات صوتية مرافقة أثناء التشغيل"
                    : "Ambient Audio Cue Synth"}
                </span>
              </span>
              <input
                type="checkbox"
                checked={enableAudioCue}
                onChange={(e) => setEnableAudioCue(e.target.checked)}
                className="accent-amber-500 w-4 h-4"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">
                {lang === "ar" ? "وصف السرد وحركة الفيديو" : "Narrative & Motion Prompt"}
              </span>
              <textarea
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-md p-2 text-xs text-slate-100"
              />
            </label>

            {error && <p className="text-xs text-red-400">{error}</p>}

            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                disabled={planning || !prompt.trim()}
                onClick={handlePlanNarrative}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-slate-800 border border-slate-700 text-slate-100 hover:border-violet-400 disabled:opacity-50"
              >
                <Clapperboard className="w-3.5 h-3.5 text-violet-400" />
                <span>
                  {planning
                    ? lang === "ar"
                      ? "جارٍ تخطيط السرد..."
                      : "Planning Narrative..."
                    : lang === "ar"
                    ? "تخطيط السرد وتفكيك المشهد"
                    : "Plan Narrative & Breakdown Prompt"}
                </span>
              </button>

              <button
                type="button"
                disabled={loading || !prompt.trim()}
                onClick={handleGenerate}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-amber-500 text-slate-950 font-semibold hover:bg-amber-400 disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {loading
                    ? lang === "ar"
                      ? "جارٍ توليد الفيديو..."
                      : "Generating Video..."
                    : lang === "ar"
                    ? "توليد تسلسل الفيديو"
                    : "Generate Video Sequence"}
                </span>
              </button>
            </div>
          </div>

          {/* Video Canvas Player & Narrative Breakdown */}
          <div className="lg:col-span-8 flex flex-col bg-[#090C12] p-5 overflow-y-auto space-y-4">
            <div className="flex items-center justify-center bg-black/50 rounded-lg border border-slate-800 p-2 min-h-[300px]">
              <canvas
                ref={canvasRef}
                width={canvasDims.w}
                height={canvasDims.h}
                className="max-w-full max-h-[380px] rounded border border-slate-800 bg-[#080b11]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-1 min-w-[220px]">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="p-2 rounded-md bg-slate-900 border border-slate-700 text-slate-100 hover:border-amber-500"
                >
                  {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                {enableAudioCue && (
                  <button
                    type="button"
                    onClick={() => setAudioMuted((m) => !m)}
                    title={audioMuted ? "Unmute Audio Synth" : "Mute Audio Synth"}
                    className="p-2 rounded-md bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-500"
                  >
                    {audioMuted ? (
                      <VolumeX className="w-4 h-4 text-slate-400" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-amber-400" />
                    )}
                  </button>
                )}
                <input
                  type="range"
                  min={0}
                  max={0.99}
                  step={0.01}
                  value={progress}
                  onChange={(e) => {
                    setPlaying(false);
                    setProgress(Number(e.target.value));
                  }}
                  className="flex-1 accent-amber-500"
                />
                <span className="text-[11px] font-mono tabular-nums text-slate-400">
                  {(progress * durationSec).toFixed(1)}s
                </span>
              </div>

              {result && result.keyframes.length > 0 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={exportingWebm}
                    onClick={handleExportWebm}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-xs text-slate-200 hover:border-amber-500 disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5 text-amber-400" />
                    <span>{exportingWebm ? "Recording .WEBM..." : "Export .WEBM"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const poster = canvasRef.current?.toDataURL("image/png");
                      const refs = [startNode?.id, endNode?.id].filter((id): id is string =>
                        Boolean(id)
                      );
                      onSaveVideoNode(
                        result,
                        {
                          motionPreset,
                          durationSec,
                          fps,
                          model,
                          aspectRatio,
                          cameraMotion,
                          startFrameNodeId: startNode?.id,
                          endFrameNodeId: endNode?.id,
                          startFrameTitle: startNode?.title,
                          endFrameTitle: endNode?.title,
                          enableAudioCue,
                          audioCueNote: result.audioCueNote,
                          narrativeSummary: result.narrativeSummary,
                          narrativeBeats: result.beats,
                          anchorSheetTitle: startNode?.title,
                          keyframes: result.keyframes,
                        },
                        poster,
                        refs
                      );
                      onClose();
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{lang === "ar" ? "إضافة عقدة الفيديو" : "Add Video Node"}</span>
                  </button>
                </div>
              )}
            </div>

            {result && (
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-lg bg-[#111622] border border-slate-800 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-100">
                      {result.sequenceTitle}
                    </span>
                    <span className="font-mono tabular-nums text-slate-400">
                      {model} · {aspectRatio} · {fps}fps · {durationSec}s
                    </span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">{result.videoPrompt}</p>
                  {result.audioCueNote && (
                    <p className="text-[11px] text-amber-300/90 font-mono">
                      Audio: {result.audioCueNote}
                    </p>
                  )}
                </div>

                {result.beats.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    {result.beats.map((b, idx) => (
                      <div
                        key={`${b.beatTitle}-${idx}`}
                        className="p-2.5 rounded-lg bg-[#111622] border border-slate-800 space-y-1"
                      >
                        <div className="flex items-center justify-between font-mono tabular-nums text-[11px] text-amber-400">
                          <span className="truncate">{b.beatTitle}</span>
                          <span>
                            {b.startSec.toFixed(1)}–{b.endSec.toFixed(1)}s
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300">{b.visualPrompt}</p>
                        <p className="text-[10px] text-slate-500 font-mono">
                          {b.cameraDirection}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
