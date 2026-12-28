import { useRef, useState } from "react";
import { Clipboard, FileJson, ImagePlus, Link2, Upload, X } from "lucide-react";
import { Language } from "../types";
import { readFileAsDataUrl } from "../utils/imageIo";

interface ImportImageModalProps {
  lang: Language;
  onClose: () => void;
  onImportImages: (
    items: Array<{ title: string; imageUrl: string; sourceLabel: string }>
  ) => void;
  onImportProjectJson: (jsonText: string) => void;
}

export function ImportImageModal({
  lang,
  onClose,
  onImportImages,
  onImportProjectJson,
}: ImportImageModalProps) {
  const [tab, setTab] = useState<"file" | "url" | "clipboard" | "json">("file");
  const [urlInput, setUrlInput] = useState("");
  const [titleInput, setTitleInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    setBusy(true);
    try {
      const items: Array<{ title: string; imageUrl: string; sourceLabel: string }> = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) continue;
        const dataUrl = await readFileAsDataUrl(file);
        items.push({
          title: file.name.replace(/\.[^.]+$/, ""),
          imageUrl: dataUrl,
          sourceLabel: `Local file · ${file.type.replace("image/", "").toUpperCase()}`,
        });
      }
      if (items.length === 0) {
        throw new Error(
          lang === "ar" ? "يرجى اختيار ملفات صور صالحة." : "Please select valid image files."
        );
      }
      onImportImages(items);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setBusy(false);
    }
  };

  const handleImportUrl = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    try {
      const parsed = new URL(trimmed);
      if (!["http:", "https:", "data:"].includes(parsed.protocol)) {
        throw new Error("Unsupported URL protocol");
      }
      onImportImages([
        {
          title: titleInput.trim() || "External Reference Image",
          imageUrl: trimmed,
          sourceLabel: `External URL · ${parsed.hostname}`,
        },
      ]);
      onClose();
    } catch {
      setError(
        lang === "ar"
          ? "رابط الصورة غير صالح. استخدم رابط http أو https."
          : "Invalid image URL. Use an http:// or https:// address."
      );
    }
  };

  const handlePasteClipboard = async () => {
    setError(null);
    setBusy(true);
    try {
      if (!navigator.clipboard || !navigator.clipboard.read) {
        throw new Error(
          lang === "ar"
            ? "المتصفح لا يدعم قراءة الصور من الحافظة مباشرة. استخدم رفع الملف أو السحب والإفلات."
            : "Clipboard image reading is unavailable here. Use File Upload or Drag & Drop."
        );
      }
      const clipboardItems = await navigator.clipboard.read();
      const imported: Array<{ title: string; imageUrl: string; sourceLabel: string }> = [];
      for (const item of clipboardItems) {
        const imageType = item.types.find((t) => t.startsWith("image/"));
        if (imageType) {
          const blob = await item.getType(imageType);
          const file = new File([blob], `clipboard_${Date.now()}.png`, { type: imageType });
          const dataUrl = await readFileAsDataUrl(file);
          imported.push({
            title: titleInput.trim() || "Clipboard Capture",
            imageUrl: dataUrl,
            sourceLabel: "Clipboard",
          });
        }
      }
      if (imported.length === 0) {
        throw new Error(
          lang === "ar"
            ? "لا توجد صورة في الحافظة حالياً."
            : "No image found in your clipboard."
        );
      }
      onImportImages(imported);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Clipboard import failed");
    } finally {
      setBusy(false);
    }
  };

  const handleJsonUpload = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setError(null);
    try {
      const text = await file.text();
      onImportProjectJson(text);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to parse JSON bundle");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-[#111622] border border-slate-800 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <ImagePlus className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              {lang === "ar" ? "استيراد الصور والمصادر" : "Import Images & Sources"}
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

        {/* Source Tabs */}
        <div className="flex items-center gap-1 p-2 bg-[#0D111A] border-b border-slate-800">
          {[
            { id: "file" as const, icon: Upload, label: lang === "ar" ? "ملف محلي" : "Local File" },
            { id: "url" as const, icon: Link2, label: lang === "ar" ? "رابط خارجي" : "Image URL" },
            { id: "clipboard" as const, icon: Clipboard, label: lang === "ar" ? "الحافظة" : "Clipboard" },
            { id: "json" as const, icon: FileJson, label: lang === "ar" ? "مشروع JSON" : "Project JSON" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setError(null);
                }}
                className={`flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap ${
                  tab === item.id
                    ? "bg-slate-800 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-5 space-y-4">
          {tab === "file" && (
            <div className="space-y-3">
              <p className="text-xs text-slate-400">
                {lang === "ar"
                  ? "ارفع صورة واحدة أو عدة صور (PNG, JPG, WebP, SVG) أو اسحبها وأفلتها مباشرة فوق اللوحة."
                  : "Upload one or more images (PNG, JPG, WebP, SVG), or drag & drop files directly onto the canvas."}
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => handleFileChange(e.target.files)}
                className="hidden"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-8 px-4 rounded-lg border border-dashed border-slate-700 hover:border-amber-500 bg-slate-900/50 text-xs text-slate-200 flex flex-col items-center gap-2 transition-colors"
              >
                <Upload className="w-6 h-6 text-amber-400" />
                <span className="font-medium">
                  {busy
                    ? lang === "ar"
                      ? "جارٍ الاستيراد..."
                      : "Importing..."
                    : lang === "ar"
                    ? "اختر ملفات صور من جهازك"
                    : "Choose Image Files from Device"}
                </span>
              </button>
            </div>
          )}

          {tab === "url" && (
            <form onSubmit={handleImportUrl} className="space-y-3">
              <label className="block space-y-1 text-xs">
                <span className="text-slate-400">
                  {lang === "ar" ? "عنوان العقدة (اختياري)" : "Node Title (optional)"}
                </span>
                <input
                  type="text"
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  placeholder="Concept Reference 01"
                  className="w-full bg-slate-900 border border-slate-700 rounded-md px-3 py-2 text-xs text-slate-100"
                />
              </label>

              <label className="block space-y-1 text-xs">
                <span className="text-slate-400">
                  {lang === "ar" ? "رابط الصورة المباشر" : "Direct Image URL"}
                </span>
                <input
                  type="url"
                  required
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://example.com/concept-render.png"
                  className="w-full bg-slate-900 border border-slate-700 rounded-md px-3 py-2 text-xs text-slate-100 font-mono"
                />
              </label>

              <button
                type="submit"
                className="w-full py-2 px-4 rounded-md bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 transition-colors"
              >
                {lang === "ar" ? "إضافة الصورة إلى اللوحة" : "Add Image to Canvas"}
              </button>
            </form>
          )}

          {tab === "clipboard" && (
            <div className="space-y-3">
              <label className="block space-y-1 text-xs">
                <span className="text-slate-400">
                  {lang === "ar" ? "اسم اللقطة" : "Reference Name"}
                </span>
                <input
                  type="text"
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  placeholder="Clipboard Reference"
                  className="w-full bg-slate-900 border border-slate-700 rounded-md px-3 py-2 text-xs text-slate-100"
                />
              </label>
              <button
                type="button"
                disabled={busy}
                onClick={handlePasteClipboard}
                className="w-full py-2.5 px-4 rounded-md bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 transition-colors"
              >
                {lang === "ar" ? "لصق صورة من الحافظة" : "Paste Image from Clipboard"}
              </button>
            </div>
          )}

          {tab === "json" && (
            <div className="space-y-3">
              <p className="text-xs text-slate-400">
                {lang === "ar"
                  ? "استورد ملف مشروع RustCanvas (.json) سبق تصديره مع كامل العقد والصور والروابط."
                  : "Import a previously exported RustCanvas project bundle (.json) including nodes, edges, and embedded images."}
              </p>
              <input
                ref={jsonInputRef}
                type="file"
                accept=".json,application/json"
                onChange={(e) => handleJsonUpload(e.target.files)}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => jsonInputRef.current?.click()}
                className="w-full py-6 px-4 rounded-lg border border-dashed border-slate-700 hover:border-amber-500 bg-slate-900/50 text-xs text-slate-200 flex flex-col items-center gap-2 transition-colors"
              >
                <FileJson className="w-6 h-6 text-amber-400" />
                <span>{lang === "ar" ? "اختيار ملف JSON" : "Choose Workspace .json File"}</span>
              </button>
            </div>
          )}

          {error && (
            <div className="p-2.5 rounded-md bg-red-950/60 border border-red-800/70 text-xs text-red-200">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
