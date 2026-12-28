import { useState } from "react";
import { Check, Download, Film, Plus, Sparkles, UserSquare2, X } from "lucide-react";
import {
  AI_MODEL_CATALOG,
  AIModelOption,
  CanvasNode,
  CharacterSheetBackdrop,
  CharacterSheetLayout,
  CharacterSheetSpec,
  DEFAULT_AI_MODEL,
  Language,
  ModelFailoverMeta,
} from "../types";
import { getSafeNodeImageSrc } from "./GenerationCanvas";
import { exportImageAsset } from "../utils/imageIo";

interface CharacterSheetResult {
  characterName: string;
  sheetTitle: string;
  technicalNotes: string;
  svgArtwork: string;
  characterSheet: CharacterSheetSpec;
  _modelMeta?: ModelFailoverMeta;
}

interface CharacterSheetModalProps {
  lang: Language;
  nodes: CanvasNode[];
  initialNodeId: string | null;
  activeModel?: string;
  autoSwitch?: boolean;
  modelsCatalog?: AIModelOption[];
  onModelSwitched?: (meta: ModelFailoverMeta) => void;
  onClose: () => void;
  onSaveSheetNode: (
    result: CharacterSheetResult,
    prompt: string,
    sourceNodeIds: string[]
  ) => CanvasNode;
  onLaunchVideoTest: (sheetNode: CanvasNode) => void;
}

