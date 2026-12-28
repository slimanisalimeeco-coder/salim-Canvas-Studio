import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  Cpu,
  Download,
  GitBranch,
  GitCommitHorizontal,
  History,
  Play,
  RotateCcw,
  Terminal,
  Trash2,
  Wind,
  X,
} from "lucide-react";
import {
  CanvasNode,
  GraphEdge,
  Language,
  LoreCommit,
  LoreDiffSummary,
  MeshSpec,
  NaniteCullMode,
  ProjectAsset,
} from "../types";

export interface ScriptExecutionResult {
  ok: boolean;
  summary: string;
}

interface UE59ToolsModalProps {
  lang: Language;
  nodes: CanvasNode[];
  edges: GraphEdge[];
  assets: ProjectAsset[];
  activeMeshes: MeshSpec[];
  loreBranch: string;
  loreBranches: string[];
  loreCommits: LoreCommit[];
  onClose: () => void;
  onSelectBranch: (branch: string) => void;
  onCreateBranch: (name: string) => void;
  onCommitLore: (message: string) => void;
  onCheckoutCommit: (commitId: string) => void;
  onDeleteCommit: (commitId: string) => void;
  onRunScriptCommand: (line: string) => ScriptExecutionResult;
}

type ModalTab = "lore" | "webgpu" | "script";

function computeDiff(
  commit: LoreCommit,
  currentNodes: CanvasNode[],
  currentEdges: GraphEdge[]
): LoreDiffSummary {
  const commitIds = new Set(commit.nodes.map((n) => n.id));
  const currentIds = new Set(currentNodes.map((n) => n.id));
  let addedNodes = 0;
  let removedNodes = 0;
  currentIds.forEach((id) => {
    if (!commitIds.has(id)) addedNodes += 1;
  });
  commitIds.forEach((id) => {
    if (!currentIds.has(id)) removedNodes += 1;
  });
  return {
    addedNodes,
    removedNodes,
    edgeDelta: currentEdges.length - commit.edges.length,
  };
}

