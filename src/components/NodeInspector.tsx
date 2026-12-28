import { useState } from "react";
import {
  Box,
  Check,
  CopyPlus,
  Download,
  Film,
  FolderPlus,
  GitBranch,
  Link2Off,
  Lock,
  MessageSquarePlus,
  Orbit,
  Paintbrush,
  Play,
  Scissors,
  Sparkles,
  Square,
  Trash2,
  Unlock,
  UserSquare2,
  Volume2,
  Wand2,
} from "lucide-react";
import {
  AI_MODEL_CATALOG,
  AIModelOption,
  AspectRatioOption,
  CanvasNode,
  GaussianSplatSpec,
  GraphEdge,
  Language,
  MeshSpec,
  PoseMode,
  ResolutionOption,
} from "../types";
import { getSafeNodeImageSrc } from "./GenerationCanvas";
import { exportAudioSpecAsWav } from "../utils/audioSynth";
import { exportImageAsset } from "../utils/imageIo";
import { exportMeshAsGltf, exportMeshAsObj } from "../utils/meshIo";
import { exportGaussianSplatAsPly } from "../utils/splatIo";

interface NodeInspectorProps {
  lang: Language;
  node: CanvasNode | null;
  allNodes: CanvasNode[];
  edges: GraphEdge[];
  modelsCatalog?: AIModelOption[];
  isGenerating: boolean;
  isEnhancingPrompt: boolean;
  runningGeneratorNodeId: string | null;
  reconstructingNodeId: string | null;
  onUpdateNodeMeta: (
    nodeId: string,
    patch: Partial<
      Pick<CanvasNode, "title" | "titleAr" | "prompt" | "preserveCamera" | "generationSettings">
    >
  ) => void;
  onUpdateParams: (
    nodeId: string,
    patch: NonNullable<CanvasNode["pipelineParams"]>
  ) => void;
  onEnhancePrompt: (rawPrompt: string) => Promise<string | null>;
  onRunGeneratorNode: (nodeId: string) => void;
  onOpenSegmentModal: (nodeId: string) => void;
  onReconstruct3D: (nodeId: string) => void;
  onOpenCharacterSheet: (nodeId?: string) => void;
  onOpenVideoStudio: (nodeId?: string) => void;
  onOpenRestyleModal: (nodeId?: string) => void;
  onDeleteNode: (nodeId: string) => void;
  onDuplicateNode: (nodeId: string) => void;
  onToggleLock: (nodeId: string) => void;
  onDeleteEdge: (edgeId: string) => void;
  onAddNote: (nodeId: string, body: string) => void;
  onToggleResolveNote: (nodeId: string, noteId: string) => void;
  onInjectMesh: (spec: MeshSpec) => void;
  onInjectSplat?: (spec: GaussianSplatSpec) => void;
  playingAudioNodeId?: string | null;
  onTogglePlayAudio?: (node: CanvasNode) => void;
  onGenerateBranch: (parentId: string, prompt: string, preserveCamera: boolean) => void;
  onSaveNodeToAssets: (node: CanvasNode) => void;
}

