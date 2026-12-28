import { useEffect, useState } from "react";
import {
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  Film,
  Layers,
  Play,
  Send,
  Terminal,
  Wrench,
  X,
} from "lucide-react";
import {
  AI_MODEL_CATALOG,
  AIModelOption,
  AgentMessage,
  AnnotationBox,
  Language,
  MeshSpec,
} from "../types";

export interface PinnedPassesContext {
  nodeTitle: string;
  beautyUrl?: string;
  depthUrl?: string;
  edgeUrl?: string;
  annotationBoxes?: AnnotationBox[];
}

interface McpToolItem {
  name: string;
  description: string;
  category: string;
}

interface AgentMcpPanelProps {
  lang: Language;
  messages: AgentMessage[];
  loading: boolean;
  error: string | null;
  providerEndpoint: string;
  modelsCatalog?: AIModelOption[];
  autoSwitch?: boolean;
  onToggleAutoSwitch?: (next: boolean) => void;
  nvidiaConfigured?: boolean;
  pinnedPasses: PinnedPassesContext | null;
  onClearPinnedPasses: () => void;
  onChangeProviderEndpoint: (endpoint: string) => void;
  onSendPrompt: (prompt: string, attachViewport: boolean) => void;
  onApplyProposal: (msgId: string, proposal: NonNullable<AgentMessage["proposedNode"]>) => void;
  onApplyVideoProposal: (
    msgId: string,
    proposal: NonNullable<AgentMessage["proposedVideo"]>
  ) => void;
  onGenerateImagesFromAgent: (prompt: string) => void;
  onInjectMesh: (spec: MeshSpec) => void;
  onExecuteMcpTool?: (toolName: string) => Promise<unknown>;
}

