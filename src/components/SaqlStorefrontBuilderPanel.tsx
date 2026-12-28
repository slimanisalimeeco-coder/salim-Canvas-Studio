import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Globe,
  Loader2,
  Maximize2,
  Monitor,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Smartphone,
  Star,
  Store,
  Tablet,
  X,
} from "lucide-react";
import {
  SAQL_STORE_PRESETS,
  SAQL_STORE_THEMES,
  STORE_CURRENCIES,
  SaqlMeshPayload,
  SaqlProductMeta,
  SaqlViewMeta,
  StoreConfig,
  StoreCurrency,
  buildStandaloneStorefrontHtml,
  createStoreConfigFromPreset,
} from "../utils/saqlStorefrontBuilder";

interface SaqlStorefrontBuilderPanelProps {
  lang: "ar" | "en";
  products: SaqlProductMeta[];
  views: SaqlViewMeta[];
  externalPatch?: { nonce: number; patch: Partial<StoreConfig> } | null;
  onOpenProductIn3D?: (productId: string) => void;
  onNotify?: (msg: string) => void;
}

type DeviceViewport = "desktop" | "tablet" | "mobile";

async function urlToDataUrl(url: string): Promise<string> {
  const res = await fetch(url);
  const blob = await res.blob();
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : url);
    reader.onerror = () => reject(new Error("Read error"));
    reader.readAsDataURL(blob);
  });
}

