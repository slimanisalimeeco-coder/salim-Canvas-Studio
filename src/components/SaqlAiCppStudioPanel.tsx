import React, { useState } from "react";
import {
  AlertCircle,
  Box,
  Check,
  Code2,
  Copy,
  Cpu,
  Download,
  Loader2,
  Sparkles,
  Store,
  Trash2,
  Wand2,
} from "lucide-react";
import { SAQL_BLENDER_MATERIAL_PRESETS, SAQL_CAD_ARCHETYPES } from "../utils/saqlCadArchetypes";
import type { SaqlProductMeta, StoreConfig } from "../utils/saqlStorefrontBuilder";

interface SaqlAiCppStudioPanelProps {
  lang: "ar" | "en";
  generatedProducts: SaqlProductMeta[];
  onProductsGenerated: (newProducts: SaqlProductMeta[], storeOverride?: Partial<StoreConfig> | null) => void;
  onDeleteGenerated: (productId: string) => void;
  onOpenIn3D: (productId: string) => void;
  onApplyToStorefront: (productId: string) => void;
  onOpenGeneratedStorefront?: () => void;
  onNotify?: (msg: string) => void;
}

const AI_IDEAS_AR = [
  "متجر أحذية وَثْب الرياضية بتفكيك الطبقات وهوية برتقالية جريئة",
  "علامة صدى ومَوج لسماعات الأذن والستوديو بهوية لافندر ناعمة",
  "متجر لُقيمة للحلويات المحشوة الفاخرة بألوان الباستيل المتغيرة",
  "متجر رَجَّة للعصائر الطبيعية وعطور الفواكه بهوية مرجانية مشرقة",
];

const AI_IDEAS_EN = [
  "Wathb athletic carbon runner flagship in bold ember orange",
  "Sada audio & wireless earbuds boutique in soft studio lavender",
  "Luqayma interactive artisan dessert store in pastel bloom hues",
  "Rajja two-tone craft beverage & botanical store in coral citrus",
];

