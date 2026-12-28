import { useState } from "react";
import {
  Check,
  Code2,
  Copy,
  Download,
  Globe,
  Loader2,
  Monitor,
  Server,
  X,
} from "lucide-react";
import {
  Language,
  PartyExportTarget,
  PartyGameGenre,
  PartyThemePreset,
  RaceStageConfig,
} from "../types";
import {
  buildOpenApiSpec,
  downloadDesktopProjectZip,
  downloadJsonFile,
  downloadWebGameHtml,
  PartyGameExportConfig,
} from "../utils/gameExporters";

interface PartyExportModalProps {
  lang: Language;
  genre: PartyGameGenre;
  theme: PartyThemePreset;
  botCount: number;
  gameSpeed: number;
  stages: RaceStageConfig[];
  onClose: () => void;
}

export function PartyExportModal({
  lang,
  genre,
  theme,
  botCount,
  gameSpeed,
  stages,
  onClose,
}: PartyExportModalProps) {
  const isAr = lang === "ar";
  const [activeTab, setActiveTab] = useState<PartyExportTarget>("web");
  const [gameTitle, setGameTitle] = useState(
    genre === "fall_obstacle"
      ? "Bean Dash Endless"
      : genre === "kart_arena"
      ? "Kart Clash Arena"
      : genre === "social_deduction"
      ? "Star Crew Station"
      : "Wild Royale Island"
  );
  const [isExportingDesktop, setIsExportingDesktop] = useState(false);
  const [isPublishingApi, setIsPublishingApi] = useState(false);
  const [publishedApi, setPublishedApi] = useState<{
    id: string;
    apiUrl: string;
    openApiUrl: string;
    stageCount: number;
  } | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const exportConfig: PartyGameExportConfig = {
    title: gameTitle.trim() || "Cartoon Party Game",
    genre,
    theme,
    botCount,
    gameSpeed,
    stages,
    exportedAt: new Date().toISOString(),
  };

  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      setStatusNote(isAr ? "تعذّر النسخ التلقائي" : "Copy unavailable");
    }
  };

  const handleDownloadWeb = () => {
    downloadWebGameHtml(exportConfig);
    setStatusNote(
      isAr
        ? "تم تنزيل نسخة الويب المستقلة (.html) — افتحها مباشرة في أي متصفح!"
        : "Standalone playable HTML5 game downloaded!"
    );
  };

  const handleDownloadDesktop = async () => {
    setIsExportingDesktop(true);
    setStatusNote(null);
    try {
      await downloadDesktopProjectZip(exportConfig);
      setStatusNote(
        isAr
          ? "تم تنزيل حزمة سطح المكتب (.zip) الجاهزة لـ Electron و Tauri (Rust)!"
          : "Desktop bundle (.zip) downloaded with Electron & Tauri/Rust configs!"
      );
    } catch {
      setStatusNote(isAr ? "فشل تجهيز حزمة سطح المكتب" : "Failed to build desktop ZIP bundle.");
    } finally {
      setIsExportingDesktop(false);
    }
  };

  const handlePublishApi = async () => {
    setIsPublishingApi(true);
    setApiError(null);
    try {
      const resp = await fetch("/api/party-games/exports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(exportConfig),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "API publish failed");
      }
      setPublishedApi(data);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Failed to publish API build");
    } finally {
      setIsPublishingApi(false);
    }
  };

  const curlSnippet = publishedApi
    ? `curl ${origin}${publishedApi.apiUrl}`
    : `curl -X POST ${origin}/api/party-games/exports \\\n  -H "Content-Type: application/json" \\\n  -d '{"title":"${gameTitle}","genre":"${genre}","theme":"${theme}","stages":[...]}'`;

  const fetchSnippet = publishedApi
    ? `const game = await fetch("${origin}${publishedApi.apiUrl}").then(r => r.json());\nconsole.log(game.stages);`
    : `const res = await fetch("${origin}/api/party-games/exports", {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify(gameConfig)\n}).then(r => r.json());`;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="w-full max-w-2xl rounded-xl bg-[#0D111A] border border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#111622] border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Download className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                {isAr ? "تصدير اللعبة — ويب · سطح المكتب · API" : "Export Game — Web · Desktop · API"}
              </h3>
              <p className="text-[11px] text-slate-400">
                {isAr
                  ? `يشمل ${stages.length} مستويات مخصصة وجميع التحديات والعوائق`
                  : `Includes ${stages.length} custom stages, obstacles & race rules`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Title Input & Target Tabs */}
        <div className="p-4 space-y-4 overflow-y-auto">
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-slate-400">
              {isAr ? "اسم اللعبة المصدّرة" : "Exported Game Title"}
            </span>
            <input
              type="text"
              value={gameTitle}
              onChange={(e) => setGameTitle(e.target.value)}
              maxLength={60}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </label>

          <div className="grid grid-cols-3 gap-2">
            {[
              { id: "web" as PartyExportTarget, label: isAr ? "ويب (HTML5)" : "Web (HTML5)", icon: Globe, color: "text-cyan-400" },
              { id: "desktop" as PartyExportTarget, label: isAr ? "سطح المكتب (.ZIP)" : "Desktop (.ZIP)", icon: Monitor, color: "text-amber-400" },
              { id: "api" as PartyExportTarget, label: isAr ? "واجهة برمجية (API)" : "REST API", icon: Server, color: "text-emerald-400" },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setStatusNote(null);
                  }}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-lg border text-xs font-semibold transition-colors ${
                    activeTab === tab.id
                      ? "bg-amber-500/15 border-amber-400 text-white"
                      : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${tab.color}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* WEB EXPORT */}
          {activeTab === "web" && (
            <div className="rounded-lg bg-[#111622] border border-slate-800 p-4 space-y-3">
              <div className="text-xs font-semibold text-white">
                {isAr ? "ملف ويب مستقل قابل للعب فوراً (HTML5)" : "Standalone Playable HTML5 Game"}
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {isAr
                  ? "يتم دمج جميع المستويات المخصصة والدوّارات والمطارق والجدران المتحركة والبلاط المتساقط والمنافسين داخل ملف HTML واحد يعمل في أي متصفح حتى بدون إنترنت."
                  : "Bundles all your custom levels, sweepers, swinging hammers, moving walls, falling tiles, AI bots, and continuous rounds into a single self-contained HTML file that runs offline in any browser."}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleDownloadWeb}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs"
                >
                  <Download className="w-4 h-4" />
                  <span>{isAr ? "تنزيل لعبة الويب (.html)" : "Download Web Game (.html)"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadJsonFile(exportConfig, `${genre}-config.json`)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-slate-200 text-xs"
                >
                  <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{isAr ? "تنزيل الإعدادات JSON" : "Download Config JSON"}</span>
                </button>
              </div>
            </div>
          )}

          {/* DESKTOP EXPORT */}
          {activeTab === "desktop" && (
            <div className="rounded-lg bg-[#111622] border border-slate-800 p-4 space-y-3">
              <div className="text-xs font-semibold text-white">
                {isAr ? "حزمة سطح المكتب (Electron + Tauri/Rust)" : "Desktop App Bundle (Electron + Tauri/Rust)"}
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {isAr
                  ? "ينشئ ملف ZIP كامل يحتوي على اللعبة، إعدادات المستويات، مشغّل Electron لـ Windows/macOS/Linux، وملفات Tauri (Rust) مع دليل التشغيل خطوة بخطوة."
                  : "Generates a complete ZIP package containing the playable game, level blueprint JSON, secure Electron launcher (Windows/macOS/Linux), Tauri (Rust) project config, and README instructions."}
              </p>
              <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono text-slate-300">
                <div className="px-2 py-1 rounded bg-slate-950 border border-slate-800">game/index.html</div>
                <div className="px-2 py-1 rounded bg-slate-950 border border-slate-800">game/game-config.json</div>
                <div className="px-2 py-1 rounded bg-slate-950 border border-slate-800">electron-main.js</div>
                <div className="px-2 py-1 rounded bg-slate-950 border border-slate-800">src-tauri/tauri.conf.json</div>
              </div>
              <button
                type="button"
                onClick={handleDownloadDesktop}
                disabled={isExportingDesktop}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-bold text-xs"
              >
                {isExportingDesktop ? <Loader2 className="w-4 h-4 animate-spin" /> : <Monitor className="w-4 h-4" />}
                <span>{isAr ? "تنزيل حزمة سطح المكتب (.zip)" : "Download Desktop Bundle (.zip)"}</span>
              </button>
            </div>
          )}

          {/* API EXPORT */}
          {activeTab === "api" && (
            <div className="rounded-lg bg-[#111622] border border-slate-800 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="text-xs font-semibold text-white">
                  {isAr ? "نشر واجهة REST API وتصدير OpenAPI 3.0" : "Publish REST API Endpoint & OpenAPI 3.0"}
                </div>
                <button
                  type="button"
                  onClick={handlePublishApi}
                  disabled={isPublishingApi}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-bold text-xs"
                >
                  {isPublishingApi ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Server className="w-3.5 h-3.5" />}
                  <span>{isAr ? "نشر كـ API مباشر" : "Publish to Live API"}</span>
                </button>
              </div>

              {apiError && (
                <div className="px-3 py-2 rounded bg-rose-500/15 border border-rose-500/40 text-xs text-rose-300">
                  {apiError}
                </div>
              )}

              {publishedApi && (
                <div className="p-2.5 rounded-md bg-emerald-500/10 border border-emerald-500/40 space-y-1">
                  <div className="text-[11px] font-semibold text-emerald-300">
                    {isAr ? "تم النشر بنجاح! رابط API جاهز للاستخدام:" : "Published! Live API endpoint:"}
                  </div>
                  <div className="flex items-center justify-between gap-2 bg-slate-950 px-2.5 py-1.5 rounded border border-slate-800 font-mono text-[11px] text-cyan-300">
                    <span className="truncate">{`${origin}${publishedApi.apiUrl}`}</span>
                    <button
                      type="button"
                      onClick={() => copyText(`${origin}${publishedApi.apiUrl}`, "url")}
                      className="text-slate-400 hover:text-white shrink-0"
                    >
                      {copiedKey === "url" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>cURL</span>
                  <button
                    type="button"
                    onClick={() => copyText(curlSnippet, "curl")}
                    className="flex items-center gap-1 hover:text-white"
                  >
                    {copiedKey === "curl" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{isAr ? "نسخ" : "Copy"}</span>
                  </button>
                </div>
                <pre className="p-2.5 rounded bg-slate-950 border border-slate-800 text-[10px] font-mono text-emerald-300 overflow-x-auto">
                  {curlSnippet}
                </pre>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>JavaScript / Fetch</span>
                  <button
                    type="button"
                    onClick={() => copyText(fetchSnippet, "fetch")}
                    className="flex items-center gap-1 hover:text-white"
                  >
                    {copiedKey === "fetch" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{isAr ? "نسخ" : "Copy"}</span>
                  </button>
                </div>
                <pre className="p-2.5 rounded bg-slate-950 border border-slate-800 text-[10px] font-mono text-cyan-300 overflow-x-auto">
                  {fetchSnippet}
                </pre>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    downloadJsonFile(buildOpenApiSpec(exportConfig, origin), `${genre}-openapi.json`)
                  }
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-900 border border-slate-700 hover:border-emerald-400 text-xs text-slate-200"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{isAr ? "تنزيل OpenAPI 3.0" : "Download OpenAPI 3.0"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadJsonFile(exportConfig, `${genre}-api-payload.json`)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs text-slate-200"
                >
                  <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{isAr ? "تنزيل بيانات اللعبة JSON" : "Download Game JSON"}</span>
                </button>
              </div>
            </div>
          )}

          {statusNote && (
            <div className="px-3 py-2 rounded-md bg-cyan-500/10 border border-cyan-500/40 text-xs text-cyan-200">
              {statusNote}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