function downloadHtmlFile(html: string, filename: string) {
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export const SaqlStorefrontBuilderPanel: React.FC<SaqlStorefrontBuilderPanelProps> = ({
  lang,
  products,
  views,
  externalPatch,
  onOpenProductIn3D,
  onNotify,
}) => {
  const isAr = lang === "ar";
  const tr = (ar: string, en: string) => (isAr ? ar : en);

  const [config, setConfig] = useState<StoreConfig>(() =>
    createStoreConfigFromPreset("luqayma_artisan", lang)
  );
  const [showCustomizer, setShowCustomizer] = useState(true);
  const [viewport, setViewport] = useState<DeviceViewport>("desktop");
  const [fullscreen, setFullscreen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [meshCache, setMeshCache] = useState<Record<string, SaqlMeshPayload>>({});

  useEffect(() => {
    if (!externalPatch) return;
    setConfig((prev) => {
      const nextIds =
        externalPatch.patch.enabledProductIds && externalPatch.patch.enabledProductIds.length > 0
          ? externalPatch.patch.enabledProductIds
          : prev.enabledProductIds;
      return {
        ...prev,
        ...externalPatch.patch,
        enabledProductIds: Array.from(new Set(nextIds)),
      };
    });
  }, [externalPatch]);

  // Pre-fetch WebGL 2 mesh JSON payloads so srcDoc interactive stage works instantaneously
  useEffect(() => {
    let active = true;
    const missing = products.map((p) => p.meshUrl).filter((u) => Boolean(u) && !meshCache[u]);
    if (missing.length === 0) return;
    Promise.all(
      missing.map(async (url) => {
        try {
          const res = await fetch(url);
          if (!res.ok) return null;
          const json = (await res.json()) as SaqlMeshPayload;
          return [url, json] as const;
        } catch {
          return null;
        }
      })
    ).then((entries) => {
      if (!active) return;
      const valid = entries.filter((e): e is readonly [string, SaqlMeshPayload] => e !== null);
      if (valid.length === 0) return;
      setMeshCache((prev) => {
        const next = { ...prev };
        for (const [url, data] of valid) next[url] = data;
        return next;
      });
    });
    return () => {
      active = false;
    };
  }, [products, meshCache]);

  const activeTheme = useMemo(
    () => SAQL_STORE_THEMES.find((t) => t.id === config.themeId) || SAQL_STORE_THEMES[0],
    [config.themeId]
  );

  const enabledMeshLoadedCount = useMemo(
    () => products.filter((p) => config.enabledProductIds.includes(p.id) && Boolean(meshCache[p.meshUrl])).length,
    [products, config.enabledProductIds, meshCache]
  );

  // Live preview embeds pre-loaded WebGL 2 meshes directly + links served native C++17 PNG renders
  const previewHtml = useMemo(
    () =>
      buildStandaloneStorefrontHtml({
        config,
        theme: activeTheme,
        products,
        views,
        embeddedMeshMap: meshCache,
      }),
    [config, activeTheme, products, views, meshCache]
  );

  const handleSelectPreset = (presetId: string) => {
    setConfig(createStoreConfigFromPreset(presetId, config.storeLang));
  };

  const handleToggleStoreLang = (nextLang: "ar" | "en") => {
    if (nextLang === config.storeLang) return;
    setConfig(createStoreConfigFromPreset(config.presetId, nextLang));
  };

  const handleToggleProduct = (pid: string) => {
    setConfig((prev) => {
      const exists = prev.enabledProductIds.includes(pid);
      if (exists && prev.enabledProductIds.length === 1) return prev;
      const nextIds = exists
        ? prev.enabledProductIds.filter((id) => id !== pid)
        : [...prev.enabledProductIds, pid];
      const featured = nextIds.includes(prev.featuredProductId)
        ? prev.featuredProductId
        : nextIds[0];
      return { ...prev, enabledProductIds: nextIds, featuredProductId: featured };
    });
  };

  const buildOfflineEmbeddedHtml = async (): Promise<string> => {
    const activeProds = products.filter((p) => config.enabledProductIds.includes(p.id));
    const targetProds = activeProds.length > 0 ? activeProds : products;
    const urls = new Set<string>();
    const meshUrls = new Set<string>();
    for (const p of targetProds) {
      if (p.meshUrl) meshUrls.add(p.meshUrl);
      for (const f of p.finishes) {
        const viewMap = p.renderedViews[f.id] || {};
        Object.values(viewMap).forEach((u) => {
          if (u) urls.add(u);
        });
      }
    }
    const embeddedImageMap: Record<string, string> = {};
    const embeddedMeshMap: Record<string, { positions: number[]; normals: number[]; parts: number[]; indices: number[] }> = {};
    await Promise.all([
      ...Array.from(urls).map(async (u) => {
        try {
          embeddedImageMap[u] = await urlToDataUrl(u);
        } catch {
          embeddedImageMap[u] = u;
        }
      }),
      ...Array.from(meshUrls).map(async (mUrl) => {
        try {
          const r = await fetch(mUrl);
          if (r.ok) embeddedMeshMap[mUrl] = await r.json();
        } catch {
          // fallback PNG stays available if mesh fetch skipped
        }
      }),
    ]);
    return buildStandaloneStorefrontHtml({
      config,
      theme: activeTheme,
      products,
      views,
      embeddedImageMap,
      embeddedMeshMap,
    });
  };

  const handleExportHtml = async () => {
    setExporting(true);
    try {
      const offlineHtml = await buildOfflineEmbeddedHtml();
      const slug = (config.presetId || "saql_store").toLowerCase().replace(/[^a-z0-9_]+/g, "_");
      downloadHtmlFile(offlineHtml, `${slug}_${config.themeId}.html`);
      onNotify?.(
        tr(
          "تم تصدير صفحة المتجر الكاملة مع تضمين صور C++ للعمل بدون إنترنت.",
          "Exported offline-ready storefront HTML with embedded native C++ renders."
        )
      );
    } finally {
      setExporting(false);
    }
  };

  const handleCopyHtml = async () => {
    try {
      await navigator.clipboard.writeText(previewHtml);
      setCopied(true);
      onNotify?.(tr("تم نسخ كود HTML لصفحة المتجر.", "Copied storefront HTML source to clipboard."));
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify?.(tr("تعذر النسخ تلقائياً.", "Clipboard copy unavailable."));
    }
  };

  const viewportWidthClass =
    viewport === "mobile"
      ? "w-[390px] max-w-full"
      : viewport === "tablet"
      ? "w-[768px] max-w-full"
      : "w-full";

  const storeSlug = useMemo(() => {
    const id = config.presetId || "saql";
    if (id.includes("luqayma")) return "luqayma.saql.store";
    if (id.includes("sada")) return "sada.saql.store";
    if (id.includes("wathb")) return "wathb.saql.store";
    if (id.includes("rajja") || id.includes("fragrance")) return "rajja.saql.store";
    return "atelier.saql.store";
  }, [config.presetId]);

  return (
    <div
      className={`h-full min-h-[660px] grid gap-4 ${
        showCustomizer ? "grid-cols-1 xl:grid-cols-[288px_1fr]" : "grid-cols-1"
      }`}
    >
      {/* Left Collapsible Customizer Rail */}
      {showCustomizer && (
        <div className="rounded-2xl border border-white/[0.08] bg-[#101218] p-4 flex flex-col gap-4 overflow-y-auto max-h-[calc(100vh-110px)]">
          {/* Presets */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#E5B85C]">
              <Store className="w-3.5 h-3.5" />
              <span>{tr("1. اختر نموذج المتجر", "1. Storefront Preset")}</span>
            </div>
            <div className="grid grid-cols-1 gap-1.5">
            {SAQL_STORE_PRESETS.map((preset) => {
              const active = config.presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`p-2.5 rounded-xl border text-start transition-colors ${
                    active
                      ? "border-[#E5B85C] bg-[#E5B85C]/12 text-white"
                      : "border-white/[0.07] bg-[#090A0E] text-zinc-300 hover:border-white/20"
                  }`}
                >
                  <div className="text-xs font-bold">{isAr ? preset.labelAr : preset.labelEn}</div>
                  <div className="text-[10px] text-zinc-400 mt-0.5 line-clamp-1">
                    {isAr ? preset.descAr : preset.descEn}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Visual Themes */}
        <div className="space-y-2 pt-3 border-t border-white/[0.08]">
          <div className="flex items-center gap-2 text-xs font-bold text-[#E5B85C]">
            <Palette className="w-3.5 h-3.5" />
            <span>{tr("2. الهوية اللونية", "2. Visual Theme")}</span>
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {SAQL_STORE_THEMES.map((theme) => {
              const active = config.themeId === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setConfig((c) => ({ ...c, themeId: theme.id }))}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs transition-colors ${
                    active
                      ? "border-[#E5B85C] bg-[#E5B85C]/12 text-white font-bold"
                      : "border-white/[0.07] bg-[#090A0E] text-zinc-300 hover:border-white/20"
                  }`}
                >
                  <span>{isAr ? theme.nameAr : theme.nameEn}</span>
                  <div className="flex items-center gap-1">
                    {theme.swatches.map((hex, i) => (
                      <span
                        key={i}
                        className="w-3.5 h-3.5 rounded-full border border-white/25"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Identity & Currency */}
        <div className="space-y-2.5 pt-3 border-t border-white/[0.08] text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-bold text-[#E5B85C]">
              <Globe className="w-3.5 h-3.5" />
              <span>{tr("3. بيانات المتجر", "3. Brand Details")}</span>
            </div>
            <div className="flex rounded-md border border-white/[0.12] overflow-hidden text-[10px] font-bold">
              <button
                type="button"
                onClick={() => handleToggleStoreLang("ar")}
                className={`px-2 py-0.5 ${config.storeLang === "ar" ? "bg-[#E5B85C] text-[#0A0B0E]" : "bg-[#090A0E] text-zinc-400"}`}
              >
                AR
              </button>
              <button
                type="button"
                onClick={() => handleToggleStoreLang("en")}
                className={`px-2 py-0.5 ${config.storeLang === "en" ? "bg-[#E5B85C] text-[#0A0B0E]" : "bg-[#090A0E] text-zinc-400"}`}
              >
                EN
              </button>
            </div>
          </div>

          <input
            type="text"
            value={config.brandName}
            onChange={(e) => setConfig((c) => ({ ...c, brandName: e.target.value }))}
            placeholder={tr("اسم المتجر", "Store name")}
            className="w-full px-3 py-1.5 rounded-lg bg-[#090A0E] border border-white/[0.10] text-xs font-bold focus:border-[#E5B85C] outline-none"
          />
          <input
            type="text"
            value={config.heroTitle}
            onChange={(e) => setConfig((c) => ({ ...c, heroTitle: e.target.value }))}
            placeholder={tr("عنوان الواجهة الرئيسية", "Hero headline")}
            className="w-full px-3 py-1.5 rounded-lg bg-[#090A0E] border border-white/[0.10] text-xs focus:border-[#E5B85C] outline-none"
          />
          <input
            type="text"
            value={config.promoBar}
            onChange={(e) => setConfig((c) => ({ ...c, promoBar: e.target.value }))}
            placeholder={tr("شريط العروض العلوي", "Top promo bar")}
            className="w-full px-3 py-1.5 rounded-lg bg-[#090A0E] border border-white/[0.10] text-[11px] focus:border-[#E5B85C] outline-none"
          />

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="text-[10px] text-zinc-400 block">{tr("العملة", "Currency")}</span>
              <select
                value={config.currency}
                onChange={(e) => setConfig((c) => ({ ...c, currency: e.target.value as StoreCurrency }))}
                className="w-full px-2 py-1.5 rounded-lg bg-[#090A0E] border border-white/[0.10] text-xs"
              >
                {(Object.keys(STORE_CURRENCIES) as StoreCurrency[]).map((cur) => (
                  <option key={cur} value={cur}>
                    {cur} ({isAr ? STORE_CURRENCIES[cur].symbolAr : STORE_CURRENCIES[cur].symbolEn})
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-[10px] text-zinc-400 block">{tr("الخصم %", "Discount %")}</span>
              <input
                type="number"
                min={0}
                max={60}
                value={config.discountPercent}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, discountPercent: Math.max(0, Math.min(60, Number(e.target.value) || 0)) }))
                }
                className="w-full px-2 py-1.5 rounded-lg bg-[#090A0E] border border-white/[0.10] text-xs tabular-nums"
              />
            </label>
          </div>
        </div>

        {/* Products Selector */}
        <div className="space-y-2 pt-3 border-t border-white/[0.08]">
          <div className="text-xs font-bold text-[#E5B85C]">
            {tr(`4. منتجات المتجر (${config.enabledProductIds.length}/${products.length})`, `4. Store Products (${config.enabledProductIds.length}/${products.length})`)}
          </div>
          <div className="space-y-1.5">
            {products.map((p) => {
              const enabled = config.enabledProductIds.includes(p.id);
              const isHero = config.featuredProductId === p.id;
              const thumb = p.renderedViews[p.defaultFinish]?.thumb;
              return (
                <div
                  key={p.id}
                  className={`flex items-center gap-2 p-1.5 rounded-lg border transition-colors ${
                    enabled ? "border-white/[0.10] bg-[#090A0E]" : "border-white/[0.04] bg-[#090A0E]/40 opacity-55"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={() => handleToggleProduct(p.id)}
                    className="accent-[#E5B85C] shrink-0"
                  />
                  <img
                    src={thumb}
                    alt={p.nameEn}
                    className="w-10 h-8 rounded object-cover border border-white/10 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-bold truncate">{isAr ? p.nameAr : p.nameEn}</div>
                    <div className="text-[10px] text-zinc-400 truncate">{isAr ? p.categoryAr : p.categoryEn}</div>
                  </div>
                  <button
                    type="button"
                    disabled={!enabled}
                    onClick={() => setConfig((c) => ({ ...c, featuredProductId: p.id }))}
                    title={tr("تعيين كمنتج البطل الرئيسي", "Set as Hero Product")}
                    className={`p-1 rounded ${isHero ? "text-[#E5B85C]" : "text-zinc-600 hover:text-[#E5B85C]"}`}
                  >
                    <Star className={`w-3.5 h-3.5 ${isHero ? "fill-amber-400" : ""}`} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Export Actions */}
        <div className="space-y-2 pt-3 mt-auto border-t border-white/[0.08]">
          <button
            type="button"
            disabled={exporting}
            onClick={() => void handleExportHtml()}
            className="w-full py-2.5 px-3 rounded-xl bg-[#E5B85C] hover:bg-[#eec56e] text-[#0A0B0E] text-xs font-black flex items-center justify-center gap-2 disabled:opacity-60 transition-colors"
          >
            {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            <span>
              {exporting
                ? tr("جاري تضمين صور C++...", "Embedding C++ renders...")
                : tr("تصدير صفحة المتجر (.HTML)", "Export Storefront (.HTML)")}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopyHtml()}
            className="w-full py-2 px-3 rounded-xl border border-white/[0.12] hover:bg-white/[0.06] text-xs font-semibold flex items-center justify-center gap-2 text-zinc-200 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? tr("تم النسخ!", "Copied!") : tr("نسخ كود HTML", "Copy HTML Code")}</span>
          </button>
        </div>
      </div>
      )}

      {/* Right Interactive Live Storefront Presentation Stage */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#101218] flex flex-col overflow-hidden min-h-[660px]">
        {/* Top Studio Toolbar */}
        <div className="px-4 py-2.5 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setShowCustomizer((v) => !v)}
              className="px-2.5 py-1 rounded-lg border border-white/[0.10] bg-white/[0.04] hover:bg-white/[0.08] text-[11px] font-bold text-zinc-200 flex items-center gap-1.5"
            >
              {showCustomizer ? <PanelLeftClose className="w-3.5 h-3.5 text-[#E5B85C]" /> : <PanelLeftOpen className="w-3.5 h-3.5 text-[#E5B85C]" />}
              <span>{showCustomizer ? tr("توسيع المسرح", "Wide Stage") : tr("لوحة الهوية", "Customize")}</span>
            </button>
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/40 border border-white/[0.06]">
              <span className="w-2 h-2 rounded-full bg-[#FF5F56]" />
              <span className="w-2 h-2 rounded-full bg-[#FFBD2E]" />
              <span className="w-2 h-2 rounded-full bg-[#27C93F]" />
              <span className="font-mono text-[10px] text-zinc-400 ms-1.5">{storeSlug}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setFullscreen(true)}
              className="px-3 py-1 rounded-lg bg-[#E5B85C] hover:bg-[#eec56e] text-[11px] font-black text-[#0A0B0E] flex items-center gap-1.5 transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>{tr("ملء الشاشة", "Fullscreen")}</span>
            </button>
            {onOpenProductIn3D && (
              <button
                type="button"
                onClick={() => onOpenProductIn3D(config.featuredProductId)}
                className="px-2.5 py-1 rounded-lg border border-white/[0.10] hover:border-[#E5B85C]/50 text-[11px] text-zinc-300 hover:text-white"
              >
                {tr("مسرح WebGL 2 الحر", "3D Stage")}
              </button>
            )}
            <div className="flex items-center rounded-lg border border-white/[0.10] overflow-hidden">
              {(
                [
                  { id: "desktop", icon: Monitor },
                  { id: "tablet", icon: Tablet },
                  { id: "mobile", icon: Smartphone },
                ] as const
              ).map(({ id, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setViewport(id)}
                  className={`p-1.5 ${
                    viewport === id ? "bg-[#E5B85C] text-[#0A0B0E]" : "bg-[#090A0E] text-zinc-400 hover:text-white"
                  }`}
                  title={id}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Interactive Store Showcase Strip */}
        <div className="px-4 py-2 border-b border-white/[0.06] bg-[#0B0D12] flex items-center gap-2 overflow-x-auto shrink-0">
          <span className="text-[10px] font-bold text-zinc-500 whitespace-nowrap shrink-0">
            {tr("معرض المتاجر:", "Showcase:")}
          </span>
          {SAQL_STORE_PRESETS.map((preset) => {
            const active = config.presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset.id)}
                className={`px-3 py-1 rounded-lg border text-[11px] font-bold whitespace-nowrap transition-colors shrink-0 ${
                  active
                    ? "border-[#E5B85C] bg-[#E5B85C] text-[#0A0B0E]"
                    : "border-white/[0.08] bg-white/[0.02] text-zinc-300 hover:border-white/25 hover:text-white"
                }`}
              >
                {isAr ? preset.labelAr.split("(")[0].split("—")[0].trim() : preset.labelEn}
              </button>
            );
          })}
        </div>

        <div className="flex-1 bg-[#07080B] p-3 flex justify-center overflow-auto">
          <iframe
            key={`${config.presetId}_${config.themeId}_${config.storeLang}_${config.currency}_${enabledMeshLoadedCount > 0 ? "m" : "p"}`}
            title={config.brandName}
            srcDoc={previewHtml}
            sandbox="allow-scripts allow-same-origin allow-forms"
            className={`${viewportWidthClass} h-full min-h-[700px] rounded-xl border border-white/[0.10] shadow-2xl bg-black transition-all duration-200`}
          />
        </div>
      </div>

      {/* Fullscreen Live Interactive Preview Modal */}
      {fullscreen && (
        <div className="fixed inset-0 z-[80] bg-black/95 flex flex-col">
          <div className="h-12 px-4 border-b border-slate-800 bg-[#0A0C12] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-black text-amber-300 text-sm truncate">{config.brandName}</span>
              <span className="text-[11px] text-slate-400 hidden md:inline">
                {tr("معاينة ملء الشاشة التفاعلية — C++17 + WebGL 2", "Fullscreen Interactive Storefront — C++17 + WebGL 2")}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden sm:flex items-center rounded-lg border border-slate-700 overflow-hidden">
                {(
                  [
                    { id: "desktop", icon: Monitor },
                    { id: "tablet", icon: Tablet },
                    { id: "mobile", icon: Smartphone },
                  ] as const
                ).map(({ id, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setViewport(id)}
                    className={`p-1.5 ${
                      viewport === id ? "bg-amber-500 text-slate-950" : "bg-slate-900 text-slate-400 hover:text-white"
                    }`}
                    title={id}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={exporting}
                onClick={() => void handleExportHtml()}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5"
              >
                {exporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                <span>{tr("تصدير HTML", "Export HTML")}</span>
              </button>
              <button
                type="button"
                onClick={() => setFullscreen(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs font-bold text-slate-200 flex items-center gap-1"
              >
                <X className="w-4 h-4" />
                <span>{tr("إغلاق", "Exit")}</span>
              </button>
            </div>
          </div>
          <div className="flex-1 p-3 flex justify-center overflow-auto bg-[#050609]">
            <iframe
              key={`fs_${config.presetId}_${config.themeId}_${config.storeLang}_${config.currency}_${enabledMeshLoadedCount > 0 ? "m" : "p"}`}
              title={`${config.brandName} Fullscreen`}
              srcDoc={previewHtml}
              sandbox="allow-scripts allow-same-origin allow-forms"
              className={`${viewportWidthClass} h-full rounded-xl border border-slate-700/80 shadow-2xl bg-black`}
            />
          </div>
        </div>
      )}
    </div>
  );
};
