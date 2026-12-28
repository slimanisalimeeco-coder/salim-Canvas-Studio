import { useMemo, useState } from "react";
import { Check, Search, X } from "lucide-react";
import {
  STYLIZED_CATEGORIES,
  STYLIZED_STUDIO_LIST,
  type StyleCategoryId,
  type StylizedStudioStyle,
} from "../utils/stickmanEngine";
import type { Language } from "../types";

interface StylizedStylePickerModalProps {
  lang: Language;
  activeStyle: StylizedStudioStyle;
  onSelect: (style: StylizedStudioStyle) => void;
  onClose: () => void;
}

export function StylizedStylePickerModal({
  lang,
  activeStyle,
  onSelect,
  onClose,
}: StylizedStylePickerModalProps) {
  const isAr = lang === "ar";
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"all" | StyleCategoryId>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STYLIZED_STUDIO_LIST.filter((st) => {
      if (selectedCategory !== "all" && st.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        st.ar.toLowerCase().includes(q) ||
        st.en.toLowerCase().includes(q) ||
        st.id.toLowerCase().includes(q) ||
        st.subtitleAr.toLowerCase().includes(q)
      );
    });
  }, [query, selectedCategory]);

  return (
    <div
      className="fixed inset-0 z-[140] flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[86vh] flex flex-col rounded-2xl border border-slate-700/80 bg-[#0f1523] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        dir={isAr ? "rtl" : "ltr"}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-800 bg-[#12192b]">
          <div>
            <h3 className="text-sm font-semibold text-white">
              {isAr
                ? `مكتبة ستايلات الفيديو (${STYLIZED_STUDIO_LIST.length} ستايل)`
                : `Video Style Library (${STYLIZED_STUDIO_LIST.length} Styles)`}
            </h3>
            <p className="text-[11px] text-slate-400">
              {isAr
                ? "نفس مميزات ووظائف ستيك مان بالكامل — يتغير الأسلوب البصري فقط"
                : "Exact same Stickman studio features — only the visual style changes"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 hover:text-white transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search + Category Tabs */}
        <div className="px-4 py-3 border-b border-slate-800/80 bg-[#0d1220] space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isAr
                  ? "ابحث عن ستايل... (مثال: ديزني، سبايدر، كروشيه، نيون، أوريغامي، فوكسل)"
                  : "Search styles... (e.g., Disney, Spider, Crochet, Neon, Origami, Voxel)"
              }
              className="w-full ps-9 pe-3 py-2 rounded-lg bg-slate-950 border border-slate-700/80 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === "all"
                  ? "bg-cyan-500/20 border-cyan-400/60 text-cyan-100"
                  : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              {isAr ? `الكل (${STYLIZED_STUDIO_LIST.length})` : `All (${STYLIZED_STUDIO_LIST.length})`}
            </button>
            {STYLIZED_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? "bg-cyan-500/20 border-cyan-400/60 text-cyan-100"
                      : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  {isAr ? cat.ar : cat.en}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              {isAr ? "لا توجد ستايلات مطابقة للبحث." : "No matching styles found."}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {filtered.map((st) => {
                const isActive = activeStyle === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      onSelect(st.id);
                      onClose();
                    }}
                    className={`group relative text-start p-2.5 rounded-xl border transition-all flex flex-col gap-2 ${
                      isActive
                        ? `${st.borderClass} ring-1 ring-white/25`
                        : "bg-slate-900/70 border-slate-800 hover:border-slate-600 hover:bg-slate-800/70"
                    }`}
                  >
                    <div
                      className={`h-11 rounded-lg bg-gradient-to-r ${st.buttonGradient} relative overflow-hidden border border-white/10`}
                    >
                      <span
                        className="absolute bottom-1.5 end-1.5 w-3.5 h-3.5 rounded-full border border-white/70 shadow-sm"
                        style={{ backgroundColor: st.swatch }}
                      />
                      {isActive && (
                        <span className="absolute top-1.5 start-1.5 w-5 h-5 rounded-full bg-slate-950/85 text-white flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        {isAr ? st.ar : st.en}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {isAr ? st.en : st.ar}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
