import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  X,
  Search,
  Image as ImageIcon,
  Plus,
  Copy,
  Check,
  Download,
  Loader2,
  Globe,
  Sparkles,
  FlaskConical,
  ExternalLink,
} from "lucide-react";
import {
  GRAPHIC_CATEGORIES,
  MEGA_GRAPHIC_ITEMS,
  GRAPHIC_LIBRARY_TOTAL_COUNT,
  type GraphicCategoryId,
  type GraphicLibraryItem,
  type GraphicOverlayFrame,
  type GraphicResolvedImage,
  type SceneGraphicOverlay,
} from "../utils/megaGraphicLibrary";

interface MegaGraphicLibraryModalProps {
  lang?: "ar" | "en";
  onClose: () => void;
  onInsertOverlay?: (overlay: SceneGraphicOverlay) => void;
  initialCategory?: GraphicCategoryId | "live_search";
}

const FRAME_OPTIONS: Array<{ id: GraphicOverlayFrame; ar: string; en: string }> = [
  { id: "card", ar: "بطاقة", en: "Card" },
  { id: "circle", ar: "دائري", en: "Circle" },
  { id: "clean", ar: "نظيف", en: "Clean" },
  { id: "polaroid", ar: "بولارويد", en: "Polaroid" },
  { id: "sticker", ar: "ملصق", en: "Sticker" },
];

// Session-level client cache so reopening the modal or switching tabs is instantaneous
const clientBatchCache = new Map<string, GraphicResolvedImage>();

