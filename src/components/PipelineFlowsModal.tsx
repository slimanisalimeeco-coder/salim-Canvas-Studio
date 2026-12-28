import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Clock,
  FileJson,
  GitBranch,
  Layers,
  Play,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Workflow,
  X,
} from "lucide-react";
import { Language } from "../types";
import {
  BUILT_IN_PIPELINE_FLOWS,
  PIPELINE_CATEGORIES,
  PipelineCategory,
  PipelineFlowDef,
  PipelineStageDef,
  STUDIO_META,
  StudioTargetId,
} from "../data/pipelineFlows";

export interface PipelineProgressMap {
  [flowId: string]: string[];
}

interface PipelineFlowsModalProps {
  lang: Language;
  customFlows: PipelineFlowDef[];
  progress: PipelineProgressMap;
  activeFlowId: string | null;
  onClose: () => void;
  onSelectActiveFlow: (flowId: string) => void;
  onToggleStageDone: (flowId: string, stageId: string) => void;
  onResetFlowProgress: (flowId: string) => void;
  onLaunchStudio: (flowId: string, stage: PipelineStageDef) => void;
  onDeployToCanvas: (flow: PipelineFlowDef) => void;
  onSaveCustomFlow: (flow: PipelineFlowDef) => void;
  onDeleteCustomFlow: (flowId: string) => void;
}

const STUDIO_IDS = Object.keys(STUDIO_META) as StudioTargetId[];

