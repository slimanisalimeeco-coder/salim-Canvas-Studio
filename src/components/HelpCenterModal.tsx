import { useEffect, useMemo, useState } from "react";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  FlaskConical,
  HelpCircle,
  Lightbulb,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from "lucide-react";
import { Language } from "../types";
import {
  BEGINNER_GLOSSARY,
  HELP_CHAPTERS,
  HelpStudioTarget,
  TRAINING_SIM_MISSIONS,
  WORKED_EXAMPLES,
} from "../data/helpDocs";

type HelpTab = "guide" | "examples" | "simulator" | "glossary";

interface HelpCenterModalProps {
  lang: Language;
  onClose: () => void;
  onOpenStudio: (target: HelpStudioTarget) => void;
}

const SIM_PROGRESS_KEY = "rustcanvas_help_sim_badges_v1";

export function HelpCenterModal({
  lang,
  onClose,
  onOpenStudio,
}: HelpCenterModalProps) {
  const isAr = lang === "ar";
  const [activeTab, setActiveTab] = useState<HelpTab>("guide");
  const [selectedChapterId, setSelectedChapterId] = useState(HELP_CHAPTERS[0].id);
  const [glossarySearch, setGlossarySearch] = useState("");

  // Interactive Training Simulator state
  const [selectedMissionId, setSelectedMissionId] = useState(TRAINING_SIM_MISSIONS[0].id);
  const [stepIdx, setStepIdx] = useState(0);
  const [pickedOptionId, setPickedOptionId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [earnedBadges, setEarnedBadges] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SIM_PROGRESS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(SIM_PROGRESS_KEY, JSON.stringify(earnedBadges));
    } catch {
      // ignore quota errors
    }
  }, [earnedBadges]);

  const chapter = useMemo(
    () => HELP_CHAPTERS.find((c) => c.id === selectedChapterId) ?? HELP_CHAPTERS[0],
    [selectedChapterId]
  );

  const filteredGlossary = useMemo(() => {
    const q = glossarySearch.trim().toLowerCase();
    if (!q) return BEGINNER_GLOSSARY;
    return BEGINNER_GLOSSARY.filter(
      (g) =>
        g.term.toLowerCase().includes(q) ||
        g.simpleEn.toLowerCase().includes(q) ||
        g.simpleAr.toLowerCase().includes(q)
    );
  }, [glossarySearch]);

  const mission = useMemo(
    () => TRAINING_SIM_MISSIONS.find((m) => m.id === selectedMissionId) ?? TRAINING_SIM_MISSIONS[0],
    [selectedMissionId]
  );
  const simStep = mission.steps[stepIdx] ?? mission.steps[0];
  const pickedOption = simStep.options.find((o) => o.id === pickedOptionId) ?? null;
  const missionDone = earnedBadges.includes(mission.id);

  const handleSelectMission = (id: string) => {
    setSelectedMissionId(id);
    setStepIdx(0);
    setPickedOptionId(null);
    setShowHint(false);
  };

  const handleNextSimStep = () => {
    if (!pickedOption?.correct) return;
    if (stepIdx < mission.steps.length - 1) {
      setStepIdx((i) => i + 1);
      setPickedOptionId(null);
      setShowHint(false);
    } else if (!earnedBadges.includes(mission.id)) {
      setEarnedBadges((prev) => [...prev, mission.id]);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-5"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="w-full max-w-[1400px] h-[92vh] bg-[#0D111A] border border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header */}
        <header className="h-14 px-4 border-b border-slate-800 bg-[#111622] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-sky-500/15 border border-sky-500/40 flex items-center justify-center shrink-0">
              <HelpCircle className="w-4 h-4 text-sky-400" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-white truncate">
                {isAr
                  ? "مركز المساعدة المصوّر ومحاكي التدريب للمبتدئين"
                  : "Illustrated Help Center & Beginner Training Simulator"}
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                {isAr
                  ? "دليل استعمال مبسّط من الصفر • أمثلة عملية • محاكاة تفاعلية • قاموس المصطلحات"
                  : "Zero-experience visual handbook • Worked examples • Interactive simulator • Plain-language glossary"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs font-mono">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {earnedBadges.length}/{TRAINING_SIM_MISSIONS.length}{" "}
                {isAr ? "أوسمة" : "Badges"}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md bg-slate-900 border border-slate-700 text-slate-400 hover:text-white"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Sub-Nav Tabs */}
        <nav className="px-4 py-2 border-b border-slate-800 bg-[#0f1420] flex flex-wrap items-center gap-1.5 shrink-0">
          {(
            [
              ["guide", BookOpen, isAr ? "الدليل المصور" : "Illustrated Guide"],
              ["examples", Compass, isAr ? "أمثلة عملية" : "Worked Examples"],
              ["simulator", FlaskConical, isAr ? "محاكاة التدريب" : "Training Simulator"],
              ["glossary", Sparkles, isAr ? "قاموس المبتدئين" : "Simple Glossary"],
            ] as const
          ).map(([id, Icon, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                activeTab === id
                  ? "bg-sky-500/20 border-sky-400 text-white"
                  : "bg-slate-900/70 border-slate-800 text-slate-400 hover:text-white hover:border-slate-600"
              }`}
            >
              <Icon className="w-3.5 h-3.5 text-sky-400" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        {/* Tab Body */}
        <div className="flex-1 min-h-0 flex overflow-hidden">
          {activeTab === "guide" && (
            <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
              {/* Chapter List */}
              <aside className="w-full lg:w-72 border-b lg:border-b-0 lg:border-e border-slate-800 bg-[#111622] p-3 overflow-y-auto space-y-1.5 shrink-0 max-h-48 lg:max-h-none">
                {HELP_CHAPTERS.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedChapterId(ch.id)}
                    className={`w-full text-start p-2.5 rounded-lg border transition-colors ${
                      chapter.id === ch.id
                        ? "bg-sky-500/15 border-sky-400/60 text-white"
                        : "bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    <div className="text-[9px] font-mono text-sky-300 uppercase tracking-wider">
                      {isAr ? ch.badgeAr : ch.badgeEn}
                    </div>
                    <div className="text-xs font-semibold mt-0.5 leading-snug">
                      {isAr ? ch.titleAr : ch.titleEn}
                    </div>
                  </button>
                ))}
              </aside>

              {/* Chapter Content */}
              <main className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 bg-[#090d16]">
                <div className="max-w-4xl mx-auto space-y-5">
                  <div className="rounded-xl overflow-hidden border border-slate-800 bg-[#111622] shadow-lg">
                    <img
                      src={chapter.image}
                      alt={isAr ? chapter.titleAr : chapter.titleEn}
                      className="w-full max-h-[360px] object-cover"
                    />
                  </div>

                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/20 text-sky-300">
                        {isAr ? chapter.badgeAr : chapter.badgeEn}
                      </span>
                      <h3 className="text-xl font-bold text-white mt-1.5">
                        {isAr ? chapter.titleAr : chapter.titleEn}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onOpenStudio(chapter.studioTarget);
                        onClose();
                      }}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors shrink-0"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{isAr ? chapter.buttonAr : chapter.buttonEn}</span>
                    </button>
                  </div>

                  {/* Plain-language Analogy Box */}
                  <div className="rounded-xl bg-amber-500/10 border border-amber-500/35 p-4 flex gap-3">
                    <Lightbulb className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-semibold text-amber-200 mb-1">
                        {isAr ? "ببساطة شديدة (للمبتدئين)" : "Explained Simply"}
                      </div>
                      <p className="text-sm text-amber-50/90 leading-relaxed">
                        {isAr ? chapter.analogyAr : chapter.analogyEn}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed">
                    {isAr ? chapter.whatItDoesAr : chapter.whatItDoesEn}
                  </p>

                  {/* Numbered Step-by-Step */}
                  <div className="rounded-xl bg-[#111622] border border-slate-800 p-4 space-y-3">
                    <h4 className="text-xs font-semibold text-white uppercase tracking-wide">
                      {isAr ? "خطوات الاستخدام بالتفصيل" : "Step-by-Step Instructions"}
                    </h4>
                    <ol className="space-y-2.5">
                      {(isAr ? chapter.stepsAr : chapter.stepsEn).map((st, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-sm text-slate-200">
                          <span className="w-6 h-6 rounded-full bg-sky-500/20 border border-sky-400/50 text-sky-300 text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span className="leading-relaxed">{st}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Beginner Tip */}
                  <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs text-emerald-200">
                    <strong>{isAr ? "نصيحة ذهبية: " : "Pro Tip: "}</strong>
                    {isAr ? chapter.tipAr : chapter.tipEn}
                  </div>
                </div>
              </main>
            </div>
          )}

          {activeTab === "examples" && (
            <main className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 bg-[#090d16]">
              <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4">
                {WORKED_EXAMPLES.map((ex) => (
                  <div
                    key={ex.id}
                    className="rounded-xl bg-[#111622] border border-slate-800 overflow-hidden flex flex-col"
                  >
                    <div className="relative h-44 overflow-hidden">
                      <img
                        src={ex.image}
                        alt={isAr ? ex.titleAr : ex.titleEn}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2.5 start-2.5 flex items-center gap-1.5">
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded bg-black/70 border ${
                            ex.difficulty === "beginner"
                              ? "border-emerald-400 text-emerald-300"
                              : "border-amber-400 text-amber-300"
                          }`}
                        >
                          {ex.difficulty === "beginner"
                            ? isAr
                              ? "مبتدئ"
                              : "Beginner"
                            : isAr
                            ? "متوسط"
                            : "Intermediate"}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/70 border border-slate-600 text-slate-200">
                          {isAr ? ex.timeAr : ex.timeEn}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-white">
                          {isAr ? ex.titleAr : ex.titleEn}
                        </h3>
                        <p className="text-[11px] text-cyan-300 mt-1">
                          {isAr ? "النتيجة: " : "Result: "}
                          {isAr ? ex.resultAr : ex.resultEn}
                        </p>
                      </div>

                      <ol className="space-y-1.5 text-xs text-slate-300 flex-1">
                        {(isAr ? ex.stepsAr : ex.stepsEn).map((st, i) => (
                          <li key={i} className="flex gap-2">
                            <span className="font-mono text-sky-400 shrink-0">{i + 1}.</span>
                            <span>{st}</span>
                          </li>
                        ))}
                      </ol>

                      <button
                        type="button"
                        onClick={() => {
                          onOpenStudio(ex.launchTarget);
                          onClose();
                        }}
                        className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>{isAr ? "جرّب هذا المثال الآن" : "Try This Example Now"}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </main>
          )}

          {activeTab === "simulator" && (
            <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
              {/* Missions List */}
              <aside className="w-full lg:w-80 border-b lg:border-b-0 lg:border-e border-slate-800 bg-[#111622] p-3 overflow-y-auto space-y-2 shrink-0 max-h-52 lg:max-h-none">
                <div className="flex items-center justify-between px-1 mb-1">
                  <span className="text-xs font-semibold text-slate-200">
                    {isAr ? "مهام التدريب التفاعلية" : "Training Missions"}
                  </span>
                  {earnedBadges.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setEarnedBadges([]);
                        handleSelectMission(TRAINING_SIM_MISSIONS[0].id);
                      }}
                      className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{isAr ? "إعادة" : "Reset"}</span>
                    </button>
                  )}
                </div>

                {TRAINING_SIM_MISSIONS.map((m) => {
                  const done = earnedBadges.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleSelectMission(m.id)}
                      className={`w-full text-start p-3 rounded-lg border transition-colors ${
                        mission.id === m.id
                          ? "bg-amber-500/15 border-amber-400/70 text-white"
                          : "bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold leading-snug">
                          {isAr ? m.titleAr : m.titleEn}
                        </span>
                        {done && <Award className="w-4 h-4 text-emerald-400 shrink-0" />}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1">
                        {isAr ? m.goalAr : m.goalEn}
                      </div>
                    </button>
                  );
                })}
              </aside>

              {/* Active Simulation Stage */}
              <main className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 bg-[#090d16]">
                <div className="max-w-3xl mx-auto space-y-4">
                  <div className="rounded-xl overflow-hidden border border-slate-800 relative h-52">
                    <img
                      src={mission.image}
                      alt={isAr ? mission.titleAr : mission.titleEn}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#090d16] via-transparent to-transparent" />
                    <div className="absolute bottom-3 inset-x-4 flex items-end justify-between gap-3">
                      <div>
                        <div className="text-[10px] font-mono text-amber-300">
                          {isAr ? "خطوة" : "Step"} {stepIdx + 1} / {mission.steps.length}
                        </div>
                        <h3 className="text-lg font-bold text-white">
                          {isAr ? mission.titleAr : mission.titleEn}
                        </h3>
                      </div>
                      {missionDone && (
                        <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-200 text-xs font-semibold">
                          <Trophy className="w-3.5 h-3.5" />
                          {isAr ? mission.rewardAr : mission.rewardEn}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Step Progress Bar */}
                  <div className="flex gap-1.5">
                    {mission.steps.map((s, idx) => (
                      <div
                        key={s.id}
                        className={`h-1.5 flex-1 rounded-full ${
                          missionDone || idx < stepIdx
                            ? "bg-emerald-400"
                            : idx === stepIdx
                            ? "bg-amber-400"
                            : "bg-slate-800"
                        }`}
                      />
                    ))}
                  </div>

                  {/* Interactive Question Card */}
                  <div className="rounded-xl bg-[#111622] border border-slate-800 p-5 space-y-4">
                    <p className="text-base font-medium text-white leading-relaxed">
                      {isAr ? simStep.promptAr : simStep.promptEn}
                    </p>

                    <div className="space-y-2.5">
                      {simStep.options.map((opt) => {
                        const isPicked = pickedOptionId === opt.id;
                        const cls = isPicked
                          ? opt.correct
                            ? "bg-emerald-500/15 border-emerald-400 text-emerald-100"
                            : "bg-red-500/15 border-red-400 text-red-100"
                          : "bg-slate-900 border-slate-700 text-slate-200 hover:border-sky-400";
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setPickedOptionId(opt.id)}
                            className={`w-full text-start p-3.5 rounded-lg border text-sm transition-all flex items-center justify-between gap-3 ${cls}`}
                          >
                            <span>{isAr ? opt.labelAr : opt.labelEn}</span>
                            {isPicked &&
                              (opt.correct ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                              ) : (
                                <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                              ))}
                          </button>
                        );
                      })}
                    </div>

                    {pickedOption && (
                      <div
                        className={`rounded-lg p-3 text-xs leading-relaxed border ${
                          pickedOption.correct
                            ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-200"
                            : "bg-amber-500/10 border-amber-500/40 text-amber-200"
                        }`}
                      >
                        {isAr ? pickedOption.feedbackAr : pickedOption.feedbackEn}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={() => setShowHint((h) => !h)}
                        className="flex items-center gap-1.5 text-xs text-amber-300 hover:text-amber-200"
                      >
                        <Lightbulb className="w-3.5 h-3.5" />
                        <span>{showHint ? (isAr ? "إخفاء التلميح" : "Hide Hint") : isAr ? "تلميح مساعد" : "Need a Hint?"}</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onOpenStudio(mission.studioTarget);
                            onClose();
                          }}
                          className="px-3 py-2 rounded-lg text-xs bg-slate-800 border border-slate-700 text-slate-200 hover:text-white"
                        >
                          {isAr ? "افتح الاستوديو للتطبيق" : "Practice in Studio"}
                        </button>
                        <button
                          type="button"
                          disabled={!pickedOption?.correct}
                          onClick={handleNextSimStep}
                          className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 disabled:opacity-35 transition-colors"
                        >
                          {stepIdx < mission.steps.length - 1
                            ? isAr
                              ? "الخطوة التالية"
                              : "Next Step"
                            : missionDone
                            ? isAr
                              ? "مكتملة!"
                              : "Completed!"
                            : isAr
                            ? "استلم الوسام"
                            : "Claim Badge"}
                        </button>
                      </div>
                    </div>

                    {showHint && (
                      <div className="rounded-lg bg-slate-900 border border-slate-700 p-3 text-xs text-slate-300">
                        💡 {isAr ? simStep.hintAr : simStep.hintEn}
                      </div>
                    )}
                  </div>
                </div>
              </main>
            </div>
          )}

          {activeTab === "glossary" && (
            <main className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 bg-[#090d16]">
              <div className="max-w-5xl mx-auto space-y-4">
                <div className="relative max-w-md">
                  <Search className="w-4 h-4 text-slate-500 absolute top-2.5 start-3" />
                  <input
                    type="text"
                    value={glossarySearch}
                    onChange={(e) => setGlossarySearch(e.target.value)}
                    placeholder={isAr ? "ابحث عن أي مصطلح (مثل: Node, Quad, Seed)..." : "Search any term (e.g. Node, Quad, Seed)..."}
                    className="w-full bg-[#111622] border border-slate-700 rounded-lg ps-9 pe-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredGlossary.map((g) => (
                    <div
                      key={g.term}
                      className="rounded-xl bg-[#111622] border border-slate-800 p-4 space-y-2"
                    >
                      <h4 className="text-sm font-bold text-sky-300">{g.term}</h4>
                      <p className="text-xs text-slate-200 leading-relaxed">
                        {isAr ? g.simpleAr : g.simpleEn}
                      </p>
                      <div className="text-[11px] text-amber-200/90 bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5">
                        {isAr ? g.exampleAr : g.exampleEn}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </main>
          )}
        </div>
      </div>
    </div>
  );
}
