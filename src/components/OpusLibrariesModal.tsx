import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Check, Globe2, Loader2, Search, Sparkles, Users, Wand2, X } from "lucide-react";
import { Language } from "../types";
import {
  OPUS_ICON_CATALOG,
  type OpusIconMeta,
} from "../utils/opusExplainerIcons";
import {
  OPUS_DOMAIN_LIBRARY_ITEMS,
  OPUS_LIBRARY_CATEGORIES,
  type OpusLibraryCategoryId,
  type OpusLibraryItem,
} from "../utils/opusDomainLibraries";
import {
  OPUS_THEMES,
  type OpusCustomIconSpec,
  type OpusStoryObject,
} from "../utils/opusExplainerTypes";
import { composeProceduralOpusIcon } from "../utils/opusCustomIconGenerator";
import { drawStoryObjectVisual } from "../utils/opusSpecialDrawers";

interface PeopleApiItem {
  id: string;
  nameAr: string;
  nameEn: string;
  fieldAr: string;
  fieldEn: string;
  era: "ancient" | "modern";
  birthYear: number | null;
  thumbUrl: string;
  proxiedThumbUrl: string;
}

interface PeopleApiResponse {
  totalDb: number;
  ancientTotal: number;
  modernTotal: number;
  filteredTotal: number;
  items: PeopleApiItem[];
}

type ActiveTab = "people" | "opus_icons" | OpusLibraryCategoryId;

interface OpusLibrariesModalProps {
  lang: Language;
  initialTab?: ActiveTab;
  onClose: () => void;
  onInsertObject: (obj: OpusStoryObject, alsoAppendNote?: boolean) => void;
}

function MiniCanvasBadge({ obj }: { obj: OpusStoryObject }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawStoryObjectVisual(ctx, obj, 24, 24, 34, OPUS_THEMES.warm_alabaster);
  }, [obj]);

  return (
    <canvas
      ref={ref}
      width={48}
      height={48}
      className="w-11 h-11 rounded-lg bg-[#FAF7F2] border border-[#DED5C5] shrink-0"
    />
  );
}