function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function PipelineFlowsModal({
  lang,
  customFlows,
  progress,
  activeFlowId,
  onClose,
  onSelectActiveFlow,
  onToggleStageDone,
  onResetFlowProgress,
  onLaunchStudio,
  onDeployToCanvas,
  onSaveCustomFlow,
  onDeleteCustomFlow,
}: PipelineFlowsModalProps) {
  const isAr = lang === "ar";
  const allFlows = useMemo(
    () => [...customFlows, ...BUILT_IN_PIPELINE_FLOWS],
    [customFlows]
  );

  const [category, setCategory] = useState<PipelineCategory | "all">("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>(
    activeFlowId && allFlows.some((f) => f.id === activeFlowId)
      ? activeFlowId
      : BUILT_IN_PIPELINE_FLOWS[0].id
  );
  const [isBuilding, setIsBuilding] = useState(false);

  // Custom Flow Builder state
  const [newName, setNewName] = useState("");
  const [newOutput, setNewOutput] = useState("");
  const [newCategory, setNewCategory] = useState<PipelineCategory>("film_aaa");
  const [newStages, setNewStages] = useState<PipelineStageDef[]>([
    {
      id: "cst-1",
      studio: "procedural_city",
      titleEn: "Generate City",
      titleAr: "توليد المدينة",
      goalEn: "Build layout and export OBJ.",
      goalAr: "إنشاء التخطيط وتصدير المجسم.",
      deliverableEn: "City OBJ",
      deliverableAr: "مجسم مدينة",
      estMinutes: 3,
    },
    {
      id: "cst-2",
      studio: "megalights",
      titleEn: "Light Scene",
      titleAr: "إضاءة المشهد",
      goalEn: "Stage overlapping lights.",
      goalAr: "ضبط الإضاءة المتداخلة.",
      deliverableEn: "Lit Shot",
      deliverableAr: "لقطة مضاءة",
      estMinutes: 2,
    },
  ]);

  const filteredFlows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allFlows.filter((f) => {
      if (category !== "all" && f.category !== category) return false;
      if (!q) return true;
      return (
        f.nameEn.toLowerCase().includes(q) ||
        f.nameAr.toLowerCase().includes(q) ||
        f.summaryEn.toLowerCase().includes(q) ||
        f.summaryAr.toLowerCase().includes(q) ||
        f.stages.some((st) => {
          const m = STUDIO_META[st.studio];
          return m.en.toLowerCase().includes(q) || m.ar.toLowerCase().includes(q);
        })
      );
    });
  }, [allFlows, category, search]);

  const selectedFlow = useMemo(
    () => allFlows.find((f) => f.id === selectedId) ?? filteredFlows[0] ?? allFlows[0],
    [allFlows, selectedId, filteredFlows]
  );

  const completedSet = new Set(progress[selectedFlow?.id ?? ""] ?? []);
  const completedCount = selectedFlow
    ? selectedFlow.stages.filter((s) => completedSet.has(s.id)).length
    : 0;
  const pctDone = selectedFlow
    ? Math.round((completedCount / Math.max(1, selectedFlow.stages.length)) * 100)
    : 0;
  const totalMinutes = selectedFlow
    ? selectedFlow.stages.reduce((acc, s) => acc + s.estMinutes, 0)
    : 0;

  const handleAddStage = (studio: StudioTargetId) => {
    const meta = STUDIO_META[studio];
    setNewStages((prev) => [
      ...prev,
      {
        id: `cst-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        studio,
        titleEn: meta.en,
        titleAr: meta.ar,
        goalEn: `Process asset inside ${meta.en}.`,
        goalAr: `تجهيز العمل داخل ${meta.ar}.`,
        deliverableEn: `${meta.en} Output`,
        deliverableAr: `مخرج ${meta.ar}`,
        estMinutes: 3,
      },
    ]);
  };

  const handleMoveStage = (index: number, delta: -1 | 1) => {
    setNewStages((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const handleSaveBuilder = () => {
    const trimmed = newName.trim();
    if (!trimmed || newStages.length < 2) return;
    const id = `custom-flow-${Date.now()}`;
    const flow: PipelineFlowDef = {
      id,
      nameEn: trimmed,
      nameAr: trimmed,
      category: newCategory,
      summaryEn: `Custom cross-studio pipeline connecting ${newStages
        .map((s) => STUDIO_META[s.studio].en)
        .join(" → ")}.`,
      summaryAr: `مسار عمل مخصص يربط بين ${newStages
        .map((s) => STUDIO_META[s.studio].ar)
        .join(" ← ")}.`,
      outputEn: newOutput.trim() || "Combined Master Output",
      outputAr: newOutput.trim() || "مخرج نهائي مدمج",
      accent: "from-indigo-500/30 via-cyan-500/20 to-amber-500/30",
      isCustom: true,
      stages: newStages,
    };
    onSaveCustomFlow(flow);
    setSelectedId(id);
    onSelectActiveFlow(id);
    setIsBuilding(false);
    setNewName("");
    setNewOutput("");
  };

  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-5"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="w-full max-w-[1460px] h-[92vh] bg-[#0D111A] border border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header */}
        <header className="h-14 px-4 border-b border-slate-800 bg-[#111622] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/40 flex items-center justify-center shrink-0">
              <Workflow className="w-4 h-4 text-amber-400" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-white truncate">
                {isAr
                  ? "مركز مسارات العمل المتكاملة (Pipeline Flows)"
                  : "Cross-Studio Pipeline Flows Hub"}
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                {isAr
                  ? "اربط جميع استوديوهات التطبيق في سلاسل إنتاج متكاملة • تشغيل مباشر • نشر على اللوحة الرئيسية"
                  : "Chain every studio into end-to-end production pipelines • Direct Launch • One-Click Canvas Deploy"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsBuilding((b) => !b)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                isBuilding
                  ? "bg-amber-500/20 border-amber-400 text-amber-200"
                  : "bg-slate-900 border-amber-500/40 text-amber-200 hover:border-amber-400"
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isBuilding ? (isAr ? "العودة للمسارات" : "Back to Library") : isAr ? "مسار مخصص" : "New Flow"}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md bg-slate-900 border border-slate-700 text-slate-400 hover:text-white hover:border-slate-500 transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
          {/* Left Pipeline Library */}
          <aside className="w-full lg:w-80 border-b lg:border-b-0 lg:border-e border-slate-800 bg-[#111622] p-3 flex flex-col gap-3 shrink-0 min-h-0 max-h-60 lg:max-h-none">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute top-2.5 start-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isAr ? "ابحث في المسارات أو الأدوات..." : "Search flows or studios..."}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg ps-8 pe-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/60"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              {PIPELINE_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`px-2 py-1 rounded text-[10px] border transition-colors ${
                    category === cat.id
                      ? "bg-amber-500/20 border-amber-400/70 text-amber-200 font-medium"
                      : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  {isAr ? cat.ar : cat.en}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 pe-0.5">
              {filteredFlows.map((flow) => {
                const done = (progress[flow.id] ?? []).filter((id) =>
                  flow.stages.some((s) => s.id === id)
                ).length;
                const active = !isBuilding && selectedFlow?.id === flow.id;
                return (
                  <button
                    key={flow.id}
                    type="button"
                    onClick={() => {
                      setIsBuilding(false);
                      setSelectedId(flow.id);
                      onSelectActiveFlow(flow.id);
                    }}
                    className={`w-full text-start p-2.5 rounded-lg border transition-all ${
                      active
                        ? "bg-amber-500/12 border-amber-400/60 shadow-sm"
                        : "bg-slate-900/70 border-slate-800 hover:border-slate-600"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-white leading-snug">
                        {isAr ? flow.nameAr : flow.nameEn}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 shrink-0">
                        {done}/{flow.stages.length}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {flow.stages.map((st) => {
                        const meta = STUDIO_META[st.studio];
                        return (
                          <span
                            key={st.id}
                            className={`text-[9px] px-1.5 py-0.5 rounded ${meta.badgeClass}`}
                          >
                            {isAr ? meta.ar : meta.en}
                          </span>
                        );
                      })}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Main Area: Either Custom Builder OR Active Pipeline Flow Runner */}
          <main className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-5 bg-[#090d16]">
            {isBuilding ? (
              <div className="max-w-4xl mx-auto space-y-4">
                <div className="rounded-xl bg-[#111622] border border-slate-800 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>{isAr ? "مصمم مسارات العمل المخصصة" : "Custom Pipeline Builder"}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">
                        {isAr ? "اسم المسار" : "Pipeline Name"}
                      </label>
                      <input
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder={isAr ? "مثال: إعلان لعبة سباق" : "e.g. Sci-Fi Race Trailer"}
                        className="w-full bg-slate-900 border border-slate-700 rounded-md px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">
                        {isAr ? "المخرج النهائي" : "Final Deliverable"}
                      </label>
                      <input
                        type="text"
                        value={newOutput}
                        onChange={(e) => setNewOutput(e.target.value)}
                        placeholder={isAr ? "مثال: فيديو + لعبة" : "e.g. Game + Promo Reel"}
                        className="w-full bg-slate-900 border border-slate-700 rounded-md px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">
                        {isAr ? "التصنيف" : "Category"}
                      </label>
                      <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value as PipelineCategory)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                      >
                        {PIPELINE_CATEGORIES.filter((c) => c.id !== "all").map((c) => (
                          <option key={c.id} value={c.id}>
                            {isAr ? c.ar : c.en}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Add Studio Stage Chips */}
                <div className="rounded-xl bg-[#111622] border border-slate-800 p-4 space-y-2.5">
                  <div className="text-xs font-semibold text-slate-200">
                    {isAr ? "اضغط لإضافة مرحلة من استوديوهات التطبيق:" : "Click to append any studio stage:"}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {STUDIO_IDS.map((sid) => {
                      const m = STUDIO_META[sid];
                      return (
                        <button
                          key={sid}
                          type="button"
                          onClick={() => handleAddStage(sid)}
                          className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] border hover:brightness-125 transition-all ${m.colorClass}`}
                        >
                          <Plus className="w-3 h-3" />
                          <span>{isAr ? m.ar : m.en}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Stage Chain Editor */}
                <div className="space-y-2">
                  {newStages.map((st, idx) => {
                    const meta = STUDIO_META[st.studio];
                    return (
                      <div
                        key={st.id}
                        className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 rounded-lg bg-[#111622] border border-slate-800 p-3"
                      >
                        <span className="w-6 h-6 rounded-full bg-slate-800 text-xs font-mono flex items-center justify-center text-amber-300 shrink-0">
                          {idx + 1}
                        </span>
                        <span className={`text-[10px] px-2 py-1 rounded shrink-0 ${meta.badgeClass}`}>
                          {isAr ? meta.ar : meta.en}
                        </span>
                        <input
                          type="text"
                          value={isAr ? st.titleAr : st.titleEn}
                          onChange={(e) => {
                            const val = e.target.value;
                            setNewStages((prev) =>
                              prev.map((x, i) =>
                                i === idx ? { ...x, titleEn: val, titleAr: val } : x
                              )
                            );
                          }}
                          className="flex-1 min-w-[140px] bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={isAr ? st.deliverableAr : st.deliverableEn}
                          onChange={(e) => {
                            const val = e.target.value;
                            setNewStages((prev) =>
                              prev.map((x, i) =>
                                i === idx ? { ...x, deliverableEn: val, deliverableAr: val } : x
                              )
                            );
                          }}
                          placeholder={isAr ? "المخرج" : "Output"}
                          className="w-36 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-[11px] text-cyan-200"
                        />
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleMoveStage(idx, -1)}
                            disabled={idx === 0}
                            className="p-1 rounded bg-slate-800 text-slate-300 hover:text-white disabled:opacity-30"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveStage(idx, 1)}
                            disabled={idx === newStages.length - 1}
                            className="p-1 rounded bg-slate-800 text-slate-300 hover:text-white disabled:opacity-30"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setNewStages((prev) => prev.filter((_, i) => i !== idx))
                            }
                            disabled={newStages.length <= 2}
                            className="p-1 rounded bg-slate-800 text-red-400 hover:text-red-300 disabled:opacity-30"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsBuilding(false)}
                    className="px-4 py-2 rounded-md text-xs bg-slate-800 border border-slate-700 text-slate-300 hover:text-white"
                  >
                    {isAr ? "إلغاء" : "Cancel"}
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveBuilder}
                    disabled={!newName.trim() || newStages.length < 2}
                    className="px-4 py-2 rounded-md text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 disabled:opacity-40 transition-colors"
                  >
                    {isAr ? "حفظ المسار المخصص" : "Save Custom Flow"}
                  </button>
                </div>
              </div>
            ) : selectedFlow ? (
              <div className="space-y-5">
                {/* Selected Pipeline Hero Banner */}
                <div
                  className={`rounded-xl border border-slate-700/80 bg-gradient-to-r ${selectedFlow.accent} p-4 sm:p-5`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1.5 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-black/40 border border-white/15 text-amber-300">
                          <Layers className="w-3 h-3" />
                          {selectedFlow.stages.length} {isAr ? "مراحل مترابطة" : "connected stages"}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-black/40 border border-white/15 text-cyan-200">
                          <Clock className="w-3 h-3" />~{totalMinutes} {isAr ? "دقيقة" : "min"}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-black/40 border border-white/15 text-emerald-300">
                          {isAr ? selectedFlow.outputAr : selectedFlow.outputEn}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-white">
                        {isAr ? selectedFlow.nameAr : selectedFlow.nameEn}
                      </h3>
                      <p className="text-xs text-slate-200/90 leading-relaxed">
                        {isAr ? selectedFlow.summaryAr : selectedFlow.summaryEn}
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onDeployToCanvas(selectedFlow)}
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg transition-colors"
                      >
                        <GitBranch className="w-3.5 h-3.5" />
                        <span>{isAr ? "نشر المسار في اللوحة" : "Deploy to Canvas"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadJson(`${selectedFlow.id}_pipeline.json`, selectedFlow)
                        }
                        className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs bg-slate-900/90 border border-slate-700 text-slate-200 hover:text-white hover:border-slate-500 transition-colors"
                      >
                        <FileJson className="w-3.5 h-3.5 text-amber-400" />
                        <span>JSON</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onResetFlowProgress(selectedFlow.id)}
                        className="p-2 rounded-lg bg-slate-900/90 border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 transition-colors"
                        title={isAr ? "إعادة تعيين التقدم" : "Reset progress"}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                      {selectedFlow.isCustom && (
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteCustomFlow(selectedFlow.id);
                            setSelectedId(BUILT_IN_PIPELINE_FLOWS[0].id);
                          }}
                          className="p-2 rounded-lg bg-slate-900/90 border border-red-500/40 text-red-400 hover:text-red-300 transition-colors"
                          title={isAr ? "حذف المسار" : "Delete flow"}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Completion Progress Bar */}
                  <div className="mt-4 space-y-1">
                    <div className="flex justify-between text-[11px] font-mono text-slate-200">
                      <span>{isAr ? "نسبة الإنجاز" : "Pipeline Progress"}</span>
                      <span>
                        {completedCount}/{selectedFlow.stages.length} ({pctDone}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-black/40 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-amber-400 transition-all duration-300"
                        style={{ width: `${pctDone}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Connected Visual Flow Diagram */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>
                      {isAr
                        ? "اضغط على أي مرحلة لفتح الاستوديو مباشرة وإنجازها بالترتيب:"
                        : "Click any stage to launch its studio directly and pass outputs forward:"}
                    </span>
                  </div>

                  <div className="flex flex-col xl:flex-row xl:items-stretch gap-3 overflow-x-auto pb-2">
                    {selectedFlow.stages.map((stage, idx) => {
                      const meta = STUDIO_META[stage.studio];
                      const done = completedSet.has(stage.id);
                      const isNext =
                        !done &&
                        selectedFlow.stages
                          .slice(0, idx)
                          .every((prev) => completedSet.has(prev.id));

                      return (
                        <div key={stage.id} className="flex flex-col xl:flex-row items-center gap-2.5 flex-1 min-w-[215px]">
                          <div
                            className={`w-full h-full rounded-xl border p-3.5 flex flex-col justify-between gap-3 transition-all ${
                              done
                                ? "bg-emerald-500/10 border-emerald-500/50"
                                : isNext
                                ? "bg-[#141c2c] border-amber-400/75 shadow-[0_0_24px_-10px_rgba(245,158,11,0.5)]"
                                : "bg-[#111622] border-slate-800 hover:border-slate-600"
                            }`}
                          >
                            <div className="space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`w-6 h-6 rounded-full text-[11px] font-mono font-bold flex items-center justify-center shrink-0 ${
                                    done
                                      ? "bg-emerald-500 text-slate-950"
                                      : isNext
                                      ? "bg-amber-400 text-slate-950"
                                      : "bg-slate-800 text-slate-300"
                                  }`}
                                >
                                  {idx + 1}
                                </span>
                                <span className={`text-[10px] font-medium px-2 py-0.5 rounded ${meta.badgeClass}`}>
                                  {isAr ? meta.ar : meta.en}
                                </span>
                              </div>

                              <div>
                                <h4 className="text-xs font-semibold text-white leading-snug">
                                  {isAr ? stage.titleAr : stage.titleEn}
                                </h4>
                                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                                  {isAr ? stage.goalAr : stage.goalEn}
                                </p>
                              </div>
                            </div>

                            <div className="space-y-2 pt-2 border-t border-slate-800/80">
                              <div className="flex items-center justify-between text-[10px] font-mono">
                                <span className="text-slate-400 truncate">
                                  → {isAr ? stage.deliverableAr : stage.deliverableEn}
                                </span>
                                <span className="text-slate-500 shrink-0">{stage.estMinutes}m</span>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => onLaunchStudio(selectedFlow.id, stage)}
                                  className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-md text-[11px] font-medium transition-colors ${
                                    isNext
                                      ? "bg-amber-500 hover:bg-amber-400 text-slate-950"
                                      : "bg-slate-800 hover:bg-slate-700 text-white"
                                  }`}
                                >
                                  <Play className="w-3 h-3" />
                                  <span>{isAr ? "فتح الأداة" : "Open"}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onToggleStageDone(selectedFlow.id, stage.id)}
                                  className={`px-2 py-1.5 rounded-md border text-[11px] transition-colors ${
                                    done
                                      ? "bg-emerald-500/20 border-emerald-400/70 text-emerald-300"
                                      : "bg-slate-900 border-slate-700 text-slate-400 hover:text-white"
                                  }`}
                                  title={isAr ? "تحديد كمكتملة" : "Mark complete"}
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>

                          {idx < selectedFlow.stages.length - 1 && (
                            <ArrowIcon className="w-4 h-4 text-slate-600 shrink-0 rotate-90 xl:rotate-0" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}
          </main>
        </div>
      </div>
    </div>
  );
}
