import { Box, Layers, Sparkles, Volume2, X } from "lucide-react";
import { WORKSPACE_TEMPLATES, WorkspaceTemplateDefinition } from "../data/templates";
import { Language } from "../types";

interface TemplateModalProps {
  lang: Language;
  onClose: () => void;
  onApplyTemplate: (template: WorkspaceTemplateDefinition) => void;
}

export function TemplateModal({
  lang,
  onClose,
  onApplyTemplate,
}: TemplateModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        dir={lang === "ar" ? "rtl" : "ltr"}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-xl bg-[#111622] border border-slate-700/90 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-[#0D111A]">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              {lang === "ar"
                ? "قوالب مشاريع Unreal Canvas (UE 5.9)"
                : "Unreal Canvas Project Templates (UE 5.9)"}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {lang === "ar"
                ? "اختر قالباً جاهزاً بالمشاهد والعقد والأصول لتسريع سير العمل أو ابدأ بمستوى فارغ."
                : "Load a pre-configured node graph, 3D stage, Gaussian splat, or audio workspace preset."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
            aria-label="Close templates"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-3.5 overflow-y-auto">
          {WORKSPACE_TEMPLATES.map((tpl) => {
            const Icon =
              tpl.id === "splat_stage"
                ? Sparkles
                : tpl.id === "audio_foley"
                ? Volume2
                : tpl.id === "empty_blockout"
                ? Layers
                : Box;

            return (
              <div
                key={tpl.id}
                className="flex flex-col justify-between gap-3 p-4 rounded-lg bg-[#151B28] border border-slate-800 hover:border-amber-500/50 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-xs font-semibold text-slate-100">
                      <Icon className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>{lang === "ar" ? tpl.titleAr : tpl.titleEn}</span>
                    </span>
                    <span className="text-[10px] font-mono text-amber-300/90 shrink-0">
                      {tpl.category}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">
                    {lang === "ar" ? tpl.summaryAr : tpl.summaryEn}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-800/80">
                  <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums text-slate-400">
                    <span>{tpl.nodes.length} nodes</span>
                    <span aria-hidden="true">·</span>
                    <span>{tpl.activeMeshes.length} meshes</span>
                    {tpl.activeSplats.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-cyan-300">{tpl.activeSplats.length} splat</span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onApplyTemplate(tpl);
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-md bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
                  >
                    {lang === "ar" ? "فتح القالب" : "Load Template"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