export function OpusLibrariesModal({
  lang,
  initialTab = "people",
  onClose,
  onInsertObject,
}: OpusLibrariesModalProps) {
  const isAr = lang === "ar";
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialTab);
  const [searchQuery, setSearchQuery] = useState("");
  const [eraFilter, setEraFilter] = useState<"all" | "ancient" | "modern">("all");
  const [peopleData, setPeopleData] = useState<PeopleApiResponse | null>(null);
  const [peopleOffset, setPeopleOffset] = useState(0);
  const [isLoadingPeople, setIsLoadingPeople] = useState(false);
  const [insertedId, setInsertedId] = useState<string | null>(null);
  const [aiTopicInput, setAiTopicInput] = useState("");
  const [isSynthesizingIcons, setIsSynthesizingIcons] = useState(false);
  const [synthesizedIcons, setSynthesizedIcons] = useState<OpusCustomIconSpec[]>([]);

  const handleSynthesizeIcons = async () => {
    const q = aiTopicInput.trim() || searchQuery.trim();
    if (!q || isSynthesizingIcons) return;
    setIsSynthesizingIcons(true);
    try {
      const resp = await fetch("/api/opus/generate-icons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang: isAr ? "ar" : "en",
          topic: q,
          concept: q,
          count: 3,
        }),
      });
      if (!resp.ok) throw new Error("Failed");
      const json = (await resp.json()) as { icons?: OpusCustomIconSpec[] };
      if (Array.isArray(json.icons) && json.icons.length > 0) {
        setSynthesizedIcons(json.icons);
        return;
      }
      throw new Error("Empty");
    } catch {
      setSynthesizedIcons([0, 1, 2].map((i) => composeProceduralOpusIcon(q, isAr, i)));
    } finally {
      setIsSynthesizingIcons(false);
    }
  };

  // Load 2,000+ scholars & celebrities paginated from backend
  useEffect(() => {
    if (activeTab !== "people") return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setIsLoadingPeople(true);
      try {
        const params = new URLSearchParams({
          q: searchQuery.trim(),
          era: eraFilter,
          offset: String(peopleOffset),
          limit: "36",
        });
        const resp = await fetch(`/api/opus/people?${params.toString()}`);
        if (!resp.ok) throw new Error("Failed loading people database");
        const json = (await resp.json()) as PeopleApiResponse;
        if (!cancelled) setPeopleData(json);
      } catch {
        // Ignore transient network errors
      } finally {
        if (!cancelled) setIsLoadingPeople(false);
      }
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [activeTab, searchQuery, eraFilter, peopleOffset]);

  const filteredOpusIcons = useMemo<OpusIconMeta[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return OPUS_ICON_CATALOG;
    return OPUS_ICON_CATALOG.filter(
      (ic) =>
        ic.ar.toLowerCase().includes(q) ||
        ic.en.toLowerCase().includes(q) ||
        ic.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const filteredDomainItems = useMemo<OpusLibraryItem[]>(() => {
    if (activeTab === "people" || activeTab === "opus_icons") return [];
    const q = searchQuery.trim().toLowerCase();
    return OPUS_DOMAIN_LIBRARY_ITEMS.filter((item) => {
      if (item.category !== activeTab) return false;
      if (!q) return true;
      return (
        item.ar.toLowerCase().includes(q) ||
        item.en.toLowerCase().includes(q) ||
        (item.subtitleAr || "").toLowerCase().includes(q) ||
        (item.subtitleEn || "").toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [activeTab, searchQuery]);

  const triggerInsert = (obj: OpusStoryObject) => {
    onInsertObject(obj, true);
    setInsertedId(obj.id);
    window.setTimeout(() => {
      setInsertedId((prev) => (prev === obj.id ? null : prev));
    }, 1100);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-3 md:p-6"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="flex flex-col w-full max-w-[1220px] h-[88vh] rounded-xl bg-[#0F131C] border border-slate-700 overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-slate-800 bg-[#0B0F19] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <BookOpen className="w-5 h-5 text-[#D97757] shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-white truncate">
                {isAr
                  ? "المكتبات المرئية الشاملة وموسوعة العلماء والمشاهير"
                  : "Universal Visual Libraries & Scholars/Celebrities Directory"}
              </h3>
              <p className="text-[11px] text-slate-400 truncate">
                {peopleData
                  ? isAr
                    ? `${peopleData.totalDb.toLocaleString()} عالم ومشهور (قدماء ${peopleData.ancientTotal} · معاصرون ${peopleData.modernTotal}) · 56 أيقونة أوبوس · 8 مكتبات مصورة`
                    : `${peopleData.totalDb.toLocaleString()} Figures (Ancient ${peopleData.ancientTotal} · Modern ${peopleData.modernTotal}) · 56 Opus Icons · 8 Visual Libraries`
                  : isAr
                  ? "تصفح وأدرج الشخصيات والأعلام والخضروات والفواكه والأعضاء والمهن والعقارات والسيارات مباشرة في الفيديو"
                  : "Insert scientists, celebrities, national flags, anatomy, foods, crafts, real estate & vehicles"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 min-h-0">
          {/* Categories Sidebar */}
          <div className="md:col-span-3 border-e border-slate-800 bg-[#0B0F19] p-3 overflow-y-auto space-y-1.5">
            <button
              type="button"
              onClick={() => {
                setActiveTab("people");
                setPeopleOffset(0);
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs border transition-colors ${
                activeTab === "people"
                  ? "bg-[#D97757]/20 border-[#D97757] text-[#F7CDBF] font-semibold"
                  : "bg-slate-900/60 border-slate-800 text-slate-300 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <Users className="w-4 h-4 shrink-0 text-[#D97757]" />
                <span className="truncate">
                  {isAr ? "العلماء والمشاهير" : "Scientists & Celebrities"}
                </span>
              </span>
              <span className="text-[10px] font-mono text-slate-400 shrink-0">
                {peopleData?.totalDb ? `${peopleData.totalDb}+` : "3,900+"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("opus_icons")}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs border transition-colors ${
                activeTab === "opus_icons"
                  ? "bg-[#D97757]/20 border-[#D97757] text-[#F7CDBF] font-semibold"
                  : "bg-slate-900/60 border-slate-800 text-slate-300 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <Sparkles className="w-4 h-4 shrink-0 text-amber-400" />
                <span className="truncate">
                  {isAr ? "أيقونات كلود أوبوس" : "Claude Opus Icons"}
                </span>
              </span>
              <span className="text-[10px] font-mono text-slate-400 shrink-0">
                {OPUS_ICON_CATALOG.length}
              </span>
            </button>

            <div className="pt-2 pb-1 text-[10px] font-semibold text-slate-500 px-1">
              {isAr ? "مكتبات المجالات المتخصصة" : "Domain Object Libraries"}
            </div>

            {OPUS_LIBRARY_CATEGORIES.map((cat) => {
              const count = OPUS_DOMAIN_LIBRARY_ITEMS.filter((i) => i.category === cat.id).length;
              const active = activeTab === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveTab(cat.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs border transition-colors ${
                    active
                      ? "bg-[#D97757]/20 border-[#D97757] text-[#F7CDBF] font-semibold"
                      : "bg-slate-900/60 border-slate-800 text-slate-300 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Globe2 className="w-3.5 h-3.5 shrink-0" style={{ color: cat.badgeColor }} />
                    <span className="truncate">{isAr ? cat.ar : cat.en}</span>
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 shrink-0">{count}</span>
                </button>
              );
            })}
          </div>

          {/* Main Browser Area */}
          <div className="md:col-span-9 flex flex-col min-h-0 bg-[#0D111A]">
            {/* Search & Filters */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-800 shrink-0">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPeopleOffset(0);
                  }}
                  placeholder={
                    activeTab === "people"
                      ? isAr
                        ? "ابحث بالاسم بالعربية أو الإنجليزية (مثال: ابن سينا، Einstein، أرسطو...)"
                        : "Search by name or field (Avicenna, Einstein, Aristotle...)"
                      : isAr
                      ? "ابحث داخل المكتبة الحالية..."
                      : "Filter items in this library..."
                  }
                  className="w-full bg-[#0B0F19] border border-slate-700 rounded-lg ps-9 pe-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#D97757]"
                />
              </div>

              {activeTab === "people" && (
                <div className="flex items-center gap-1 shrink-0">
                  {(
                    [
                      { id: "all", ar: "الكل", en: "All" },
                      { id: "ancient", ar: "القدماء", en: "Ancient" },
                      { id: "modern", ar: "المعاصرون", en: "Modern" },
                    ] as const
                  ).map((er) => (
                    <button
                      key={er.id}
                      type="button"
                      onClick={() => {
                        setEraFilter(er.id);
                        setPeopleOffset(0);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] border whitespace-nowrap shrink-0 ${
                        eraFilter === er.id
                          ? "bg-[#D97757] border-[#D97757] text-slate-950 font-semibold"
                          : "bg-[#0B0F19] border-slate-700 text-slate-300 hover:text-white"
                      }`}
                    >
                      {isAr ? er.ar : er.en}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Grid Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {activeTab === "people" && (
                <div className="space-y-3">
                  {isLoadingPeople && !peopleData ? (
                    <div className="text-center py-12 text-xs text-slate-400">
                      {isAr ? "جارٍ تحميل موسوعة الشخصيات..." : "Loading directory..."}
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {(peopleData?.items || []).map((person) => {
                          const objId = `person-${person.id}`;
                          const isAdded = insertedId === objId;
                          return (
                            <div
                              key={person.id}
                              className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-900/75 border border-slate-800 hover:border-[#D97757]/60 transition-colors"
                            >
                              {person.proxiedThumbUrl ? (
                                <img
                                  src={person.proxiedThumbUrl}
                                  alt={person.nameAr}
                                  loading="lazy"
                                  className="w-12 h-12 rounded-full object-cover border-2 border-[#D97757]/70 bg-slate-800 shrink-0"
                                />
                              ) : (
                                <div className="w-12 h-12 rounded-full bg-[#D97757]/20 border-2 border-[#D97757]/70 flex items-center justify-center text-xs font-bold text-[#F7CDBF] shrink-0">
                                  {person.nameAr.slice(0, 2)}
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <div className="text-xs font-bold text-white truncate">
                                  {isAr ? person.nameAr : person.nameEn}
                                </div>
                                <div className="text-[10px] text-slate-400 truncate">
                                  {isAr ? person.fieldAr : person.fieldEn}
                                  {person.birthYear ? ` · ${person.birthYear}` : ""}
                                </div>
                                <div className="text-[9px] text-[#E89B80] truncate">
                                  {person.era === "ancient"
                                    ? isAr
                                      ? "عالم / شخصية قديمة"
                                      : "Historical / Ancient"
                                    : isAr
                                    ? "عالم / مشهور معاصر"
                                    : "Modern Figure"}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  triggerInsert({
                                    id: objId,
                                    label: isAr ? person.nameAr : person.nameEn,
                                    subtitle: isAr ? person.fieldAr : person.fieldEn,
                                    icon: "users",
                                    role: "focal",
                                    appearAtNorm: 0.12,
                                    visualKind: "person",
                                    libraryCategory: "people",
                                    itemId: person.id,
                                    portraitUrl: person.proxiedThumbUrl,
                                  })
                                }
                                className={`px-2 py-1 rounded-md text-[10px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                                  isAdded
                                    ? "bg-emerald-500 text-slate-950"
                                    : "bg-[#D97757]/20 border border-[#D97757]/50 text-[#F7CDBF] hover:bg-[#D97757] hover:text-slate-950"
                                }`}
                              >
                                {isAdded ? <Check className="w-3.5 h-3.5" /> : isAr ? "+ إدراج" : "+ Add"}
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      {peopleData && peopleData.filteredTotal > 36 && (
                        <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs text-slate-300">
                          <span>
                            {isAr
                              ? `عرض ${peopleOffset + 1} - ${Math.min(peopleOffset + 36, peopleData.filteredTotal)} من ${peopleData.filteredTotal}`
                              : `Showing ${peopleOffset + 1}–${Math.min(peopleOffset + 36, peopleData.filteredTotal)} of ${peopleData.filteredTotal}`}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={peopleOffset === 0}
                              onClick={() => setPeopleOffset((o) => Math.max(0, o - 36))}
                              className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40"
                            >
                              {isAr ? "السابق" : "Previous"}
                            </button>
                            <button
                              type="button"
                              disabled={peopleOffset + 36 >= peopleData.filteredTotal}
                              onClick={() => setPeopleOffset((o) => o + 36)}
                              className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40"
                            >
                              {isAr ? "التالي" : "Next"}
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {activeTab === "opus_icons" && (
                <div className="space-y-4">
                  {/* AI Smart Icon Generator Bar */}
                  <div className="rounded-xl bg-slate-900/90 border border-[#D97757]/40 p-3 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-[#F7CDBF] flex items-center gap-1.5">
                          <Wand2 className="w-3.5 h-3.5 text-[#D97757]" />
                          <span>
                            {isAr
                              ? "مولّد أيقونات كلود أوبوس الذكي حسب موضوع الفيديو"
                              : "AI Topic-Aware Claude Opus Icon Synthesizer"}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400">
                          {isAr
                            ? "اكتب أي فكرة أو مفهوم (مثل: قمر صناعي، ثقب أسود، بلوكشين، توربين رياح) ليبتكر أيقونة هندسية بستايل أوبوس."
                            : "Enter any video concept (e.g. satellite orbit, blockchain, wind turbine) to synthesize a bespoke Opus icon."}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={aiTopicInput}
                        onChange={(e) => setAiTopicInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") void handleSynthesizeIcons();
                        }}
                        placeholder={
                          isAr
                            ? "موضوع الأيقونة (مثال: الحوسبة الكمومية، الزراعة الذكية، الذكاء الاصطناعي)..."
                            : "Concept (e.g. quantum interference, smart irrigation)..."
                        }
                        className="flex-1 bg-[#0B0F19] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#D97757]"
                      />
                      <button
                        type="button"
                        disabled={isSynthesizingIcons || (!aiTopicInput.trim() && !searchQuery.trim())}
                        onClick={() => void handleSynthesizeIcons()}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D97757] text-slate-950 text-xs font-bold hover:brightness-110 disabled:opacity-50 whitespace-nowrap shrink-0"
                      >
                        {isSynthesizingIcons ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" />
                        )}
                        <span>{isAr ? "توليد بستايل أوبوس" : "Generate Icon"}</span>
                      </button>
                    </div>

                    {synthesizedIcons.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                        {synthesizedIcons.map((spec) => {
                          const obj: OpusStoryObject = {
                            id: `synth-${spec.id}`,
                            label: isAr ? spec.nameAr : spec.nameEn,
                            subtitle: spec.concept,
                            icon: "claude_spark",
                            customIconSpec: spec,
                            role: "focal",
                            appearAtNorm: 0.14,
                            visualKind: "custom_icon",
                          };
                          const isAdded = insertedId === obj.id;
                          return (
                            <div
                              key={spec.id}
                              className="flex items-center gap-2 p-2 rounded-lg bg-[#0B0F19] border border-emerald-500/40"
                            >
                              <MiniCanvasBadge obj={obj} />
                              <div className="flex-1 min-w-0">
                                <div className="text-[11px] font-bold text-white truncate">
                                  {obj.label}
                                </div>
                                <div className="text-[9.5px] text-emerald-300 truncate">
                                  {spec.shapes.length} {isAr ? "عناصر هندسية" : "shapes"}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => triggerInsert(obj)}
                                className={`px-2 py-1 rounded text-[10px] font-semibold whitespace-nowrap shrink-0 ${
                                  isAdded
                                    ? "bg-emerald-500 text-slate-950"
                                    : "bg-emerald-500/20 border border-emerald-500/50 text-emerald-200 hover:bg-emerald-500 hover:text-slate-950"
                                }`}
                              >
                                {isAdded ? <Check className="w-3 h-3" /> : isAr ? "+ إدراج" : "+ Add"}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {filteredOpusIcons.map((ic) => {
                      const obj: OpusStoryObject = {
                        id: `opus-${ic.id}`,
                        label: isAr ? ic.ar.split("/")[0].trim() : ic.en,
                        icon: ic.id,
                        role: "supporting",
                        appearAtNorm: 0.25,
                        visualKind: "icon",
                      };
                      const isAdded = insertedId === obj.id;
                      return (
                        <div
                          key={ic.id}
                          className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-900/75 border border-slate-800 hover:border-[#D97757]/60"
                        >
                          <MiniCanvasBadge obj={obj} />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-semibold text-white truncate">
                              {isAr ? ic.ar : ic.en}
                            </div>
                            <div className="text-[10px] text-slate-400 truncate font-mono">
                              {ic.id} · {ic.domain}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => triggerInsert(obj)}
                            className={`px-2 py-1 rounded-md text-[10px] font-semibold whitespace-nowrap shrink-0 ${
                              isAdded
                                ? "bg-emerald-500 text-slate-950"
                                : "bg-[#D97757]/20 border border-[#D97757]/50 text-[#F7CDBF] hover:bg-[#D97757] hover:text-slate-950"
                            }`}
                          >
                            {isAdded ? <Check className="w-3.5 h-3.5" /> : isAr ? "+ إدراج" : "+ Add"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab !== "people" && activeTab !== "opus_icons" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {filteredDomainItems.map((item) => {
                    const obj: OpusStoryObject = {
                      id: `dom-${item.id}`,
                      label: isAr
                        ? item.flagCode
                          ? `${item.ar} (${(item.subtitleAr || "").replace("العاصمة: ", "")})`
                          : item.ar
                        : item.flagCode
                        ? `${item.en} (${(item.subtitleEn || "").replace("Capital: ", "")})`
                        : item.en,
                      subtitle: isAr ? item.subtitleAr : item.subtitleEn,
                      icon: item.icon,
                      role: "supporting",
                      appearAtNorm: 0.22,
                      visualKind: item.flagCode ? "flag" : "domain_item",
                      libraryCategory: item.category,
                      itemId: item.id,
                      flagCode: item.flagCode,
                    };
                    const isAdded = insertedId === obj.id;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-900/75 border border-slate-800 hover:border-[#D97757]/60"
                      >
                        <MiniCanvasBadge obj={obj} />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-semibold text-white truncate">
                            {isAr ? item.ar : item.en}
                          </div>
                          {(item.subtitleAr || item.subtitleEn) && (
                            <div className="text-[10px] text-[#E89B80] truncate">
                              {isAr ? item.subtitleAr : item.subtitleEn}
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => triggerInsert(obj)}
                          className={`px-2 py-1 rounded-md text-[10px] font-semibold whitespace-nowrap shrink-0 ${
                            isAdded
                              ? "bg-emerald-500 text-slate-950"
                              : "bg-[#D97757]/20 border border-[#D97757]/50 text-[#F7CDBF] hover:bg-[#D97757] hover:text-slate-950"
                          }`}
                        >
                          {isAdded ? <Check className="w-3.5 h-3.5" /> : isAr ? "+ إدراج" : "+ Add"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