async function resolveSrcToDataUrl(src?: string | null): Promise<string | null> {
  if (!src) return null;
  if (src.startsWith("data:image/svg+xml")) {
    return await new Promise<string | null>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = 640;
        c.height = 360;
        const ctx = c.getContext("2d");
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/png"));
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }
  if (src.startsWith("data:image/")) return src;
  try {
    const resp = await fetch(src);
    if (!resp.ok) return null;
    const blob = await resp.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Read error"));
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export function CharacterSheetModal({
  lang,
  nodes,
  initialNodeId,
  activeModel = DEFAULT_AI_MODEL,
  autoSwitch = true,
  modelsCatalog = AI_MODEL_CATALOG,
  onModelSwitched,
  onClose,
  onSaveSheetNode,
  onLaunchVideoTest,
}: CharacterSheetModalProps) {
  const [selectedAiModel, setSelectedAiModel] = useState(activeModel || DEFAULT_AI_MODEL);
  const visualNodes = nodes.filter((n) => Boolean(getSafeNodeImageSrc(n)));
  const initialNode =
    nodes.find((n) => n.id === initialNodeId) ?? visualNodes[0] ?? null;

  const [selectedRefIds, setSelectedRefIds] = useState<string[]>(
    initialNode && getSafeNodeImageSrc(initialNode) ? [initialNode.id] : []
  );
  const [characterName, setCharacterName] = useState(
    initialNode?.characterSheet?.characterName ||
      initialNode?.title?.replace(/Viewport Capture|Turnaround/gi, "").trim() ||
      "Hero_Scout_01"
  );
  const [prompt, setPrompt] = useState(
    initialNode?.prompt ||
      "Consistent full-body character turnaround with front, 3/4, side, and back views, clear silhouette, matching back gear and expression study."
  );
  const [layout, setLayout] = useState<CharacterSheetLayout>(
    initialNode?.characterSheet?.layout ?? "turnaround_4view"
  );
  const [backdrop, setBackdrop] = useState<CharacterSheetBackdrop>(
    initialNode?.characterSheet?.backdrop ?? "neutral_gray"
  );

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CharacterSheetResult | null>(() => {
    if (initialNode?.characterSheet && initialNode.svgArtwork) {
      return {
        characterName: initialNode.characterSheet.characterName,
        sheetTitle: initialNode.title,
        technicalNotes: initialNode.characterSheet.identityAnchors.consistencyNotes,
        svgArtwork: initialNode.svgArtwork,
        characterSheet: initialNode.characterSheet,
      };
    }
    return null;
  });

  const toggleRef = (id: string) => {
    setSelectedRefIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev.slice(-3), id]
    );
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    try {
      const refSrcs = selectedRefIds
        .map((id) => nodes.find((n) => n.id === id))
        .filter((n): n is CanvasNode => Boolean(n))
        .map((n) => getSafeNodeImageSrc(n));

      const dataUrls = (
        await Promise.all(refSrcs.map((src) => resolveSrcToDataUrl(src)))
      ).filter((u): u is string => Boolean(u));

      const resp = await fetch("/api/agent/generate-character-sheet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          model: selectedAiModel,
          autoSwitch,
          characterName: characterName.trim() || "Character_01",
          layout,
          backdrop,
          referenceImages: dataUrls,
          lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Character sheet generation failed");
      if (data._modelMeta?.switchedFrom) {
        setSelectedAiModel(data._modelMeta.usedModel);
        onModelSwitched?.(data._modelMeta);
      }
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate character sheet");
    } finally {
      setGenerating(false);
    }
  };

  const safeSvgSrc = result?.svgArtwork
    ? `data:image/svg+xml;utf8,${encodeURIComponent(
        result.svgArtwork.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
      )}`
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-5xl bg-[#111622] border border-slate-800 rounded-xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <UserSquare2 className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              {lang === "ar"
                ? "استوديو ورقة تصميم الشخصية (Character Sheet)"
                : "Character Sheet & Turnaround Studio"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
          {/* Left Configuration Column */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-e border-slate-800 p-4 space-y-4 overflow-y-auto text-xs bg-[#10141E]">
            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">
                {lang === "ar" ? "نموذج الذكاء الاصطناعي" : "AI Model (NVIDIA NIM)"}
              </span>
              <select
                value={selectedAiModel}
                onChange={(e) => setSelectedAiModel(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-md px-2 py-1.5 text-[11px] font-mono text-slate-100"
              >
                <optgroup label="NVIDIA NIM (DeepSeek · Qwen · Nemotron)">
                  {modelsCatalog
                    .filter((m) => m.provider === "nvidia")
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                </optgroup>
                <optgroup label="Google Gemini (Optional)">
                  {modelsCatalog
                    .filter((m) => m.provider === "gemini")
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                </optgroup>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">
                {lang === "ar" ? "اسم الشخصية" : "Character Identifier"}
              </span>
              <input
                type="text"
                value={characterName}
                onChange={(e) => setCharacterName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
              />
            </label>

            <div className="space-y-1.5">
              <span className="text-[11px] text-slate-400">
                {lang === "ar" ? "تخطيط ورقة الشخصية" : "Sheet Layout Preset"}
              </span>
              <div className="space-y-1">
                {[
                  {
                    id: "front_back" as const,
                    label: lang === "ar" ? "أمامي وخلفي (Front & Back)" : "Front & Back Reference",
                    desc: lang === "ar" ? "زاويتان أساسيتان لتثبيت الزي الخلفي" : "Locks back silhouette & outfit details",
                  },
                  {
                    id: "turnaround_4view" as const,
                    label: lang === "ar" ? "دوران رباعي (4-View Turnaround)" : "Full-Body 4-View Turnaround",
                    desc: lang === "ar" ? "أمام 0° · ثلاثي 45° · جانب 90° · خلف 180°" : "Front 0° · 3/4 45° · Side 90° · Back 180°",
                  },
                  {
                    id: "expression_head" as const,
                    label: lang === "ar" ? "جسم كامل + الرأس والتعابير" : "Body + Head & Expressions Grid",
                    desc: lang === "ar" ? "دوران كامل مع 4 تعابير وجه متطابقة" : "Turnaround paired with 4 facial expressions",
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLayout(opt.id)}
                    className={`w-full text-start px-3 py-2 rounded-md border transition-colors ${
                      layout === opt.id
                        ? "bg-amber-500/15 border-amber-500/60 text-slate-100"
                        : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    <div className="font-medium">{opt.label}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] text-slate-400">
                {lang === "ar" ? "خلفية الورقة" : "Sheet Backdrop"}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: "neutral_gray" as const, label: "Neutral" },
                  { id: "light_paper" as const, label: "Paper" },
                  { id: "dark_slate" as const, label: "Slate" },
                ].map((bg) => (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => setBackdrop(bg.id)}
                    className={`py-1.5 rounded border text-[11px] transition-colors ${
                      backdrop === bg.id
                        ? "bg-slate-800 border-amber-500 text-amber-300"
                        : "bg-slate-900 border-slate-800 text-slate-400"
                    }`}
                  >
                    {bg.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">
                {lang === "ar"
                  ? "وصف التصميم والتفاصيل الثابتة"
                  : "Design & Consistency Prompt"}
              </span>
              <textarea
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-md p-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
              />
            </label>

            {visualNodes.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[11px] text-slate-400">
                  {lang === "ar"
                    ? `صور مرجعية من اللوحة (${selectedRefIds.length}/4)`
                    : `Reference Turnaround Nodes (${selectedRefIds.length}/4)`}
                </span>
                <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto">
                  {visualNodes.map((n) => {
                    const active = selectedRefIds.includes(n.id);
                    const src = getSafeNodeImageSrc(n)!;
                    return (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => toggleRef(n.id)}
                        className={`flex items-center gap-2 p-1.5 rounded border text-start transition-colors ${
                          active
                            ? "bg-amber-500/15 border-amber-500 text-slate-100"
                            : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700"
                        }`}
                      >
                        <img
                          src={src}
                          alt={n.title}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded object-cover shrink-0"
                        />
                        <span className="text-[11px] truncate">{n.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {error && <p className="text-xs text-red-400">{error}</p>}

            <button
              type="button"
              disabled={generating || !prompt.trim()}
              onClick={handleGenerate}
              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-amber-500 text-slate-950 font-semibold hover:bg-amber-400 disabled:opacity-50 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {generating
                  ? lang === "ar"
                    ? "جارٍ إنشاء ورقة الشخصية..."
                    : "Synthesizing Character Sheet..."
                  : lang === "ar"
                  ? "توليد ورقة الشخصية"
                  : "Generate Character Sheet"}
              </span>
            </button>
          </div>

          {/* Right Preview & Identity Anchors */}
          <div className="lg:col-span-8 flex flex-col bg-[#090C12] p-5 overflow-y-auto space-y-4">
            {!result ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-800 rounded-lg">
                <UserSquare2 className="w-10 h-10 text-slate-600 mb-3" />
                <p className="text-sm font-medium text-slate-200">
                  {lang === "ar"
                    ? "قم بتثبيت هوية الشخصية عبر تخطيط متعدد الزوايا"
                    : "Lock down character identity before video or 3D generation"}
                </p>
                <p className="text-xs text-slate-400 mt-1.5 max-w-md">
                  {lang === "ar"
                    ? "اختر لقطة دوران 4× من المنظور أو صورة مرجعية، ثم حدد التخطيط واضغط توليد لتثبيت الشكل الخلفي والألوان والتعابير."
                    : "Select a 4-view viewport turnaround or reference node, pick a layout preset, and generate a cohesive sheet to prevent outfit/back-view hallucinations in video models."}
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-100">
                      {result.sheetTitle}
                    </h3>
                    <div className="text-xs text-slate-400 font-mono tabular-nums">
                      {result.characterSheet.characterName} · {result.characterSheet.layout} ·{" "}
                      {result.characterSheet.views.length} views locked
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {safeSvgSrc && (
                      <button
                        type="button"
                        onClick={() =>
                          exportImageAsset(safeSvgSrc, result.characterName, "png")
                        }
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-xs text-slate-200 hover:border-amber-500"
                      >
                        <Download className="w-3.5 h-3.5 text-amber-400" />
                        <span>Export PNG</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onSaveSheetNode(result, prompt, selectedRefIds);
                        onClose();
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 rounded bg-slate-800 border border-slate-700 text-xs text-slate-100 hover:border-amber-500"
                    >
                      <Plus className="w-3.5 h-3.5 text-amber-400" />
                      <span>{lang === "ar" ? "إضافة للّوحة" : "Add to Canvas"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const created = onSaveSheetNode(result, prompt, selectedRefIds);
                        onClose();
                        onLaunchVideoTest(created);
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400"
                    >
                      <Film className="w-3.5 h-3.5" />
                      <span>
                        {lang === "ar" ? "اختبار في الفيديو" : "Test in Video Turnaround"}
                      </span>
                    </button>
                  </div>
                </div>

                {safeSvgSrc && (
                  <div className="rounded-lg border border-slate-800 overflow-hidden bg-slate-950">
                    <img
                      src={safeSvgSrc}
                      alt={result.sheetTitle}
                      referrerPolicy="no-referrer"
                      className="w-full h-auto max-h-[340px] object-contain mx-auto"
                    />
                  </div>
                )}

                {/* Identity Lock Spec */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-[#111622] border border-slate-800 space-y-1.5">
                    <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{lang === "ar" ? "مثبتات الهوية (Identity Anchors)" : "Identity Lock Anchors"}</span>
                    </div>
                    <p className="text-slate-300">
                      <span className="text-slate-400">Silhouette: </span>
                      {result.characterSheet.identityAnchors.silhouette}
                    </p>
                    <p className="text-slate-300">
                      <span className="text-slate-400">Wardrobe: </span>
                      {result.characterSheet.identityAnchors.wardrobe}
                    </p>
                    <p className="text-slate-300">
                      <span className="text-slate-400">Proportions: </span>
                      {result.characterSheet.identityAnchors.proportions}
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-slate-400">Palette:</span>
                      <div className="flex items-center gap-1.5">
                        {result.characterSheet.identityAnchors.palette.map((hex, i) => (
                          <span
                            key={`${hex}-${i}`}
                            title={hex}
                            className="w-4 h-4 rounded border border-white/20 inline-block"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-[#111622] border border-slate-800 space-y-1.5">
                    <div className="font-semibold text-slate-200">
                      {lang === "ar" ? "الزوايا والتعابير المثبتة" : "Anchored Turnaround Views"}
                    </div>
                    <div className="divide-y divide-slate-800/80 max-h-36 overflow-y-auto">
                      {result.characterSheet.views.map((v, i) => (
                        <div key={i} className="py-1 flex items-center justify-between gap-2">
                          <span className="text-slate-200 font-medium">
                            {v.label} · {v.angleDeg}°
                          </span>
                          <span className="text-slate-400 truncate max-w-[180px]">
                            {v.expression} — {v.poseNote}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