export const MegaGraphicLibraryModal: React.FC<MegaGraphicLibraryModalProps> = ({
  lang = "ar",
  onClose,
  onInsertOverlay,
  initialCategory = "science_tools",
}) => {
  const isAr = lang === "ar";
  const [activeCategory, setActiveCategory] = useState<GraphicCategoryId | "live_search">(initialCategory);
  const [searchInput, setSearchInput] = useState("");
  const [selectedFrame, setSelectedFrame] = useState<GraphicOverlayFrame>("card");
  const [showLabelOnInsert, setShowLabelOnInsert] = useState(true);

  const [resolvedMap, setResolvedMap] = useState<Map<string, GraphicResolvedImage>>(
    () => new Map(clientBatchCache)
  );
  const [loadingCat, setLoadingCat] = useState(false);

  const [liveResults, setLiveResults] = useState<GraphicResolvedImage[]>([]);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveQueryDone, setLiveQueryDone] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<{
    title: string;
    subtitle: string;
    category: string;
    img: GraphicResolvedImage;
  } | null>(null);

  const activeRequestIdRef = useRef(0);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const it of MEGA_GRAPHIC_ITEMS) {
      map[it.category] = (map[it.category] || 0) + 1;
    }
    return map;
  }, []);

  const curatedItems = useMemo(() => {
    if (activeCategory === "live_search") return [];
    const base = MEGA_GRAPHIC_ITEMS.filter((it) => it.category === activeCategory);
    const q = searchInput.trim().toLowerCase();
    if (!q) return base;
    return MEGA_GRAPHIC_ITEMS.filter(
      (it) =>
        it.labelAr.toLowerCase().includes(q) ||
        it.labelEn.toLowerCase().includes(q) ||
        it.wikiTitle.toLowerCase().includes(q) ||
        (it.tagAr && it.tagAr.toLowerCase().includes(q))
    );
  }, [activeCategory, searchInput]);

  // Batch-load real thumbnails for the visible curated items in ONE fast request per category
  useEffect(() => {
    if (activeCategory === "live_search" || curatedItems.length === 0) return;
    const missing = curatedItems.filter((it) => !clientBatchCache.has(`${it.wikiLang || "en"}:${it.wikiTitle}`));
    if (missing.length === 0) return;

    const reqId = ++activeRequestIdRef.current;
    setLoadingCat(true);

    const byLang = new Map<string, GraphicLibraryItem[]>();
    for (const it of missing) {
      const l = it.wikiLang || "en";
      const arr = byLang.get(l) || [];
      arr.push(it);
      byLang.set(l, arr);
    }

    (async () => {
      try {
        for (const [wikiLang, list] of byLang.entries()) {
          const titles = list.map((x) => x.wikiTitle).join("|");
          const resp = await fetch(
            `/api/graphics/batch?lang=${encodeURIComponent(wikiLang)}&titles=${encodeURIComponent(titles)}`
          );
          if (!resp.ok) continue;
          const data = (await resp.json()) as { map?: Record<string, GraphicResolvedImage> };
          if (data.map) {
            for (const [origTitle, imgData] of Object.entries(data.map)) {
              clientBatchCache.set(`${wikiLang}:${origTitle}`, imgData);
            }
          }
        }
        if (reqId === activeRequestIdRef.current) {
          setResolvedMap(new Map(clientBatchCache));
        }
      } finally {
        if (reqId === activeRequestIdRef.current) {
          setLoadingCat(false);
        }
      }
    })();
  }, [activeCategory, curatedItems]);

  const runLiveSearch = useCallback(async (queryText: string) => {
    const clean = queryText.trim();
    if (!clean) return;
    setActiveCategory("live_search");
    setLiveLoading(true);
    setLiveQueryDone(clean);
    try {
      const hasAr = /[\u0600-\u06FF]/.test(clean);
      const resp = await fetch(
        `/api/graphics/search?lang=${hasAr ? "ar" : "en"}&limit=24&q=${encodeURIComponent(clean)}`
      );
      if (resp.ok) {
        const data = (await resp.json()) as { items?: GraphicResolvedImage[] };
        setLiveResults(Array.isArray(data.items) ? data.items : []);
      } else {
        setLiveResults([]);
      }
    } catch {
      setLiveResults([]);
    } finally {
      setLiveLoading(false);
    }
  }, []);

  const handleInsert = (title: string, category: string, img: GraphicResolvedImage) => {
    if (!onInsertOverlay) return;
    const overlay: SceneGraphicOverlay = {
      id: `gfx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: title.slice(0, 40),
      imageUrl: img.imageUrl,
      proxyUrl: img.proxyUrl,
      category,
      x: 0.78,
      y: 0.36,
      scale: 0.72,
      rotation: 0,
      opacity: 1,
      frame: selectedFrame,
      showLabel: showLabelOnInsert,
    };
    onInsertOverlay(overlay);
    onClose();
  };

  const handleCopyUrl = async (key: string, img: GraphicResolvedImage) => {
    try {
      await navigator.clipboard.writeText(img.imageUrl);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleDownload = (title: string, img: GraphicResolvedImage) => {
    const a = document.createElement("a");
    a.href = img.proxyUrl;
    a.download = `${title.replace(/[^\p{L}\p{N}_-]+/gu, "_") || "graphic"}.jpg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-md p-2 sm:p-4"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="relative flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-cyan-500/25 bg-[#090d16] text-slate-100 shadow-2xl">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0d1322] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-600 shadow-lg">
              <FlaskConical className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                {isAr ? "مكتبة الجرافيك والصور العلمية والشاملة" : "Mega Graphic & Science Photo Library"}
                <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-cyan-300 border border-cyan-400/25">
                  {GRAPHIC_LIBRARY_TOTAL_COUNT}+ {isAr ? "مادة جاهزة + بحث حي" : "curated + live"}
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                {isAr
                  ? "أدوات ومعدات علمية • علوم • علماء • سياسيون • مشاهير • رياضيون • مغنون • رسامون • حيوانات • سيارات • خضر وفواكه • إلكترونيات"
                  : "Scientific tools • Science • Scientists • Politicians • Celebrities • Athletes • Singers • Artists • Animals • Cars • Produce • Electronics"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white transition"
            aria-label={isAr ? "إغلاق" : "Close"}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search + Insert Frame Controls */}
        <div className="flex flex-wrap items-center gap-2 border-b border-white/10 bg-[#0b101d] px-4 py-2.5">
          <div className="relative flex-1 min-w-[220px]">
            <Search className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 ${isAr ? "right-3" : "left-3"}`} />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && searchInput.trim()) {
                  void runLiveSearch(searchInput);
                }
              }}
              placeholder={
                isAr
                  ? "ابحث عن أي صورة علمية أو عالم أو سيارة أو أداة (مثال: مجهر، أينشتاين، DNA، فيراري)..."
                  : "Search any photo, scientist, lab tool, car, fruit (e.g. microscope, Einstein, DNA)..."
              }
              className={`w-full rounded-lg border border-white/10 bg-black/40 py-1.5 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none ${
                isAr ? "pr-9 pl-3" : "pl-9 pr-3"
              }`}
            />
          </div>

          <button
            type="button"
            onClick={() => void runLiveSearch(searchInput || (isAr ? "مجهر" : "microscope"))}
            className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95 transition"
          >
            <Globe className="h-3.5 w-3.5" />
            {isAr ? "بحث حي في ملايين الصور" : "Live Image Search"}
          </button>

          {onInsertOverlay && (
            <div className="flex items-center gap-1.5 border-white/10 sm:border-s sm:ps-2.5">
              <span className="text-[11px] text-slate-400">{isAr ? "إطار الفيديو:" : "Frame:"}</span>
              <select
                value={selectedFrame}
                onChange={(e) => setSelectedFrame(e.target.value as GraphicOverlayFrame)}
                className="rounded-md border border-white/10 bg-black/50 px-2 py-1 text-[11px] text-slate-100 focus:border-cyan-400 focus:outline-none"
              >
                {FRAME_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {isAr ? opt.ar : opt.en}
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-1 text-[11px] text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showLabelOnInsert}
                  onChange={(e) => setShowLabelOnInsert(e.target.checked)}
                  className="accent-cyan-500"
                />
                {isAr ? "عرض الاسم" : "Label"}
              </label>
            </div>
          )}
        </div>

        {/* Body: Categories Sidebar + Gallery Grid */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* Categories Sidebar */}
          <div className="w-44 sm:w-56 shrink-0 overflow-y-auto border-e border-white/10 bg-[#0b101c] p-2 space-y-1">
            <button
              type="button"
              onClick={() => setActiveCategory("live_search")}
              className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-start text-xs font-medium transition ${
                activeCategory === "live_search"
                  ? "bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-200 border border-cyan-400/40"
                  : "text-slate-300 hover:bg-white/5 border border-transparent"
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <Sparkles className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                <span className="truncate">{isAr ? "نتائج البحث الحي" : "Live Search"}</span>
              </span>
              {liveResults.length > 0 && (
                <span className="rounded bg-cyan-500/20 px-1.5 text-[10px] text-cyan-300">
                  {liveResults.length}
                </span>
              )}
            </button>

            <div className="my-1.5 border-t border-white/10" />

            {GRAPHIC_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat.id);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-start text-xs transition ${
                    active
                      ? "bg-white/10 text-white font-semibold border border-white/20"
                      : "text-slate-300 hover:bg-white/5 border border-transparent"
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span className="text-sm leading-none">{cat.emoji}</span>
                    <span className="truncate">{isAr ? cat.labelAr : cat.labelEn}</span>
                    {cat.featured && (
                      <span
                        className="h-1.5 w-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: cat.accent }}
                        title={isAr ? "قسم علمي موسّع" : "Featured Science"}
                      />
                    )}
                  </span>
                  <span className="text-[10px] text-slate-500">{categoryCounts[cat.id] || 0}</span>
                </button>
              );
            })}
          </div>

          {/* Main Grid */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4">
            {activeCategory === "live_search" ? (
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-slate-300">
                    {liveQueryDone
                      ? isAr
                        ? `نتائج البحث الحي عن «${liveQueryDone}» (${liveResults.length})`
                        : `Live results for "${liveQueryDone}" (${liveResults.length})`
                      : isAr
                      ? "اكتب أي مصطلح في الأعلى أو اختر أحد الاقتراحات العلمية السريعة:"
                      : "Type any keyword above or pick a quick science query:"}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(isAr
                      ? ["تلسكوب جيمس ويب", "مختبر كيمياء", "الدماغ البشري", "مفاعل نووي", "مجهر إلكتروني", "روبوت جراحي"]
                      : ["James Webb", "Chemistry lab", "Human brain", "Tokamak", "Electron microscope", "Quantum chip"]
                    ).map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => {
                          setSearchInput(chip);
                          void runLiveSearch(chip);
                        }}
                        className="rounded-md border border-cyan-500/25 bg-cyan-500/10 px-2 py-0.5 text-[11px] text-cyan-200 hover:bg-cyan-500/20 transition"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>

                {liveLoading ? (
                  <div className="flex flex-col items-center justify-center py-20 gap-2 text-slate-400">
                    <Loader2 className="h-7 w-7 animate-spin text-cyan-400" />
                    <span className="text-xs">{isAr ? "جارٍ البحث في ملايين الصور..." : "Searching millions of images..."}</span>
                  </div>
                ) : liveResults.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-slate-500 gap-2">
                    <ImageIcon className="h-10 w-10 opacity-40" />
                    <span className="text-xs">
                      {liveQueryDone
                        ? isAr
                          ? "لم تُوجد صور مطابقة، جرّب كلمة أخرى."
                          : "No matching images found. Try another keyword."
                        : isAr
                        ? "جاهز للبحث في صور العلماء والأدوات العلمية وكل المجالات."
                        : "Ready to search real photos across all fields."}
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {liveResults.map((img) => {
                      const key = `live_${img.imageUrl}`;
                      return (
                        <div
                          key={key}
                          className="group relative flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#101729] hover:border-cyan-400/50 transition"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewItem({
                                title: img.title,
                                subtitle: img.description,
                                category: "live_search",
                                img,
                              })
                            }
                            className="relative aspect-[4/3] w-full overflow-hidden bg-slate-900"
                          >
                            <img
                              src={img.proxyUrl}
                              alt={img.title}
                              loading="lazy"
                              className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                            />
                          </button>
                          <div className="flex flex-1 flex-col justify-between p-2 gap-1.5">
                            <div>
                              <div className="line-clamp-1 text-xs font-semibold text-white">{img.title}</div>
                              {img.description && (
                                <div className="line-clamp-1 text-[10px] text-slate-400">{img.description}</div>
                              )}
                            </div>
                            <div className="flex items-center gap-1">
                              {onInsertOverlay && (
                                <button
                                  type="button"
                                  onClick={() => handleInsert(img.title, "live_search", img)}
                                  className="flex flex-1 items-center justify-center gap-1 rounded-md bg-cyan-600 px-2 py-1 text-[10px] font-semibold text-white hover:bg-cyan-500 transition"
                                >
                                  <Plus className="h-3 w-3" />
                                  {isAr ? "إدراج" : "Insert"}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => void handleCopyUrl(key, img)}
                                className="rounded-md border border-white/10 bg-white/5 p-1 text-slate-300 hover:bg-white/15"
                                title={isAr ? "نسخ الرابط" : "Copy URL"}
                              >
                                {copiedKey === key ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDownload(img.title, img)}
                                className="rounded-md border border-white/10 bg-white/5 p-1 text-slate-300 hover:bg-white/15"
                                title={isAr ? "تنزيل" : "Download"}
                              >
                                <Download className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                    <span>
                      {GRAPHIC_CATEGORIES.find((c) => c.id === activeCategory)?.emoji}{" "}
                      {isAr
                        ? GRAPHIC_CATEGORIES.find((c) => c.id === activeCategory)?.labelAr
                        : GRAPHIC_CATEGORIES.find((c) => c.id === activeCategory)?.labelEn}
                    </span>
                    <span className="text-[11px] font-normal text-slate-400">
                      ({curatedItems.length})
                    </span>
                  </div>
                  {loadingCat && (
                    <span className="flex items-center gap-1.5 text-[11px] text-cyan-300">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      {isAr ? "جارٍ تحميل الصور الحقيقية..." : "Loading real photos..."}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {curatedItems.map((it) => {
                    const img = resolvedMap.get(`${it.wikiLang || "en"}:${it.wikiTitle}`);
                    const title = isAr ? it.labelAr : it.labelEn;
                    const key = it.id;
                    return (
                      <div
                        key={key}
                        className="group relative flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#101729] hover:border-cyan-400/50 transition"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (img) {
                              setPreviewItem({
                                title,
                                subtitle: isAr ? it.labelEn : it.labelAr,
                                category: it.category,
                                img,
                              });
                            } else {
                              setSearchInput(title);
                              void runLiveSearch(it.wikiTitle);
                            }
                          }}
                          className="relative aspect-[4/3] w-full overflow-hidden bg-slate-900 flex items-center justify-center"
                        >
                          {img ? (
                            <img
                              src={img.proxyUrl}
                              alt={title}
                              loading="lazy"
                              className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                            />
                          ) : (
                            <div className="flex flex-col items-center gap-1 text-slate-500">
                              <span className="text-3xl">{it.emoji}</span>
                              <span className="text-[10px]">
                                {loadingCat ? (isAr ? "تحميل..." : "Loading...") : isAr ? "انقر للبحث الحي" : "Click to search"}
                              </span>
                            </div>
                          )}
                          {it.tagAr && (
                            <span
                              className="absolute top-1.5 start-1.5 rounded px-1.5 py-0.5 text-[9px] font-bold text-white shadow"
                              style={{ backgroundColor: `${it.accent}cc` }}
                            >
                              {isAr ? it.tagAr : it.category.replace(/_/g, " ")}
                            </span>
                          )}
                        </button>

                        <div className="flex flex-1 flex-col justify-between p-2 gap-1.5">
                          <div>
                            <div className="line-clamp-1 text-xs font-semibold text-white">{title}</div>
                            <div className="line-clamp-1 text-[10px] text-slate-400">
                              {isAr ? it.labelEn : it.labelAr}
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            {onInsertOverlay && img && (
                              <button
                                type="button"
                                onClick={() => handleInsert(title, it.category, img)}
                                className="flex flex-1 items-center justify-center gap-1 rounded-md bg-cyan-600 px-2 py-1 text-[10px] font-semibold text-white hover:bg-cyan-500 transition"
                              >
                                <Plus className="h-3 w-3" />
                                {isAr ? "إدراج في الفيديو" : "Add to Video"}
                              </button>
                            )}
                            {!img && (
                              <button
                                type="button"
                                onClick={() => void runLiveSearch(it.wikiTitle)}
                                className="flex flex-1 items-center justify-center gap-1 rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-1 text-[10px] font-medium text-cyan-200 hover:bg-cyan-500/20 transition"
                              >
                                <Search className="h-3 w-3" />
                                {isAr ? "جلب صورة" : "Find Image"}
                              </button>
                            )}
                            {img && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => void handleCopyUrl(key, img)}
                                  className="rounded-md border border-white/10 bg-white/5 p-1 text-slate-300 hover:bg-white/15"
                                  title={isAr ? "نسخ رابط الصورة" : "Copy URL"}
                                >
                                  {copiedKey === key ? (
                                    <Check className="h-3 w-3 text-emerald-400" />
                                  ) : (
                                    <Copy className="h-3 w-3" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDownload(title, img)}
                                  className="rounded-md border border-white/10 bg-white/5 p-1 text-slate-300 hover:bg-white/15"
                                  title={isAr ? "تنزيل الصورة" : "Download"}
                                >
                                  <Download className="h-3 w-3" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Lightbox Preview */}
        {previewItem && (
          <div
            className="fixed inset-0 z-[130] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
            onClick={() => setPreviewItem(null)}
          >
            <div
              className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 bg-[#0f1626] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative bg-black flex items-center justify-center max-h-[55vh] overflow-hidden">
                <img
                  src={previewItem.img.proxyUrl}
                  alt={previewItem.title}
                  className="max-h-[55vh] w-auto object-contain"
                />
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="absolute top-2.5 end-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-4 space-y-3">
                <div>
                  <h3 className="text-base font-bold text-white">{previewItem.title}</h3>
                  {previewItem.subtitle && (
                    <p className="text-xs text-slate-400 mt-0.5">{previewItem.subtitle}</p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {onInsertOverlay && (
                    <button
                      type="button"
                      onClick={() => handleInsert(previewItem.title, previewItem.category, previewItem.img)}
                      className="flex items-center gap-1.5 rounded-lg bg-cyan-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-cyan-500 transition"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {isAr ? "إدراج في المشهد الحالي" : "Insert into Current Scene"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDownload(previewItem.title, previewItem.img)}
                    className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs text-slate-200 hover:bg-white/10 transition"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {isAr ? "تنزيل" : "Download"}
                  </button>
                  <a
                    href={previewItem.img.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs text-slate-200 hover:bg-white/10 transition"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {isAr ? "المصدر" : "Source"}
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
