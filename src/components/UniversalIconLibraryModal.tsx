import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Grid,
  Layers,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  drawUniversalIcon,
  ICON_CATEGORIES,
  ICON_PRESENTATION_STYLES,
  UNIVERSAL_ICON_ATLAS,
  type IconCategoryId,
  type IconPresentationStyle,
  type UniversalIconItem,
} from "../utils/universalIconAtlas";

interface UniversalIconLibraryModalProps {
  lang: "ar" | "en";
  onClose: () => void;
  onCaptureFrame?: (dataUrl: string, title: string) => void;
  onSelectIcon?: (item: UniversalIconItem) => void;
}

const IconPreviewCanvas: React.FC<{
  item: UniversalIconItem;
  styleMode: IconPresentationStyle;
  size: number;
  className?: string;
}> = React.memo(({ item, styleMode, size, className }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    drawUniversalIcon(ctx, item, size / 2, size / 2, size, styleMode);
  }, [item, styleMode, size]);
  return <canvas ref={ref} style={{ width: size, height: size }} className={className} />;
});

IconPreviewCanvas.displayName = "IconPreviewCanvas";

export const UniversalIconLibraryModal: React.FC<UniversalIconLibraryModalProps> = ({
  lang,
  onClose,
  onCaptureFrame,
  onSelectIcon,
}) => {
  const isAr = lang === "ar";
  const [category, setCategory] = useState<IconCategoryId>("all");
  const [search, setSearch] = useState("");
  const [styleMode, setStyleMode] = useState<IconPresentationStyle>("ceramic_3d");
  const [selected, setSelected] = useState<UniversalIconItem>(UNIVERSAL_ICON_ATLAS[0]);
  const [copied, setCopied] = useState(false);
  const [sentToCanvas, setSentToCanvas] = useState(false);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { all: UNIVERSAL_ICON_ATLAS.length };
    for (const item of UNIVERSAL_ICON_ATLAS) {
      map[item.category] = (map[item.category] || 0) + 1;
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return UNIVERSAL_ICON_ATLAS.filter((it) => {
      if (category !== "all" && it.category !== category) return false;
      if (!q) return true;
      return (
        it.ar.toLowerCase().includes(q) ||
        it.en.toLowerCase().includes(q) ||
        it.code.toLowerCase().includes(q) ||
        it.tags.toLowerCase().includes(q)
      );
    });
  }, [category, search]);

  const renderHighResDataUrl = (item: UniversalIconItem, px = 512): string => {
    const off = document.createElement("canvas");
    off.width = px;
    off.height = px;
    const ctx = off.getContext("2d");
    if (!ctx) return "";
    ctx.clearRect(0, 0, px, px);
    drawUniversalIcon(ctx, item, px / 2, px / 2, px * 0.9, styleMode);
    return off.toDataURL("image/png");
  };

  const handleDownloadPng = (item: UniversalIconItem) => {
    const url = renderHighResDataUrl(item, 512);
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = `icon_${item.id}_${styleMode}.png`;
    a.click();
  };

  const handleCopyPng = async (item: UniversalIconItem) => {
    try {
      const off = document.createElement("canvas");
      off.width = 512;
      off.height = 512;
      const ctx = off.getContext("2d");
      if (!ctx) return;
      drawUniversalIcon(ctx, item, 256, 256, 460, styleMode);
      const blob = await new Promise<Blob | null>((res) => off.toBlob(res, "image/png"));
      if (!blob) return;
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      handleDownloadPng(item);
    }
  };

  const handleSendToCanvas = (item: UniversalIconItem) => {
    if (!onCaptureFrame) return;
    const url = renderHighResDataUrl(item, 512);
    if (!url) return;
    onCaptureFrame(url, isAr ? item.ar : item.en);
    setSentToCanvas(true);
    setTimeout(() => setSentToCanvas(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#06090F]/96 text-slate-100 backdrop-blur-md"
      dir={isAr ? "rtl" : "ltr"}
    >
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[#0C101A] border-b border-indigo-500/30 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 via-sky-500 to-indigo-500 flex items-center justify-center shadow-lg shrink-0">
            <Grid className="w-4.5 h-4.5 text-slate-950" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-extrabold text-white truncate">
              {isAr
                ? `مكتبة الأيقونات الشاملة (${UNIVERSAL_ICON_ATLAS.length}+ أيقونة متجهة)`
                : `Universal Icon Atlas (${UNIVERSAL_ICON_ATLAS.length}+ Vector Icons)`}
            </h2>
            <p className="text-[10px] text-sky-300/90 truncate">
              {isAr
                ? "شركات كبرى • برامج • مؤسسات دولية • منحنيات وأرقام • AI ونانو وفيزياء • اقتصاد وطب • مدن وقارات • حيوانات وبشر"
                : "Companies • Software • Intl Orgs • Charts & Numbers • AI, Nano & Physics • Economy & Medicine • Cities, Continents, Animals & Humans"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Search Input */}
          <div className="relative w-52 sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-2.5 pointer-events-none" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isAr ? "ابحث: Apple، NASA، DNA، الرياض..." : "Search: Apple, NASA, DNA, Tokyo..."}
              className="w-full bg-[#070A10] border border-slate-700 focus:border-sky-400 rounded-lg ps-8 pe-3 py-1.5 text-xs text-white outline-none"
            />
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600/80 text-slate-300 hover:text-white transition-colors"
            title={isAr ? "إغلاق" : "Close"}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Style Switcher Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#090D16] border-b border-slate-800/80 shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {ICON_PRESENTATION_STYLES.map((st) => {
            const active = styleMode === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setStyleMode(st.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap transition-all ${
                  active
                    ? "bg-indigo-500 border-indigo-300 text-white shadow"
                    : "bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500"
                }`}
              >
                {isAr ? st.ar : st.en}
              </button>
            );
          })}
        </div>
        <span className="text-[11px] font-mono text-slate-400">
          {isAr ? `النتائج: ${filtered.length}` : `Showing: ${filtered.length}`}
        </span>
      </div>

      {/* Main 3-Column Body */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[225px_1fr_270px] overflow-hidden">
        {/* LEFT: Categories Sidebar */}
        <aside className="bg-[#0B0F18] border-e border-slate-800 overflow-y-auto p-2 space-y-1">
          {ICON_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-[11px] font-semibold transition-colors ${
                  active
                    ? "bg-slate-800 text-white border border-sky-400/50"
                    : "text-slate-300 hover:bg-slate-900 border border-transparent"
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span className="truncate">{isAr ? cat.ar : cat.en}</span>
                </span>
                <span className="text-[10px] font-mono text-slate-400 bg-slate-950/70 px-1.5 py-0.5 rounded">
                  {categoryCounts[cat.id] || 0}
                </span>
              </button>
            );
          })}
        </aside>

        {/* CENTER: Live Vector Icon Grid */}
        <main className="overflow-y-auto p-4 bg-[#070A11]">
          {filtered.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2">
              <Search className="w-8 h-8 opacity-40" />
              <p className="text-sm font-semibold">
                {isAr ? "لا توجد أيقونات مطابقة للبحث" : "No matching icons found"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-6 gap-2.5">
              {filtered.map((item) => {
                const isSelected = selected?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelected(item)}
                    className={`group flex flex-col items-center gap-1.5 p-2.5 rounded-xl border transition-all ${
                      isSelected
                        ? "bg-slate-800/90 border-sky-400 shadow-lg shadow-sky-500/15 scale-[1.02]"
                        : "bg-slate-900/70 border-slate-800 hover:border-slate-600 hover:bg-slate-800/60"
                    }`}
                  >
                    <IconPreviewCanvas
                      item={item}
                      styleMode={styleMode}
                      size={64}
                      className="transition-transform group-hover:scale-105"
                    />
                    <span className="text-[10px] font-bold text-slate-200 text-center leading-tight line-clamp-1">
                      {isAr ? item.ar : item.en}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </main>

        {/* RIGHT: High-Res Inspector & Actions */}
        <aside className="bg-[#0B0F18] border-s border-slate-800 p-4 flex flex-col gap-3 overflow-y-auto">
          {selected && (
            <>
              <div
                className={`rounded-2xl p-6 flex items-center justify-center border ${
                  styleMode === "glass_carbon"
                    ? "bg-[#0D1017] border-indigo-500/40"
                    : styleMode === "astra_minimal"
                    ? "bg-[#F4F7FA] border-emerald-400/40"
                    : "bg-[#F5F1E8] border-amber-500/30"
                }`}
              >
                <IconPreviewCanvas item={selected} styleMode={styleMode} size={160} />
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-extrabold text-white">
                  {isAr ? selected.ar : selected.en}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {isAr ? selected.en : selected.ar}
                </p>
                <div className="flex items-center gap-1.5 pt-1">
                  <span
                    className="w-3 h-3 rounded-full border border-white/20"
                    style={{ backgroundColor: selected.primary }}
                  />
                  <span className="text-[10px] font-mono text-slate-300">{selected.primary}</span>
                  <span
                    className="w-3 h-3 rounded-full border border-white/20 ms-2"
                    style={{ backgroundColor: selected.secondary }}
                  />
                  <span className="text-[10px] font-mono text-slate-300">{selected.secondary}</span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                {onSelectIcon && (
                  <button
                    type="button"
                    onClick={() => onSelectIcon(selected)}
                    className="w-full py-2.5 rounded-lg bg-gradient-to-r from-emerald-500 to-sky-500 hover:brightness-110 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{isAr ? "استخدام هذه الأيقونة" : "Use This Icon"}</span>
                  </button>
                )}

                {onCaptureFrame && (
                  <button
                    type="button"
                    onClick={() => handleSendToCanvas(selected)}
                    className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    {sentToCanvas ? <Check className="w-4 h-4" /> : <Layers className="w-4 h-4" />}
                    <span>
                      {sentToCanvas
                        ? isAr
                          ? "تم الإرسال للكانفس!"
                          : "Sent to Canvas!"
                        : isAr
                        ? "إرسال الأيقونة للكانفس"
                        : "Send to Canvas"}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleDownloadPng(selected)}
                  className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold flex items-center justify-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  <span>{isAr ? "تحميل PNG عالي الدقة (512px)" : "Download 512px PNG"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopyPng(selected)}
                  className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>
                    {copied
                      ? isAr
                        ? "تم نسخ الصورة!"
                        : "Copied!"
                      : isAr
                      ? "نسخ كصورة PNG"
                      : "Copy PNG"}
                  </span>
                </button>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
};
