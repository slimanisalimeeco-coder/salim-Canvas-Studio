import { useRef, useState } from "react";
import {
  Bot,
  Layers,
  Paintbrush,
  Pin,
  Plus,
  Sparkles,
  SquareDashedMousePointer,
  Trash2,
  X,
} from "lucide-react";
import {
  AI_MODEL_CATALOG,
  AIModelOption,
  AnnotationBox,
  CanvasNode,
  DEFAULT_AI_MODEL,
  Language,
  MeshSpec,
  ModelFailoverMeta,
} from "../types";
import { getSafeNodeImageSrc } from "./GenerationCanvas";

export interface RestyleViewportResult {
  restyledTitle: string;
  refinedPrompt: string;
  lightingMatchNotes: string;
  placedElements: string[];
  svgArtwork: string;
  meshSpec: MeshSpec;
  _modelMeta?: ModelFailoverMeta;
}

interface ViewportRestyleModalProps {
  lang: Language;
  nodes: CanvasNode[];
  initialNodeId: string | null;
  activeModel?: string;
  autoSwitch?: boolean;
  modelsCatalog?: AIModelOption[];
  onModelSwitched?: (meta: ModelFailoverMeta) => void;
  onClose: () => void;
  onSaveRestyleNode: (
    result: RestyleViewportResult,
    sourceNodeId: string,
    stylePreset: string,
    structureWeight: number,
    annotationBoxes: AnnotationBox[]
  ) => void;
  onPinPassesToAgent: (
    sourceNode: CanvasNode,
    stylePrompt: string,
    annotationBoxes: AnnotationBox[]
  ) => void;
}

const STYLE_PRESETS = [
  {
    id: "1869_saloon",
    label: "1869 Western Saloon",
    prompt:
      "Photorealistic 1869 period western frontier interior, weathered timber beams, dusty golden hour sunbeams through shuttered windows, brass lanterns, oil-rubbed wood surfaces.",
  },
  {
    id: "lumen_architectural",
    label: "Photoreal Unreal Lumen GI",
    prompt:
      "Architectural brutalist limestone & anodized bronze gallery with bounce-lit Lumen global illumination, soft skylight caustics, physically accurate PBR reflections.",
  },
  {
    id: "cyberpunk_rain",
    label: "Neo-Noir Rain Cyberpunk",
    prompt:
      "Rain-slicked wet concrete and chrome interior, volumetric amber & cyan neon rim lighting, atmospheric mist, grounded shadows.",
  },
  {
    id: "stylized_concept",
    label: "Stylized Painted Concept",
    prompt:
      "Hand-painted gouache & cel-shaded concept art restyle, clean warm key light, crisp rim separation matching scene perspective.",
  },
];

