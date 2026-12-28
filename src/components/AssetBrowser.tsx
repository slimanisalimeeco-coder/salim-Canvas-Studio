import { useState } from "react";
import { Box, Check, Download, ImagePlus, Orbit, Sparkles, Volume2 } from "lucide-react";
import { GaussianSplatSpec, Language, MeshSpec, ProjectAsset } from "../types";
import { exportAudioSpecAsWav } from "../utils/audioSynth";
import { exportImageAsset } from "../utils/imageIo";
import { exportMeshAsGltf, exportMeshAsObj } from "../utils/meshIo";
import { exportGaussianSplatAsPly } from "../utils/splatIo";

interface AssetBrowserProps {
  lang: Language;
  assets: ProjectAsset[];
  onInjectMesh: (spec: MeshSpec) => void;
  onInjectSplat?: (spec: GaussianSplatSpec) => void;
  onPlayAudio?: (asset: ProjectAsset) => void;
  onToggleClean: (assetId: string) => void;
  onOpenImport: () => void;
}

export function AssetBrowser({
  lang,
  assets,
  onInjectMesh,
  onInjectSplat,
  onPlayAudio,
  onToggleClean,
  onOpenImport,
}: AssetBrowserProps) {
  const [filter, setFilter] = useState<string>("all");
  const [query, setQuery] = useState("");

  const filtered = assets.filter((a) => {
    const matchesKind = filter === "all" || a.kind === filter;
    const matchesQuery = a.name.toLowerCase().includes(query.toLowerCase());
    return matchesKind && matchesQuery;
  });

  return (
    <div className="flex flex-col h-full bg-[#10141E]">
      <div className="p-4 border-b border-slate-800/80 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-100">
            {lang === "ar" ? "متصفح أصول المشروع" : "Project Asset Browser"}
          </h2>
          <button
            type="button"
            onClick={onOpenImport}
            className="flex items-center gap-1 px-2 py-1 text-[11px] rounded bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-500 transition-colors whitespace-nowrap"
          >
            <ImagePlus className="w-3 h-3 text-amber-400" />
            <span>{lang === "ar" ? "استيراد" : "Import"}</span>
          </button>
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={lang === "ar" ? "بحث في الأصول..." : "Filter assets..."}
          className="w-full bg-slate-900 border border-slate-800 rounded-md px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
        />

        {/* Segmented filter tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-md overflow-x-auto">
          {[
            { id: "all", label: lang === "ar" ? "الكل" : "All" },
            { id: "StaticMesh", label: "Mesh" },
            { id: "MaterialInstance", label: "Mat" },
            { id: "Texture2D", label: "Tex" },
            { id: "GaussianSplat", label: "Splat" },
            { id: "SoundWave", label: "Audio" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                filter === tab.id
                  ? "bg-slate-800 text-white"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Asset List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-800/70">
        {filtered.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            {lang === "ar" ? "لا توجد أصول مطابقة." : "No matching assets found."}
          </div>
        ) : (
          filtered.map((asset) => (
            <div key={asset.id} className="p-3.5 space-y-2.5 hover:bg-slate-900/40 transition-colors">
              <div className="flex items-center gap-3">
                {asset.previewImage ? (
                  <img
                    src={asset.previewImage}
                    alt={asset.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded object-cover border border-slate-800 shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                    <Box className="w-5 h-5 text-slate-500" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-slate-100 truncate font-mono">
                    {asset.name}
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5 font-mono tabular-nums">
                    <span>{asset.kind}</span>
                    <span aria-hidden="true">·</span>
                    <span>{asset.triangleCount.toLocaleString()} tris</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {asset.backgroundCleaned
                      ? lang === "ar"
                        ? "خلفية نظيفة · جاهز للمحرك"
                        : "Background Cleaned · Ready"
                      : lang === "ar"
                      ? "يتطلب تحسين الخلفية"
                      : "Needs Cleanup"}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {asset.kind === "GaussianSplat" && asset.splatSpec && onInjectSplat ? (
                  <button
                    type="button"
                    onClick={() => onInjectSplat(asset.splatSpec!)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded bg-slate-900 border border-cyan-500/40 text-xs text-cyan-200 hover:border-cyan-400 transition-colors whitespace-nowrap"
                  >
                    <Orbit className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{lang === "ar" ? "عرض السحابة" : "Spawn Splat"}</span>
                  </button>
                ) : asset.kind === "SoundWave" && asset.audioSpec && onPlayAudio ? (
                  <button
                    type="button"
                    onClick={() => onPlayAudio(asset)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded bg-slate-900 border border-amber-500/40 text-xs text-amber-200 hover:border-amber-400 transition-colors whitespace-nowrap"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                    <span>{lang === "ar" ? "تشغيل" : "Play WAV"}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onInjectMesh(asset.meshSpec)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded bg-slate-900 border border-slate-700 text-xs text-slate-100 hover:border-amber-500 transition-colors whitespace-nowrap"
                  >
                    <Box className="w-3.5 h-3.5 text-amber-400" />
                    <span>{lang === "ar" ? "إدراج 3D" : "Spawn 3D"}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onToggleClean(asset.id)}
                  className={`flex items-center gap-1 py-1.5 px-2 rounded border text-xs transition-colors whitespace-nowrap ${
                    asset.backgroundCleaned
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                      : "bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500"
                  }`}
                  title={lang === "ar" ? "تحسين الأصل" : "Optimize Asset"}
                >
                  {asset.backgroundCleaned ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                </button>

                {asset.splatSpec ? (
                  <button
                    type="button"
                    onClick={() => exportGaussianSplatAsPly(asset.splatSpec!)}
                    className="px-1.5 py-1.5 rounded bg-slate-900 border border-cyan-500/35 text-[10px] font-mono text-cyan-200 hover:border-cyan-400 transition-colors"
                    title={lang === "ar" ? "تصدير السحابة النقطية PLY" : "Export .PLY"}
                  >
                    PLY
                  </button>
                ) : asset.audioSpec ? (
                  <button
                    type="button"
                    onClick={() => exportAudioSpecAsWav(asset.audioSpec!)}
                    className="px-1.5 py-1.5 rounded bg-slate-900 border border-amber-500/35 text-[10px] font-mono text-amber-200 hover:border-amber-400 transition-colors"
                    title={lang === "ar" ? "تصدير الصوت WAV" : "Export .WAV"}
                  >
                    WAV
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => exportMeshAsObj(asset.meshSpec)}
                      className="px-1.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-mono text-slate-300 hover:border-amber-500 hover:text-amber-300 transition-colors"
                      title={lang === "ar" ? "تصدير مجسم OBJ" : "Export .OBJ"}
                    >
                      OBJ
                    </button>

                    <button
                      type="button"
                      onClick={() => exportMeshAsGltf(asset.meshSpec)}
                      className="px-1.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-mono text-slate-300 hover:border-amber-500 hover:text-amber-300 transition-colors"
                      title={lang === "ar" ? "تصدير مجسم GLTF" : "Export .GLTF"}
                    >
                      GLTF
                    </button>
                  </>
                )}

                {asset.previewImage && (
                  <button
                    type="button"
                    onClick={() => exportImageAsset(asset.previewImage!, asset.name, "png")}
                    className="p-1.5 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:border-amber-500 hover:text-amber-300 transition-colors"
                    title={lang === "ar" ? "تصدير الصورة PNG" : "Export PNG"}
                    aria-label="Export asset PNG"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
