import { useEffect, useState } from "react";
import { ArrowLeftRight, Pause, Play, X } from "lucide-react";
import { CanvasNode, Language } from "../types";

interface ComparisonModalProps {
  lang: Language;
  nodes: CanvasNode[];
  initialLeftId: string;
  initialRightId: string;
  onClose: () => void;
}

function getVisualSrc(node?: CanvasNode): string | null {
  if (!node) return null;
  if (node.imageUrl) return node.imageUrl;
  if (node.svgArtwork) {
    const safe = node.svgArtwork.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "");
    return `data:image/svg+xml;utf8,${encodeURIComponent(safe)}`;
  }
  return null;
}

function getTransformForNodeAt(node: CanvasNode | undefined, progress: number): string {
  const seq = node?.videoSequence;
  if (!seq) return "none";
  const kfs = seq.keyframes ?? [];
  const t = progress * Math.max(1, seq.durationSec);
  let active = kfs[0];
  let next = kfs[0];
  for (let i = 0; i < kfs.length; i++) {
    if (kfs[i].t <= t) {
      active = kfs[i];
      next = kfs[Math.min(kfs.length - 1, i + 1)];
    }
  }
  const span = active && next ? Math.max(0.01, next.t - active.t) : 1;
  const alpha = active ? Math.min(1, Math.max(0, (t - active.t) / span)) : 0;
  const zoom = active
    ? (active.cameraZoom ?? 1) +
      ((next?.cameraZoom ?? 1) - (active.cameraZoom ?? 1)) * alpha
    : 1 + progress * 0.12;
  const panX =
    seq.cameraMotion === "pan_sweep"
      ? (progress - 0.5) * 40
      : seq.cameraMotion === "orbit"
      ? Math.sin(progress * Math.PI * 2) * 20
      : 0;
  return `translateX(${panX.toFixed(1)}px) scale(${zoom.toFixed(3)})`;
}

export function ComparisonModal({
  lang,
  nodes,
  initialLeftId,
  initialRightId,
  onClose,
}: ComparisonModalProps) {
  const visualNodes = nodes.filter(
    (n) => Boolean(n.imageUrl || n.svgArtwork || n.videoSequence)
  );
  const [leftId, setLeftId] = useState(initialLeftId);
  const [rightId, setRightId] = useState(initialRightId);
  const [splitPercent, setSplitPercent] = useState(50);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const leftNode = visualNodes.find((n) => n.id === leftId) ?? visualNodes[0];
  const rightNode =
    visualNodes.find((n) => n.id === rightId) ?? visualNodes[1] ?? visualNodes[0];

  const hasVideo = Boolean(leftNode?.videoSequence || rightNode?.videoSequence);

  useEffect(() => {
    if (!playing || !hasVideo) return;
    let last = performance.now();
    let raf = 0;
    const dur = Math.max(
      leftNode?.videoSequence?.durationSec ?? 4,
      rightNode?.videoSequence?.durationSec ?? 4
    );
    const step = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setProgress((p) => (p + dt / dur) % 1);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, hasVideo, leftNode, rightNode]);

  const leftSrc = getVisualSrc(leftNode);
  const rightSrc = getVisualSrc(rightNode);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 sm:p-6">
      <div className="w-full max-w-5xl bg-[#111622] border border-slate-800 rounded-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <ArrowLeftRight className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              {hasVideo
                ? lang === "ar"
                  ? "مقارنة مخرجات الفيديو والصور (Video A/B)"
                  : "Side-by-Side Video & Iteration Comparison"
                : lang === "ar"
                ? "مقارنة المخرجات جنباً إلى جنب (Review A/B)"
                : "Side-by-Side Iteration Comparison"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 px-5 py-3 bg-[#0D111A] border-b border-slate-800/80">
          <label className="flex items-center justify-between gap-2 text-xs text-slate-400">
            <span className="shrink-0">{lang === "ar" ? "الإصدار أ:" : "Layer A:"}</span>
            <select
              value={leftNode?.id ?? ""}
              onChange={(e) => setLeftId(e.target.value)}
              className="flex-1 bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-slate-100 text-xs"
            >
              {visualNodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.videoSequence ? "[Video] " : ""}
                  {lang === "ar" ? n.titleAr : n.title}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center justify-between gap-2 text-xs text-slate-400">
            <span className="shrink-0">{lang === "ar" ? "الإصدار ب:" : "Layer B:"}</span>
            <select
              value={rightNode?.id ?? ""}
              onChange={(e) => setRightId(e.target.value)}
              className="flex-1 bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-slate-100 text-xs"
            >
              {visualNodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.videoSequence ? "[Video] " : ""}
                  {lang === "ar" ? n.titleAr : n.title}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Interactive Split Stage */}
        <div dir="ltr" className="relative flex-1 min-h-[360px] bg-black overflow-hidden select-none">
          {rightSrc && (
            <img
              src={rightSrc}
              alt={rightNode?.title ?? "Right variation"}
              referrerPolicy="no-referrer"
              style={{ transform: getTransformForNodeAt(rightNode, progress) }}
              className="absolute inset-0 w-full h-full object-contain transition-transform duration-75"
            />
          )}

          {leftSrc && (
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
            >
              <img
                src={leftSrc}
                alt={leftNode?.title ?? "Left variation"}
                referrerPolicy="no-referrer"
                style={{ transform: getTransformForNodeAt(leftNode, progress) }}
                className="w-full h-full object-contain transition-transform duration-75"
              />
            </div>
          )}

          {/* Divider line */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-amber-400 pointer-events-none"
            style={{ left: `${splitPercent}%` }}
          >
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-lg">
              <ArrowLeftRight className="w-4 h-4" />
            </div>
          </div>

          <input
            type="range"
            min={5}
            max={95}
            value={splitPercent}
            onChange={(e) => setSplitPercent(Number(e.target.value))}
            aria-label="Comparison split slider"
            className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
          />
        </div>

        {/* Synced Video Timeline Bar when comparing Video nodes */}
        {hasVideo && (
          <div className="flex items-center gap-3 px-5 py-2.5 bg-[#0D111A] border-t border-slate-800/80">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="p-1.5 rounded bg-slate-900 border border-slate-700 text-slate-100 hover:border-amber-500"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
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
            <span className="text-[11px] font-mono tabular-nums text-amber-400">
              {Math.round(progress * 100)}% Timeline
            </span>
          </div>
        )}

        {/* Footer metadata */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3 border-t border-slate-800 text-xs text-slate-400 bg-[#0D111A]">
          <div>
            <span>{lang === "ar" ? leftNode?.titleAr : leftNode?.title}</span>
            <span className="mx-2 text-slate-600">·</span>
            <span className="font-mono tabular-nums">
              {leftNode?.videoSequence
                ? `${leftNode.videoSequence.model ?? "veo-3"} · ${leftNode.videoSequence.durationSec}s`
                : `Seed ${leftNode?.seed ?? "—"}`}
            </span>
          </div>
          <div className="font-mono tabular-nums text-amber-400">
            Split {splitPercent}% / {100 - splitPercent}%
          </div>
          <div>
            <span>{lang === "ar" ? rightNode?.titleAr : rightNode?.title}</span>
            <span className="mx-2 text-slate-600">·</span>
            <span className="font-mono tabular-nums">
              {rightNode?.videoSequence
                ? `${rightNode.videoSequence.model ?? "veo-3"} · ${rightNode.videoSequence.durationSec}s`
                : `Seed ${rightNode?.seed ?? "—"}`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