function buildStandaloneViewerHtml(
  title: string,
  meshes: MeshSpec[],
  options: { enableWind: boolean; enableNanite: boolean; enableLumenCache: boolean }
): string {
  const serialized = JSON.stringify(meshes).replace(/</g, "\\u003c");
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} · WebGPU/WebGL Export</title>
  <style>
    body { margin: 0; background: #090c12; color: #e2e8f0; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; overflow: hidden; }
    #hud { position: fixed; bottom: 16px; left: 16px; right: 16px; display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; border-radius: 8px; background: rgba(9,12,18,0.78); border: 1px solid #1e293b; font-size: 12px; }
    button { background: #f59e0b; color: #090c12; border: none; border-radius: 6px; padding: 6px 12px; font-weight: 700; cursor: pointer; }
  </style>
</head>
<body>
  <div id="hud">
    <span>${title} · Wasm/WebGPU Package · Wind: ${options.enableWind ? "ON" : "OFF"} · Nanite: ${options.enableNanite ? "Complex" : "Simple"}</span>
    <button id="blast">Trigger Wind Blast</button>
  </div>
  <script type="module">
    import * as THREE from "https://esm.sh/three@0.175.0";
    const meshes = ${serialized};
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0b0f17");
    scene.fog = new THREE.FogExp2("#0b0f17", 0.04);
    const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 120);
    camera.position.set(6, 4, 8);
    camera.lookAt(0, 1.2, 0);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(innerWidth, innerHeight);
    document.body.appendChild(renderer.domElement);
    scene.add(new THREE.HemisphereLight("#cbd5e1", "#0f172a", ${options.enableLumenCache ? "0.95" : "0.6"}));
    const key = new THREE.DirectionalLight("#fde68a", 2.1);
    key.position.set(6, 10, 5);
    scene.add(key);
    scene.add(new THREE.GridHelper(18, 24, 0x334155, 0x1e293b));
    const root = new THREE.Group();
    meshes.forEach((m, idx) => {
      const geo = new THREE.OctahedronGeometry((m.scale || 1) * 0.9, 1);
      const mat = new THREE.MeshStandardMaterial({ color: m.primaryColor || "#475569", roughness: m.roughness ?? 0.4, metalness: m.metalness ?? 0.5 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set((idx - (meshes.length - 1) / 2) * 3, 1.2, 0);
      root.add(mesh);
    });
    scene.add(root);
    let blast = 0;
    document.getElementById("blast").onclick = () => { blast = 1.4; };
    const bladeGeo = new THREE.ConeGeometry(0.06, 0.9, 4);
    bladeGeo.translate(0, 0.45, 0);
    const bladeMat = new THREE.MeshStandardMaterial({ color: "#34d399", roughness: 0.75 });
    const count = 220;
    const inst = new THREE.InstancedMesh(bladeGeo, bladeMat, count);
    const seeds = Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + (i % 7) * 0.21;
      const r = 2.8 + (i % 13) * 0.36;
      return { x: Math.cos(a) * r, z: Math.sin(a) * r, p: i * 0.37 };
    });
    scene.add(inst);
    const dummy = new THREE.Object3D();
    const clock = new THREE.Clock();
    function tick() {
      requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      blast *= 0.95;
      root.rotation.y += 0.003;
      if (${options.enableWind ? "true" : "false"}) {
        for (let i = 0; i < count; i++) {
          const s = seeds[i];
          dummy.position.set(s.x, 0, s.z);
          dummy.rotation.set(0.15 + Math.sin(t * 2 + s.p) * 0.25 + blast * 0.5, 0, Math.cos(t * 1.4 + s.p) * 0.2);
          dummy.updateMatrix();
          inst.setMatrixAt(i, dummy.matrix);
        }
        inst.instanceMatrix.needsUpdate = true;
      }
      renderer.render(scene, camera);
    }
    tick();
    addEventListener("resize", () => {
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(innerWidth, innerHeight);
    });
  </script>
</body>
</html>`;
}

const DEFAULT_SCRIPT = `# UE 5.9 Automation Console (Python-style bindings)
viewport.set_wind(enabled=true, strength=1.8, direction=45)
viewport.wind_blast()
nanite.set_mode(complex)
lumen.world_cache(true)
canvas.auto_layout()`;

export function UE59ToolsModal({
  lang,
  nodes,
  edges,
  assets,
  activeMeshes,
  loreBranch,
  loreBranches,
  loreCommits,
  onClose,
  onSelectBranch,
  onCreateBranch,
  onCommitLore,
  onCheckoutCommit,
  onDeleteCommit,
  onRunScriptCommand,
}: UE59ToolsModalProps) {
  const [tab, setTab] = useState<ModalTab>("lore");
  const [commitMessage, setCommitMessage] = useState("");
  const [newBranchName, setNewBranchName] = useState("");
  const [copiedCmd, setCopiedCmd] = useState(false);

  // WebGPU probe state
  const [webgpuStatus, setWebgpuStatus] = useState<{
    checked: boolean;
    supported: boolean;
    adapterLabel: string;
  }>({ checked: false, supported: false, adapterLabel: "" });
  const [exportOptions, setExportOptions] = useState({
    release: true,
    enableWind: true,
    enableNanite: true,
    enableLumenCache: true,
    inlineAssets: true,
  });

  // Script console state
  const [scriptText, setScriptText] = useState(DEFAULT_SCRIPT);
  const [scriptLogs, setScriptLogs] = useState<
    Array<{ id: string; line: string; ok: boolean; summary: string }>
  >([]);

  useEffect(() => {
    let active = true;
    const probe = async () => {
      const nav = navigator as Navigator & {
        gpu?: {
          requestAdapter: () => Promise<{ name?: string; info?: { vendor?: string; architecture?: string } } | null>;
        };
      };
      if (!nav.gpu) {
        if (active) {
          setWebgpuStatus({
            checked: true,
            supported: false,
            adapterLabel:
              lang === "ar"
                ? "WebGPU غير متوفر في هذا المتصفح (يعمل التصدير بوضع WebGL البديل)"
                : "WebGPU unavailable in this browser (WebGL fallback ready)",
          });
        }
        return;
      }
      try {
        const adapter = (await nav.gpu.requestAdapter()) as {
          name?: string;
          info?: { vendor?: string; architecture?: string };
        } | null;
        if (!active) return;
        if (adapter) {
          const info = adapter.info;
          const label =
            adapter.name ||
            [info?.vendor, info?.architecture].filter(Boolean).join(" · ") ||
            "Hardware WebGPU Adapter";
          setWebgpuStatus({ checked: true, supported: true, adapterLabel: label });
        } else {
          setWebgpuStatus({
            checked: true,
            supported: false,
            adapterLabel:
              lang === "ar"
                ? "تم العثور على واجهة WebGPU لكن لا يوجد محول نشط"
                : "navigator.gpu present, no active adapter returned",
          });
        }
      } catch {
        if (active) {
          setWebgpuStatus({
            checked: true,
            supported: false,
            adapterLabel:
              lang === "ar" ? "تعذر فحص محول WebGPU" : "WebGPU adapter probe blocked",
          });
        }
      }
    };
    probe();
    return () => {
      active = false;
    };
  }, [lang]);

  const branchCommits = useMemo(
    () =>
      loreCommits
        .filter((c) => c.branch === loreBranch)
        .slice()
        .reverse(),
    [loreCommits, loreBranch]
  );

  const cargoBuildCommand = useMemo(() => {
    const flags = ["--target wasm32-unknown-unknown", "--features webgpu"];
    if (exportOptions.release) flags.push("--release");
    if (exportOptions.enableWind) flags.push("--features dynamic-wind");
    return `cargo build ${flags.join(" ")}`;
  }, [exportOptions]);

  const handleCopyBuildCommand = async () => {
    try {
      await navigator.clipboard.writeText(cargoBuildCommand);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleExportHtmlViewer = () => {
    const html = buildStandaloneViewerHtml("RustCanvas UE 5.9", activeMeshes, {
      enableWind: exportOptions.enableWind,
      enableNanite: exportOptions.enableNanite,
      enableLumenCache: exportOptions.enableLumenCache,
    });
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rustcanvas_ue59_webgpu_${Date.now()}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportWasmManifest = () => {
    const manifest = {
      engine: "RustCanvas UE 5.9 Target",
      target: "wasm32-unknown-unknown",
      buildCommand: cargoBuildCommand,
      webgpuAdapter: webgpuStatus,
      options: exportOptions,
      sceneStats: {
        nodes: nodes.length,
        edges: edges.length,
        assets: assets.length,
        activeMeshes: activeMeshes.length,
        loreBranch,
      },
      generatedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(manifest, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rustcanvas_webgpu_manifest_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const executeScriptText = (text: string) => {
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#") && !l.startsWith("//"));
    if (lines.length === 0) return;

    const newEntries = lines.map((line, idx) => {
      const result = onRunScriptCommand(line);
      return {
        id: `log-${Date.now()}-${idx}`,
        line,
        ok: result.ok,
        summary: result.summary,
      };
    });
    setScriptLogs((prev) => [...newEntries.reverse(), ...prev].slice(0, 40));
  };

  const quickPresets: Array<{ label: string; cmd: string }> = [
    {
      label: lang === "ar" ? "عاصفة رياح + صدمة" : "Storm Blast",
      cmd: "viewport.set_wind(enabled=true, strength=2.6, direction=120)\nviewport.wind_blast()",
    },
    {
      label: lang === "ar" ? "ترتيب اللوحة وحفظ Lore" : "Auto-Layout & Commit",
      cmd: 'canvas.auto_layout()\nlore.commit("Auto-arranged UE 5.9 graph")',
    },
    {
      label: lang === "ar" ? "تبديل Nanite إلى Complex" : "Nanite Complex",
      cmd: "nanite.set_mode(complex)",
    },
    {
      label: lang === "ar" ? "تبديل Nanite إلى Simple" : "Nanite Simple",
      cmd: "nanite.set_mode(simple)",
    },
    {
      label: lang === "ar" ? "تفعيل Lumen Cache" : "Lumen Cache ON",
      cmd: "lumen.world_cache(true)\nmegalights.set(true)",
    },
    {
      label: lang === "ar" ? "فحص كاميرا MCP" : "MCP Camera Check",
      cmd: "mcp.exec(InspectViewport)",
    },
  ];

  const handleCreateBranch = () => {
    const clean = newBranchName.trim().replace(/\s+/g, "-");
    if (!clean) return;
    onCreateBranch(clean);
    setNewBranchName("");
  };

  const handleCommit = () => {
    const msg =
      commitMessage.trim() ||
      (lang === "ar"
        ? `لقطة ${nodes.length} عقد · ${edges.length} رابط`
        : `Snapshot ${nodes.length} nodes · ${edges.length} edges`);
    onCommitLore(msg);
    setCommitMessage("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-xl bg-[#111622] border border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-800 bg-[#0D111A]">
          <div className="flex items-center gap-2.5 min-w-0">
            <Cpu className="w-4 h-4 text-amber-400 shrink-0" />
            <h2 className="text-sm font-semibold text-slate-100 truncate">
              {lang === "ar"
                ? "أدوات UE 5.9 · Lore · WebGPU · الأتمتة"
                : "UE 5.9 Suite · Lore VC · WebGPU Packager · Automation"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close UE 5.9 tools modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 px-5 py-2 border-b border-slate-800/80 bg-[#0F141F] overflow-x-auto">
          {[
            {
              id: "lore" as const,
              icon: GitBranch,
              label: lang === "ar" ? "إدارة الإصدارات Lore" : "Lore Version Control",
            },
            {
              id: "webgpu" as const,
              icon: Download,
              label: lang === "ar" ? "تصدير WebGPU / Wasm" : "WebGPU / Wasm Export",
            },
            {
              id: "script" as const,
              icon: Terminal,
              label: lang === "ar" ? "وحدة أوامر الأتمتة" : "Automation Script Console",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                  tab === item.id
                    ? "bg-amber-500/15 border-amber-500/45 text-amber-200"
                    : "bg-transparent border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-5">
          {tab === "lore" && (
            <div className="space-y-4">
              {/* Branch bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg bg-[#0D111A] border border-slate-800">
                <div className="flex items-center gap-2">
                  <GitBranch className="w-4 h-4 text-cyan-400" />
                  <select
                    value={loreBranch}
                    onChange={(e) => onSelectBranch(e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs font-mono text-slate-100 focus:outline-none focus:border-amber-500"
                  >
                    {loreBranches.map((br) => (
                      <option key={br} value={br}>
                        {br}
                      </option>
                    ))}
                  </select>
                  <span className="text-[11px] font-mono text-slate-400">
                    {nodes.length} nodes · {edges.length} edges · {assets.length} assets
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={newBranchName}
                    onChange={(e) => setNewBranchName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleCreateBranch()}
                    placeholder={lang === "ar" ? "اسم فرع جديد..." : "New branch name..."}
                    className="bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 w-44"
                  />
                  <button
                    type="button"
                    onClick={handleCreateBranch}
                    className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-800 border border-slate-700 text-cyan-300 hover:border-cyan-400 transition-colors whitespace-nowrap"
                  >
                    {lang === "ar" ? "إنشاء فرع" : "Create Branch"}
                  </button>
                </div>
              </div>

              {/* Commit input */}
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={commitMessage}
                  onChange={(e) => setCommitMessage(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleCommit()}
                  placeholder={
                    lang === "ar"
                      ? "رسالة اللقطة (مثال: ضبط الرياح الديناميكية وإضاءة Lumen)..."
                      : "Commit message (e.g., tuned Dynamic Wind & Lumen cache)..."
                  }
                  className="flex-1 min-w-[220px] bg-slate-950 border border-slate-700 rounded-md px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
                <button
                  type="button"
                  onClick={handleCommit}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
                >
                  <GitCommitHorizontal className="w-4 h-4" />
                  <span>{lang === "ar" ? "حفظ لقطة Lore" : "Commit Snapshot"}</span>
                </button>
              </div>

              {/* Commit History */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                  <History className="w-3.5 h-3.5" />
                  <span>
                    {lang === "ar"
                      ? `السجل (${branchCommits.length})`
                      : `Commit History (${branchCommits.length})`}
                  </span>
                </div>

                {branchCommits.length === 0 ? (
                  <div className="p-6 text-center rounded-lg border border-dashed border-slate-800 text-xs text-slate-500">
                    {lang === "ar"
                      ? "لا توجد لقطات بعد في هذا الفرع. احفظ أول لقطة لاستعادة اللوحة لاحقاً."
                      : "No commits on this branch yet. Save your first snapshot to enable diff and rollback."}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {branchCommits.map((commit) => {
                      const diff = computeDiff(commit, nodes, edges);
                      const isClean =
                        diff.addedNodes === 0 &&
                        diff.removedNodes === 0 &&
                        diff.edgeDelta === 0;
                      return (
                        <div
                          key={commit.id}
                          className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg bg-[#0D111A] border border-slate-800/90 hover:border-slate-700 transition-colors"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2 text-xs font-medium text-slate-100">
                              <span className="font-mono text-[11px] text-amber-400">
                                {commit.id.slice(-6)}
                              </span>
                              <span className="truncate">{commit.message}</span>
                            </div>
                            <div
                              dir="ltr"
                              className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-400"
                            >
                              <span>{commit.timestamp}</span>
                              <span className="text-slate-700">·</span>
                              <span>
                                {commit.nodes.length} nodes / {commit.edges.length} edges
                              </span>
                              <span className="text-slate-700">·</span>
                              {isClean ? (
                                <span className="text-emerald-400">Synced with HEAD</span>
                              ) : (
                                <span className="text-cyan-300">
                                  +{diff.addedNodes} / -{diff.removedNodes} nodes ·{" "}
                                  {diff.edgeDelta >= 0 ? `+${diff.edgeDelta}` : diff.edgeDelta} edges
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => onCheckoutCommit(commit.id)}
                              className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium rounded-md bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-500 transition-colors"
                            >
                              <RotateCcw className="w-3 h-3 text-amber-400" />
                              <span>{lang === "ar" ? "استعادة" : "Checkout"}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteCommit(commit.id)}
                              className="p-1.5 rounded-md bg-slate-900 border border-slate-800 text-slate-500 hover:text-rose-400 hover:border-rose-500/40 transition-colors"
                              title={lang === "ar" ? "حذف اللقطة" : "Delete commit"}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === "webgpu" && (
            <div className="space-y-4">
              {/* Live adapter probe */}
              <div className="p-3.5 rounded-lg bg-[#0D111A] border border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-slate-100">
                    {lang === "ar"
                      ? "فحص دعم WebGPU في المتصفح"
                      : "Browser WebGPU Adapter Probe"}
                  </div>
                  <div className="text-[11px] font-mono text-slate-400">
                    {webgpuStatus.checked
                      ? webgpuStatus.adapterLabel
                      : lang === "ar"
                      ? "جارٍ الفحص..."
                      : "Probing navigator.gpu..."}
                  </div>
                </div>
                <span
                  className={`text-[11px] font-mono font-semibold ${
                    webgpuStatus.supported ? "text-emerald-400" : "text-amber-300"
                  }`}
                >
                  {webgpuStatus.supported ? "WebGPU Ready" : "WebGL Fallback"}
                </span>
              </div>

              {/* Build options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  {
                    key: "release" as const,
                    label:
                      lang === "ar"
                        ? "بناء إصدار محسّن (--release)"
                        : "Optimized Release Build (--release)",
                  },
                  {
                    key: "enableWind" as const,
                    label:
                      lang === "ar"
                        ? "تضمين فيزياء الرياح الديناميكية"
                        : "Include Dynamic Wind Physics",
                  },
                  {
                    key: "enableNanite" as const,
                    label:
                      lang === "ar"
                        ? "تضمين تقليم Nanite الهرمي"
                        : "Include Nanite Hierarchical Culling",
                  },
                  {
                    key: "enableLumenCache" as const,
                    label:
                      lang === "ar"
                        ? "تفعيل ذاكرة إضاءة Lumen"
                        : "Enable Lumen World Cache Lighting",
                  },
                ].map((opt) => (
                  <label
                    key={opt.key}
                    className="flex items-center gap-2.5 p-3 rounded-lg bg-[#0D111A] border border-slate-800 cursor-pointer hover:border-slate-700"
                  >
                    <input
                      type="checkbox"
                      checked={exportOptions[opt.key]}
                      onChange={(e) =>
                        setExportOptions((prev) => ({
                          ...prev,
                          [opt.key]: e.target.checked,
                        }))
                      }
                      className="accent-amber-500"
                    />
                    <span className="text-xs text-slate-200">{opt.label}</span>
                  </label>
                ))}
              </div>

              {/* Copyable Cargo command */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-mono text-slate-400">
                  {lang === "ar"
                    ? "أمر بناء Rust إلى WebAssembly + WebGPU"
                    : "Rust WebAssembly + WebGPU Build Command"}
                </div>
                <div
                  dir="ltr"
                  className="flex items-center justify-between gap-2 p-3 rounded-lg bg-slate-950 border border-slate-800"
                >
                  <code className="text-xs font-mono text-cyan-300 overflow-x-auto">
                    {cargoBuildCommand}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyBuildCommand}
                    className="flex items-center gap-1 px-2.5 py-1 text-[11px] rounded bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-400 shrink-0"
                  >
                    {copiedCmd ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Export buttons */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleExportHtmlViewer}
                  className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>
                    {lang === "ar"
                      ? "تصدير عارض HTML5 / WebGPU مستقل"
                      : "Export Standalone HTML5 / WebGPU Viewer"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleExportWasmManifest}
                  className="flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-400 transition-colors"
                >
                  <Wind className="w-4 h-4 text-cyan-400" />
                  <span>
                    {lang === "ar" ? "تنزيل ملف إعداد Wasm JSON" : "Download Wasm Manifest JSON"}
                  </span>
                </button>
              </div>
            </div>
          )}

          {tab === "script" && (
            <div className="space-y-4">
              {/* Quick presets */}
              <div className="flex flex-wrap items-center gap-1.5">
                {quickPresets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setScriptText(preset.cmd);
                      executeScriptText(preset.cmd);
                    }}
                    className="px-2.5 py-1.5 text-[11px] rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:border-amber-500/60 hover:text-white transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Editor */}
              <div className="space-y-2">
                <textarea
                  dir="ltr"
                  value={scriptText}
                  onChange={(e) => setScriptText(e.target.value)}
                  rows={6}
                  spellCheck={false}
                  className="w-full p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-cyan-200 focus:outline-none focus:border-amber-500"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[11px] font-mono text-slate-500">
                    Bindings: canvas · viewport · wind · nanite · lumen · megalights · lore · mcp
                  </div>
                  <button
                    type="button"
                    onClick={() => executeScriptText(scriptText)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{lang === "ar" ? "تشغيل السكربت" : "Run Script"}</span>
                  </button>
                </div>
              </div>

              {/* Execution Log */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>{lang === "ar" ? "سجل التنفيذ" : "Execution Log"}</span>
                  {scriptLogs.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setScriptLogs([])}
                      className="text-slate-500 hover:text-slate-300"
                    >
                      {lang === "ar" ? "مسح" : "Clear"}
                    </button>
                  )}
                </div>
                <div
                  dir="ltr"
                  className="max-h-48 overflow-y-auto rounded-lg bg-[#090C12] border border-slate-800 divide-y divide-slate-800/70"
                >
                  {scriptLogs.length === 0 ? (
                    <div className="p-4 text-center text-[11px] font-mono text-slate-500">
                      {lang === "ar"
                        ? "اضغط تشغيل لتنفيذ الأوامر مباشرة على المنظور ولوحة العقد."
                        : "Run commands to control Viewport, Wind, Nanite, Lore, and MCP live."}
                    </div>
                  ) : (
                    scriptLogs.map((entry) => (
                      <div key={entry.id} className="px-3 py-2 text-[11px] font-mono space-y-0.5">
                        <div className={entry.ok ? "text-emerald-300" : "text-rose-300"}>
                          {entry.ok ? "OK" : "ERR"} · {entry.summary}
                        </div>
                        <div className="text-slate-500 truncate">&gt; {entry.line}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function parseNaniteModeArg(raw: string): NaniteCullMode {
  return raw.toLowerCase().includes("simple") ? "simple" : "complex";
}