export function NodeInspector({
  lang,
  node,
  allNodes,
  edges,
  modelsCatalog = AI_MODEL_CATALOG,
  isGenerating,
  isEnhancingPrompt,
  runningGeneratorNodeId,
  reconstructingNodeId,
  onUpdateNodeMeta,
  onUpdateParams,
  onEnhancePrompt,
  onRunGeneratorNode,
  onOpenSegmentModal,
  onReconstruct3D,
  onOpenCharacterSheet,
  onOpenVideoStudio,
  onOpenRestyleModal,
  onDeleteNode,
  onDuplicateNode,
  onToggleLock,
  onDeleteEdge,
  onAddNote,
  onToggleResolveNote,
  onInjectMesh,
  onInjectSplat,
  playingAudioNodeId,
  onTogglePlayAudio,
  onGenerateBranch,
  onSaveNodeToAssets,
}: NodeInspectorProps) {
  const [branchPrompt, setBranchPrompt] = useState("");
  const [preserveCam, setPreserveCam] = useState(true);
  const [noteInput, setNoteInput] = useState("");

  if (!node) {
    return (
      <div className="p-5 text-center text-xs text-slate-400">
        {lang === "ar"
          ? "اختر أي عقدة من اللوحة لعرض خصائصها وتعديلها أو حذفها."
          : "Select any node on the canvas to edit, link, duplicate, or delete it."}
      </div>
    );
  }

  const imgSrc = getSafeNodeImageSrc(node);
  const connectedEdges = edges.filter((e) => e.from === node.id || e.to === node.id);
  const nodeMap = new Map(allNodes.map((n) => [n.id, n]));

  return (
    <div className="flex flex-col divide-y divide-slate-800/80 text-xs">
      {/* Editable Node Identity & Quick Actions */}
      <div className="p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-mono text-amber-400 truncate">
            {node.id} · {node.createdAt}
          </span>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onToggleLock(node.id)}
              title={node.locked ? "Unlock" : "Lock Position"}
              className="p-1.5 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
            >
              {node.locked ? (
                <Lock className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Unlock className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onDuplicateNode(node.id)}
              title="Duplicate Node"
              className="p-1.5 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
            >
              <CopyPlus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteNode(node.id)}
              title={lang === "ar" ? "حذف العقدة" : "Delete Node"}
              className="p-1.5 rounded bg-red-950/50 border border-red-800/70 text-red-300 hover:bg-red-900/60"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <label className="block space-y-1">
          <span className="text-[11px] text-slate-400">
            {lang === "ar" ? "اسم العقدة" : "Node Title"}
          </span>
          <input
            type="text"
            value={lang === "ar" ? node.titleAr : node.title}
            onChange={(e) =>
              onUpdateNodeMeta(
                node.id,
                lang === "ar" ? { titleAr: e.target.value } : { title: e.target.value }
              )
            }
            className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-[11px] text-slate-400">
            {lang === "ar" ? "الأمر / الوصف" : "Prompt / Description"}
          </span>
          <textarea
            rows={2}
            value={node.prompt ?? ""}
            onChange={(e) => onUpdateNodeMeta(node.id, { prompt: e.target.value })}
            placeholder={lang === "ar" ? "أدخل وصف العقدة..." : "Enter node prompt or notes..."}
            className="w-full bg-slate-900 border border-slate-700 rounded-md p-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
          />
          <button
            type="button"
            disabled={!node.prompt?.trim() || isEnhancingPrompt}
            onClick={async () => {
              if (!node.prompt?.trim()) return;
              const enhanced = await onEnhancePrompt(node.prompt.trim());
              if (enhanced) {
                onUpdateNodeMeta(node.id, { prompt: enhanced });
              }
            }}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-[11px] text-slate-200 hover:border-amber-500 disabled:opacity-40 transition-colors"
          >
            <Wand2 className="w-3 h-3 text-amber-400" />
            <span>
              {isEnhancingPrompt
                ? lang === "ar"
                  ? "جارٍ التحسين..."
                  : "Enhancing..."
                : lang === "ar"
                ? "تحسين الوصف بالذكاء الاصطناعي"
                : "Enhance Prompt with AI"}
            </span>
          </button>
        </label>
      </div>

      {/* Image Generator Settings (Method 4: Node-based Graph Pipeline) */}
      {node.type === "image_generator" && node.generationSettings && (
        <div className="p-4 space-y-3">
          <div className="font-semibold text-slate-200">
            {lang === "ar"
              ? "إعدادات مولد الصور العقدي"
              : "Image Generator Node Settings"}
          </div>

          <label className="block space-y-1">
            <span className="text-[11px] text-slate-400">
              {lang === "ar" ? "نموذج الذكاء الاصطناعي" : "AI Model"}
            </span>
            <select
              value={node.generationSettings.model}
              onChange={(e) =>
                onUpdateNodeMeta(node.id, {
                  generationSettings: {
                    ...node.generationSettings!,
                    model: e.target.value,
                  },
                })
              }
              className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs font-mono text-slate-100"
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

          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">Aspect Ratio</span>
              <select
                value={node.generationSettings.aspectRatio}
                onChange={(e) =>
                  onUpdateNodeMeta(node.id, {
                    generationSettings: {
                      ...node.generationSettings!,
                      aspectRatio: e.target.value as AspectRatioOption,
                    },
                  })
                }
                className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs font-mono text-slate-100"
              >
                <option value="1:1">1:1</option>
                <option value="3:2">3:2</option>
                <option value="4:3">4:3</option>
                <option value="16:9">16:9</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">Resolution</span>
              <select
                value={node.generationSettings.resolution}
                onChange={(e) =>
                  onUpdateNodeMeta(node.id, {
                    generationSettings: {
                      ...node.generationSettings!,
                      resolution: e.target.value as ResolutionOption,
                    },
                  })
                }
                className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs font-mono text-slate-100"
              >
                <option value="1K">1K</option>
                <option value="2K">2K</option>
                <option value="4K">4K</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">Batch Count</span>
              <select
                value={node.generationSettings.batchCount}
                onChange={(e) =>
                  onUpdateNodeMeta(node.id, {
                    generationSettings: {
                      ...node.generationSettings!,
                      batchCount: Number(e.target.value),
                    },
                  })
                }
                className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs font-mono text-slate-100"
              >
                <option value={1}>x1</option>
                <option value={2}>x2</option>
                <option value={3}>x3</option>
                <option value={4}>x4</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">Seed</span>
              <input
                type="text"
                value={node.generationSettings.seed}
                onChange={(e) =>
                  onUpdateNodeMeta(node.id, {
                    generationSettings: {
                      ...node.generationSettings!,
                      seed: e.target.value,
                    },
                  })
                }
                placeholder="Random"
                className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs font-mono text-slate-100"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-[11px] text-slate-400">System Instruction</span>
            <input
              type="text"
              value={node.generationSettings.systemInstruction}
              onChange={(e) =>
                onUpdateNodeMeta(node.id, {
                  generationSettings: {
                    ...node.generationSettings!,
                    systemInstruction: e.target.value,
                  },
                })
              }
              className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-slate-100"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-slate-300">Auto-Enhance Prompt</span>
            <input
              type="checkbox"
              checked={node.generationSettings.enhancePrompt}
              onChange={(e) =>
                onUpdateNodeMeta(node.id, {
                  generationSettings: {
                    ...node.generationSettings!,
                    enhancePrompt: e.target.checked,
                  },
                })
              }
              className="accent-amber-500"
            />
          </label>

          <button
            type="button"
            disabled={runningGeneratorNodeId === node.id}
            onClick={() => onRunGeneratorNode(node.id)}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-md bg-amber-500 text-slate-950 font-semibold hover:bg-amber-400 disabled:opacity-50 transition-colors"
          >
            <Play className="w-4 h-4" />
            <span>
              {runningGeneratorNodeId === node.id
                ? lang === "ar"
                  ? "جارٍ تشغيل المولد..."
                  : "Executing Graph Node..."
                : lang === "ar"
                ? "تشغيل عقدة التوليد"
                : "Run Image Generator Node"}
            </span>
          </button>
        </div>
      )}

      {/* Connected Graph Links */}
      <div className="p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-slate-200">
            {lang === "ar" ? "روابط العقدة" : "Graph Connections"}
          </span>
          <span className="font-mono tabular-nums text-slate-500">{connectedEdges.length}</span>
        </div>
        {connectedEdges.length === 0 ? (
          <p className="text-slate-500">
            {lang === "ar"
              ? "اضغط على منفذ الخرج الدائري يمين العقدة لربطها بعقدة أخرى."
              : "Click a node's right output port to connect it to another node."}
          </p>
        ) : (
          <div className="space-y-1.5">
            {connectedEdges.map((edge) => {
              const isOut = edge.from === node.id;
              const peer = nodeMap.get(isOut ? edge.to : edge.from);
              return (
                <div
                  key={edge.id}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800"
                >
                  <span className="truncate text-slate-300">
                    {isOut ? "→ " : "← "}
                    {peer ? (lang === "ar" ? peer.titleAr : peer.title) : edge.to}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteEdge(edge.id)}
                    title={lang === "ar" ? "فصل الرابط" : "Disconnect"}
                    className="text-slate-400 hover:text-red-400 shrink-0"
                  >
                    <Link2Off className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Image Segmentation, Export & Library Actions */}
      {imgSrc && (
        <div className="p-4 space-y-2">
          <div className="font-semibold text-slate-200">
            {lang === "ar" ? "تجهيز الصورة وتصديرها" : "Image Prep & Export"}
          </div>
          <button
            type="button"
            onClick={() => onOpenSegmentModal(node.id)}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-md bg-amber-500/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25 font-medium transition-colors"
          >
            <Scissors className="w-3.5 h-3.5" />
            <span>
              {lang === "ar"
                ? "استوديو العزل وإزالة الخلفية (3D Prep)"
                : "Segmentation Studio & 3D Prep"}
            </span>
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onOpenCharacterSheet(node.id)}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/25 font-medium transition-colors"
            >
              <UserSquare2 className="w-3.5 h-3.5" />
              <span>{lang === "ar" ? "ورقة شخصية" : "Char Sheet"}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenVideoStudio(node.id)}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md bg-violet-500/15 border border-violet-500/40 text-violet-300 hover:bg-violet-500/25 font-medium transition-colors"
            >
              <Film className="w-3.5 h-3.5" />
              <span>{lang === "ar" ? "توليد فيديو" : "Video Studio"}</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => onOpenRestyleModal(node.id)}
            className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25 font-medium transition-colors"
          >
            <Paintbrush className="w-3.5 h-3.5" />
            <span>
              {lang === "ar"
                ? "إعادة تصميم المنظور ومربعات التعديل (Restyle)"
                : "Restyle Viewport & Annotation Boxes"}
            </span>
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => exportImageAsset(imgSrc, node.title, "png")}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-500 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span>{lang === "ar" ? "تصدير PNG" : "Export PNG"}</span>
            </button>
            <button
              type="button"
              onClick={() => exportImageAsset(imgSrc, node.title, "jpeg")}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-500 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{lang === "ar" ? "تصدير JPG" : "Export JPG"}</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => onSaveNodeToAssets(node)}
            className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md bg-slate-800/80 border border-slate-700 text-slate-200 hover:border-amber-500 transition-colors"
          >
            <FolderPlus className="w-3.5 h-3.5 text-amber-400" />
            <span>
              {lang === "ar" ? "حفظ في مكتبة الأصول" : "Save to Asset Library"}
            </span>
          </button>
        </div>
      )}

      {/* Pipeline Parameters (if Mesh Pipeline) */}
      {node.pipelineParams && (
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-200">
              {lang === "ar" ? "معاملات العزل وبناء المجسم" : "3D Mesh Reconstruction"}
            </span>
            <span className="text-[11px] font-mono tabular-nums text-slate-400">
              {edges.filter((e) => e.to === node.id).length} refs
            </span>
          </div>

          <label className="block space-y-1">
            <span className="text-[11px] text-slate-400">
              {lang === "ar" ? "توحيد الوضعية وتعدد الزوايا" : "Pose Standardization"}
            </span>
            <select
              value={node.pipelineParams.poseMode ?? "original"}
              onChange={(e) =>
                onUpdateParams(node.id, {
                  ...node.pipelineParams!,
                  poseMode: e.target.value as PoseMode,
                })
              }
              className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs text-slate-100"
            >
              <option value="original">Original Camera Pose</option>
              <option value="a_pose">Neutral A-Pose (Symmetrical)</option>
              <option value="t_pose">Standard T-Pose (Rig Ready)</option>
              <option value="multi_angle">Multi-Angle Turnaround (360°)</option>
            </select>
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-slate-400">
              <span>{lang === "ar" ? "عتبة القناع" : "Mask Threshold"}</span>
              <span className="font-mono tabular-nums text-slate-200">
                {node.pipelineParams.maskThreshold.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={0.1}
              max={0.95}
              step={0.02}
              value={node.pipelineParams.maskThreshold}
              onChange={(e) =>
                onUpdateParams(node.id, {
                  ...node.pipelineParams!,
                  maskThreshold: Number(e.target.value),
                })
              }
              className="w-full accent-amber-500"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-slate-400">
              <span>{lang === "ar" ? "ميزانية المثلثات" : "Target Triangles"}</span>
              <span className="font-mono tabular-nums text-slate-200">
                {node.pipelineParams.targetTris.toLocaleString()}
              </span>
            </div>
            <input
              type="range"
              min={800}
              max={16000}
              step={200}
              value={node.pipelineParams.targetTris}
              onChange={(e) =>
                onUpdateParams(node.id, {
                  ...node.pipelineParams!,
                  targetTris: Number(e.target.value),
                })
              }
              className="w-full accent-amber-500"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-400">
                <span>Roughness</span>
                <span className="font-mono tabular-nums">
                  {node.pipelineParams.roughness.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0.05}
                max={1}
                step={0.05}
                value={node.pipelineParams.roughness}
                onChange={(e) =>
                  onUpdateParams(node.id, {
                    ...node.pipelineParams!,
                    roughness: Number(e.target.value),
                  })
                }
                className="w-full accent-amber-500"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-slate-400">
                <span>Metalness</span>
                <span className="font-mono tabular-nums">
                  {node.pipelineParams.metalness.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={node.pipelineParams.metalness}
                onChange={(e) =>
                  onUpdateParams(node.id, {
                    ...node.pipelineParams!,
                    metalness: Number(e.target.value),
                  })
                }
                className="w-full accent-amber-500"
              />
            </label>
          </div>

          <label className="flex items-center justify-between pt-1 cursor-pointer">
            <span className="text-slate-300">
              {lang === "ar" ? "تنظيف وإزالة الخلفية تلقائياً" : "Auto Background Removal"}
            </span>
            <input
              type="checkbox"
              checked={node.pipelineParams.removeBackground}
              onChange={(e) =>
                onUpdateParams(node.id, {
                  ...node.pipelineParams!,
                  removeBackground: e.target.checked,
                })
              }
              className="accent-amber-500 w-4 h-4"
            />
          </label>

          <button
            type="button"
            disabled={reconstructingNodeId === node.id}
            onClick={() => onReconstruct3D(node.id)}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-md bg-amber-500 text-slate-950 font-semibold hover:bg-amber-400 disabled:opacity-50 transition-colors"
          >
            <Play className="w-4 h-4" />
            <span>
              {reconstructingNodeId === node.id
                ? lang === "ar"
                  ? "جارٍ إعادة بناء المجسم 3D..."
                  : "Reconstructing 3D Mesh..."
                : lang === "ar"
                ? "استخراج وبناء المجسم ثلاثي الأبعاد"
                : "Reconstruct 3D Static Mesh"}
            </span>
          </button>
        </div>
      )}

      {/* 3D Injection & Mesh Export */}
      {node.meshSpec && (
        <div className="p-4 space-y-2">
          <button
            type="button"
            onClick={() => onInjectMesh(node.meshSpec!)}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-md bg-amber-500 text-slate-950 font-semibold hover:bg-amber-400 transition-colors"
          >
            <Box className="w-4 h-4" />
            <span>
              {lang === "ar" ? "تحديث وإدراج المجسم في المشهد" : "Sync Mesh to 3D Viewport"}
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => exportMeshAsObj(node.meshSpec!)}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-500 transition-colors font-mono"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span>Export .OBJ</span>
            </button>
            <button
              type="button"
              onClick={() => exportMeshAsGltf(node.meshSpec!)}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-500 transition-colors font-mono"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span>Export .GLTF</span>
            </button>
          </div>
        </div>
      )}

      {/* Character Sheet Identity Spec */}
      {node.characterSheet && (
        <div className="p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-200">
              {lang === "ar" ? "مواصفات ورقة الشخصية" : "Character Sheet Anchors"}
            </span>
            <span className="text-[11px] font-mono tabular-nums text-slate-400">
              {node.characterSheet.views.length} views
            </span>
          </div>
          <p className="text-slate-300">
            <span className="text-slate-400">Silhouette: </span>
            {node.characterSheet.identityAnchors.silhouette}
          </p>
          <p className="text-slate-300">
            <span className="text-slate-400">Wardrobe: </span>
            {node.characterSheet.identityAnchors.wardrobe}
          </p>
          <div className="flex items-center gap-1.5">
            {node.characterSheet.identityAnchors.palette.map((hex, i) => (
              <span
                key={`${hex}-${i}`}
                title={hex}
                className="w-4 h-4 rounded border border-white/20 inline-block"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => onOpenVideoStudio(node.id)}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-amber-500 text-slate-950 font-semibold hover:bg-amber-400"
          >
            <Film className="w-3.5 h-3.5" />
            <span>
              {lang === "ar" ? "اختبار في فيديو الدوران" : "Test Sheet in Video Turnaround"}
            </span>
          </button>
        </div>
      )}

      {/* Render Passes (Depth & Edge) */}
      {node.renderPasses && (
        <div className="p-4 space-y-2">
          <div className="font-semibold text-slate-200">
            {lang === "ar" ? "طبقات الرندر (Depth & Edge)" : "Viewport Render Passes"}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-slate-400">SceneDepth</span>
              <img
                src={node.renderPasses.depthUrl}
                alt="SceneDepth pass"
                className="w-full h-16 object-cover rounded border border-slate-800 bg-black"
              />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-slate-400">Edge Contour</span>
              <img
                src={node.renderPasses.edgeUrl}
                alt="Edge contour pass"
                className="w-full h-16 object-cover rounded border border-slate-800 bg-black"
              />
            </div>
          </div>
        </div>
      )}

      {/* Video Sequence Spec */}
      {node.videoSequence && (
        <div className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-200">
              {lang === "ar" ? "تسلسل الفيديو المرجعي" : "Video Sequence Spec"}
            </span>
            <span className="font-mono tabular-nums text-slate-400">
              {node.videoSequence.model ?? "veo-3"} · {node.videoSequence.durationSec}s
            </span>
          </div>
          {node.videoSequence.narrativeSummary && (
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {node.videoSequence.narrativeSummary}
            </p>
          )}
          <button
            type="button"
            onClick={() => onOpenVideoStudio(node.id)}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-amber-500 text-slate-950 font-semibold hover:bg-amber-400"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{lang === "ar" ? "فتح مشغل الفيديو وتصدير WebM" : "Open Player & Export .WEBM"}</span>
          </button>
        </div>
      )}

      {/* Audio / SoundWave Synth Inspector */}
      {node.audioSpec && (
        <div className="p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-200 flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-amber-400" />
              <span>{lang === "ar" ? "توليف الصوت (SoundWave)" : "Audio Synth Spec"}</span>
            </span>
            <span className="font-mono tabular-nums text-amber-300">
              {node.audioSpec.durationSec}s · {node.audioSpec.bpm} BPM
            </span>
          </div>
          <p className="text-[11px] text-slate-400">{node.audioSpec.cueDescription}</p>
          <div className="space-y-1">
            {node.audioSpec.layers.map((layer, idx) => (
              <div
                key={`${layer.name}-${idx}`}
                className="flex items-center justify-between px-2 py-1 rounded bg-slate-900 border border-slate-800 text-[11px] font-mono tabular-nums text-slate-300"
              >
                <span>{layer.name}</span>
                <span>
                  {Math.round(layer.freqHz)} Hz · {layer.wave} · {layer.envelope}
                </span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {onTogglePlayAudio && (
              <button
                type="button"
                onClick={() => onTogglePlayAudio(node)}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-amber-500 text-slate-950 font-semibold hover:bg-amber-400 transition-colors"
              >
                {playingAudioNodeId === node.id ? (
                  <Square className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
                <span>
                  {playingAudioNodeId === node.id
                    ? lang === "ar"
                      ? "إيقاف الصوت"
                      : "Stop Audio"
                    : lang === "ar"
                    ? "تشغيل الصوت"
                    : "Play Sound"}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => exportAudioSpecAsWav(node.audioSpec!)}
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-500 transition-colors font-mono"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span>Export .WAV</span>
            </button>
          </div>
        </div>
      )}

      {/* Gaussian Splat (.PLY) Inspector */}
      {node.splatSpec && (
        <div className="p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-200 flex items-center gap-1.5">
              <Orbit className="w-3.5 h-3.5 text-cyan-400" />
              <span>{lang === "ar" ? "السحابة النقطية (.PLY)" : "Gaussian Splat Spec"}</span>
            </span>
            <span className="font-mono tabular-nums text-cyan-300">
              {node.splatSpec.pointCount.toLocaleString()} pts
            </span>
          </div>
          <div className="text-[11px] font-mono tabular-nums text-slate-400 flex items-center gap-2">
            <span>Scale {node.splatSpec.pointScale.toFixed(2)}x</span>
            <span aria-hidden="true">·</span>
            <span>Radius {node.splatSpec.boundingRadius}m</span>
            <span aria-hidden="true">·</span>
            <span>{node.splatSpec.clusters.length} clusters</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {onInjectSplat && (
              <button
                type="button"
                onClick={() => onInjectSplat(node.splatSpec!)}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-cyan-400 text-slate-950 font-semibold hover:bg-cyan-300 transition-colors"
              >
                <Orbit className="w-3.5 h-3.5" />
                <span>{lang === "ar" ? "إدراج بالمنظور" : "Spawn Splat"}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => exportGaussianSplatAsPly(node.splatSpec!)}
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-slate-900 border border-slate-700 text-cyan-200 hover:border-cyan-400 transition-colors font-mono"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>Export .PLY</span>
            </button>
          </div>
        </div>
      )}

      {/* Branch New Generation Node */}
      <div className="p-4 space-y-2.5">
        <div className="flex items-center gap-1.5 font-semibold text-slate-200">
          <GitBranch className="w-3.5 h-3.5 text-amber-400" />
          <span>{lang === "ar" ? "تفريع مسار توليدي جديد" : "Branch Generation Graph"}</span>
        </div>

        <textarea
          rows={2}
          value={branchPrompt}
          onChange={(e) => setBranchPrompt(e.target.value)}
          placeholder={
            lang === "ar"
              ? "اكتب وصف التعديل (مثلاً: إضافة إضاءة نيون دافئة مع أعمدة نحاسية)..."
              : "Describe next iteration (e.g., oxidized bronze pillars with warm rim light)..."
          }
          className="w-full rounded-md bg-slate-900 border border-slate-700 p-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
        />

        <label className="flex items-center justify-between text-slate-400 cursor-pointer">
          <span>
            {lang === "ar" ? "حفظ زاوية الكاميرا والمنظور" : "Preserve Camera Composition"}
          </span>
          <input
            type="checkbox"
            checked={preserveCam}
            onChange={(e) => setPreserveCam(e.target.checked)}
            className="accent-amber-500"
          />
        </label>

        <button
          type="button"
          disabled={isGenerating || !branchPrompt.trim()}
          onClick={() => {
            onGenerateBranch(node.id, branchPrompt.trim(), preserveCam);
            setBranchPrompt("");
          }}
          className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-slate-800 border border-slate-700 text-slate-100 hover:border-amber-500 disabled:opacity-50 transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>
            {isGenerating
              ? lang === "ar"
                ? "جارٍ التوليد..."
                : "Generating..."
              : lang === "ar"
              ? "توليد عقدة متفرعة"
              : "Generate Child Node"}
          </span>
        </button>
      </div>

      {/* Review & Collaboration Notes */}
      <div className="p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-slate-200">
            {lang === "ar" ? "ملاحظات المراجعة والتعاون" : "Review Notes"}
          </span>
          <span className="font-mono tabular-nums text-slate-500">{node.notes.length}</span>
        </div>

        <div className="space-y-2 max-h-48 overflow-y-auto">
          {node.notes.length === 0 ? (
            <p className="text-slate-500">
              {lang === "ar" ? "لا توجد ملاحظات على هذه العقدة بعد." : "No review notes yet."}
            </p>
          ) : (
            node.notes.map((n) => (
              <div
                key={n.id}
                className={`p-2.5 rounded-md border ${
                  n.resolved
                    ? "bg-slate-900/40 border-slate-800/70 opacity-65"
                    : "bg-slate-900/90 border-slate-800"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 mb-1">
                  <span className="font-medium text-slate-200">
                    {n.author} {n.isAgent ? "· MCP" : ""}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleResolveNote(node.id, n.id)}
                    className="flex items-center gap-1 text-slate-400 hover:text-amber-300"
                  >
                    <Check className="w-3 h-3" />
                    <span>
                      {n.resolved
                        ? lang === "ar"
                          ? "مكتمل"
                          : "Resolved"
                        : lang === "ar"
                        ? "إنهاء"
                        : "Resolve"}
                    </span>
                  </button>
                </div>
                <p className="text-slate-300 leading-relaxed">{n.body}</p>
              </div>
            ))
          )}
        </div>

        <div className="flex gap-1.5">
          <input
            type="text"
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder={lang === "ar" ? "أضف ملاحظة للفريق..." : "Add team note..."}
            className="flex-1 bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
          />
          <button
            type="button"
            disabled={!noteInput.trim()}
            onClick={() => {
              onAddNote(node.id, noteInput.trim());
              setNoteInput("");
            }}
            className="px-2.5 py-1.5 rounded-md bg-slate-800 border border-slate-700 text-slate-200 hover:text-white disabled:opacity-40"
            aria-label="Add review note"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