export function ViewportRestyleModal({
  lang,
  nodes,
  initialNodeId,
  activeModel = DEFAULT_AI_MODEL,
  autoSwitch = true,
  modelsCatalog = AI_MODEL_CATALOG,
  onModelSwitched,
  onClose,
  onSaveRestyleNode,
  onPinPassesToAgent,
}: ViewportRestyleModalProps) {
  const [selectedAiModel, setSelectedAiModel] = useState(activeModel || DEFAULT_AI_MODEL);
  const visualNodes = nodes.filter((n) => Boolean(getSafeNodeImageSrc(n)));
  const initial =
    nodes.find((n) => n.id === initialNodeId) ??
    nodes.find((n) => Boolean(n.renderPasses)) ??
    visualNodes[0] ??
    null;

  const [sourceNodeId, setSourceNodeId] = useState(initial?.id ?? "");
  const [activePass, setActivePass] = useState<"beauty" | "depth" | "edge">(
    "beauty"
  );
  const [stylePreset, setStylePreset] = useState(STYLE_PRESETS[0].id);
  const [stylePrompt, setStylePrompt] = useState(STYLE_PRESETS[0].prompt);
  const [structureWeight, setStructureWeight] = useState(0.85);
  const [boxes, setBoxes] = useState<AnnotationBox[]>(
    initial?.annotationBoxes ?? [
      {
        id: "box-1",
        xPct: 36,
        yPct: 44,
        wPct: 20,
        hPct: 34,
        instruction:
          "Place a period-accurate character standing here matching warm key light and floor shadow",
      },
    ]
  );

  const [drawingBox, setDrawingBox] = useState<{
    startX: number;
    startY: number;
    curX: number;
    curY: number;
  } | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RestyleViewportResult | null>(null);

  const sourceNode = nodes.find((n) => n.id === sourceNodeId) ?? null;
  const beautySrc = sourceNode ? getSafeNodeImageSrc(sourceNode) : null;
  const depthSrc = sourceNode?.renderPasses?.depthUrl ?? null;
  const edgeSrc = sourceNode?.renderPasses?.edgeUrl ?? null;

  const displayedPassSrc =
    activePass === "depth" && depthSrc
      ? depthSrc
      : activePass === "edge" && edgeSrc
      ? edgeSrc
      : beautySrc;

  const toPct = (clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (result) return;
    const p = toPct(e.clientX, e.clientY);
    setDrawingBox({ startX: p.x, startY: p.y, curX: p.x, curY: p.y });
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!drawingBox) return;
    const p = toPct(e.clientX, e.clientY);
    setDrawingBox((prev) => (prev ? { ...prev, curX: p.x, curY: p.y } : null));
  };

  const handlePointerUp = () => {
    if (!drawingBox) return;
    const xPct = Math.round(Math.min(drawingBox.startX, drawingBox.curX));
    const yPct = Math.round(Math.min(drawingBox.startY, drawingBox.curY));
    const wPct = Math.round(Math.abs(drawingBox.curX - drawingBox.startX));
    const hPct = Math.round(Math.abs(drawingBox.curY - drawingBox.startY));
    if (wPct >= 4 && hPct >= 4) {
      setBoxes((prev) => [
        ...prev,
        {
          id: `box-${Date.now()}`,
          xPct,
          yPct,
          wPct,
          hPct,
          instruction:
            lang === "ar"
              ? "أضف عنصراً أو شخصية متطابقة مع إضاءة المنظور"
              : "Add element matching scene lighting & perspective",
        },
      ]);
    }
    setDrawingBox(null);
  };

  const handleRestyle = async () => {
    if (!sourceNode) return;
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch("/api/agent/restyle-viewport", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stylePrompt: stylePrompt.trim(),
          model: selectedAiModel,
          autoSwitch,
          stylePreset,
          structureWeight,
          beautyImage:
            beautySrc && beautySrc.startsWith("data:image/") && !beautySrc.startsWith("data:image/svg+xml")
              ? beautySrc
              : null,
          depthImage: depthSrc,
          edgeImage: edgeSrc,
          annotationBoxes: boxes,
          lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Viewport restyle failed");
      if (data._modelMeta?.switchedFrom) {
        setSelectedAiModel(data._modelMeta.usedModel);
        onModelSwitched?.(data._modelMeta);
      }
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to restyle viewport");
    } finally {
      setLoading(false);
    }
  };

  const resultImgUrl = result?.svgArtwork
    ? `data:image/svg+xml;utf8,${encodeURIComponent(
        result.svgArtwork.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
      )}`
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-6xl bg-[#111622] border border-slate-800 rounded-xl overflow-hidden flex flex-col max-h-[93vh]">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Paintbrush className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              {lang === "ar"
                ? "إعادة تصميم المنظور ومربعات التوجيه (Depth/Edge Restyle)"
                : "Viewport Restyling & Region Annotation Studio"}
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
          {/* Controls Column */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-e border-slate-800 p-4 space-y-3.5 overflow-y-auto text-xs bg-[#10141E]">
            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">
                {lang === "ar" ? "نموذج الذكاء الاصطناعي" : "AI Model (NVIDIA NIM)"}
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

            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">
                {lang === "ar" ? "عقدة المنظور المصدر" : "Source Viewport / Render Node"}
              </span>
              <select
                value={sourceNodeId}
                onChange={(e) => {
                  setSourceNodeId(e.target.value);
                  setResult(null);
                }}
                className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-slate-100"
              >
                {visualNodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.renderPasses ? "[Depth+Edge] " : ""}
                    {lang === "ar" ? n.titleAr : n.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">
                {lang === "ar" ? "نمط إعادة التصميم" : "Restyle Theme Preset"}
              </span>
              <select
                value={stylePreset}
                onChange={(e) => {
                  const p = STYLE_PRESETS.find((x) => x.id === e.target.value);
                  setStylePreset(e.target.value);
                  if (p) setStylePrompt(p.prompt);
                }}
                className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-slate-100"
              >
                {STYLE_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>
                  {lang === "ar"
                    ? "وزن مطابقة العمق والحواف (Depth + Edge)"
                    : "Depth / Edge Geometry Lock"}
                </span>
                <span className="font-mono tabular-nums text-amber-400">
                  {Math.round(structureWeight * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.2}
                max={1}
                step={0.05}
                value={structureWeight}
                onChange={(e) => setStructureWeight(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">
                {lang === "ar" ? "وصف البيئة والإضاءة" : "Scene Restyle & Lighting Prompt"}
              </span>
              <textarea
                rows={3}
                value={stylePrompt}
                onChange={(e) => setStylePrompt(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-md p-2 text-xs text-slate-100"
              />
            </label>

            {/* Annotation Boxes List */}
            <div className="space-y-2 pt-1 border-t border-slate-800">
              <div className="flex items-center justify-between text-[11px] text-slate-300">
                <span className="flex items-center gap-1.5 font-semibold">
                  <SquareDashedMousePointer className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    {lang === "ar"
                      ? `مربعات التعديل (${boxes.length})`
                      : `Region Annotation Boxes (${boxes.length})`}
                  </span>
                </span>
                <span className="text-slate-500">
                  {lang === "ar" ? "اسحب على الصورة للرسم" : "Drag image to draw"}
                </span>
              </div>

              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {boxes.map((box, idx) => (
                  <div
                    key={box.id}
                    className="p-2 rounded bg-slate-900 border border-slate-800 space-y-1"
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono text-amber-400">
                      <span>
                        Box #{idx + 1} ({box.xPct}%, {box.yPct}% · {box.wPct}×{box.hPct}%)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setBoxes((prev) => prev.filter((b) => b.id !== box.id))
                        }
                        className="text-slate-400 hover:text-red-400"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={box.instruction}
                      onChange={(e) =>
                        setBoxes((prev) =>
                          prev.map((b) =>
                            b.id === box.id ? { ...b, instruction: e.target.value } : b
                          )
                        )
                      }
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-100"
                    />
                  </div>
                ))}
              </div>
            </div>

            {error && <p className="text-xs text-red-400">{error}</p>}

            <div className="grid grid-cols-1 gap-2 pt-1">
              {sourceNode && (
                <button
                  type="button"
                  onClick={() => {
                    onPinPassesToAgent(sourceNode, stylePrompt, boxes);
                    onClose();
                  }}
                  className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-slate-800 border border-slate-700 text-slate-200 hover:border-amber-500"
                >
                  <Pin className="w-3.5 h-3.5 text-amber-400" />
                  <Bot className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    {lang === "ar"
                      ? "تثبيت الطبقات والمربعات في محادثة الوكيل"
                      : "Pin Passes & Boxes to Agent Chat"}
                  </span>
                </button>
              )}

              <button
                type="button"
                disabled={loading || !sourceNode}
                onClick={handleRestyle}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-amber-500 text-slate-950 font-semibold hover:bg-amber-400 disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {loading
                    ? lang === "ar"
                      ? "جارٍ إعادة التصميم والدمج..."
                      : "Restyling Scene & Compositing..."
                    : lang === "ar"
                    ? "توليد إعادة تصميم المشهد"
                    : "Restyle Scene & Composite Boxes"}
                </span>
              </button>
            </div>
          </div>

          {/* Interactive Stage */}
          <div className="lg:col-span-8 flex flex-col bg-[#090C12] p-5 overflow-y-auto space-y-4">
            {/* Render Pass Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 p-0.5 bg-slate-900 rounded-md border border-slate-800 text-xs">
                {(
                  [
                    { id: "beauty", label: "Beauty Pass" },
                    { id: "depth", label: "SceneDepth Pass" },
                    { id: "edge", label: "Edge Contour Pass" },
                  ] as const
                ).map((tab) => {
                  const disabled =
                    (tab.id === "depth" && !depthSrc) ||
                    (tab.id === "edge" && !edgeSrc);
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        setResult(null);
                        setActivePass(tab.id);
                      }}
                      className={`px-2.5 py-1 rounded transition-colors ${
                        activePass === tab.id && !result
                          ? "bg-amber-500 text-slate-950 font-semibold"
                          : "text-slate-300 hover:text-white disabled:opacity-35"
                      }`}
                    >
                      <span className="flex items-center gap-1">
                        <Layers className="w-3 h-3" />
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {resultImgUrl && (
                <button
                  type="button"
                  onClick={() => setResult(null)}
                  className="text-xs text-slate-300 hover:text-amber-400"
                >
                  {lang === "ar" ? "تعديل المربعات" : "← Back to Passes & Boxes"}
                </button>
              )}
            </div>

            {result && resultImgUrl ? (
              <div className="space-y-3">
                <div className="rounded-lg border border-slate-800 bg-black overflow-hidden">
                  <img
                    src={resultImgUrl}
                    alt={result.restyledTitle}
                    referrerPolicy="no-referrer"
                    className="w-full max-h-[380px] object-contain"
                  />
                </div>
                <div className="p-3.5 rounded-lg bg-[#111622] border border-slate-800 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-100">
                      {result.restyledTitle}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (sourceNode) {
                          onSaveRestyleNode(
                            result,
                            sourceNode.id,
                            stylePreset,
                            structureWeight,
                            boxes
                          );
                          onClose();
                        }
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-amber-500 text-slate-950 font-semibold hover:bg-amber-400"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>
                        {lang === "ar" ? "إضافة النتيجة إلى اللوحة" : "Add Restyled Node"}
                      </span>
                    </button>
                  </div>
                  <p className="text-slate-300">{result.lightingMatchNotes}</p>
                </div>
              </div>
            ) : (
              <div
                ref={stageRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className="relative aspect-video w-full rounded-lg border border-slate-800 bg-black overflow-hidden cursor-crosshair select-none"
              >
                {displayedPassSrc && (
                  <img
                    src={displayedPassSrc}
                    alt="Viewport render pass"
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain pointer-events-none"
                  />
                )}

                {boxes.map((b, idx) => (
                  <div
                    key={b.id}
                    style={{
                      left: `${b.xPct}%`,
                      top: `${b.yPct}%`,
                      width: `${b.wPct}%`,
                      height: `${b.hPct}%`,
                    }}
                    className="absolute border-2 border-amber-400 bg-amber-500/10 pointer-events-none"
                  >
                    <span className="px-1.5 py-0.5 text-[10px] font-mono bg-amber-500 text-slate-950 font-bold">
                      #{idx + 1}
                    </span>
                  </div>
                ))}

                {drawingBox && (
                  <div
                    style={{
                      left: `${Math.min(drawingBox.startX, drawingBox.curX)}%`,
                      top: `${Math.min(drawingBox.startY, drawingBox.curY)}%`,
                      width: `${Math.abs(drawingBox.curX - drawingBox.startX)}%`,
                      height: `${Math.abs(drawingBox.curY - drawingBox.startY)}%`,
                    }}
                    className="absolute border-2 border-dashed border-cyan-400 bg-cyan-500/15 pointer-events-none"
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
