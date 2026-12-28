import { useEffect, useRef, useState } from "react";
import { Box, Check, Eraser, Paintbrush, RotateCcw, Scissors, X } from "lucide-react";
import { Language, PoseMode } from "../types";

interface SegmentationStudioModalProps {
  lang: Language;
  sourceTitle: string;
  imageSrc: string;
  initialThreshold?: number;
  initialPoseMode?: PoseMode;
  onClose: () => void;
  onApplyIsolation: (
    isolatedDataUrl: string,
    threshold: number,
    poseMode: PoseMode,
    trigger3D: boolean
  ) => void;
}

export function SegmentationStudioModal({
  lang,
  sourceTitle,
  imageSrc,
  initialThreshold = 0.62,
  initialPoseMode = "original",
  onClose,
  onApplyIsolation,
}: SegmentationStudioModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const originalDataRef = useRef<ImageData | null>(null);
  const brushMaskRef = useRef<Int8Array | null>(null); // 0 = auto, 1 = keep, -1 = erase

  const [threshold, setThreshold] = useState(initialThreshold);
  const [feather, setFeather] = useState(0.08);
  const [invertMask, setInvertMask] = useState(false);
  const [poseMode, setPoseMode] = useState<PoseMode>(initialPoseMode);
  const [brushTool, setBrushTool] = useState<"auto" | "erase" | "keep">("auto");
  const [brushSize, setBrushSize] = useState(22);
  const [dims, setDims] = useState({ w: 512, h: 384 });
  const [loadError, setLoadError] = useState<string | null>(null);

  const paintingRef = useRef(false);

  const renderSegmentedCanvas = () => {
    const canvas = canvasRef.current;
    const orig = originalDataRef.current;
    const brushMask = brushMaskRef.current;
    if (!canvas || !orig || !brushMask) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const out = new ImageData(new Uint8ClampedArray(orig.data), orig.width, orig.height);
    const data = out.data;

    // Sample corner average background color for smart subject isolation
    const sampleIdx = (x: number, y: number) => (y * orig.width + x) * 4;
    const corners = [
      sampleIdx(2, 2),
      sampleIdx(orig.width - 3, 2),
      sampleIdx(2, orig.height - 3),
      sampleIdx(orig.width - 3, orig.height - 3),
    ];
    let bgR = 0,
      bgG = 0,
      bgB = 0;
    corners.forEach((ci) => {
      bgR += orig.data[ci];
      bgG += orig.data[ci + 1];
      bgB += orig.data[ci + 2];
    });
    bgR /= 4;
    bgG /= 4;
    bgB /= 4;

    const cutoff = threshold * 230;
    const soft = Math.max(8, feather * 120);

    for (let i = 0; i < orig.width * orig.height; i++) {
      const p = i * 4;
      const manual = brushMask[i];

      if (manual === 1) {
        data[p + 3] = 255;
        continue;
      }
      if (manual === -1) {
        data[p + 3] = 0;
        continue;
      }

      const dr = data[p] - bgR;
      const dg = data[p + 1] - bgG;
      const db = data[p + 2] - bgB;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);

      let alpha = 255;
      if (dist < cutoff) {
        alpha = 0;
      } else if (dist < cutoff + soft) {
        alpha = Math.round(((dist - cutoff) / soft) * 255);
      }
      if (invertMask) {
        alpha = 255 - alpha;
      }
      data[p + 3] = Math.min(data[p + 3], alpha);
    }

    ctx.putImageData(out, 0, 0);
  };

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const maxDim = 600;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 512, img.naturalHeight || 384));
      const w = Math.max(64, Math.round((img.naturalWidth || 512) * scale));
      const h = Math.max(64, Math.round((img.naturalHeight || 384) * scale));
      setDims({ w, h });

      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      originalDataRef.current = ctx.getImageData(0, 0, w, h);
      brushMaskRef.current = new Int8Array(w * h);
      renderSegmentedCanvas();
    };
    img.onerror = () => {
      setLoadError(
        lang === "ar"
          ? "تعذر تحميل الصورة للمعالجة المباشرة بسبب قيود CORS."
          : "Unable to read pixels from this external image due to CORS."
      );
    };
    img.src = imageSrc;
  }, [imageSrc]);

  useEffect(() => {
    renderSegmentedCanvas();
  }, [threshold, feather, invertMask]);

  const paintAt = (clientX: number, clientY: number) => {
    if (brushTool === "auto") return;
    const canvas = canvasRef.current;
    const brushMask = brushMaskRef.current;
    if (!canvas || !brushMask) return;

    const rect = canvas.getBoundingClientRect();
    const cx = ((clientX - rect.left) / rect.width) * canvas.width;
    const cy = ((clientY - rect.top) / rect.height) * canvas.height;
    const val = brushTool === "keep" ? 1 : -1;
    const r2 = brushSize * brushSize;

    const minX = Math.max(0, Math.floor(cx - brushSize));
    const maxX = Math.min(canvas.width - 1, Math.ceil(cx + brushSize));
    const minY = Math.max(0, Math.floor(cy - brushSize));
    const maxY = Math.min(canvas.height - 1, Math.ceil(cy + brushSize));

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy <= r2) {
          brushMask[y * canvas.width + x] = val;
        }
      }
    }
    renderSegmentedCanvas();
  };

  const resetMask = () => {
    if (brushMaskRef.current) {
      brushMaskRef.current.fill(0);
    }
    setInvertMask(false);
    setThreshold(0.58);
    setFeather(0.08);
    renderSegmentedCanvas();
  };

  const exportCutout = (trigger3D: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    onApplyIsolation(dataUrl, threshold, poseMode, trigger3D);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl bg-[#111622] border border-slate-800 rounded-xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Scissors className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              {lang === "ar"
                ? `العزل وتجهيز المجسم — ${sourceTitle}`
                : `Subject Segmentation & 3D Prep — ${sourceTitle}`}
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
          {/* Interactive Checkerboard Cutout Stage */}
          <div
            className="lg:col-span-8 flex items-center justify-center p-4 bg-[#090C12] relative overflow-hidden"
            style={{
              backgroundImage:
                "linear-gradient(45deg, #161b26 25%, transparent 25%), linear-gradient(-45deg, #161b26 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #161b26 75%), linear-gradient(-45deg, transparent 75%, #161b26 75%)",
              backgroundSize: "20px 20px",
              backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0px",
            }}
          >
            {loadError ? (
              <p className="text-xs text-red-300 text-center max-w-sm">{loadError}</p>
            ) : (
              <canvas
                ref={canvasRef}
                width={dims.w}
                height={dims.h}
                onPointerDown={(e) => {
                  paintingRef.current = true;
                  paintAt(e.clientX, e.clientY);
                }}
                onPointerMove={(e) => {
                  if (paintingRef.current) paintAt(e.clientX, e.clientY);
                }}
                onPointerUp={() => {
                  paintingRef.current = false;
                }}
                onPointerLeave={() => {
                  paintingRef.current = false;
                }}
                className={`max-w-full max-h-[60vh] object-contain rounded border border-slate-700 ${
                  brushTool !== "auto" ? "cursor-crosshair" : "cursor-default"
                }`}
              />
            )}
          </div>

          {/* Segmentation & Pose Controls */}
          <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-s border-slate-800 p-4 space-y-4 overflow-y-auto text-xs bg-[#10141E]">
            <div className="space-y-2.5">
              <div className="font-semibold text-slate-200">
                {lang === "ar" ? "فصل الخلفية (Segmentation)" : "Background Removal & Mask"}
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>{lang === "ar" ? "عتبة العزل" : "Threshold"}</span>
                  <span className="font-mono tabular-nums text-slate-200">
                    {threshold.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={0.95}
                  step={0.02}
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>{lang === "ar" ? "تنعيم الحواف" : "Edge Feather"}</span>
                  <span className="font-mono tabular-nums text-slate-200">
                    {feather.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.5}
                  step={0.02}
                  value={feather}
                  onChange={(e) => setFeather(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-slate-300">
                  {lang === "ar" ? "عكس القناع" : "Invert Mask"}
                </span>
                <input
                  type="checkbox"
                  checked={invertMask}
                  onChange={(e) => setInvertMask(e.target.checked)}
                  className="accent-amber-500"
                />
              </label>
            </div>

            {/* Brush Mask Refinement */}
            <div className="pt-3 border-t border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-200">
                  {lang === "ar" ? "فرشاة تعديل القناع" : "Manual Mask Brush"}
                </span>
                <button
                  type="button"
                  onClick={resetMask}
                  className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-white"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => setBrushTool("auto")}
                  className={`py-1.5 px-2 rounded border text-[11px] ${
                    brushTool === "auto"
                      ? "bg-slate-800 border-amber-500/60 text-white"
                      : "bg-slate-900 border-slate-800 text-slate-400"
                  }`}
                >
                  Auto
                </button>
                <button
                  type="button"
                  onClick={() => setBrushTool("keep")}
                  className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded border text-[11px] ${
                    brushTool === "keep"
                      ? "bg-emerald-500/15 border-emerald-500 text-emerald-300"
                      : "bg-slate-900 border-slate-800 text-slate-400"
                  }`}
                >
                  <Paintbrush className="w-3 h-3" />
                  <span>Keep</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBrushTool("erase")}
                  className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded border text-[11px] ${
                    brushTool === "erase"
                      ? "bg-red-500/15 border-red-500 text-red-300"
                      : "bg-slate-900 border-slate-800 text-slate-400"
                  }`}
                >
                  <Eraser className="w-3 h-3" />
                  <span>Erase</span>
                </button>
              </div>

              {brushTool !== "auto" && (
                <label className="block space-y-1">
                  <div className="flex justify-between text-slate-400">
                    <span>Brush Radius</span>
                    <span className="font-mono tabular-nums">{brushSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={6}
                    max={60}
                    value={brushSize}
                    onChange={(e) => setBrushSize(Number(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                </label>
              )}
            </div>

            {/* Pose Standardization & Multi-Angle */}
            <div className="pt-3 border-t border-slate-800 space-y-2">
              <div className="font-semibold text-slate-200">
                {lang === "ar"
                  ? "توحيد الوضعية وتعدد الزوايا"
                  : "Pose & Multi-Angle Standardization"}
              </div>
              <select
                value={poseMode}
                onChange={(e) => setPoseMode(e.target.value as PoseMode)}
                className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-slate-100"
              >
                <option value="original">Original Camera Pose</option>
                <option value="a_pose">Neutral A-Pose (Symmetrical)</option>
                <option value="t_pose">Standard T-Pose (Rig Ready)</option>
                <option value="multi_angle">Multi-Angle Turnaround (360°)</option>
              </select>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-slate-800 space-y-2">
              <button
                type="button"
                disabled={Boolean(loadError)}
                onClick={() => exportCutout(false)}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-slate-800 border border-slate-700 text-slate-100 hover:border-amber-500 disabled:opacity-40"
              >
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>
                  {lang === "ar" ? "حفظ الصورة المعزولة" : "Save Isolated Cutout"}
                </span>
              </button>

              <button
                type="button"
                disabled={Boolean(loadError)}
                onClick={() => exportCutout(true)}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-amber-500 text-slate-950 font-semibold hover:bg-amber-400 disabled:opacity-40"
              >
                <Box className="w-3.5 h-3.5" />
                <span>
                  {lang === "ar"
                    ? "توليد مجسم 3D من القطع المعزول"
                    : "Reconstruct 3D Mesh from Cutout"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
