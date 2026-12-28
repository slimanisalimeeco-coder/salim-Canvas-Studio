import { useEffect, useState } from "react";
import { Check, Copy, Download, FileCode2, Terminal } from "lucide-react";
import { Language, RustFileItem } from "../types";

interface RustCodeExplorerProps {
  lang: Language;
}

export function RustCodeExplorer({ lang }: RustCodeExplorerProps) {
  const [files, setFiles] = useState<RustFileItem[]>([]);
  const [selectedPath, setSelectedPath] = useState<string>("src/main.rs");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/rust-files")
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (data.error) throw new Error(data.error);
        setFiles(data.files ?? []);
        if (data.files?.length > 0) {
          setSelectedPath(data.files[1]?.path ?? data.files[0].path);
        }
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load Rust crate");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const currentFile = files.find((f) => f.path === selectedPath) ?? files[0];

  const handleCopy = async () => {
    if (!currentFile) return;
    await navigator.clipboard.writeText(currentFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadFile = () => {
    if (!currentFile) return;
    const blob = new Blob([currentFile.content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = currentFile.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col lg:flex-row h-full bg-[#0B0E14] border border-slate-800 rounded-lg overflow-hidden">
      {/* Rust Crate Sidebar */}
      <aside className="w-full lg:w-72 border-b lg:border-b-0 lg:border-e border-slate-800 bg-[#10141E] flex flex-col">
        <div className="p-4 border-b border-slate-800">
          <h2 className="text-sm font-semibold text-slate-100">
            {lang === "ar" ? "شيفرة تطبيق Rust الأصلية" : "Native Rust Application Crate"}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            eframe · egui · wgpu · tokio · serde
          </p>
        </div>

        <div className="p-2 space-y-1 overflow-y-auto flex-1">
          {loading ? (
            <div className="p-3 text-xs text-slate-400">
              {lang === "ar" ? "جارٍ تحميل ملفات Rust..." : "Loading Rust files..."}
            </div>
          ) : error ? (
            <div className="p-3 text-xs text-red-300">{error}</div>
          ) : (
            files.map((file) => {
              const active = file.path === currentFile?.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md text-xs transition-colors ${
                    active
                      ? "bg-amber-500/15 text-amber-300 border border-amber-500/40"
                      : "text-slate-300 hover:bg-slate-900 border border-transparent"
                  }`}
                >
                  <span className="flex items-center gap-2 font-mono truncate">
                    <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{file.path}</span>
                  </span>
                  <span className="font-mono tabular-nums text-[11px] text-slate-500">
                    {file.lines}L
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div dir="ltr" className="p-3.5 border-t border-slate-800 bg-[#0D111A] text-[11px] font-mono text-slate-400 space-y-1">
          <div className="flex items-center gap-1.5 text-slate-300">
            <Terminal className="w-3.5 h-3.5 text-amber-400" />
            <span>cd rust-canvas && cargo run --release</span>
          </div>
        </div>
      </aside>

      {/* Code Viewer */}
      <div className="flex-1 flex flex-col min-w-0">
        <div
          dir="ltr"
          className="flex items-center justify-between gap-4 px-4 py-2.5 border-b border-slate-800 bg-[#111622]"
        >
          <div className="flex items-center gap-2 text-xs font-mono text-slate-200 truncate">
            <span>{currentFile?.path ?? "rust-canvas"}</span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-400 tabular-nums">{currentFile?.lines ?? 0} lines</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-500 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? (lang === "ar" ? "تم النسخ" : "Copied") : (lang === "ar" ? "نسخ" : "Copy")}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadFile}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-amber-500 text-slate-950 font-medium hover:bg-amber-400 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{lang === "ar" ? "تنزيل الملف" : "Download"}</span>
            </button>
          </div>
        </div>

        <pre
          dir="ltr"
          className="flex-1 overflow-auto p-5 text-xs font-mono leading-relaxed text-slate-200 bg-[#0B0E14] tabular-nums"
        >
          <code>{currentFile?.content ?? ""}</code>
        </pre>
      </div>
    </div>
  );
}