export function AgentMcpPanel({
  lang,
  messages,
  loading,
  error,
  providerEndpoint,
  modelsCatalog = AI_MODEL_CATALOG,
  autoSwitch = true,
  onToggleAutoSwitch,
  nvidiaConfigured = true,
  pinnedPasses,
  onClearPinnedPasses,
  onChangeProviderEndpoint,
  onSendPrompt,
  onApplyProposal,
  onApplyVideoProposal,
  onGenerateImagesFromAgent,
  onExecuteMcpTool,
}: AgentMcpPanelProps) {
  const [subTab, setSubTab] = useState<"chat" | "mcp">("chat");
  const [input, setInput] = useState("");
  const [attachVision, setAttachVision] = useState(true);
  const [mcpTools, setMcpTools] = useState<McpToolItem[]>([]);
  const [mcpEndpoint, setMcpEndpoint] = useState("http://127.0.0.1:9004/mcp");
  const [runningTool, setRunningTool] = useState<string | null>(null);
  const [lastToolOutput, setLastToolOutput] = useState<string | null>(null);
  const [copiedConfig, setCopiedConfig] = useState(false);

  useEffect(() => {
    fetch("/api/mcp/tools")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.tools) setMcpTools(data.tools);
        if (data?.loopbackEndpoint) setMcpEndpoint(data.loopbackEndpoint);
      })
      .catch(() => undefined);
  }, []);

  const mcpClientSnippet = JSON.stringify(
    {
      mcpServers: {
        unreal_rustcanvas: {
          command: "cargo",
          args: ["run", "--manifest-path", "rust-canvas/Cargo.toml", "--", "--mcp-bridge"],
          endpoint: mcpEndpoint,
        },
      },
    },
    null,
    2
  );

  const handleCopyConfig = () => {
    navigator.clipboard?.writeText(mcpClientSnippet).catch(() => undefined);
    setCopiedConfig(true);
    window.setTimeout(() => setCopiedConfig(false), 1800);
  };

  const handleRunTool = async (toolName: string) => {
    if (!onExecuteMcpTool || runningTool) return;
    setRunningTool(toolName);
    try {
      const out = await onExecuteMcpTool(toolName);
      setLastToolOutput(JSON.stringify(out, null, 2));
    } catch (err) {
      setLastToolOutput(
        JSON.stringify(
          { error: err instanceof Error ? err.message : "MCP tool call failed" },
          null,
          2
        )
      );
    } finally {
      setRunningTool(null);
    }
  };

  const geminiModels = modelsCatalog.filter((m) => m.provider === "gemini");
  const nvidiaModels = modelsCatalog.filter((m) => m.provider === "nvidia");
  const isNvidiaSelected = nvidiaModels.some((m) => m.id === providerEndpoint);

  const quickPrompts =
    lang === "ar"
      ? [
          "خطط وولّد فيديو سينمائي 6 ثوانٍ من اللقطة المحددة بحركة Dolly In ومؤثرات صوتية",
          "أعد تصميم المنظور بطراز 1869 Western Saloon مع مطابقة Depth و Edge وإضافة شخصية",
          "حلل إضاءة المنظور الثلاثي واقترح مسلة بلورية متناسقة",
        ]
      : [
          "Plan & generate a 6s cinematic dolly video from the selected node with audio cues",
          "Restyle viewport passes into a photoreal 1869 frontier saloon and add matching elements",
          "Inspect the 3D viewport and propose a matching crystalline spire",
        ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    onSendPrompt(input.trim(), attachVision);
    setInput("");
  };

  return (
    <div className="flex flex-col h-full bg-[#10141E]">
      {/* Provider Router Selector + Chat / MCP Server Switcher */}
      <div className="px-4 py-3 border-b border-slate-800/80 space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-slate-200 flex items-center gap-1.5 truncate">
            <Bot className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="truncate">
              {lang === "ar" ? "وكيل الذكاء وبروتوكول MCP" : "Assistant & MCP Agent"}
            </span>
          </span>

          <div className="flex items-center gap-0.5 p-0.5 rounded bg-slate-900 border border-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => setSubTab("chat")}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                subTab === "chat"
                  ? "bg-amber-500 text-slate-950 font-semibold"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {lang === "ar" ? "المحادثة" : "Chat"}
            </button>
            <button
              type="button"
              onClick={() => setSubTab("mcp")}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                subTab === "mcp"
                  ? "bg-cyan-400 text-slate-950 font-semibold"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              MCP Server
            </button>
          </div>
        </div>

        <label className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
          <span className="shrink-0">{lang === "ar" ? "النموذج:" : "Model:"}</span>
          <select
            value={providerEndpoint}
            onChange={(e) => onChangeProviderEndpoint(e.target.value)}
            className="flex-1 min-w-0 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-[11px] font-mono text-slate-200"
          >
            <optgroup label="NVIDIA NIM (DeepSeek · Qwen · Nemotron)">
              {nvidiaModels.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </optgroup>
            <optgroup label="Google Gemini (Optional)">
              {geminiModels.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </optgroup>
            <optgroup label="Local / Custom Bridges">
              <option value="rust-local-bridge">Rust Local MCP Bridge (127.0.0.1:9004)</option>
              <option value="comfy-mesh-pipeline">Custom Pipeline Adapter</option>
            </optgroup>
          </select>
        </label>

        {onToggleAutoSwitch && (
          <label className="flex items-center justify-between gap-2 text-[11px] text-slate-400 cursor-pointer">
            <span>
              {lang === "ar"
                ? "سويتش تلقائي بين النماذج عند التعطل"
                : "Auto-switch model on failure"}
            </span>
            <input
              type="checkbox"
              checked={autoSwitch}
              onChange={(e) => onToggleAutoSwitch(e.target.checked)}
              className="accent-amber-500"
            />
          </label>
        )}

        {isNvidiaSelected && !nvidiaConfigured && (
          <p className="text-[11px] text-amber-300/90 bg-amber-500/10 border border-amber-500/25 rounded px-2 py-1">
            {lang === "ar"
              ? "يتطلب تشغيل NVIDIA NIM ضبط NVIDIA_API_KEY في متغيرات الخادم السرية."
              : "Set NVIDIA_API_KEY in server secrets to invoke NVIDIA NIM models."}
          </p>
        )}

        {pinnedPasses && (
          <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200">
            <span className="flex items-center gap-1.5 truncate">
              <Layers className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate">
                {pinnedPasses.nodeTitle} · Depth/Edge
                {pinnedPasses.annotationBoxes?.length
                  ? ` · ${pinnedPasses.annotationBoxes.length} boxes`
                  : ""}
              </span>
            </span>
            <button
              type="button"
              onClick={onClearPinnedPasses}
              className="text-slate-400 hover:text-white shrink-0"
              aria-label="Unpin passes"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {subTab === "mcp" ? (
        <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
          <div className="p-3 rounded-lg bg-[#151B28] border border-slate-800 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-100 flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                <span>Unreal Canvas MCP Bridge</span>
              </span>
              <span className="font-mono text-[11px] text-cyan-300">{mcpEndpoint}</span>
            </div>
            <p className="text-[11px] text-slate-400">
              {lang === "ar"
                ? "انسخ إعدادات خادم MCP المحلي أو نفّذ الأدوات مباشرة على اللوحة والمنظور الثلاثي."
                : "Connect external agents via loopback MCP or invoke Unreal Canvas tools directly below."}
            </p>
            <div className="relative">
              <pre
                dir="ltr"
                className="p-2.5 rounded bg-slate-950 border border-slate-800 text-[10px] font-mono text-slate-300 overflow-x-auto"
              >
                {mcpClientSnippet}
              </pre>
              <button
                type="button"
                onClick={handleCopyConfig}
                className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-[10px] text-slate-200 hover:border-cyan-400"
              >
                {copiedConfig ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedConfig ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-semibold text-slate-300">
              {lang === "ar" ? "الأدوات المتاحة (MCP Tool Registry)" : "Exposed MCP Tool Registry"}
            </div>
            {mcpTools.map((tool) => (
              <div
                key={tool.name}
                className="p-2.5 rounded-lg bg-[#151B28] border border-slate-800 flex items-start justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-mono text-[11px] text-amber-300 truncate">
                    {tool.name} <span className="text-slate-500">· {tool.category}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                    {tool.description}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!onExecuteMcpTool || runningTool === tool.name}
                  onClick={() => handleRunTool(tool.name)}
                  className="flex items-center gap-1 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-[11px] text-slate-200 hover:border-cyan-400 disabled:opacity-45 shrink-0"
                >
                  <Play className="w-3 h-3 text-cyan-400" />
                  <span>{runningTool === tool.name ? "..." : "Run"}</span>
                </button>
              </div>
            ))}
          </div>

          {lastToolOutput && (
            <div className="space-y-1">
              <div className="text-[11px] font-mono text-cyan-300">Last MCP Result:</div>
              <pre
                dir="ltr"
                className="p-2.5 rounded bg-slate-950 border border-slate-800 text-[10px] font-mono text-slate-300 overflow-x-auto max-h-48"
              >
                {lastToolOutput}
              </pre>
            </div>
          )}
        </div>
      ) : (
        <>
      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`rounded-lg p-3 text-xs leading-relaxed border ${
              msg.role === "user"
                ? "bg-slate-900/90 border-slate-800 text-slate-100"
                : "bg-[#151B28] border-slate-800/90 text-slate-200"
            }`}
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
              <span className="font-medium text-slate-300">
                {msg.role === "user"
                  ? lang === "ar"
                    ? "أنت"
                    : "You"
                  : lang === "ar"
                  ? "وكيل RustCanvas"
                  : "RustCanvas MCP"}
              </span>
              <span className="font-mono tabular-nums">{msg.timestamp}</span>
            </div>

            <p className="whitespace-pre-wrap">{msg.text}</p>

            {msg.usedModel && (
              <div className="mt-1.5 text-[10px] font-mono text-cyan-300/90">
                {msg.switchedFromModel
                  ? lang === "ar"
                    ? `تم السويتش التلقائي: ${msg.switchedFromModel} ← ${msg.usedModel}`
                    : `Auto-switched: ${msg.switchedFromModel} -> ${msg.usedModel}`
                  : msg.usedModel}
              </div>
            )}

            {msg.mcpToolsUsed && msg.mcpToolsUsed.length > 0 && (
              <div className="mt-2 pt-2 border-t border-slate-800/80 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono text-slate-400">
                <Wrench className="w-3 h-3 text-amber-400 shrink-0" />
                <span>{msg.mcpToolsUsed.join(" · ")}</span>
              </div>
            )}

            {/* Agent Proposed Video Plan (UE 5.9 Agent Video Workflow) */}
            {msg.proposedVideo && (
              <div className="mt-2.5 pt-2.5 border-t border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-violet-300 flex items-center gap-1">
                    <Film className="w-3.5 h-3.5" />
                    <span>{msg.proposedVideo.sequenceTitle}</span>
                  </span>
                  <span className="font-mono tabular-nums text-slate-400">
                    {msg.proposedVideo.durationSec}s · {msg.proposedVideo.aspectRatio}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300">
                  {msg.proposedVideo.narrativeSummary}
                </p>
                <button
                  type="button"
                  disabled={msg.videoApplied}
                  onClick={() => onApplyVideoProposal(msg.id, msg.proposedVideo!)}
                  className={`w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded text-xs font-medium transition-colors ${
                    msg.videoApplied
                      ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                      : "bg-violet-500 text-white hover:bg-violet-400"
                  }`}
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>
                    {msg.videoApplied
                      ? lang === "ar"
                        ? "تم إنشاء عقدة الفيديو"
                        : "Video Node Added to Canvas"
                      : lang === "ar"
                      ? "توليد وإضافة عقدة الفيديو للوحة"
                      : "Generate Video Node on Canvas"}
                  </span>
                </button>
              </div>
            )}

            {msg.proposedNode && (
              <div className="mt-2.5 pt-2.5 border-t border-slate-800 space-y-2">
                <div className="text-[11px] text-slate-300 font-medium">
                  {msg.proposedNode.nodeTitle}
                </div>
                <div className="text-[11px] font-mono tabular-nums text-slate-400">
                  {msg.proposedNode.meshSpec.shape} ·{" "}
                  {msg.proposedNode.meshSpec.triangleBudget.toLocaleString()} tris
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  <button
                    type="button"
                    disabled={msg.applied}
                    onClick={() => onApplyProposal(msg.id, msg.proposedNode!)}
                    className={`w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded text-xs font-medium transition-colors ${
                      msg.applied
                        ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                        : "bg-amber-500 text-slate-950 hover:bg-amber-400"
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {msg.applied
                        ? lang === "ar"
                          ? "تم التطبيق على اللوحة والمشهد"
                          : "Applied to Canvas & Scene"
                        : lang === "ar"
                        ? "تطبيق العقدة وإدراج المجسم 3D"
                        : "Apply Node & Inject 3D Mesh"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onGenerateImagesFromAgent(msg.proposedNode!.refinedPrompt)
                    }
                    className="w-full py-1.5 px-2.5 rounded bg-slate-900 border border-slate-700 text-[11px] text-slate-200 hover:border-amber-500 transition-colors"
                  >
                    {lang === "ar"
                      ? "توليد حزمة صور على اللوحة"
                      : "Generate Concept Images on Canvas"}
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="p-3 rounded-lg bg-[#151B28] border border-slate-800 text-xs text-slate-400">
            {lang === "ar"
              ? "جارٍ فحص المنظور الثلاثي وتشغيل أدوات MCP..."
              : "Inspecting 3D viewport and executing MCP tools..."}
          </div>
        )}

        {error && (
          <div className="p-3 rounded-lg bg-red-950/50 border border-red-800/60 text-xs text-red-200">
            {error}
          </div>
        )}
      </div>

      {/* Quick Prompts */}
      <div className="px-4 py-2 border-t border-slate-800/80 flex flex-col gap-1.5">
        {quickPrompts.map((qp) => (
          <button
            key={qp}
            type="button"
            onClick={() => onSendPrompt(qp, attachVision)}
            className="text-start text-[11px] text-slate-400 hover:text-amber-300 truncate transition-colors"
          >
            → {qp}
          </button>
        ))}
      </div>

      {/* Input Composer */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-slate-800 space-y-2">
        <label className="flex items-center justify-between text-[11px] text-slate-400 cursor-pointer">
          <span className="flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-amber-400" />
            <span>
              {lang === "ar"
                ? "إرفاق لقطة المنظور الثلاثي للوكيل"
                : "Attach Live 3D Viewport Vision"}
            </span>
          </span>
          <input
            type="checkbox"
            checked={attachVision}
            onChange={(e) => setAttachVision(e.target.checked)}
            className="accent-amber-500"
          />
        </label>

        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              lang === "ar"
                ? "اطلب من الوكيل توليد فيديو، إعادة تصميم المنظور، أو بناء مجسم..."
                : "Ask MCP agent to generate video, restyle scene, or build 3D..."
            }
            className="flex-1 bg-slate-900 border border-slate-700 rounded-md px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-3 py-2 rounded-md bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-40 transition-colors"
            aria-label="Send to MCP agent"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
        </>
      )}
    </div>
  );
}