function downloadText(content: string, filename: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export const SaqlAiCppStudioPanel: React.FC<SaqlAiCppStudioPanelProps> = ({
  lang,
  generatedProducts,
  onProductsGenerated,
  onDeleteGenerated,
  onOpenIn3D,
  onApplyToStorefront,
  onOpenGeneratedStorefront,
  onNotify,
}) => {
  const isAr = lang === "ar";
  const tr = (ar: string, en: string) => (isAr ? ar : en);

  // AI Architect state
  const [aiPrompt, setAiPrompt] = useState(
    isAr
      ? "متجر كاميرات كلاسيكية فاخرة وسماعات استوديو بهوية داكنة ونحاس مصقول"
      : "Luxury rangefinder camera and studio audio flagship in obsidian and brass"
  );
  const [productCount, setProductCount] = useState(2);
  const [aiRunning, setAiRunning] = useState(false);
  const [aiError, setAiError] = useState<{ msg: string; billing: boolean } | null>(null);
  const [lastModelUsed, setLastModelUsed] = useState<string | null>(null);

  // Direct C++17 Parametric Synthesizer state
  const [archId, setArchId] = useState(SAQL_CAD_ARCHETYPES[0].id);
  const selectedArch = SAQL_CAD_ARCHETYPES.find((a) => a.id === archId) || SAQL_CAD_ARCHETYPES[0];
  const [customNameAr, setCustomNameAr] = useState(selectedArch.nameAr);
  const [customNameEn, setCustomNameEn] = useState(selectedArch.nameEn);
  const [customPrice, setCustomPrice] = useState(selectedArch.priceUsd);
  const [roughnessOverride, setRoughnessOverride] = useState(selectedArch.finishes[0].roughness);
  const [metalnessOverride, setMetalnessOverride] = useState(selectedArch.finishes[0].metalness);
  const [matTypeOverride, setMatTypeOverride] = useState<number>(selectedArch.matType);
  const [cppRunning, setCppRunning] = useState(false);
  const [cppError, setCppError] = useState<string | null>(null);

  // Source Inspector
  const [inspectingId, setInspectingId] = useState<string | null>(null);
  const [copiedCpp, setCopiedCpp] = useState(false);
  const inspectedProd = generatedProducts.find((p) => p.id === inspectingId) || generatedProducts[0] || null;

  const handleSelectArchetype = (id: string) => {
    const found = SAQL_CAD_ARCHETYPES.find((a) => a.id === id);
    if (!found) return;
    setArchId(id);
    setCustomNameAr(found.nameAr);
    setCustomNameEn(found.nameEn);
    setCustomPrice(found.priceUsd);
    setRoughnessOverride(found.finishes[0].roughness);
    setMetalnessOverride(found.finishes[0].metalness);
    setMatTypeOverride(found.matType);
    setCppError(null);
  };

  const handleRunAiGenerate = async () => {
    if (!aiPrompt.trim() || aiRunning) return;
    setAiRunning(true);
    setAiError(null);
    setLastModelUsed(null);
    try {
      const res = await fetch("/api/saql/ai-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: aiPrompt.trim(),
          lang,
          productCount,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError({
          msg: data?.error || tr("تعذر تشغيل الذكاء الاصطناعي حالياً.", "AI generation request failed."),
          billing: Boolean(data?.requiresBillingOrKey),
        });
        return;
      }
      const created: SaqlProductMeta[] = Array.isArray(data?.products) ? data.products : [];
      if (created.length === 0) {
        setAiError({
          msg: tr("لم يتم إنشاء أي مجسمات.", "No C++17 products were synthesized."),
          billing: false,
        });
        return;
      }
      const store = data?.store;
      const storeOverride: Partial<StoreConfig> | null = store
        ? {
            themeId: store.themeId || "atelier_noir",
            currency: store.currency || "USD",
            brandName: isAr ? store.brandNameAr || store.brandNameEn : store.brandNameEn || store.brandNameAr,
            brandMark: store.brandMark || (isAr ? "ص" : "S"),
            tagline: isAr ? store.taglineAr || store.taglineEn : store.taglineEn || store.taglineAr,
            promoBar: isAr ? store.promoBarAr || store.promoBarEn : store.promoBarEn || store.promoBarAr,
            heroEyebrow: isAr ? store.heroEyebrowAr || store.heroEyebrowEn : store.heroEyebrowEn || store.heroEyebrowAr,
            heroTitle: isAr ? store.heroTitleAr || store.heroTitleEn : store.heroTitleEn || store.heroTitleAr,
            heroSubtitle: isAr ? store.heroSubtitleAr || store.heroSubtitleEn : store.heroSubtitleEn || store.heroSubtitleAr,
            discountPercent: Number(store.discountPercent) || 0,
          }
        : null;
      setLastModelUsed(data?.modelUsed || "ai");
      setInspectingId(created[0].id);
      onProductsGenerated(created, storeOverride);
      onNotify?.(
        tr(
          `تم تصميم وتصيير ${created.length} منتج جديد بالذكاء الاصطناعي ومحرك C++17!`,
          `Generated & C++17-rendered ${created.length} new products via AI!`
        )
      );
    } catch (err: unknown) {
      setAiError({
        msg: err instanceof Error ? err.message : String(err),
        billing: false,
      });
    } finally {
      setAiRunning(false);
    }
  };

  const handleRunDirectCpp = async () => {
    if (cppRunning) return;
    setCppRunning(true);
    setCppError(null);
    try {
      const tweakedFinishes = selectedArch.finishes.map((f, idx) =>
        idx === 0
          ? { ...f, roughness: roughnessOverride, metalness: metalnessOverride, matType: matTypeOverride }
          : {
              ...f,
              roughness: Math.max(0.08, Math.min(0.9, roughnessOverride + (idx === 1 ? 0.06 : 0.02))),
              matType: matTypeOverride,
            }
      );
      const res = await fetch("/api/saql/cpp-render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nameAr: customNameAr.trim() || selectedArch.nameAr,
          nameEn: customNameEn.trim() || selectedArch.nameEn,
          categoryAr: selectedArch.categoryAr,
          categoryEn: selectedArch.categoryEn,
          priceUsd: Math.max(15, Number(customPrice) || selectedArch.priceUsd),
          summaryAr: selectedArch.summaryAr,
          summaryEn: selectedArch.summaryEn,
          emissiveStrength: selectedArch.emissiveStrength,
          matType: matTypeOverride,
          primitives: selectedArch.primitives,
          finishes: tweakedFinishes,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.product) {
        setCppError(data?.error || tr("فشل التصيير بـ C++17.", "Native C++17 synthesis failed."));
        return;
      }
      const created: SaqlProductMeta = data.product;
      setInspectingId(created.id);
      onProductsGenerated([created], null);
      onNotify?.(
        tr(
          `تم تصيير "${created.nameAr}" (12 صورة PNG + شبكة WebGL 2) من محرك C++17 الأصلي.`,
          `Synthesized "${created.nameEn}" (12 PNGs + WebGL 2 mesh) straight from native C++17.`
        )
      );
    } catch (err: unknown) {
      setCppError(err instanceof Error ? err.message : String(err));
    } finally {
      setCppRunning(false);
    }
  };

  const handleCopyCpp = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCpp(true);
      onNotify?.(tr("تم نسخ كود C++17 بنجاح.", "Copied native C++17 source code."));
      setTimeout(() => setCopiedCpp(false), 1800);
    } catch {
      onNotify?.(tr("تعذر النسخ التلقائي.", "Clipboard unavailable."));
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Hero Strip */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#101218] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#E5B85C]">
            <Cpu className="w-4 h-4" />
            <span>{tr("معمارية الذكاء الاصطناعي + خامات Blender Principled BSDF في C++17", "AI CAD Architect + Blender Principled BSDF C++17 Engine")}</span>
          </div>
          <h2 className="text-xl font-black tracking-tight text-[#F4F4F0]">
            {tr("ولّد متاجر ومنتجات ثلاثية الأبعاد كاملة بكود C++17 وخامات بلندر أصلية", "Synthesize Storefronts & 3D Products with Native C++17 Blender Shaders")}
          </h2>
          <p className="text-xs text-zinc-400 max-w-2xl leading-relaxed">
            {tr(
              "يصمّم الذكاء الاصطناعي هوية المتجر وبنية المجسمات الهندسية، بينما يتولى المحرك الأصلي saql/ai_synth.cpp توليد الشبكة وخامات Principled BSDF الإجرائية (Clearcoat + SSS + Velvet Sheen + Glass BSDF) عبر 12 صورة PNG بدقة 2×2 Supersampled.",
              "AI designs your storefront copy and parametric CAD assembly tree, then our compiled C++17 binary (saql/ai_synth.cpp) generates the triangle mesh and 12 lossless 2x2 supersampled Principled BSDF PNG renders (Clearcoat, SSS, Anisotropy & Glass BSDF) with zero image generators."
            )}
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-zinc-400 font-mono shrink-0">
          <span>C++17 · g++ -O3</span>
          <span aria-hidden="true">·</span>
          <span className="text-emerald-300 font-semibold">Principled BSDF</span>
          <span aria-hidden="true">·</span>
          <span>0 Img Gens</span>
        </div>
      </div>

      {/* Dual Generator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 1. AI Storefront + C++17 Generator */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#101218] p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-black text-[#F4F4F0]">
              <Sparkles className="w-4 h-4 text-[#E5B85C]" />
              <span>{tr("1. التوليد بالذكاء الاصطناعي + C++17", "1. AI Storefront + C++17 Architect")}</span>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-slate-700 bg-[#06070B] p-0.5 text-[11px]">
              {[1, 2, 3].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setProductCount(n)}
                  className={`px-2 py-0.5 rounded font-bold ${
                    productCount === n ? "bg-amber-500 text-slate-950" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {n} {tr("منتج", "obj")}
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={3}
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder={tr("صف المتجر والمنتجات التي تريد توليدها بالذكاء الاصطناعي...", "Describe the store and 3D products you want AI to architect...")}
            className="w-full p-3 rounded-xl bg-[#06070B] border border-slate-700 focus:border-amber-400 outline-none text-xs leading-relaxed resize-none"
          />

          <div className="flex flex-wrap gap-1.5">
            {(isAr ? AI_IDEAS_AR : AI_IDEAS_EN).map((idea) => (
              <button
                key={idea}
                type="button"
                onClick={() => setAiPrompt(idea)}
                className="px-2.5 py-1 rounded-lg border border-slate-800 bg-[#06070B] hover:border-amber-400/50 text-[10px] text-slate-300 text-start transition-colors"
              >
                {idea}
              </button>
            ))}
          </div>

          {aiError && (
            <div className="p-3 rounded-xl border border-rose-800/80 bg-rose-950/40 text-rose-200 text-[11px] flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <div className="space-y-1">
                <div className="font-bold">
                  {aiError.billing
                    ? tr(
                        "مفتاح الذكاء الاصطناعي يحتاج تفعيل الفوترة أو التبديل لمزود فعّال.",
                        "AI provider key requires billing or an active key."
                      )
                    : tr("تعذر إتمام التوليد بالذكاء الاصطناعي", "AI generation error")}
                </div>
                <div className="text-rose-300/90 leading-relaxed">{aiError.msg}</div>
                {aiError.billing && (
                  <div className="text-amber-200 font-semibold">
                    {tr(
                      "يمكنك تحديث المفتاح من قائمة Settings > Secrets، أو استخدام المصنّع الفوري بـ C++17 بالجانب المقابل بدون أي انتظار.",
                      "Update your key in Settings > Secrets, or use the instant native C++17 Parametric Synthesizer right beside this panel."
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {lastModelUsed && (
            <div className="px-3 py-2.5 rounded-lg border border-emerald-800/60 bg-emerald-950/30 text-emerald-200 text-[11px] flex flex-wrap items-center justify-between gap-2">
              <div>
                {tr("اكتمل التوليد والتصيير بنجاح عبر:", "Completed synthesis via:")}{" "}
                <span className="font-mono font-bold">{lastModelUsed}</span> + <span className="font-mono font-bold">g++ -O3 C++17</span>
              </div>
              {onOpenGeneratedStorefront && (
                <button
                  type="button"
                  onClick={onOpenGeneratedStorefront}
                  className="px-2.5 py-1 rounded-md bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-[11px] flex items-center gap-1"
                >
                  <Store className="w-3 h-3" />
                  <span>{tr("فتح المتجر التفاعلي 3D", "Open Interactive Storefront")}</span>
                </button>
              )}
            </div>
          )}

          <button
            type="button"
            disabled={aiRunning || !aiPrompt.trim()}
            onClick={() => void handleRunAiGenerate()}
            className="mt-auto w-full py-2.5 px-4 rounded-xl bg-[#E5B85C] hover:bg-[#eec56e] text-[#0A0B0E] text-xs font-black flex items-center justify-center gap-2 disabled:opacity-55 transition-colors"
          >
            {aiRunning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>
              {aiRunning
                ? tr("جاري تصميم الـ CAD وتصيير C++17...", "Architecting CAD & rendering in C++17...")
                : tr("توليد المتجر والمجسمات بالذكاء الاصطناعي + C++17", "Generate Store & 3D Meshes (AI + C++17)")}
            </span>
          </button>
        </div>

        {/* 2. Instant Direct Native C++17 Parametric Synthesizer */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#101218] p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-black text-emerald-300">
              <Wand2 className="w-4 h-4" />
              <span>{tr("2. المصنّع الفوري بـ C++17 الأصلي", "2. Instant Native C++17 Synthesizer")}</span>
            </div>
            <span className="text-[10px] font-mono text-emerald-400">saql_synth</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {SAQL_CAD_ARCHETYPES.map((arch) => {
              const active = arch.id === archId;
              return (
                <button
                  key={arch.id}
                  type="button"
                  onClick={() => handleSelectArchetype(arch.id)}
                  className={`p-2 rounded-xl border text-start transition-colors ${
                    active
                      ? "border-emerald-400 bg-emerald-500/15 text-white"
                      : "border-slate-800 bg-[#06070B] text-slate-300 hover:border-slate-600"
                  }`}
                >
                  <div className="text-[11px] font-bold truncate">{isAr ? arch.nameAr : arch.nameEn}</div>
                  <div className="text-[9px] text-slate-400 truncate mt-0.5">{isAr ? arch.categoryAr : arch.categoryEn}</div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <input
              type="text"
              value={isAr ? customNameAr : customNameEn}
              onChange={(e) => (isAr ? setCustomNameAr(e.target.value) : setCustomNameEn(e.target.value))}
              placeholder={tr("اسم المنتج", "Product name")}
              className="sm:col-span-2 px-3 py-1.5 rounded-lg bg-[#06070B] border border-slate-700 text-xs font-bold"
            />
            <input
              type="number"
              min={15}
              value={customPrice}
              onChange={(e) => setCustomPrice(Number(e.target.value) || 0)}
              placeholder="USD"
              className="px-3 py-1.5 rounded-lg bg-[#06070B] border border-slate-700 text-xs tabular-nums font-bold"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="font-semibold text-slate-300">{tr("خامة Blender Principled BSDF", "Blender Principled BSDF Preset")}</span>
              <span className="font-mono text-[10px] text-emerald-300">
                matType={matTypeOverride}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {SAQL_BLENDER_MATERIAL_PRESETS.map((preset) => {
                const isSelected = matTypeOverride === preset.matType;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setMatTypeOverride(preset.matType);
                      setMetalnessOverride(preset.metalness);
                      setRoughnessOverride(preset.roughness);
                    }}
                    title={isAr ? preset.descAr : preset.descEn}
                    className={`p-2 rounded-lg border text-start transition-colors flex items-center gap-2 ${
                      isSelected
                        ? "border-amber-400 bg-amber-400/12 text-white"
                        : "border-slate-800 bg-[#06070B] text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full shrink-0 border border-white/25"
                      style={{ backgroundColor: preset.swatchHex }}
                    />
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold truncate">{isAr ? preset.nameAr : preset.nameEn}</div>
                      <div className="text-[9px] text-slate-400 font-mono truncate">
                        CC {preset.clearcoat.toFixed(1)} · R {preset.roughness.toFixed(2)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-[11px]">
            <label className="space-y-1">
              <div className="flex justify-between text-slate-400">
                <span>{tr("المعدنية Metalness", "Metalness")}</span>
                <span className="font-mono text-amber-300">{metalnessOverride.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.04}
                max={0.98}
                step={0.02}
                value={metalnessOverride}
                onChange={(e) => setMetalnessOverride(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between text-slate-400">
                <span>{tr("الخشونة Roughness", "Roughness")}</span>
                <span className="font-mono text-amber-300">{roughnessOverride.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.08}
                max={0.75}
                step={0.02}
                value={roughnessOverride}
                onChange={(e) => setRoughnessOverride(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </label>
          </div>

          {cppError && (
            <div className="p-2.5 rounded-lg border border-rose-800 bg-rose-950/40 text-rose-200 text-[11px]">
              {cppError}
            </div>
          )}

          <button
            type="button"
            disabled={cppRunning}
            onClick={() => void handleRunDirectCpp()}
            className="mt-auto w-full py-2.5 px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#0A0B0E] text-xs font-black flex items-center justify-center gap-2 disabled:opacity-55 transition-colors"
          >
            {cppRunning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Cpu className="w-4 h-4" />}
            <span>
              {cppRunning
                ? tr("جاري تصيير 12 صورة Principled BSDF...", "Rendering 12 Principled BSDF PNGs...")
                : tr("تصيير فوري بـ C++17 (12 صورة + WebGL 2)", "Synthesize in Native C++17 Now")}
            </span>
          </button>
        </div>
      </div>

      {/* Generated Products Library + C++17 Code Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.15fr_1fr] gap-5">
        <div className="rounded-2xl border border-white/[0.08] bg-[#101218] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold">
            <span>
              {tr(
                `المنتجات المصنّعة عبر C++17 (${generatedProducts.length})`,
                `Synthesized C++17 Products (${generatedProducts.length})`
              )}
            </span>
            <span className="text-[10px] font-mono text-slate-400">saql/generated/</span>
          </div>

          {generatedProducts.length === 0 ? (
            <div className="p-8 rounded-xl border border-dashed border-slate-800 text-center text-xs text-slate-400 space-y-2">
              <Box className="w-6 h-6 mx-auto text-slate-600" />
              <div>
                {tr(
                  "اختر أي نموذج من المصنّع الفوري أعلاه أو اكتب وصفاً للذكاء الاصطناعي لتصيير أول مجسم C++17 خاص بك.",
                  "Pick an archetype above or enter an AI prompt to synthesize your first custom C++17 product."
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {generatedProducts.map((p) => {
                const hero = p.renderedViews[p.defaultFinish]?.hero;
                const active = inspectedProd?.id === p.id;
                return (
                  <div
                    key={p.id}
                    className={`rounded-xl border overflow-hidden bg-[#06070B] transition-colors flex flex-col ${
                      active ? "border-amber-400" : "border-slate-800"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setInspectingId(p.id)}
                      className="block w-full relative"
                    >
                      <img src={hero} alt={p.nameEn} className="w-full aspect-[4/3] object-cover block" />
                      <span className="absolute top-2 start-2 px-2 py-0.5 rounded bg-black/65 backdrop-blur border border-white/15 text-[9px] font-mono text-amber-200">
                        {p.origin === "ai_cpp17" ? "AI + C++17" : "C++17 CAD"}
                      </span>
                    </button>
                    <div className="p-3 space-y-2 flex-1 flex flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">{isAr ? p.nameAr : p.nameEn}</div>
                          <div className="text-[10px] font-mono text-slate-400 tabular-nums">
                            {p.triangleCount} tris · {p.meshSha256.slice(0, 8)}
                          </div>
                        </div>
                        <span className="text-xs font-black text-amber-300 tabular-nums">${p.priceUsd}</span>
                      </div>
                      <div className="mt-auto grid grid-cols-3 gap-1.5 pt-1 text-[10px] font-bold">
                        <button
                          type="button"
                          onClick={() => onApplyToStorefront(p.id)}
                          className="py-1.5 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center gap-1"
                        >
                          <Store className="w-3 h-3" />
                          <span>{tr("للمتجر", "Store")}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenIn3D(p.id)}
                          className="py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-200 flex items-center justify-center gap-1"
                        >
                          <Box className="w-3 h-3" />
                          <span>3D</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteGenerated(p.id)}
                          className="py-1.5 rounded-lg border border-slate-800 hover:border-rose-700 hover:text-rose-300 text-slate-400 flex items-center justify-center"
                          title={tr("حذف", "Delete")}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Live C++17 Source Code Inspector */}
        <div className="rounded-2xl border border-slate-800 bg-[#0A0C12] flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-bold text-emerald-300">
              <Code2 className="w-4 h-4" />
              <span>{tr("مصدر C++17 المُولّد", "Generated C++17 Source")}</span>
            </div>
            {inspectedProd?.cppSource && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleCopyCpp(inspectedProd.cppSource!)}
                  className="px-2 py-1 rounded border border-slate-700 hover:bg-slate-800 text-[10px] flex items-center gap-1"
                >
                  {copiedCpp ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{tr("نسخ", "Copy")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadText(inspectedProd.cppSource!, `${inspectedProd.id}.cpp`)}
                  className="px-2 py-1 rounded border border-slate-700 hover:bg-slate-800 text-[10px] flex items-center gap-1"
                >
                  <Download className="w-3 h-3" />
                  <span>.cpp</span>
                </button>
              </div>
            )}
          </div>
          <pre
            dir="ltr"
            className="flex-1 p-4 text-[11px] leading-relaxed font-mono text-emerald-200/90 bg-[#050609] overflow-auto max-h-[380px] whitespace-pre"
          >
            {inspectedProd?.cppSource ||
              `// Native C++17 source code for every AI-designed or\n// parametric Saql product appears here automatically.\n// Zero external textures, zero image generators.`}
          </pre>
        </div>
      </div>
    </div>
  );
};
