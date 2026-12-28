import "dotenv/config";
import express from "express";
import fs from "fs";
import os from "os";
import path from "path";
import { execFile } from "child_process";
import { promisify } from "util";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import JSZip from "jszip";
import {
  composeProceduralOpusIcon,
  sanitizeOpusCustomIconSpec,
} from "./src/utils/opusCustomIconGenerator";
import { registerSaqlRoutes } from "./saql/saqlServer";

const execFileAsync = promisify(execFile);

const app = express();
app.use(express.json({ limit: "50mb" }));

const PORT = 3000;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function parseDataUrl(dataUrl?: string): { mimeType: string; data: string } | null {
  if (!dataUrl || typeof dataUrl !== "string") return null;
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], data: match[2] };
}

const NVIDIA_NIM_ENDPOINT = "https://integrate.api.nvidia.com/v1/chat/completions";
const NVIDIA_MODELS_ENDPOINT = "https://integrate.api.nvidia.com/v1/models";
const DEFAULT_NVIDIA_MODEL = "nvidia/nemotron-3.5-lightning-30b-a3b";
const DEFAULT_GEMINI_MODEL = "gemini-helium";
const NVIDIA_FALLBACK_CHAIN = [
  "nvidia/nemotron-3.5-lightning-30b-a3b",
  "thinkingmachines/inkling-2-mini",
  "nvidia/nemotron-3.5-super-vl-120b-a12b",
  "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning",
  "qwen/qwen4-35b-a3b",
];
const GROQ_FREE_MODELS = [
  "groq/llama-3.3-70b-versatile",
  "groq/llama-3.1-8b-instant",
];
const OPENROUTER_FREE_MODELS = [
  "openrouter/meta-llama/llama-3.3-70b-instruct:free",
  "openrouter/qwen/qwen3-30b-a3b:free",
  "openrouter/google/gemma-3-27b-it:free",
];
const MISTRAL_FREE_MODELS = ["mistral/mistral-small-latest"];
const RETIRED_NVIDIA_MODELS = new Set<string>([
  "deepseek-ai/deepseek-v4.1-flash",
  "deepseek-ai/deepseek-v4-flash",
  "deepseek-ai/deepseek-v4-pro",
  "nvidia/nemotron-3-ultra-550b-a55b",
  "nvidia/cosmos-reason2-8b",
  "google/gemma-3-12b-it",
  "google/gemma-3-4b-it",
  "qwen/qwen3.5-397b-a17b",
  "qwen/qwen3-coder-480b-a35b-instruct",
  "qwen/qwen2.5-coder-32b-instruct",
  "nvidia/llama-3.3-nemotron-super-49b-v1",
  "deepseek-ai/deepseek-r1-distill-qwen-32b",
]);
const NVIDIA_MODEL_PREFIXES = [
  "deepseek-ai/",
  "qwen/",
  "nvidia/",
  "meta/",
  "moonshotai/",
  "minimaxai/",
  "z-ai/",
  "google/",
  "stepfun-ai/",
  "thinkingmachines/",
];
const NON_CHAT_MODEL_RE =
  /embed|rerank|guard|reward|parse|ocr|translate|retriever|detector|decision|calibration|clip|safety|pii|starcoder/i;

function isNvidiaModel(modelId?: string): boolean {
  if (!modelId || typeof modelId !== "string") return false;
  return NVIDIA_MODEL_PREFIXES.some((prefix) => modelId.startsWith(prefix));
}

function isGroqModel(modelId?: string): boolean {
  return Boolean(modelId && modelId.startsWith("groq/"));
}

function isOpenRouterModel(modelId?: string): boolean {
  return Boolean(modelId && modelId.startsWith("openrouter/"));
}

function isMistralModel(modelId?: string): boolean {
  return Boolean(modelId && modelId.startsWith("mistral/"));
}

let geminiBillingBlockedUntil = 0;

function isGeminiModel(modelId?: string): boolean {
  if (!modelId || typeof modelId !== "string") return false;
  return modelId.startsWith("gemini-");
}

let cachedLiveNvidiaModels: string[] = [];
let cachedLiveNvidiaTimestamp = 0;

async function fetchLiveNvidiaModels(): Promise<string[]> {
  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey) return [];
  const now = Date.now();
  if (cachedLiveNvidiaModels.length > 0 && now - cachedLiveNvidiaTimestamp < 5 * 60 * 1000) {
    return cachedLiveNvidiaModels;
  }
  try {
    const resp = await fetch(NVIDIA_MODELS_ENDPOINT, {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!resp.ok) return cachedLiveNvidiaModels;
    const payload = (await resp.json()) as { data?: Array<{ id?: string }> };
    const filtered = (payload.data ?? [])
      .map((entry) => entry.id)
      .filter((id): id is string => Boolean(id))
      .filter(
        (id) =>
          NVIDIA_MODEL_PREFIXES.some((p) => id.startsWith(p)) &&
          !NON_CHAT_MODEL_RE.test(id) &&
          !RETIRED_NVIDIA_MODELS.has(id)
      );
    if (filtered.length > 0) {
      cachedLiveNvidiaModels = filtered;
      cachedLiveNvidiaTimestamp = now;
    }
    return cachedLiveNvidiaModels;
  } catch {
    return cachedLiveNvidiaModels;
  }
}

function escapeControlCharsInsideStrings(input: string): string {
  let out = "";
  let inString = false;
  let escaped = false;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (escaped) {
      out += ch;
      escaped = false;
      continue;
    }
    if (ch === "\\" && inString) {
      out += ch;
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      out += ch;
      continue;
    }
    if (inString) {
      if (ch === "\n") {
        out += "\\n";
        continue;
      }
      if (ch === "\r") {
        continue;
      }
      if (ch === "\t") {
        out += "\\t";
        continue;
      }
      const code = ch.charCodeAt(0);
      if (code < 0x20) {
        out += " ";
        continue;
      }
    }
    out += ch;
  }
  return out;
}

function balanceTruncatedJson(input: string): string {
  let inString = false;
  let escaped = false;
  const stack: string[] = [];
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\" && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (!inString) {
      if (ch === "{") stack.push("}");
      else if (ch === "[") stack.push("]");
      else if ((ch === "}" || ch === "]") && stack.length > 0 && stack[stack.length - 1] === ch) {
        stack.pop();
      }
    }
  }
  let out = input;
  if (inString) out += '"';
  // Remove trailing comma before auto-closing
  out = out.replace(/,\s*$/, "");
  while (stack.length > 0) {
    out += stack.pop();
  }
  return out;
}

function repairLooseJson(raw: string): string {
  let s = raw
    // Replace smart quotes with standard quotes only when used around JSON tokens
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'");
  // Strip single-line // comments outside URLs
  s = s.replace(/(^|\s)\/\/[^\n]*/g, "$1");
  // Escape unescaped control chars inside strings
  s = escapeControlCharsInsideStrings(s);
  // Remove trailing commas before closing } or ]
  s = s.replace(/,\s*([}\]])/g, "$1");
  // Insert missing commas between adjacent objects/arrays/values
  s = s.replace(/}\s*{/g, "},{");
  s = s.replace(/]\s*\[/g, "],[");
  s = s.replace(/}\s*"/g, '},"');
  s = s.replace(/]\s*"/g, '],"');
  s = s.replace(/("\s*)\s+(?=")/g, "$1,");
  s = s.replace(/(true|false|null|-?\d+(?:\.\d+)?)\s+(?="[A-Za-z_])/g, "$1, ");
  // Re-strip any accidental trailing comma after fixes
  s = s.replace(/,\s*([}\]])/g, "$1");
  return s;
}

function extractJsonObject<T>(rawText: string): T {
  const withoutThink = rawText
    .replace(/<think>[\s\S]*?(?:<\/think>|$)/gi, "")
    .trim();
  const withoutFences = withoutThink
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const tryParse = (candidate: string): T | null => {
    try {
      return JSON.parse(candidate) as T;
    } catch {
      return null;
    }
  };

  // 1. Direct parse
  const direct = tryParse(withoutFences);
  if (direct !== null) return direct;

  // 2. Sliced outermost object
  const start = withoutFences.indexOf("{");
  const end = withoutFences.lastIndexOf("}");
  const sliced = start !== -1 && end > start ? withoutFences.slice(start, end + 1) : withoutFences;

  if (start !== -1 && end > start) {
    const slicedParsed = tryParse(sliced);
    if (slicedParsed !== null) return slicedParsed;
  }

  // 3. Repaired loose JSON (fixes trailing commas, missing commas, raw newlines)
  const repaired = repairLooseJson(sliced);
  const repairedParsed = tryParse(repaired);
  if (repairedParsed !== null) return repairedParsed;

  // 4. Truncated JSON recovery (auto-closes open strings/arrays/objects from start brace)
  if (start !== -1) {
    const fromStart = withoutFences.slice(start);
    const balanced = balanceTruncatedJson(repairLooseJson(fromStart));
    const balancedParsed = tryParse(balanced);
    if (balancedParsed !== null) return balancedParsed;
  }

  // 5. Fallback parse to raise crisp syntax error if completely non-JSON
  if (start !== -1 && end > start) {
    return JSON.parse(repaired) as T;
  }
  throw new Error("Model returned non-JSON response.");
}

interface ImageBlockInput {
  type: "image";
  mime_type: string;
  data: string;
}

export interface ModelFailoverMeta {
  requestedModel: string;
  usedModel: string;
  switchedFrom?: string;
  attempts: Array<{ model: string; error: string }>;
}

async function callNvidiaNim<T>(opts: {
  modelId: string;
  systemInstruction: string;
  promptText: string;
  imageBlocks?: ImageBlockInput[];
  schema: Record<string, unknown>;
  compactSchemaHint?: string;
  maxTokens?: number;
  timeoutMs?: number;
}): Promise<T> {
  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey) {
    throw new Error("NVIDIA_API_KEY is not configured in server secrets.");
  }

  const schemaPrompt = opts.compactSchemaHint
    ? `${opts.systemInstruction}\n\nCRITICAL: Return ONLY a single valid JSON object (no markdown fences, no commentary) matching:\n${opts.compactSchemaHint}`
    : `${opts.systemInstruction}\n\nCRITICAL: Respond ONLY with a single valid JSON object (no markdown fences, no commentary) matching this JSON Schema:\n${JSON.stringify(
        opts.schema
      )}`;

  const runFetch = async (
    withImages: boolean,
    withJsonMode: boolean,
    disableThinking: boolean
  ) => {
    const userContent =
      withImages && opts.imageBlocks && opts.imageBlocks.length > 0
        ? [
            ...opts.imageBlocks.map((img) => ({
              type: "image_url",
              image_url: { url: `data:${img.mime_type};base64,${img.data}` },
            })),
            { type: "text", text: opts.promptText },
          ]
        : opts.imageBlocks && opts.imageBlocks.length > 0
        ? `[Context note: ${opts.imageBlocks.length} viewport/reference image(s) attached in workspace]\n${opts.promptText}`
        : opts.promptText;

    const payload: Record<string, unknown> = {
      model: opts.modelId,
      messages: [
        { role: "system", content: schemaPrompt },
        { role: "user", content: userContent },
      ],
      temperature: 0.35,
      max_tokens: opts.maxTokens ?? 3072,
    };

    if (disableThinking) {
      payload.chat_template_kwargs = { enable_thinking: false };
    }
    if (withJsonMode) {
      payload.response_format = { type: "json_object" };
    }

    const remainingMs = Math.max(5000, deadline - Date.now());
    return fetch(NVIDIA_NIM_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(remainingMs),
    });
  };

  const deadline = Date.now() + (opts.timeoutMs ?? 28000);
  let withImages = Boolean(opts.imageBlocks && opts.imageBlocks.length > 0);
  // Enable json_object mode for non-reasoning models (with automatic 400/422 fallback if unsupported)
  const isNemotron = opts.modelId.includes("nemotron");
  let withJsonMode = !opts.modelId.includes("r1") && !opts.modelId.includes("reasoning");
  let disableThinking = isNemotron || opts.modelId.includes("qwen") || opts.modelId.includes("glm");
  let resp = await runFetch(withImages, withJsonMode, disableThinking);

  if (!resp.ok && (resp.status === 400 || resp.status === 422) && Date.now() < deadline - 4000) {
    if (disableThinking) {
      disableThinking = false;
      resp = await runFetch(withImages, withJsonMode, false);
    }
    if (!resp.ok && withImages && (resp.status === 400 || resp.status === 422) && Date.now() < deadline - 4000) {
      withImages = false;
      resp = await runFetch(false, withJsonMode, disableThinking);
    }
    if (!resp.ok && withJsonMode && (resp.status === 400 || resp.status === 422) && Date.now() < deadline - 4000) {
      withJsonMode = false;
      resp = await runFetch(withImages, false, disableThinking);
    }
  }

  if (!resp.ok) {
    const errBody = await resp.text().catch(() => "");
    throw new Error(
      `NVIDIA NIM (${opts.modelId}) error ${resp.status}: ${errBody.slice(0, 220) || resp.statusText}`
    );
  }

  const data = (await resp.json()) as {
    choices?: Array<{ message?: { content?: string; reasoning_content?: string } }>;
  };
  const msg = data.choices?.[0]?.message;
  const content = msg?.content?.trim() || msg?.reasoning_content?.trim() || "{}";
  return extractJsonObject<T>(content);
}

async function callOpenAiCompatStructured<T>(opts: {
  endpoint: string;
  apiKey: string;
  providerLabel: string;
  modelName: string;
  systemInstruction: string;
  promptText: string;
  schema: Record<string, unknown>;
  compactSchemaHint?: string;
  extraHeaders?: Record<string, string>;
  maxTokens?: number;
  timeoutMs?: number;
}): Promise<T> {
  const schemaPrompt = opts.compactSchemaHint
    ? `${opts.systemInstruction}\n\nCRITICAL: Return ONLY a single valid JSON object (no markdown fences, no commentary) matching:\n${opts.compactSchemaHint}`
    : `${opts.systemInstruction}\n\nCRITICAL: Respond ONLY with a single valid JSON object (no markdown fences, no commentary) matching this JSON Schema:\n${JSON.stringify(
        opts.schema
      )}`;

  const payload: Record<string, unknown> = {
    model: opts.modelName,
    messages: [
      { role: "system", content: schemaPrompt },
      { role: "user", content: opts.promptText },
    ],
    temperature: 0.4,
    max_tokens: opts.maxTokens ?? 4096,
    response_format: { type: "json_object" },
  };

  let resp = await fetch(opts.endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${opts.apiKey}`,
      "Content-Type": "application/json",
      ...(opts.extraHeaders ?? {}),
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(opts.timeoutMs ?? 35000),
  });

  if (!resp.ok && (resp.status === 400 || resp.status === 422)) {
    delete payload.response_format;
    resp = await fetch(opts.endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${opts.apiKey}`,
        "Content-Type": "application/json",
        ...(opts.extraHeaders ?? {}),
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(35000),
    });
  }

  if (!resp.ok) {
    const errBody = await resp.text().catch(() => "");
    throw new Error(
      `${opts.providerLabel} (${opts.modelName}) error ${resp.status}: ${errBody.slice(0, 200) || resp.statusText}`
    );
  }

  const data = (await resp.json()) as {
    choices?: Array<{ message?: { content?: string; reasoning_content?: string } }>;
  };
  const msg = data.choices?.[0]?.message;
  const content = msg?.content?.trim() || msg?.reasoning_content?.trim() || "{}";
  return extractJsonObject<T>(content);
}

async function callGeminiStructured<T>(opts: {
  modelId: string;
  systemInstruction: string;
  promptText: string;
  imageBlocks?: ImageBlockInput[];
  schema: Record<string, unknown>;
  thinkingLevel?: "minimal" | "low" | "medium" | "high";
  timeoutMs?: number;
}): Promise<T> {
  const ai = getAiClient();
  const blocks = opts.imageBlocks ?? [];
  const inputContent =
    blocks.length > 0
      ? [...blocks, { type: "text" as const, text: opts.promptText }]
      : opts.promptText;

  const limitMs = Math.max(12000, opts.timeoutMs ?? 24000);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`Gemini request timed out after ${limitMs}ms`));
    }, limitMs);
  });

  try {
    const interaction = await Promise.race([
      ai.interactions.create({
        model: opts.modelId || "gemini-helium",
        store: false,
        system_instruction: opts.systemInstruction,
        input: inputContent,
        ...(opts.thinkingLevel
          ? { generation_config: { thinking_level: opts.thinkingLevel } }
          : {}),
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: opts.schema,
        },
      }),
      timeoutPromise,
    ]);

    const raw = interaction.output_text?.trim() || "{}";
    return extractJsonObject<T>(raw);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function runStructuredJsonModel<T extends Record<string, unknown>>(opts: {
  modelId?: string;
  autoSwitch?: boolean;
  fallbackModels?: string[];
  systemInstruction: string;
  promptText: string;
  imageBlocks?: ImageBlockInput[];
  schema: Record<string, unknown>;
  compactSchemaHint?: string;
  maxTokens?: number;
  timeoutMs?: number;
}): Promise<T & { _modelMeta: ModelFailoverMeta }> {
  const autoSwitch = opts.autoSwitch !== false;
  const hasNvidia = Boolean(process.env.NVIDIA_API_KEY);
  const hasGroq = Boolean(process.env.GROQ_API_KEY);
  const hasOpenRouter = Boolean(process.env.OPENROUTER_API_KEY);
  const hasMistral = Boolean(process.env.MISTRAL_API_KEY);
  const hasGemini = Boolean(process.env.GEMINI_API_KEY) && Date.now() >= geminiBillingBlockedUntil;

  const rawModel = opts.modelId?.trim();
  const pickDefault = () =>
    hasGroq
      ? GROQ_FREE_MODELS[0]
      : hasNvidia
      ? DEFAULT_NVIDIA_MODEL
      : hasOpenRouter
      ? OPENROUTER_FREE_MODELS[0]
      : hasMistral
      ? MISTRAL_FREE_MODELS[0]
      : hasGemini
      ? DEFAULT_GEMINI_MODEL
      : DEFAULT_NVIDIA_MODEL;

  const hasFastAltProvider = hasGroq || hasNvidia || hasOpenRouter || hasMistral;
  const requestedModel =
    !rawModel ||
    rawModel === "auto" ||
    rawModel === "rust-local-bridge" ||
    rawModel === "comfy-mesh-pipeline" ||
    RETIRED_NVIDIA_MODELS.has(rawModel) ||
    (rawModel === DEFAULT_GEMINI_MODEL && hasFastAltProvider)
      ? pickDefault()
      : rawModel;

  const candidates: string[] = [];

  const pushCandidate = (id: string) => {
    if (!id || RETIRED_NVIDIA_MODELS.has(id) || candidates.includes(id)) return;
    if (isGroqModel(id) && !hasGroq) return;
    if (isOpenRouterModel(id) && !hasOpenRouter) return;
    if (isMistralModel(id) && !hasMistral) return;
    if (isNvidiaModel(id) && !hasNvidia) return;
    if (isGeminiModel(id) && !hasGemini) return;
    candidates.push(id);
  };

  pushCandidate(requestedModel);

  if (autoSwitch) {
    // Prefer Groq -> verified fast NVIDIA models -> custom fallbacks -> OpenRouter -> Mistral -> Gemini (tail fallback)
    if (hasGroq) {
      for (const m of GROQ_FREE_MODELS) pushCandidate(m);
    }
    const customFallbacks = opts.fallbackModels ?? [];
    for (const c of customFallbacks) pushCandidate(c);

    if (hasNvidia) {
      for (const m of NVIDIA_FALLBACK_CHAIN) {
        if (candidates.length >= 6) break;
        pushCandidate(m);
      }
    }
    if (hasOpenRouter) {
      for (const m of OPENROUTER_FREE_MODELS) pushCandidate(m);
    }
    if (hasMistral) {
      for (const m of MISTRAL_FREE_MODELS) pushCandidate(m);
    }
    if (hasGemini) {
      pushCandidate(DEFAULT_GEMINI_MODEL);
    }
  }

  if (candidates.length === 0) {
    throw new Error(
      "No AI provider API key is configured (set NVIDIA_API_KEY, GROQ_API_KEY, OPENROUTER_API_KEY, MISTRAL_API_KEY, or GEMINI_API_KEY)."
    );
  }

  const attempts: Array<{ model: string; error: string }> = [];
  const startedAt = Date.now();
  const perAttemptMs = Math.max(12000, opts.timeoutMs ?? 28000);
  const maxTotalBudgetMs = Math.max(perAttemptMs * 2 + 20000, 75000);

  for (const candidate of candidates) {
    const elapsedMs = Date.now() - startedAt;
    if (attempts.length > 0 && elapsedMs > maxTotalBudgetMs) {
      attempts.push({ model: candidate, error: "Skipped: total failover time budget exceeded" });
      break;
    }
    const remainingBudgetMs = Math.max(8000, maxTotalBudgetMs - elapsedMs);
    const attemptTimeoutMs = Math.min(perAttemptMs, remainingBudgetMs);
    try {
      let result: T;
      if (isGroqModel(candidate)) {
        result = await callOpenAiCompatStructured<T>({
          endpoint: "https://api.groq.com/openai/v1/chat/completions",
          apiKey: process.env.GROQ_API_KEY!,
          providerLabel: "Groq",
          modelName: candidate.slice("groq/".length),
          systemInstruction: opts.systemInstruction,
          promptText: opts.promptText,
          schema: opts.schema,
          compactSchemaHint: opts.compactSchemaHint,
          maxTokens: opts.maxTokens,
          timeoutMs: attemptTimeoutMs,
        });
      } else if (isOpenRouterModel(candidate)) {
        result = await callOpenAiCompatStructured<T>({
          endpoint: "https://openrouter.ai/api/v1/chat/completions",
          apiKey: process.env.OPENROUTER_API_KEY!,
          providerLabel: "OpenRouter",
          modelName: candidate.slice("openrouter/".length),
          systemInstruction: opts.systemInstruction,
          promptText: opts.promptText,
          schema: opts.schema,
          compactSchemaHint: opts.compactSchemaHint,
          extraHeaders: { "X-Title": "RustCanvas Studio" },
          maxTokens: opts.maxTokens,
          timeoutMs: attemptTimeoutMs,
        });
      } else if (isMistralModel(candidate)) {
        result = await callOpenAiCompatStructured<T>({
          endpoint: "https://api.mistral.ai/v1/chat/completions",
          apiKey: process.env.MISTRAL_API_KEY!,
          providerLabel: "Mistral",
          modelName: candidate.slice("mistral/".length),
          systemInstruction: opts.systemInstruction,
          promptText: opts.promptText,
          schema: opts.schema,
          compactSchemaHint: opts.compactSchemaHint,
          maxTokens: opts.maxTokens,
          timeoutMs: attemptTimeoutMs,
        });
      } else if (isGeminiModel(candidate) && !isNvidiaModel(candidate)) {
        result = await callGeminiStructured<T>({
          modelId: candidate,
          systemInstruction: opts.systemInstruction,
          promptText: opts.promptText,
          imageBlocks: opts.imageBlocks,
          schema: opts.schema,
          thinkingLevel: "low",
          timeoutMs: attemptTimeoutMs,
        });
      } else {
        result = await callNvidiaNim<T>({
          modelId: candidate,
          systemInstruction: opts.systemInstruction,
          promptText: opts.promptText,
          imageBlocks: opts.imageBlocks,
          schema: opts.schema,
          compactSchemaHint: opts.compactSchemaHint,
          maxTokens: opts.maxTokens,
          timeoutMs: attemptTimeoutMs,
        });
      }

      const _modelMeta: ModelFailoverMeta = {
        requestedModel,
        usedModel: candidate,
        ...(candidate !== requestedModel ? { switchedFrom: requestedModel } : {}),
        attempts,
      };

      return {
        ...result,
        _modelMeta,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (isGeminiModel(candidate) && /free tier is not available|403/i.test(message)) {
        geminiBillingBlockedUntil = Date.now() + 10 * 60 * 1000;
      }
      attempts.push({ model: candidate, error: message.slice(0, 180) });
      if (!autoSwitch) {
        throw err;
      }
    }
  }

  const summary = attempts.map((a) => `${a.model} -> ${a.error}`).join(" | ");
  throw new Error(
    `All ${attempts.length} model candidate(s) failed: ${summary.slice(0, 520)}`
  );
}

app.get("/api/providers/models", async (_req, res) => {
  const liveNvidiaModels = await fetchLiveNvidiaModels();
  const groqConfigured = Boolean(process.env.GROQ_API_KEY);
  const openRouterConfigured = Boolean(process.env.OPENROUTER_API_KEY);
  const mistralConfigured = Boolean(process.env.MISTRAL_API_KEY);
  const nvidiaConfigured = Boolean(process.env.NVIDIA_API_KEY);
  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY);

  res.json({
    defaultModel: groqConfigured
      ? GROQ_FREE_MODELS[0]
      : nvidiaConfigured
      ? DEFAULT_NVIDIA_MODEL
      : openRouterConfigured
      ? OPENROUTER_FREE_MODELS[0]
      : mistralConfigured
      ? MISTRAL_FREE_MODELS[0]
      : DEFAULT_GEMINI_MODEL,
    nvidiaConfigured,
    groqConfigured,
    openRouterConfigured,
    mistralConfigured,
    geminiConfigured,
    verifiedFreeModels: [
      ...(nvidiaConfigured
        ? [
            { id: "nvidia/nemotron-3.5-super-vl-120b-a12b", provider: "nvidia", label: "Nemotron 3.5 Super VL 120B (Recommended Free)" },
            { id: "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning", provider: "nvidia", label: "Nemotron 3 Nano Omni 30B (Fast Free)" },
            { id: "nvidia/nemotron-3.5-lightning-30b-a3b", provider: "nvidia", label: "Nemotron 3.5 Lightning 30B (Free)" },
          ]
        : []),
      ...(groqConfigured
        ? GROQ_FREE_MODELS.map((id) => ({ id, provider: "groq", label: `Groq Free · ${id.slice(5)}` }))
        : []),
      ...(openRouterConfigured
        ? OPENROUTER_FREE_MODELS.map((id) => ({ id, provider: "openrouter", label: `OpenRouter Free · ${id.slice(11)}` }))
        : []),
      ...(mistralConfigured
        ? MISTRAL_FREE_MODELS.map((id) => ({ id, provider: "mistral", label: `Mistral Free · ${id.slice(8)}` }))
        : []),
      ...(geminiConfigured && Date.now() >= geminiBillingBlockedUntil
        ? [{ id: DEFAULT_GEMINI_MODEL, provider: "gemini", label: "Google Gemini Helium" }]
        : []),
    ],
    fallbackChain: NVIDIA_FALLBACK_CHAIN,
    liveNvidiaModels,
  });
});

app.get("/api/providers/health", async (_req, res) => {
  const results: Array<{
    provider: string;
    model: string;
    ok: boolean;
    status?: number;
    latencyMs: number;
    error?: string;
  }> = [];

  const nvidiaKey = process.env.NVIDIA_API_KEY;
  if (nvidiaKey) {
    const live = await fetchLiveNvidiaModels();
    const toTest = live.slice(0, 18);
    const nimChecks = await Promise.all(
      toTest.map(async (model) => {
        const t0 = Date.now();
        try {
          const resp = await fetch(NVIDIA_NIM_ENDPOINT, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${nvidiaKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model,
              messages: [{ role: "user", content: 'Reply ONLY {"ok":true}' }],
              max_tokens: 24,
              temperature: 0,
            }),
            signal: AbortSignal.timeout(9000),
          });
          const dt = Date.now() - t0;
          if (!resp.ok) {
            const errTxt = (await resp.text().catch(() => "")).slice(0, 100);
            return { provider: "nvidia", model, ok: false, status: resp.status, latencyMs: dt, error: errTxt };
          }
          return { provider: "nvidia", model, ok: true, status: resp.status, latencyMs: dt };
        } catch (err) {
          return {
            provider: "nvidia",
            model,
            ok: false,
            latencyMs: Date.now() - t0,
            error: err instanceof Error ? err.message.slice(0, 80) : "timeout",
          };
        }
      })
    );
    results.push(...nimChecks);
  }

  if (process.env.GEMINI_API_KEY) {
    for (const model of ["gemini-helium", "gemini-3.5-flash-lite"]) {
      const t0 = Date.now();
      try {
        const ai = getAiClient();
        await ai.interactions.create({
          model,
          input: 'Reply ONLY {"ok":true}',
          store: false,
        });
        results.push({ provider: "gemini", model, ok: true, latencyMs: Date.now() - t0 });
      } catch (err) {
        results.push({
          provider: "gemini",
          model,
          ok: false,
          latencyMs: Date.now() - t0,
          error: err instanceof Error ? err.message.slice(0, 120) : "error",
        });
      }
    }
  }

  res.json({
    okCount: results.filter((r) => r.ok).length,
    totalTested: results.length,
    fastestOk: results
      .filter((r) => r.ok)
      .sort((a, b) => a.latencyMs - b.latencyMs),
    all: results,
  });
});

app.get("/api/rust-files", (_req, res) => {
  try {
    const rustRoot = path.resolve(process.cwd(), "rust-canvas");
    const targetPaths = [
      "Cargo.toml",
      "src/main.rs",
      "src/canvas.rs",
      "src/graph.rs",
      "src/viewport3d.rs",
      "src/agent_mcp.rs",
      "src/providers.rs",
      "src/assets.rs",
      "src/broadcast_ar.rs",
      "src/megalights.rs",
      "src/mesh_terrain.rs",
      "src/party_games.rs",
      "src/pipeline_flows.rs",
      "src/previz_studio.rs",
      "src/procedural_city.rs",
      "src/stickman_studio.rs",
      "src/stylized_rig.rs",
      "src/subdiv_surfaces.rs",
      "src/ue59_systems.rs",
    ];

    const files = targetPaths
      .map((rel) => {
        const full = path.join(rustRoot, rel);
        if (!fs.existsSync(full)) return null;
        const content = fs.readFileSync(full, "utf8");
        return {
          path: rel,
          name: path.basename(rel),
          language: rel.endsWith(".toml") ? "toml" : "rust",
          lines: content.split("\n").length,
          content,
        };
      })
      .filter(Boolean);

    res.json({ files });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to read Rust workspace files";
    res.status(500).json({ error: message });
  }
});

app.post("/api/agent/assist", async (req, res) => {
  try {
    const {
      prompt,
      model,
      autoSwitch,
      cameraContext,
      selectedNode,
      viewportImage,
      referenceImages = [],
      lang,
    } = req.body ?? {};
    if (!prompt || typeof prompt !== "string") {
      res.status(400).json({ error: "Missing prompt" });
      return;
    }

    const parsedViewport = parseDataUrl(viewportImage);
    const extraImages = Array.isArray(referenceImages)
      ? referenceImages
          .slice(0, 2)
          .map((img: string) => parseDataUrl(img))
          .filter((p): p is { mimeType: string; data: string } => Boolean(p))
      : [];

    const allImages = [
      ...(parsedViewport ? [parsedViewport] : []),
      ...extraImages,
    ]
      .slice(0, 3)
      .map((img) => ({
        type: "image" as const,
        mime_type: img.mimeType,
        data: img.data,
      }));

    const systemInstruction =
      "You are the Unreal Canvas & RustCanvas MCP Agent inside a UE 5.9-inspired 3D game-engine and generative video/image workspace written in Rust (eframe + wgpu). " +
      "You inspect the 3D viewport composition, camera parameters, and Generation Graph nodes, and return actionable structured instructions in " +
      (lang === "ar" ? "Arabic (with standard technical 3D/video terms)" : "English") +
      ". When the user asks to generate a 3D mesh, populate `meshSpec`. " +
      "When the user asks to generate or plan a video, animation, camera move, or clip from selected frame(s), set `suggestedAction` to 'generate_video' and populate `proposedVideo` with narrative beats, camera motion, start/end interpolation keyframes, and audio cue notes.";

    const contextText = JSON.stringify({
      userRequest: prompt,
      cameraContext: cameraContext ?? null,
      selectedNode: selectedNode ?? null,
      attachedImageCount: allImages.length,
    });

    const promptText =
      allImages.length > 0
        ? `Inspect the attached viewport/frame reference(s) and workspace context, then respond with a structured Unreal Canvas MCP plan:\n${contextText}`
        : `Analyze the workspace context and respond with a structured Unreal Canvas MCP action:\n${contextText}`;

    const parsed = await runStructuredJsonModel({
      modelId: typeof model === "string" ? model : undefined,
      autoSwitch: autoSwitch !== false,
      systemInstruction,
      promptText,
      imageBlocks: allImages,
      schema: {
        type: "object",
        properties: {
          reply: { type: "string" },
          suggestedAction: {
            type: "string",
            enum: [
              "branch_concept",
              "generate_mesh",
              "generate_video",
              "pin_note",
              "optimize_scene",
            ],
          },
          nodeTitle: { type: "string" },
          refinedPrompt: { type: "string" },
          reviewNote: { type: "string" },
          mcpToolsUsed: {
            type: "array",
            items: { type: "string" },
          },
          meshSpec: {
            type: "object",
            properties: {
              name: { type: "string" },
              shape: {
                type: "string",
                enum: ["obelisk", "arch", "crystalline_cluster", "torus_relic", "modular_tower"],
              },
              primaryColor: { type: "string" },
              accentColor: { type: "string" },
              roughness: { type: "number" },
              metalness: { type: "number" },
              scale: { type: "number" },
              triangleBudget: { type: "integer" },
            },
            required: [
              "name",
              "shape",
              "primaryColor",
              "accentColor",
              "roughness",
              "metalness",
              "scale",
              "triangleBudget",
            ],
          },
          proposedVideo: {
            type: "object",
            properties: {
              sequenceTitle: { type: "string" },
              videoPrompt: { type: "string" },
              narrativeSummary: { type: "string" },
              model: {
                type: "string",
                enum: ["veo-3-canvas", "seedance-1.5", "luma-ray-2", "kling-2.1"],
              },
              aspectRatio: {
                type: "string",
                enum: ["16:9", "9:16", "1:1", "4:3"],
              },
              cameraMotion: {
                type: "string",
                enum: ["orbit", "dolly_in", "pan_sweep", "static", "turntable"],
              },
              motionPreset: {
                type: "string",
                enum: [
                  "turntable_360",
                  "idle_head_turn",
                  "expression_reel",
                  "action_stance",
                  "cinematic_dolly",
                  "start_to_end_morph",
                ],
              },
              durationSec: { type: "number" },
              fps: { type: "integer" },
              enableAudioCue: { type: "boolean" },
              audioCueNote: { type: "string" },
              beats: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    beatTitle: { type: "string" },
                    startSec: { type: "number" },
                    endSec: { type: "number" },
                    visualPrompt: { type: "string" },
                    cameraDirection: { type: "string" },
                    audioCue: { type: "string" },
                  },
                  required: [
                    "beatTitle",
                    "startSec",
                    "endSec",
                    "visualPrompt",
                    "cameraDirection",
                    "audioCue",
                  ],
                },
              },
              keyframes: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    t: { type: "number" },
                    angleDeg: { type: "number" },
                    expression: { type: "string" },
                    cameraNote: { type: "string" },
                    actionNote: { type: "string" },
                    cameraZoom: { type: "number" },
                    frameBlend: { type: "number" },
                    lightingTint: { type: "string" },
                  },
                  required: [
                    "t",
                    "angleDeg",
                    "expression",
                    "cameraNote",
                    "actionNote",
                    "cameraZoom",
                    "frameBlend",
                    "lightingTint",
                  ],
                },
              },
            },
            required: [
              "sequenceTitle",
              "videoPrompt",
              "narrativeSummary",
              "model",
              "aspectRatio",
              "cameraMotion",
              "motionPreset",
              "durationSec",
              "fps",
              "enableAudioCue",
              "audioCueNote",
              "beats",
              "keyframes",
            ],
          },
        },
        required: [
          "reply",
          "suggestedAction",
          "nodeTitle",
          "refinedPrompt",
          "reviewNote",
          "mcpToolsUsed",
          "meshSpec",
        ],
      },
    });

    res.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Agent request failed";
    res.status(502).json({ error: message });
  }
});

app.post("/api/agent/generate-node", async (req, res) => {
  try {
    const { prompt, model, autoSwitch, parentTitle, preserveCamera, cameraContext, lang } =
      req.body ?? {};
    if (!prompt || typeof prompt !== "string") {
      res.status(400).json({ error: "Missing prompt" });
      return;
    }

    const parsed = await runStructuredJsonModel({
      modelId: typeof model === "string" ? model : undefined,
      autoSwitch: autoSwitch !== false,
      systemInstruction:
        "You are a generative technical artist in RustCanvas Studio. Produce a clean node specification for a Generation Graph branch, including a procedural vector concept SVG composition (strictly clean geometric SVG shapes matching the prompt, viewBox='0 0 400 280', no scripts) and 3D mesh extraction parameters. Respond in " +
        (lang === "ar" ? "Arabic for titles and descriptions" : "English") +
        ".",
      promptText: JSON.stringify({
        prompt,
        parentTitle: parentTitle ?? "Root Viewport",
        preserveCamera: Boolean(preserveCamera),
        cameraContext: cameraContext ?? null,
      }),
      schema: {
        type: "object",
        properties: {
          title: { type: "string" },
          refinedPrompt: { type: "string" },
          technicalSummary: { type: "string" },
          seed: { type: "integer" },
          svgArtwork: { type: "string" },
          meshSpec: {
            type: "object",
            properties: {
              name: { type: "string" },
              shape: {
                type: "string",
                enum: ["obelisk", "arch", "crystalline_cluster", "torus_relic", "modular_tower"],
              },
              primaryColor: { type: "string" },
              accentColor: { type: "string" },
              roughness: { type: "number" },
              metalness: { type: "number" },
              scale: { type: "number" },
              triangleBudget: { type: "integer" },
            },
            required: [
              "name",
              "shape",
              "primaryColor",
              "accentColor",
              "roughness",
              "metalness",
              "scale",
              "triangleBudget",
            ],
          },
        },
        required: ["title", "refinedPrompt", "technicalSummary", "seed", "svgArtwork", "meshSpec"],
      },
    });

    res.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Node generation failed";
    res.status(502).json({ error: message });
  }
});

app.post("/api/agent/enhance-prompt", async (req, res) => {
  try {
    const { prompt, model, autoSwitch, systemInstruction, referenceSummary, lang } = req.body ?? {};
    if (!prompt || typeof prompt !== "string") {
      res.status(400).json({ error: "Missing prompt" });
      return;
    }

    const parsed = await runStructuredJsonModel({
      modelId: typeof model === "string" ? model : undefined,
      autoSwitch: autoSwitch !== false,
      systemInstruction:
        "You are an Unreal Canvas Prompt Enhancement specialist. Expand the user's raw prompt into a production-grade 3D concept/image generation prompt specifying lighting, camera framing, material roughness, atmospheric depth, and style consistency. Respect any user systemInstruction constraints. Return JSON only.",
      promptText: JSON.stringify({
        rawPrompt: prompt,
        systemInstruction: systemInstruction ?? "",
        referenceSummary: referenceSummary ?? "",
        lang: lang === "ar" ? "ar" : "en",
      }),
      schema: {
        type: "object",
        properties: {
          enhancedPrompt: { type: "string" },
          rationale: { type: "string" },
        },
        required: ["enhancedPrompt", "rationale"],
      },
    });

    res.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Prompt enhancement failed";
    res.status(502).json({ error: message });
  }
});

app.post("/api/agent/generate-images", async (req, res) => {
  try {
    const {
      prompt,
      model,
      autoSwitch,
      aspectRatio = "16:9",
      resolution = "2K",
      batchCount = 2,
      seed,
      enhancePrompt = true,
      systemInstruction = "",
      referenceImages = [],
      lang = "en",
    } = req.body ?? {};

    if (!prompt || typeof prompt !== "string") {
      res.status(400).json({ error: "Missing prompt" });
      return;
    }

    const count = Math.min(4, Math.max(1, Number(batchCount) || 1));
    const viewBoxMap: Record<string, string> = {
      "1:1": "0 0 512 512",
      "3:2": "0 0 600 400",
      "4:3": "0 0 560 420",
      "16:9": "0 0 640 360",
    };
    const viewBox = viewBoxMap[String(aspectRatio)] ?? "0 0 640 360";

    const imageBlocks: ImageBlockInput[] = Array.isArray(referenceImages)
      ? referenceImages
          .slice(0, 3)
          .map((img: string) => parseDataUrl(img))
          .filter((p): p is { mimeType: string; data: string } => Boolean(p))
          .map((p) => ({
            type: "image" as const,
            mime_type: p.mimeType,
            data: p.data,
          }))
      : [];

    const requestPayload = JSON.stringify({
      prompt,
      enhancePrompt: Boolean(enhancePrompt),
      systemInstruction,
      aspectRatio,
      resolution,
      batchCount: count,
      baseSeed: seed ? Number(seed) : null,
      viewBox,
      lang,
    });

    const promptText =
      imageBlocks.length > 0
        ? `Generate ${count} distinct Unreal Canvas concept artwork variations using the attached reference composition(s) and settings:\n${requestPayload}`
        : `Generate ${count} distinct Unreal Canvas concept artwork variations using these settings:\n${requestPayload}`;

    const parsed = await runStructuredJsonModel({
      modelId: typeof model === "string" ? model : undefined,
      autoSwitch: autoSwitch !== false,
      systemInstruction:
        "You are the Unreal Canvas Image Generation Engine. " +
        "1) If enhancePrompt is true, refine the prompt into `enhancedPrompt` incorporating lighting, framing, and any `systemInstruction` constraints. " +
        "2) Produce `items` containing exactly `batchCount` distinct visual variations. Each item MUST include a rich, layered vector concept illustration in `svgArtwork` using the exact `viewBox` provided (with `<defs>` linear/radial gradients, architectural silhouettes, atmospheric light shafts, horizon mist, and accent highlights; strictly NO `<script>` tags), a unique `seed`, a descriptive `title`, `technicalSummary`, and matching `meshSpec` parameters so the user can also spawn it into the 3D viewport.",
      promptText,
      imageBlocks,
      schema: {
        type: "object",
        properties: {
          enhancedPrompt: { type: "string" },
          items: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                seed: { type: "integer" },
                technicalSummary: { type: "string" },
                svgArtwork: { type: "string" },
                meshSpec: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    shape: {
                      type: "string",
                      enum: [
                        "obelisk",
                        "arch",
                        "crystalline_cluster",
                        "torus_relic",
                        "modular_tower",
                      ],
                    },
                    primaryColor: { type: "string" },
                    accentColor: { type: "string" },
                    roughness: { type: "number" },
                    metalness: { type: "number" },
                    scale: { type: "number" },
                    triangleBudget: { type: "integer" },
                  },
                  required: [
                    "name",
                    "shape",
                    "primaryColor",
                    "accentColor",
                    "roughness",
                    "metalness",
                    "scale",
                    "triangleBudget",
                  ],
                },
              },
              required: ["title", "seed", "technicalSummary", "svgArtwork", "meshSpec"],
            },
          },
        },
        required: ["enhancedPrompt", "items"],
      },
    });

    res.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Batch image generation failed";
    res.status(502).json({ error: message });
  }
});

app.post("/api/agent/reconstruct-3d", async (req, res) => {
  try {
    const {
      prompt = "",
      model,
      autoSwitch,
      poseMode = "original",
      targetTris = 4200,
      maskThreshold = 0.64,
      removeBackground = true,
      referenceImages = [],
      lang = "en",
    } = req.body ?? {};

    const imageBlocks: ImageBlockInput[] = Array.isArray(referenceImages)
      ? referenceImages
          .slice(0, 4)
          .map((img: string) => parseDataUrl(img))
          .filter((p): p is { mimeType: string; data: string } => Boolean(p))
          .map((p) => ({
            type: "image" as const,
            mime_type: p.mimeType,
            data: p.data,
          }))
      : [];

    const specText = JSON.stringify({
      subjectPrompt: prompt,
      poseMode,
      targetTris: Number(targetTris) || 4200,
      maskThreshold: Number(maskThreshold) || 0.64,
      backgroundRemoved: Boolean(removeBackground),
      viewCount: imageBlocks.length,
      lang,
    });

    const promptText =
      imageBlocks.length > 0
        ? `Analyze the attached isolated/multi-angle reference image(s) and reconstruct a clean, segmented multi-part 3D Static Mesh blueprint for the game engine:\n${specText}`
        : `Construct a clean, segmented multi-part 3D Static Mesh blueprint from this specification:\n${specText}`;

    const parsed = await runStructuredJsonModel({
      modelId: typeof model === "string" ? model : undefined,
      autoSwitch: autoSwitch !== false,
      systemInstruction:
        "You are an Image-to-3D Static Mesh Reconstruction Engine in RustCanvas Studio. " +
        "Decompose the visual subject into 5 to 10 clean, articulated 3D sub-mesh primitives (`parts`) standing cleanly on Y >= 0 (base near Y=0, height ~2.5-4.0 units). " +
        "Assign distinct `materialId` PolyGroups (e.g. 'MI_ArmorPrimary', 'MI_TrimGold', 'MI_CoreStone', 'MI_EmissiveAccent') so artists can inspect PolyGroups and export clean low-poly OBJ/GLTF meshes. " +
        "If `poseMode` is 'a_pose' or 't_pose', arrange symmetrical limbs/wings cleanly outward in neutral pose.",
      promptText,
      imageBlocks,
      schema: {
        type: "object",
        properties: {
          assetName: { type: "string" },
          technicalNotes: { type: "string" },
          meshSpec: {
            type: "object",
            properties: {
              name: { type: "string" },
              shape: {
                type: "string",
                enum: ["multipart_model"],
              },
              primaryColor: { type: "string" },
              accentColor: { type: "string" },
              roughness: { type: "number" },
              metalness: { type: "number" },
              scale: { type: "number" },
              triangleBudget: { type: "integer" },
              parts: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    materialId: { type: "string" },
                    primitive: {
                      type: "string",
                      enum: ["box", "cylinder", "cone", "sphere", "torus", "octahedron"],
                    },
                    position: {
                      type: "array",
                      items: { type: "number" },
                    },
                    rotation: {
                      type: "array",
                      items: { type: "number" },
                    },
                    scale: {
                      type: "array",
                      items: { type: "number" },
                    },
                    color: { type: "string" },
                    roughness: { type: "number" },
                    metalness: { type: "number" },
                  },
                  required: [
                    "name",
                    "materialId",
                    "primitive",
                    "position",
                    "rotation",
                    "scale",
                    "color",
                    "roughness",
                    "metalness",
                  ],
                },
              },
            },
            required: [
              "name",
              "shape",
              "primaryColor",
              "accentColor",
              "roughness",
              "metalness",
              "scale",
              "triangleBudget",
              "parts",
            ],
          },
        },
        required: ["assetName", "technicalNotes", "meshSpec"],
      },
    });

    res.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "3D mesh reconstruction failed";
    res.status(502).json({ error: message });
  }
});

app.post("/api/agent/generate-character-sheet", async (req, res) => {
  try {
    const {
      prompt = "",
      model,
      autoSwitch,
      characterName = "Subject_01",
      layout = "turnaround_4view",
      backdrop = "neutral_gray",
      referenceImages = [],
      lang = "en",
    } = req.body ?? {};

    const imageBlocks: ImageBlockInput[] = Array.isArray(referenceImages)
      ? referenceImages
          .slice(0, 4)
          .map((img: string) => parseDataUrl(img))
          .filter((p): p is { mimeType: string; data: string } => Boolean(p))
          .map((p) => ({
            type: "image" as const,
            mime_type: p.mimeType,
            data: p.data,
          }))
      : [];

    const specPayload = JSON.stringify({
      characterName,
      prompt,
      layout,
      backdrop,
      attachedRefCount: imageBlocks.length,
      lang,
    });

    const promptText =
      imageBlocks.length > 0
        ? `Inspect the attached turnaround/reference image(s) and generate a cohesive Unreal Canvas Character Sheet specification + orthographic SVG sheet:\n${specPayload}`
        : `Generate a cohesive Unreal Canvas Character Sheet specification + orthographic SVG sheet for:\n${specPayload}`;

    const parsed = await runStructuredJsonModel({
      modelId: typeof model === "string" ? model : undefined,
      autoSwitch: autoSwitch !== false,
      systemInstruction:
        "You are the Unreal Canvas Character Sheet Director inside UE 5.9 / RustCanvas Studio. " +
        "Your purpose is to lock down character identity (front, back, side, 3/4 silhouette, outfit details, hair/gear, palette colors, and facial expressions) so downstream AI video generation does NOT hallucinate back details or outfit drift. " +
        "Return structured JSON with: " +
        "1) `characterName`, `sheetTitle`, `technicalNotes` (in the requested `lang`). " +
        "2) `svgArtwork`: a clean orthographic character turnaround sheet SVG with exact `viewBox='0 0 800 450'` and NO `<script>` tags. Match `backdrop` ('neutral_gray' -> #20252f, 'light_paper' -> #e2e8f0, 'dark_slate' -> #0f172a), draw horizontal head/waist/feet alignment guide lines, stylized multi-view figure silhouettes matching the layout ('front_back': 2 panels; 'turnaround_4view': 4 panels Front 0°, 3/4 45°, Side 90°, Back 180°; 'expression_head': 3 body views + 4 expression portraits Neutral/Determined/Alert/Smile), palette color swatches, and crisp view labels. " +
        "3) `characterSheet`: exact layout/backdrop, `identityAnchors` (`silhouette`, `wardrobe`, `palette` hex array of 4-5 colors, `proportions`, `consistencyNotes`), and `views` array matching the panels.",
      promptText,
      imageBlocks,
      schema: {
        type: "object",
        properties: {
          characterName: { type: "string" },
          sheetTitle: { type: "string" },
          technicalNotes: { type: "string" },
          svgArtwork: { type: "string" },
          characterSheet: {
            type: "object",
            properties: {
              layout: {
                type: "string",
                enum: ["front_back", "turnaround_4view", "expression_head"],
              },
              backdrop: {
                type: "string",
                enum: ["neutral_gray", "light_paper", "dark_slate"],
              },
              characterName: { type: "string" },
              identityAnchors: {
                type: "object",
                properties: {
                  silhouette: { type: "string" },
                  wardrobe: { type: "string" },
                  palette: {
                    type: "array",
                    items: { type: "string" },
                  },
                  proportions: { type: "string" },
                  consistencyNotes: { type: "string" },
                },
                required: [
                  "silhouette",
                  "wardrobe",
                  "palette",
                  "proportions",
                  "consistencyNotes",
                ],
              },
              views: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    label: { type: "string" },
                    angleDeg: { type: "number" },
                    expression: { type: "string" },
                    poseNote: { type: "string" },
                  },
                  required: ["label", "angleDeg", "expression", "poseNote"],
                },
              },
            },
            required: ["layout", "backdrop", "characterName", "identityAnchors", "views"],
          },
        },
        required: [
          "characterName",
          "sheetTitle",
          "technicalNotes",
          "svgArtwork",
          "characterSheet",
        ],
      },
    });

    res.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Character sheet generation failed";
    res.status(502).json({ error: message });
  }
});

app.post("/api/agent/plan-video-narrative", async (req, res) => {
  try {
    const {
      prompt = "",
      model,
      autoSwitch,
      durationSec = 6,
      cameraMotion = "dolly_in",
      startFrameTitle = "",
      endFrameTitle = "",
      enableAudioCue = true,
      referenceImages = [],
      lang = "en",
    } = req.body ?? {};

    if (!prompt || typeof prompt !== "string") {
      res.status(400).json({ error: "Missing prompt" });
      return;
    }

    const imageBlocks: ImageBlockInput[] = Array.isArray(referenceImages)
      ? referenceImages
          .slice(0, 2)
          .map((img: string) => parseDataUrl(img))
          .filter((p): p is { mimeType: string; data: string } => Boolean(p))
          .map((p) => ({
            type: "image" as const,
            mime_type: p.mimeType,
            data: p.data,
          }))
      : [];

    const payload = JSON.stringify({
      prompt,
      durationSec: Number(durationSec) || 6,
      cameraMotion,
      startFrameTitle,
      endFrameTitle,
      enableAudioCue: Boolean(enableAudioCue),
      attachedFrames: imageBlocks.length,
      lang,
    });

    const promptText =
      imageBlocks.length > 0
        ? `Analyze the attached Start/End reference frame(s) and expand the user's video idea into an Unreal Canvas narrative shot breakdown and refined video generation prompt:\n${payload}`
        : `Expand this video idea into an Unreal Canvas narrative shot breakdown and refined video generation prompt:\n${payload}`;

    const parsed = await runStructuredJsonModel({
      modelId: typeof model === "string" ? model : undefined,
      autoSwitch: autoSwitch !== false,
      systemInstruction:
        "You are an Unreal Canvas Narrative Director & Video Prompt Architect in UE 5.9. " +
        "Break a concise prompt (and optional start/end frame references) into 3 coherent narrative beats spanning 0 to `durationSec`, specifying camera trajectory, atmospheric lighting shift, visual action, and sound design cue. " +
        "Return a refined single-paragraph `refinedVideoPrompt` ready for video generation, plus `narrativeSummary`, `audioCueNote`, and `beats` in the requested `lang`.",
      promptText,
      imageBlocks,
      schema: {
        type: "object",
        properties: {
          refinedVideoPrompt: { type: "string" },
          narrativeSummary: { type: "string" },
          audioCueNote: { type: "string" },
          beats: {
            type: "array",
            items: {
              type: "object",
              properties: {
                beatTitle: { type: "string" },
                startSec: { type: "number" },
                endSec: { type: "number" },
                visualPrompt: { type: "string" },
                cameraDirection: { type: "string" },
                audioCue: { type: "string" },
              },
              required: [
                "beatTitle",
                "startSec",
                "endSec",
                "visualPrompt",
                "cameraDirection",
                "audioCue",
              ],
            },
          },
        },
        required: ["refinedVideoPrompt", "narrativeSummary", "audioCueNote", "beats"],
      },
    });

    res.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Narrative planning failed";
    res.status(502).json({ error: message });
  }
});

app.post("/api/agent/generate-video-sequence", async (req, res) => {
  try {
    const {
      prompt = "",
      aiModel,
      autoSwitch,
      motionPreset = "cinematic_dolly",
      model = "veo-3-canvas",
      aspectRatio = "16:9",
      cameraMotion = "dolly_in",
      durationSec = 6,
      fps = 24,
      startFrameTitle = "",
      endFrameTitle = "",
      enableAudioCue = true,
      characterSheet = null,
      referenceImages = [],
      lang = "en",
    } = req.body ?? {};

    const imageBlocks: ImageBlockInput[] = Array.isArray(referenceImages)
      ? referenceImages
          .slice(0, 3)
          .map((img: string) => parseDataUrl(img))
          .filter((p): p is { mimeType: string; data: string } => Boolean(p))
          .map((p) => ({
            type: "image" as const,
            mime_type: p.mimeType,
            data: p.data,
          }))
      : [];

    const requestPayload = JSON.stringify({
      prompt,
      model,
      aspectRatio,
      cameraMotion,
      motionPreset,
      durationSec: Number(durationSec) || 6,
      fps: Number(fps) || 24,
      startFrameTitle,
      endFrameTitle,
      enableAudioCue: Boolean(enableAudioCue),
      characterSheet,
      lang,
    });

    const promptText =
      imageBlocks.length > 0
        ? `Using the attached Start/End frame or Character Sheet reference image(s), generate a temporal Unreal Canvas video sequence with narrative beats, interpolation keyframes (\`frameBlend\` 0..1, \`cameraZoom\` 0.85..1.35, \`lightingTint\` hex), and sound cue notes:\n${requestPayload}`
        : `Generate a temporal Unreal Canvas video sequence with narrative beats, camera keyframes, and sound cue notes:\n${requestPayload}`;

    const parsed = await runStructuredJsonModel({
      modelId: typeof aiModel === "string" ? aiModel : undefined,
      autoSwitch: autoSwitch !== false,
      systemInstruction:
        "You are an Unreal Canvas Video Generation Director in UE 5.9 / RustCanvas Studio. " +
        "Synthesize: " +
        "1) `sequenceTitle`, `videoPrompt` (temporal prompt locking Start Frame -> End Frame continuity and lighting), `narrativeSummary`, `audioCueNote`, and concise `technicalNotes` (in requested `lang`). " +
        "2) 3 `beats` describing shot progression (`beatTitle`, `startSec`, `endSec`, `visualPrompt`, `cameraDirection`, `audioCue`). " +
        "3) 6 to 8 sequential `keyframes` spanning t=0.0 to `durationSec` specifying `angleDeg`, `expression`, `cameraNote`, `actionNote`, `cameraZoom` (float 0.9 to 1.35), `frameBlend` (float 0.0 at Start Frame smoothly rising to 1.0 at End Frame), and `lightingTint` (subtle hex tint).",
      promptText,
      imageBlocks,
      schema: {
        type: "object",
        properties: {
          sequenceTitle: { type: "string" },
          videoPrompt: { type: "string" },
          narrativeSummary: { type: "string" },
          audioCueNote: { type: "string" },
          technicalNotes: { type: "string" },
          beats: {
            type: "array",
            items: {
              type: "object",
              properties: {
                beatTitle: { type: "string" },
                startSec: { type: "number" },
                endSec: { type: "number" },
                visualPrompt: { type: "string" },
                cameraDirection: { type: "string" },
                audioCue: { type: "string" },
              },
              required: [
                "beatTitle",
                "startSec",
                "endSec",
                "visualPrompt",
                "cameraDirection",
                "audioCue",
              ],
            },
          },
          keyframes: {
            type: "array",
            items: {
              type: "object",
              properties: {
                t: { type: "number" },
                angleDeg: { type: "number" },
                expression: { type: "string" },
                cameraNote: { type: "string" },
                actionNote: { type: "string" },
                cameraZoom: { type: "number" },
                frameBlend: { type: "number" },
                lightingTint: { type: "string" },
              },
              required: [
                "t",
                "angleDeg",
                "expression",
                "cameraNote",
                "actionNote",
                "cameraZoom",
                "frameBlend",
                "lightingTint",
              ],
            },
          },
        },
        required: [
          "sequenceTitle",
          "videoPrompt",
          "narrativeSummary",
          "audioCueNote",
          "technicalNotes",
          "beats",
          "keyframes",
        ],
      },
    });

    res.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Video sequence generation failed";
    res.status(502).json({ error: message });
  }
});

app.post("/api/agent/restyle-viewport", async (req, res) => {
  try {
    const {
      stylePrompt = "",
      model,
      autoSwitch,
      stylePreset = "1869_saloon",
      structureWeight = 0.85,
      beautyImage = null,
      depthImage = null,
      edgeImage = null,
      annotationBoxes = [],
      lang = "en",
    } = req.body ?? {};

    const passCandidates: ImageBlockInput[] = [beautyImage, depthImage, edgeImage]
      .map((img: string | null) => (img ? parseDataUrl(img) : null))
      .filter((p): p is { mimeType: string; data: string } => Boolean(p))
      .map((p) => ({
        type: "image" as const,
        mime_type: p.mimeType,
        data: p.data,
      }));

    const payload = JSON.stringify({
      stylePrompt,
      stylePreset,
      structureWeight: Number(structureWeight) || 0.85,
      attachedPassCount: passCandidates.length,
      annotationBoxes,
      lang,
    });

    const promptText =
      passCandidates.length > 0
        ? `Using the attached Viewport Beauty / SceneDepth / Edge Contour passes and spatial annotation boxes, restyle the 3D scene and seamlessly composite each annotated object/character with matching perspective and lighting:\n${payload}`
        : `Restyle the 3D scene and integrate annotated objects seamlessly matching perspective and lighting:\n${payload}`;

    const parsed = await runStructuredJsonModel({
      modelId: typeof model === "string" ? model : undefined,
      autoSwitch: autoSwitch !== false,
      systemInstruction:
        "You are the Unreal Canvas Viewport Restyling & In-Scene Compositing Director in UE 5.9. " +
        "Respect the SceneDepth & Edge Contour passes (`structureWeight`) so camera geometry remains faithful while completely restyling surface materials, atmosphere, volumetric lighting, and inserting every object/character specified in `annotationBoxes` (`xPct, yPct, wPct, hPct, instruction`) at its exact normalized position with matched rim/key lighting. " +
        "Return JSON with: `restyledTitle`, `refinedPrompt`, `lightingMatchNotes`, `placedElements` (string array), `svgArtwork` (high-craft layered illustration with `<defs>` lighting gradients, viewBox='0 0 640 360', NO `<script>` tags, drawing placed objects/characters at their annotation box coordinates), and matching `meshSpec`.",
      promptText,
      imageBlocks: passCandidates,
      schema: {
        type: "object",
        properties: {
          restyledTitle: { type: "string" },
          refinedPrompt: { type: "string" },
          lightingMatchNotes: { type: "string" },
          placedElements: {
            type: "array",
            items: { type: "string" },
          },
          svgArtwork: { type: "string" },
          meshSpec: {
            type: "object",
            properties: {
              name: { type: "string" },
              shape: {
                type: "string",
                enum: ["obelisk", "arch", "crystalline_cluster", "torus_relic", "modular_tower"],
              },
              primaryColor: { type: "string" },
              accentColor: { type: "string" },
              roughness: { type: "number" },
              metalness: { type: "number" },
              scale: { type: "number" },
              triangleBudget: { type: "integer" },
            },
            required: [
              "name",
              "shape",
              "primaryColor",
              "accentColor",
              "roughness",
              "metalness",
              "scale",
              "triangleBudget",
            ],
          },
        },
        required: [
          "restyledTitle",
          "refinedPrompt",
          "lightingMatchNotes",
          "placedElements",
          "svgArtwork",
          "meshSpec",
        ],
      },
    });

    res.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Viewport restyle failed";
    res.status(502).json({ error: message });
  }
});

app.post("/api/agent/generate-audio", async (req, res) => {
  try {
    const {
      prompt = "",
      model,
      autoSwitch,
      category = "ambient",
      durationSec = 5,
      lang = "en",
    } = req.body ?? {};

    if (!prompt || typeof prompt !== "string") {
      res.status(400).json({ error: "Missing prompt" });
      return;
    }

    const parsed = await runStructuredJsonModel({
      modelId: typeof model === "string" ? model : undefined,
      autoSwitch: autoSwitch !== false,
      systemInstruction:
        "You are the Unreal Canvas Audio & Foley Designer inside UE 5.9 / RustCanvas Studio. " +
        "Design a multi-layer procedural WebAudio synthesis patch (`audioSpec`) for the user's soundwave request, plus a clean spectral waveform SVG visualization (`svgArtwork`, viewBox='0 0 640 220', dark slate background #0b101b, amber/cyan waveform bars, NO `<script>` tags). " +
        "Keep `durationSec` between 2 and 10, `baseFreqHz` between 45 and 880, `noiseMix` between 0 and 0.85, `reverbDecay` between 0.1 and 0.9, and 2-4 harmonic `layers`. Respond in " +
        (lang === "ar" ? "Arabic for cueDescription" : "English") +
        ".",
      promptText: JSON.stringify({
        prompt,
        category,
        durationSec: Number(durationSec) || 5,
        lang,
      }),
      schema: {
        type: "object",
        properties: {
          svgArtwork: { type: "string" },
          audioSpec: {
            type: "object",
            properties: {
              title: { type: "string" },
              category: {
                type: "string",
                enum: ["ambient", "foley", "sfx_impact", "ui_chime", "synth_drone"],
              },
              durationSec: { type: "number" },
              bpm: { type: "integer" },
              baseFreqHz: { type: "number" },
              modulationHz: { type: "number" },
              waveform: {
                type: "string",
                enum: ["sine", "triangle", "sawtooth", "square"],
              },
              noiseMix: { type: "number" },
              reverbDecay: { type: "number" },
              cueDescription: { type: "string" },
              layers: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    freqHz: { type: "number" },
                    gain: { type: "number" },
                    wave: {
                      type: "string",
                      enum: ["sine", "triangle", "sawtooth", "square"],
                    },
                    envelope: {
                      type: "string",
                      enum: ["pad", "pulse", "sweep"],
                    },
                  },
                  required: ["name", "freqHz", "gain", "wave", "envelope"],
                },
              },
            },
            required: [
              "title",
              "category",
              "durationSec",
              "bpm",
              "baseFreqHz",
              "modulationHz",
              "waveform",
              "noiseMix",
              "reverbDecay",
              "cueDescription",
              "layers",
            ],
          },
        },
        required: ["svgArtwork", "audioSpec"],
      },
    });

    res.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Audio generation failed";
    res.status(502).json({ error: message });
  }
});

app.post("/api/agent/generate-splat", async (req, res) => {
  try {
    const {
      prompt = "",
      model,
      autoSwitch,
      pointBudget = 4800,
      pointScale = 1.25,
      referenceImages = [],
      lang = "en",
    } = req.body ?? {};

    if (!prompt || typeof prompt !== "string") {
      res.status(400).json({ error: "Missing prompt" });
      return;
    }

    const imageBlocks: ImageBlockInput[] = Array.isArray(referenceImages)
      ? referenceImages
          .slice(0, 2)
          .map((img: string) => parseDataUrl(img))
          .filter((p): p is { mimeType: string; data: string } => Boolean(p))
          .map((p) => ({
            type: "image" as const,
            mime_type: p.mimeType,
            data: p.data,
          }))
      : [];

    const payload = JSON.stringify({
      prompt,
      pointBudget: Math.min(12000, Math.max(1200, Number(pointBudget) || 4800)),
      pointScale: Number(pointScale) || 1.25,
      attachedRefCount: imageBlocks.length,
      lang,
    });

    const promptText =
      imageBlocks.length > 0
        ? `Reconstruct a volumetric 3D Gaussian Splat (.PLY) cluster blueprint matching the attached reference image(s):\n${payload}`
        : `Generate a volumetric 3D Gaussian Splat (.PLY) spatial cluster blueprint from this prompt:\n${payload}`;

    const parsed = await runStructuredJsonModel({
      modelId: typeof model === "string" ? model : undefined,
      autoSwitch: autoSwitch !== false,
      systemInstruction:
        "You are the Unreal Canvas 3D Gaussian Splat Generator in UE 5.9 / RustCanvas Studio. " +
        "Produce `splatSpec` with 4 to 7 spatial 3D Gaussian `clusters` centered around origin (Y >= 0, X/Z within [-3.2, 3.2], Y within [0.2, 3.5]), summing close to `pointBudget`, plus a clean dark-backdrop Gaussian point-cloud preview `svgArtwork` (viewBox='0 0 640 360', glowing radial ellipses/dots, NO `<script>` tags) and concise `technicalNotes` in requested `lang`.",
      promptText,
      imageBlocks,
      schema: {
        type: "object",
        properties: {
          technicalNotes: { type: "string" },
          svgArtwork: { type: "string" },
          splatSpec: {
            type: "object",
            properties: {
              name: { type: "string" },
              pointCount: { type: "integer" },
              pointScale: { type: "number" },
              toneCurveInvert: { type: "boolean" },
              boundingRadius: { type: "number" },
              clusters: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    center: { type: "array", items: { type: "number" } },
                    spread: { type: "array", items: { type: "number" } },
                    count: { type: "integer" },
                    color: { type: "string" },
                    accentColor: { type: "string" },
                  },
                  required: ["center", "spread", "count", "color", "accentColor"],
                },
              },
            },
            required: [
              "name",
              "pointCount",
              "pointScale",
              "toneCurveInvert",
              "boundingRadius",
              "clusters",
            ],
          },
        },
        required: ["technicalNotes", "svgArtwork", "splatSpec"],
      },
    });

    res.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gaussian splat generation failed";
    res.status(502).json({ error: message });
  }
});

const UNREAL_MCP_TOOLS = [
  {
    name: "get_viewport_camera",
    description: "Read active UE 5.9 / wgpu perspective camera transform, FOV, and lighting preset.",
    category: "Viewport",
  },
  {
    name: "capture_render_passes",
    description: "Capture Beauty, linear SceneDepth, and Sobel Edge Contour buffers for restyling.",
    category: "Viewport",
  },
  {
    name: "list_project_assets",
    description: "Enumerate StaticMesh, MaterialInstance, Texture2D, GaussianSplat, and SoundWave assets.",
    category: "Assets",
  },
  {
    name: "spawn_static_mesh",
    description: "Inject a low-poly multi-part StaticMesh into the live 3D scene on the game thread.",
    category: "Scene",
  },
  {
    name: "spawn_gaussian_splat",
    description: "Load or synthesize a .PLY Gaussian Splat volume with point scale & tone curve controls.",
    category: "Scene",
  },
  {
    name: "generate_audio_cue",
    description: "Synthesize ambient or foley SoundWave audio layers and bind to a Generation Graph node.",
    category: "Audio",
  },
];

app.get("/api/mcp/tools", (_req, res) => {
  res.json({
    protocol: "model-context-protocol/2025-03",
    loopbackEndpoint: "http://127.0.0.1:9004/mcp",
    serverName: "unreal-rustcanvas-mcp",
    tools: UNREAL_MCP_TOOLS,
  });
});

app.post("/api/mcp/execute", (req, res) => {
  const { toolName, args = {}, context = {} } = req.body ?? {};
  const tool = UNREAL_MCP_TOOLS.find((t) => t.name === toolName);
  if (!tool) {
    res.status(404).json({ error: `Unknown MCP tool: ${String(toolName)}` });
    return;
  }

  res.json({
    ok: true,
    toolName: tool.name,
    executedAt: new Date().toISOString(),
    loopbackEndpoint: "127.0.0.1:9004",
    result: {
      tool: tool.name,
      status: "completed",
      args,
      snapshot: context,
    },
  });
});

const VALID_PARTY_GENRES = new Set([
  "fall_obstacle",
  "kart_arena",
  "social_deduction",
  "animal_royale",
]);
const VALID_PARTY_THEMES = new Set([
  "sunny_toybox",
  "neon_arcade",
  "space_pastel",
  "forest_meadow",
]);
const VALID_STAGE_TEMPLATES = new Set([
  "bumper_meadow",
  "sweeper_gauntlet",
  "hammer_bridge",
  "falling_tiles",
  "chaos_mix",
  "crown_summit",
]);

interface StoredPartyExport {
  id: string;
  createdAt: string;
  title: string;
  genre: string;
  theme: string;
  botCount: number;
  gameSpeed: number;
  stages: Array<{
    id: string;
    name: string;
    nameAr: string;
    template: string;
    color: string;
    length: number;
    width: number;
    elevationStep: number;
    speedMultiplier: number;
    hasFallTiles: boolean;
    sweepers: number;
    hammers: number;
    sliders: number;
    bumpers: number;
    boosts: number;
  }>;
}

const partyGameExports = new Map<string, StoredPartyExport>();
const MAX_PARTY_EXPORTS = 50;

function clampNum(v: unknown, min: number, max: number, fallback: number): number {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function sanitizeHexColor(v: unknown, fallback: string): string {
  if (typeof v !== "string") return fallback;
  return /^#[0-9a-fA-F]{6}$/.test(v.trim()) ? v.trim() : fallback;
}

function sanitizePlainText(v: unknown, maxLen: number, fallback: string): string {
  if (typeof v !== "string") return fallback;
  const cleaned = v.replace(/[<>]/g, "").trim().slice(0, maxLen);
  return cleaned || fallback;
}

app.get("/api/party-games/exports", (_req, res) => {
  const list = Array.from(partyGameExports.values()).map((item) => ({
    id: item.id,
    title: item.title,
    genre: item.genre,
    theme: item.theme,
    stageCount: item.stages.length,
    createdAt: item.createdAt,
    apiUrl: `/api/party-games/exports/${item.id}`,
  }));
  res.json({ count: list.length, items: list });
});

app.post("/api/party-games/exports", (req, res) => {
  const body = req.body ?? {};
  const genre = VALID_PARTY_GENRES.has(String(body.genre))
    ? String(body.genre)
    : "fall_obstacle";
  const theme = VALID_PARTY_THEMES.has(String(body.theme))
    ? String(body.theme)
    : "sunny_toybox";
  const title = sanitizePlainText(body.title, 80, "Cartoon Party Race");
  const botCount = Math.round(clampNum(body.botCount, 2, 7, 5));
  const gameSpeed = Number(clampNum(body.gameSpeed, 0.5, 2.0, 1.0).toFixed(2));

  const rawStages = Array.isArray(body.stages) ? body.stages.slice(0, 12) : [];
  const stages = rawStages.map((s: Record<string, unknown>, idx: number) => ({
    id: sanitizePlainText(s?.id, 48, `stage-${idx + 1}`),
    name: sanitizePlainText(s?.name, 48, `Stage ${idx + 1}`),
    nameAr: sanitizePlainText(s?.nameAr, 48, `مرحلة ${idx + 1}`),
    template: VALID_STAGE_TEMPLATES.has(String(s?.template))
      ? String(s.template)
      : "bumper_meadow",
    color: sanitizeHexColor(s?.color, "#fef08a"),
    length: Math.round(clampNum(s?.length, 14, 38, 24)),
    width: Math.round(clampNum(s?.width, 9, 16, 13)),
    elevationStep: Number(clampNum(s?.elevationStep, 0, 2.8, idx === 0 ? 0 : 1.5).toFixed(2)),
    speedMultiplier: Number(clampNum(s?.speedMultiplier, 0.5, 2.5, 1.0).toFixed(2)),
    hasFallTiles: Boolean(s?.hasFallTiles),
    sweepers: Math.round(clampNum(s?.sweepers, 0, 4, 1)),
    hammers: Math.round(clampNum(s?.hammers, 0, 4, 0)),
    sliders: Math.round(clampNum(s?.sliders, 0, 4, 0)),
    bumpers: Math.round(clampNum(s?.bumpers, 0, 6, 2)),
    boosts: Math.round(clampNum(s?.boosts, 0, 4, 1)),
  }));

  if (stages.length === 0) {
    res.status(400).json({ error: "At least one stage is required to publish a game build." });
    return;
  }

  const id = `pg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const record: StoredPartyExport = {
    id,
    createdAt: new Date().toISOString(),
    title,
    genre,
    theme,
    botCount,
    gameSpeed,
    stages,
  };

  if (partyGameExports.size >= MAX_PARTY_EXPORTS) {
    const oldestKey = partyGameExports.keys().next().value;
    if (oldestKey) partyGameExports.delete(oldestKey);
  }
  partyGameExports.set(id, record);

  res.status(201).json({
    id,
    title: record.title,
    apiUrl: `/api/party-games/exports/${id}`,
    openApiUrl: `/api/party-games/openapi.json`,
    stageCount: record.stages.length,
    createdAt: record.createdAt,
  });
});

app.get("/api/party-games/exports/:id", (req, res) => {
  const id = String(req.params.id || "");
  if (!/^pg_[a-z0-9_]+$/i.test(id)) {
    res.status(400).json({ error: "Invalid export ID format." });
    return;
  }
  const found = partyGameExports.get(id);
  if (!found) {
    res.status(404).json({ error: "Game export not found." });
    return;
  }
  res.json(found);
});

app.get("/api/party-games/openapi.json", (_req, res) => {
  res.json({
    openapi: "3.0.3",
    info: {
      title: "Cartoon Party Game Studio API",
      version: "1.0.0",
      description:
        "Publish and fetch multi-stage cartoon obstacle course games as JSON for Web, Desktop, Unity, Godot, and Rust engines.",
    },
    paths: {
      "/api/party-games/exports": {
        get: { summary: "List published party game builds" },
        post: { summary: "Publish a new multi-stage party game configuration" },
      },
      "/api/party-games/exports/{id}": {
        get: { summary: "Get full JSON definition for a published party game build" },
      },
    },
  });
});

const STICKMAN_ALLOWED_ACTIONS = new Set([
  "idle",
  "walk",
  "run",
  "jump",
  "wave",
  "kick",
  "hero_landing",
  "dance",
  "talk",
  "look_around",
  "point",
  "think",
  "sad_slump",
  "scared_recoil",
  "celebrate",
  "present",
  "read_study",
  "type_work",
  "examine",
  "interview",
  "pray_reflect",
  "climb_reach",
  "shield_guard",
  "sit_converse",
  "bow_greet",
  "drive_steer",
]);
const STICKMAN_ALLOWED_ARCHETYPES = new Set([
  "standard",
  "scientist",
  "doctor",
  "scholar",
  "engineer",
  "teacher",
  "journalist",
  "explorer",
  "athlete",
  "royal",
  "elder",
  "child",
  "robot_unit",
  "chef",
  "farmer",
]);

function inferActionServer(
  text: string,
  setting: string,
  emotion: string,
  roleIdx: number
): string {
  const t = (text || "").toLowerCase();
  if (/صلى|صلاة|دعا|دعاء|عبادة|خشوع|مسجد|كنيسة|معبد|pray|worship|mosque|church|temple|meditat/.test(t)) return "pray_reflect";
  if (/قاد|يقود|سيارة|سائق|طريق|drive|driving|steer|car|bus|truck/.test(t)) return "drive_steer";
  if (/قرأ|قراءة|كتاب|دراسة|بحث|درس|تعلم|تاريخ|مخطوط|علم|read|study|book|research|learn|scroll|library/.test(t)) return roleIdx === 0 ? "read_study" : "think";
  if (/حاسوب|كمبيوتر|برمج|مختبر|تحليل|بيانات|اختبار|جهاز|تجربة|code|laptop|lab|analyze|data|experiment|computer|server/.test(t)) return "type_work";
  if (/فحص|دقق|لاحظ|اكتشف|سر|دليل|منظار|ميكروسكوب|inspect|examine|clue|discover|secret|microscope|notice/.test(t)) return "examine";
  if (/مراسل|صحفي|مقابلة|تقرير|أخبار|عاجل|أعلن|نقل الخبر|interview|report|news|journalist|broadcast|announced/.test(t)) return roleIdx === 0 ? "interview" : "talk";
  if (/شرح|يوضح|يعرض|قدم|أستاذ|معلم|حقيقة|إحصاء|مقارنة|present|explain|teach|fact|chart|show|demonstrat/.test(t)) return roleIdx === 0 ? "present" : "point";
  if (/ركض|جرى|هرب|سابق|انطلق بسرعة|مطاردة|run|sprint|chase|race|escape|rush/.test(t)) return "run";
  if (/قفز|طار|تجاوز|وثب|jump|leap|vault|fly|soar/.test(t)) return "jump";
  if (/قاتل|دافع|حماية|درع|هجوم|صد|حرب|معركة|fight|defend|guard|protect|shield|battle|war/.test(t)) return roleIdx === 0 ? "shield_guard" : "kick";
  if (/حزن|بكى|خسر|فشل|وداع|دموع|ألم|معاناة|sad|cry|loss|lost|fail|grief|pain|suffer/.test(t)) return "sad_slump";
  if (/خوف|خاف|رعب|خطر|زلزال|عاصفة|تهديد|صدمة|fear|scared|danger|storm|terror|shock|threat/.test(t)) return "scared_recoil";
  if (/احتفل|فوز|نجاح|انتصار|إنجاز|جائزة|بطل|فرح|مبروك|celebrat|win|victory|success|trophy|award|joy|triumph/.test(t)) return roleIdx === 0 ? "celebrate" : "dance";
  if (/تسلق|قمة|جبل|هدف|طموح|صعود|وصل لأعلى|climb|summit|peak|reach|rise|goal/.test(t)) return "climb_reach";
  if (/رحب|تحية|السلام|أهلا|استقبل|ودع|greet|welcome|hello|bow|respect/.test(t)) return roleIdx === 0 ? "bow_greet" : "wave";
  if (/فكر|تأمل|سؤال|تساءل|حيرة|خطة|لماذا|think|wonder|plan|question|idea|why/.test(t)) return "think";
  if (/مشي|مشى|سار|تجول|رحلة|انتقل|walk|stroll|travel|journey|path/.test(t)) return roleIdx === 0 ? "walk" : "look_around";
  if (/قال|تحدث|حوار|ناقش|أخبر|قص|talk|speak|said|discuss|tell|conversation/.test(t)) return roleIdx === 0 ? "talk" : "sit_converse";
  if (setting === "classroom" || setting === "stage") return roleIdx === 0 ? "present" : "point";
  if (setting === "lab") return roleIdx === 0 ? "type_work" : "examine";
  if (setting === "mosque" || setting === "church" || setting === "temple") return "pray_reflect";
  if (setting === "home_inside") return roleIdx === 0 ? "sit_converse" : "talk";
  if (emotion === "sad") return "sad_slump";
  if (emotion === "scared") return "scared_recoil";
  if (emotion === "excited" || emotion === "happy") return roleIdx === 0 ? "celebrate" : "wave";
  if (emotion === "curious") return roleIdx === 0 ? "examine" : "look_around";
  if (emotion === "determined") return roleIdx === 0 ? "present" : "walk";
  return roleIdx === 0 ? "present" : "talk";
}

function inferArchetypeServer(text: string, roleIdx: number): string {
  const t = (text || "").toLowerCase();
  if (/طبيب|طب|دكتور|مريض|مستشفى|دواء|صحة|doctor|medic|hospital|clinic|surgery|physician|health/.test(t)) return "doctor";
  if (/عالم|باحث|مختبر|كيمياء|فيزياء|ذرة|فلك|تجربة|scientist|researcher|physics|chemistry|lab|astronomy/.test(t)) return "scientist";
  if (/ابن سينا|الخوارزمي|ابن خلدون|فيلسوف|مفكر|تاريخ|مؤرخ|كتاب|حكمة|scholar|philosopher|historian|sage/.test(t)) return "scholar";
  if (/مهندس|بناء|جسر|معمار|تصميم|مصنع|آلة|engineer|architect|build|bridge|factory|machine/.test(t)) return "engineer";
  if (/معلم|أستاذ|مدرسة|طلاب|صف|تعليم|teacher|professor|school|classroom|lesson|educator/.test(t)) return "teacher";
  if (/صحفي|إعلام|أخبار|تقرير|مقال|مراسل|journalist|reporter|news|press|media|article/.test(t)) return "journalist";
  if (/روبوت|ذكاء اصطناعي|خوارزمية|تقنية|برمجة|robot|ai|android|tech|cyber|code/.test(t)) return "robot_unit";
  if (/ملك|أمير|سلطان|خليفة|قائد|رئيس|حاكم|king|queen|prince|sultan|leader|ruler|president/.test(t)) return "royal";
  if (/مطبخ|طبخ|طعام|طاهي|شيف|وصفة|خبز|أكل|chef|cook|kitchen|food|recipe|bake/.test(t)) return "chef";
  if (/مزرعة|فلاح|مزارع|زراعة|قمح|حقل|نبات|farmer|farm|crop|harvest|wheat|agriculture/.test(t)) return "farmer";
  if (/رياضة|كرة|لاعب|سباق|بطولة|عداء|athlete|sport|player|runner|champion|football|soccer/.test(t)) return "athlete";
  if (/طفل|ولد|بنت|صغير|تلميذ|child|kid|boy|girl|young|student/.test(t)) return "child";
  if (/جد|شيخ|عجوز|حكيم|معمر|elder|grandpa|mentor|wise/.test(t)) return "elder";
  if (/رحالة|مستكشف|مغامر|صحراء|جبل|بحر|غابة|explorer|traveler|adventure|voyage/.test(t)) return "explorer";
  const defaults = ["standard", "explorer", "scholar", "teacher"];
  return defaults[roleIdx % defaults.length];
}
const STICKMAN_ALLOWED_HEADS = new Set(["classic", "visor", "ninja", "cap", "crown"]);
const STICKMAN_ALLOWED_EXPRESSIONS = new Set([
  "happy",
  "excited",
  "sad",
  "scared",
  "angry",
  "surprised",
  "determined",
  "curious",
  "calm",
]);
const STICKMAN_ALLOWED_BACKGROUNDS = new Set([
  "dark_neon",
  "whiteboard",
  "chalkboard",
  "sunset",
  "cyber_grid",
  "storybook_sky",
  "green_screen",
]);
const STICKMAN_ALLOWED_OUTFITS = new Set([
  "none",
  "gulf",
  "european",
  "chinese",
  "african",
]);
const STICKMAN_ALLOWED_SETTINGS = new Set([
  "none",
  "home_inside",
  "home_outside",
  "mosque",
  "church",
  "temple",
  "city",
  "village",
  "forest",
  "desert",
  "ocean",
  "space",
  "lab",
  "classroom",
  "mountain",
  "stage",
]);
const STICKMAN_ALLOWED_ATMOSPHERES = new Set([
  "none",
  "rain",
  "snow",
  "fireflies",
  "dust",
  "sparks",
  "stars",
  "confetti",
]);
const STICKMAN_ALLOWED_PROPS = new Set([
  "solar_lamp",
  "lightbulb",
  "sun_panel",
  "battery",
  "robot",
  "rocket",
  "planet",
  "laptop",
  "server",
  "book",
  "chart",
  "gear",
  "trophy",
  "treasure",
  "house",
  "mosque_bld",
  "church_bld",
  "temple_bld",
  "tree",
  "palm",
  "cactus",
  "car",
  "sports_car",
  "suv",
  "bus",
  "train",
  "airplane",
  "bicycle",
  "truck",
  "boat",
  "sword",
  "shield",
  "heart",
  "idea_spark",
  "hourglass",
  "key",
  "campfire",
  "flag",
]);
const STICKMAN_VEHICLE_PROPS = new Set([
  "car",
  "sports_car",
  "suv",
  "bus",
  "train",
  "airplane",
  "bicycle",
  "truck",
  "boat",
]);

function inferCharacterOutfit(text: string): string {
  const t = text.toLowerCase();
  if (/(خليجي|سعود|امارات|قطر|كويت|عمان|بحرين|ثوب|شماغ|عقال|صحراء|مسجد|عربي|gulf|arab|saudi|dubai|thobe|shemagh|desert)/.test(t)) return "gulf";
  if (/(صيني|الصين|بكين|آسيو|معبد|كونغ|نينجا|شاولين|hanfu|china|chinese|beijing|temple|pagoda|kung|emperor)/.test(t)) return "chinese";
  if (/(أفريق|افريق|كينيا|نيجير|غانا|سافانا|أدغال|داشيكي|africa|african|kenya|nigeria|dashiki|kente|savanna)/.test(t)) return "african";
  if (/(أوروب|اوروب|لندن|باريس|فرنس|ألمان|إيطال|بدلة|رجل أعمال|شرطي|شركة|europe|european|london|paris|suit|business|gentleman|office|city)/.test(t)) return "european";
  return "none";
}

function inferSceneSetting(text: string): string {
  const t = text.toLowerCase();
  if (/(مسجد|جامع|صلاة|أذان|رمضان|مئذنة|إمام|mosque|prayer|ramadan|minaret|imam)/.test(t)) return "mosque";
  if (/(كنيسة|كاتدرائية|جرس|قداس|church|cathedral|chapel|steeple|bell tower)/.test(t)) return "church";
  if (/(معبد|بوذا|باغودا|شاولين|رهبان|temple|pagoda|shrine|monastery|monk)/.test(t)) return "temple";
  if (/(داخل البيت|داخل المنزل|غرفة|صالة|مطبخ|مكتب البيت|أريكة|نافذة|indoor|inside.*home|living room|bedroom|kitchen|indoors)/.test(t)) return "home_inside";
  if (/(خارج البيت|خارج المنزل|فناء|حديقة المنزل|أمام البيت|باب البيت|outside.*home|front yard|garden|porch|driveway|exterior)/.test(t)) return "home_outside";
  if (/(فضاء|كوكب|قمر|نجم|صاروخ|مجرة|رائد|space|planet|rocket|mars|moon|galaxy|orbit|astronaut)/.test(t)) return "space";
  if (/(مختبر|اختراع|مخترع|تجربة|علم|ذرة|روبوت|برمجة|كمبيوتر|حاسوب|خادم|ذكاء|lab|science|invent|robot|code|tech|cyber|server|ai|experiment)/.test(t)) return "lab";
  if (/(قرية|منزل|بيت|ريف|كرم|أهل|مصباح|شمس|فلاح|village|home|house|farm|rural|lantern|lamp|town)/.test(t)) return "village";
  if (/(بحر|محيط|شاطئ|سفينة|قارب|ماء|جزيرة|سمك|موج|ocean|sea|beach|boat|ship|island|wave|water)/.test(t)) return "ocean";
  if (/(صحراء|رمل|كثبان|واحة|جمل|نخلة|حر|desert|sand|dune|oasis|camel|cactus|pyramid)/.test(t)) return "desert";
  if (/(غابة|شجرة|أشجار|حيوان|طائر|نهر|طبيعة|تخييم|نار|forest|woods|tree|jungle|nature|camp|animal)/.test(t)) return "forest";
  if (/(جبل|قمة|تل|صعود|تسلق|ثلج|كهف|mountain|peak|climb|summit|snow|cliff|hill)/.test(t)) return "mountain";
  if (/(مدرسة|صف|درس|معلم|أستاذ|طالب|كتاب|تعلم|دراسة|school|class|teacher|student|lesson|study|book|explain)/.test(t)) return "classroom";
  if (/(مسرح|احتفال|فوز|كأس|نجاح|جائزة|مهرجان|ختام|حفل|stage|win|trophy|award|celebrat|victory|show|concert|finale)/.test(t)) return "stage";
  if (/(مدينة|شارع|بناية|برج|سيارة|سوق|مبنى|برق|طريق|city|street|urban|tower|skyline|car|road|building|downtown)/.test(t)) return "city";
  return "village";
}

function inferSceneAtmosphere(text: string, setting: string, styleId: string): string {
  const t = text.toLowerCase();
  if (/(مطر|عاصفة|غيمة|بكي|حزن|rain|storm|drizzle|wet)/.test(t)) return "rain";
  if (/(ثلج|شتاء|برد|snow|winter|frost|ice)/.test(t)) return "snow";
  if (/(فوز|احتفال|مبروك|نجح|كأس|نهاية|win|celebrat|victory|party|trophy|confetti)/.test(t)) return "confetti";
  if (/(شرارة|انفجار|طاقة|معركة|قتال|كهرباء|بطارية|spark|energy|battle|fight|electric|power)/.test(t)) return "sparks";
  if (setting === "space" || /(ليل|ظلام|نجوم|سماء|night|dark|star)/.test(t)) return "stars";
  if (setting === "forest" || setting === "village" || setting === "mosque" || /(مصباح|نور|أمل|حلم|lamp|light|hope|dream|magic)/.test(t)) return "fireflies";
  if (styleId === "whiteboard_edu" || styleId === "chalkboard_class") return "dust";
  if (styleId === "cyber_action") return "sparks";
  return "dust";
}

function inferSceneProps(text: string, setting: string): Array<{ kind: string; x: number; y: number; scale: number }> {
  const t = text.toLowerCase();
  const picked: string[] = [];
  const add = (kind: string) => {
    if (STICKMAN_ALLOWED_PROPS.has(kind) && !picked.includes(kind) && picked.length < 3) {
      picked.push(kind);
    }
  };
  if (/(مسجد|جامع|mosque|minaret)/.test(t)) add("mosque_bld");
  if (/(كنيسة|كاتدرائية|church|cathedral)/.test(t)) add("church_bld");
  if (/(معبد|باغودا|temple|pagoda|shrine)/.test(t)) add("temple_bld");
  if (/(سيارة رياضية|سباق|فيراري|race car|sports car|supercar)/.test(t)) add("sports_car");
  if (/(جيب|دفع رباعي|suv|4x4|jeep)/.test(t)) add("suv");
  if (/(حافلة|باص|أتوبيس|bus)/.test(t)) add("bus");
  if (/(قطار|محطة|سكة|train|railway|metro)/.test(t)) add("train");
  if (/(طائرة|مطار|سفر|طيران|airplane|plane|flight|jet|airport)/.test(t)) add("airplane");
  if (/(دراجة|بسكليت|bicycle|bike|cycling)/.test(t)) add("bicycle");
  if (/(شاحنة|نقل|بضائع|truck|delivery|lorry)/.test(t)) add("truck");
  if (/(سيارة|قيادة|طريق|مشوار|car|drive|vehicle|road)/.test(t)) add("car");
  if (/(قارب|سفينة|بحر|إبحار|boat|ship|sail|sea)/.test(t)) add("boat");
  if (/(مصباح شمسي|فانوس|solar lamp|lantern|نور.*قرية|إنارة)/.test(t)) add("solar_lamp");
  if (/(طاقة شمسية|لوح|شمس|solar|panel|sun)/.test(t)) add("sun_panel");
  if (/(فكرة|مصباح|اختراع|عبقري|idea|bulb|lightbulb|invent|discover)/.test(t)) add("lightbulb");
  if (/(بطارية|شحن|كهرباء|battery|charge|power|energy)/.test(t)) add("battery");
  if (/(روبوت|آلي|robot|android|drone)/.test(t)) add("robot");
  if (/(صاروخ|إطلاق|rocket|launch|shuttle)/.test(t)) add("rocket");
  if (/(كوكب|قمر|زحل|planet|saturn|mars|orbit)/.test(t)) add("planet");
  if (/(حاسوب|كمبيوتر|لابتوب|برمجة|كود|laptop|computer|code|program)/.test(t)) add("laptop");
  if (/(خادم|بيانات|سحابة|شبكة|server|data|cloud|network)/.test(t)) add("server");
  if (/(كتاب|قراءة|مكتبة|درس|قصة|قرآن|book|read|library|study|scroll)/.test(t)) add("book");
  if (/(نمو|مخطط|ربح|تطور|زيادة|نجاح|إحصاء|chart|growth|graph|profit|rise)/.test(t)) add("chart");
  if (/(ترس|آلة|محرك|صناعة|تركيب|إصلاح|gear|machine|engine|build|fix|mechanism)/.test(t)) add("gear");
  if (/(كأس|فوز|بطولة|جائزة|ميدالية|trophy|award|cup|win|champion)/.test(t)) add("trophy");
  if (/(كنز|ذهب|ثروة|صندوق|treasure|gold|chest|wealth)/.test(t)) add("treasure");
  if (/(منزل|بيت|قرية|كوخ|house|home|village|cottage)/.test(t)) add("house");
  if (/(شجرة|غابة|طبيعة|زرع|tree|forest|plant|wood)/.test(t)) add("tree");
  if (/(نخلة|واحة|palm|oasis)/.test(t)) add("palm");
  if (/(صبار|صحراء|cactus|desert)/.test(t)) add("cactus");
  if (/(سيف|معركة|قتال|مبارزة|بطل|sword|battle|fight|duel|blade)/.test(t)) add("sword");
  if (/(درع|حماية|دفاع|أمان|shield|protect|guard|defense)/.test(t)) add("shield");
  if (/(حب|قلب|عطف|مساعدة|صداقة|تعاون|heart|love|kind|care|friend)/.test(t)) add("heart");
  if (/(إلهام|شرارة|سحر|دهشة|spark|magic|wonder|aha)/.test(t)) add("idea_spark");
  if (/(وقت|زمن|ساعة|انتظار|تحدي|time|hour|clock|wait|deadline)/.test(t)) add("hourglass");
  if (/(مفتاح|حل|سر|باب|لغز|key|solution|secret|unlock|mystery)/.test(t)) add("key");
  if (/(نار|مخيم|تدفئة|شواء|fire|camp|flame|warm)/.test(t)) add("campfire");
  if (/(علم|راية|هدف|قمة|وصول|flag|goal|summit|finish)/.test(t)) add("flag");

  // Fill remaining slots based on setting so scenes always look richly dressed
  const bySetting: Record<string, string[]> = {
    home_inside: ["book", "lightbulb", "heart"],
    home_outside: ["house", "car", "tree"],
    mosque: ["solar_lamp", "book", "palm"],
    church: ["book", "heart", "tree"],
    temple: ["solar_lamp", "tree", "trophy"],
    village: ["house", "tree", "solar_lamp"],
    city: ["car", "bus", "lightbulb"],
    forest: ["tree", "campfire", "heart"],
    desert: ["cactus", "palm", "suv"],
    ocean: ["boat", "flag", "treasure"],
    space: ["planet", "rocket", "battery"],
    lab: ["gear", "laptop", "lightbulb"],
    classroom: ["book", "lightbulb", "chart"],
    mountain: ["flag", "campfire", "tree"],
    stage: ["trophy", "idea_spark", "flag"],
    none: ["lightbulb", "idea_spark"],
  };
  for (const fallback of bySetting[setting] || bySetting.village) {
    if (picked.length >= 2) break;
    add(fallback);
  }

  const slots = [
    { x: 0.16, y: 0.72, scale: 0.92 },
    { x: 0.84, y: 0.71, scale: 0.95 },
    { x: 0.72, y: 0.36, scale: 0.82 },
  ];
  return picked.map((kind, i) => ({ kind, ...slots[i % slots.length] }));
}

interface ServerVideoStyle {
  id: string;
  background: string;
  accentColor: string;
  textAnimation: string;
  textPosition: "top" | "center" | "bottom";
  actorGlow: boolean;
  actorPalette: string[];
  allowParticles: boolean;
  allowSpeedLines: boolean;
}

const SERVER_VIDEO_STYLES: Record<string, ServerVideoStyle> = {
  cinematic_neon: {
    id: "cinematic_neon",
    background: "dark_neon",
    accentColor: "#22d3ee",
    textAnimation: "slide_up",
    textPosition: "top",
    actorGlow: true,
    actorPalette: ["#22d3ee", "#f59e0b", "#fb7185", "#a3e635"],
    allowParticles: true,
    allowSpeedLines: true,
  },
  cyber_action: {
    id: "cyber_action",
    background: "cyber_grid",
    accentColor: "#e879f9",
    textAnimation: "neon_glitch",
    textPosition: "top",
    actorGlow: true,
    actorPalette: ["#38bdf8", "#e879f9", "#facc15", "#4ade80"],
    allowParticles: true,
    allowSpeedLines: true,
  },
  whiteboard_edu: {
    id: "whiteboard_edu",
    background: "whiteboard",
    accentColor: "#0284c7",
    textAnimation: "typewriter",
    textPosition: "top",
    actorGlow: false,
    actorPalette: ["#0f172a", "#0284c7", "#ea580c", "#16a34a"],
    allowParticles: false,
    allowSpeedLines: false,
  },
  chalkboard_class: {
    id: "chalkboard_class",
    background: "chalkboard",
    accentColor: "#fde047",
    textAnimation: "typewriter",
    textPosition: "top",
    actorGlow: false,
    actorPalette: ["#f8fafc", "#fde047", "#67e8f9", "#fda4af"],
    allowParticles: false,
    allowSpeedLines: false,
  },
  sunset_cinema: {
    id: "sunset_cinema",
    background: "sunset",
    accentColor: "#fef08a",
    textAnimation: "pop_bounce",
    textPosition: "top",
    actorGlow: true,
    actorPalette: ["#0f172a", "#fef08a", "#38bdf8", "#fda4af"],
    allowParticles: true,
    allowSpeedLines: true,
  },
  kids_playful: {
    id: "kids_playful",
    background: "storybook_sky",
    accentColor: "#f59e0b",
    textAnimation: "pop_bounce",
    textPosition: "top",
    actorGlow: false,
    actorPalette: ["#0f172a", "#ef4444", "#0284c7", "#16a34a"],
    allowParticles: true,
    allowSpeedLines: false,
  },
  pixar_3d: {
    id: "pixar_3d",
    background: "sunset",
    accentColor: "#fbbf24",
    textAnimation: "pop_bounce",
    textPosition: "top",
    actorGlow: true,
    actorPalette: ["#38bdf8", "#fb7185", "#fbbf24", "#4ade80"],
    allowParticles: true,
    allowSpeedLines: false,
  },
  pixar_2d: {
    id: "pixar_2d",
    background: "storybook_sky",
    accentColor: "#fb923c",
    textAnimation: "pop_bounce",
    textPosition: "top",
    actorGlow: false,
    actorPalette: ["#0ea5e9", "#fb7185", "#f59e0b", "#10b981"],
    allowParticles: true,
    allowSpeedLines: false,
  },
  ghibli: {
    id: "ghibli",
    background: "storybook_sky",
    accentColor: "#fde68a",
    textAnimation: "slide_up",
    textPosition: "top",
    actorGlow: false,
    actorPalette: ["#2f7d64", "#c85a3b", "#3c6e91", "#9b6b43"],
    allowParticles: true,
    allowSpeedLines: false,
  },
  lego: {
    id: "lego",
    background: "storybook_sky",
    accentColor: "#facc15",
    textAnimation: "pop_bounce",
    textPosition: "top",
    actorGlow: false,
    actorPalette: ["#ef4444", "#2563eb", "#16a34a", "#f97316"],
    allowParticles: true,
    allowSpeedLines: true,
  },
};

const EXTENDED_SERVER_STYLES: Array<ServerVideoStyle & { label: string; directive: string }> = [
  { id: "disney_3d", label: "Disney 3D", directive: "Enchanting fairy-tale Disney 3D animated short with magical wonder, expressive eyes, heartfelt warmth, and glowing light.", background: "storybook_sky", accentColor: "#fbbf24", textAnimation: "pop_bounce", textPosition: "top", actorGlow: true, actorPalette: ["#3b82f6", "#ec4899", "#fbbf24", "#10b981"], allowParticles: true, allowSpeedLines: false },
  { id: "spiderverse", label: "Spider-Verse Comic 3D", directive: "High-energy comic-book multiverse adventure with bold punchy beats, snappy hero pacing, and stylized action.", background: "cyber_grid", accentColor: "#22d3ee", textAnimation: "neon_glitch", textPosition: "top", actorGlow: true, actorPalette: ["#ef4444", "#06b6d4", "#facc15", "#d946ef"], allowParticles: true, allowSpeedLines: true },
  { id: "arcane", label: "Arcane Painterly", directive: "Dramatic painterly prestige drama with emotional tension, rich character depth, and glowing golden-teal mood.", background: "dark_neon", accentColor: "#38bdf8", textAnimation: "slide_up", textPosition: "top", actorGlow: true, actorPalette: ["#0ea5e9", "#f59e0b", "#ec4899", "#14b8a6"], allowParticles: true, allowSpeedLines: true },
  { id: "claymation", label: "Claymation / Aardman", directive: "Charming British stop-motion claymation comedy/adventure with tactile warmth, funny expressions, and quirky charm.", background: "storybook_sky", accentColor: "#fcd34d", textAnimation: "pop_bounce", textPosition: "top", actorGlow: false, actorPalette: ["#ea580c", "#16a34a", "#2563eb", "#d97706"], allowParticles: false, allowSpeedLines: false },
  { id: "makoto_shinkai", label: "Makoto Shinkai", directive: "Luminous poetic anime drama with breathtaking twilight skies, longing, wonder, and comet-lit cinematic beats.", background: "sunset", accentColor: "#f472b6", textAnimation: "slide_up", textPosition: "top", actorGlow: true, actorPalette: ["#38bdf8", "#fb7185", "#fde047", "#a78bfa"], allowParticles: true, allowSpeedLines: false },
  { id: "retro_anime_90s", label: "90s Retro Anime", directive: "Nostalgic 1990s cel-shaded anime story with bold emotions, dramatic pauses, and vintage sunset vibes.", background: "sunset", accentColor: "#fde047", textAnimation: "slide_up", textPosition: "top", actorGlow: false, actorPalette: ["#e11d48", "#2563eb", "#9333ea", "#0d9488"], allowParticles: true, allowSpeedLines: true },
  { id: "chibi", label: "Chibi Cute", directive: "Super-cute bubbly Chibi story full of playful reactions, sparkles, giggles, and wholesome teamwork.", background: "storybook_sky", accentColor: "#f472b6", textAnimation: "pop_bounce", textPosition: "top", actorGlow: false, actorPalette: ["#ec4899", "#8b5cf6", "#0ea5e9", "#10b981"], allowParticles: true, allowSpeedLines: false },
  { id: "kyoto_animation", label: "Kyoto Animation", directive: "Tender slice-of-life Kyoto Animation story filled with warm sunlight, gentle smiles, sakura breezes, and sincerity.", background: "storybook_sky", accentColor: "#fbbf24", textAnimation: "slide_up", textPosition: "top", actorGlow: false, actorPalette: ["#3b82f6", "#f43f5e", "#10b981", "#8b5cf6"], allowParticles: true, allowSpeedLines: false },
  { id: "tim_burton", label: "Tim Burton Gothic", directive: "Whimsically eerie Tim Burton gothic fable under a pale full moon with quirky oddball charm and poetic mystery.", background: "dark_neon", accentColor: "#e2e8f0", textAnimation: "typewriter", textPosition: "top", actorGlow: false, actorPalette: ["#334155", "#64748b", "#475569", "#1e293b"], allowParticles: true, allowSpeedLines: false },
  { id: "rubber_hose", label: "1930s Rubber Hose", directive: "Bouncy vintage 1930s rubber-hose cartoon romp with jazzy comedic slapstick and upbeat retro energy.", background: "whiteboard", accentColor: "#d97706", textAnimation: "pop_bounce", textPosition: "top", actorGlow: false, actorPalette: ["#1c1917", "#b91c1c", "#1d4ed8", "#d97706"], allowParticles: false, allowSpeedLines: true },
  { id: "calarts", label: "CalArts / Modern Cartoon", directive: "Zany modern cartoon adventure with clever humor, big heart, and bright candy-world energy.", background: "storybook_sky", accentColor: "#22d3ee", textAnimation: "pop_bounce", textPosition: "top", actorGlow: false, actorPalette: ["#06b6d4", "#facc15", "#f43f5e", "#22c55e"], allowParticles: true, allowSpeedLines: false },
  { id: "funko_pop", label: "Funko Pop Collectible", directive: "Playful mini-collectible vinyl figure story with adorable deadpan charm and crisp showcase staging.", background: "storybook_sky", accentColor: "#38bdf8", textAnimation: "pop_bounce", textPosition: "top", actorGlow: false, actorPalette: ["#3b82f6", "#ef4444", "#10b981", "#8b5cf6"], allowParticles: false, allowSpeedLines: false },
  { id: "voxel", label: "Voxel / Minecraft", directive: "Blocky sandbox voxel adventure full of crafting, building, exploration, and pixel-world discovery.", background: "storybook_sky", accentColor: "#84cc16", textAnimation: "typewriter", textPosition: "top", actorGlow: false, actorPalette: ["#06b6d4", "#ef4444", "#a855f7", "#eab308"], allowParticles: false, allowSpeedLines: false },
  { id: "vinyl_toy", label: "Glossy Vinyl Toy", directive: "Sleek modern designer vinyl toy story with clean aesthetic poise, crisp highlights, and joyful curiosity.", background: "whiteboard", accentColor: "#2dd4bf", textAnimation: "pop_bounce", textPosition: "top", actorGlow: true, actorPalette: ["#fb7185", "#2dd4bf", "#fbbf24", "#818cf8"], allowParticles: true, allowSpeedLines: false },
  { id: "papercraft", label: "Papercraft / Origami", directive: "Delicate folded-paper origami fable with crisp geometric wonder and handmade storybook pacing.", background: "whiteboard", accentColor: "#f59e0b", textAnimation: "slide_up", textPosition: "top", actorGlow: false, actorPalette: ["#ef4444", "#0284c7", "#16a34a", "#f59e0b"], allowParticles: false, allowSpeedLines: false },
  { id: "crochet", label: "Crochet / Amigurumi", directive: "Cozy knitted crochet/amigurumi yarn tale overflowing with warmth, kindness, and soft handmade charm.", background: "storybook_sky", accentColor: "#fde68a", textAnimation: "pop_bounce", textPosition: "top", actorGlow: false, actorPalette: ["#ec4899", "#0d9488", "#f59e0b", "#6366f1"], allowParticles: false, allowSpeedLines: false },
  { id: "needle_felting", label: "Needle Felting", directive: "Gentle wool-felted miniature woodland tale with calm poetic beats and tender earthy warmth.", background: "storybook_sky", accentColor: "#f59e0b", textAnimation: "slide_up", textPosition: "top", actorGlow: false, actorPalette: ["#c2410c", "#15803d", "#0369a1", "#9d174d"], allowParticles: false, allowSpeedLines: false },
  { id: "embroidery", label: "Embroidery Art", directive: "Folk-art stitched embroidery story on warm linen with heritage elegance and delicate handcrafted pacing.", background: "whiteboard", accentColor: "#d97706", textAnimation: "typewriter", textPosition: "top", actorGlow: false, actorPalette: ["#be123c", "#0f766e", "#1d4ed8", "#b45309"], allowParticles: false, allowSpeedLines: false },
  { id: "quilting", label: "Quilting / Patchwork", directive: "Warm patchwork quilt story celebrating community, stitched togetherness, and colorful comfort.", background: "whiteboard", accentColor: "#f43f5e", textAnimation: "slide_up", textPosition: "top", actorGlow: false, actorPalette: ["#0d9488", "#e11d48", "#f59e0b", "#4f46e5"], allowParticles: false, allowSpeedLines: false },
  { id: "paper_cut_lightbox", label: "Paper Cut Lightbox", directive: "Magical backlit layered paper-cut shadow-box story with warm golden wonder and dramatic silhouette beats.", background: "sunset", accentColor: "#fef08a", textAnimation: "slide_up", textPosition: "top", actorGlow: true, actorPalette: ["#1e1b4b", "#312e81", "#4c1d95", "#581c87"], allowParticles: true, allowSpeedLines: false },
  { id: "crystal_glass", label: "Crystal Glass", directive: "Ethereal translucent crystal-glass story filled with prismatic reflections, clarity, and delicate awe.", background: "dark_neon", accentColor: "#a5f3fc", textAnimation: "slide_up", textPosition: "top", actorGlow: true, actorPalette: ["#67e8f9", "#c084fc", "#fda4af", "#6ee7b7"], allowParticles: true, allowSpeedLines: false },
  { id: "porcelain", label: "Porcelain / Ceramic", directive: "Refined cobalt-and-ivory porcelain ceramic tale with graceful timeless elegance and calm storytelling.", background: "whiteboard", accentColor: "#2563eb", textAnimation: "slide_up", textPosition: "top", actorGlow: false, actorPalette: ["#1d4ed8", "#1e40af", "#0369a1", "#b45309"], allowParticles: false, allowSpeedLines: false },
  { id: "wood_carving", label: "Wood Carving", directive: "Hand-carved wooden workshop fable rich with artisanal heritage, warm grain, and grounded wisdom.", background: "sunset", accentColor: "#f59e0b", textAnimation: "typewriter", textPosition: "top", actorGlow: false, actorPalette: ["#b45309", "#92400e", "#78350f", "#a16207"], allowParticles: true, allowSpeedLines: false },
  { id: "collage", label: "Mixed Media Collage", directive: "Energetic mixed-media torn-paper collage story bursting with creativity, visual surprises, and bold ideas.", background: "whiteboard", accentColor: "#ec4899", textAnimation: "pop_bounce", textPosition: "top", actorGlow: false, actorPalette: ["#ec4899", "#0ea5e9", "#f59e0b", "#10b981"], allowParticles: true, allowSpeedLines: false },
  { id: "risograph", label: "Risograph Screen Print", directive: "Punchy indie duo-tone screen-printed zine story with stylish vintage-modern graphic rhythm.", background: "whiteboard", accentColor: "#009999", textAnimation: "typewriter", textPosition: "top", actorGlow: false, actorPalette: ["#ff5c8a", "#009999", "#f59e0b", "#2d3b8e"], allowParticles: false, allowSpeedLines: true },
  { id: "cyberpunk_neon", label: "Neon Cyberpunk", directive: "Futuristic rain-slicked neon cyberpunk thriller pulsing with electric momentum and glowing city intrigue.", background: "cyber_grid", accentColor: "#22d3ee", textAnimation: "neon_glitch", textPosition: "top", actorGlow: true, actorPalette: ["#22d3ee", "#e879f9", "#facc15", "#fb7185"], allowParticles: true, allowSpeedLines: true },
  { id: "vintage_film", label: "Vintage Polaroid 35mm", directive: "Nostalgic golden-hour Polaroid 35mm memory story filled with warmth, reflection, and timeless charm.", background: "sunset", accentColor: "#f59e0b", textAnimation: "typewriter", textPosition: "top", actorGlow: false, actorPalette: ["#92400e", "#3f6212", "#1e3a8a", "#9f1239"], allowParticles: true, allowSpeedLines: false },
  { id: "light_painting", label: "Light Painting / Bioluminescence", directive: "Hypnotic bioluminescent night story woven from glowing light ribbons, cosmic awe, and luminous wonder.", background: "dark_neon", accentColor: "#34d399", textAnimation: "slide_up", textPosition: "top", actorGlow: true, actorPalette: ["#2dd4bf", "#38bdf8", "#a855f7", "#f472b6"], allowParticles: true, allowSpeedLines: false },
];

const EXTENDED_SERVER_STYLE_MAP = new Map(EXTENDED_SERVER_STYLES.map((s) => [s.id, s]));
for (const ext of EXTENDED_SERVER_STYLES) {
  SERVER_VIDEO_STYLES[ext.id] = {
    id: ext.id,
    background: ext.background,
    accentColor: ext.accentColor,
    textAnimation: ext.textAnimation,
    textPosition: ext.textPosition,
    actorGlow: ext.actorGlow,
    actorPalette: ext.actorPalette,
    allowParticles: ext.allowParticles,
    allowSpeedLines: ext.allowSpeedLines,
  };
}

function resolveStickmanRenderMode(styleId: string): string {
  if (styleId === "pixar_3d") return "pixar";
  if (styleId === "pixar_2d") return "pixar_2d";
  if (styleId === "ghibli") return "ghibli";
  if (styleId === "lego") return "lego";
  if (EXTENDED_SERVER_STYLE_MAP.has(styleId)) return styleId;
  return "stickman";
}

const PIXAR_ALLOWED_MOODS = new Set([
  "golden_toybox",
  "inside_pastel",
  "coco_fiesta",
  "up_sky",
  "soul_jazz",
]);

const STICKMAN_ALLOWED_ROLES = new Set(["hero", "companion", "rival", "mentor", "npc"]);
const STICKMAN_ALLOWED_CAMERAS = new Set([
  "static",
  "zoom_in",
  "dolly_out",
  "pan_lr",
  "drift_up",
  "orbit_sway",
  "whip_pan",
  "dramatic_tilt",
  "shake",
  "follow",
]);
const ASTRA_CAMERA_ROTATION = [
  "dolly_out",
  "zoom_in",
  "pan_lr",
  "orbit_sway",
  "drift_up",
  "follow",
  "dramatic_tilt",
  "whip_pan",
];
const SETTING_VARIETY_ALT: Record<string, string[]> = {
  city: ["stage", "lab", "home_outside", "classroom"],
  lab: ["classroom", "stage", "city", "home_inside"],
  classroom: ["stage", "lab", "home_inside", "city"],
  home_inside: ["home_outside", "village", "classroom", "stage"],
  home_outside: ["village", "city", "forest", "home_inside"],
  forest: ["mountain", "village", "ocean", "home_outside"],
  desert: ["mountain", "village", "mosque", "home_outside"],
  mosque: ["home_inside", "desert", "village", "stage"],
  church: ["home_inside", "village", "stage", "city"],
  temple: ["mountain", "forest", "village", "stage"],
  space: ["lab", "stage", "mountain", "city"],
  ocean: ["mountain", "village", "home_outside", "forest"],
  stage: ["city", "classroom", "lab", "home_outside"],
  village: ["home_outside", "forest", "mountain", "home_inside"],
  mountain: ["forest", "desert", "ocean", "stage"],
};
const STICKMAN_ALLOWED_TEXT_ANIMS = new Set([
  "slide_up",
  "pop_bounce",
  "typewriter",
  "neon_glitch",
]);
const STICKMAN_ALLOWED_TEXT_POS = new Set(["top", "center", "bottom"]);
const STICKMAN_ALLOWED_ASPECTS = new Set(["16:9", "9:16", "1:1"]);
const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
  "www.youtu.be",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function isYoutubeHostname(host: string): boolean {
  const h = host.toLowerCase();
  return (
    YOUTUBE_HOSTS.has(h) ||
    h === "studio.youtube.com" ||
    h.endsWith(".youtube.com") ||
    h.endsWith(".youtube-nocookie.com") ||
    h.endsWith(".youtu.be")
  );
}

function extractYoutubeVideoId(rawUrl: string): string | null {
  // Strip invisible Unicode bidi/zero-width chars often copied from Arabic WhatsApp/Telegram/mobile apps
  const cleaned = (rawUrl || "")
    .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, "")
    .replace(/&amp;/gi, "&")
    .trim();
  if (!cleaned) return null;

  // Bare 11-character video ID
  if (/^[A-Za-z0-9_-]{11}$/.test(cleaned)) return cleaned;

  // Extract first URL-like token if user pasted surrounding share text or multiple lines
  const embeddedUrlMatch = cleaned.match(
    /(?:https?:\/\/)?(?:[\w-]+\.)?(?:youtube\.com|youtube-nocookie\.com|youtu\.be)\/[^\s<>"')\]،]+/i
  );
  const candidateStr = (embeddedUrlMatch ? embeddedUrlMatch[0] : cleaned).replace(/[.,;:!?)]+$/, "");

  try {
    const withProto = /^https?:\/\//i.test(candidateStr) ? candidateStr : `https://${candidateStr}`;
    const parsed = new URL(withProto);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    const host = parsed.hostname.toLowerCase();
    if (!isYoutubeHostname(host)) return null;

    let candidate = "";
    if (host.includes("youtu.be")) {
      candidate = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
    } else if (parsed.pathname === "/attribution_link") {
      const inner = parsed.searchParams.get("u") ?? "";
      const vm = inner.match(/[?&]v=([A-Za-z0-9_-]{11})/);
      candidate = vm ? vm[1] : "";
    } else if (parsed.pathname === "/watch") {
      candidate = parsed.searchParams.get("v") ?? "";
    } else {
      const parts = parsed.pathname.split("/").filter(Boolean);
      if (
        (parts[0] === "shorts" ||
          parts[0] === "embed" ||
          parts[0] === "live" ||
          parts[0] === "v" ||
          parts[0] === "video") &&
        parts[1]
      ) {
        candidate = parts[1];
      } else {
        candidate = parsed.searchParams.get("v") ?? "";
      }
    }

    if (/^[A-Za-z0-9_-]{11}$/.test(candidate)) return candidate;
  } catch {
    // Fall through to regex extractor below
  }

  const fallback = candidateStr.match(
    /(?:[?&]v=|\/(?:shorts|embed|live|v|video)\/|youtu\.be\/)([A-Za-z0-9_-]{11})/i
  );
  return fallback ? fallback[1] : null;
}

async function fetchYoutubeOembed(videoId: string): Promise<{
  title: string;
  authorName: string;
  canonicalUrl: string;
} | null> {
  const canonicalUrl = `https://www.youtube.com/watch?v=${videoId}`;
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
      canonicalUrl
    )}&format=json`;
    const resp = await fetch(oembedUrl, {
      signal: AbortSignal.timeout(8000),
      headers: { Accept: "application/json" },
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as { title?: unknown; author_name?: unknown };
    const title = typeof data.title === "string" ? data.title.trim().slice(0, 240) : "";
    const authorName =
      typeof data.author_name === "string" ? data.author_name.trim().slice(0, 120) : "";
    if (!title) return null;
    return { title, authorName, canonicalUrl };
  } catch {
    return null;
  }
}

function isSafeExternalHttpUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
    if (!host || host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) {
      return null;
    }
    if (host === "::1" || host === "0.0.0.0" || host.startsWith("fc") || host.startsWith("fd") || host.startsWith("fe80")) {
      return null;
    }
    const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (ipv4) {
      const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
      if (
        a === 10 ||
        a === 127 ||
        a === 0 ||
        (a === 169 && b === 254) ||
        (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168) ||
        (a === 100 && b >= 64 && b <= 127)
      ) {
        return null;
      }
    }
    return parsed;
  } catch {
    return null;
  }
}

function normalizeShareFileUrl(rawUrl: string): string {
  const s = rawUrl.trim();
  const gdoc = s.match(/^https?:\/\/docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]+)/);
  if (gdoc) return `https://docs.google.com/document/d/${gdoc[1]}/export?format=txt`;
  const gsheet = s.match(/^https?:\/\/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (gsheet) return `https://docs.google.com/spreadsheets/d/${gsheet[1]}/export?format=csv`;
  const gdrive = s.match(/^https?:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (gdrive) return `https://drive.google.com/uc?export=download&id=${gdrive[1]}`;
  if (/^https?:\/\/github\.com\/[^/]+\/[^/]+\/blob\//.test(s)) {
    return s.replace(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\//, "https://raw.githubusercontent.com/$1/$2/");
  }
  if (/^https?:\/\/(www\.)?dropbox\.com\//.test(s) && s.includes("dl=0")) {
    return s.replace(/([?&])dl=0\b/, "$1dl=1");
  }
  return s;
}

function decodeHtmlEntitiesQuick(s: string): string {
  return s
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 ? String.fromCharCode(code) : " ";
    })
    .replace(/&#(\d+);/g, (_, d) => {
      const code = Number(d);
      return Number.isFinite(code) && code > 0 ? String.fromCharCode(code) : " ";
    });
}

function extractReadableTextFromHtml(html: string): { title: string; text: string } {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const metaDesc =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
    html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
    "";
  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<(header|nav|footer|aside)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ");
  const bodyText = decodeHtmlEntitiesQuick(cleaned).replace(/\s+/g, " ").trim().slice(0, 16000);
  const title = decodeHtmlEntitiesQuick(titleMatch?.[1] || "").replace(/\s+/g, " ").trim().slice(0, 220);
  const desc = decodeHtmlEntitiesQuick(metaDesc).replace(/\s+/g, " ").trim();
  const combined = [desc ? `Summary: ${desc}` : "", bodyText].filter(Boolean).join("\n");
  return { title, text: combined.slice(0, 18000) };
}

async function extractDocxText(buffer: Buffer): Promise<string> {
  const zip = await JSZip.loadAsync(buffer);
  const docFile = zip.file("word/document.xml");
  if (!docFile) return "";
  const xml = await docFile.async("string");
  return decodeHtmlEntitiesQuick(
    xml
      .replace(/<\/w:p>/g, "\n")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, 22000);
}

async function parseYoutubeCaptionText(rawCap: string): Promise<string> {
  const trimmed = rawCap.trim();
  if (!trimmed) return "";
  let text = "";
  if (trimmed.startsWith("{")) {
    try {
      const jsonCap = JSON.parse(trimmed) as {
        events?: Array<{ segs?: Array<{ utf8?: string }> }>;
      };
      text = (jsonCap.events || [])
        .flatMap((ev) => (ev.segs || []).map((seg) => seg.utf8 || ""))
        .join(" ");
    } catch {
      text = "";
    }
  } else {
    // Handles both <timedtext format="3"><p>...</p></timedtext> and legacy <text>...</text> XML
    text = decodeHtmlEntitiesQuick(
      trimmed
        .replace(/<\/(?:p|text)>/gi, ". ")
        .replace(/<[^>]+>/g, " ")
    );
  }
  return text
    .replace(/\[(?:music|applause|laughter|موسيقى|تصفيق|ضحك|صمت|أغنية)[^\]]*\]/gi, " ")
    .replace(/\s*\.\s*\./g, ".")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 14000);
}

async function fetchYoutubeNoembed(videoId: string): Promise<{
  title: string;
  authorName: string;
} | null> {
  try {
    const canonicalUrl = `https://www.youtube.com/watch?v=${videoId}`;
    const resp = await fetch(
      `https://noembed.com/embed?url=${encodeURIComponent(canonicalUrl)}`,
      { signal: AbortSignal.timeout(7000), headers: { Accept: "application/json" } }
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as { title?: unknown; author_name?: unknown; error?: unknown };
    if (data.error) return null;
    const title = typeof data.title === "string" ? data.title.trim().slice(0, 240) : "";
    const authorName = typeof data.author_name === "string" ? data.author_name.trim().slice(0, 120) : "";
    if (!title) return null;
    return { title, authorName };
  } catch {
    return null;
  }
}

function isBoilerplateYoutubeDescription(text: string): boolean {
  const s = (text || "").trim().toLowerCase();
  if (!s) return true;
  return (
    s.startsWith("enjoy the videos and music you love, upload original content") ||
    s.startsWith("استمتع بالفيديوهات والموسيقى التي تحبها") ||
    s.startsWith("profitez des vidéos et de la musique que vous aimez") ||
    s.startsWith("disfruta de los vídeos y la música que te gustan") ||
    s === "youtube"
  );
}

async function fetchYoutubeRichDetails(
  videoId: string,
  preferredLang = "ar"
): Promise<{
  title: string;
  author: string;
  durationSec: number;
  keywords: string[];
  chapters: string[];
  description: string;
  transcript: string;
  transcriptLang: string;
  readSource: "transcript" | "description" | "title_only" | "none";
}> {
  let title = "";
  let author = "";
  let durationSec = 0;
  let keywords: string[] = [];
  let chapters: string[] = [];
  let description = "";
  let transcript = "";
  let transcriptLang = "";
  let captionTracks: Array<{ baseUrl?: string; languageCode?: string; kind?: string }> = [];
  let innertubeApiKey = "";
  let webClientVersion = "2.20261222.00.00";
  let visitorData = "";
  const desktopUa =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

  const applyDescription = (rawDesc: unknown) => {
    if (description || typeof rawDesc !== "string") return;
    const trimmed = rawDesc.trim().slice(0, 4500);
    if (trimmed && !isBoilerplateYoutubeDescription(trimmed)) {
      description = trimmed;
    }
  };

  const applyPlayerPayload = (data: {
    videoDetails?: {
      title?: string;
      author?: string;
      lengthSeconds?: string;
      keywords?: string[];
      shortDescription?: string;
    };
    microformat?: {
      playerMicroformatRenderer?: {
        title?: { simpleText?: string };
        description?: { simpleText?: string };
        ownerChannelName?: string;
        lengthSeconds?: string;
      };
    };
    captions?: {
      playerCaptionsTracklistRenderer?: {
        captionTracks?: Array<{ baseUrl?: string; languageCode?: string; kind?: string }>;
      };
    };
  }) => {
    const vd = data.videoDetails;
    if (vd) {
      if (!title && typeof vd.title === "string" && vd.title.trim()) {
        title = vd.title.trim().slice(0, 240);
      }
      if (!author && typeof vd.author === "string" && vd.author.trim()) {
        author = vd.author.trim().slice(0, 120);
      }
      if (!durationSec && vd.lengthSeconds) durationSec = Number(vd.lengthSeconds) || 0;
      if (keywords.length === 0 && Array.isArray(vd.keywords)) {
        keywords = vd.keywords
          .filter((k) => typeof k === "string" && k.trim().length > 1)
          .slice(0, 20);
      }
      applyDescription(vd.shortDescription);
    }
    const mf = data.microformat?.playerMicroformatRenderer;
    if (mf) {
      if (!title && mf.title?.simpleText) title = mf.title.simpleText.trim().slice(0, 240);
      applyDescription(mf.description?.simpleText);
      if (!author && mf.ownerChannelName) author = mf.ownerChannelName.trim().slice(0, 120);
      if (!durationSec && mf.lengthSeconds) durationSec = Number(mf.lengthSeconds) || 0;
    }
    const tracks = data.captions?.playerCaptionsTracklistRenderer?.captionTracks;
    if (captionTracks.length === 0 && Array.isArray(tracks) && tracks.length > 0) {
      captionTracks = tracks;
    }
  };

  const pickBestTrack = (
    tracks: Array<{ baseUrl?: string; languageCode?: string; kind?: string }>
  ) => {
    const manual = tracks.filter((t) => t.kind !== "asr" && t.baseUrl);
    const all = tracks.filter((t) => Boolean(t.baseUrl));
    const search = (list: typeof tracks, fn: (t: (typeof tracks)[0]) => boolean) => list.find(fn);
    return (
      search(manual, (t) => t.languageCode === preferredLang) ||
      search(manual, (t) => Boolean(t.languageCode?.startsWith(preferredLang))) ||
      search(all, (t) => t.languageCode === preferredLang) ||
      search(all, (t) => Boolean(t.languageCode?.startsWith(preferredLang))) ||
      search(manual, (t) => t.languageCode === "ar") ||
      search(all, (t) => Boolean(t.languageCode?.startsWith("ar"))) ||
      search(manual, (t) => Boolean(t.languageCode?.startsWith("en"))) ||
      search(all, (t) => Boolean(t.languageCode?.startsWith("en"))) ||
      manual[0] ||
      all[0]
    );
  };

  // Layer 1: Bootstrap fresh Innertube API key + visitorData from /embed/{videoId}
  try {
    const eResp = await fetch(`https://www.youtube.com/embed/${videoId}`, {
      signal: AbortSignal.timeout(6500),
      headers: {
        "User-Agent": desktopUa,
        "Accept-Language": `${preferredLang},en-US;q=0.9,en;q=0.8`,
      },
    });
    if (eResp.ok) {
      const eHtml = await eResp.text();
      innertubeApiKey = /"INNERTUBE_API_KEY":"([^"]+)"/.exec(eHtml)?.[1] || "";
      const ver = /"INNERTUBE_CLIENT_VERSION":"([^"]+)"/.exec(eHtml)?.[1];
      if (ver) webClientVersion = ver;
      visitorData = /"visitorData":"([^"]+)"/.exec(eHtml)?.[1] || "";
    }
  } catch {
    // Continue cleanly to /next and ANDROID_TESTSUITE
  }

  // Layer 2: Run ANDROID_TESTSUITE (reliable videoDetails even behind Cloud Run bot walls)
  //          and Innertube /next (real full description, chapters, title, author, updated visitorData) in parallel
  const [testsuiteRes, nextRes] = await Promise.allSettled([
    fetch("https://www.youtube.com/youtubei/v1/player?prettyPrint=false", {
      method: "POST",
      signal: AbortSignal.timeout(7000),
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "com.google.android.youtube/1.9 (Linux; U; Android 14)",
      },
      body: JSON.stringify({
        context: {
          client: {
            clientName: "ANDROID_TESTSUITE",
            clientVersion: "1.9",
            hl: preferredLang === "ar" ? "ar" : "en",
            gl: "US",
          },
        },
        videoId,
      }),
    }).then(async (r) => (r.ok ? ((await r.json()) as Parameters<typeof applyPlayerPayload>[0]) : null)),
    fetch(
      `https://www.youtube.com/youtubei/v1/next${innertubeApiKey ? `?key=${encodeURIComponent(innertubeApiKey)}&prettyPrint=false` : "?prettyPrint=false"}`,
      {
        method: "POST",
        signal: AbortSignal.timeout(7500),
        headers: {
          "Content-Type": "application/json",
          "User-Agent": desktopUa,
          "X-YouTube-Client-Name": "1",
          "X-YouTube-Client-Version": webClientVersion,
          ...(visitorData ? { "X-Goog-Visitor-Id": visitorData } : {}),
          Origin: "https://www.youtube.com",
          Referer: `https://www.youtube.com/watch?v=${videoId}`,
        },
        body: JSON.stringify({
          context: {
            client: {
              clientName: "WEB",
              clientVersion: webClientVersion,
              hl: preferredLang === "ar" ? "ar" : "en",
              gl: "US",
              ...(visitorData ? { visitorData } : {}),
            },
          },
          videoId,
        }),
      }
    ).then(async (r) => (r.ok ? await r.text() : "")),
  ]);

  if (testsuiteRes.status === "fulfilled" && testsuiteRes.value) {
    applyPlayerPayload(testsuiteRes.value);
  }

  if (nextRes.status === "fulfilled" && nextRes.value) {
    const nText = nextRes.value;
    const nextVdMatch = /"visitorData":"([^"]+)"/.exec(nText)?.[1];
    if (nextVdMatch) visitorData = nextVdMatch;

    if (!title) {
      const titleM = nText.match(/"videoPrimaryInfoRenderer":\{"title":\{"runs":\[\{"text":"((?:\\.|[^"\\])*)"/);
      if (titleM?.[1]) {
        try {
          title = JSON.parse(`"${titleM[1]}"`).trim().slice(0, 240);
        } catch {
          title = titleM[1].trim().slice(0, 240);
        }
      }
    }
    if (!author) {
      const ownerM = nText.match(/"owner":\{"videoOwnerRenderer":\{[\s\S]{0,700}?"text":"((?:\\.|[^"\\])*)"/);
      if (ownerM?.[1]) {
        try {
          author = JSON.parse(`"${ownerM[1]}"`).trim().slice(0, 120);
        } catch {
          author = ownerM[1].trim().slice(0, 120);
        }
      }
    }
    if (!description) {
      const descM = nText.match(/"attributedDescription":\{"content":"((?:\\.|[^"\\])*)"/);
      if (descM?.[1]) {
        try {
          applyDescription(JSON.parse(`"${descM[1]}"`));
        } catch {
          applyDescription(descM[1].replace(/\\n/g, "\n"));
        }
      }
    }
    if (chapters.length === 0) {
      const chapMatches = [
        ...nText.matchAll(
          /"macroMarkersListItemRenderer":\{"title":\{"simpleText":"((?:\\.|[^"\\])*)"\},"timeDescription":\{"simpleText":"([^"]+)"/g
        ),
      ];
      const seen = new Set<string>();
      for (const m of chapMatches) {
        let chTitle = m[1];
        try {
          chTitle = JSON.parse(`"${m[1]}"`);
        } catch {
          // keep raw
        }
        const entry = `${m[2]} ${chTitle.trim()}`.trim();
        if (entry && !seen.has(entry)) {
          seen.add(entry);
          chapters.push(entry);
        }
        if (chapters.length >= 24) break;
      }
    }
  }

  // Layer 3: Multi-client YouTube Innertube Player API specifically to obtain captionTracks
  const innertubeClients = [
    {
      clientName: "IOS",
      clientVersion: "20.10.4",
      userAgent: "com.google.ios.youtube/20.10.4 (iPhone16,2; U; CPU iOS 18_3_2 like Mac OS X;)",
      useKey: false,
    },
    {
      clientName: "WEB",
      clientVersion: webClientVersion,
      userAgent: desktopUa,
      useKey: Boolean(innertubeApiKey),
    },
    {
      clientName: "ANDROID",
      clientVersion: "20.10.38",
      userAgent: "com.google.android.youtube/20.10.38 (Linux; U; Android 14)",
      useKey: false,
    },
    {
      clientName: "TVHTML5",
      clientVersion: "7.20250101.00.00",
      userAgent: "Mozilla/5.0 (ChromiumStylePlatform) Cobalt/Version",
      useKey: false,
    },
  ];

  let captionFetchUa = desktopUa;
  for (const clientCfg of innertubeClients) {
    if (captionTracks.length > 0 && title && description) break;
    try {
      const payload: Record<string, unknown> = {
        context: {
          client: {
            clientName: clientCfg.clientName,
            clientVersion: clientCfg.clientVersion,
            hl: preferredLang === "ar" ? "ar" : "en",
            gl: "US",
            ...(visitorData ? { visitorData } : {}),
          },
        },
        videoId,
      };
      const url = clientCfg.useKey && innertubeApiKey
        ? `https://www.youtube.com/youtubei/v1/player?key=${encodeURIComponent(innertubeApiKey)}&prettyPrint=false`
        : "https://www.youtube.com/youtubei/v1/player?prettyPrint=false";
      const ipResp = await fetch(url, {
        method: "POST",
        signal: AbortSignal.timeout(7000),
        headers: {
          "Content-Type": "application/json",
          "User-Agent": clientCfg.userAgent,
          ...(visitorData ? { "X-Goog-Visitor-Id": visitorData } : {}),
        },
        body: JSON.stringify(payload),
      });
      if (ipResp.ok) {
        const data = (await ipResp.json()) as Parameters<typeof applyPlayerPayload>[0];
        const prevTracksLen = captionTracks.length;
        applyPlayerPayload(data);
        if (prevTracksLen === 0 && captionTracks.length > 0) {
          captionFetchUa = clientCfg.userAgent;
        }
      }
    } catch {
      // Try next Innertube client
    }
  }

  // Layer 4: Watch page HTML fallback (filtering out boilerplate meta description!)
  if (!title || !description || captionTracks.length === 0) {
    try {
      const resp = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
        signal: AbortSignal.timeout(8000),
        headers: {
          "User-Agent": desktopUa,
          "Accept-Language": `${preferredLang},en-US;q=0.9,en;q=0.8`,
          Cookie:
            "CONSENT=YES+cb.20231215-04-p0.en+FX+999; SOCS=CAISNQgDEitib3FfaWRlbnRpdHlmcm9udGVuZHVpc2VydmVyXzIwMjMxMjE5LjA1X3AwGgJlbiACGgYIgL3NqwY",
        },
      });
      if (resp.ok) {
        const html = await resp.text();
        const prMatch = html.match(/var\s+ytInitialPlayerResponse\s*=\s*(\{[\s\S]*?\});\s*(?:var|<\/script>)/);
        if (prMatch?.[1]) {
          try {
            const parsed = JSON.parse(prMatch[1]) as Parameters<typeof applyPlayerPayload>[0];
            applyPlayerPayload(parsed);
          } catch {
            // Fall through to targeted regex matches below
          }
        }
        if (!title) {
          const ogMatch =
            html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) ||
            html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i) ||
            html.match(/<meta[^>]+name=["']title["'][^>]+content=["']([^"']+)["']/i);
          if (ogMatch?.[1]) {
            const decoded = decodeHtmlEntitiesQuick(ogMatch[1]).trim();
            if (decoded && decoded.toLowerCase() !== "youtube" && decoded.length >= 2) {
              title = decoded.slice(0, 240);
            }
          }
        }
        if (!title) {
          const tMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
          const rawT = decodeHtmlEntitiesQuick(tMatch?.[1] || "")
            .replace(/\s*-\s*YouTube\s*$/i, "")
            .trim();
          if (rawT && rawT.toLowerCase() !== "youtube" && rawT.length >= 2) {
            title = rawT.slice(0, 240);
          }
        }
        if (!author) {
          const aMatch = html.match(/"ownerChannelName":"((?:\\.|[^"\\])*)"/);
          if (aMatch?.[1]) {
            try {
              author = JSON.parse(`"${aMatch[1]}"`).trim().slice(0, 120);
            } catch {
              author = aMatch[1].trim().slice(0, 120);
            }
          }
        }
        if (!description) {
          const descMatch = html.match(/"shortDescription":"((?:\\.|[^"\\])*)"/);
          if (descMatch?.[1]) {
            try {
              applyDescription(JSON.parse(`"${descMatch[1]}"`));
            } catch {
              applyDescription(descMatch[1].replace(/\\n/g, "\n"));
            }
          } else {
            const ogDesc =
              html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i) ||
              html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i);
            if (ogDesc?.[1]) {
              applyDescription(decodeHtmlEntitiesQuick(ogDesc[1]));
            }
          }
        }
        if (captionTracks.length === 0) {
          const capMatch = html.match(/"captionTracks":(\[[\s\S]*?\])/);
          if (capMatch?.[1]) {
            try {
              const parsed = JSON.parse(capMatch[1]) as Array<{
                baseUrl?: string;
                languageCode?: string;
                kind?: string;
              }>;
              if (Array.isArray(parsed)) captionTracks = parsed;
            } catch {
              // ignore malformed track array
            }
          }
        }
      }
    } catch {
      // ignore watch-page failure gracefully
    }
  }

  // Layer 5: Official YouTube oEmbed + NoEmbed guaranteed metadata fallback
  if (!title) {
    const oembed = await fetchYoutubeOembed(videoId);
    if (oembed) {
      title = oembed.title;
      if (!author) author = oembed.authorName;
    } else {
      const noembed = await fetchYoutubeNoembed(videoId);
      if (noembed) {
        title = noembed.title;
        if (!author) author = noembed.authorName;
      }
    }
  }

  // Layer 6: Download & parse best caption track (JSON3 & XML with visitorData/Referer)
  if (captionTracks.length > 0) {
    const candidateTracks = [pickBestTrack(captionTracks), ...captionTracks].filter(
      (t, idx, arr): t is { baseUrl?: string; languageCode?: string; kind?: string } =>
        Boolean(t?.baseUrl) && arr.findIndex((x) => x?.baseUrl === t?.baseUrl) === idx
    );

    for (const chosen of candidateTracks.slice(0, 4)) {
      if (transcript.length >= 40) break;
      try {
        const safeTrackUrl = isSafeExternalHttpUrl(chosen.baseUrl!);
        if (!safeTrackUrl) continue;
        const attemptUrls = safeTrackUrl.toString().includes("fmt=")
          ? [safeTrackUrl.toString()]
          : [`${safeTrackUrl.toString()}&fmt=json3`, safeTrackUrl.toString()];
        for (const capUrl of attemptUrls) {
          const capResp = await fetch(capUrl, {
            signal: AbortSignal.timeout(7000),
            headers: {
              "User-Agent": captionFetchUa,
              ...(visitorData ? { "X-Goog-Visitor-Id": visitorData } : {}),
              Referer: `https://www.youtube.com/watch?v=${videoId}`,
              Origin: "https://www.youtube.com",
            },
          });
          if (!capResp.ok) continue;
          const rawCap = await capResp.text();
          const parsedText = await parseYoutubeCaptionText(rawCap);
          if (parsedText && parsedText.length >= 12) {
            transcript = parsedText;
            transcriptLang = chosen.languageCode || "";
            break;
          }
        }
      } catch {
        // Try next candidate track
      }
    }
  }

  const readSource =
    transcript.length >= 40
      ? "transcript"
      : description.length >= 40 || chapters.length > 0
      ? "description"
      : title
      ? "title_only"
      : "none";

  return {
    title,
    author,
    durationSec,
    keywords,
    chapters,
    description,
    transcript,
    transcriptLang,
    readSource,
  };
}

async function fetchExternalDocumentContent(rawUrl: string): Promise<{
  kind: "pdf" | "text";
  filename: string;
  title?: string;
  text?: string;
  pdfBase64?: string;
}> {
  const normalized = normalizeShareFileUrl(rawUrl);
  const safeUrl = isSafeExternalHttpUrl(normalized);
  if (!safeUrl) {
    throw new Error("Invalid or restricted URL. Please provide a public https:// link.");
  }
  const resp = await fetch(safeUrl.toString(), {
    signal: AbortSignal.timeout(13000),
    redirect: "follow",
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; MutqinNewsReader/1.0)",
      Accept: "text/html,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document,*/*",
    },
  });
  if (!resp.ok) {
    throw new Error(`Failed to fetch external URL (HTTP ${resp.status}).`);
  }
  const contentType = (resp.headers.get("content-type") || "").toLowerCase();
  const ab = await resp.arrayBuffer();
  const MAX_URL_BYTES = 6 * 1024 * 1024;
  if (ab.byteLength === 0) {
    throw new Error("The external file or webpage returned empty content.");
  }
  if (ab.byteLength > MAX_URL_BYTES) {
    throw new Error("External file exceeds the 6 MB limit.");
  }
  const buf = Buffer.from(ab);
  const urlPath = safeUrl.pathname.split("/").filter(Boolean).pop() || "external-source";

  if (contentType.includes("application/pdf") || buf.subarray(0, 5).toString("ascii") === "%PDF-") {
    return {
      kind: "pdf",
      filename: urlPath.endsWith(".pdf") ? urlPath : `${urlPath}.pdf`,
      pdfBase64: buf.toString("base64"),
    };
  }
  if (
    contentType.includes("wordprocessingml") ||
    urlPath.toLowerCase().endsWith(".docx") ||
    (buf[0] === 0x50 && buf[1] === 0x4b)
  ) {
    const docxText = await extractDocxText(buf);
    if (docxText) {
      return { kind: "text", filename: urlPath, text: docxText };
    }
  }
  const rawStr = buf.toString("utf8");
  if (contentType.includes("text/html") || /<html|<body|<article/i.test(rawStr.slice(0, 800))) {
    const { title, text } = extractReadableTextFromHtml(rawStr);
    if (!text) throw new Error("Could not extract readable text from webpage.");
    return { kind: "text", filename: urlPath, title, text };
  }
  return {
    kind: "text",
    filename: urlPath,
    text: rawStr.replace(/\s+/g, " ").trim().slice(0, 22000),
  };
}

const SCRIPT_TYPE_SPECS: Record<
  string,
  { id: string; label: string; isFactual: boolean; directive: string }
> = {
  faithful_facts: {
    id: "faithful_facts",
    label: "Faithful Facts (Light Edit)",
    isFactual: true,
    directive:
      "STRICT FACTUAL FIDELITY MODE: Present the facts, names, dates, numbers, quotes, and sequence EXACTLY as given in the source/topic. Make ONLY light edits for smooth spoken narration clarity and scene pacing. Do NOT invent fictional characters, fake dialogue, or unrelated storylines.",
  },
  press_report: {
    id: "press_report",
    label: "Press Report",
    isFactual: true,
    directive:
      "JOURNALISTIC PRESS REPORT MODE: Write an investigative field press report anchored strictly to the topic. Open with the core event/issue, trace the verified background and timeline, represent affected parties and multiple angles, cite concrete stakes/evidence, and conclude with balanced implications and reporter sign-off.",
  },
  news_bulletin: {
    id: "news_bulletin",
    label: "News Bulletin",
    isFactual: true,
    directive:
      "BROADCAST NEWS BULLETIN MODE: Write a crisp TV/radio news bulletin anchored directly by a presenter. Start with a strong breaking lead on the topic, deliver concise factual updates, report official/public reactions, highlight regional/global impact, and close with an authoritative anchor sign-off.",
  },
  news_article: {
    id: "news_article",
    label: "News Article",
    isFactual: true,
    directive:
      "JOURNALISTIC NEWS ARTICLE MODE: Follow inverted-pyramid newsroom structure — start with the essential lead (Who, What, When, Where, Why) about the exact topic, continue with verified details and balanced context, and maintain neutral objective reporting.",
  },
  scientific_article: {
    id: "scientific_article",
    label: "Scientific Article",
    isFactual: true,
    directive:
      "SCIENTIFIC ARTICLE MODE: Write an accurate, clear scientific script about the exact topic. Frame the core research question/hypothesis, explain the underlying mechanism and terminology clearly, examine empirical evidence and observations, note limitations, and highlight real-world applications and future research.",
  },
  documentary: {
    id: "documentary",
    label: "Documentary",
    isFactual: true,
    directive:
      "DOCUMENTARY MODE: Write an authoritative, cinematic, evidence-driven documentary script organized chronologically around the exact topic — covering origins, turning points, causal analysis, human/global impact, and lasting legacy.",
  },
  educational_explainer: {
    id: "educational_explainer",
    label: "Educational Explainer",
    isFactual: true,
    directive:
      "EDUCATIONAL EXPLAINER MODE: Break down the exact topic step-by-step in clear, engaging spoken language. Hook with an intriguing question, define the core concept simply, walk through key mechanisms with a relatable example, correct one common misconception, and end with a crisp takeaway.",
  },
  summary: {
    id: "summary",
    label: "Summary",
    isFactual: true,
    directive:
      "EXECUTIVE SUMMARY MODE: Distill the exact topic/source strictly into its most important verified facts, core arguments, key implications, and concise conclusions with zero filler.",
  },
  story: {
    id: "story",
    label: "Story",
    isFactual: false,
    directive:
      "NARRATIVE STORY MODE: Build a complete, engaging story arc strictly centered on the user's exact topic (opening hook tied directly to the topic, discovery/stakes, turning point, climax, and meaningful resolution). Never drift off-topic into generic unrelated adventures.",
  },
  drama: {
    id: "drama",
    label: "Dramatic Story",
    isFactual: false,
    directive:
      "DRAMA MODE: Craft an emotionally resonant dramatic script directly grounded in the exact topic — genuine human stakes, hard moral choices, mounting tension, decisive turning point, and a poignant reflective resolution.",
  },
  comedy: {
    id: "comedy",
    label: "Comedy / Satire",
    isFactual: false,
    directive:
      "COMEDY & SATIRE MODE: Craft a witty, lighthearted, clever script mocking or playfully exploring real ironies directly connected to the exact topic. Use sharp timing, absurd-but-relatable misunderstandings, and an upbeat punchline.",
  },
  kids_story: {
    id: "kids_story",
    label: "Kids Story",
    isFactual: false,
    directive:
      "KIDS STORY MODE: Write a warm, cheerful, easy-to-understand story tailored for children that teaches and entertains strictly around the user's exact topic. Use friendly language, vivid wonder, teamwork, and a gentle positive lesson.",
  },
  adult_story: {
    id: "adult_story",
    label: "Adult / Mature Story",
    isFactual: false,
    directive:
      "MATURE ADULT STORY MODE: Write a grounded, intellectually nuanced, psychologically rich narrative directly addressing the user's exact topic. Avoid childish cliches; emphasize realistic motivations, ambiguity, trade-offs, and thought-provoking reflection.",
  },
  coded_allegory: {
    id: "coded_allegory",
    label: "Coded / Allegorical Tale",
    isFactual: false,
    directive:
      "CODED ALLEGORICAL TALE MODE: Convey the user's exact topic through clever symbolism, metaphor, veiled fables, and layered meaning — like a wise parabolic tale where objects/places mirror real truths about the topic without losing coherence.",
  },
  political_story: {
    id: "political_story",
    label: "Political Analysis / Story",
    isFactual: false,
    directive:
      "POLITICAL ANALYSIS & DRAMA MODE: Frame the exact topic through power balances, competing strategic interests, diplomacy and negotiation, public messaging versus behind-the-scenes reality, shifting alliances, and plausible geopolitical scenarios.",
  },
  novel: {
    id: "novel",
    label: "Novel",
    isFactual: false,
    directive:
      "LITERARY NOVEL MODE: Write with rich novelistic depth, evocative sensory atmosphere, layered psychology, measured literary pacing, and tight thematic unity strictly centered on the user's exact topic.",
  },
};

const SCRIPT_TYPE_ALIASES: Record<string, string> = {
  storytelling: "story",
  dramatic_story: "drama",
  comedy_story: "comedy",
  viral_hook: "news_bulletin",
  journalistic_report: "press_report",
  press: "press_report",
  news: "news_bulletin",
  science: "scientific_article",
  explainer: "educational_explainer",
  kids: "kids_story",
  adult: "adult_story",
  allegory: "coded_allegory",
  coded_story: "coded_allegory",
  political: "political_story",
  politics: "political_story",
};

function normalizeScriptType(raw?: unknown): string {
  if (typeof raw !== "string") return "faithful_facts";
  const key = raw.trim().toLowerCase();
  if (SCRIPT_TYPE_SPECS[key]) return key;
  const alias = SCRIPT_TYPE_ALIASES[key];
  if (alias && SCRIPT_TYPE_SPECS[alias]) return alias;
  return "faithful_facts";
}

function sanitizeStickmanStoryPayload(
  raw: Record<string, unknown>,
  fallbackTitle: string,
  fallbackAspect: string,
  sourceSummary: string,
  opts?: {
    videoStyle?: string;
    styleLocked?: boolean;
    targetDurationSec?: number;
    outputLang?: string;
    outfitPreference?: string;
    settingPreference?: string;
    vehiclePreference?: string;
    pixarMood?: string;
    scriptType?: string;
    journalistFormat?: string;
    anchorName?: string;
    guestName?: string;
  }
) {
  const aspect =
    typeof raw.aspect === "string" && STICKMAN_ALLOWED_ASPECTS.has(raw.aspect)
      ? raw.aspect
      : STICKMAN_ALLOWED_ASPECTS.has(fallbackAspect)
      ? fallbackAspect
      : "16:9";

  const styleId =
    opts?.videoStyle && SERVER_VIDEO_STYLES[opts.videoStyle]
      ? opts.videoStyle
      : "cinematic_neon";
  const stylePreset = SERVER_VIDEO_STYLES[styleId];
  const styleLocked = opts?.styleLocked !== false;
  const palette = stylePreset.actorPalette;

  const isLightBg =
    stylePreset.background === "whiteboard" || stylePreset.background === "storybook_sky";
  const safeHexColor = (candidate: unknown, fallbackHex: string) => {
    const c =
      typeof candidate === "string" && HEX_COLOR_RE.test(candidate.trim())
        ? candidate.trim()
        : fallbackHex;
    if (
      styleLocked &&
      isLightBg &&
      (c.toLowerCase() === "#ffffff" || c.toLowerCase() === "#f8fafc")
    ) {
      return fallbackHex;
    }
    return c;
  };

  // 1. Build Canonical Character Bible so EVERY character stays visually identical across ALL scenes
  interface BibleItem {
    id: string;
    name: string;
    role: string;
    archetype: string;
    color: string;
    headStyle: string;
    outfit: string;
    strokeWidth: number;
    scale: number;
    glow: boolean;
    defaultExpression: string;
  }

  const rawCharacters = Array.isArray(raw.characters) ? raw.characters : [];
  const rawScenes = Array.isArray(raw.scenes) ? raw.scenes : [];
  const characterBible: BibleItem[] = [];
  const bibleById = new Map<string, BibleItem>();
  const bibleByName = new Map<string, BibleItem>();
  const outfitPref =
    opts?.outfitPreference && STICKMAN_ALLOWED_OUTFITS.has(opts.outfitPreference)
      ? opts.outfitPreference
      : "auto";
  const inferredTopicOutfit = inferCharacterOutfit(
    `${fallbackTitle} ${typeof raw.storyTitle === "string" ? raw.storyTitle : ""} ${
      typeof raw.summary === "string" ? raw.summary : ""
    }`
  );

  const registerBibleEntry = (entry: Record<string, unknown>, idx: number) => {
    const idRaw =
      typeof entry.id === "string" && entry.id.trim()
        ? entry.id.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 24)
        : `char_${idx + 1}`;
    const id = idRaw || `char_${idx + 1}`;
    const name =
      typeof entry.name === "string" && entry.name.trim()
        ? entry.name.trim().slice(0, 32)
        : `Character ${idx + 1}`;
    const role =
      typeof entry.role === "string" && STICKMAN_ALLOWED_ROLES.has(entry.role)
        ? entry.role
        : idx === 0
        ? "hero"
        : idx === 1
        ? "companion"
        : "npc";
    const color = safeHexColor(entry.color, palette[idx % palette.length]);
    const rawOutfit = typeof entry.outfit === "string" ? entry.outfit.trim() : "";
    const outfit =
      outfitPref !== "auto"
        ? outfitPref
        : rawOutfit && STICKMAN_ALLOWED_OUTFITS.has(rawOutfit)
        ? rawOutfit
        : inferredTopicOutfit;
    const headStyle =
      typeof entry.headStyle === "string" && STICKMAN_ALLOWED_HEADS.has(entry.headStyle)
        ? entry.headStyle
        : outfit !== "none"
        ? "classic"
        : idx === 0
        ? "ninja"
        : idx === 1
        ? "cap"
        : "classic";
    const strokeWidth = Math.round(clampNum(entry.strokeWidth, 6, 12, 9));
    const scale = Number(clampNum(entry.scale, 0.78, 1.25, idx === 0 ? 1.05 : 0.96).toFixed(2));
    const glow = styleLocked ? stylePreset.actorGlow : typeof entry.glow === "boolean" ? entry.glow : stylePreset.actorGlow;
    const defaultExpression =
      typeof entry.defaultExpression === "string" &&
      STICKMAN_ALLOWED_EXPRESSIONS.has(entry.defaultExpression)
        ? entry.defaultExpression
        : "determined";

    const uniqueId = bibleById.has(id) ? `${id}_${idx + 1}` : id;
    const rawArchetype = typeof entry.archetype === "string" ? entry.archetype.trim() : "";
    const nameArch = inferArchetypeServer(name, idx);
    const topicArch = inferArchetypeServer(
      `${name} ${fallbackTitle} ${typeof raw.summary === "string" ? raw.summary : ""}`,
      idx
    );
    let archetype =
      rawArchetype && STICKMAN_ALLOWED_ARCHETYPES.has(rawArchetype) && rawArchetype !== "standard"
        ? rawArchetype
        : idx === 0
        ? topicArch
        : nameArch;
    // Guarantee distinct visual silhouettes across the cast
    if (characterBible.some((c) => c.archetype === archetype)) {
      const varietyOrder = ["explorer", "scholar", "teacher", "journalist", "scientist", "engineer", "child", "elder"];
      const alt = varietyOrder.find((cand) => !characterBible.some((c) => c.archetype === cand));
      if (alt) archetype = alt;
    }
    const item: BibleItem = {
      id: uniqueId,
      name,
      role,
      archetype,
      color,
      headStyle,
      outfit,
      strokeWidth,
      scale,
      glow,
      defaultExpression,
    };
    characterBible.push(item);
    bibleById.set(uniqueId, item);
    bibleByName.set(name.toLowerCase(), item);
  };

  if (rawCharacters.length > 0) {
    rawCharacters.slice(0, 4).forEach((c, idx) => {
      if (c && typeof c === "object") {
        registerBibleEntry(c as Record<string, unknown>, idx);
      }
    });
  } else {
    // Derive canonical bible automatically from first appearances across scenes
    const seenNames = new Set<string>();
    for (const sItem of rawScenes) {
      if (characterBible.length >= 4) break;
      const s = (sItem && typeof sItem === "object" ? sItem : {}) as Record<string, unknown>;
      const sActors = Array.isArray(s.actors) ? s.actors : [];
      for (const aItem of sActors) {
        if (characterBible.length >= 4) break;
        const a = (aItem && typeof aItem === "object" ? aItem : {}) as Record<string, unknown>;
        const nm =
          typeof a.name === "string" && a.name.trim()
            ? a.name.trim().toLowerCase()
            : `actor_${characterBible.length + 1}`;
        if (!seenNames.has(nm)) {
          seenNames.add(nm);
          registerBibleEntry(a, characterBible.length);
        }
      }
    }
  }

  if (characterBible.length === 0) {
    registerBibleEntry({ id: "hero", name: opts?.outputLang === "ar" ? "البطل" : "Hero", role: "hero" }, 0);
  }

  const endPunct = (txt: string) => {
    const t = txt.trim();
    if (!t) return "";
    if (/[.!?؟…۔]$/.test(t)) return t;
    return `${t}.`;
  };

  // 2. Normalize every scene enforcing BOTH Character Bible & Visual Style Lock
  let prevSetting = "";
  let prevCamera = "";
  const scenes = rawScenes.slice(0, 16).map((item, idx) => {
    const s = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
    const rawFx = (s.fx && typeof s.fx === "object" ? s.fx : {}) as Record<string, unknown>;
    const rawActors = Array.isArray(s.actors) ? s.actors : [];
    const cleanedPreviewNarration = sanitizeTtsNarration(
      typeof s.narration === "string" && s.narration.trim()
        ? s.narration.trim().slice(0, 680)
        : "",
      opts?.outputLang ?? "ar"
    );
    const sceneEmotionHint =
      typeof s.emotion === "string" && STICKMAN_ALLOWED_EXPRESSIONS.has(s.emotion)
        ? s.emotion
        : "calm";
    const sceneTextHint = `${typeof s.headline === "string" ? s.headline : ""} ${cleanedPreviewNarration}`;
    const rawSettingEarly = typeof s.setting === "string" ? s.setting.trim() : "";
    const inferredSettingEarly =
      rawSettingEarly && rawSettingEarly !== "none" && STICKMAN_ALLOWED_SETTINGS.has(rawSettingEarly)
        ? rawSettingEarly
        : inferSceneSetting(sceneTextHint);

    const actors = (rawActors.length > 0 ? rawActors : [{}]).slice(0, 4).map((aItem, aIdx) => {
      const a = (aItem && typeof aItem === "object" ? aItem : {}) as Record<string, unknown>;
      const rawCid =
        typeof a.characterId === "string"
          ? a.characterId.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "")
          : "";
      const rawName = typeof a.name === "string" ? a.name.trim().toLowerCase() : "";

      // Match against canonical Character Bible (ID -> exact name -> partial name -> slot fallback)
      let matched =
        (rawCid ? bibleById.get(rawCid) : undefined) ??
        (rawName ? bibleByName.get(rawName) : undefined);
      if (!matched && rawName) {
        matched = characterBible.find(
          (c) => c.name.toLowerCase().includes(rawName) || rawName.includes(c.name.toLowerCase())
        );
      }
      if (!matched) {
        matched = characterBible[aIdx % characterBible.length];
      }

      // Script-synchronized action choreography (never let actors perform random unrelated moves)
      const scriptAction = inferActionServer(
        sceneTextHint,
        inferredSettingEarly,
        sceneEmotionHint,
        aIdx
      );
      const rawAct = typeof a.action === "string" ? a.action.trim() : "";
      let resolvedAction =
        rawAct && STICKMAN_ALLOWED_ACTIONS.has(rawAct) && rawAct !== "idle" && rawAct !== "walk"
          ? rawAct
          : scriptAction;
      if (opts?.journalistFormat) {
        if (aIdx === 0) {
          const anchorAllowed = new Set([
            "present",
            "interview",
            "talk",
            "sit_converse",
            "idle",
            "think",
            "point",
          ]);
          if (!anchorAllowed.has(resolvedAction)) {
            resolvedAction = opts.journalistFormat === "field_report" ? "interview" : "present";
          }
        } else if (aIdx === 1) {
          const guestAllowed = new Set([
            "sit_converse",
            "talk",
            "idle",
            "think",
            "point",
            "present",
            "wave",
          ]);
          if (!guestAllowed.has(resolvedAction)) {
            resolvedAction = "sit_converse";
          }
        }
      }

      // Purposeful, non-overlapping actor blocking matched to the chosen action
      const isTravel =
        !opts?.journalistFormat &&
        (resolvedAction === "walk" || resolvedAction === "run" || resolvedAction === "jump");
      const totalActors = Math.min(4, Math.max(1, rawActors.length));
      const baseSlotX =
        totalActors === 1
          ? 0.46
          : totalActors === 2
          ? aIdx === 0
            ? 0.34
            : 0.66
          : aIdx === 0
          ? 0.28
          : aIdx === 1
          ? 0.52
          : 0.74;
      const defaultStartX = isTravel ? (aIdx === 0 ? 0.24 : 0.74) : baseSlotX;
      const defaultEndX = isTravel ? (aIdx === 0 ? 0.56 : 0.48) : baseSlotX;
      const safeStartX = Number(clampNum(a.startX, 0.14, 0.86, defaultStartX).toFixed(2));
      const safeEndX =
        opts?.journalistFormat && aIdx === 0
          ? safeStartX
          : isTravel
          ? Number(clampNum(a.endX, 0.14, 0.86, defaultEndX).toFixed(2))
          : Number((safeStartX + (aIdx % 2 === 0 ? 0.02 : -0.02)).toFixed(2));
      const facingRight =
        totalActors >= 2 && !isTravel
          ? aIdx === 0
          : typeof a.facingRight === "boolean"
          ? a.facingRight
          : aIdx === 0;

      const actorArch =
        opts?.journalistFormat && aIdx === 0
          ? "journalist"
          : typeof a.archetype === "string" && STICKMAN_ALLOWED_ARCHETYPES.has(a.archetype)
          ? a.archetype
          : matched.archetype;

      const isJournalistAnchor = Boolean(opts?.journalistFormat && aIdx === 0);
      const safeAnchorStartX =
        isJournalistAnchor && !isTravel
          ? totalActors === 1
            ? 0.5
            : baseSlotX
          : isTravel
          ? safeStartX
          : defaultStartX;

      return {
        id: `story-a-${idx + 1}-${aIdx + 1}`,
        characterId: matched.id,
        name:
          opts?.journalistFormat && aIdx === 0 && opts.anchorName?.trim()
            ? opts.anchorName.trim().slice(0, 32)
            : opts?.journalistFormat && aIdx === 1 && opts.guestName?.trim()
            ? opts.guestName.trim().slice(0, 32)
            : matched.name,
        archetype: actorArch,
        color: matched.color,
        strokeWidth: matched.strokeWidth,
        scale: matched.scale,
        startX: safeAnchorStartX,
        endX: isTravel
          ? safeEndX
          : isJournalistAnchor
          ? safeAnchorStartX
          : Number((defaultStartX + (facingRight ? 0.02 : -0.02)).toFixed(2)),
        groundY: Number(clampNum(a.groundY, 0.66, 0.83, aIdx === 0 ? 0.78 : 0.76).toFixed(2)),
        facingRight,
        ...(isJournalistAnchor ? { faceCamera: true } : {}),
        action: resolvedAction,
        headStyle: matched.headStyle,
        outfit: matched.outfit,
        expression:
          typeof a.expression === "string" && STICKMAN_ALLOWED_EXPRESSIONS.has(a.expression)
            ? a.expression
            : matched.defaultExpression,
        glow: styleLocked ? stylePreset.actorGlow : matched.glow,
      };
    });

    const accentColor = styleLocked
      ? stylePreset.accentColor
      : safeHexColor(s.accentColor, stylePreset.accentColor);
    const cleanedRawNarration = sanitizeTtsNarration(
      typeof s.narration === "string" && s.narration.trim()
        ? s.narration.trim().slice(0, 680)
        : "",
      opts?.outputLang ?? "ar"
    );
    const rawNarration = cleanedRawNarration;

    const sceneText = `${typeof s.headline === "string" ? s.headline : ""} ${rawNarration}`;
    const rawSetting = typeof s.setting === "string" ? s.setting.trim() : "";
    const settingPref = opts?.settingPreference ?? "auto";
    let setting =
      rawSetting && rawSetting !== "none" && STICKMAN_ALLOWED_SETTINGS.has(rawSetting)
        ? rawSetting
        : inferSceneSetting(sceneText);
    if (settingPref === "home_mix") {
      if (setting !== "home_inside" && setting !== "home_outside") {
        setting = idx % 2 === 0 ? "home_inside" : "home_outside";
      }
    } else if (
      settingPref !== "auto" &&
      settingPref !== "none" &&
      STICKMAN_ALLOWED_SETTINGS.has(settingPref)
    ) {
      setting = settingPref;
    } else if (settingPref === "auto" && prevSetting && setting === prevSetting) {
      // Ensure consecutive scenes visually evolve like a professional Astra 6.3 storyboard
      const alts = SETTING_VARIETY_ALT[setting] ?? ["stage", "city", "lab", "home_outside"];
      setting = alts[idx % alts.length];
    }
    prevSetting = setting;

    const rawAtmo = typeof s.atmosphere === "string" ? s.atmosphere.trim() : "";
    const atmosphere =
      rawAtmo && rawAtmo !== "none" && STICKMAN_ALLOWED_ATMOSPHERES.has(rawAtmo)
        ? rawAtmo
        : inferSceneAtmosphere(sceneText, setting, styleId);

    const rawProps = Array.isArray(s.props) ? (s.props as Array<Record<string, unknown>>) : [];
    const safeProps = rawProps
      .map((p, pIdx) => {
        const kind = typeof p?.kind === "string" ? p.kind.trim() : "";
        if (!STICKMAN_ALLOWED_PROPS.has(kind)) return null;
        return {
          id: `prop-${idx + 1}-${pIdx + 1}-${Date.now()}`,
          kind,
          x: Number(clampNum(p.x, 0.08, 0.92, pIdx === 0 ? 0.16 : pIdx === 1 ? 0.84 : 0.72).toFixed(2)),
          y: Number(clampNum(p.y, 0.22, 0.82, pIdx === 2 ? 0.36 : 0.71).toFixed(2)),
          scale: Number(clampNum(p.scale, 0.55, 1.45, 0.92).toFixed(2)),
        };
      })
      .filter((x): x is { id: string; kind: string; x: number; y: number; scale: number } => Boolean(x))
      .slice(0, 4);
    let props =
      safeProps.length > 0
        ? safeProps
        : inferSceneProps(sceneText, setting).map((p, pIdx) => ({
            id: `prop-${idx + 1}-${pIdx + 1}-${Date.now()}`,
            ...p,
          }));

    const vehiclePref = opts?.vehiclePreference ?? "auto";
    if (vehiclePref === "none") {
      props = props.filter((p) => !STICKMAN_VEHICLE_PROPS.has(p.kind));
      if (props.length === 0) {
        props = [
          {
            id: `prop-${idx + 1}-fallback-${Date.now()}`,
            kind: setting === "mosque" ? "mosque_bld" : setting === "church" ? "church_bld" : setting === "temple" ? "temple_bld" : "lightbulb",
            x: 0.16,
            y: 0.72,
            scale: 0.92,
          },
        ];
      }
    } else if (vehiclePref === "any_vehicle" || STICKMAN_VEHICLE_PROPS.has(vehiclePref)) {
      const targetVeh =
        vehiclePref === "any_vehicle"
          ? setting === "ocean"
            ? "boat"
            : setting === "city"
            ? "sports_car"
            : "car"
          : vehiclePref;
      if (setting !== "home_inside" && !props.some((p) => p.kind === targetVeh)) {
        props = [
          {
            id: `prop-${idx + 1}-veh-${Date.now()}`,
            kind: targetVeh,
            x: 0.82,
            y: targetVeh === "airplane" ? 0.3 : 0.74,
            scale: 0.96,
          },
          ...props.slice(0, 2),
        ];
      }
    }

    const isPixarStyle = styleId === "pixar_3d";
    const resolvedRenderMode = resolveStickmanRenderMode(styleId);
    const pixarMood =
      opts?.pixarMood && PIXAR_ALLOWED_MOODS.has(opts.pixarMood)
        ? opts.pixarMood
        : "golden_toybox";
    const isCinematicStyle =
      styleId === "cinematic_neon" || styleId === "cyber_action" || styleId === "sunset_cinema" || isPixarStyle;
    const isCleanEdu = styleId === "whiteboard_edu" || styleId === "chalkboard_class";

    const sceneEmotion =
      typeof s.emotion === "string" && STICKMAN_ALLOWED_EXPRESSIONS.has(s.emotion)
        ? s.emotion
        : actors[0]?.expression ?? "calm";

    const sceneHeadline =
      typeof s.headline === "string" && s.headline.trim()
        ? s.headline.trim().slice(0, 68)
        : `Scene ${idx + 1}`;
    const cleanNarration = endPunct(rawNarration);
    const isOutAr = (opts?.outputLang ?? "ar") === "ar";
    const sceneTextAll = `${sceneHeadline} ${cleanNarration} ${fallbackTitle}`;
    const autoPeople = detectMentionedPeopleServer(sceneTextAll, isOutAr, 2);
    const autoDomain = detectDomainObjectsServer(`${sceneHeadline} ${cleanNarration}`, isOutAr, 3);
    const rawStoryObjs: Array<Record<string, unknown>> = [];
    const seenObjKey = new Set<string>();
    const pushUniqueObj = (obj: Record<string, unknown>) => {
      const k = String(obj.itemId || obj.label || obj.id || "").trim().toLowerCase();
      if (!k || seenObjKey.has(k)) return;
      seenObjKey.add(k);
      rawStoryObjs.push(obj);
    };
    autoPeople.forEach((o) => pushUniqueObj(o as unknown as Record<string, unknown>));
    autoDomain.forEach((o) => pushUniqueObj(o as unknown as Record<string, unknown>));
    if (rawStoryObjs.length < 2) {
      const synthSpec = composeProceduralOpusIcon(
        sceneHeadline || fallbackTitle,
        isOutAr,
        idx
      );
      pushUniqueObj({
        id: `auto-icon-${idx + 1}`,
        label: isOutAr ? synthSpec.nameAr : synthSpec.nameEn,
        subtitle: synthSpec.concept,
        icon: "sparkles",
        role: rawStoryObjs.length === 0 ? "focal" : "accent",
        appearAtNorm: Number(Math.min(0.55, 0.1 + rawStoryObjs.length * 0.16).toFixed(2)),
        visualKind: "custom_icon",
        customIconSpec: synthSpec,
      });
    }
    const storyObjects = rawStoryObjs.slice(0, 4).map((o, oIdx) => ({
      ...o,
      appearAtNorm:
        typeof o.appearAtNorm === "number"
          ? o.appearAtNorm
          : Number(Math.min(0.58, 0.08 + oIdx * 0.16).toFixed(2)),
    }));

    const cleanedJsonSafeNarration = cleanNarration
      .replace(/["'“”«»]?\s*[,،]\s*["'“”]?dialog(?:ue)?["'“”]?\s*:[\s\S]*$/i, "")
      .replace(/["'“”«»]?\s*[,،]\s*["'“”]?(?:emotion|setting|speaker|headline|durationSec|narration)["'“”]?\s*:[\s\S]*$/i, "")
      .replace(/["'“”]+\s*$/g, "")
      .trim();

    return {
      id: `scene-${idx + 1}-${Date.now()}`,
      sceneNumber: idx + 1,
      headline: sceneHeadline,
      narration: cleanedJsonSafeNarration || cleanNarration,
      ...(typeof s.speaker === "string" && s.speaker.trim()
        ? { speaker: s.speaker.trim().slice(0, 28) }
        : {}),
      ...(typeof s.dialogue === "string" && s.dialogue.trim()
        ? { dialogue: sanitizeTtsNarration(s.dialogue.trim().slice(0, 120), opts?.outputLang ?? "ar") }
        : {}),
      emotion: sceneEmotion,
      durationSec: Number(clampNum(s.durationSec, 3.0, 24.0, 5.5).toFixed(1)),
      background: styleLocked
        ? stylePreset.background
        : typeof s.background === "string" && STICKMAN_ALLOWED_BACKGROUNDS.has(s.background)
        ? s.background
        : stylePreset.background,
      setting,
      atmosphere,
      props,
      storyObjects,
      cameraMove: (() => {
        const rawCam =
          typeof s.cameraMove === "string" && STICKMAN_ALLOWED_CAMERAS.has(s.cameraMove)
            ? s.cameraMove
            : ASTRA_CAMERA_ROTATION[idx % ASTRA_CAMERA_ROTATION.length];
        const chosenCam =
          prevCamera && rawCam === prevCamera
            ? ASTRA_CAMERA_ROTATION[(idx + 1) % ASTRA_CAMERA_ROTATION.length]
            : rawCam;
        prevCamera = chosenCam;
        return chosenCam;
      })(),
      accentColor,
      renderMode: resolvedRenderMode,
      pixarMood: isPixarStyle ? pixarMood : undefined,
      fx: {
        speedLines: styleLocked && !stylePreset.allowSpeedLines ? false : Boolean(rawFx.speedLines),
        shockwave: Boolean(rawFx.shockwave),
        slashArc: Boolean(rawFx.slashArc),
        particles: styleLocked && !stylePreset.allowParticles ? false : Boolean(rawFx.particles),
        platforms: Boolean(rawFx.platforms),
        onionSkin:
          isPixarStyle ||
          styleId === "pixar_2d" ||
          styleId === "ghibli" ||
          styleId === "lego" ||
          EXTENDED_SERVER_STYLE_MAP.has(styleId)
            ? false
            : Boolean(rawFx.onionSkin),
        godRays:
          isPixarStyle
            ? true
            : typeof rawFx.godRays === "boolean"
            ? isCleanEdu
              ? false
              : rawFx.godRays
            : styleId === "sunset_cinema" || styleId === "kids_playful" || setting === "village" || setting === "forest",
        bokeh:
          isPixarStyle
            ? true
            : typeof rawFx.bokeh === "boolean"
            ? isCleanEdu
              ? false
              : rawFx.bokeh
            : isCinematicStyle,
        energyAura:
          typeof rawFx.energyAura === "boolean"
            ? rawFx.energyAura
            : styleId === "cinematic_neon" || styleId === "cyber_action",
        lensFlare:
          isPixarStyle
            ? true
            : typeof rawFx.lensFlare === "boolean"
            ? isCleanEdu
              ? false
              : rawFx.lensFlare
            : styleId === "sunset_cinema" && (idx === 0 || idx === rawScenes.length - 1),
        vignette:
          typeof rawFx.vignette === "boolean"
            ? isCleanEdu
              ? false
              : rawFx.vignette
            : isCinematicStyle,
        cinematicBars:
          typeof rawFx.cinematicBars === "boolean"
            ? isCleanEdu
              ? false
              : rawFx.cinematicBars
            : isCinematicStyle && rawScenes.length >= 3,
      },
      textAnimation: styleLocked
        ? stylePreset.textAnimation
        : typeof s.textAnimation === "string" && STICKMAN_ALLOWED_TEXT_ANIMS.has(s.textAnimation)
        ? s.textAnimation
        : stylePreset.textAnimation,
      textPosition: styleLocked
        ? stylePreset.textPosition
        : typeof s.textPosition === "string" && STICKMAN_ALLOWED_TEXT_POS.has(s.textPosition)
        ? s.textPosition
        : "top",
      actors,
    };
  });

  const resolvedPixarMood =
    opts?.pixarMood && PIXAR_ALLOWED_MOODS.has(opts.pixarMood) ? opts.pixarMood : "golden_toybox";

  const rawTitleStr =
    typeof raw.storyTitle === "string" && raw.storyTitle.trim()
      ? stripSourceMetadataAndUrls(raw.storyTitle.trim()).slice(0, 96)
      : "";
  const rawSummaryStr =
    typeof raw.summary === "string" && raw.summary.trim()
      ? stripSourceMetadataAndUrls(raw.summary.trim()).slice(0, 480)
      : "";
  const cleanFallbackTitle =
    stripSourceMetadataAndUrls(fallbackTitle).slice(0, 96) ||
    (opts?.outputLang === "ar" ? "قصة مصورة" : "Animated Story");

  return {
    storyTitle: rawTitleStr || cleanFallbackTitle,
    summary: rawSummaryStr,
    sourceSummary,
    aspect,
    scriptType: normalizeScriptType(opts?.scriptType),
    targetDurationSec: opts?.targetDurationSec,
    videoStyle: styleId,
    renderMode: resolveStickmanRenderMode(styleId),
    pixarMood: styleId === "pixar_3d" ? resolvedPixarMood : undefined,
    styleLocked,
    characterBible,
    scenes,
  };
}

app.post("/api/stickman/generate-story", async (req, res) => {
  try {
    const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<
      string,
      unknown
    >;
    const explicitSourceType =
      body.sourceType === "youtube" ||
      body.sourceType === "pdf" ||
      body.sourceType === "file_url" ||
      body.sourceType === "paste" ||
      body.sourceType === "topic"
        ? body.sourceType
        : null;
    const rawTopicCheck = typeof body.topic === "string" ? body.topic.trim() : "";
    const sourceType =
      explicitSourceType && !(explicitSourceType === "topic" && !rawTopicCheck)
        ? explicitSourceType
        : typeof body.youtubeUrl === "string" && body.youtubeUrl.trim()
        ? "youtube"
        : typeof body.pdfBase64 === "string" && body.pdfBase64.trim()
        ? "pdf"
        : typeof body.fileUrl === "string" && body.fileUrl.trim()
        ? "file_url"
        : typeof body.pastedText === "string" && body.pastedText.trim()
        ? "paste"
        : "topic";
    const lang = body.lang === "en" ? "en" : "ar";
    const ALLOWED_OUTPUT_LANGS = new Set(["ar", "en", "fr", "es", "tr", "de"]);
    const outputLang =
      typeof body.outputLang === "string" && ALLOWED_OUTPUT_LANGS.has(body.outputLang)
        ? body.outputLang
        : lang;
    const scriptType = normalizeScriptType(body.scriptType);
    const scriptSpec = SCRIPT_TYPE_SPECS[scriptType];
    const ALLOWED_JOURNALIST_FORMATS: Record<string, string> = {
      news_desk: "NEWS ANCHOR DESK: Formal TV news bulletin presented by the anchor from a broadcast studio desk. Crisp headlines, objective facts, opening lead, context, and closing sign-off.",
      interview: "1-ON-1 BROADCAST INTERVIEW: Structured dialogue between the journalist host (asking insightful questions with a microphone) and an expert guest (answering clearly across scenes).",
      field_report: "LIVE FIELD REPORT: Energetic on-location reporter speaking live from the heart of the event, describing eyewitness details, context, and signing off back to the studio.",
      press_conference: "PRESS CONFERENCE: Official briefing from a podium with microphones followed by journalist questions and concise official answers.",
      live_audience: "LIVE AUDIENCE SHOW: Engaging talk-show episode hosted in front of a lively studio audience, combining warm host commentary, guest perspective, and audience-facing takeaways.",
      documentary: "DOCUMENTARY PRESENTER: Calm, authoritative, cinematic documentary narration structured into clear historical/factual chapters with evocative transitions.",
    };
    const journalistFormat =
      typeof body.journalistFormat === "string" && ALLOWED_JOURNALIST_FORMATS[body.journalistFormat]
        ? body.journalistFormat
        : undefined;
    const anchorName = typeof body.anchorName === "string" ? body.anchorName.trim().slice(0, 32) : "";
    const guestName = typeof body.guestName === "string" ? body.guestName.trim().slice(0, 32) : "";
    const tone =
      body.tone === "educational" ||
      body.tone === "comedy" ||
      body.tone === "dramatic" ||
      body.tone === "kids"
        ? body.tone
        : "cinematic";
    const aspect =
      typeof body.aspect === "string" && STICKMAN_ALLOWED_ASPECTS.has(body.aspect)
        ? body.aspect
        : "16:9";
    const videoStyle =
      typeof body.videoStyle === "string" && SERVER_VIDEO_STYLES[body.videoStyle]
        ? body.videoStyle
        : "cinematic_neon";
    const pixarMood =
      typeof body.pixarMood === "string" && PIXAR_ALLOWED_MOODS.has(body.pixarMood)
        ? body.pixarMood
        : "golden_toybox";
    const styleLocked = body.styleLocked !== false;
    const outfitPreference =
      typeof body.outfitPreference === "string" && STICKMAN_ALLOWED_OUTFITS.has(body.outfitPreference)
        ? body.outfitPreference
        : "auto";
    const settingPreference =
      typeof body.settingPreference === "string" &&
      (body.settingPreference === "home_mix" || STICKMAN_ALLOWED_SETTINGS.has(body.settingPreference))
        ? body.settingPreference
        : "auto";
    const vehiclePreference =
      typeof body.vehiclePreference === "string" &&
      (body.vehiclePreference === "none" ||
        body.vehiclePreference === "any_vehicle" ||
        STICKMAN_VEHICLE_PROPS.has(body.vehiclePreference))
        ? body.vehiclePreference
        : "auto";
    const voiceId = typeof body.voiceId === "string" ? body.voiceId.trim().slice(0, 64) : undefined;
    const targetDurationSec = Math.round(clampNum(body.targetDurationSec, 15, 240, 45));
    const recommendedScenes = Math.round(clampNum(Math.round(targetDurationSec / 8.5), 3, 14, 5));
    const sceneCount =
      body.sceneCount && Number.isFinite(Number(body.sceneCount)) && Number(body.sceneCount) >= 3
        ? Math.round(clampNum(body.sceneCount, 3, 14, recommendedScenes))
        : recommendedScenes;
    const avgSecPerScene = Number((targetDurationSec / sceneCount).toFixed(1));
    const wordsPerSec = outputLang === "ar" ? 2.0 : 2.35;
    const targetWordsPerScene = Math.max(8, Math.round(avgSecPerScene * wordsPerSec));
    const styleCfg = SERVER_VIDEO_STYLES[videoStyle];
    const topic = typeof body.topic === "string" ? body.topic.trim().slice(0, 300) : "";
    const pastedText =
      typeof body.pastedText === "string" ? body.pastedText.trim().slice(0, 24000) : "";
    const youtubeUrl =
      typeof body.youtubeUrl === "string" ? body.youtubeUrl.trim().slice(0, 400) : "";
    const fileUrl =
      typeof body.fileUrl === "string" ? body.fileUrl.trim().slice(0, 800) : "";
    const pdfNameRaw =
      typeof body.pdfName === "string" ? path.basename(body.pdfName).slice(0, 120) : "document.pdf";
    const pdfBase64Raw = typeof body.pdfBase64 === "string" ? body.pdfBase64.trim() : "";

    let sourcePromptContext = "";
    let sourceSummary = "";
    let fallbackContentText = "";
    let fallbackTitleText = "";
    let pdfDocumentBlock: { type: "document"; mime_type: "application/pdf"; data: string } | null =
      null;

    if (sourceType === "topic") {
      if (!topic) {
        res.status(400).json({
          error:
            lang === "ar"
              ? "يرجى كتابة موضوع أو عنوان القصة أولاً."
              : "Please enter a story topic or title first.",
        });
        return;
      }
      const research = await fetchTopicResearchBrief(topic, outputLang);
      const researchText = research?.brief || "";
      sourcePromptContext = [
        `SOURCE TYPE: Topic with verified factual research notes.`,
        `TOPIC: ${topic}`,
        research
          ? `REFERENCE ARTICLE TITLE: ${research.title}\nVERIFIED FACTS & DETAILS (USE THESE CONCRETE DATES, NAMES, PLACES, NUMBERS, AND MECHANISMS — DO NOT WRITE GENERIC FILLER!):\n${researchText}`
          : `NOTE: Expand thoroughly with concrete real-world facts, names, dates, numbers, examples, and mechanisms specific to "${topic}". NEVER write generic filler.`,
      ].join("\n\n");
      sourceSummary = research
        ? lang === "ar"
          ? `موضوع موثّق: ${topic} (${research.title})`
          : `Researched topic: ${topic} (${research.title})`
        : lang === "ar"
        ? `موضوع مخصص: ${topic}`
        : `Topic: ${topic}`;
      fallbackTitleText = topic;
      fallbackContentText = research
        ? research.facts.map((f) => (f.section ? `[${f.section}] ${f.sentence}` : f.sentence)).join("\n")
        : topic;
    } else if (sourceType === "youtube") {
      const targetYtUrl = youtubeUrl || (extractYoutubeVideoId(topic) ? topic : "");
      const videoId = extractYoutubeVideoId(targetYtUrl);
      if (!videoId) {
        res.status(400).json({
          error:
            lang === "ar"
              ? "رابط فيديو يوتيوب غير صالح. استخدم رابط youtube.com أو youtu.be."
              : "Invalid YouTube URL. Please provide a valid youtube.com or youtu.be link.",
        });
        return;
      }
      const [meta, rich] = await Promise.all([
        fetchYoutubeOembed(videoId),
        fetchYoutubeRichDetails(videoId, outputLang),
      ]);
      const cleanUserTopic = topic && !extractYoutubeVideoId(topic) && topic !== targetYtUrl ? topic : "";
      const videoTitle = rich.title || meta?.title || cleanUserTopic || "";
      const channelAuthor = rich.author || meta?.authorName || "";

      if (!videoTitle && !pastedText && !rich.transcript && !rich.description) {
        res.status(422).json({
          error:
            lang === "ar"
              ? "تعذر قراءة هذا الفيديو (قد يكون خاصاً أو محذوفاً أو مقيداً). يرجى التأكد من الرابط أو لصق عنوان/نص الفيديو مباشرة."
              : "Could not read this YouTube video (it may be private, deleted, or unavailable). Please check the URL or paste the video title/transcript directly.",
        });
        return;
      }

      const effectiveTitle = videoTitle || (lang === "ar" ? "فيديو يوتيوب" : "YouTube Video");
      const authorPart = channelAuthor ? ` by ${channelAuthor}` : "";
      const cleanedYtDesc = rich.description
        .replace(/https?:\/\/\S+/gi, " ")
        .replace(/\s+/g, " ")
        .trim();

      // If YouTube had no transcript and only a short description, enrich with verified factual research about the video title!
      const ytResearch =
        !pastedText && rich.transcript.length < 180 && cleanedYtDesc.length < 220 && videoTitle
          ? await fetchTopicResearchBrief(videoTitle, outputLang)
          : null;

      // Smartly sample long transcripts (start + middle + end, ~4,200 chars) so LLMs respond fast with full-video coverage!
      const compactTranscript = (() => {
        const t = rich.transcript.trim();
        if (t.length <= 4200) return t;
        const part = 1350;
        const midStart = Math.max(0, Math.floor((t.length - part) / 2));
        return `${t.slice(0, part)} ... ${t.slice(midStart, midStart + part)} ... ${t.slice(-part)}`;
      })();

      sourcePromptContext = [
        `SOURCE TYPE: YouTube Video`,
        `VIDEO TITLE: ${effectiveTitle}${authorPart}`,
        rich.keywords.length > 0 ? `VIDEO KEYWORDS: ${rich.keywords.join(", ")}` : "",
        cleanUserTopic ? `USER FOCUS / ANGLE: ${cleanUserTopic}` : "",
        cleanedYtDesc ? `VIDEO DESCRIPTION:\n${cleanedYtDesc.slice(0, 1600)}` : "",
        pastedText
          ? `USER-PROVIDED TRANSCRIPT OR NOTES:\n${pastedText.slice(0, 4800)}`
          : compactTranscript
          ? `EXTRACTED VIDEO TRANSCRIPT (${rich.transcriptLang || "auto"}):\n${compactTranscript}`
          : ytResearch
          ? `RELATED FACTUAL RESEARCH ABOUT "${ytResearch.title}":\n${ytResearch.brief}`
          : "NOTE: Expand faithfully on the exact video topic, title, channel context, and keywords above with concrete details — NEVER repeat the video title or write generic filler.",
      ]
        .filter(Boolean)
        .join("\n\n");

      const readBadgeAr =
        rich.transcript.length >= 40
          ? " • تمت قراءة النص الكامل"
          : cleanedYtDesc.length >= 40
          ? " • تمت قراءة الوصف"
          : ytResearch
          ? " • مدعوم بمعلومات موثّقة"
          : "";
      const readBadgeEn =
        rich.transcript.length >= 40
          ? " • transcript read"
          : cleanedYtDesc.length >= 40
          ? " • description read"
          : ytResearch
          ? " • enriched with facts"
          : "";
      sourceSummary =
        lang === "ar"
          ? `يوتيوب: ${effectiveTitle}${channelAuthor ? ` (${channelAuthor})` : ""}${readBadgeAr}`
          : `YouTube: ${effectiveTitle}${channelAuthor ? ` (${channelAuthor})` : ""}${readBadgeEn}`;

      fallbackTitleText = cleanUserTopic || effectiveTitle;
      fallbackContentText = [
        pastedText,
        rich.transcript,
        cleanedYtDesc,
        ytResearch
          ? ytResearch.facts.map((f) => (f.section ? `[${f.section}] ${f.sentence}` : f.sentence)).join("\n")
          : "",
      ]
        .filter(Boolean)
        .join("\n");
    } else if (sourceType === "file_url") {
      const targetFileUrl = fileUrl || topic;
      if (!targetFileUrl) {
        res.status(400).json({
          error:
            lang === "ar"
              ? "يرجى إدخال رابط الملف أو المقال الخارجي أولاً."
              : "Please enter an external file or article URL first.",
        });
        return;
      }
      try {
        const fetched = await fetchExternalDocumentContent(targetFileUrl);
        const cleanUserTopic = topic && topic !== targetFileUrl && !/^https?:\/\//i.test(topic) ? topic : "";
        if (fetched.kind === "pdf" && fetched.pdfBase64) {
          if (!process.env.GEMINI_API_KEY) {
            res.status(503).json({
              error:
                lang === "ar"
                  ? "قراءة ملفات PDF من الروابط تتطلب تفعيل GEMINI_API_KEY، أو يمكنك استخدام رابط مقال / Google Docs / TXT."
                  : "Reading PDF links requires GEMINI_API_KEY on the server, or link an HTML article / Google Doc / TXT file.",
            });
            return;
          }
          pdfDocumentBlock = {
            type: "document",
            mime_type: "application/pdf",
            data: fetched.pdfBase64,
          };
          sourcePromptContext = [
            `SOURCE TYPE: External PDF URL (${fetched.filename})`,
            cleanUserTopic ? `USER ANGLE / FOCUS: ${cleanUserTopic}` : "",
            `Read the fetched PDF carefully and convert its key facts and narrative into a structured broadcast storyboard.`,
          ]
            .filter(Boolean)
            .join("\n");
          sourceSummary =
            lang === "ar" ? `رابط PDF: ${fetched.filename}` : `PDF Link: ${fetched.filename}`;
          fallbackTitleText = cleanUserTopic;
          fallbackContentText = cleanUserTopic;
        } else {
          const cleanDocText = (fetched.text || "").trim();
          sourcePromptContext = [
            `SOURCE TYPE: External File / Web Article Link`,
            fetched.title ? `SOURCE TITLE: ${fetched.title}` : `FILE: ${fetched.filename}`,
            cleanUserTopic ? `USER ANGLE / FOCUS: ${cleanUserTopic}` : "",
            `EXTRACTED CONTENT:\n${cleanDocText}`,
          ]
            .filter(Boolean)
            .join("\n");
          sourceSummary =
            lang === "ar"
              ? `رابط خارجي: ${fetched.title || fetched.filename}`
              : `External Link: ${fetched.title || fetched.filename}`;
          fallbackTitleText = cleanUserTopic || fetched.title || "";
          fallbackContentText = [cleanDocText, cleanUserTopic, fetched.title].filter(Boolean).join("\n");
        }
      } catch (fetchErr) {
        const msg = fetchErr instanceof Error ? fetchErr.message : String(fetchErr);
        res.status(400).json({ error: msg });
        return;
      }
    } else if (sourceType === "pdf") {
      const cleanedBase64 = pdfBase64Raw
        .replace(/^data:[^;]+;base64,/i, "")
        .trim();
      if (!cleanedBase64 || cleanedBase64.length < 8) {
        res.status(400).json({
          error:
            lang === "ar"
              ? "يرجى رفع ملف صالح (PDF أو DOCX أو TXT) أولاً."
              : "Please upload a valid file (PDF, DOCX, TXT, MD, or SRT) first.",
        });
        return;
      }
      const decodedBytes = Buffer.from(cleanedBase64, "base64");
      const MAX_PDF_BYTES = 10 * 1024 * 1024;
      if (decodedBytes.length === 0 || decodedBytes.length > MAX_PDF_BYTES) {
        res.status(400).json({
          error:
            lang === "ar"
              ? "حجم الملف يتجاوز الحد المسموح (10 ميجابايت)."
              : "Uploaded file exceeds the 10 MB size limit.",
        });
        return;
      }
      const pdfHeader = decodedBytes.subarray(0, 5).toString("ascii");
      const lowerName = pdfNameRaw.toLowerCase();
      if (pdfHeader === "%PDF-") {
        if (!process.env.GEMINI_API_KEY) {
          res.status(503).json({
            error:
              lang === "ar"
                ? "قراءة ملفات PDF مباشرة تتطلب تفعيل GEMINI_API_KEY على الخادم، أو يمكنك رفع ملف TXT / DOCX أو استخدام «لصق نص»."
                : "Direct PDF reading requires GEMINI_API_KEY on the server. You can also upload TXT / DOCX or paste text.",
          });
          return;
        }
        pdfDocumentBlock = {
          type: "document",
          mime_type: "application/pdf",
          data: cleanedBase64,
        };
        sourcePromptContext = [
          `SOURCE TYPE: Attached PDF document (${pdfNameRaw}).`,
          topic ? `USER ANGLE / INSTRUCTION: ${topic}` : "",
          `Read the attached PDF carefully and transform its key story, facts, or report into an engaging animated broadcast storyboard.`,
        ]
          .filter(Boolean)
          .join("\n");
        sourceSummary = lang === "ar" ? `ملف PDF: ${pdfNameRaw}` : `PDF: ${pdfNameRaw}`;
        fallbackTitleText = topic || "";
        fallbackContentText = topic || "";
      } else if (lowerName.endsWith(".docx") || (decodedBytes[0] === 0x50 && decodedBytes[1] === 0x4b)) {
        const docxText = await extractDocxText(decodedBytes);
        if (!docxText) {
          res.status(400).json({
            error: lang === "ar" ? "تعذر قراءة محتوى ملف DOCX." : "Could not read DOCX file contents.",
          });
          return;
        }
        sourcePromptContext = [
          `SOURCE TYPE: Uploaded DOCX document (${pdfNameRaw}).`,
          topic ? `USER ANGLE / INSTRUCTION: ${topic}` : "",
          `CONTENT:\n${docxText}`,
        ]
          .filter(Boolean)
          .join("\n");
        sourceSummary = lang === "ar" ? `ملف وورد: ${pdfNameRaw}` : `DOCX: ${pdfNameRaw}`;
        fallbackTitleText = topic || "";
        fallbackContentText = docxText;
      } else {
        const plainText = decodedBytes.toString("utf8").replace(/\s+/g, " ").trim().slice(0, 24000);
        if (!plainText) {
          res.status(400).json({
            error: lang === "ar" ? "الملف المرفوع فارغ أو غير مدعوم." : "Uploaded file is empty or unsupported.",
          });
          return;
        }
        sourcePromptContext = [
          `SOURCE TYPE: Uploaded Text/Script file (${pdfNameRaw}).`,
          topic ? `USER ANGLE / INSTRUCTION: ${topic}` : "",
          `CONTENT:\n${plainText}`,
        ]
          .filter(Boolean)
          .join("\n");
        sourceSummary = lang === "ar" ? `ملف نصي: ${pdfNameRaw}` : `File: ${pdfNameRaw}`;
        fallbackTitleText = topic || "";
        fallbackContentText = plainText;
      }
    } else {
      const effectivePaste = pastedText || topic;
      if (!effectivePaste) {
        res.status(400).json({
          error:
            lang === "ar"
              ? "يرجى لصق النص أو المقال أولاً."
              : "Please paste source text first.",
        });
        return;
      }
      sourcePromptContext = [
        `SOURCE TYPE: Pasted external text / script / article.`,
        topic && topic !== effectivePaste ? `TITLE / FOCUS: ${topic}` : "",
        `CONTENT:\n${effectivePaste}`,
      ]
        .filter(Boolean)
        .join("\n");
      sourceSummary =
        lang === "ar"
          ? `نص ملصق (${effectivePaste.length} حرف)`
          : `Pasted text (${effectivePaste.length} chars)`;
      fallbackTitleText = topic && topic !== effectivePaste ? topic : "";
      fallbackContentText = effectivePaste;
    }

    const storySchema: Record<string, unknown> = {
      type: "object",
      properties: {
        storyTitle: { type: "string" },
        summary: { type: "string" },
        aspect: { type: "string", enum: ["16:9", "9:16", "1:1"] },
        characters: {
          type: "array",
          items: {
            type: "object",
            properties: {
              id: { type: "string" },
              name: { type: "string" },
              role: { type: "string", enum: ["hero", "companion", "rival", "mentor", "npc"] },
              archetype: {
                type: "string",
                enum: [
                  "standard",
                  "scientist",
                  "doctor",
                  "scholar",
                  "engineer",
                  "teacher",
                  "journalist",
                  "explorer",
                  "athlete",
                  "royal",
                  "elder",
                  "child",
                  "robot_unit",
                  "chef",
                  "farmer",
                ],
              },
              color: { type: "string" },
              headStyle: { type: "string", enum: ["classic", "visor", "ninja", "cap", "crown"] },
              outfit: { type: "string", enum: ["none", "gulf", "european", "chinese", "african"] },
              strokeWidth: { type: "number" },
              scale: { type: "number" },
              glow: { type: "boolean" },
              defaultExpression: {
                type: "string",
                enum: [
                  "happy",
                  "excited",
                  "sad",
                  "scared",
                  "angry",
                  "surprised",
                  "determined",
                  "curious",
                  "calm",
                ],
              },
            },
            required: ["id", "name", "role", "color", "headStyle", "outfit", "glow"],
          },
        },
        scenes: {
          type: "array",
          items: {
            type: "object",
            properties: {
              sceneNumber: { type: "integer" },
              headline: { type: "string" },
              narration: { type: "string" },
              emotion: {
                type: "string",
                enum: [
                  "happy",
                  "excited",
                  "sad",
                  "scared",
                  "angry",
                  "surprised",
                  "determined",
                  "curious",
                  "calm",
                ],
              },
              durationSec: { type: "number" },
              background: {
                type: "string",
                enum: [
                  "dark_neon",
                  "whiteboard",
                  "chalkboard",
                  "sunset",
                  "cyber_grid",
                  "storybook_sky",
                  "green_screen",
                ],
              },
              setting: {
                type: "string",
                enum: [
                  "home_inside",
                  "home_outside",
                  "mosque",
                  "church",
                  "temple",
                  "village",
                  "city",
                  "forest",
                  "desert",
                  "mountain",
                  "ocean",
                  "space",
                  "lab",
                  "classroom",
                  "stage",
                  "none",
                ],
              },
              atmosphere: {
                type: "string",
                enum: [
                  "none",
                  "fireflies",
                  "sparks",
                  "dust",
                  "rain",
                  "snow",
                  "stars",
                  "confetti",
                ],
              },
              props: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    kind: {
                      type: "string",
                      enum: [
                        "car",
                        "sports_car",
                        "suv",
                        "bus",
                        "train",
                        "airplane",
                        "bicycle",
                        "truck",
                        "boat",
                        "mosque_bld",
                        "church_bld",
                        "temple_bld",
                        "house",
                        "solar_lamp",
                        "lightbulb",
                        "sun_panel",
                        "battery",
                        "robot",
                        "rocket",
                        "planet",
                        "laptop",
                        "server",
                        "book",
                        "chart",
                        "gear",
                        "trophy",
                        "treasure",
                        "tree",
                        "palm",
                        "cactus",
                        "sword",
                        "shield",
                        "heart",
                        "idea_spark",
                        "hourglass",
                        "key",
                        "campfire",
                        "flag",
                      ],
                    },
                    x: { type: "number" },
                    y: { type: "number" },
                    scale: { type: "number" },
                  },
                  required: ["kind", "x", "y", "scale"],
                },
              },
              cameraMove: {
                type: "string",
                enum: [
                  "static",
                  "zoom_in",
                  "dolly_out",
                  "pan_lr",
                  "drift_up",
                  "orbit_sway",
                  "whip_pan",
                  "dramatic_tilt",
                  "shake",
                  "follow",
                ],
              },
              accentColor: { type: "string" },
              textAnimation: {
                type: "string",
                enum: ["slide_up", "pop_bounce", "typewriter", "neon_glitch"],
              },
              textPosition: { type: "string", enum: ["top", "center", "bottom"] },
              fx: {
                type: "object",
                properties: {
                  speedLines: { type: "boolean" },
                  shockwave: { type: "boolean" },
                  slashArc: { type: "boolean" },
                  particles: { type: "boolean" },
                  platforms: { type: "boolean" },
                  onionSkin: { type: "boolean" },
                  godRays: { type: "boolean" },
                  bokeh: { type: "boolean" },
                  energyAura: { type: "boolean" },
                  lensFlare: { type: "boolean" },
                  vignette: { type: "boolean" },
                  cinematicBars: { type: "boolean" },
                },
                required: [
                  "speedLines",
                  "shockwave",
                  "slashArc",
                  "particles",
                  "platforms",
                  "onionSkin",
                ],
              },
              actors: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    characterId: { type: "string" },
                    name: { type: "string" },
                    startX: { type: "number" },
                    endX: { type: "number" },
                    groundY: { type: "number" },
                    facingRight: { type: "boolean" },
                    action: {
                      type: "string",
                      enum: [
                        "idle",
                        "walk",
                        "run",
                        "jump",
                        "wave",
                        "kick",
                        "hero_landing",
                        "dance",
                        "talk",
                        "look_around",
                        "point",
                        "think",
                        "sad_slump",
                        "scared_recoil",
                        "celebrate",
                        "present",
                        "read_study",
                        "type_work",
                        "examine",
                        "interview",
                        "pray_reflect",
                        "climb_reach",
                        "shield_guard",
                        "sit_converse",
                        "bow_greet",
                        "drive_steer",
                      ],
                    },
                    expression: {
                      type: "string",
                      enum: [
                        "happy",
                        "excited",
                        "sad",
                        "scared",
                        "angry",
                        "surprised",
                        "determined",
                        "curious",
                        "calm",
                      ],
                    },
                  },
                  required: [
                    "characterId",
                    "name",
                    "startX",
                    "endX",
                    "groundY",
                    "facingRight",
                    "action",
                    "expression",
                  ],
                },
              },
            },
            required: [
              "sceneNumber",
              "headline",
              "narration",
              "emotion",
              "durationSec",
              "background",
              "setting",
              "atmosphere",
              "props",
              "cameraMove",
              "accentColor",
              "textAnimation",
              "textPosition",
              "fx",
              "actors",
            ],
          },
        },
      },
      required: ["storyTitle", "summary", "aspect", "characters", "scenes"],
    };

    const OUTPUT_LANG_NAMES: Record<string, string> = {
      ar: "natural, eloquent Modern Standard Arabic (العربية الفصحى السليمة الواضحة بدون أخطاء أو كلمات أجنبية أو رموز)",
      en: "natural, cinematic English",
      fr: "natural French (français)",
      es: "natural Spanish (español)",
      tr: "natural Turkish (Türkçe)",
      de: "natural German (Deutsch)",
    };
    const targetLangLabel = OUTPUT_LANG_NAMES[outputLang] || "natural Arabic";
    const langInstruction =
      outputLang === "ar"
        ? `Write storyTitle, summary, speaker names, dialogue, every headline (2-5 punchy words), and every narration 100% in pure, natural Modern Standard Arabic (العربية الفصحى السليمة). STRICTLY FORBIDDEN: Do NOT include ANY English/Latin letters or words inside Arabic text (transliterate foreign names into Arabic like "ديمانت" not "ديمandt", write "القهوة" not "coffee", "معدل النمو" not "CAGR").`
        : `Write storyTitle, summary, speaker names, dialogue, every headline (2-5 punchy words), and every narration EXCLUSIVELY in ${targetLangLabel}. Never include hyphens inside character names, emojis, or markdown.`;

    const systemInstruction = [
      `You are an award-winning Stickman & Motion Graphics Film Director.`,
      `Create a 100% COMPLETE, self-contained animated story video with EXACTLY ${sceneCount} scenes totaling approximately ${targetDurationSec} seconds (~${avgSecPerScene}s per scene).`,
      langInstruction,
      `STRICT TOPIC ADHERENCE (HIGHEST PRIORITY): Every single scene headline, narration, dialogue, character role, setting, and prop MUST directly address the user's exact topic/source. NEVER write generic filler or unrelated fantasy adventures.`,
      `ZERO GENERIC FILLER (CRITICAL):`,
      `- NEVER write empty phrases like "in this report we shed light on", "accumulating developments", "competing perspectives", "this topic raises questions", or "lessons for the future".`,
      `- Every single scene MUST contain concrete, topic-specific details: real names, historical eras/dates, countries/cities, numbers/percentages, mechanisms, real examples, or vivid story action tied directly to the subject!`,
      `- Adapt the REAL facts strictly into the exact voice and structure of "${scriptSpec.id}" (${scriptSpec.label}).`,
      `SCRIPT TYPE: "${scriptSpec.id}" (${scriptSpec.label})`,
      `- ${scriptSpec.directive}`,
      journalistFormat
        ? `JOURNALIST BROADCAST STUDIO MODE ("${journalistFormat}") — MANDATORY:\n- ${ALLOWED_JOURNALIST_FORMATS[journalistFormat]}\n- Cast character #1 MUST be the journalist/host${anchorName ? ` named "${anchorName}"` : ""} addressing the audience naturally in spoken broadcast language.`
        : "",
      scriptSpec.isFactual
        ? `FACTUAL COVERAGE: Distribute the concrete facts, origins, timeline, mechanisms, numbers, names, and real-world impact across ALL ${sceneCount} scenes sequentially — one distinct fact/angle per scene, zero repetition.`
        : `CREATIVE ARC: Weave the concrete real details of the topic directly into an engaging ${sceneCount}-scene arc matching "${scriptSpec.id}" (vivid opening hook, specific discovery/conflict grounded in the topic, escalation, turning point, and complete closing).`,
      `VOICE-OVER & NATURAL SPOKEN CADENCE:`,
      `- Write each scene's "narration" (~${targetWordsPerScene} words) as natural, human spoken language — short, rhythmic phrases separated by commas (، or ,) so a voice actor can breathe and emphasize key words naturally.`,
      `- Scene 1 MUST open with a sharp, irresistible hook anchored in the topic. Every subsequent scene MUST connect smoothly to the previous beat using natural narrative transitions (zero abrupt resets or robotic lists).`,
      `- Each scene's "dialogue" MUST be a crisp 3–7 word character reaction or insight that complements (NEVER repeats!) the narration.`,
      `- Tone: ${tone}. Target language: ${targetLangLabel}.`,
      `SETTING OPTIONS: home_inside, home_outside, mosque, church, temple, village, city, forest, desert, mountain, ocean, space, lab, classroom, stage.`,
      `EMOTION OPTIONS: happy, excited, sad, scared, angry, surprised, determined, curious, calm.`,
    ].filter(Boolean).join("\n");

    const promptText = `${sourcePromptContext}\n\nWrite EXACTLY ${sceneCount} DISTINCT, richly detailed scenes in ${targetLangLabel} using scriptType="${scriptSpec.id}" (${scriptSpec.label}). Every scene MUST deliver concrete details about the subject in this exact writing style — ZERO vague filler, ZERO repeated sentences, with strong opening hook and smooth scene-to-scene flow! Return ONLY the valid JSON object.`;

    let rawResult: Record<string, unknown>;
    let usedModel = DEFAULT_NVIDIA_MODEL;

    try {
      if (pdfDocumentBlock && Date.now() >= geminiBillingBlockedUntil) {
        try {
          const ai = getAiClient();
          const interaction = await ai.interactions.create({
            model: DEFAULT_GEMINI_MODEL,
            store: false,
            system_instruction: systemInstruction,
            input: [pdfDocumentBlock, { type: "text", text: promptText }],
            generation_config: { thinking_level: "low" },
            response_format: {
              type: "text",
              mime_type: "application/json",
              schema: storySchema,
            },
          });
          rawResult = extractJsonObject<Record<string, unknown>>(
            interaction.output_text?.trim() || "{}"
          );
          usedModel = DEFAULT_GEMINI_MODEL;
        } catch (pdfErr) {
          const msg = pdfErr instanceof Error ? pdfErr.message : String(pdfErr);
          if (/free tier is not available|403/i.test(msg)) {
            geminiBillingBlockedUntil = Date.now() + 10 * 60 * 1000;
          }
          const requestedStoryModel =
            typeof body.modelId === "string" && body.modelId.trim() && body.modelId.trim() !== "auto"
              ? body.modelId.trim()
              : "auto";
          const leanSchemaHint = `{"storyTitle":"specific title","summary":"1 specific sentence","scenes":[/* EXACTLY ${sceneCount} UNIQUE scenes (sceneNumber 1..${sceneCount}) */{"sceneNumber":1,"headline":"2-5 specific words","narration":"~${targetWordsPerScene} natural spoken words in ${outputLang}","speaker":"role name","dialogue":"3-7 word line distinct from narration","emotion":"curious","setting":"city"}]}`;
          const modelOut = await runStructuredJsonModel<Record<string, unknown>>({
            modelId: requestedStoryModel,
            autoSwitch: true,
            fallbackModels: [
              "nvidia/nemotron-3.5-lightning-30b-a3b",
              "thinkingmachines/inkling-2-mini",
              "nvidia/nemotron-3.5-super-vl-120b-a12b",
              "qwen/qwen4-35b-a3b",
            ],
            systemInstruction,
            promptText,
            schema: storySchema,
            compactSchemaHint: leanSchemaHint,
            maxTokens: sceneCount >= 8 ? 3600 : 2400,
            timeoutMs: 36000,
          });
          usedModel = modelOut._modelMeta.usedModel;
          rawResult = modelOut;
        }
      } else {
        const requestedStoryModel =
          typeof body.modelId === "string" && body.modelId.trim() && body.modelId.trim() !== "auto"
            ? body.modelId.trim()
            : "auto";
        // Ultra-lean writer-only schema: 10× smaller than visual FX schema so LLMs pour 100% of tokens into concrete topic details and finish all scenes fast!
        const leanSchemaHint = `{"storyTitle":"specific title","summary":"1 specific sentence","scenes":[/* EXACTLY ${sceneCount} UNIQUE scenes (sceneNumber 1..${sceneCount}) — pack REAL names, dates, places, numbers, mechanisms & examples into every narration! */{"sceneNumber":1,"headline":"2-5 specific words","narration":"~${targetWordsPerScene} natural spoken words in ${outputLang} matching ${scriptSpec.id}","speaker":"role name","dialogue":"3-7 word line distinct from narration","emotion":"curious","setting":"city"}]}`;
        const modelOut = await runStructuredJsonModel<Record<string, unknown>>({
          modelId: requestedStoryModel,
          autoSwitch: true,
          fallbackModels: [
            "nvidia/nemotron-3.5-lightning-30b-a3b",
            "thinkingmachines/inkling-2-mini",
            "nvidia/nemotron-3.5-super-vl-120b-a12b",
            "qwen/qwen4-35b-a3b",
          ],
          systemInstruction,
          promptText,
          schema: storySchema,
          compactSchemaHint: leanSchemaHint,
          maxTokens: sceneCount >= 8 ? 3600 : 2400,
          timeoutMs: 36000,
        });
        usedModel = modelOut._modelMeta.usedModel;
        rawResult = modelOut;
      }
    } catch (llmErr) {
      const reason = llmErr instanceof Error ? llmErr.message.slice(0, 180) : String(llmErr).slice(0, 180);
      console.info(`Stickman story generated via built-in Director fallback (${reason})`);
      usedModel = "built-in-director";
      rawResult = buildSmartStickmanStoryFallback({
        sourceText: fallbackContentText || fallbackTitleText || pastedText || topic,
        sourceTitle: fallbackTitleText,
        outputLang,
        aspect,
        videoStyle,
        targetDurationSec,
        sceneCount,
        outfitPreference,
        settingPreference,
        vehiclePreference,
        scriptType,
      });
    }

    // Deduplicate scenes strictly and guarantee exact requested sceneCount (fixes LLMs returning 1-scene stubs!)
    {
      const normKey = (s: unknown) =>
        String(s || "")
          .replace(/[\u064B-\u065F\u0670]/g, "")
          .replace(/[^\p{L}\p{N}\s]/gu, "")
          .replace(/\s+/g, " ")
          .trim()
          .toLowerCase();
      const rawSceneList = Array.isArray((rawResult as any)?.scenes)
        ? ((rawResult as any).scenes as Array<Record<string, unknown>>)
        : [];
      const uniqueScenes: Array<Record<string, unknown>> = [];
      const seenNarr = new Set<string>();
      const seenHead = new Set<string>();
      for (const sc of rawSceneList) {
        if (!sc || typeof sc !== "object") continue;
        const nKey = normKey(sc.narration);
        const hKey = normKey(sc.headline);
        if (!nKey || nKey.length < 8) continue;
        if (seenNarr.has(nKey)) continue;
        seenNarr.add(nKey);
        if (hKey) seenHead.add(hKey);
        uniqueScenes.push(sc);
      }

      if (uniqueScenes.length < sceneCount) {
        const supplement = buildSmartStickmanStoryFallback({
          sourceText: fallbackContentText || fallbackTitleText || pastedText || topic,
          sourceTitle: fallbackTitleText,
          outputLang,
          aspect,
          videoStyle,
          targetDurationSec,
          sceneCount: Math.max(sceneCount, sceneCount + uniqueScenes.length),
          outfitPreference,
          settingPreference,
          vehiclePreference,
          scriptType,
        });
        const supScenes = Array.isArray((supplement as any).scenes)
          ? ((supplement as any).scenes as Array<Record<string, unknown>>)
          : [];
        const existingTokens = new Set<string>(
          uniqueScenes.flatMap((sc) =>
            normKey(sc.narration)
              .split(/\s+/)
              .filter((w) => w.length >= 4)
          )
        );
        const tokenOverlapRatio = (text: unknown) => {
          const toks = normKey(text)
            .split(/\s+/)
            .filter((w) => w.length >= 4);
          if (toks.length === 0) return 0;
          let hits = 0;
          for (const t of toks) if (existingTokens.has(t)) hits++;
          return hits / toks.length;
        };
        const orderedSups = [...supScenes].sort(
          (a, b) => tokenOverlapRatio(a.narration) - tokenOverlapRatio(b.narration)
        );
        for (const sup of orderedSups) {
          if (uniqueScenes.length >= sceneCount) break;
          const nKey = normKey(sup.narration);
          const hKey = normKey(sup.headline);
          if (!nKey || seenNarr.has(nKey)) continue;
          if (hKey && seenHead.has(hKey)) continue;
          // Strip "opening scene" prefixes if appending to the middle/end of a story
          const cleanedSupNarr = String(sup.narration || "").replace(
            /^(?:تبدأ\s+القصة\s+من\s+جذورها\s+الحقيقية:\s*|أهلاً\s+بكم[؛،]\s*نستهل\s+تغطيتنا[^:]+:\s*|في\s+هذا\s+التقرير\s+الصحفي[^:]+:\s*|بداية\s+الفصل:\s*)/i,
            ""
          );
          const cleanedSupHead = String(sup.headline || "").replace(
            /^(?:الفصل\s+الأول:\s*|عاجل:\s*|تقرير:\s*|مدخل\s+علمي:\s*|بداية\s+الفصل:\s*)/i,
            ""
          );
          seenNarr.add(nKey);
          if (hKey) seenHead.add(hKey);
          for (const t of normKey(cleanedSupNarr).split(/\s+/).filter((w) => w.length >= 4)) {
            existingTokens.add(t);
          }
          uniqueScenes.push({
            ...sup,
            headline: cleanedSupHead || sup.headline,
            narration: cleanedSupNarr || sup.narration,
            sceneNumber: uniqueScenes.length + 1,
          });
        }
        if (uniqueScenes.length > 0) {
          rawResult = {
            ...supplement,
            ...(rawResult && typeof rawResult === "object" ? rawResult : {}),
            characters:
              Array.isArray((rawResult as any)?.characters) && (rawResult as any).characters.length > 0
                ? (rawResult as any).characters
                : (supplement as any).characters,
            scenes: uniqueScenes.map((sc, idx) => ({ ...sc, sceneNumber: idx + 1 })),
          };
          if (usedModel !== "built-in-director" && rawSceneList.length < sceneCount) {
            console.info(
              `Expanded partial story from ${usedModel} (${rawSceneList.length}/${sceneCount} unique scenes) to ${uniqueScenes.length} distinct scenes.`
            );
          }
        }
      } else {
        rawResult = {
          ...(rawResult as Record<string, unknown>),
          scenes: uniqueScenes.slice(0, sceneCount).map((sc, idx) => ({ ...sc, sceneNumber: idx + 1 })),
        };
      }
    }

    const cleanPayloadFallbackTitle =
      stripSourceMetadataAndUrls(fallbackTitleText || topic) ||
      (outputLang === "ar" ? "قصة مصورة" : "Animated Story");

    const sanitized = sanitizeStickmanStoryPayload(
      rawResult,
      cleanPayloadFallbackTitle,
      aspect,
      sourceSummary,
      {
        videoStyle,
        styleLocked,
        targetDurationSec,
        outputLang,
        outfitPreference,
        settingPreference,
        vehiclePreference,
        pixarMood,
        scriptType,
        journalistFormat,
        anchorName,
        guestName,
      }
    );

    if (sanitized.scenes.length === 0) {
      throw new Error(
        lang === "ar"
          ? "لم يقم النموذج بتوليد مشاهد صالحة للقصة."
          : "The model did not return any valid story scenes."
      );
    }

    const enableThreeJs = body.enableThreeJs === true || videoStyle === "pixar_3d";
    if (enableThreeJs) {
      const threeMood = PIXAR_ALLOWED_MOODS.has(pixarMood) ? pixarMood : "golden_toybox";
      sanitized.scenes = sanitized.scenes.map((sc: any, idx: number) => {
        const sceneSetting = !sc.setting || sc.setting === "none" ? (journalistFormat ? "stage" : "village") : sc.setting;
        const sceneText = `${topic} ${sc.headline || ""} ${sc.narration || ""}`;
        return {
          ...sc,
          setting: sceneSetting,
          pixarMood: sc.pixarMood || threeMood,
          environmentDesign: resolveSmartPixarEnvironmentDesign({
            setting: sceneSetting,
            lightingMood: threeMood,
            beautyLevel: "fantastical",
            sceneText,
            rawDesign: null,
          }),
          custom3DObjects: buildFallbackCustom3DObjects({
            sceneText,
            setting: sceneSetting,
            step: idx,
          }),
        };
      });
    }

    res.json({
      ...sanitized,
      outputLang,
      voiceId,
      usedModel,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Stickman story generation error:", message);
    res.status(500).json({ error: message });
  }
});

app.post("/api/stickman/enhance-script", async (req, res) => {
  try {
    const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<string, unknown>;
    const ALLOWED_OUTPUT_LANGS = new Set(["ar", "en", "fr", "es", "tr", "de"]);
    const outputLang =
      typeof body.outputLang === "string" && ALLOWED_OUTPUT_LANGS.has(body.outputLang)
        ? body.outputLang
        : "ar";
    const topic = typeof body.topic === "string" ? body.topic.trim().slice(0, 260) : "";
    const scriptType = normalizeScriptType(body.scriptType);
    const scriptSpec = SCRIPT_TYPE_SPECS[scriptType];
    const tone = typeof body.tone === "string" ? body.tone.trim().slice(0, 40) : "cinematic";
    const goalRaw = typeof body.goal === "string" ? body.goal.trim().toLowerCase() : "balanced";
    const customInstruction =
      typeof body.customInstruction === "string" ? body.customInstruction.trim().slice(0, 280) : "";

    const rawScenes = Array.isArray(body.scenes) ? body.scenes.slice(0, 14) : [];
    const inputScenes = rawScenes
      .map((s, idx) => {
        const obj = (s && typeof s === "object" ? s : {}) as Record<string, unknown>;
        return {
          id: String(obj.id || `sc_${idx + 1}`),
          sceneNumber: idx + 1,
          headline: String(obj.headline || obj.title || "").trim().slice(0, 90),
          narration: String(obj.narration || "").trim().slice(0, 420),
          dialogue: String(obj.dialogue || "").trim().slice(0, 120),
          speaker: String(obj.speaker || "").trim().slice(0, 36),
          pose: String(obj.pose || "hero_stance"),
          sfx: String(obj.sfx || "none"),
          setting: String(obj.setting || "city"),
        };
      })
      .filter((s) => s.headline || s.narration);

    if (inputScenes.length === 0) {
      res.status(400).json({ error: "No scenes provided to enhance." });
      return;
    }

    const goalDirectives: Record<string, string> = {
      balanced:
        "Upgrade ALL dimensions: turn Scene 1 into an irresistible hook, connect every scene with seamless spoken transitions, enrich vague sentences with concrete topic details/numbers/examples, make speech bubbles punchy and non-repetitive, and polish vocal phrasing with natural comma pauses.",
      viral_hook:
        "Maximize viewer retention: craft a curiosity-gap opening hook in Scene 1, end mid-scenes with micro cliffhangers leading into the next beat, tighten every line for impact, and deliver a memorable twist/takeaway at the end.",
      deep_facts:
        "Deepen factual authority: pack concrete real names, dates, places, mechanisms, numbers, and vivid examples into every scene while keeping spoken phrasing natural and easy to follow.",
      dramatic_arc:
        "Amplify cinematic drama & emotion: raise the stakes in Scene 2–3, sharpen emotional contrast in dialogue and pose choreography, and build toward an unforgettable climax and resolution.",
      comedy_wit:
        "Infuse sharp wit & clever visual contrast: add punchy comedic beats, ironic character speech bubbles that play off the serious narration, and expressive slapstick/shock poses.",
      fast_pace:
        "Tighten pacing for short-form Reels/Shorts: trim fluff so every word earns its second, make headlines ultra-punchy (2–4 words), and keep every narration brisk and high-energy.",
    };

    const langRule =
      outputLang === "ar"
        ? "Write EVERY field (storyTitle, improvementSummary, headline, narration, dialogue, speaker) strictly in clean, eloquent Modern Standard Arabic (العربية الفصحى السليمة الواضحة بدون أي حروف إنجليزية). Add natural Arabic commas (،) between phrases so the voice narrator pauses and breathes like a human broadcast presenter."
        : `Write EVERY field strictly in ${outputLang}, with natural spoken phrasing and clean punctuation for human-like voice narration.`;

    const systemInstruction = [
      "You are an elite Video Script Doctor & Narrative Architect.",
      "Receive a draft multi-scene storyboard and elevate it into a broadcast-ready, engaging video script WITHOUT changing the number of scenes or losing scene ids.",
      langRule,
      `TARGET SCRIPT STYLE: "${scriptSpec.id}" (${scriptSpec.label}) — ${scriptSpec.directive}. Tone: ${tone}.`,
      `ENHANCEMENT FOCUS (${goalRaw}): ${goalDirectives[goalRaw] || goalDirectives.balanced}`,
      customInstruction ? `USER CUSTOM DIRECTION: ${customInstruction}` : "",
      "STRICT QUALITY RULES:",
      "1. Preserve the EXACT array length and every scene's `id` and `sceneNumber`.",
      "2. Keep each scene's `narration` natural, concrete, ~14–34 words long, and rhythmically paced for human voice-over.",
      "3. Each scene's `dialogue` MUST be 3–7 punchy spoken words that react to or complement the narration — NEVER copy or echo the narration.",
      "4. Ensure smooth causal transitions from Scene N to Scene N+1 (zero repeated openings or filler phrases).",
      "5. Choose fitting `pose` from [hero_stance, dash, punch, point, jump, think, shock, wave, celebrate, sad_slump, examine, guard, dance, present] and `sfx` from [boom, whoosh, pow, zap, bam, wow, magic, none].",
      "6. Include a brief 1-sentence `improvementSummary` describing the exact upgrades made.",
    ]
      .filter(Boolean)
      .join("\n");

    const draftText = [
      topic ? `VIDEO TOPIC: ${topic}` : "",
      "DRAFT SCENES:",
      ...inputScenes.map(
        (s) =>
          `Scene ${s.sceneNumber} (id=${s.id}): headline="${s.headline}" | narration="${s.narration}" | dialogue="${s.dialogue}" | speaker="${s.speaker}" | pose=${s.pose} | sfx=${s.sfx}`
      ),
    ]
      .filter(Boolean)
      .join("\n");

    const compactSchemaHint = `{"storyTitle":"improved title","improvementSummary":"1 short sentence explaining what was improved","scenes":[/* EXACTLY ${inputScenes.length} objects matching input ids */{"id":"${inputScenes[0].id}","sceneNumber":1,"headline":"2-5 punchy words","narration":"natural spoken prose with comma pauses","speaker":"role","dialogue":"3-7 word reaction","pose":"hero_stance","sfx":"whoosh"}]}`;

    const aiOut = await runStructuredJsonModel<{
      storyTitle?: string;
      improvementSummary?: string;
      scenes?: Array<Record<string, unknown>>;
    }>({
      autoSwitch: true,
      fallbackModels: [
        "nvidia/nemotron-3.5-lightning-30b-a3b",
        "thinkingmachines/inkling-2-mini",
        "nvidia/nemotron-3.5-super-vl-120b-a12b",
        "qwen/qwen4-35b-a3b",
      ],
      systemInstruction,
      promptText: `${draftText}\n\nUpgrade all ${inputScenes.length} scenes now and return ONLY the valid JSON object.`,
      schema: {
        type: "object",
        properties: {
          storyTitle: { type: "string" },
          improvementSummary: { type: "string" },
          scenes: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "string" },
                sceneNumber: { type: "integer" },
                headline: { type: "string" },
                narration: { type: "string" },
                speaker: { type: "string" },
                dialogue: { type: "string" },
                pose: { type: "string" },
                sfx: { type: "string" },
              },
              required: ["id", "headline", "narration", "dialogue"],
            },
          },
        },
        required: ["scenes", "improvementSummary"],
      },
      compactSchemaHint,
      maxTokens: inputScenes.length >= 8 ? 3200 : 2200,
      timeoutMs: 32000,
    });

    const aiScenes = Array.isArray(aiOut.scenes) ? aiOut.scenes : [];
    const byId = new Map<string, Record<string, unknown>>();
    for (const s of aiScenes) {
      if (s && typeof s.id === "string") byId.set(s.id, s);
    }

    const ALLOWED_POSES = new Set([
      "hero_stance",
      "dash",
      "punch",
      "point",
      "jump",
      "think",
      "shock",
      "wave",
      "celebrate",
      "sad_slump",
      "examine",
      "guard",
      "dance",
      "present",
    ]);
    const ALLOWED_SFX = new Set(["boom", "whoosh", "pow", "zap", "bam", "wow", "magic", "none"]);

    const cleanEnhField = (raw: unknown): string => {
      let s = stripSourceMetadataAndUrls(String(raw || "")).trim();
      if (outputLang === "ar") {
        s = s
          .replace(/\b[A-Za-z]{2,}(?:[-'][A-Za-z]+)*\b/g, " ")
          .replace(/\s+/g, " ")
          .replace(/\s+([،؛؟.!])/g, "$1")
          .trim();
      }
      return s;
    };

    const mergedScenes = inputScenes.map((orig, idx) => {
      const hit = byId.get(orig.id) || aiScenes[idx];
      if (!hit) return orig;
      const nextNarr = cleanEnhField(hit.narration || orig.narration);
      const nextHead = cleanEnhField(hit.headline || orig.headline).slice(0, 56);
      const nextDial = cleanEnhField(hit.dialogue || orig.dialogue).slice(0, 72);
      const nextSpeaker = cleanEnhField(hit.speaker || orig.speaker).slice(0, 24);
      const poseRaw = String(hit.pose || orig.pose).trim();
      const sfxRaw = String(hit.sfx || orig.sfx).trim();
      return {
        ...orig,
        headline: nextHead || orig.headline,
        narration: nextNarr || orig.narration,
        dialogue: nextDial || orig.dialogue,
        speaker: nextSpeaker || orig.speaker,
        pose: ALLOWED_POSES.has(poseRaw) ? poseRaw : orig.pose,
        sfx: ALLOWED_SFX.has(sfxRaw) ? sfxRaw : orig.sfx,
      };
    });

    res.json({
      storyTitle:
        typeof aiOut.storyTitle === "string" && aiOut.storyTitle.trim()
          ? cleanEnhField(aiOut.storyTitle).slice(0, 64)
          : undefined,
      improvementSummary:
        typeof aiOut.improvementSummary === "string" && aiOut.improvementSummary.trim()
          ? cleanEnhField(aiOut.improvementSummary).slice(0, 220)
          : outputLang === "ar"
          ? "تم تحسين الخطّاف الافتتاحي وترابط المشاهد وصياغة السرد ليتلاءم مع الإلقاء الصوتي الطبيعي."
          : "Upgraded opening hook, scene transitions, and natural spoken cadence.",
      usedModel: aiOut._modelMeta?.usedModel ?? "llm",
      scenes: mergedScenes,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Script enhancement error:", message);
    res.status(502).json({ error: message });
  }
});

const PIXAR_ARCHETYPE_SET = new Set([
  "hero_kid",
  "explorer",
  "elder_mentor",
  "cute_robot",
  "fox_companion",
]);
const PIXAR_ACTION_SET = new Set([
  "idle",
  "walk",
  "run",
  "jump",
  "wave",
  "talk",
  "celebrate",
  "look_around",
  "point",
  "think",
  "sad_slump",
  "scared_recoil",
]);
const PIXAR_EXPRESSION_SET = new Set([
  "happy",
  "excited",
  "sad",
  "scared",
  "angry",
  "surprised",
  "determined",
  "curious",
  "calm",
]);
const PIXAR_CAMERA_SET = new Set([
  "dolly_in",
  "orbit_gentle",
  "pan_sweep",
  "crane_up",
  "static",
]);

function detectSettingFromPrompt(promptLower: string, pref: string): string {
  if (pref && pref !== "auto" && pref !== "home_mix" && STICKMAN_ALLOWED_SETTINGS.has(pref)) {
    return pref;
  }
  if (/مسجد|mosque|جامع/.test(promptLower)) return "mosque";
  if (/كنيسة|church|cathedral/.test(promptLower)) return "church";
  if (/معبد|temple|pagoda/.test(promptLower)) return "temple";
  if (/بيت|منزل|غرفة|صالة|home|house|living room|indoor/.test(promptLower)) return "home_inside";
  if (/صحراء|desert|dune|camel/.test(promptLower)) return "desert";
  if (/غابة|شجر|forest|woods|jungle/.test(promptLower)) return "forest";
  if (/فضاء|كوكب|نجم|صاروخ|space|planet|star|galaxy|astronaut/.test(promptLower)) return "space";
  if (/بحر|محيط|سفينة|قارب|ocean|sea|boat/.test(promptLower)) return "ocean";
  if (/مدينة|سيارة|شارع|city|street|urban/.test(promptLower)) return "city";
  return "home_outside";
}

function detectOutfitFromPrompt(promptLower: string, pref: string): string {
  if (pref && pref !== "auto" && STICKMAN_ALLOWED_OUTFITS.has(pref)) {
    return pref;
  }
  if (/خليجي|عربي|ثوب|غترة|شماغ|gulf|arab|dubai|riyadh/.test(promptLower)) return "gulf";
  if (/صين|تنين|chinese|china|tang/.test(promptLower)) return "chinese";
  if (/افريق|إفريق|african|safari|kente/.test(promptLower)) return "african";
  if (/أوروب|اوروب|باريس|لندن|europe|paris|london/.test(promptLower)) return "european";
  return "none";
}

function detectVehicleFromPrompt(promptLower: string, pref: string): string | null {
  if (pref === "none") return null;
  if (pref && pref !== "auto" && STICKMAN_VEHICLE_PROPS.has(pref)) return pref;
  if (/طائرة|airplane|plane|fly/.test(promptLower)) return "airplane";
  if (/حافلة|باص|bus/.test(promptLower)) return "bus";
  if (/قطار|train/.test(promptLower)) return "train";
  if (/قارب|سفينة|boat|ship/.test(promptLower)) return "boat";
  if (/صاروخ|rocket|space/.test(promptLower)) return "rocket";
  if (/سباق|رياضية|sports_car/.test(promptLower)) return "sports_car";
  if (/سيارة|سفر|رحلة|car|drive/.test(promptLower)) return "car";
  return null;
}

type TopicResearchFact = { section: string; sentence: string };
type TopicResearchResult = {
  title: string;
  brief: string;
  facts: TopicResearchFact[];
};
const topicResearchCache = new Map<string, { ts: number; data: TopicResearchResult | null }>();

async function fetchTopicResearchBrief(
  rawTopic: string,
  outputLang: string
): Promise<TopicResearchResult | null> {
  const cleanQuery = rawTopic
    .replace(
      /^(?:اكتب\s+لي\s+|اصنع\s+لي\s+|قصة\s+(?:مصورة\s+)?(?:عن|حول)\s+|فيديو\s+(?:عن|حول)\s+|تقرير\s+(?:صحفي\s+)?(?:عن|حول)\s+|مقال\s+(?:علمي\s+|صحفي\s+)?(?:عن|حول)\s+|وثائقي\s+(?:عن|حول)\s+|نشرة\s+(?:أخبار\s+)?(?:عن|حول)\s+|شرح\s+(?:عن|حول)\s+|تحليل\s+(?:سياسي\s+)?(?:عن|حول)\s+|حكاية\s+(?:عن|حول)\s+)/i,
      ""
    )
    .replace(
      /^(?:write\s+(?:a\s+|an\s+)?|create\s+(?:a\s+|an\s+)?|story\s+about\s+|video\s+about\s+|report\s+about\s+|documentary\s+about\s+|article\s+about\s+|news\s+about\s+)/i,
      ""
    )
    .replace(/[«»"'`؟?!.]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 96);

  if (cleanQuery.length < 2) return null;
  const wikiLang = ["ar", "en", "fr", "es", "tr", "de"].includes(outputLang) ? outputLang : "ar";
  const cacheKey = `${wikiLang}:${cleanQuery.toLowerCase()}`;
  const cached = topicResearchCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < 60 * 60 * 1000) {
    return cached.data;
  }

  const ua = "RustCanvasStoryDirector/2.0 (educational storyboard app; noreply@rustcanvas.example)";
  const skipSectionRe =
    /^(?:انظر\s+أيضا|انظر\s+أيضاً|مراجع|المراجع|مصادر|المصادر|وصلات\s+خارجية|روابط\s+خارجية|هوامش|ملاحظات|بوابة|طالع\s+أيضا|طالع\s+أيضاً|قائمة\s+المراجع|see\s+also|references|external\s+links|further\s+reading|notes|bibliography|sources|gallery)/i;

  const queryTokens = cleanQuery
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  try {
    const searchUrl = `https://${wikiLang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      cleanQuery
    )}&format=json&utf8=1&srlimit=3`;
    const sr = await fetch(searchUrl, {
      headers: { "User-Agent": ua },
      signal: AbortSignal.timeout(4000),
    });
    if (!sr.ok) {
      topicResearchCache.set(cacheKey, { ts: Date.now(), data: null });
      return null;
    }
    const sj = (await sr.json()) as {
      query?: { search?: Array<{ title?: string }> };
    };
    const hits = (sj.query?.search || [])
      .map((h) => String(h.title || "").trim())
      .filter(Boolean);
    if (hits.length === 0) {
      topicResearchCache.set(cacheKey, { ts: Date.now(), data: null });
      return null;
    }

    // Score candidate titles carefully so specific articles match ALL main intent words
    // and reject unrelated regional/entity qualifiers (e.g. never return "الذكاء الاصطناعي في الهند" for "الذكاء الاصطناعي في الطب")
    const stopArEn = new Set(["في", "من", "على", "إلى", "عن", "مع", "حول", "تاريخ", "in", "of", "on", "to", "for", "and", "the"]);
    const intentTokens = queryTokens.filter((w) => !stopArEn.has(w));
    const scoredHits = hits
      .map((title) => {
        const tl = title.toLowerCase();
        const ql = cleanQuery.toLowerCase();
        let score = 0;
        let matchedIntent = 0;
        if (tl === ql) score += 120;
        if (ql.includes(tl) && tl.length >= 5) score += 35;
        for (const tok of intentTokens) {
          if (tl.includes(tok)) {
            score += 25;
            matchedIntent++;
          }
        }
        // Check if title introduces an unrelated "في X" / "in X" qualifier missing from user's query
        const qualMatch = title.match(/(?:\sفي\s+|\sin\s+)(.+)$/i);
        if (qualMatch) {
          const qualWords = qualMatch[1]
            .toLowerCase()
            .split(/\s+/)
            .filter((w) => w.length >= 3);
          const hasUnrequestedQual = qualWords.some((qw) => !ql.includes(qw));
          if (hasUnrequestedQual) {
            score -= 80;
          }
        }
        // Reject hits that miss a distinctive intent word when there are 2+ intent words
        return { title, score, matchedIntent };
      })
      .sort((a, b) => b.score - a.score);

    const topHit = scoredHits[0];
    const hasSpecificIntentMiss =
      intentTokens.length >= 2 && topHit && topHit.matchedIntent < intentTokens.length &&
      !cleanQuery.toLowerCase().includes(topHit.title.toLowerCase());
    if (!topHit || topHit.score < 30 || hasSpecificIntentMiss) {
      topicResearchCache.set(cacheKey, { ts: Date.now(), data: null });
      return null;
    }
    const bestTitle = topHit.title;

    const extractUrl = `https://${wikiLang}.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&exlimit=1&redirects=1&titles=${encodeURIComponent(
      bestTitle
    )}&format=json&utf8=1`;
    const er = await fetch(extractUrl, {
      headers: { "User-Agent": ua },
      signal: AbortSignal.timeout(4500),
    });
    if (!er.ok) {
      topicResearchCache.set(cacheKey, { ts: Date.now(), data: null });
      return null;
    }
    const ej = (await er.json()) as {
      query?: { pages?: Record<string, { title?: string; extract?: string }> };
    };
    const page = Object.values(ej.query?.pages || {})[0];
    const rawExtract = String(page?.extract || "").trim();
    if (rawExtract.length < 120) {
      topicResearchCache.set(cacheKey, { ts: Date.now(), data: null });
      return null;
    }

    const facts: TopicResearchFact[] = [];
    const seen = new Set<string>();
    let currentSection = "";
    const lines = rawExtract.split(/\r?\n/);

    for (const rawLine of lines) {
      if (facts.length >= 24) break;
      const line = rawLine.trim();
      if (!line) continue;
      const secMatch = line.match(/^={2,}\s*(.+?)\s*={2,}$/);
      if (secMatch) {
        const secName = secMatch[1].trim();
        if (skipSectionRe.test(secName)) break;
        currentSection = secName.slice(0, 42);
        continue;
      }
      // Split paragraph into crisp factual sentences
      const sentences = line
        .replace(/\[\d+\]/g, "")
        .replace(/\(\s*\)/g, "")
        .split(/(?<=[.!?؟])\s+/);
      for (const s of sentences) {
        if (facts.length >= 24) break;
        const cleaned = s.replace(/\s+/g, " ").trim();
        if (cleaned.length < 36 || cleaned.length > 260) continue;
        // Skip bibliography/citation-like lines
        if (/^(?:ISBN|doi:|http|\*|-|\d{4}\s*[-–]\s*\d{4})/i.test(cleaned)) continue;
        const key = cleaned
          .replace(/[^\p{L}\p{N}]+/gu, "")
          .toLowerCase()
          .slice(0, 56);
        if (!key || seen.has(key)) continue;
        seen.add(key);
        facts.push({ section: currentSection, sentence: cleaned });
      }
    }

    if (facts.length === 0) {
      topicResearchCache.set(cacheKey, { ts: Date.now(), data: null });
      return null;
    }

    // Build compact structured brief (~3,800 chars) grouped cleanly by section
    const briefLines: string[] = [];
    let totalChars = 0;
    for (const f of facts) {
      const entry = f.section ? `- [${f.section}] ${f.sentence}` : `- ${f.sentence}`;
      if (totalChars + entry.length > 3800) break;
      briefLines.push(entry);
      totalChars += entry.length;
    }

    const result: TopicResearchResult = {
      title: String(page?.title || bestTitle),
      brief: briefLines.join("\n"),
      facts,
    };
    topicResearchCache.set(cacheKey, { ts: Date.now(), data: result });
    return result;
  } catch {
    topicResearchCache.set(cacheKey, { ts: Date.now(), data: null });
    return null;
  }
}

/**
 * Strips internal prompt labels (SOURCE TYPE, URL, VIDEO TITLE, etc.) and raw URLs
 * so they never leak into titles, speech bubbles, subtitles, or spoken TTS audio.
 */
function stripSourceMetadataAndUrls(raw: string): string {
  if (!raw) return "";
  const lines = raw
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter(
      (line) =>
        line &&
        !/^(?:SOURCE\s*TYPE|URL|VIDEO\s*TITLE|SOURCE\s*TITLE|TITLE\s*\/\s*FOCUS|USER\s*FOCUS(?:\s*\/\s*ANGLE)?|USER\s*ANGLE(?:\s*\/\s*(?:FOCUS|INSTRUCTION))?|VIDEO\s*DESCRIPTION|EXTRACTED\s+(?:VIDEO\s+)?(?:TRANSCRIPT|CONTENT)|USER-PROVIDED\s+TRANSCRIPT\s+OR\s+NOTES|NOTE|FILE|CONTENT)\s*:/i.test(
          line
        )
    );

  return lines
    .join(" ")
    .replace(
      /\b(?:SOURCE\s*TYPE|VIDEO\s*TITLE|SOURCE\s*TITLE|USER\s*FOCUS(?:\s*\/\s*ANGLE)?|USER\s*ANGLE(?:\s*\/\s*(?:FOCUS|INSTRUCTION))?|EXTRACTED\s+(?:VIDEO\s+)?(?:TRANSCRIPT|CONTENT)|VIDEO\s*DESCRIPTION|USER-PROVIDED\s+TRANSCRIPT\s+OR\s+NOTES|TITLE\s*\/\s*FOCUS)\s*:[^.!؟\n]*/gi,
      " "
    )
    .replace(/\b(?:URL|FILE|NOTE|CONTENT)\s*:\s*\S+/gi, " ")
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/\bwww\.\S+/gi, " ")
    .replace(/\b(?:m\.)?(?:youtube\.com|youtu\.be)\/\S*/gi, " ")
    .replace(/\bwatch\?v=[A-Za-z0-9_-]+/gi, " ")
    .replace(/\bv=[A-Za-z0-9_-]{6,}\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isTextMatchingOutputLang(text: string, outputLang: string): boolean {
  const cleaned = text.trim();
  if (!cleaned) return false;
  const arChars = (cleaned.match(/[\u0600-\u06FF]/g) || []).length;
  const latinChars = (cleaned.match(/[A-Za-z]/g) || []).length;
  if (outputLang === "ar") {
    return arChars >= 3 && arChars >= latinChars * 1.4;
  }
  if (outputLang === "en") {
    return latinChars >= 3 && latinChars >= arChars * 1.4;
  }
  return cleaned.length >= 6;
}

/**
 * Cleans spoken narration text for natural, grammatically smooth neural TTS pronunciation.
 */
function sanitizeTtsNarration(rawText: string, lang: string): string {
  let txt = stripSourceMetadataAndUrls(rawText)
    .replace(/[*_`~#]+/g, " ")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, " ");

  if (lang === "ar") {
    txt = txt
      .replace(/نور-بوت/g, "نور بوت")
      .replace(/إيفا-3D/gi, "إيفا")
      .replace(/\b3D\b/gi, "ثلاثي الأبعاد")
      .replace(/\bAI\b/g, "الذكاء الاصطناعي")
      .replace(/\bPDF\b/gi, "المستند")
      .replace(/([\u0600-\u06FF])-([\u0600-\u06FF])/g, "$1 $2")
      // Natural breath pauses around parentheticals, colons, dashes, and numbers
      .replace(/\(([^)]+)\)/g, "، $1، ")
      .replace(/:\s+/g, "، ")
      .replace(/[—–]/g, "، ")
      .replace(/,/g, "،")
      .replace(/;/g, "؛")
      .replace(/\?/g, "؟")
      .replace(/\s*([،؛؟.!])\s*/g, "$1 ")
      .replace(/([،؛]){2,}/g, "$1");
  } else {
    txt = txt
      .replace(/\(([^)]+)\)/g, ", $1, ")
      .replace(/:\s+/g, ", ")
      .replace(/[—–]/g, ", ")
      .replace(/\s*([,;?!.])\s*/g, "$1 ");
  }

  return txt.replace(/\s+/g, " ").trim().slice(0, 720);
}

function buildSmartStickmanStoryFallback(opts: {
  sourceText: string;
  sourceTitle?: string;
  outputLang: string;
  aspect: string;
  videoStyle: string;
  targetDurationSec: number;
  sceneCount: number;
  outfitPreference: string;
  settingPreference: string;
  vehiclePreference: string;
  scriptType?: string;
}): Record<string, unknown> {
  const scriptType = normalizeScriptType(opts.scriptType);
  const isFactualMode = SCRIPT_TYPE_SPECS[scriptType].isFactual;
  const cleanedSource = stripSourceMetadataAndUrls(opts.sourceText);
  const cleanedTitleInput = stripSourceMetadataAndUrls(opts.sourceTitle || "");
  const lower = `${cleanedTitleInput} ${cleanedSource}`.toLowerCase();
  const baseSetting = detectSettingFromPrompt(lower, opts.settingPreference);
  const outfit = detectOutfitFromPrompt(lower, opts.outfitPreference);
  const vehicle = detectVehicleFromPrompt(lower, opts.vehiclePreference);
  const isAr = opts.outputLang === "ar";
  const stylePreset = SERVER_VIDEO_STYLES[opts.videoStyle] ?? SERVER_VIDEO_STYLES.cinematic_neon;

  const stripLeadPhrases = (s: string) =>
    s
      .replace(
        /^(?:اكتب\s+لي\s+|اصنع\s+لي\s+|قصة\s+(?:مصورة\s+)?(?:عن|حول)\s+|فيديو\s+(?:عن|حول)\s+|تقرير\s+(?:صحفي\s+)?(?:عن|حول)\s+|مقال\s+(?:علمي\s+|صحفي\s+)?(?:عن|حول)\s+|وثائقي\s+(?:عن|حول)\s+|نشرة\s+(?:أخبار\s+)?(?:عن|حول)\s+|شرح\s+(?:عن|حول)\s+|تحليل\s+(?:سياسي\s+)?(?:عن|حول)\s+|حكاية\s+(?:عن|حول)\s+)/i,
        ""
      )
      .replace(
        /^(?:write\s+(?:a\s+|an\s+)?|create\s+(?:a\s+|an\s+)?|story\s+about\s+|video\s+about\s+|report\s+about\s+|documentary\s+about\s+|article\s+about\s+|news\s+about\s+)/i,
        ""
      )
      .replace(/[«»"'`]+/g, "")
      .replace(/\s+/g, " ")
      .trim();

  const truncateWordsClean = (str: string, maxLen: number) => {
    const clean = str.replace(/\s+/g, " ").trim();
    if (clean.length <= maxLen) return clean;
    const cut = clean.slice(0, maxLen);
    const lastSpace = cut.lastIndexOf(" ");
    const wordSafe = lastSpace > Math.floor(maxLen * 0.45) ? cut.slice(0, lastSpace) : cut;
    return wordSafe
      .replace(
        /\s+(?:في|من|على|إلى|عن|مع|بسبب|حول|بين|عند|خلال|بعد|قبل|أو|ثم|لكن|و|ال|of|in|on|to|at|for|by|with|and|or|the|a|an|because|about)$/i,
        ""
      )
      .trim();
  };

  const rawCandidate = stripLeadPhrases(
    sanitizeTtsNarration(
      truncateWordsClean(
        cleanedTitleInput || cleanedSource.split(/(?<=[!؟?.\n])/)[0] || cleanedSource,
        88
      ),
      opts.outputLang
    )
  );
  const hasUsableTargetTopic =
    rawCandidate.length >= 2 && isTextMatchingOutputLang(rawCandidate, opts.outputLang);
  const cleanTopic = hasUsableTargetTopic
    ? rawCandidate
    : rawCandidate.length >= 3
    ? rawCandidate
    : isAr
    ? "هذا الموضوع"
    : "the selected topic";
  const shortTopic = truncateWordsClean(cleanTopic, 34);
  const avgSec = Number((opts.targetDurationSec / opts.sceneCount).toFixed(1));

  // Extract distinct keywords matching the output language so Arabic headlines never inject random English words
  const stopWords = new Set([
    "في", "من", "على", "إلى", "عن", "مع", "هذا", "هذه", "ذلك", "تلك", "التي", "الذي", "الذين", "ما", "ماذا", "كيف", "لماذا", "أين", "متى", "هل", "أن", "إن", "كان", "كانت", "يكون", "بين", "حول", "كل", "بعض", "بعد", "قبل", "خلال", "عند", "أو", "ثم", "لكن", "حتى", "إذا", "أكثر", "أقل", "قد", "لقد", "تم", "يتم", "وهو", "وهي", "كما", "أنه", "أنها", "بسبب", "لذلك", "منها", "منه", "لها", "له", "فيه", "فيها", "عليه", "عليها",
    "the", "and", "for", "with", "that", "this", "from", "into", "about", "what", "when", "where", "why", "how", "are", "was", "were", "will", "have", "has", "had", "been", "being", "their", "they", "them", "there", "here", "more", "most", "some", "many", "such", "than", "then", "also", "very", "just", "over", "after", "before", "between", "through", "during", "without", "within", "because", "while", "only", "your", "our", "its", "can", "could", "should", "would", "you", "gonna", "never",
  ]);
  const kwCounts = new Map<string, number>();
  for (const token of `${cleanedTitleInput} ${cleanedSource}`
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)) {
    const clean = token.trim();
    if (clean.length < 3) continue;
    if (isAr && !/[\u0600-\u06FF]/.test(clean)) continue;
    const norm = clean.toLowerCase();
    if (stopWords.has(norm)) continue;
    kwCounts.set(clean, (kwCounts.get(clean) ?? 0) + 1);
  }
  const topKeywords = [...kwCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word]) => word);

  const normalizeDedupeKey = (s: string) =>
    s
      .replace(/[\u064B-\u065F\u0670]/g, "")
      .replace(/[^\p{L}\p{N}\s]/gu, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();

  // Extract real distinct sentences from sourceText for ALL script types (not just factual!)
  const titleKey = normalizeDedupeKey(cleanTopic);
  const boilerplateRe =
    /(?:لا تنسوا الاشتراك|اشترك في القناة|تفعيل الجرس|تابعونا|حساباتنا|للتواصل|إعلان|subscribe|follow us|turn on notifications|like and share|patreon|instagram|tiktok|facebook|twitter|telegram)/i;
  const seenChunkKeys = new Set<string>();
  const sourceChunks = cleanedSource
    .replace(/#[\p{L}\p{N}_]+/gu, " ")
    .replace(/\b\d{1,2}:\d{2}(?::\d{2})?\b/g, " ")
    .split(/(?<=[!؟?])\s+|(?<=\.)\s+|\n+/)
    .map((s) => sanitizeTtsNarration(s, opts.outputLang))
    .filter((s) => {
      if (s.length < 20 || !isTextMatchingOutputLang(s, opts.outputLang)) return false;
      if (boilerplateRe.test(s)) return false;
      const k = normalizeDedupeKey(s);
      if (!k || k.length < 14) return false;
      if (titleKey && (k === titleKey || (titleKey.length >= 16 && k.includes(titleKey)))) return false;
      if (seenChunkKeys.has(k)) return false;
      seenChunkKeys.add(k);
      return true;
    });

  // Choose character names & archetypes matching the exact script style
  const castMeta = (() => {
    switch (scriptType) {
      case "news_bulletin":
      case "press_report":
      case "news_article":
        return {
          hero: isAr ? "المذيع" : "Anchor",
          buddy: isAr ? "المراسل" : "Reporter",
          archA: "journalist",
          archB: "journalist",
          setting: "stage",
        };
      case "scientific_article":
        return {
          hero: isAr ? "الباحث" : "Dr. Maya",
          buddy: isAr ? "العالم" : "Prof. Ray",
          archA: "scientist",
          archB: "scientist",
          setting: "lab",
        };
      case "educational_explainer":
        return {
          hero: isAr ? "الأستاذ" : "Teacher",
          buddy: isAr ? "المتعلم" : "Student",
          archA: "teacher",
          archB: "child",
          setting: "classroom",
        };
      case "political_story":
        return {
          hero: isAr ? "المحلل" : "Analyst",
          buddy: isAr ? "الدبلوماسي" : "Envoy",
          archA: "journalist",
          archB: "royal",
          setting: "city",
        };
      case "coded_allegory":
        return {
          hero: isAr ? "الحكيم" : "Sage",
          buddy: isAr ? "المسافر" : "Seeker",
          archA: "scholar",
          archB: "explorer",
          setting: "temple",
        };
      case "kids_story":
        return {
          hero: isAr ? "سالم" : "Sunny",
          buddy: isAr ? "نورة" : "Milo",
          archA: "child",
          archB: "child",
          setting: "forest",
        };
      case "adult_story":
        return {
          hero: isAr ? "راشد" : "Adam",
          buddy: isAr ? "سلمى" : "Elena",
          archA: "standard",
          archB: "scholar",
          setting: "home_inside",
        };
      default:
        return {
          hero: isAr ? "الراوي" : "Narrator",
          buddy: isAr ? "الشاهد" : "Witness",
          archA: isFactualMode ? "scholar" : "explorer",
          archB: isFactualMode ? "journalist" : "standard",
          setting: baseSetting,
        };
    }
  })();

  const characters = [
    {
      id: "hero",
      name: castMeta.hero,
      role: "hero",
      archetype: castMeta.archA,
      color: stylePreset.actorPalette[0] ?? "#22d3ee",
      headStyle: outfit !== "none" ? "classic" : isFactualMode ? "classic" : "cap",
      outfit,
      strokeWidth: 9,
      scale: 1.06,
      glow: stylePreset.actorGlow,
      defaultExpression: scriptType === "comedy" || scriptType === "kids_story" ? "happy" : "determined",
    },
    {
      id: "companion",
      name: castMeta.buddy,
      role: "companion",
      archetype: castMeta.archB,
      color: stylePreset.actorPalette[1] ?? "#f59e0b",
      headStyle: outfit !== "none" ? "classic" : "classic",
      outfit,
      strokeWidth: 9,
      scale: 0.96,
      glow: stylePreset.actorGlow,
      defaultExpression: scriptType === "comedy" || scriptType === "kids_story" ? "excited" : "curious",
    },
  ];

  // Style-specific, 100% topic-anchored beat builders (every single beat mentions the exact topic or source facts!)
  const T = cleanTopic;
  const TS = shortTopic;
  const K = (idx: number) => topKeywords[idx % Math.max(1, topKeywords.length)] || TS;

  type Beat = { h: string; n: string; exp: string; actA: string; actB: string; atmo: string };

  const buildArStyleBeats = (): Beat[] => {
    switch (scriptType) {
      case "press_report":
        return [
          { h: `تقرير خاص: ${TS}`, n: `في تقرير صحفي خاص نسلّط الضوء على ملف ${T}، وما الذي يفسّر تصاعد الاهتمام به في المرحلة الراهنة.`, exp: "determined", actA: "interview", actB: "present", atmo: "dust" },
          { h: `خلفية ${K(0)} وأصل القصة`, n: `تُظهر المعطيات المتداولة حول ${T} أن جذور المسألة تمتد إلى تطورات متراكمة لم تُحسم بعد.`, exp: "curious", actA: "read_study", actB: "examine", atmo: "none" },
          { h: `رصد ميداني حول ${K(1)}`, n: `ميدانياً، يتابع المراقبون عن قرب انعكاسات ${T} على الواقع اليومي للفئات الأكثر تأثراً بهذه التطورات.`, exp: "calm", actA: "interview", actB: "talk", atmo: "dust" },
          { h: `تباين المواقف بشأن ${TS}`, n: `تبرز آراء متباينة بشأن ${T}؛ إذ يرى طرف أنها فرصة للتغيير، بينما يحذّر آخرون من مخاطرها وتبعاتها.`, exp: "curious", actA: "talk", actB: "sit_converse", atmo: "none" },
          { h: `الأثر الاقتصادي والاجتماعي`, n: `يمتد تأثير ${T} إلى قرارات المؤسسات وأولويات الجمهور، مما يرفع سقف التساؤلات حول الخطوة القادمة.`, exp: "determined", actA: "present", actB: "point", atmo: "sparks" },
          { h: `قراءة ختامية في الملف`, n: `حتى تتضح الصورة الكاملة حول ${T}، يبقى التحقق من المصادر ومتابعة التطورات الميدانية هو المعيار الأساسي.`, exp: "calm", actA: "present", actB: "wave", atmo: "none" },
        ];
      case "news_bulletin":
        return [
          { h: `عاجل: ملف ${TS}`, n: `أهلاً بكم في نشرة الأخبار؛ نتصدر تغطيتنا اليوم بآخر مستجدات ملف ${T} وتداعياته المباشرة.`, exp: "determined", actA: "present", actB: "interview", atmo: "none" },
          { h: `أبرز عناوين ${K(0)}`, n: `تتسارع التطورات المرتبطة بـ${T} وسط ترقّب واسع من المتابعين للقرارات والمواقف الرسمية المرتقبة.`, exp: "curious", actA: "present", actB: "talk", atmo: "sparks" },
          { h: `تفاصيل التطور الجديد`, n: `وفق أحدث المعطيات، يتجه التركيز الآن نحو تأثير ${T} على المسار القريب وأبرز العوامل المؤثرة فيه.`, exp: "calm", actA: "point", actB: "read_study", atmo: "none" },
          { h: `ردود الفعل حول ${TS}`, n: `تباينت ردود الفعل محلياً ودولياً إزاء ${T}، مع دعوات متكررة إلى الوضوح والتحرك المسؤول.`, exp: "surprised", actA: "interview", actB: "talk", atmo: "dust" },
          { h: `السيناريوهات المتوقعة`, n: `يشير محللون إلى أن الأيام القادمة ستكون حاسمة في تحديد الاتجاه النهائي لقضية ${T}.`, exp: "determined", actA: "present", actB: "think", atmo: "none" },
          { h: `ختام النشرة الإخبارية`, n: `إلى هنا نصل إلى ختام هذه التغطية الخاصة بـ${T}، وسنوافيكم بكل جديد حال وروده.`, exp: "calm", actA: "bow_greet", actB: "present", atmo: "none" },
        ];
      case "news_article":
        return [
          { h: `الخلاصة: ${TS}`, n: `في تطور لافت، يتصدّر موضوع ${T} المشهد وسط اهتمام متزايد بتفاصيله وأسبابه وتبعاته.`, exp: "determined", actA: "present", actB: "point", atmo: "none" },
          { h: `كيف بدأت القصة؟`, n: `بدأ الاهتمام بـ${T} حين ظهرت مؤشرات واضحة دفعت المختصين إلى إعادة قراءة المعطيات الأساسية.`, exp: "curious", actA: "read_study", actB: "examine", atmo: "dust" },
          { h: `البيانات والأطراف المعنية`, n: `تربط القراءات التحليلية بين ${T} وعدة عوامل متداخلة تؤثر مباشرة في قرارات الأطراف المعنية.`, exp: "calm", actA: "type_work", actB: "talk", atmo: "none" },
          { h: `نقاط الخلاف والاتفاق`, n: `بينما يتفق المتابعون على أهمية ${T}، يظل الجدل قائماً حول الطريقة الأفضل للتعامل مع تحدياته.`, exp: "curious", actA: "talk", actB: "sit_converse", atmo: "none" },
          { h: `ماذا تعني هذه المرحلة؟`, n: `تمثل هذه المرحلة اختباراً عملياً حول ${T}، حيث تكشف الوقائع الفارق بين الوعود والنتائج الفعلية.`, exp: "determined", actA: "present", actB: "think", atmo: "sparks" },
          { h: `خلاصة المقال الصحفي`, n: `يبقى ملف ${T} مفتوحاً على احتمالات متعددة تتطلب متابعة هادئة قائمة على الحقائق لا الانطباعات.`, exp: "calm", actA: "present", actB: "wave", atmo: "none" },
        ];
      case "scientific_article":
        return [
          { h: `السؤال البحثي: ${TS}`, n: `تتناول هذه الورقة العلمية ظاهرة ${T} من منظور تحليلي يسعى لتفسير أسبابها وآليات عملها بدقة.`, exp: "curious", actA: "examine", actB: "read_study", atmo: "dust" },
          { h: `الإطار النظري لـ${K(0)}`, n: `تستند دراسة ${T} إلى مبادئ علمية دقيقة تربط بين السبب والنتيجة ضمن نماذج قابلة للتحقق والقياس.`, exp: "calm", actA: "type_work", actB: "present", atmo: "none" },
          { h: `آلية العمل من الداخل`, n: `عند فحص ${T} تحت المجهر البحثي تتضح التفاعلات الأساسية التي تتحكم في شدته وتغيّراته بمرور الوقت.`, exp: "curious", actA: "examine", actB: "point", atmo: "sparks" },
          { h: `الأدلة والملاحظات`, n: `تشير الملاحظات المنهجية حول ${T} إلى أنماط متكررة تساعد الباحثين على التنبؤ بالنتائج بدقة أكبر.`, exp: "determined", actA: "read_study", actB: "type_work", atmo: "none" },
          { h: `التطبيقات العملية والحدود`, n: `تفتح نتائج دراسة ${T} باباً لتطبيقات عملية مفيدة، غير أن الباحثين يؤكدون ضرورة توسيع التجارب لتقليل هامش الخطأ.`, exp: "calm", actA: "present", actB: "think", atmo: "fireflies" },
          { h: `الخلاصة العلمية`, n: `تؤكد المعطيات الحالية أن الفهم العلمي الرصين لـ${T} هو الأساس لاتخاذ قرارات أدق في المستقبل.`, exp: "happy", actA: "present", actB: "wave", atmo: "stars" },
        ];
      case "documentary":
        return [
          { h: `مدخل وثائقي: ${TS}`, n: `وراء كل حقيقة كبرى قصة لم تُروَ كاملة بعد، واليوم نفتح ملف ${T} لنتأمل جذوره وأسراره.`, exp: "calm", actA: "present", actB: "look_around", atmo: "dust" },
          { h: `الجذور الأولى لـ${K(0)}`, n: `تعود بدايات ${T} إلى ظروف متشابكة شكّلت ملامحه الأولى قبل أن يصبح حاضراً في قلب النقاش العام.`, exp: "curious", actA: "read_study", actB: "walk", atmo: "dust" },
          { h: `لحظة التحول الفارقة`, n: `ثم جاءت نقطة التحول التي نقلت ${T} من هامش الاهتمام إلى صدارة المشهد، مخلّفة أثراً عميقاً لا يمحى.`, exp: "surprised", actA: "point", actB: "examine", atmo: "sparks" },
          { h: `قراءة الأسباب العميقة`, n: `عندما نربط بين الأحداث ندرك أن ${T} لم يكن صدفة عابرة، بل نتيجة طبيعية لتراكمات طويلة وممتدة.`, exp: "determined", actA: "think", actB: "read_study", atmo: "none" },
          { h: `الأثر الإنساني والعالمي`, n: `يمسّ ${T} حياة الناس بطرق ظاهرة وخفية، ويعيد تشكيل نظرتنا إلى المستقبل وخياراتنا فيه.`, exp: "sad", actA: "talk", actB: "sit_converse", atmo: "fireflies" },
          { h: `خاتمة الوثائقي`, n: `وهكذا يظل ${T} شاهداً على كيف تصنع التفاصيل الصغيرة تحولات كبرى تمتد عبر الأجيال.`, exp: "calm", actA: "present", actB: "bow_greet", atmo: "stars" },
        ];
      case "educational_explainer":
        return [
          { h: `ما حقيقة ${TS}؟`, n: `هل تساءلت يوماً كيف يعمل ${T} حقاً؟ في دقائق بسيطة سنفكك الفكرة خطوة بخطوة بوضوح تام.`, exp: "happy", actA: "present", actB: "wave", atmo: "none" },
          { h: `الفكرة الأساسية ببساطة`, n: `بأبسط عبارة، يدور ${T} حول آلية محددة تربط عناصره معاً لتحقيق نتيجة يمكن ملاحظتها بسهولة.`, exp: "curious", actA: "point", actB: "read_study", atmo: "dust" },
          { h: `مثال عملي من واقعنا`, n: `لفهم ${T} أسرع، تخيّله في حياتنا اليومية حين نرى أثره المباشر في المواقف والقرارات التي نواجهها.`, exp: "happy", actA: "present", actB: "talk", atmo: "fireflies" },
          { h: `خطأ شائع نحتاج تصحيحه`, n: `يظن كثيرون أن ${T} أمر معقّد أو أحادي البُعد، لكن الواقع يوضح أنه يتكون من خطوات مترابطة ومنطقية.`, exp: "surprised", actA: "think", actB: "examine", atmo: "none" },
          { h: `كيف تستفيد من الفهم؟`, n: `حين تستوعب جوهر ${T} تصبح أقدر على التمييز بين المعلومات الدقيقة والآراء المبالغ فيها.`, exp: "determined", actA: "present", actB: "celebrate", atmo: "sparks" },
          { h: `الخلاصة في جملة واحدة`, n: `باختصار: فهم ${T} يبدأ بتقسيمه إلى أفكار واضحة وربطه بالواقع العملي خطوة بخطوة.`, exp: "happy", actA: "celebrate", actB: "wave", atmo: "confetti" },
        ];
      case "summary":
        return [
          { h: `الفكرة المحورية: ${TS}`, n: `الملخص المباشر: يتمحور ${T} حول قضية رئيسية لها انعكاسات واضحة على الفهم والقرار العملي.`, exp: "determined", actA: "present", actB: "point", atmo: "none" },
          { h: `النقطة الأهم في ${K(0)}`, n: `أولاً، يكشف التركيز على ${T} عن العناصر الجوهرية التي تصنع الفارق الحقيقي دون الدخول في حشو جانبي.`, exp: "calm", actA: "read_study", actB: "present", atmo: "none" },
          { h: `العامل الحاسم`, n: `ثانياً، يعتمد مسار ${T} على توازن دقيق بين الفرص المتاحة والتحديات التي تتطلب معالجة واعية.`, exp: "curious", actA: "think", actB: "examine", atmo: "none" },
          { h: `التداعيات السريعة`, n: `ثالثاً، تظهر نتائج ${T} سريعاً في سلوك الأطراف المعنية ومستوى الأولويات المطروحة حالياً.`, exp: "determined", actA: "point", actB: "talk", atmo: "sparks" },
          { h: `النتيجة النهائية`, n: `الخلاصة التنفيذية: قراءة ${T} بوضوح تساعد على اختيار المسار الأكثر كفاءة واستدامة.`, exp: "happy", actA: "present", actB: "wave", atmo: "none" },
        ];
      case "drama":
        return [
          { h: `بداية الاختبار: ${TS}`, n: `لم يكن ${T} مجرد خبر عابر في ذلك المساء؛ لقد كان اللحظة التي تكسّر فيها الصمت وتبدلت فيها الوجوه.`, exp: "sad", actA: "sad_slump", actB: "think", atmo: "rain" },
          { h: `ثقل القرار الصعب`, n: `وقف الجميع وجهاً لوجه أمام حقيقة ${T}، وكل خيار مطروح كان يحمل ثمناً باهظاً لا يمكن تجاهله.`, exp: "scared", actA: "talk", actB: "scared_recoil", atmo: "rain" },
          { h: `لحظة المواجهة`, n: `حين بلغ التوتر ذروته بسبب ${T}، انكشفت الدوافع الحقيقية وسقطت الأقنعة التي أخفتها المجاملات طويلاً.`, exp: "angry", actA: "point", actB: "shield_guard", atmo: "sparks" },
          { h: `الصراع الداخلي`, n: `في السكون الذي أعقب العاصفة، أدرك أبطال الحكاية أن النجاة من أزمة ${T} تبدأ بمواجهة الذات بصدق.`, exp: "sad", actA: "pray_reflect", actB: "sad_slump", atmo: "dust" },
          { h: `نقطة التحول الإنسانية`, n: `رغم الخسائر، فتح ${T} نافذة صغيرة للأمل حين اختار الأبطال التكاتف بدلاً من الانكسار.`, exp: "determined", actA: "climb_reach", actB: "talk", atmo: "fireflies" },
          { h: `نهاية لا تُنسى`, n: `انتهى الفصل الأصعب من ${T}، لكن أثره بقي محفوراً في الذاكرة كدرس قاسٍ عن القيمة الحقيقية للصمود.`, exp: "calm", actA: "bow_greet", actB: "think", atmo: "stars" },
        ];
      case "comedy":
        return [
          { h: `كارثة طريفة مع ${TS}`, n: `كل ما أرادوه هو التعامل مع ${T} بهدوء وذكاء، فانتهى بهم الأمر إلى أكثر موقف مضحك في حياتهم!`, exp: "happy", actA: "wave", actB: "jump", atmo: "confetti" },
          { h: `خطة عبقرية… نظرياً!`, n: `بدأت القصة باقتراح واثق جداً حول ${T}، لكن أول دقيقة أثبتت أن الخطة لا تصمد أمام الواقع.`, exp: "excited", actA: "point", actB: "look_around", atmo: "sparks" },
          { h: `سوء فهم يتضخم`, n: `حاول الجميع إصلاح الموقف المتعلق بـ${T}، فزاد الطين بلة وبدأت المفارقات المضحكة تتوالى بلا توقف.`, exp: "surprised", actA: "run", actB: "scared_recoil", atmo: "confetti" },
          { h: `ذروة الفوضى المرحة`, n: `في تلك اللحظة تحديداً، لو كان لموضوع ${T} لسان لضحك هو الآخر من جدّيتهم المبالغ فيها!`, exp: "excited", actA: "dance", actB: "wave", atmo: "sparks" },
          { h: `الحل الأغرب على الإطلاق`, n: `الغريب أن الحل البسيط الذي تجاهلوه طوال الوقت بشأن ${T} كان أمام أعينهم منذ الثانية الأولى.`, exp: "happy", actA: "celebrate", actB: "jump", atmo: "confetti" },
          { h: `نكتة الختام`, n: `انتهت مغامرة ${T} بضحكة عالية ووعد جديد: المرة القادمة نقرأ التعليمات قبل أن نتصرف كخبراء!`, exp: "happy", actA: "celebrate", actB: "dance", atmo: "confetti" },
        ];
      case "kids_story":
        return [
          { h: `مغامرة ممتعة: ${TS}`, n: `في يوم مشمس وجميل، قرر الأصدقاء الصغار اكتشاف عالم ${T} الرائع بقلوب مليئة بالفضول والابتسامة.`, exp: "happy", actA: "wave", actB: "jump", atmo: "fireflies" },
          { h: `السؤال العجيب`, n: `طرح الأصدقاء سؤالاً ذكياً عن ${T}، وبدأوا يجمعون الإشارات والقصص اللطيفة مثل مستكشفين صغار.`, exp: "curious", actA: "examine", actB: "point", atmo: "stars" },
          { h: `موقف يحتاج شجاعة`, n: `عندما واجهوا تحدياً صغيراً في طريق ${T}، تذكّروا أن الهدوء والتفكير السليم يجعلان كل صعب سهلاً.`, exp: "surprised", actA: "think", actB: "look_around", atmo: "dust" },
          { h: `قوة التعاون والصداقة`, n: `تعاون الجميع معاً في فكرة مبتكرة حول ${T}، فنجحوا حين جمعوا طيبة قلوبهم مع ذكائهم الجميل.`, exp: "excited", actA: "celebrate", actB: "walk", atmo: "sparks" },
          { h: `الدرس الجميل للجميع`, n: `تعلّم الأصدقاء من ${T} أن الفضول واللطف وحب المعرفة هي أجمل الكنوز التي نكبر بها.`, exp: "happy", actA: "bow_greet", actB: "wave", atmo: "confetti" },
        ];
      case "adult_story":
        return [
          { h: `وجه آخر لـ${TS}`, n: `في عالم الكبار لا تأتي الأسئلة بإجابات بيضاء أو سوداء؛ هكذا بدا ${T} حين أُعيدت قراءته بلا أوهام.`, exp: "calm", actA: "think", actB: "sit_converse", atmo: "rain" },
          { h: `ثمن الاختيارات`, n: `وراء واجهة ${T} الهادئة، كانت هناك تنازلات صامتة وخيارات معقّدة لم يجرؤ كثيرون على البوح بها.`, exp: "sad", actA: "read_study", actB: "think", atmo: "dust" },
          { h: `مواجهة الحقيقة المربكة`, n: `مع مرور الوقت كشف ${T} التناقض بين ما نعلنه أمام الناس وما نخشاه حقاً في لحظات الصدق مع النفس.`, exp: "curious", actA: "talk", actB: "examine", atmo: "rain" },
          { h: `قرار بلا ضمانات`, n: `كان لا بد من حسم الموقف تجاه ${T} رغم غياب الضمانات؛ فالتردد الطويل أحياناً أقسى من الخطأ نفسه.`, exp: "determined", actA: "present", actB: "walk", atmo: "none" },
          { h: `اتزان بعد العاصفة`, n: `لم يترك ${T} نهاية خيالية مريحة، لكنه منح أصحابه وعياً أعمق وقدرة أصدق على فهم الحياة.`, exp: "calm", actA: "bow_greet", actB: "think", atmo: "stars" },
        ];
      case "coded_allegory":
        return [
          { h: `شفرة البداية: ${TS}`, n: `في مدينة المرايا الموصدة، لم يكن يُنطق باسم ${T} جهراً، بل كان يُهمس به كإشارة يفهمها العارفون وحدهم.`, exp: "curious", actA: "examine", actB: "think", atmo: "fireflies" },
          { h: `المفتاح المخفي في الظل`, n: `تحت فانوس واحد يقاوم الريح، ظهرت أول علامة تشير إلى جوهر ${T} المختبئ خلف ستار من الرموز.`, exp: "surprised", actA: "point", actB: "look_around", atmo: "stars" },
          { h: `حوار ذو معنيين`, n: `تبادل الحكماء حديثاً مبطّناً عن ${T}؛ ظاهره حكاية عابرة، وباطنه تحذير عميق لمن يقرأ ما بين السطور.`, exp: "calm", actA: "sit_converse", actB: "pray_reflect", atmo: "dust" },
          { h: `سقوط القناع الزائف`, n: `حين تشقّق الحبر المستعار انكشفت حقيقة ${T} كما هي، فبدا أن ما خاف الناس منه كان انعكاساً لصمتهم.`, exp: "determined", actA: "shield_guard", actB: "examine", atmo: "sparks" },
          { h: `رسالة إلى من يفك الشفرة`, n: `تُغلق الحكاية أبوابها على لغز ${T} مفتوحاً: الحكمة لا تُعطى لمن يسمع الصوت، بل لمن يفهم الصمت.`, exp: "calm", actA: "bow_greet", actB: "think", atmo: "stars" },
        ];
      case "political_story":
        return [
          { h: `رقعة الشطرنج: ${TS}`, n: `على رقعة السياسة الدولية لا توجد حركة بريئة؛ وهكذا يتحول ملف ${T} إلى اختبار دقيق لموازين القوى.`, exp: "determined", actA: "present", actB: "point", atmo: "none" },
          { h: `المصالح خلف الكواليس`, n: `بينما تُرفع الشعارات في العلن، تُرسم حسابات ${T} الفعلية في غرف مغلقة تحكمها المصالح الباردة لا العواطف.`, exp: "curious", actA: "sit_converse", actB: "think", atmo: "dust" },
          { h: `تقاطع التحالفات والضغوط`, n: `تتحرك الأطراف الإقليمية والدولية تجاه ${T} بحذر محسوب، فكل تحالف اليوم قد يتبدل غداً مع تغيّر الكلفة.`, exp: "calm", actA: "talk", actB: "read_study", atmo: "none" },
          { h: `الخطاب الإعلامي والواقع`, n: `تتسع الفجوة أحياناً بين الرواية الرسمية لـ${T} والوقائع على الأرض، مما يرفع منسوب التوتر والتوقعات.`, exp: "surprised", actA: "interview", actB: "present", atmo: "sparks" },
          { h: `ورقة التفاوض الحاسمة`, n: `يدرك صناع القرار أن حسم ملف ${T} يتطلب قراءة دقيقة لنقطة التوازن التي تحفظ المصالح دون انزلاق نحو التصعيد.`, exp: "determined", actA: "point", actB: "think", atmo: "none" },
          { h: `سيناريوهات المرحلة المقبلة`, n: `يبقى مستقبل ${T} رهيناً بقدرة الفاعلين السياسيين على إدارة الخلاف بعقلانية قبل أن تتبدل قواعد اللعبة.`, exp: "calm", actA: "present", actB: "bow_greet", atmo: "stars" },
        ];
      case "novel":
        return [
          { h: `الفصل الأول: ظل ${TS}`, n: `كانت بداية الحكاية هادئة كما يليق بالعواصف البعيدة؛ هكذا تسلّل ${T} إلى تفاصيل المكان دون استئذان.`, exp: "calm", actA: "walk", actB: "look_around", atmo: "dust" },
          { h: `تفصيل صغير يصنع المعنى`, n: `في ذاكرة الصفحات الأولى، لمعت علامة مرتبطة بـ${T} أيقظت أسئلة قديمة ظلّت نائمة طويلاً.`, exp: "curious", actA: "read_study", actB: "think", atmo: "fireflies" },
          { h: `اتساع الفجوة`, n: `مع تقدم الفصول ازداد حضور ${T} ثقلاً، وكأن الزمن نفسه بات يدور حول تلك اللحظة المعلّقة.`, exp: "sad", actA: "sad_slump", actB: "sit_converse", atmo: "rain" },
          { h: `ذروة الاعتراف`, n: `جاء المساء الذي لم يعد فيه للهروب مكان، فتلاقت النظرات أمام حقيقة ${T} العارية لأول مرة.`, exp: "determined", actA: "talk", actB: "point", atmo: "sparks" },
          { h: `صدى الفصل الأخير`, n: `حين انطوت الصفحة الأخيرة على ${T}، بقي أثره يمشي بين السطور كما يبقى العطر بعد رحيل صاحبه.`, exp: "calm", actA: "bow_greet", actB: "think", atmo: "stars" },
        ];
      default:
        return [
          { h: `بداية قصة ${TS}`, n: `نبدأ حكايتنا مباشرة مع ${T}، لنكتشف معاً لماذا استحوذ هذا الموضوع على اهتمام الجميع.`, exp: "curious", actA: "present", actB: "wave", atmo: "dust" },
          { h: `أول خيط في ${K(0)}`, n: `مع الاقتراب أكثر من ${T} تظهر تفاصيل لافتة تكشف عمق الفكرة وتفسر جانبها الأهم.`, exp: "surprised", actA: "point", actB: "examine", atmo: "fireflies" },
          { h: `التحدي الحقيقي`, n: `هنا يظهر الاختبار الأبرز المرتبط بـ${T}، حيث تتشابك الظروف وتحتاج كل خطوة إلى تفكير دقيق.`, exp: "determined", actA: "think", actB: "talk", atmo: "sparks" },
          { h: `لحظة الوضوح`, n: `حين تجتمع الصورة الكاملة حول ${T} يتضح الحل وتتبدد الكثير من التساؤلات التي بدأت بها القصة.`, exp: "excited", actA: "celebrate", actB: "point", atmo: "stars" },
          { h: `الخلاصة الختامية`, n: `وهكذا نصل في قصة ${T} إلى نتيجة واضحة تمنحنا نظرة أعمق ورسالة تبقى في الذاكرة.`, exp: "happy", actA: "wave", actB: "celebrate", atmo: "confetti" },
        ];
    }
  };

  const buildEnStyleBeats = (): Beat[] => {
    switch (scriptType) {
      case "press_report":
        return [
          { h: `Press Report: ${TS}`, n: `In this special press report, we examine ${T} and why it is drawing urgent attention right now.`, exp: "determined", actA: "interview", actB: "present", atmo: "dust" },
          { h: `Background on ${K(0)}`, n: `Verified context shows that ${T} grew out of accumulating developments that remain unresolved.`, exp: "curious", actA: "read_study", actB: "examine", atmo: "none" },
          { h: `Voices on the Ground`, n: `Observers following ${T} closely note its tangible daily impact on the people most affected.`, exp: "calm", actA: "interview", actB: "talk", atmo: "dust" },
          { h: `Competing Perspectives`, n: `Reaction around ${T} is sharply divided between those seeing opportunity and those warning of risks.`, exp: "curious", actA: "talk", actB: "sit_converse", atmo: "none" },
          { h: `Closing Assessment`, n: `Until every fact about ${T} is confirmed, grounded reporting remains the clearest path forward.`, exp: "calm", actA: "present", actB: "wave", atmo: "none" },
        ];
      case "news_bulletin":
        return [
          { h: `Breaking: ${TS}`, n: `Good evening. Our top story tonight focuses on the latest developments surrounding ${T}.`, exp: "determined", actA: "present", actB: "interview", atmo: "none" },
          { h: `Key Developments`, n: `Attention is intensifying around ${T} as audiences await official updates and next steps.`, exp: "curious", actA: "present", actB: "talk", atmo: "sparks" },
          { h: `Wider Reaction`, n: `Public and expert responses to ${T} reflect growing calls for clarity and decisive action.`, exp: "surprised", actA: "interview", actB: "talk", atmo: "dust" },
          { h: `What Comes Next`, n: `Analysts say the coming days will prove decisive in shaping the trajectory of ${T}.`, exp: "determined", actA: "present", actB: "think", atmo: "none" },
          { h: `Bulletin Sign-Off`, n: `That concludes our update on ${T}. We will continue bringing verified developments as they unfold.`, exp: "calm", actA: "bow_greet", actB: "present", atmo: "none" },
        ];
      case "scientific_article":
        return [
          { h: `Hypothesis: ${TS}`, n: `This scientific overview examines ${T}, asking what mechanisms explain how it behaves.`, exp: "curious", actA: "examine", actB: "read_study", atmo: "dust" },
          { h: `Core Mechanism`, n: `Closer study of ${T} reveals measurable interactions that drive its patterns and outcomes.`, exp: "calm", actA: "type_work", actB: "point", atmo: "sparks" },
          { h: `Observed Evidence`, n: `Methodical observation around ${T} highlights consistent signals that guide stronger hypotheses.`, exp: "determined", actA: "read_study", actB: "type_work", atmo: "none" },
          { h: `Applications & Limits`, n: `Findings on ${T} unlock practical benefits, while researchers stress the need for wider testing.`, exp: "calm", actA: "present", actB: "think", atmo: "fireflies" },
          { h: `Scientific Conclusion`, n: `Rigorous understanding of ${T} gives society a reliable foundation for smarter future decisions.`, exp: "happy", actA: "present", actB: "wave", atmo: "stars" },
        ];
      case "comedy":
        return [
          { h: `Comedy Hour: ${TS}`, n: `Everyone swore they had a genius plan for ${T}—which is usually how the funniest chaos begins!`, exp: "happy", actA: "wave", actB: "jump", atmo: "confetti" },
          { h: `Theory vs Reality`, n: `The confident blueprint for ${T} survived exactly thirty seconds before reality laughed back.`, exp: "excited", actA: "point", actB: "look_around", atmo: "sparks" },
          { h: `Escalating Confusion`, n: `Trying to fix ${T} only doubled the silliness until nobody remembered who started it.`, exp: "surprised", actA: "run", actB: "scared_recoil", atmo: "confetti" },
          { h: `The Ridiculous Fix`, n: `Naturally, the simplest answer to ${T} was sitting right in front of them the entire time.`, exp: "happy", actA: "celebrate", actB: "dance", atmo: "confetti" },
          { h: `Punchline Finale`, n: `They survived ${T} laughing—with one promise: read the instructions before playing expert!`, exp: "happy", actA: "celebrate", actB: "wave", atmo: "confetti" },
        ];
      case "kids_story":
        return [
          { h: `Sunny Quest: ${TS}`, n: `On a bright morning, curious young friends set out to explore the wonderful world of ${T}.`, exp: "happy", actA: "wave", actB: "jump", atmo: "fireflies" },
          { h: `A Big Question`, n: `They asked smart questions about ${T} and gathered friendly clues like real little explorers.`, exp: "curious", actA: "examine", actB: "point", atmo: "stars" },
          { h: `Teamwork Wins`, n: `When ${T} felt tricky, kindness and teamwork helped them solve the puzzle together.`, exp: "excited", actA: "celebrate", actB: "walk", atmo: "sparks" },
          { h: `The Happy Lesson`, n: `From ${T}, they learned that curiosity and helping each other make every adventure brighter!`, exp: "happy", actA: "bow_greet", actB: "wave", atmo: "confetti" },
        ];
      case "adult_story":
        return [
          { h: `Quiet Reality: ${TS}`, n: `In adult life, ${T} rarely comes with easy answers—only trade-offs hidden beneath calm surfaces.`, exp: "calm", actA: "think", actB: "sit_converse", atmo: "rain" },
          { h: `Unspoken Weight`, n: `Behind ${T} sit quiet compromises and honest doubts few people ever voice aloud.`, exp: "sad", actA: "read_study", actB: "think", atmo: "dust" },
          { h: `A Hard Choice`, n: `Eventually ${T} forces a real decision without guarantees, where hesitation carries its own price.`, exp: "determined", actA: "present", actB: "walk", atmo: "none" },
          { h: `Measured Aftermath`, n: `There is no fairytale wrap to ${T}, only clearer awareness and a steadier sense of truth.`, exp: "calm", actA: "bow_greet", actB: "think", atmo: "stars" },
        ];
      case "coded_allegory":
        return [
          { h: `The Cipher: ${TS}`, n: `In the city of glass mirrors, nobody spoke of ${T} plainly; it traveled only in whispered symbols.`, exp: "curious", actA: "examine", actB: "think", atmo: "fireflies" },
          { h: `Hidden Lantern`, n: `Beneath one flickering lantern, the first veiled clue about ${T} waited for observant eyes.`, exp: "surprised", actA: "point", actB: "look_around", atmo: "stars" },
          { h: `Double Meanings`, n: `The elders spoke in riddles about ${T}—simple on the surface, sharp to those reading between lines.`, exp: "calm", actA: "sit_converse", actB: "pray_reflect", atmo: "dust" },
          { h: `Open Riddle`, n: `The allegory of ${T} closes quietly: wisdom belongs not to the loudest voice, but to the decoder.`, exp: "calm", actA: "bow_greet", actB: "think", atmo: "stars" },
        ];
      case "political_story":
        return [
          { h: `Power Board: ${TS}`, n: `On the political chessboard no move is accidental, turning ${T} into a test of strategic balance.`, exp: "determined", actA: "present", actB: "point", atmo: "none" },
          { h: `Behind Closed Doors`, n: `While slogans echo publicly, real calculations around ${T} unfold quietly around interests and leverage.`, exp: "curious", actA: "sit_converse", actB: "think", atmo: "dust" },
          { h: `Shifting Alliances`, n: `Every actor watching ${T} weighs coalitions carefully, knowing today's pact shifts with tomorrow's cost.`, exp: "calm", actA: "talk", actB: "read_study", atmo: "none" },
          { h: `Strategic Outlook`, n: `The future of ${T} depends on disciplined diplomacy before competing narratives harden into crisis.`, exp: "calm", actA: "present", actB: "bow_greet", atmo: "stars" },
        ];
      case "drama":
        return [
          { h: `Breaking Point: ${TS}`, n: `${T} was never just a headline that night—it was the moment silence broke and stakes became personal.`, exp: "sad", actA: "sad_slump", actB: "think", atmo: "rain" },
          { h: `Weight of the Truth`, n: `Facing ${T} forced hard sacrifices and stripped away every polite disguise in the room.`, exp: "scared", actA: "talk", actB: "scared_recoil", atmo: "rain" },
          { h: `Turning Point`, n: `Out of the hardest hour of ${T}, resilience emerged when trust outweighed fear.`, exp: "determined", actA: "climb_reach", actB: "talk", atmo: "fireflies" },
          { h: `Lasting Echo`, n: `When ${T} settled, its lesson stayed etched deeply as a testament to courage under pressure.`, exp: "calm", actA: "bow_greet", actB: "think", atmo: "stars" },
        ];
      default:
        return [
          { h: `Opening: ${TS}`, n: `We step straight into ${T}, uncovering why this subject matters and what makes it compelling.`, exp: "curious", actA: "present", actB: "wave", atmo: "dust" },
          { h: `Closer Look at ${K(0)}`, n: `Examining ${T} reveals essential details that shift how the entire picture fits together.`, exp: "surprised", actA: "point", actB: "examine", atmo: "fireflies" },
          { h: `Core Challenge`, n: `The real test inside ${T} lies in balancing competing realities with clear judgment.`, exp: "determined", actA: "think", actB: "talk", atmo: "sparks" },
          { h: `Decisive Insight`, n: `Once the pieces of ${T} align, the central takeaway becomes unmistakably clear.`, exp: "excited", actA: "celebrate", actB: "point", atmo: "stars" },
          { h: `Final Takeaway`, n: `We close our look at ${T} with a focused insight worth remembering long after the screen fades.`, exp: "happy", actA: "wave", actB: "celebrate", atmo: "confetti" },
        ];
    }
  };

  const buildArExpansionBeats = (): Beat[] => [
    { h: `السياق الزمني لـ${TS}`, n: `عند تتبّع التسلسل الزمني لـ${T} يتضح أن التحولات المتراكمة هي التي صنعت المشهد الحالي خطوة بعد أخرى.`, exp: "curious", actA: "read_study", actB: "examine", atmo: "dust" },
    { h: `الزاوية الإنسانية في ${TS}`, n: `وراء الأرقام والعناوين المرتبطة بـ${T}، تبقى قصص الناس اليومية وتجاربهم المباشرة هي المرآة الأصدق للأثر الحقيقي.`, exp: "sad", actA: "talk", actB: "sit_converse", atmo: "fireflies" },
    { h: `الأبعاد الاقتصادية والعملية`, n: `يتداخل ملف ${T} مع الحسابات العملية والموارد المتاحة، مما يدفع المؤسسات والأفراد إلى إعادة ترتيب أولوياتهم.`, exp: "determined", actA: "present", actB: "point", atmo: "none" },
    { h: `العوامل الأقل ظهوراً`, n: `كثير من النقاشات حول ${T} تتجاهل عوامل جانبية دقيقة، رغم أن هذه التفاصيل الصغيرة تحدد أحياناً مسار النتيجة كلها.`, exp: "curious", actA: "examine", actB: "think", atmo: "dust" },
    { h: `مقارنة مع تجارب مشابهة`, n: `حين نقارن ${T} بحالات مشابهة في التاريخ القريب نكتشف أنماطاً متكررة تساعد على فهم ما قد يحدث تالياً.`, exp: "calm", actA: "read_study", actB: "present", atmo: "none" },
    { h: `أبرز التحديات والعقبات`, n: `لا يخلو التعامل مع ${T} من عقبات حقيقية تتطلب وقتاً ومثابرة ورؤية هادئة بعيدة عن ردود الفعل السريعة.`, exp: "scared", actA: "think", actB: "shield_guard", atmo: "rain" },
    { h: `وجهات النظر المتعارضة`, n: `ينقسم المراقبون بشأن ${T} بين متفائل يرى فيه فرصة نادرة، ومتحفّظ يحذّر من التسرّع قبل اكتمال المعطيات.`, exp: "surprised", actA: "interview", actB: "talk", atmo: "sparks" },
    { h: `مؤشرات التغيير القادمة`, n: `بدأت تظهر إشارات أولية تشير إلى أن المرحلة المقبلة من ${T} قد تحمل معطيات مختلفة تماماً عن السابق.`, exp: "excited", actA: "point", actB: "look_around", atmo: "stars" },
    { h: `دروس من قلب التجربة`, n: `أثبتت الوقائع المرتبطة بـ${T} أن التحقق الهادئ والتخطيط المرن يتفوقان دائماً على التخمينات المستعجلة.`, exp: "determined", actA: "present", actB: "think", atmo: "none" },
    { h: `الأثر الثقافي والمجتمعي`, n: `تجاوز حضور ${T} دائرته الضيقة ليترك بصمة واضحة في الوعي العام وأسلوب تفكير الأجيال المختلفة.`, exp: "calm", actA: "sit_converse", actB: "walk", atmo: "fireflies" },
    { h: `الفرصة الكامنة للمستقبل`, n: `رغم صعوبة التحديات، يفتح فهم ${T} بعمق الباب أمام حلول مبتكرة توازن بين الطموح والواقعية.`, exp: "happy", actA: "climb_reach", actB: "celebrate", atmo: "sparks" },
    { h: `نظرة استشرافية أخيرة`, n: `يبقى الأفق المفتوح أمام ${T} مرهوناً بمدى وعينا اليوم بالتفاصيل التي نصنع بها الغد.`, exp: "calm", actA: "bow_greet", actB: "wave", atmo: "stars" },
  ];

  const buildEnExpansionBeats = (): Beat[] => [
    { h: `Timeline of ${TS}`, n: `Tracing the timeline of ${T} shows how smaller turning points steadily built today's bigger picture.`, exp: "curious", actA: "read_study", actB: "examine", atmo: "dust" },
    { h: `The Human Impact`, n: `Beyond headlines about ${T}, everyday lived experiences reveal its most honest and lasting impact.`, exp: "sad", actA: "talk", actB: "sit_converse", atmo: "fireflies" },
    { h: `Practical Stakes`, n: `Real resources and choices intersect around ${T}, pushing teams and communities to rethink priorities.`, exp: "determined", actA: "present", actB: "point", atmo: "none" },
    { h: `Hidden Factors`, n: `Public debates on ${T} often overlook quieter variables that ultimately shape how the story unfolds.`, exp: "curious", actA: "examine", actB: "think", atmo: "dust" },
    { h: `Lessons from Parallels`, n: `Comparing ${T} with similar cases reveals recurring patterns that sharpen what we expect next.`, exp: "calm", actA: "read_study", actB: "present", atmo: "none" },
    { h: `Key Obstacles Ahead`, n: `Navigating ${T} comes with real friction that rewards patience over rushed reactions.`, exp: "scared", actA: "think", actB: "shield_guard", atmo: "rain" },
    { h: `Opposing Viewpoints`, n: `Voices watching ${T} split between cautious critics warning of risk and optimists spotting opportunity.`, exp: "surprised", actA: "interview", actB: "talk", atmo: "sparks" },
    { h: `Early Signals of Change`, n: `Fresh indicators suggest the next chapter of ${T} could look markedly different from the past.`, exp: "excited", actA: "point", actB: "look_around", atmo: "stars" },
    { h: `What Experience Teaches`, n: `Evidence around ${T} shows that steady verification consistently beats hasty guesswork.`, exp: "determined", actA: "present", actB: "think", atmo: "none" },
    { h: `Broader Cultural Echo`, n: `Over time, ${T} has reached beyond its original circle to shape conversations across generations.`, exp: "calm", actA: "sit_converse", actB: "walk", atmo: "fireflies" },
    { h: `Opening for Better Ideas`, n: `Even amid challenges, understanding ${T} clearly unlocks smarter and more grounded solutions.`, exp: "happy", actA: "climb_reach", actB: "celebrate", atmo: "sparks" },
    { h: `Looking Ahead`, n: `Where ${T} goes from here depends on the clarity and foresight brought to today's decisions.`, exp: "calm", actA: "bow_greet", actB: "wave", atmo: "stars" },
  ];

  // Parse optional [Section] tags embedded in factual source text so headlines reflect real subtopics!
  const sectionForChunk: string[] = [];
  const rawParagraphLines = opts.sourceText
    .split(/\r?\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  const cleanFactChunks: Array<{ section: string; text: string }> = [];
  const seenFactKey = new Set<string>();
  for (const line of rawParagraphLines) {
    const m = line.match(/^\[([^\]]{2,42})\]\s+(.+)$/);
    const sec = m ? stripSourceMetadataAndUrls(m[1]).trim() : "";
    const body = stripSourceMetadataAndUrls(m ? m[2] : line).trim();
    if (body.length < 24 || !isTextMatchingOutputLang(body, opts.outputLang)) continue;
    if (boilerplateRe.test(body)) continue;
    const fk = normalizeDedupeKey(body);
    if (!fk || seenFactKey.has(fk)) continue;
    seenFactKey.add(fk);
    cleanFactChunks.push({ section: sec, text: sanitizeTtsNarration(body, opts.outputLang) });
  }

  // Prefer structured researched facts when present, otherwise plain sourceChunks
  const activeFacts: Array<{ section: string; text: string }> =
    cleanFactChunks.length >= 2
      ? cleanFactChunks
      : sourceChunks.map((text) => ({ section: "", text }));

  // Clean Arabic preposition attachments (avoid ugly "لـالذكاء" / "لـتاريخ")
  const arLi = (word: string) => {
    const w = word.trim();
    if (!w) return "";
    if (w.startsWith("ال")) return `لل${w.slice(2)}`;
    return `ل${w}`;
  };

  // Style-voice formatter that preserves EVERY real fact/date/name/number while changing the editorial style!
  const styleWrapFact = (factText: string, secName: string, idx: number, total: number): { h: string; n: string } => {
    const baseFact = factText.trim().replace(/[.。]+$/, "");
    const factWithDot = `${baseFact}.`;
    const isFirst = idx === 0;
    const isLast = idx === total - 1;
    const factLeadHeadline = (() => {
      if (secName && secName.length >= 3) return truncateWordsClean(secName, 44);
      const words = baseFact.replace(/[^\p{L}\p{N}\s-]/gu, " ").trim().split(/\s+/).filter(Boolean);
      return truncateWordsClean(words.slice(0, 5).join(" "), 44) || TS;
    })();

    if (isAr) {
      switch (scriptType) {
        case "news_bulletin":
          return {
            h: isFirst ? `عاجل: ${factLeadHeadline}` : factLeadHeadline,
            n: isFirst
              ? `أهلاً بكم؛ نستهل تغطيتنا لملف ${TS} بهذه الحقيقة الأساسية: ${factWithDot}`
              : isLast
              ? `وفي ختام النشرة حول ${TS}: ${factWithDot}`
              : `وفي سياق متصل: ${factWithDot}`,
          };
        case "press_report":
          return {
            h: isFirst ? `تقرير: ${factLeadHeadline}` : factLeadHeadline,
            n: isFirst
              ? `في هذا التقرير الصحفي حول ${TS}: ${factWithDot}`
              : isLast
              ? `ويخلص التقرير إلى معطى جوهري: ${factWithDot}`
              : factWithDot,
          };
        case "news_article":
          return {
            h: factLeadHeadline,
            n: isFirst ? `في صدارة المشهد: ${factWithDot}` : factWithDot,
          };
        case "scientific_article":
          return {
            h: isFirst ? `مدخل علمي: ${factLeadHeadline}` : factLeadHeadline,
            n: isFirst
              ? `توثّق المراجع العلمية حول ${TS} ما يلي: ${factWithDot}`
              : isLast
              ? `الخلاصة البحثية: ${factWithDot}`
              : `من الناحية التحليلية، ${factWithDot}`,
          };
        case "documentary":
          return {
            h: isFirst ? `الفصل الأول: ${factLeadHeadline}` : factLeadHeadline,
            n: isFirst
              ? `تبدأ القصة من جذورها الحقيقية: ${factWithDot}`
              : isLast
              ? `وهكذا تكتمل الصورة: ${factWithDot}`
              : factWithDot,
          };
        case "educational_explainer":
          return {
            h: isFirst ? `كيف نفهم ${TS}؟` : factLeadHeadline,
            n: isFirst
              ? `دعنا نبدأ من المعلومة الأهم ببساطة: ${factWithDot}`
              : isLast
              ? `الخلاصة التي نحتفظ بها: ${factWithDot}`
              : `معلومة مهمة أخرى: ${factWithDot}`,
          };
        case "drama":
          return {
            h: isFirst ? `بداية الفصل: ${factLeadHeadline}` : factLeadHeadline,
            n: isFirst
              ? `لم تكن البداية عادية أبداً؛ فقد شهدت الأحداث تحولاً حاسماً: ${factWithDot}`
              : isLast
              ? `وهنا تُطوى الصفحة على حقيقة لا تُنسى: ${factWithDot}`
              : `ومع تصاعد الأحداث، ${factWithDot}`,
          };
        case "comedy": {
          const comLeads = [
            "والأطرف في القصة أن",
            "والمفارقة التي لا تُصدّق أن",
            "ومن أغرب ما حدث أيضاً",
            "ولم يتوقف الموقف عند هذا الحد، إذ",
            "ومع كل ذلك، تكشف التفاصيل أن",
          ];
          return {
            h: isFirst ? `البداية الطريفة: ${factLeadHeadline}` : factLeadHeadline,
            n: isFirst
              ? `قد تظن أن قصة ${TS} جدّية تماماً، لكن اسمع هذه التفاصيل أولاً: ${factWithDot}`
              : isLast
              ? `وفي النهاية، لا بد أن نعترف بهذه المفارقة: ${factWithDot}`
              : `${comLeads[idx % comLeads.length]}: ${factWithDot}`,
          };
        }
        case "kids_story":
          return {
            h: isFirst ? `حكاية ${TS}` : factLeadHeadline,
            n: isFirst
              ? `هل تعلمون يا أصدقاء كيف بدأت قصة ${TS}؟ ${factWithDot}`
              : isLast
              ? `وما أجمل ما نتعلمه في النهاية: ${factWithDot}`
              : `وبعد ذلك اكتشفنا شيئاً رائعاً: ${factWithDot}`,
          };
        case "adult_story":
          return {
            h: factLeadHeadline,
            n: isFirst
              ? `وراء السطح الهادئ لحكاية ${TS} تكمن وقائع دقيقة: ${factWithDot}`
              : factWithDot,
          };
        case "coded_allegory":
          return {
            h: isFirst ? `الشفرة الأولى: ${factLeadHeadline}` : factLeadHeadline,
            n: isFirst
              ? `تحت طبقات الرمز في حكاية ${TS}، تهمس الوقائع بسرها الأول: ${factWithDot}`
              : isLast
              ? `ويبقى المعنى الأخير لمن يفك الإشارة: ${factWithDot}`
              : `وفي العلامة التالية من المخطوطة: ${factWithDot}`,
          };
        case "political_story":
          return {
            h: isFirst ? `قراءة سياسية: ${factLeadHeadline}` : factLeadHeadline,
            n: isFirst
              ? `لفهم موازين القوى المحيطة بـ${TS}، نعود إلى الوقائع الأساسية: ${factWithDot}`
              : isLast
              ? `وفي المحصلة الاستراتيجية: ${factWithDot}`
              : `وعلى صعيد الوقائع المؤثرة: ${factWithDot}`,
          };
        case "novel":
          return {
            h: isFirst ? `المشهد الافتتاحي: ${factLeadHeadline}` : factLeadHeadline,
            n: isFirst
              ? `تنسج الصفحات الأولى تفاصيل ${TS} بدقة: ${factWithDot}`
              : factWithDot,
          };
        case "summary":
          return {
            h: factLeadHeadline,
            n: `${idx + 1}. ${factWithDot}`,
          };
        default:
          return { h: factLeadHeadline, n: factWithDot };
      }
    }

    // English / other Latin languages
    switch (scriptType) {
      case "news_bulletin":
        return {
          h: isFirst ? `Breaking: ${factLeadHeadline}` : factLeadHeadline,
          n: isFirst ? `Leading our coverage of ${TS}: ${factWithDot}` : factWithDot,
        };
      case "press_report":
        return {
          h: isFirst ? `Report: ${factLeadHeadline}` : factLeadHeadline,
          n: isFirst ? `In this report on ${TS}, ${baseFact}.` : factWithDot,
        };
      case "scientific_article":
        return {
          h: factLeadHeadline,
          n: isFirst ? `Research evidence on ${TS} notes: ${factWithDot}` : factWithDot,
        };
      case "comedy":
        return {
          h: factLeadHeadline,
          n: isFirst ? `You thought ${TS} was simple? Listen to this: ${factWithDot}` : `And even funnier: ${factWithDot}`,
        };
      case "kids_story":
        return {
          h: factLeadHeadline,
          n: isFirst ? `Ready to discover ${TS}? ${factWithDot}` : `Next clue: ${factWithDot}`,
        };
      case "political_story":
        return {
          h: factLeadHeadline,
          n: isFirst ? `To read the balance around ${TS}: ${factWithDot}` : factWithDot,
        };
      case "coded_allegory":
        return {
          h: factLeadHeadline,
          n: isFirst ? `Beneath the veil of ${TS} lies this first clue: ${factWithDot}` : factWithDot,
        };
      default:
        return { h: factLeadHeadline, n: factWithDot };
    }
  };

  const primaryBeats = isAr ? buildArStyleBeats() : buildEnStyleBeats();
  const expansionBeats = isAr ? buildArExpansionBeats() : buildEnExpansionBeats();
  const styleBeats = [...primaryBeats, ...expansionBeats];
  const usedNarrations = new Set<string>();
  const usedHeadlines = new Set<string>();
  void sectionForChunk;
  void arLi;

  const scenes = Array.from({ length: opts.sceneCount }, (_, i) => {
    const baseAlts = SETTING_VARIETY_ALT[castMeta.setting] ?? ["city", "lab", "classroom", "stage"];
    const scSetting =
      opts.settingPreference === "home_mix"
        ? i % 2 === 0
          ? "home_inside"
          : "home_outside"
        : opts.settingPreference !== "auto" && opts.settingPreference !== "none"
        ? opts.settingPreference
        : i === 0
        ? castMeta.setting
        : baseAlts[i % baseAlts.length];
    const props = inferSceneProps(`${cleanTopic} ${vehicle || ""}`, scSetting);

    // Pick a strictly unused beat for choreography/emotion/atmosphere
    const preferredBeat = styleBeats[i % styleBeats.length];
    const unusedBeat =
      !usedHeadlines.has(normalizeDedupeKey(preferredBeat.h)) &&
      !usedNarrations.has(normalizeDedupeKey(preferredBeat.n))
        ? preferredBeat
        : styleBeats.find(
            (b) =>
              !usedHeadlines.has(normalizeDedupeKey(b.h)) &&
              !usedNarrations.has(normalizeDedupeKey(b.n))
          ) ?? preferredBeat;
    const beat = unusedBeat;

    // Prioritize REAL researched facts styled into the exact scriptType voice!
    const factEntry = i < activeFacts.length ? activeFacts[i] : null;
    const styledFact = factEntry
      ? styleWrapFact(factEntry.text, factEntry.section, i, opts.sceneCount)
      : null;
    const sourceSentence = styledFact ? styledFact.n : "";

    let finalNarration = sourceSentence || beat.n;
    const nKey = normalizeDedupeKey(finalNarration);
    if (usedNarrations.has(nKey)) {
      const alt = styleBeats.find((b) => !usedNarrations.has(normalizeDedupeKey(b.n)));
      finalNarration = alt
        ? alt.n
        : isAr
        ? `تتضح زاوية جديدة من ${T} عبر محور «${K(i)}» وما يرتبط به من تفاصيل ملموسة.`
        : `A fresh angle on ${T} emerges through "${K(i)}" and its concrete details.`;
    }
    usedNarrations.add(normalizeDedupeKey(finalNarration));

    let finalHeadline = (styledFact ? styledFact.h : beat.h).slice(0, 56);
    if (usedHeadlines.has(normalizeDedupeKey(finalHeadline))) {
      const altWords = finalNarration
        .replace(/[^\p{L}\p{N}\s]/gu, " ")
        .trim()
        .split(/\s+/)
        .slice(0, 4)
        .join(" ");
      finalHeadline = (altWords && altWords.length >= 6
        ? altWords
        : isAr
        ? `${K(i)} • مشهد ${i + 1}`
        : `${K(i)} • Scene ${i + 1}`
      ).slice(0, 56);
    }
    usedHeadlines.add(normalizeDedupeKey(finalHeadline));
    const finalEmotion = beat.exp;

    return {
      sceneNumber: i + 1,
      headline: finalHeadline,
      narration: finalNarration,
      speaker: castMeta.hero,
      emotion: finalEmotion,
      durationSec: avgSec,
      background: stylePreset.background,
      setting: scSetting,
      atmosphere: beat.atmo,
      props,
      cameraMove: ASTRA_CAMERA_ROTATION[i % ASTRA_CAMERA_ROTATION.length],
      accentColor: stylePreset.accentColor,
      textAnimation: stylePreset.textAnimation,
      textPosition: stylePreset.textPosition,
      fx: {
        speedLines: i === opts.sceneCount - 2 && stylePreset.allowSpeedLines,
        shockwave: scriptType === "comedy" && i % 3 === 2,
        slashArc: false,
        particles: stylePreset.allowParticles,
        platforms: false,
        onionSkin: false,
        godRays:
          opts.videoStyle === "pixar_3d" ||
          opts.videoStyle === "pixar_2d" ||
          opts.videoStyle === "ghibli" ||
          i === 0 ||
          i === opts.sceneCount - 1,
        bokeh: opts.videoStyle === "pixar_3d" || scriptType === "novel" || scriptType === "coded_allegory",
        energyAura: false,
        lensFlare: i === opts.sceneCount - 1,
        vignette: scriptType === "drama" || scriptType === "coded_allegory" || scriptType === "adult_story",
        cinematicBars: opts.videoStyle !== "lego",
      },
      actors: [
        {
          characterId: "hero",
          name: castMeta.hero,
          startX: 0.34,
          endX: 0.36,
          groundY: 0.78,
          facingRight: true,
          action: sourceSentence
            ? inferActionServer(`${finalHeadline} ${finalNarration}`, scSetting, finalEmotion, 0)
            : beat.actA,
          expression: finalEmotion,
        },
        {
          characterId: "companion",
          name: castMeta.buddy,
          startX: 0.66,
          endX: 0.64,
          groundY: 0.76,
          facingRight: false,
          action: sourceSentence
            ? inferActionServer(`${finalHeadline} ${finalNarration}`, scSetting, finalEmotion, 1)
            : beat.actB,
          expression: finalEmotion === "sad" || finalEmotion === "scared" ? finalEmotion : "curious",
        },
      ],
    };
  });

  return {
    storyTitle: cleanTopic,
    summary: isAr
      ? `${SCRIPT_TYPE_SPECS[scriptType].label} حول ${cleanTopic}`
      : `${SCRIPT_TYPE_SPECS[scriptType].label} on ${cleanTopic}`,
    aspect: opts.aspect,
    characters,
    scenes,
  };
}

function resolveScenePhysicsConfig(opts: {
  setting: string;
  atmosphere: string;
  emotion: string;
  action: string;
}) {
  if (opts.setting === "space") {
    return {
      enabled: true,
      preset: "zero_g_float",
      gravity: 0.4,
      restitution: 0.9,
      windX: 0.8,
      squashIntensity: 0.85,
    };
  }
  if (opts.atmosphere === "rain" || opts.emotion === "scared" || opts.emotion === "angry") {
    return {
      enabled: true,
      preset: "storm_wind",
      gravity: 10.4,
      restitution: 0.65,
      windX: 5.2,
      squashIntensity: 1.05,
    };
  }
  if (opts.atmosphere === "confetti" || opts.emotion === "excited" || opts.action === "celebrate") {
    return {
      enabled: true,
      preset: "celebration_drop",
      gravity: 8.6,
      restitution: 0.78,
      windX: 1.0,
      squashIntensity: 1.2,
    };
  }
  if (opts.action === "think" || opts.emotion === "curious") {
    return {
      enabled: true,
      preset: "domino_cascade",
      gravity: 11.2,
      restitution: 0.5,
      windX: 0.0,
      squashIntensity: 0.95,
    };
  }
  return {
    enabled: true,
    preset: "bouncy_playground",
    gravity: 9.8,
    restitution: 0.8,
    windX: 0.5,
    squashIntensity: 1.1,
  };
}

const PIXAR_HAIR_STYLE_SET = new Set([
  "short_tousled",
  "long_flowing",
  "curly_crown",
  "classic_bob",
  "hero_sweep",
  "noble_bun",
  "wizard_locks",
]);
const PIXAR_ACCESSORY_SET = new Set([
  "none",
  "glasses",
  "crown",
  "explorer_hat",
  "wizard_hat",
  "backpack",
  "wings",
  "cape",
  "lantern_staff",
  "headphones",
]);
const PIXAR_LANDMARK_SET = new Set([
  "auto",
  "fountain",
  "waterfall",
  "crystal_arch",
  "market_bazaar",
  "observatory",
  "bridge",
  "lighthouse",
  "garden_gazebo",
]);
const PIXAR_CELESTIAL_SET = new Set(["sun", "moon", "dual_moons", "aurora", "none"]);
const PIXAR_WATER_SET = new Set(["none", "pond", "stream"]);
const PIXAR_CUSTOM_SHAPE_SET = new Set([
  "sphere",
  "box",
  "cylinder",
  "cone",
  "torus",
  "octahedron",
  "capsule",
  "dodecahedron",
  "ring",
]);

function safePixarHex(val: unknown, fallback: string): string {
  return typeof val === "string" && /^#[0-9a-fA-F]{6}$/.test(val.trim()) ? val.trim() : fallback;
}

function resolveSmartPixarEnvironmentDesign(opts: {
  setting: string;
  lightingMood: string;
  beautyLevel: string;
  sceneText: string;
  rawDesign?: Record<string, unknown> | null;
}) {
  const t = opts.sceneText.toLowerCase();
  const lushness =
    opts.beautyLevel === "clean" || opts.beautyLevel === "fantastical"
      ? opts.beautyLevel
      : "rich";

  const moodDefaults: Record<
    string,
    { skyTop: string; skyHorizon: string; fog: string; ground: string; hill: string; glow: string; flower: string }
  > = {
    golden_toybox: {
      skyTop: "#1d4ed8",
      skyHorizon: "#fdba74",
      fog: "#d8a47f",
      ground: "#65a30d",
      hill: "#4d7c0f",
      glow: "#fbbf24",
      flower: "#f472b6",
    },
    up_sky: {
      skyTop: "#0284c7",
      skyHorizon: "#bae6fd",
      fog: "#93c5fd",
      ground: "#4d7c0f",
      hill: "#15803d",
      glow: "#38bdf8",
      flower: "#facc15",
    },
    inside_pastel: {
      skyTop: "#4c1d95",
      skyHorizon: "#f0abfc",
      fog: "#7e22ce",
      ground: "#3f6212",
      hill: "#581c87",
      glow: "#e879f9",
      flower: "#fda4af",
    },
    coco_fiesta: {
      skyTop: "#1e1b4b",
      skyHorizon: "#fb7185",
      fog: "#4c1d4b",
      ground: "#475569",
      hill: "#312e81",
      glow: "#fb923c",
      flower: "#fbbf24",
    },
    soul_jazz: {
      skyTop: "#090d16",
      skyHorizon: "#1e3a8a",
      fog: "#0f1e36",
      ground: "#1e293b",
      hill: "#1e1b4b",
      glow: "#22d3ee",
      flower: "#38bdf8",
    },
  };

  const base = moodDefaults[opts.lightingMood] ?? moodDefaults.golden_toybox;
  let groundHex = base.ground;
  let hillColorHex = base.hill;
  if (opts.setting === "desert") {
    groundHex = "#eab364";
    hillColorHex = "#c27d38";
  } else if (opts.setting === "ocean") {
    groundHex = "#0369a1";
    hillColorHex = "#0e7490";
  } else if (opts.setting === "space") {
    groundHex = "#1e1b4b";
    hillColorHex = "#312e81";
  } else if (opts.setting === "home_inside") {
    groundHex = "#9a5b32";
    hillColorHex = "#78350f";
  } else if (opts.setting === "city" || opts.setting === "mosque") {
    groundHex = "#94a3b8";
  }

  let heroLandmark = "auto";
  if (/(شلال|نهر|waterfall|cascade|stream|river)/.test(t)) heroLandmark = "waterfall";
  else if (/(سوق|بازار|bazaar|market|lantern|مهرجان)/.test(t)) heroLandmark = "market_bazaar";
  else if (/(كريستال|سحر|بلور|crystal|magic|wonder|portal|نور خفي)/.test(t)) heroLandmark = "crystal_arch";
  else if (/(فلك|نجوم|مرصد|تلسكوب|observatory|telescope|universe)/.test(t) || opts.setting === "space" || opts.setting === "lab") {
    heroLandmark = "observatory";
  } else if (/(منارة|بحر|lighthouse|coast|island)/.test(t) || opts.setting === "ocean") {
    heroLandmark = "lighthouse";
  } else if (/(جسر|bridge|cross|path)/.test(t)) {
    heroLandmark = "bridge";
  } else if (opts.setting === "forest") {
    heroLandmark = "waterfall";
  } else if (opts.setting === "mosque" || opts.setting === "village") {
    heroLandmark = "fountain";
  } else if (opts.setting === "home_outside") {
    heroLandmark = "garden_gazebo";
  }

  const celestialBody =
    opts.setting === "space"
      ? "dual_moons"
      : opts.lightingMood === "inside_pastel" || /(شفق|سحر|حلم|aurora|fantasy)/.test(t)
      ? "aurora"
      : opts.lightingMood === "soul_jazz" || opts.lightingMood === "coco_fiesta" || /(ليل|قمر|night|moon)/.test(t)
      ? "moon"
      : "sun";

  const waterFeature =
    opts.setting === "ocean" || heroLandmark === "waterfall" || heroLandmark === "bridge"
      ? "stream"
      : opts.setting === "forest" || opts.setting === "village" || opts.setting === "mosque"
      ? "pond"
      : "none";

  const raw = opts.rawDesign ?? {};
  return {
    skyTopHex: safePixarHex(raw.skyTopHex, base.skyTop),
    skyHorizonHex: safePixarHex(raw.skyHorizonHex, base.skyHorizon),
    fogHex: safePixarHex(raw.fogHex, base.fog),
    groundHex: safePixarHex(raw.groundHex, groundHex),
    hillColorHex: safePixarHex(raw.hillColorHex, hillColorHex),
    accentGlowHex: safePixarHex(raw.accentGlowHex, base.glow),
    flowerTintHex: safePixarHex(raw.flowerTintHex, base.flower),
    celestialBody:
      typeof raw.celestialBody === "string" && PIXAR_CELESTIAL_SET.has(raw.celestialBody)
        ? raw.celestialBody
        : celestialBody,
    waterFeature:
      typeof raw.waterFeature === "string" && PIXAR_WATER_SET.has(raw.waterFeature)
        ? raw.waterFeature
        : waterFeature,
    cloudDensity: clampNum(raw.cloudDensity, 0, 1, lushness === "fantastical" ? 0.9 : 0.68),
    lushness,
    heroLandmark:
      typeof raw.heroLandmark === "string" && PIXAR_LANDMARK_SET.has(raw.heroLandmark)
        ? raw.heroLandmark
        : heroLandmark,
  };
}

function buildFallbackCustom3DObjects(opts: {
  sceneText: string;
  setting: string;
  step: number;
}): Array<{
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
  scale: number;
  rotationY?: number;
  floatBob?: boolean;
  spinSpeed?: number;
  parts: Array<Record<string, unknown>>;
}> {
  const t = opts.sceneText.toLowerCase();
  if (/(أخبار|صحف|نشرة|مذيع|بث|حوار|مؤتمر|news|broadcast|journalist|press|studio)/.test(t) || opts.setting === "stage") {
    return [
      {
        id: `ai-obj-${opts.step}-broadcast-globe`,
        label: "Holographic Broadcast Globe",
        x: -2.6,
        y: 0.22,
        z: -1.8,
        scale: 0.92,
        floatBob: true,
        spinSpeed: 0.52,
        parts: [
          { shape: "cylinder", pos: [0, 0.18, 0], scale: [0.42, 0.34, 0.42], color: "#0f172a", roughness: 0.28, metalness: 0.8 },
          { shape: "sphere", pos: [0, 0.78, 0], scale: [0.54, 0.54, 0.54], color: "#0284c7", emissive: "#0ea5e9", emissiveIntensity: 0.75 },
          { shape: "ring", pos: [0, 0.78, 0], rot: [1.05, 0.3, 0], scale: [0.76, 0.76, 0.76], color: "#ef4444", emissive: "#dc2626", emissiveIntensity: 0.85 },
          { shape: "ring", pos: [0, 0.78, 0], rot: [-0.85, 0.6, 0.2], scale: [0.68, 0.68, 0.68], color: "#facc15", metalness: 0.85, roughness: 0.2 },
        ],
      },
    ];
  }
  if (/(فضاء|نجم|كوكب|مرصد|orbit|star|space|lab|invention|robot|ذكاء)/.test(t) || opts.setting === "space" || opts.setting === "lab") {
    return [
      {
        id: `ai-obj-${opts.step}-orrery`,
        label: "Celestial Astrolabe",
        x: 2.65,
        y: 0.1,
        z: -1.65,
        scale: 0.95,
        floatBob: true,
        spinSpeed: 0.55,
        parts: [
          { shape: "cylinder", pos: [0, 0.25, 0], scale: [0.45, 0.45, 0.45], color: "#1e293b", roughness: 0.35, metalness: 0.7 },
          { shape: "torus", pos: [0, 0.85, 0], rot: [0.6, 0.2, 0], scale: [0.75, 0.75, 0.75], color: "#f59e0b", roughness: 0.2, metalness: 0.85 },
          { shape: "torus", pos: [0, 0.85, 0], rot: [-0.5, 0.8, 0.3], scale: [0.56, 0.56, 0.56], color: "#38bdf8", roughness: 0.2, metalness: 0.7 },
          { shape: "octahedron", pos: [0, 0.85, 0], scale: [0.28, 0.28, 0.28], color: "#fef08a", emissive: "#fbbf24", emissiveIntensity: 1.2 },
        ],
      },
    ];
  }
  if (/(نور|فانوس|ضوء|أمل|رمضان|light|lamp|hope|lantern|mosque|desert)/.test(t) || opts.setting === "mosque" || opts.setting === "desert") {
    return [
      {
        id: `ai-obj-${opts.step}-lantern`,
        label: "Golden Oasis Lantern",
        x: -2.45,
        y: 0.05,
        z: -1.4,
        scale: 0.95,
        floatBob: true,
        spinSpeed: 0.35,
        parts: [
          { shape: "cylinder", pos: [0, 0.2, 0], scale: [0.36, 0.35, 0.36], color: "#92400e", roughness: 0.4, metalness: 0.65 },
          { shape: "octahedron", pos: [0, 0.62, 0], scale: [0.42, 0.56, 0.42], color: "#fef08a", emissive: "#f59e0b", emissiveIntensity: 1.25 },
          { shape: "cone", pos: [0, 1.02, 0], scale: [0.46, 0.34, 0.46], color: "#f59e0b", roughness: 0.22, metalness: 0.85 },
          { shape: "torus", pos: [0, 1.22, 0], scale: [0.16, 0.16, 0.16], color: "#facc15", roughness: 0.2, metalness: 0.9 },
        ],
      },
    ];
  }
  if (/(فوز|احتفال|نجاح|تاج|flower|celebrate|victory|gift|queen|king|love)/.test(t) || opts.step === 4) {
    return [
      {
        id: `ai-obj-${opts.step}-bloom`,
        label: "Triumph Blossom Trophy",
        x: 2.5,
        y: 0.05,
        z: -1.5,
        scale: 0.95,
        floatBob: true,
        spinSpeed: 0.45,
        parts: [
          { shape: "cylinder", pos: [0, 0.22, 0], scale: [0.5, 0.4, 0.5], color: "#f8fafc", roughness: 0.35 },
          { shape: "cone", pos: [0, 0.62, 0], rot: [Math.PI, 0, 0], scale: [0.52, 0.48, 0.52], color: "#f59e0b", metalness: 0.8, roughness: 0.2 },
          { shape: "sphere", pos: [0, 0.96, 0], scale: [0.36, 0.36, 0.36], color: "#fb7185", emissive: "#f43f5e", emissiveIntensity: 0.6 },
          { shape: "torus", pos: [0, 0.96, 0], rot: [1.1, 0, 0], scale: [0.58, 0.58, 0.58], color: "#facc15", metalness: 0.85, roughness: 0.2 },
        ],
      },
    ];
  }
  return [
    {
      id: `ai-obj-${opts.step}-shrine`,
      label: "Enchanted Crystal Shrine",
      x: 2.65,
      y: 0.04,
      z: -1.6,
      scale: 0.92,
      floatBob: true,
      spinSpeed: 0.4,
      parts: [
        { shape: "cylinder", pos: [0, 0.2, 0], scale: [0.55, 0.38, 0.55], color: "#cbd5e1", roughness: 0.6 },
        { shape: "octahedron", pos: [0, 0.72, 0], scale: [0.38, 0.62, 0.38], color: "#67e8f9", emissive: "#06b6d4", emissiveIntensity: 0.95 },
        { shape: "torus", pos: [0, 0.72, 0], rot: [1.1, 0.4, 0], scale: [0.64, 0.64, 0.64], color: "#fbbf24", metalness: 0.8, roughness: 0.25 },
      ],
    },
  ];
}

function sanitizeCustom3DObjects(
  rawList: unknown,
  sceneText: string,
  setting: string,
  step: number
) {
  const arr = Array.isArray(rawList) ? rawList : [];
  const valid = arr
    .slice(0, 2)
    .map((obj: any, oi: number) => {
      if (!obj || typeof obj !== "object" || !Array.isArray(obj.parts) || obj.parts.length === 0) {
        return null;
      }
      const parts = obj.parts
        .slice(0, 10)
        .map((p: any) => {
          if (!p || typeof p !== "object") return null;
          const shape =
            typeof p.shape === "string" && PIXAR_CUSTOM_SHAPE_SET.has(p.shape) ? p.shape : "sphere";
          const pos = Array.isArray(p.pos) ? p.pos : [0, 0.4, 0];
          const rot = Array.isArray(p.rot) ? p.rot : undefined;
          const sc = Array.isArray(p.scale) ? p.scale : [0.4, 0.4, 0.4];
          return {
            shape,
            pos: [
              clampNum(pos[0], -1.8, 1.8, 0),
              clampNum(pos[1], 0.05, 2.8, 0.45),
              clampNum(pos[2], -1.8, 1.8, 0),
            ],
            ...(rot
              ? {
                  rot: [
                    clampNum(rot[0], -6.3, 6.3, 0),
                    clampNum(rot[1], -6.3, 6.3, 0),
                    clampNum(rot[2], -6.3, 6.3, 0),
                  ],
                }
              : {}),
            scale: [
              clampNum(sc[0], 0.06, 2.4, 0.45),
              clampNum(sc[1], 0.06, 2.4, 0.45),
              clampNum(sc[2], 0.06, 2.4, 0.45),
            ],
            color: safePixarHex(p.color, "#fbbf24"),
            roughness: clampNum(p.roughness, 0.15, 0.95, 0.38),
            metalness: clampNum(p.metalness, 0, 0.95, 0.25),
            ...(p.emissive
              ? {
                  emissive: safePixarHex(p.emissive, "#fbbf24"),
                  emissiveIntensity: clampNum(p.emissiveIntensity, 0, 2, 0.7),
                }
              : {}),
          };
        })
        .filter(Boolean);
      if (parts.length === 0) return null;
      return {
        id: typeof obj.id === "string" ? obj.id.slice(0, 32) : `custom-3d-${step}-${oi}`,
        label: typeof obj.label === "string" ? obj.label.slice(0, 48) : "Story 3D Object",
        x: clampNum(obj.x, -4.2, 4.2, oi === 0 ? 2.6 : -2.6),
        y: clampNum(obj.y, 0, 2.2, 0.05),
        z: clampNum(obj.z, -4.2, 1.8, -1.6),
        scale: clampNum(obj.scale, 0.45, 1.8, 0.95),
        rotationY: clampNum(obj.rotationY, -6.3, 6.3, 0),
        floatBob: typeof obj.floatBob === "boolean" ? obj.floatBob : true,
        spinSpeed: clampNum(obj.spinSpeed, -2, 2, 0.45),
        parts,
      };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return valid.length > 0 ? valid : buildFallbackCustom3DObjects({ sceneText, setting, step });
}

function buildSmartPixarStoryFromPrompt(opts: {
  sourceText: string;
  outputLang: string;
  aspect: string;
  lightingMood: string;
  beautyLevel?: string;
  targetDurationSec: number;
  sceneCount: number;
  outfitPreference: string;
  settingPreference: string;
  vehiclePreference: string;
}) {
  const lower = opts.sourceText.toLowerCase();
  const baseSetting = detectSettingFromPrompt(lower, opts.settingPreference);
  const outfit = detectOutfitFromPrompt(lower, opts.outfitPreference);
  const vehicle = detectVehicleFromPrompt(lower, opts.vehiclePreference);
  const isAr = opts.outputLang === "ar";
  const isFemaleHero = /أميرة|فتاة|ليلى|سارة|نور|مريم|girl|princess|sara|emma|luna/.test(lower);
  const heroName = isAr ? (isFemaleHero ? "ليان" : "طارق") : isFemaleHero ? "Luna" : "Leo";
  const buddyName = /روبوت|robot|آلي/.test(lower)
    ? isAr
      ? "نور بوت"
      : "Noor Bot"
    : isAr
    ? "روبي"
    : "Ruby";
  const buddyArchetype = /روبوت|robot|آلي/.test(lower) ? "cute_robot" : "fox_companion";
  const cleanTopic =
    sanitizeTtsNarration(opts.sourceText.trim().slice(0, 72), opts.outputLang) ||
    (isAr ? "رحلة الأمل المضيئة" : "The Glowing Adventure");
  const avgSec = Number((opts.targetDurationSec / opts.sceneCount).toFixed(1));
  const beautyLevel = opts.beautyLevel || "fantastical";

  const heroHairStyle = isFemaleHero ? "long_flowing" : "hero_sweep";
  const heroAccessory = /ملك|أمير|crown|prince|princess|queen|king/.test(lower)
    ? "crown"
    : /سحر|حلم|أجنحة|magic|fairy|wing/.test(lower)
    ? "wings"
    : /مغامر|كنز|غابة|explore|forest/.test(lower)
    ? "backpack"
    : "cape";

  const characterBible = [
    {
      id: "hero",
      name: heroName,
      role: "hero",
      archetype: isFemaleHero ? "explorer" : "hero_kid",
      primaryColor: isFemaleHero ? "#ec4899" : "#0ea5e9",
      secondaryColor: "#f59e0b",
      skinTone: "#ecc09b",
      hairColor: isFemaleHero ? "#3b2314" : "#1e1b18",
      eyeColor: isFemaleHero ? "#10b981" : "#0284c7",
      hairStyle: heroHairStyle,
      accessory: heroAccessory,
      capeColor: "#fb7185",
      outfit,
      scale: 1.05,
    },
    {
      id: "companion",
      name: buddyName,
      role: "companion",
      archetype: buddyArchetype,
      primaryColor: buddyArchetype === "cute_robot" ? "#f8fafc" : "#ea580c",
      secondaryColor: "#38bdf8",
      skinTone: "#f8fafc",
      hairColor: "#ea580c",
      eyeColor: "#38bdf8",
      hairStyle: "short_tousled",
      accessory: "none",
      outfit: "none",
      scale: 0.9,
    },
  ];

  const settingCycle =
    opts.settingPreference === "home_mix"
      ? ["home_inside", "home_outside", "city", "home_outside", "home_inside"]
      : [
          baseSetting,
          baseSetting === "home_inside" ? "home_outside" : baseSetting,
          baseSetting === "space" ? "space" : "forest",
          baseSetting,
          baseSetting,
        ];

  const heroActions = ["walk", "point", "sad_slump", "run", "celebrate"];
  const buddyActions = ["wave", "look_around", "scared_recoil", "think", "jump"];
  const heroExpressions = ["happy", "curious", "sad", "determined", "excited"];
  const buddyExpressions = ["happy", "surprised", "scared", "curious", "happy"];
  const cameraCycle = ["orbit_gentle", "dolly_in", "pan_sweep", "crane_up", "orbit_gentle"];
  const atmoCycle = ["dust", "fireflies", "rain", "sparks", "confetti"];

  const scenes = Array.from({ length: opts.sceneCount }, (_, i) => {
    const step = i % 5;
    const scSetting = settingCycle[step] ?? baseSetting;
    const arBeats = [
      {
        h: `بداية ${cleanTopic.slice(0, 26)}`,
        n: `في صباح مشرق ودافئ، يبدأ ${heroName} وصديقه الوفي ${buddyName} رحلتهما المميزة حول ${cleanTopic} وسط طبيعة خلابة تضج بالألوان.`,
      },
      {
        h: "اكتشاف سر متوهج",
        n: `يتوقف ${heroName} ويشير بدهشة إلى مجسم سحري مضيء أمامهما، بينما يتأمل ${buddyName} المشهد بفضول كبير لاكتشاف هذا اللغز الجميل.`,
      },
      {
        h: "لحظة خوف وعقبة صعبة",
        n: `فجأة تهطل الأمطار وتشتد الرياح؛ يشعر ${buddyName} بالتوتر والخوف، ويحزن ${heroName} قليلاً أمام صعوبة الطريق.`,
      },
      {
        h: "شجاعة وتعاون صادق",
        n: `يستجمع البطلان قواهما بعزيمة قوية؛ يفكر ${buddyName} في الحل السريع، وينطلق ${heroName} مسرعاً نحو الهدف قبل الغروب.`,
      },
      {
        h: "فرحة النصر والختام السعيد",
        n: `يغمر النور الساحر السماء كلها، ويحتفل ${heroName} مع ${buddyName} بنجاحهما المذهل وسط حديقة من الأزهار والأنوار المتلألئة.`,
      },
    ];
    const enBeats = [
      {
        h: `Opening: ${cleanTopic.slice(0, 24)}`,
        n: `On a warm golden morning, ${heroName} and loyal buddy ${buddyName} set out on an unforgettable journey inspired by ${cleanTopic}.`,
      },
      {
        h: "A Radiant Discovery",
        n: `${heroName} stops and points eagerly at a mysterious glowing artifact while ${buddyName} leans closer in wonder.`,
      },
      {
        h: "A Moment of Doubt",
        n: `Sudden storm clouds roll in across the path. ${buddyName} trembles in fear as ${heroName} feels a wave of worry and sadness.`,
      },
      {
        h: "Teamwork & Courage",
        n: `Steeling their hearts with determination, ${buddyName} thinks through a clever plan while ${heroName} charges forward.`,
      },
      {
        h: "Heartwarming Finale",
        n: `Golden light floods the sky as ${heroName} and ${buddyName} celebrate their triumph surrounded by blooming flowers and magic.`,
      },
    ];

    const beat = isAr ? arBeats[step] : enBeats[step];
    const props: Array<{ id: string; kind: string; x: number; z: number; scale: number }> = [];
    if (vehicle && (step === 1 || step === 3)) {
      props.push({ id: `px-p-${i}`, kind: vehicle, x: 3.0, z: -1.4, scale: 0.95 });
    } else if (scSetting === "mosque" || scSetting === "desert") {
      props.push({ id: `px-p-${i}`, kind: "palm", x: -3.2, z: -2.0, scale: 1.0 });
      props.push({ id: `px-p-${i}b`, kind: "solar_lamp", x: -1.9, z: -1.4, scale: 0.9 });
    } else if (scSetting === "home_inside") {
      props.push({ id: `px-p-${i}`, kind: "book", x: 0.3, z: 0.8, scale: 1.0 });
    } else {
      props.push({ id: `px-p-${i}`, kind: step === 4 ? "trophy" : "tree", x: -3.0, z: -2.0, scale: 1.0 });
      props.push({ id: `px-p-${i}b`, kind: step === 1 ? "treasure" : "campfire", x: -2.2, z: -1.1, scale: 0.85 });
    }

    const sceneTextForArt = `${cleanTopic} ${beat.h} ${beat.n}`;
    const environmentDesign = resolveSmartPixarEnvironmentDesign({
      setting: scSetting,
      lightingMood: opts.lightingMood,
      beautyLevel,
      sceneText: sceneTextForArt,
    });
    const customObjects = buildFallbackCustom3DObjects({
      sceneText: sceneTextForArt,
      setting: scSetting,
      step,
    });

    return {
      id: `pixar-sc-${i + 1}`,
      sceneNumber: i + 1,
      headline: beat.h,
      narration: beat.n,
      emotion: heroExpressions[step],
      durationSec: avgSec,
      setting: scSetting,
      atmosphere: atmoCycle[step],
      lightingMood: opts.lightingMood,
      cameraMove: cameraCycle[step],
      physics: resolveScenePhysicsConfig({
        setting: scSetting,
        atmosphere: atmoCycle[step],
        emotion: heroExpressions[step],
        action: heroActions[step],
      }),
      environmentDesign,
      customObjects,
      props,
      actors: [
        {
          id: `sc-${i + 1}-hero`,
          characterId: "hero",
          name: heroName,
          archetype: characterBible[0].archetype,
          primaryColor: characterBible[0].primaryColor,
          secondaryColor: characterBible[0].secondaryColor,
          skinTone: characterBible[0].skinTone,
          hairColor: characterBible[0].hairColor,
          eyeColor: characterBible[0].eyeColor,
          hairStyle: heroHairStyle,
          accessory: heroAccessory,
          capeColor: characterBible[0].capeColor,
          outfit,
          scale: 1.05,
          startX: step === 3 ? -2.2 : -1.5 + (step % 2) * 0.3,
          endX: step === 2 ? -1.4 : -0.1 + (step % 2) * 0.2,
          zPos: 0.3,
          facingRight: true,
          action: heroActions[step],
          expression: heroExpressions[step],
        },
        {
          id: `sc-${i + 1}-buddy`,
          characterId: "companion",
          name: buddyName,
          archetype: buddyArchetype,
          primaryColor: buddyArchetype === "cute_robot" ? "#f8fafc" : "#ea580c",
          secondaryColor: "#38bdf8",
          skinTone: "#f8fafc",
          hairColor: "#ea580c",
          eyeColor: "#38bdf8",
          outfit: "none",
          scale: 0.9,
          startX: 1.55,
          endX: step === 2 ? 1.8 : 1.05,
          zPos: 0.1,
          facingRight: false,
          action: buddyActions[step],
          expression: buddyExpressions[step],
        },
      ],
    };
  });

  return {
    storyTitle: cleanTopic,
    summary: isAr
      ? `فيلم Three.js ذكي بأجواء ساحرة حول: ${cleanTopic}`
      : `Smart Three.js 3D film crafted around: ${cleanTopic}`,
    aspect: opts.aspect,
    outputLang: opts.outputLang,
    lightingMood: opts.lightingMood,
    targetDurationSec: opts.targetDurationSec,
    usedModel: "smart-threejs-director",
    characterBible,
    scenes,
  };
}

app.post("/api/pixar/generate-story", async (req, res) => {
  try {
    const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<
      string,
      unknown
    >;
    const lang = body.lang === "en" ? "en" : "ar";
    const sourceType =
      body.sourceType === "youtube" || body.sourceType === "pdf" || body.sourceType === "paste"
        ? body.sourceType
        : "topic";
    const outputLang =
      typeof body.outputLang === "string" && ["ar", "en", "fr", "es", "tr", "de"].includes(body.outputLang)
        ? body.outputLang
        : lang;
    const aspect =
      typeof body.aspect === "string" && STICKMAN_ALLOWED_ASPECTS.has(body.aspect)
        ? body.aspect
        : "16:9";
    const lightingMood =
      typeof body.lightingMood === "string" && PIXAR_ALLOWED_MOODS.has(body.lightingMood)
        ? body.lightingMood
        : "golden_toybox";
    const beautyLevel =
      body.beautyLevel === "clean" || body.beautyLevel === "fantastical"
        ? body.beautyLevel
        : "rich";
    const targetDurationSec = Math.round(clampNum(body.targetDurationSec, 15, 180, 45));
    const sceneCount = Math.round(clampNum(body.sceneCount, 3, 10, 5));
    const outfitPreference =
      typeof body.outfitPreference === "string" ? body.outfitPreference : "auto";
    const settingPreference =
      typeof body.settingPreference === "string" ? body.settingPreference : "auto";
    const vehiclePreference =
      typeof body.vehiclePreference === "string" ? body.vehiclePreference : "auto";
    const topic = typeof body.topic === "string" ? body.topic.trim() : "";
    const youtubeUrl = typeof body.youtubeUrl === "string" ? body.youtubeUrl.trim() : "";
    const pdfNameRaw =
      typeof body.pdfName === "string" && body.pdfName.trim()
        ? path.basename(body.pdfName.trim()).slice(0, 120)
        : "document.pdf";
    const pdfBase64Raw = typeof body.pdfBase64 === "string" ? body.pdfBase64.trim() : "";
    const pastedText = typeof body.pastedText === "string" ? body.pastedText.trim() : "";

    let sourcePromptContext = "";
    let sourceSummary = "";
    let fallbackTopicText = "";
    let pdfDocumentBlock: { type: "document"; mime_type: "application/pdf"; data: string } | null =
      null;

    if (sourceType === "youtube") {
      const videoId = extractYoutubeVideoId(youtubeUrl);
      if (!videoId) {
        res.status(400).json({
          error:
            lang === "ar"
              ? "رابط فيديو يوتيوب غير صالح. استخدم رابط youtube.com أو youtu.be."
              : "Invalid YouTube URL. Please provide a valid youtube.com or youtu.be link.",
        });
        return;
      }
      const meta = await fetchYoutubeOembed(videoId);
      const videoTitle = meta?.title || topic || `YouTube Video (${videoId})`;
      const authorPart = meta?.authorName ? ` (${meta.authorName})` : "";
      sourceSummary =
        lang === "ar" ? `يوتيوب: ${videoTitle}${authorPart}` : `YouTube: ${videoTitle}${authorPart}`;
      fallbackTopicText = [videoTitle, topic, pastedText.slice(0, 180)].filter(Boolean).join(" — ");
      sourcePromptContext = [
        `SOURCE TYPE: YouTube Video`,
        `URL: https://www.youtube.com/watch?v=${videoId}`,
        `VIDEO TITLE: ${videoTitle}${authorPart}`,
        topic ? `USER ANGLE: ${topic}` : "",
        pastedText ? `TRANSCRIPT / NOTES:\n${pastedText.slice(0, 8000)}` : "",
      ]
        .filter(Boolean)
        .join("\n");
    } else if (sourceType === "pdf") {
      const cleanedBase64 = pdfBase64Raw.replace(/^data:application\/pdf;base64,/i, "").trim();
      if (pastedText && !cleanedBase64) {
        sourceSummary = lang === "ar" ? `ملف نصي: ${pdfNameRaw}` : `File: ${pdfNameRaw}`;
        fallbackTopicText =
          topic || `${pdfNameRaw.replace(/\.[^.]+$/, "")} — ${pastedText.slice(0, 140)}`;
        sourcePromptContext = [
          `SOURCE TYPE: Uploaded Text File (${pdfNameRaw})`,
          topic ? `USER ANGLE: ${topic}` : "",
          `CONTENT:\n${pastedText.slice(0, 10000)}`,
        ]
          .filter(Boolean)
          .join("\n");
      } else {
        if (!cleanedBase64 || cleanedBase64.length < 32) {
          res.status(400).json({
            error:
              lang === "ar"
                ? "يرجى رفع ملف PDF أو ملف نصي صالح أولاً."
                : "Please upload a valid PDF or text file first.",
          });
          return;
        }
        const decodedBytes = Buffer.from(cleanedBase64, "base64");
        if (decodedBytes.length === 0 || decodedBytes.length > 10 * 1024 * 1024) {
          res.status(400).json({
            error:
              lang === "ar"
                ? "حجم الملف يتجاوز 10 ميجابايت."
                : "PDF file exceeds the 10 MB size limit.",
          });
          return;
        }
        if (decodedBytes.subarray(0, 5).toString("ascii") !== "%PDF-") {
          res.status(400).json({
            error:
              lang === "ar"
                ? "الملف المرفوع ليس ملف PDF صالح."
                : "Uploaded file is not a valid PDF document.",
          });
          return;
        }
        pdfDocumentBlock = {
          type: "document",
          mime_type: "application/pdf",
          data: cleanedBase64,
        };
        const cleanDocName = pdfNameRaw.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ");
        sourceSummary = lang === "ar" ? `ملف PDF: ${pdfNameRaw}` : `PDF: ${pdfNameRaw}`;
        fallbackTopicText = [cleanDocName, topic].filter(Boolean).join(" — ");
        sourcePromptContext = [
          `SOURCE TYPE: Attached PDF document (${pdfNameRaw})`,
          topic ? `USER ANGLE: ${topic}` : "",
          `Read the attached PDF and adapt it into a complete 5-act Pixar 3D animated short movie.`,
        ]
          .filter(Boolean)
          .join("\n");
      }
    } else if (sourceType === "paste") {
      if (!pastedText && !topic) {
        res.status(400).json({
          error:
            lang === "ar" ? "يرجى لصق النص أولاً." : "Please paste story text first.",
        });
        return;
      }
      sourceSummary =
        lang === "ar"
          ? `نص ملصق (${pastedText.length} حرف)`
          : `Pasted script (${pastedText.length} chars)`;
      fallbackTopicText = topic || pastedText.slice(0, 140);
      sourcePromptContext = [
        `SOURCE TYPE: Pasted Story / Script`,
        topic ? `TITLE / ANGLE: ${topic}` : "",
        `CONTENT:\n${pastedText.slice(0, 10000)}`,
      ]
        .filter(Boolean)
        .join("\n");
    } else {
      if (!topic) {
        res.status(400).json({
          error:
            lang === "ar"
              ? "يرجى كتابة فكرة فيلم بيكسار أولاً."
              : "Please enter a Pixar movie idea first.",
        });
        return;
      }
      sourceSummary = lang === "ar" ? `فكرة: ${topic}` : `Idea: ${topic}`;
      fallbackTopicText = topic;
      sourcePromptContext = `SOURCE TYPE: Original Pixar Movie Idea\nIDEA: ${topic}`;
    }

    try {
      const compactSchemaHint = `{"storyTitle":"string","summary":"string","characterBible":[{"id":"hero","name":"string","role":"hero","archetype":"hero_kid|explorer|elder_mentor|cute_robot|fox_companion","primaryColor":"#0ea5e9","secondaryColor":"#f59e0b","skinTone":"#ecc09b","hairColor":"#291d16","eyeColor":"#0284c7","hairStyle":"short_tousled|long_flowing|curly_crown|classic_bob|hero_sweep|noble_bun|wizard_locks","accessory":"none|glasses|crown|explorer_hat|wizard_hat|backpack|wings|cape|lantern_staff|headphones","capeColor":"#fb7185","outfit":"none|gulf|european|chinese|african","scale":1.05}],"scenes":[{"sceneNumber":1,"headline":"short title","narration":"eloquent clean spoken sentences ending with period","emotion":"happy|excited|sad|scared|angry|surprised|determined|curious|calm","durationSec":8.5,"setting":"home_inside|home_outside|mosque|church|temple|village|city|forest|desert|mountain|ocean|space|lab|classroom|stage","atmosphere":"fireflies|sparks|dust|rain|snow|stars|confetti|none","cameraMove":"orbit_gentle|dolly_in|pan_sweep|crane_up|static","environmentDesign":{"skyTopHex":"#1d4ed8","skyHorizonHex":"#fdba74","fogHex":"#d8a47f","groundHex":"#65a30d","hillColorHex":"#4d7c0f","accentGlowHex":"#fbbf24","flowerTintHex":"#f472b6","celestialBody":"sun|moon|dual_moons|aurora|none","waterFeature":"none|pond|stream","cloudDensity":0.7,"lushness":"${beautyLevel}","heroLandmark":"auto|fountain|waterfall|crystal_arch|market_bazaar|observatory|bridge|lighthouse|garden_gazebo"},"customObjects":[{"label":"Story 3D Artifact","x":2.5,"y":0.05,"z":-1.5,"scale":0.95,"floatBob":true,"spinSpeed":0.45,"parts":[{"shape":"cylinder|sphere|box|cone|torus|octahedron|capsule","pos":[0,0.4,0],"scale":[0.4,0.4,0.4],"color":"#fbbf24","roughness":0.3,"metalness":0.7,"emissive":"#f59e0b","emissiveIntensity":0.8}]}],"props":[{"kind":"car|sports_car|suv|bus|train|airplane|boat|rocket|palm|tree|book|trophy|treasure|hourglass|campfire|solar_lamp","x":2.8,"z":-1.5,"scale":1}],"actors":[{"characterId":"hero","name":"string","startX":-1.8,"endX":0.2,"zPos":0.3,"facingRight":true,"action":"walk|run|jump|wave|talk|celebrate|look_around|point|think|sad_slump|scared_recoil|idle","expression":"happy|excited|sad|scared|angry|surprised|determined|curious|calm"}]}]}`;
      const sysInst = `You are a Smart Three.js 3D Pixar Film Director (ZERO stickmen — sculpted 3D characters, lush story-matched 3D environments, and bespoke multi-part 3D objects). Output ONLY valid JSON in language="${outputLang}" with ${sceneCount} complete 5-act scenes totaling ~${targetDurationSec}s, respecting outfitPreference="${outfitPreference}", settingPreference="${settingPreference}", vehiclePreference="${vehiclePreference}", lightingMood="${lightingMood}", beautyLevel="${beautyLevel}". Design gorgeous character traits (hairStyle, accessory, eyeColor), harmonious rich environmentDesign (sky, waterFeature, heroLandmark, flowerTintHex, celestialBody), and 1–2 creative customObjects built from 3D geometric parts matching the story! Use 100% pure eloquent grammar in language="${outputLang}".`;
      const promptMsg = `${sourcePromptContext}\n\nCreate a complete Smart Three.js 3D animated short movie script JSON matching:\n${compactSchemaHint}`;

      let llm: Record<string, unknown>;
      if (pdfDocumentBlock) {
        const ai = getAiClient();
        const interaction = await ai.interactions.create({
          model: DEFAULT_GEMINI_MODEL,
          store: false,
          system_instruction: sysInst,
          input: [pdfDocumentBlock, { type: "text", text: promptMsg }],
          generation_config: { thinking_level: "low" },
        });
        llm = extractJsonObject<Record<string, unknown>>(interaction.output_text?.trim() || "{}");
      } else {
        llm = await runStructuredJsonModel<Record<string, unknown>>({
          modelId: DEFAULT_GEMINI_MODEL,
          autoSwitch: true,
          systemInstruction: sysInst,
          promptText: promptMsg,
          schema: { type: "object" },
          compactSchemaHint,
          maxTokens: 4096,
          timeoutMs: 30000,
        });
      }

      const rawBible = Array.isArray(llm.characterBible) ? llm.characterBible : [];
      const characterBible = rawBible.slice(0, 3).map((c: any, idx: number) => ({
        id: typeof c.id === "string" ? c.id : idx === 0 ? "hero" : `buddy_${idx}`,
        name: sanitizeTtsNarration(typeof c.name === "string" ? c.name : idx === 0 ? "Hero" : "Buddy", outputLang),
        role: c.role === "companion" || c.role === "mentor" ? c.role : "hero",
        archetype: PIXAR_ARCHETYPE_SET.has(c.archetype) ? c.archetype : idx === 0 ? "hero_kid" : "cute_robot",
        primaryColor: safePixarHex(c.primaryColor, idx === 0 ? "#0ea5e9" : "#f59e0b"),
        secondaryColor: safePixarHex(c.secondaryColor, "#f59e0b"),
        skinTone: safePixarHex(c.skinTone, "#ecc09b"),
        hairColor: safePixarHex(c.hairColor, "#291d16"),
        eyeColor: safePixarHex(c.eyeColor, idx === 0 ? "#0284c7" : "#10b981"),
        hairStyle:
          typeof c.hairStyle === "string" && PIXAR_HAIR_STYLE_SET.has(c.hairStyle)
            ? c.hairStyle
            : idx === 0
            ? "hero_sweep"
            : "short_tousled",
        accessory:
          typeof c.accessory === "string" && PIXAR_ACCESSORY_SET.has(c.accessory)
            ? c.accessory
            : idx === 0
            ? "cape"
            : "none",
        capeColor: safePixarHex(c.capeColor, "#fb7185"),
        outfit:
          outfitPreference !== "auto" && STICKMAN_ALLOWED_OUTFITS.has(outfitPreference)
            ? outfitPreference
            : STICKMAN_ALLOWED_OUTFITS.has(c.outfit)
            ? c.outfit
            : "none",
        scale: clampNum(c.scale, 0.7, 1.35, 1.0),
      }));

      const bibleMap = new Map(characterBible.map((b) => [b.id, b]));
      const rawScenes = Array.isArray(llm.scenes) ? llm.scenes : [];
      if (rawScenes.length === 0) throw new Error("Empty Pixar scenes");

      const scenes = rawScenes.slice(0, 10).map((s: any, idx: number) => {
        const cleanNarration = sanitizeTtsNarration(typeof s.narration === "string" ? s.narration : "", outputLang);
        const sceneActors = (Array.isArray(s.actors) && s.actors.length > 0 ? s.actors : characterBible).slice(0, 3).map((a: any, ai: number) => {
          const ref = bibleMap.get(a.characterId) ?? characterBible[ai] ?? characterBible[0];
          return {
            id: `px-act-${idx}-${ai}`,
            characterId: ref?.id ?? "hero",
            name: ref?.name ?? (typeof a.name === "string" ? a.name : "Hero"),
            archetype: ref?.archetype ?? (PIXAR_ARCHETYPE_SET.has(a.archetype) ? a.archetype : "hero_kid"),
            primaryColor: ref?.primaryColor ?? "#0ea5e9",
            secondaryColor: ref?.secondaryColor ?? "#f59e0b",
            skinTone: ref?.skinTone ?? "#ecc09b",
            hairColor: ref?.hairColor ?? "#291d16",
            eyeColor: ref?.eyeColor ?? "#0284c7",
            hairStyle: ref?.hairStyle ?? "hero_sweep",
            accessory: ref?.accessory ?? "none",
            capeColor: ref?.capeColor ?? "#fb7185",
            outfit: ref?.outfit ?? "none",
            scale: ref?.scale ?? 1.0,
            startX: clampNum(a.startX, -3.5, 3.5, ai === 0 ? -1.4 : 1.4),
            endX: clampNum(a.endX, -3.5, 3.5, ai === 0 ? -0.2 : 1.0),
            zPos: clampNum(a.zPos, -1.8, 1.8, 0.25),
            facingRight: typeof a.facingRight === "boolean" ? a.facingRight : ai === 0,
            action: PIXAR_ACTION_SET.has(a.action) ? a.action : "walk",
            expression: PIXAR_EXPRESSION_SET.has(a.expression) ? a.expression : "happy",
          };
        });
        const resolvedSetting = STICKMAN_ALLOWED_SETTINGS.has(s.setting)
          ? s.setting
          : detectSettingFromPrompt(fallbackTopicText.toLowerCase(), settingPreference);
        const resolvedAtmosphere = STICKMAN_ALLOWED_ATMOSPHERES.has(s.atmosphere)
          ? s.atmosphere
          : "fireflies";
        const resolvedEmotion = PIXAR_EXPRESSION_SET.has(s.emotion)
          ? s.emotion
          : sceneActors[0]?.expression ?? "happy";
        const defaultPhysics = resolveScenePhysicsConfig({
          setting: resolvedSetting,
          atmosphere: resolvedAtmosphere,
          emotion: resolvedEmotion,
          action: sceneActors[0]?.action ?? "walk",
        });
        const rawPhys = s.physics && typeof s.physics === "object" ? s.physics : null;
        const allowedPresets = new Set([
          "standard",
          "bouncy_playground",
          "domino_cascade",
          "celebration_drop",
          "zero_g_float",
          "storm_wind",
        ]);
        const physics = rawPhys
          ? {
              enabled: typeof rawPhys.enabled === "boolean" ? rawPhys.enabled : true,
              preset: allowedPresets.has(rawPhys.preset) ? rawPhys.preset : defaultPhysics.preset,
              gravity: clampNum(rawPhys.gravity, 0, 18, defaultPhysics.gravity),
              restitution: clampNum(rawPhys.restitution, 0.1, 0.95, defaultPhysics.restitution),
              windX: clampNum(rawPhys.windX, -7, 7, defaultPhysics.windX),
              squashIntensity: clampNum(rawPhys.squashIntensity, 0, 1.5, defaultPhysics.squashIntensity),
            }
          : defaultPhysics;

        const sceneTextForArt = `${fallbackTopicText} ${typeof s.headline === "string" ? s.headline : ""} ${cleanNarration}`;
        const environmentDesign = resolveSmartPixarEnvironmentDesign({
          setting: resolvedSetting,
          lightingMood,
          beautyLevel,
          sceneText: sceneTextForArt,
          rawDesign: s.environmentDesign && typeof s.environmentDesign === "object" ? s.environmentDesign : null,
        });
        const customObjects = sanitizeCustom3DObjects(
          s.customObjects,
          sceneTextForArt,
          resolvedSetting,
          idx
        );

        return {
          id: `pixar-sc-${idx + 1}`,
          sceneNumber: idx + 1,
          headline: typeof s.headline === "string" ? s.headline : `Scene ${idx + 1}`,
          narration: cleanNarration,
          emotion: resolvedEmotion,
          durationSec: clampNum(s.durationSec, 3, 25, targetDurationSec / rawScenes.length),
          setting: resolvedSetting,
          atmosphere: resolvedAtmosphere,
          lightingMood,
          cameraMove: PIXAR_CAMERA_SET.has(s.cameraMove) ? s.cameraMove : "orbit_gentle",
          physics,
          environmentDesign,
          customObjects,
          props: Array.isArray(s.props)
            ? s.props.slice(0, 3).map((p: any, pi: number) => ({
                id: `px-prop-${idx}-${pi}`,
                kind: STICKMAN_ALLOWED_PROPS.has(p.kind) ? p.kind : "tree",
                x: clampNum(p.x, -4, 4, 2.8),
                z: clampNum(p.z, -4, 2, -1.6),
                scale: clampNum(p.scale, 0.6, 1.5, 1.0),
              }))
            : [],
          actors: sceneActors,
        };
      });

      res.json({
        storyTitle: typeof llm.storyTitle === "string" ? llm.storyTitle : fallbackTopicText.slice(0, 64),
        summary: typeof llm.summary === "string" ? llm.summary : "",
        sourceSummary,
        aspect,
        outputLang,
        lightingMood,
        targetDurationSec,
        usedModel: (llm as { _modelMeta?: { usedModel?: string } })._modelMeta?.usedModel ?? "llm",
        characterBible,
        scenes,
      });
      return;
    } catch (llmErr) {
      console.warn(
        "Pixar LLM fallback to built-in 3D Director:",
        llmErr instanceof Error ? llmErr.message : String(llmErr)
      );
      const built = buildSmartPixarStoryFromPrompt({
        sourceText: fallbackTopicText || sourcePromptContext,
        outputLang,
        aspect,
        lightingMood,
        beautyLevel,
        targetDurationSec,
        sceneCount,
        outfitPreference,
        settingPreference,
        vehiclePreference,
      });
      res.json({
        ...built,
        sourceSummary,
      });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: message });
  }
});

// Smart Three.js 3D Scene, Object & Environment Enricher for ANY Video Studio
app.post("/api/threejs/smart-scene", async (req, res) => {
  try {
    const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<string, unknown>;
    const scenesIn = Array.isArray(body.scenes) ? body.scenes.slice(0, 12) : [];
    if (scenesIn.length === 0) {
      res.status(400).json({ error: "scenes array is required" });
      return;
    }
    const storyTitle = typeof body.storyTitle === "string" ? body.storyTitle.trim().slice(0, 120) : "";
    const outputLang = typeof body.outputLang === "string" ? body.outputLang : "ar";
    const lightingMood =
      typeof body.lightingMood === "string" && PIXAR_ALLOWED_MOODS.has(body.lightingMood)
        ? body.lightingMood
        : "golden_toybox";
    const beautyLevel = body.beautyLevel === "clean" || body.beautyLevel === "rich" ? body.beautyLevel : "fantastical";
    const isJournalist = body.isJournalist === true;

    let llmScenes: Array<Record<string, unknown>> = [];
    try {
      const compactSchemaHint = `{"scenes":[{"environmentDesign":{"skyTopHex":"#1d4ed8","skyHorizonHex":"#fdba74","fogHex":"#d8a47f","groundHex":"#65a30d","hillColorHex":"#4d7c0f","accentGlowHex":"#fbbf24","flowerTintHex":"#f472b6","celestialBody":"sun|moon|dual_moons|aurora|none","waterFeature":"none|pond|stream","cloudDensity":0.7,"lushness":"${beautyLevel}","heroLandmark":"auto|fountain|waterfall|crystal_arch|market_bazaar|observatory|bridge|lighthouse|garden_gazebo"},"customObjects":[{"label":"Story Object","x":2.5,"y":0.06,"z":-1.6,"scale":0.95,"floatBob":true,"spinSpeed":0.45,"parts":[{"shape":"cylinder|sphere|box|cone|torus|octahedron|capsule|dodecahedron|ring","pos":[0,0.4,0],"scale":[0.4,0.4,0.4],"color":"#fbbf24","roughness":0.28,"metalness":0.6,"emissive":"#f59e0b","emissiveIntensity":0.8}]}]}]}`;
      const sceneDigest = scenesIn
        .map(
          (sc: any, i: number) =>
            `${i + 1}. [${sc.setting || "village"}] ${String(sc.headline || "").slice(0, 60)} — ${String(sc.narration || "").slice(0, 140)}`
        )
        .join("\n");
      const llm = await runStructuredJsonModel<Record<string, unknown>>({
        modelId: DEFAULT_GEMINI_MODEL,
        autoSwitch: true,
        systemInstruction: `You are a Smart Three.js 3D Production Designer. For each scene, craft a gorgeous harmonious 3D environmentDesign and 1-2 creative multi-part customObjects (3-7 geometric parts each) specifically representing the story topic, objects, science/nature/news artifacts, and mood (${lightingMood}, beauty=${beautyLevel}, journalist=${isJournalist}). Return ONLY valid JSON matching schema.`,
        promptText: `Story Title (${outputLang}): ${storyTitle}\nScenes:\n${sceneDigest}\n\nReturn JSON with exactly ${scenesIn.length} scenes:\n${compactSchemaHint}`,
        schema: { type: "object" },
        compactSchemaHint,
        maxTokens: 3200,
        timeoutMs: 22000,
      });
      if (Array.isArray(llm.scenes)) {
        llmScenes = llm.scenes as Array<Record<string, unknown>>;
      }
    } catch {
      // High-craft algorithmic generator below handles all scenes cleanly
    }

    const enriched = scenesIn.map((sc: any, idx: number) => {
      const setting =
        typeof sc.setting === "string" && STICKMAN_ALLOWED_SETTINGS.has(sc.setting) && sc.setting !== "none"
          ? sc.setting
          : isJournalist
          ? "stage"
          : "village";
      const sceneText = `${storyTitle} ${String(sc.headline || "")} ${String(sc.narration || "")}`;
      const raw = llmScenes[idx] ?? {};
      return {
        id: typeof sc.id === "string" ? sc.id : `sc-${idx + 1}`,
        pixarMood: lightingMood,
        environmentDesign: resolveSmartPixarEnvironmentDesign({
          setting,
          lightingMood,
          beautyLevel,
          sceneText,
          rawDesign:
            raw.environmentDesign && typeof raw.environmentDesign === "object"
              ? (raw.environmentDesign as Record<string, unknown>)
              : null,
        }),
        customObjects: sanitizeCustom3DObjects(raw.customObjects, sceneText, setting, idx),
      };
    });

    res.json({ scenes: enriched, lightingMood });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Three.js smart-scene error:", message);
    res.status(500).json({ error: message });
  }
});

const FACELESS_ALLOWED_STYLES = new Set([
  "motion_collage",
  "doodle_animation",
  "motion_comics",
  "kinetic_typography",
  "threejs_roblox_3d",
]);

const FACELESS_ALLOWED_GRAPHICS = new Set([
  "mutqin_pro",
  "editorial_grid",
  "cinematic_dark",
  "studio_viewfinder",
]);

interface ServerFacelessExtraEntry {
  libraryId: string;
  category: string;
  labelAr: string;
  labelEn: string;
  subtitleAr?: string;
  subtitleEn?: string;
  iconKind: string;
  flagCode?: string;
  symbol?: string;
  colorHex: string;
  accentHex?: string;
  threeDProp: string;
  metricValue?: string;
  keywords: string[];
}

const SERVER_FACELESS_EXTRA_CATALOG: ServerFacelessExtraEntry[] = [
  { libraryId: "org-un", category: "flags_intl", flagCode: "UN", labelAr: "الأمم المتحدة (UN)", labelEn: "United Nations", iconKind: "flag_banner", colorHex: "#0284c7", threeDProp: "globe", keywords: ["الأمم المتحدة", "united nations", "دولية", "مجلس الأمن"] },
  { libraryId: "org-eu", category: "flags_intl", flagCode: "EU", labelAr: "الاتحاد الأوروبي (EU)", labelEn: "European Union", iconKind: "flag_banner", colorHex: "#1d4ed8", threeDProp: "flag_pole", keywords: ["الاتحاد الأوروبي", "أوروبا", "european union"] },
  { libraryId: "org-al", category: "flags_intl", flagCode: "AL", labelAr: "جامعة الدول العربية", labelEn: "Arab League", iconKind: "flag_banner", colorHex: "#15803d", threeDProp: "flag_pole", keywords: ["جامعة الدول العربية", "جامعة الدول", "arab league"] },
  { libraryId: "org-gcc", category: "flags_intl", flagCode: "GCC", labelAr: "مجلس التعاون الخليجي", labelEn: "GCC Council", iconKind: "flag_banner", colorHex: "#047857", threeDProp: "flag_pole", keywords: ["مجلس التعاون", "الخليج", "gcc"] },
  { libraryId: "org-nato", category: "flags_intl", flagCode: "NATO", labelAr: "حلف الناتو", labelEn: "NATO", iconKind: "flag_banner", colorHex: "#1e3a8a", threeDProp: "globe", keywords: ["الناتو", "nato"] },
  { libraryId: "org-olympic", category: "flags_intl", flagCode: "OLYMPIC", labelAr: "الأولمبياد", labelEn: "Olympics", iconKind: "trophy", colorHex: "#2563eb", threeDProp: "trophy", keywords: ["أولمبياد", "أولمبية", "olympic", "رياضة"] },
  { libraryId: "cur-usd", category: "currencies_indicators", symbol: "$", labelAr: "الدولار الأمريكي ($)", labelEn: "US Dollar ($)", iconKind: "currency_coin", colorHex: "#16a34a", threeDProp: "gold_coin", metricValue: "USD", keywords: ["دولار", "dollar", "usd", "$", "أموال", "مال", "ثروة"] },
  { libraryId: "cur-eur", category: "currencies_indicators", symbol: "€", labelAr: "اليورو (€)", labelEn: "Euro (€)", iconKind: "currency_coin", colorHex: "#2563eb", threeDProp: "gold_coin", metricValue: "EUR", keywords: ["يورو", "euro", "eur", "€"] },
  { libraryId: "cur-gbp", category: "currencies_indicators", symbol: "£", labelAr: "الجنيه الإسترليني (£)", labelEn: "British Pound (£)", iconKind: "currency_coin", colorHex: "#7c3aed", threeDProp: "gold_coin", metricValue: "GBP", keywords: ["جنيه", "إسترليني", "pound", "gbp"] },
  { libraryId: "cur-sar", category: "currencies_indicators", symbol: "﷼", labelAr: "الريال السعودي", labelEn: "Saudi Riyal", iconKind: "currency_coin", colorHex: "#047857", threeDProp: "gold_coin", metricValue: "SAR", keywords: ["ريال", "riyal", "sar"] },
  { libraryId: "cur-btc", category: "currencies_indicators", symbol: "₿", labelAr: "بيتكوين (₿)", labelEn: "Bitcoin (₿)", iconKind: "currency_coin", colorHex: "#f97316", threeDProp: "gold_coin", metricValue: "BTC", keywords: ["بيتكوين", "بتكوين", "كريبتو", "رقمية", "bitcoin", "crypto"] },
  { libraryId: "cur-gold", category: "currencies_indicators", symbol: "Au", labelAr: "الذهب والسبائك", labelEn: "Gold Bullion", iconKind: "gold_bar", colorHex: "#eab308", threeDProp: "gold_coin", metricValue: "24K", keywords: ["ذهب", "الذهب", "سبائك", "gold"] },
  { libraryId: "ind-bull", category: "currencies_indicators", symbol: "↗", labelAr: "مؤشر نمو وأرباح (+38%)", labelEn: "Growth Index (+38%)", iconKind: "chart_up_kpi", colorHex: "#16a34a", threeDProp: "chart_bars", metricValue: "+38%", keywords: ["نمو", "ربح", "أرباح", "صعود", "ارتفاع", "أسهم", "بورصة", "فائدة", "استثمار", "growth", "profit", "stock"] },
  { libraryId: "ind-bear", category: "currencies_indicators", symbol: "↘", labelAr: "مؤشر هبوط وأزمة (-14%)", labelEn: "Crisis Drop (-14%)", iconKind: "chart_down_kpi", colorHex: "#dc2626", threeDProp: "chart_bars", metricValue: "-14%", keywords: ["هبوط", "خسارة", "أزمة", "انهيار", "تضخم", "حصار", "توقف", "crash", "drop", "crisis"] },
  { libraryId: "ind-gauge", category: "currencies_indicators", symbol: "94%", labelAr: "مؤشر الكفاءة والأداء", labelEn: "Performance Gauge", iconKind: "gauge_kpi", colorHex: "#0ea5e9", threeDProp: "chart_bars", metricValue: "94%", keywords: ["كفاءة", "سرعة", "مؤشر", "نسبة", "اختبار", "kpi", "score", "benchmark"] },
  { libraryId: "lm-pyramids", category: "countries_landmarks", labelAr: "أهرامات الجيزة", labelEn: "Pyramids of Giza", iconKind: "landmark_pyramid", colorHex: "#d97706", threeDProp: "building", keywords: ["أهرامات", "فراعنة", "جيزة", "pyramids"] },
  { libraryId: "lm-burj", category: "countries_landmarks", labelAr: "برج خليفة · دبي", labelEn: "Burj Khalifa · Dubai", iconKind: "city_skyline", colorHex: "#0284c7", threeDProp: "building", keywords: ["برج خليفة", "دبي", "dubai", "burj khalifa"] },
  { libraryId: "lm-globe", category: "countries_landmarks", labelAr: "الكرة الأرضية", labelEn: "Planet Earth", iconKind: "globe", colorHex: "#0ea5e9", threeDProp: "globe", keywords: ["العالم", "الأرض", "كوكب", "القارات", "world", "earth", "globe"] },
  { libraryId: "c3d-rocket", category: "comics_3d", labelAr: "صاروخ الفضاء", labelEn: "Space Rocket", iconKind: "rocket", colorHex: "#f97316", threeDProp: "rocket_mini", keywords: ["صاروخ", "فضاء", "أبولو", "قمر", "ناسا", "rocket", "space", "moon"] },
  { libraryId: "c3d-trophy", category: "comics_3d", labelAr: "كأس البطولة والإنجاز", labelEn: "Championship Trophy", iconKind: "trophy", colorHex: "#eab308", threeDProp: "trophy", keywords: ["كأس", "بطولة", "فوز", "تتويج", "ميدالية", "جائزة", "trophy", "champion"] },
  { libraryId: "c3d-ai", category: "comics_3d", labelAr: "شريحة الذكاء الاصطناعي", labelEn: "AI Neural Chip", iconKind: "cpu", colorHex: "#38bdf8", threeDProp: "diamond", keywords: ["ذكاء", "اصطناعي", "خوارزمية", "تقنية", "chatgpt", "claude", "ai"] },
  { libraryId: "c3d-lens", category: "comics_3d", labelAr: "عدسة اللغز والتحقيق", labelEn: "Mystery Clue Lens", iconKind: "search", colorHex: "#f97316", threeDProp: "diamond", keywords: ["سر", "لغز", "غموض", "تحقيق", "حقيقة", "secret", "mystery"] },
  { libraryId: "c3d-mic", category: "comics_3d", labelAr: "ميكروفون البث والاستوديو", labelEn: "Broadcast Studio Mic", iconKind: "microphone", colorHex: "#ef4444", threeDProp: "mic_studio", keywords: ["استوديو", "صوت", "بث", "مذيع", "كاميرا", "studio", "broadcast", "mic"] },
];

async function extractFacelessSmartAssetsForScene(
  text: string,
  outputLang: string,
  maxAssets = 3,
  extraPersonNames: Array<{ nameAr?: string; nameEn?: string }> = []
) {
  const isAr = outputLang === "ar";
  const out: Array<Record<string, unknown>> = [];
  const seen = new Set<string>();

  // 1. Famous Historical, Sports, Music, Science & Political figures from 2000+ opusFamousPeople DB
  const matchedPeople = detectMentionedPeopleServer(text, isAr, 2);
  for (const person of matchedPeople) {
    if (seen.has(person.itemId)) continue;
    seen.add(person.itemId);
    out.push({
      id: `ai-ppl-${person.itemId}-${Math.floor(Math.random() * 9999)}`,
      libraryId: person.itemId,
      category: "people_legends",
      labelAr: person.label,
      labelEn: person.label,
      subtitleAr: person.subtitle,
      subtitleEn: person.subtitle,
      iconKind: "portrait_person",
      portraitUrl: person.portraitUrl,
      colorHex: "#d97706",
      accentHex: "#f97316",
      threeDProp: "trophy",
      placement: out.length % 2 === 0 ? "left" : "right",
    });
  }

  // Optional Gemini-identified historical/celebrity lookup via Wikipedia if not already matched
  for (const ep of extraPersonNames.slice(0, 1)) {
    if (out.length >= maxAssets) break;
    const label = ((isAr ? ep.nameAr || ep.nameEn : ep.nameEn || ep.nameAr) || "").trim();
    if (!label) continue;
    const wiki = await fetchWikiSummaryThumb(ep.nameEn || label, ep.nameAr || label);
    out.push({
      id: `ai-wiki-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      libraryId: `wiki-${label.toLowerCase().replace(/\s+/g, "-")}`,
      category: "people_legends",
      labelAr: ep.nameAr || label,
      labelEn: ep.nameEn || label,
      subtitleAr: wiki.summary ? wiki.summary.slice(0, 40) : undefined,
      iconKind: "portrait_person",
      portraitUrl: wiki.thumbUrl ? buildProxiedPortraitUrl(wiki.thumbUrl) : undefined,
      colorHex: "#2563eb",
      accentHex: "#fbbf24",
      threeDProp: "trophy",
      placement: out.length % 2 === 0 ? "left" : "right",
    });
  }

  // 2. Domain Library Objects (Flags, Fruits, Veggies, Foods, Organs, Tools, Real Estate, Vehicles)
  const domHits = detectDomainObjectsServer(text, isAr, maxAssets);
  for (const dom of domHits) {
    if (out.length >= maxAssets) break;
    if (seen.has(dom.itemId)) continue;
    seen.add(dom.itemId);
    const cat =
      dom.libraryCategory === "flags_capitals"
        ? "flags_intl"
        : dom.libraryCategory === "places_realestate"
        ? "countries_landmarks"
        : ["vegetables", "fruits", "foods"].includes(dom.libraryCategory)
        ? dom.libraryCategory
        : "objects_vehicles";
    out.push({
      id: `ai-dom-${dom.itemId}-${Math.floor(Math.random() * 9999)}`,
      libraryId: dom.itemId,
      category: cat,
      labelAr: dom.label,
      labelEn: dom.label,
      subtitleAr: dom.subtitle,
      subtitleEn: dom.subtitle,
      iconKind: dom.icon,
      flagCode: dom.flagCode,
      colorHex: dom.flagCode ? "#2563eb" : "#f97316",
      threeDProp: dom.flagCode ? "flag_pole" : cat === "countries_landmarks" ? "building" : "diamond",
      placement: out.length % 2 === 0 ? "left" : "right",
    });
  }

  // 3. Currencies, International Orgs, KPI Indicators, Landmarks & Comic/3D Props
  const lower = text.toLowerCase();
  for (const extra of SERVER_FACELESS_EXTRA_CATALOG) {
    if (out.length >= maxAssets) break;
    if (seen.has(extra.libraryId)) continue;
    if (extra.keywords.some((kw) => matchKeywordBoundary(lower, kw) !== -1)) {
      seen.add(extra.libraryId);
      out.push({
        id: `ai-ext-${extra.libraryId}-${Math.floor(Math.random() * 9999)}`,
        libraryId: extra.libraryId,
        category: extra.category,
        labelAr: extra.labelAr,
        labelEn: extra.labelEn,
        subtitleAr: extra.subtitleAr,
        subtitleEn: extra.subtitleEn,
        iconKind: extra.iconKind,
        flagCode: extra.flagCode,
        symbol: extra.symbol,
        colorHex: extra.colorHex,
        accentHex: extra.accentHex,
        threeDProp: extra.threeDProp,
        metricValue: extra.metricValue,
        placement: out.length % 2 === 0 ? "left" : "right",
      });
    }
  }

  return out;
}

app.post("/api/faceless/generate", async (req, res) => {
  try {
    const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<string, unknown>;
    const sourceType =
      body.sourceType === "youtube" || body.sourceType === "paste" ? body.sourceType : "topic";
    const topic = typeof body.topic === "string" ? body.topic.trim().slice(0, 300) : "";
    const pastedText = typeof body.pastedText === "string" ? body.pastedText.trim().slice(0, 9000) : "";
    const youtubeUrl = typeof body.youtubeUrl === "string" ? body.youtubeUrl.trim().slice(0, 300) : "";
    const rawLang = typeof body.outputLang === "string" ? body.outputLang : typeof body.language === "string" ? body.language : "ar";
    const outputLang = ["ar", "en", "fr", "es", "tr", "de"].includes(rawLang) ? rawLang : "ar";
    const styleModeRaw = typeof body.styleMode === "string" ? body.styleMode : "motion_collage";
    const styleMode =
      styleModeRaw === "auto_mix" || FACELESS_ALLOWED_STYLES.has(styleModeRaw)
        ? styleModeRaw
        : "motion_collage";
    const graphicTypeRaw = typeof body.graphicType === "string" ? body.graphicType : "mutqin_pro";
    const graphicType = FACELESS_ALLOWED_GRAPHICS.has(graphicTypeRaw)
      ? graphicTypeRaw
      : "mutqin_pro";
    const sceneCount = Math.max(2, Math.min(8, Number(body.sceneCount) || 4));
    const targetDurationSec = Math.max(12, Math.min(180, Number(body.targetDurationSec) || 30));

    let contextText = topic;
    if (sourceType === "paste") {
      contextText = pastedText || topic;
    } else if (sourceType === "youtube") {
      const videoId = extractYoutubeVideoId(youtubeUrl);
      if (!videoId) {
        res.status(400).json({ error: outputLang === "ar" ? "رابط يوتيوب غير صالح." : "Invalid YouTube URL." });
        return;
      }
      const meta = await fetchYoutubeOembed(videoId);
      contextText = [
        meta?.title ? `YouTube Title: ${meta.title}` : `Video ID: ${videoId}`,
        meta?.authorName ? `Channel: ${meta.authorName}` : "",
        topic ? `Topic focus: ${topic}` : "",
      ]
        .filter(Boolean)
        .join(" | ");
    }

    if (!contextText.trim()) {
      res.status(400).json({
        error: outputLang === "ar" ? "يرجى إدخال موضوع أو نص أولاً." : "Please provide a topic or script text first.",
      });
      return;
    }

    const perSceneDur = Number(Math.max(4, targetDurationSec / sceneCount).toFixed(1));
    const isAr = outputLang === "ar";
    const lowerCtx = contextText.toLowerCase();
    const isSpaceTopic = /(فضاء|قمر|صاروخ|أبولو|ناسا|مريخ|كوكب|نجوم|فلك|space|moon|rocket|apollo|nasa|mars|planet)/i.test(lowerCtx);
    const isFinanceTopic = /(مال|اقتصاد|دولار|استثمار|سهم|أسهم|بورصة|ربح|بنك|ذهب|تضخم|عملة|بيتكوين|فائدة|finance|money|dollar|stock|invest|bank|gold|bitcoin|gdp|economy)/i.test(lowerCtx);
    const isScienceTopic = /(علم|فيزياء|كيمياء|ذرة|دماغ|قلب|طب|جسم|خلية|ذكاء|برمجة|تقنية|science|physics|chemistry|atom|brain|heart|ai|tech|biology)/i.test(lowerCtx);
    const isMaritimeTopic = /(سفينة|قناة|بحر|محيط|ميناء|أبحر|ملاحة|أسطول|ship|canal|sea|ocean|port|fleet)/i.test(lowerCtx);

    const autoSequence = isSpaceTopic
      ? ["threejs_roblox_3d", "motion_collage", "doodle_animation", "kinetic_typography", "motion_comics"]
      : isFinanceTopic
      ? ["kinetic_typography", "doodle_animation", "motion_collage", "threejs_roblox_3d", "motion_comics"]
      : ["motion_collage", "doodle_animation", "kinetic_typography", "motion_comics", "threejs_roblox_3d"];

    const accentByStyle: Record<string, string> = {
      motion_collage: "#ea580c",
      doodle_animation: "#f97316",
      motion_comics: "#ef4444",
      kinetic_typography: "#f97316",
      threejs_roblox_3d: "#38bdf8",
    };

    // Split long pasted text / sentences cleanly into per-scene source slices so fallback never clones text
    const sourceSegments = contextText
      .split(/(?:\n+|[.!؟؛]+)/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 6);

    const arcRoles = isAr
      ? [
          "الخطاف الافتتاحي والسؤال المثير",
          "الجذور التاريخية أو السياق الواقعي",
          "آلية العمل أو الأدلة والأرقام",
          "التحول المفاجئ أو المقارنة الحاسمة",
          "النتائج والأثر في عالمنا اليوم",
          "الخلاصة والدرس الرئيسي للمشاهد",
        ]
      : [
          "Opening Curiosity Hook",
          "Origins & Real-World Context",
          "Mechanism, Evidence & Data",
          "Turning Point & Comparison",
          "Consequences & Modern Impact",
          "Core Takeaway & Ending Thought",
        ];

    const yearMatch = contextText.match(/\b(1[6-9]\d{2}|20\d{2})\b/);
    const extractedYear = yearMatch ? yearMatch[1] : "";

    let rawResult: Record<string, unknown> | null = null;
    try {
      const styleChoice =
        styleMode === "auto_mix"
          ? "motion_collage|doodle_animation|kinetic_typography|motion_comics|threejs_roblox_3d"
          : styleMode;
      const compactSchemaHint = `{"title":"<video title in ${outputLang}>","summary":"<1-sentence summary in ${outputLang}>","scenes":[{"styleId":"${styleChoice}","headline":"<3-6 words specific ONLY to this scene>","hookText":"<punchy visual subtitle specific to this scene>","narration":"<2 distinct spoken sentences advancing the story without repeating earlier scenes>","keywords":["<kw1>","<kw2>","<kw3>"],"statBadge":"<relevant number/percent/year>","stampText":"<1-2 word stamp from this scene>","polaroidCaption":"<short photo caption from this scene>","diagram":"timeline_steps|finance_chart|science_atom|brain_idea|language_bubbles|doodle_studio|space_earth_moon","cutoutSubject":"explorer|ship|landmark|astronaut","sfxBurst":"<1-2 bold words>","metricValues":["<v1>","<v2>","<v3>"],"metricLabels":["<l1>","<l2>","<l3>"],"threeDVariant":"cinematic_hook|studio_set|roblox_action|pixar_rocket|five_rockets"}]}`;

      const arcSpec = Array.from({ length: sceneCount }, (_, i) =>
        `Scene ${i + 1}: ${arcRoles[Math.min(i, arcRoles.length - 1)]}`
      ).join("\n");

      rawResult = await runStructuredJsonModel<Record<string, unknown>>({
        modelId: DEFAULT_GEMINI_MODEL,
        autoSwitch: true,
        systemInstruction: `You are an elite Documentary & Faceless Video Scriptwriter writing strictly in ${outputLang}.
CRITICAL QUALITY RULES:
1. EXACT SCENE COUNT: Output EXACTLY ${sceneCount} objects in "scenes" array — NEVER stop at 1 scene!
2. ZERO REPETITION: Each scene MUST cover a brand-new chapter with fresh facts, unique headline, unique hookText, unique keywords, and fresh narration. NEVER repeat phrasing across scenes 1, 2, 3, 4+.
3. STRICT TOPIC FIDELITY: Every field MUST fit the user's exact topic. NEVER mention Moon, Space, Rockets, or 1969 unless the prompt is actually about space!
4. PURE SCRIPT QUALITY: ${isAr ? "Write in clean, natural Modern Standard Arabic using ONLY Arabic letters (never mix Hebrew, Hindi/Devanagari, or half-Latin transliterations inside Arabic words)." : `Write cleanly in ${outputLang}.`}
5. MATCH VISUALS TO TOPIC:
   - Finance/economy -> diagram: "finance_chart", threeDVariant: "cinematic_hook".
   - History/trade/culture/geopolitics -> cutoutSubject: "explorer" or "landmark" or "ship", diagram: "timeline_steps", stampText: actual historical period/place/number.
   - Science/health/AI -> diagram: "science_atom" or "brain_idea", threeDVariant: "studio_set".
   - Space/astronomy -> diagram: "space_earth_moon", cutoutSubject: "astronaut", threeDVariant: "pixar_rocket".
Return ONLY valid JSON matching the schema.`,
        promptText: `Topic / Source Material:\n${contextText}\n\nRequired ${sceneCount}-Scene Progressive Story Arc (~${targetDurationSec}s total, graphic look: ${graphicType}):\n${arcSpec}\n\nGenerate ALL ${sceneCount} unique progressive scenes in ${outputLang}. Format:\n${compactSchemaHint}`,
        schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            summary: { type: "string" },
            scenes: {
              type: "array",
              minItems: sceneCount,
              maxItems: sceneCount,
              items: {
                type: "object",
                properties: {
                  styleId: { type: "string" },
                  headline: { type: "string" },
                  hookText: { type: "string" },
                  narration: { type: "string" },
                  keywords: { type: "array", items: { type: "string" } },
                  statBadge: { type: "string" },
                  stampText: { type: "string" },
                  polaroidCaption: { type: "string" },
                  diagram: { type: "string" },
                  cutoutSubject: { type: "string" },
                  sfxBurst: { type: "string" },
                  metricValues: { type: "array", items: { type: "string" } },
                  metricLabels: { type: "array", items: { type: "string" } },
                  threeDVariant: { type: "string" },
                },
                required: ["headline", "hookText", "narration", "keywords"],
              },
            },
          },
          required: ["title", "scenes"],
        },
        compactSchemaHint,
        maxTokens: 3200,
        timeoutMs: 28000,
      });
    } catch {
      rawResult = null;
    }

    const rawScenes = Array.isArray(rawResult?.scenes) ? (rawResult!.scenes as Array<Record<string, unknown>>) : [];
    const seenNarrations = new Set<string>();
    const seenHeadlines = new Set<string>();
    const topicClean = (topic || sourceSegments[0] || contextText).slice(0, 48).trim();

    const defaultDiagramsCycle = isSpaceTopic
      ? ["space_earth_moon", "doodle_studio", "timeline_steps", "science_atom"]
      : isFinanceTopic
      ? ["finance_chart", "timeline_steps", "brain_idea", "doodle_studio"]
      : isScienceTopic
      ? ["science_atom", "brain_idea", "timeline_steps", "finance_chart"]
      : ["timeline_steps", "brain_idea", "language_bubbles", "finance_chart"];

    const scenes = Array.from({ length: sceneCount }, (_, idx) => {
      const r = rawScenes[idx] ?? {};
      const resolvedStyle =
        styleMode === "auto_mix"
          ? typeof r.styleId === "string" && FACELESS_ALLOWED_STYLES.has(r.styleId)
            ? r.styleId
            : autoSequence[idx % autoSequence.length]
          : styleMode;

      const cp = (r.collageProps && typeof r.collageProps === "object" ? r.collageProps : {}) as Record<string, unknown>;
      const dp = (r.doodleProps && typeof r.doodleProps === "object" ? r.doodleProps : {}) as Record<string, unknown>;
      const mc = (r.comicProps && typeof r.comicProps === "object" ? r.comicProps : {}) as Record<string, unknown>;
      const kp = (r.kineticProps && typeof r.kineticProps === "object" ? r.kineticProps : {}) as Record<string, unknown>;
      const tp = (r.threeDProps && typeof r.threeDProps === "object" ? r.threeDProps : {}) as Record<string, unknown>;

      const flatDiagram = typeof r.diagram === "string" ? r.diagram : dp.diagram;
      const flatCutout = typeof r.cutoutSubject === "string" ? r.cutoutSubject : cp.cutoutSubject;
      const flatStamp = typeof r.stampText === "string" ? r.stampText : cp.stampText;
      const flatPolaroid = typeof r.polaroidCaption === "string" ? r.polaroidCaption : cp.polaroidCaption;
      const flatSfx = typeof r.sfxBurst === "string" ? r.sfxBurst : mc.sfxBurst;
      const flatMetricVals = Array.isArray(r.metricValues) ? r.metricValues : kp.metricValues;
      const flatMetricLabels = Array.isArray(r.metricLabels) ? r.metricLabels : kp.metricLabels;
      const flatThreeDVar = typeof r.threeDVariant === "string" ? r.threeDVariant : tp.variant;

      const segmentHint = sourceSegments[idx % Math.max(1, sourceSegments.length)] || topicClean;
      const roleLabel = arcRoles[Math.min(idx, arcRoles.length - 1)];

      const fallbackTitlesAr = [
        topicClean,
        `البداية والجذور التاريخية`,
        `أرقام وحقائق التحول`,
        `الأثر المستمر حتى اليوم`,
        `تفاصيل القصة الخفية`,
        `الخلاصة والدرس الأهم`,
      ];
      const fallbackTitlesEn = [
        topicClean,
        `Origins & Turning Point`,
        `Numbers & Real Impact`,
        `Legacy in the Modern Era`,
        `Inside the Untold Shift`,
        `Key Takeaway Ahead`,
      ];
      const fallbackHeadline = isAr
        ? idx > 0 && sourceSegments[idx]
          ? sourceSegments[idx].slice(0, 38)
          : fallbackTitlesAr[Math.min(idx, fallbackTitlesAr.length - 1)]
        : idx > 0 && sourceSegments[idx]
        ? sourceSegments[idx].slice(0, 38)
        : fallbackTitlesEn[Math.min(idx, fallbackTitlesEn.length - 1)];

      const fallbackNarrationsAr = [
        `كيف يبدأ سر ${topicClean}؟ في هذا المشهد الأول نضع أيدينا على اللقطة التي تشعل القصة وتكشف زاوية لم ينتبه لها الكثيرون.`,
        `إذا تتبعنا الجذور والأسباب الحقيقية حول ${segmentHint.slice(0, 44)}، نكتشف أن التحولات الكبرى تبدأ دائماً بتفصيل صغير غير مألوف.`,
        `بالأرقام والمقارنة الواقعية تتضح الصورة الكاملة لـ ${topicClean}، حيث تتقاطع الحقائق لتكشف السبب الفعلي وراء هذه الظاهرة.`,
        `في المحصلة، يترك لنا ${topicClean} درساً عملياً مؤثراً يعيد تشكيل نظرتنا للمستقبل والقرارات القادمة.`,
      ];
      const fallbackNarrationsEn = [
        `How does ${topicClean} truly begin? Notice the opening detail that sets the entire chain of events in motion.`,
        `Tracing the real context behind ${segmentHint.slice(0, 44)} reveals why a small turning point reshaped everything that followed.`,
        `Looking closely at the evidence and key numbers behind ${topicClean} exposes the hidden mechanism driving this outcome.`,
        `Ultimately, ${topicClean} leaves a decisive takeaway that changes how we evaluate every similar story ahead.`,
      ];

      let candidateHeadline =
        typeof r.headline === "string" && r.headline.trim() ? r.headline.trim().slice(0, 90) : fallbackHeadline;
      let candidateNarration =
        typeof r.narration === "string" && r.narration.trim()
          ? r.narration.trim().slice(0, 260)
          : isAr
          ? fallbackNarrationsAr[idx % fallbackNarrationsAr.length]
          : fallbackNarrationsEn[idx % fallbackNarrationsEn.length];

      const normHl = candidateHeadline.toLowerCase();
      const normNar = candidateNarration.toLowerCase().slice(0, 60);
      if (seenHeadlines.has(normHl)) {
        candidateHeadline = `${candidateHeadline.slice(0, 36)} · ${idx + 1}`;
      }
      if (seenNarrations.has(normNar)) {
        candidateNarration = isAr
          ? fallbackNarrationsAr[idx % fallbackNarrationsAr.length]
          : fallbackNarrationsEn[idx % fallbackNarrationsEn.length];
      }
      seenHeadlines.add(candidateHeadline.toLowerCase());
      seenNarrations.add(candidateNarration.toLowerCase().slice(0, 60));

      const rawKeywords = Array.isArray(r.keywords)
        ? r.keywords.map((k) => String(k).trim()).filter(Boolean).slice(0, 4)
        : [];
      const fallbackKw = candidateHeadline
        .split(/[\s،:.\-]+/)
        .map((w) => w.trim())
        .filter((w) => w.length >= 2)
        .slice(0, 3);
      const keywords = rawKeywords.length >= 2 ? rawKeywords : fallbackKw.length ? fallbackKw : [isAr ? `محور ${idx + 1}` : `Point ${idx + 1}`];

      const resolvedHook =
        typeof r.hookText === "string" && r.hookText.trim()
          ? r.hookText.trim().slice(0, 80)
          : roleLabel;

      const statBadge =
        typeof r.statBadge === "string" && r.statBadge.trim()
          ? r.statBadge.trim().slice(0, 20)
          : extractedYear && idx === 1
          ? extractedYear
          : `0${idx + 1}`;

      const defaultThreeDVariant = isSpaceTopic
        ? idx === 0
          ? "pixar_rocket"
          : "five_rockets"
        : idx % 3 === 0
        ? "cinematic_hook"
        : idx % 3 === 1
        ? "studio_set"
        : "roblox_action";

      return {
        id: `fl-ai-${Date.now()}-${idx}`,
        sceneNumber: idx + 1,
        styleId: resolvedStyle,
        graphicType,
        headline: candidateHeadline,
        hookText: resolvedHook,
        narration: candidateNarration,
        keywords,
        statBadge,
        accentColor: accentByStyle[resolvedStyle] || "#f97316",
        durationSec: perSceneDur,
        cameraMove:
          resolvedStyle === "threejs_roblox_3d"
            ? "orbit_hook"
            : resolvedStyle === "motion_comics"
            ? "dutch_tilt"
            : resolvedStyle === "kinetic_typography"
            ? "whip_cut"
            : "parallax_drift",
        collageProps: {
          paperTone:
            cp.paperTone === "archival_sepia" || cp.paperTone === "editorial_slate"
              ? cp.paperTone
              : idx % 2 === 0
              ? "aged_newsprint"
              : "archival_sepia",
          mapRouteLabel:
            typeof cp.mapRouteLabel === "string" && cp.mapRouteLabel.trim()
              ? cp.mapRouteLabel.trim().slice(0, 60)
              : resolvedHook.slice(0, 40),
          stampText:
            typeof flatStamp === "string" && flatStamp.trim()
              ? flatStamp.trim().slice(0, 24)
              : statBadge,
          polaroidCaption:
            typeof flatPolaroid === "string" && flatPolaroid.trim()
              ? flatPolaroid.trim().slice(0, 36)
              : keywords[0] || candidateHeadline.slice(0, 28),
          cardTitles:
            Array.isArray(cp.cardTitles) && cp.cardTitles.length >= 2
              ? [String(cp.cardTitles[0]).slice(0, 30), String(cp.cardTitles[1]).slice(0, 30)]
              : [candidateHeadline.slice(0, 24), resolvedHook.slice(0, 26)],
          pinCount: Math.max(2, Math.min(5, Number(cp.pinCount) || 3)),
          showRouteLine: cp.showRouteLine === true || isMaritimeTopic || idx % 2 === 1,
          useSunburst: typeof cp.useSunburst === "boolean" ? cp.useSunburst : idx === 0,
          cutoutSubject: ["astronaut", "ship", "explorer", "landmark"].includes(String(flatCutout))
            ? String(flatCutout)
            : isSpaceTopic
            ? "astronaut"
            : isMaritimeTopic
            ? "ship"
            : idx % 2 === 0
            ? "explorer"
            : "landmark",
        },
        doodleProps: {
          paperKind:
            dp.paperKind === "whiteboard_clean" || dp.paperKind === "notebook_lined"
              ? dp.paperKind
              : "dot_grid",
          diagram: [
            "space_earth_moon",
            "doodle_studio",
            "finance_chart",
            "science_atom",
            "brain_idea",
            "language_bubbles",
            "timeline_steps",
          ].includes(String(flatDiagram))
            ? String(flatDiagram)
            : defaultDiagramsCycle[idx % defaultDiagramsCycle.length],
          highlighterHex: typeof dp.highlighterHex === "string" ? dp.highlighterHex : "#f97316",
          inkHex: typeof dp.inkHex === "string" ? dp.inkHex : "#111827",
          showCharacter: dp.showCharacter !== false,
        },
        comicProps: {
          layout: ["triple_action", "cards_showcase", "split_2", "splash_hero"].includes(String(mc.layout))
            ? String(mc.layout)
            : idx % 2 === 0
            ? "triple_action"
            : "cards_showcase",
          mood: ["horror_noir", "mystery_teal", "adventure_gold"].includes(String(mc.mood))
            ? String(mc.mood)
            : "mystery_teal",
          sfxBurst:
            typeof flatSfx === "string" && flatSfx.trim()
              ? flatSfx.trim().slice(0, 18)
              : keywords[0]?.slice(0, 16) || (isAr ? "تحوّل!" : "IMPACT!"),
          captionBox:
            typeof mc.captionBox === "string" && mc.captionBox.trim()
              ? mc.captionBox.trim().slice(0, 46)
              : candidateHeadline.slice(0, 32),
          halftoneIntensity: 0.85,
        },
        kineticProps: {
          layout: ["metric_cards", "center_slam", "diagonal_cascade", "split_statement", "rhythm_bars"].includes(
            String(kp.layout)
          )
            ? String(kp.layout)
            : isFinanceTopic || idx % 2 === 0
            ? "metric_cards"
            : "center_slam",
          bgTone: ["obsidian", "paper_light", "crimson_noir", "cobalt_studio"].includes(String(kp.bgTone))
            ? String(kp.bgTone)
            : idx % 2 === 0
            ? "paper_light"
            : "obsidian",
          emphasisWord:
            typeof kp.emphasisWord === "string" && kp.emphasisWord.trim()
              ? kp.emphasisWord.trim().slice(0, 24)
              : keywords[0] || candidateHeadline.split(/\s+/)[0] || "KEY",
          subTag:
            typeof kp.subTag === "string" && kp.subTag.trim()
              ? kp.subTag.trim().slice(0, 48)
              : candidateHeadline.slice(0, 34),
          metricValues:
            Array.isArray(flatMetricVals) && flatMetricVals.length >= 3
              ? [String(flatMetricVals[0]).slice(0, 8), String(flatMetricVals[1]).slice(0, 8), String(flatMetricVals[2]).slice(0, 8)]
              : ["68", "84", "92"],
          metricLabels:
            Array.isArray(flatMetricLabels) && flatMetricLabels.length >= 3
              ? [String(flatMetricLabels[0]).slice(0, 18), String(flatMetricLabels[1]).slice(0, 18), String(flatMetricLabels[2]).slice(0, 18)]
              : [keywords[0] || "A", keywords[1] || "B", keywords[2] || "C"],
        },
        threeDProps: {
          variant: ["pixar_rocket", "five_rockets", "studio_set", "roblox_action", "cinematic_hook"].includes(
            String(flatThreeDVar)
          )
            ? String(flatThreeDVar)
            : defaultThreeDVariant,
          action: ["sprint_chase", "hero_jump", "boss_confront", "victory_emote", "inspect_artifact"].includes(
            String(tp.action)
          )
            ? String(tp.action)
            : idx === 0
            ? "sprint_chase"
            : "hero_jump",
          arena: ["obby_neon", "city_rooftop", "lava_bridge", "cyber_vault"].includes(String(tp.arena))
            ? String(tp.arena)
            : idx % 2 === 0
            ? "obby_neon"
            : "city_rooftop",
          heroColor: typeof tp.heroColor === "string" ? tp.heroColor : "#f97316",
          rivalColor: typeof tp.rivalColor === "string" ? tp.rivalColor : "#38bdf8",
          showObstacles: tp.showObstacles !== false,
          isFirst5sHook: idx === 0 || tp.isFirst5sHook === true,
        },
      };
    });

    const usedAssetLibIds = new Set<string>();
    const enrichedScenes: Array<(typeof scenes)[number] & { injectedAssets: Array<Record<string, unknown>> }> = [];
    for (let idx = 0; idx < scenes.length; idx++) {
      const sc = scenes[idx];
      const sceneOwnText = `${sc.headline} ${sc.hookText} ${sc.narration} ${(sc.keywords || []).join(" ")}`;
      const candidates = await extractFacelessSmartAssetsForScene(sceneOwnText, outputLang, 5);
      // Prefer assets not yet shown in earlier scenes so visual props vary meaningfully per scene
      const fresh = candidates.filter((a) => !usedAssetLibIds.has(String(a.libraryId || "")));
      let chosen = (fresh.length > 0 ? fresh : candidates).slice(0, 2);
      if (chosen.length === 0 && contextText) {
        const topicPool = await extractFacelessSmartAssetsForScene(contextText, outputLang, 6);
        const freshTopic = topicPool.filter((a) => !usedAssetLibIds.has(String(a.libraryId || "")));
        const pool = freshTopic.length > 0 ? freshTopic : topicPool;
        if (pool.length > 0) chosen = [pool[idx % pool.length]];
      }
      for (const c of chosen) {
        if (c.libraryId) usedAssetLibIds.add(String(c.libraryId));
      }
      enrichedScenes.push({ ...sc, injectedAssets: chosen });
    }

    res.json({
      title: typeof rawResult?.title === "string" && rawResult.title.trim() ? rawResult.title.trim() : topicClean || "Studio Project",
      summary: typeof rawResult?.summary === "string" ? rawResult.summary.trim() : "",
      scenes: enrichedScenes,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Faceless studio generate error:", message);
    res.status(500).json({ error: message });
  }
});

app.get("/api/faceless/people-search", (req, res) => {
  const db = getOpusPeopleDb();
  const q = typeof req.query.q === "string" ? normalizeOpusSearchText(req.query.q) : "";
  const limit = Math.max(1, Math.min(60, Number(req.query.limit) || 30));
  let filtered = db;
  if (q) {
    filtered = db.filter(
      (p) =>
        (p.normAr && p.normAr.includes(q)) ||
        (p.normEn && p.normEn.includes(q)) ||
        p.fieldAr.toLowerCase().includes(q) ||
        p.fieldEn.toLowerCase().includes(q)
    );
  }
  const items = filtered.slice(0, limit).map((p) => ({
    id: `db-${p.id}`,
    libraryId: p.id,
    category: "people_legends",
    labelAr: p.nameAr,
    labelEn: p.nameEn,
    subtitleAr: p.fieldAr,
    subtitleEn: p.fieldEn,
    iconKind: "portrait_person",
    portraitUrl: buildProxiedPortraitUrl(p.thumbUrl),
    colorHex: p.era === "ancient" ? "#b45309" : "#2563eb",
    accentHex: "#f97316",
    threeDProp: "trophy",
  }));
  res.json({ totalDb: db.length, filteredTotal: filtered.length, items });
});

app.post("/api/faceless/smart-assets", async (req, res) => {
  try {
    const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<string, unknown>;
    const rawScenes = Array.isArray(body.scenes) ? (body.scenes as Array<Record<string, unknown>>) : [];
    const outputLang = typeof body.outputLang === "string" ? body.outputLang : "ar";

    if (!rawScenes.length) {
      res.status(400).json({ error: "No scenes provided" });
      return;
    }

    // Optional AI story-concept extractor (identifies hidden people, countries, currencies, KPIs & symbols implied by story)
    let aiSuggestions: Array<{
      sceneIndex: number;
      concepts?: string[];
      people?: Array<{ nameAr?: string; nameEn?: string }>;
    }> = [];
    try {
      const compactPrompt = rawScenes
        .map(
          (sc, i) =>
            `Scene ${i + 1}: ${String(sc.headline || "")} | ${String(sc.hookText || "")} | ${String(sc.narration || "")}`
        )
        .join("\n");
      const compactSchemaHint = `{"scenes":[{"sceneIndex":0,"concepts":["dollar","rocket","saudi","heart","growth"],"people":[{"nameAr":"إيلون ماسك","nameEn":"Elon Musk"}]}]}`;
      const llm = await runStructuredJsonModel<Record<string, unknown>>({
        modelId: DEFAULT_GEMINI_MODEL,
        autoSwitch: true,
        systemInstruction:
          "You extract concrete visual icons, country flags, currencies, KPI indicators, landmarks, foods, objects, and famous people explicitly or implicitly relevant to each video scene story. Return concise JSON only.",
        promptText: `${compactPrompt}\n\nFor each scene return relevant visual concepts & people in JSON:\n${compactSchemaHint}`,
        schema: { type: "object" },
        compactSchemaHint,
        maxTokens: 1600,
        timeoutMs: 12000,
      });
      if (Array.isArray(llm?.scenes)) {
        aiSuggestions = llm.scenes as typeof aiSuggestions;
      }
    } catch {
      aiSuggestions = [];
    }

    const perSceneAssets = await Promise.all(
      rawScenes.map(async (sc, idx) => {
        const aiRow = aiSuggestions.find((x) => Number(x.sceneIndex) === idx);
        const combinedText = [
          String(sc.headline || ""),
          String(sc.hookText || ""),
          String(sc.narration || ""),
          Array.isArray(sc.keywords) ? sc.keywords.join(" ") : "",
          Array.isArray(aiRow?.concepts) ? aiRow.concepts.join(" ") : "",
        ].join(" ");
        const assets = await extractFacelessSmartAssetsForScene(
          combinedText,
          outputLang,
          3,
          Array.isArray(aiRow?.people) ? aiRow.people : []
        );
        return { id: String(sc.id || `scene-${idx}`), assets };
      })
    );

    res.json({ scenes: perSceneAssets });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Faceless smart-assets error:", message);
    res.status(500).json({ error: message });
  }
});

const OPUS_ALLOWED_THEMES = new Set([
  "warm_alabaster",
  "claude_obsidian",
  "editorial_sage",
  "midnight_indigo",
  "sandstone_editorial",
  "botanical_slate",
]);
const OPUS_ALLOWED_LAYOUTS = new Set([
  "concept_hero",
  "step_flow",
  "radial_hub",
  "matrix_grid",
  "quote_spotlight",
  "comparison_chart",
  "pros_cons_split",
  "timeline",
  "code_formula",
  "summary_callout",
]);
const OPUS_ALLOWED_BACKDROPS = new Set([
  "dot_grid",
  "editorial_lines",
  "blueprint_mesh",
  "contour_waves",
  "topographic_rings",
]);
const OPUS_ALLOWED_DEPTH_LAYERS = new Set(["subtle", "layered_cards", "glass_depth"]);
const OPUS_ALLOWED_ACCENT_SHIFTS = new Set(["primary", "secondary", "tertiary"]);
const OPUS_ALLOWED_EMOTIONS = new Set(["calm", "curious", "determined", "excited", "happy"]);

const OPUS_ICON_CATALOG_SERVER: Array<{
  id: string;
  ar: string;
  en: string;
  keywords: string[];
}> = [
  { id: "claude_spark", ar: "شعار كلود", en: "Claude Starburst", keywords: ["claude", "opus", "ai", "spark", "magic", "كلود", "أوبوس", "ذكاء", "شرارة"] },
  { id: "brain", ar: "شبكة عصبية", en: "Neural Brain", keywords: ["brain", "neural", "think", "mind", "reason", "عقل", "تفكير", "عصبية", "فهم", "دماغ", "استنتاج"] },
  { id: "layers", ar: "طبقات معمارية", en: "Architecture Layers", keywords: ["layer", "stack", "system", "model", "structure", "طبقات", "بنية", "نظام", "هيكل", "تنظيم"] },
  { id: "compass", ar: "بوصلة التوجيه", en: "Editorial Compass", keywords: ["compass", "guide", "direction", "map", "journey", "بوصلة", "توجيه", "مسار", "رحلة", "خريطة"] },
  { id: "target", ar: "هدف ودقة", en: "Precision Target", keywords: ["target", "goal", "focus", "accuracy", "precision", "هدف", "دقة", "تركيز", "نتيجة", "غاية"] },
  { id: "shield_check", ar: "درع الأمان", en: "Verified Shield", keywords: ["shield", "safe", "security", "verify", "trust", "guard", "أمان", "حماية", "تحقق", "موثوق", "ثقة", "درع"] },
  { id: "bolt", ar: "طاقة وسرعة", en: "Energy Bolt", keywords: ["fast", "speed", "power", "energy", "instant", "lightning", "سرعة", "طاقة", "فوري", "قوة", "شحنة"] },
  { id: "chart_up", ar: "نمو وبيانات", en: "Growth Chart", keywords: ["chart", "growth", "metric", "data", "percent", "benchmark", "رسم", "بياني", "نمو", "إحصاء", "نسبة", "مؤشر"] },
  { id: "scale_balance", ar: "ميزان المقارنة", en: "Comparison Scale", keywords: ["compare", "balance", "versus", "vs", "tradeoff", "مقارنة", "توازن", "ميزان", "عدل", "مقابل"] },
  { id: "book", ar: "كتاب ومخطوطة", en: "Editorial Book", keywords: ["book", "read", "learn", "story", "article", "study", "كتاب", "تعلم", "قراءة", "قصة", "مقال", "تاريخ"] },
  { id: "code_brackets", ar: "أقواس الكود", en: "Code Brackets", keywords: ["code", "program", "software", "api", "algorithm", "function", "كود", "برمجة", "خوارزمية", "تطبيق", "دالة"] },
  { id: "globe", ar: "شبكة عالمية", en: "Global Network", keywords: ["world", "global", "earth", "internet", "language", "عالم", "عالمي", "أرض", "شبكة", "لغة"] },
  { id: "clock", ar: "زمن وتطور", en: "Timeline Clock", keywords: ["time", "timeline", "future", "past", "history", "ساعة", "زمن", "وقت", "تاريخ", "مستقبل", "تطور", "مرحلة"] },
  { id: "lightbulb", ar: "مصباح الفكرة", en: "Insight Bulb", keywords: ["idea", "insight", "creative", "invent", "solution", "فكرة", "إبداع", "ابتكار", "حل", "مصباح", "بصيرة"] },
  { id: "key", ar: "مفتاح السر", en: "Key Principle", keywords: ["key", "secret", "unlock", "rule", "مفتاح", "سر", "قاعدة", "أساس", "فتح"] },
  { id: "search", ar: "عدسة التحليل", en: "Discovery Lens", keywords: ["search", "find", "analyze", "research", "discover", "بحث", "تحليل", "اكتشاف", "فحص", "عدسة", "استكشاف"] },
  { id: "database", ar: "قاعدة بيانات", en: "Context Memory", keywords: ["database", "memory", "storage", "context", "record", "بيانات", "ذاكرة", "سياق", "حفظ", "تخزين", "معلومات"] },
  { id: "atom", ar: "ذرة وعلم", en: "Quantum Atom", keywords: ["quantum", "atom", "science", "physics", "chemistry", "ذرة", "كموم", "فيزياء", "كيمياء", "علوم", "مختبر"] },
  { id: "rocket", ar: "صاروخ الانطلاق", en: "Launch Rocket", keywords: ["launch", "rocket", "space", "star", "mission", "انطلاق", "صاروخ", "فضاء", "نجم", "مهمة", "بداية"] },
  { id: "users", ar: "فريق ومجتمع", en: "People & Team", keywords: ["user", "people", "team", "human", "community", "student", "ناس", "فريق", "مجتمع", "بشر", "طالب"] },
  { id: "leaf", ar: "نمو طبيعي", en: "Organic Leaf", keywords: ["nature", "plant", "green", "health", "bio", "grow", "طبيعة", "نبات", "بيئة", "صحة", "نمو", "شجرة"] },
  { id: "trophy", ar: "إنجاز وتميز", en: "Achievement Seal", keywords: ["win", "best", "master", "success", "trophy", "award", "نجاح", "تميز", "إنجاز", "إتقان", "أفضل", "فوز"] },
];

const OPUS_ALLOWED_ICONS = new Set([
  "claude_spark", "brain", "layers", "compass", "target", "shield_check", "bolt", "chart_up",
  "scale_balance", "book", "code_brackets", "globe", "clock", "lightbulb", "key", "search",
  "database", "atom", "rocket", "users", "leaf", "trophy",
  "microscope", "dna", "stethoscope", "heart_pulse", "flask", "cpu", "network_nodes",
  "cloud_server", "lock_key", "coins", "briefcase", "bank", "gavel", "graduation_cap",
  "palette", "camera", "music_note", "microphone", "factory", "wrench", "hammer", "wheat",
  "sun_energy", "droplet", "mountain", "home_building", "city_skyline", "car_sedan",
  "plane", "ship", "train", "flag_banner", "utensils", "apple_fruit",
]);
const OPUS_ALLOWED_ROLES = new Set(["focal", "supporting", "accent"]);

interface OpusPersonRecord {
  id: string;
  nameAr: string;
  nameEn: string;
  fieldAr: string;
  fieldEn: string;
  era: "ancient" | "modern";
  birthYear: number | null;
  thumbUrl: string;
  wikiTitle: string;
  normAr?: string;
  normEn?: string;
}

function normalizeOpusSearchText(input: string): string {
  return String(input || "")
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

let cachedOpusPeopleDb: OpusPersonRecord[] | null = null;
function getOpusPeopleDb(): OpusPersonRecord[] {
  if (cachedOpusPeopleDb) return cachedOpusPeopleDb;
  const candidates = [
    path.resolve(process.cwd(), "public", "data", "opusFamousPeople.json"),
    path.resolve(process.cwd(), "dist", "data", "opusFamousPeople.json"),
  ];
  for (const fp of candidates) {
    try {
      if (fs.existsSync(fp)) {
        const raw = JSON.parse(fs.readFileSync(fp, "utf8")) as OpusPersonRecord[];
        if (Array.isArray(raw)) {
          cachedOpusPeopleDb = raw.map((p) => ({
            ...p,
            normAr: normalizeOpusSearchText(p.nameAr),
            normEn: normalizeOpusSearchText(p.nameEn),
          }));
          return cachedOpusPeopleDb;
        }
      }
    } catch (e) {
      console.warn("Failed reading opusFamousPeople.json:", e);
    }
  }
  cachedOpusPeopleDb = [];
  return cachedOpusPeopleDb;
}

function buildProxiedPortraitUrl(rawUrl?: string): string {
  if (!rawUrl) return "";
  return `/api/opus/media-proxy?url=${encodeURIComponent(rawUrl)}`;
}

const OPUS_WIKI_LOOKUP_CACHE = new Map<string, { thumbUrl: string; summary: string }>();
const OPUS_MEDIA_PROXY_CACHE = new Map<string, { contentType: string; buf: Buffer }>();
const OPUS_ALLOWED_MEDIA_HOSTS = new Set([
  "upload.wikimedia.org",
  "commons.wikimedia.org",
  "thumb.wikimedia.org",
  "en.wikipedia.org",
  "ar.wikipedia.org",
]);

function isAllowedWikimediaUrl(raw: string): URL | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:") return null;
    if (OPUS_ALLOWED_MEDIA_HOSTS.has(parsed.hostname)) return parsed;
    if (parsed.hostname.endsWith(".wikimedia.org")) return parsed;
    return null;
  } catch {
    return null;
  }
}

async function fetchWikiSummaryThumb(nameEn: string, nameAr = ""): Promise<{ thumbUrl: string; summary: string }> {
  const cacheKey = `${nameEn}|${nameAr}`.toLowerCase();
  const cached = OPUS_WIKI_LOOKUP_CACHE.get(cacheKey);
  if (cached) return cached;

  const attempts: Array<{ host: string; slug: string }> = [];
  if (nameEn) attempts.push({ host: "en.wikipedia.org", slug: nameEn.trim().replace(/\s+/g, "_") });
  if (nameAr) attempts.push({ host: "ar.wikipedia.org", slug: nameAr.trim().replace(/\s+/g, "_") });

  for (const att of attempts) {
    try {
      const resp = await fetch(
        `https://${att.host}/api/rest_v1/page/summary/${encodeURIComponent(att.slug)}`,
        {
          headers: { "User-Agent": "OpusExplainerStudio/1.0 (https://aistudio.google.com; contact@example.com)" },
          signal: AbortSignal.timeout(4000),
        }
      );
      if (resp.ok) {
        const data = (await resp.json()) as { thumbnail?: { source?: string }; extract?: string };
        const thumbUrl = data?.thumbnail?.source || "";
        const summary = typeof data?.extract === "string" ? data.extract.slice(0, 220) : "";
        if (thumbUrl) {
          const out = { thumbUrl, summary };
          if (OPUS_WIKI_LOOKUP_CACHE.size > 500) {
            const first = OPUS_WIKI_LOOKUP_CACHE.keys().next().value;
            if (first) OPUS_WIKI_LOOKUP_CACHE.delete(first);
          }
          OPUS_WIKI_LOOKUP_CACHE.set(cacheKey, out);
          return out;
        }
      }
    } catch {
      // Ignore individual timeout and continue
    }
  }
  return { thumbUrl: "", summary: "" };
}

function detectMentionedPeopleServer(text: string, isAr: boolean, maxPeople = 2) {
  const db = getOpusPeopleDb();
  const norm = ` ${normalizeOpusSearchText(text)} `;
  if (norm.trim().length < 2) return [];
  const found: Array<{ person: OpusPersonRecord; pos: number }> = [];
  for (const p of db) {
    const ar = p.normAr || "";
    const en = p.normEn || "";
    let pos = -1;
    if (ar.length >= 4) {
      const idx = norm.indexOf(` ${ar} `);
      if (idx !== -1) pos = idx;
    }
    if (pos === -1 && en.length >= 5) {
      const idx = norm.indexOf(` ${en} `);
      if (idx !== -1) pos = idx;
    }
    // Also match surname for well-known single-token Arabic/English scholars (>=6 chars)
    if (pos === -1 && ar.startsWith("ال") && ar.length >= 7) {
      const idx = norm.indexOf(` ${ar} `);
      if (idx !== -1) pos = idx;
    }
    if (pos !== -1) {
      found.push({ person: p, pos });
    }
  }
  found.sort((a, b) => a.pos - b.pos);
  const unique: OpusPersonRecord[] = [];
  const seen = new Set<string>();
  for (const f of found) {
    if (seen.has(f.person.id)) continue;
    seen.add(f.person.id);
    unique.push(f.person);
    if (unique.length >= maxPeople) break;
  }
  return unique.map((p, idx) => ({
    id: `person-${p.id}`,
    label: isAr ? p.nameAr : p.nameEn,
    subtitle: isAr ? p.fieldAr : p.fieldEn,
    icon: "users",
    role: (idx === 0 ? "focal" : "supporting") as "focal" | "supporting" | "accent",
    appearAtNorm: Number((0.08 + idx * 0.22).toFixed(2)),
    visualKind: "person" as const,
    libraryCategory: "people",
    itemId: p.id,
    portraitUrl: buildProxiedPortraitUrl(p.thumbUrl),
  }));
}

interface ServerDomainEntry {
  itemId: string;
  category: string;
  ar: string;
  en: string;
  icon: string;
  flagCode?: string;
  subtitleAr?: string;
  subtitleEn?: string;
  keywords: string[];
}

const SERVER_DOMAIN_ENTRIES: ServerDomainEntry[] = [
  // Flags & Capitals
  { itemId: "flag-sa", category: "flags_capitals", flagCode: "SA", ar: "علم السعودية (الرياض)", en: "Saudi Arabia (Riyadh)", subtitleAr: "العاصمة: الرياض", subtitleEn: "Capital: Riyadh", icon: "flag_banner", keywords: ["السعودية", "المملكة العربية السعودية", "الرياض", "saudi", "riyadh"] },
  { itemId: "flag-eg", category: "flags_capitals", flagCode: "EG", ar: "علم مصر (القاهرة)", en: "Egypt (Cairo)", subtitleAr: "العاصمة: القاهرة", subtitleEn: "Capital: Cairo", icon: "flag_banner", keywords: ["مصر", "القاهرة", "egypt", "cairo"] },
  { itemId: "flag-ae", category: "flags_capitals", flagCode: "AE", ar: "علم الإمارات (أبو ظبي)", en: "UAE (Abu Dhabi)", subtitleAr: "العاصمة: أبو ظبي", subtitleEn: "Capital: Abu Dhabi", icon: "flag_banner", keywords: ["الإمارات", "أبو ظبي", "دبي", "uae", "emirates", "abu dhabi", "dubai"] },
  { itemId: "flag-ma", category: "flags_capitals", flagCode: "MA", ar: "علم المغرب (الرباط)", en: "Morocco (Rabat)", subtitleAr: "العاصمة: الرباط", subtitleEn: "Capital: Rabat", icon: "flag_banner", keywords: ["المغرب", "الرباط", "الدار البيضاء", "morocco", "rabat"] },
  { itemId: "flag-dz", category: "flags_capitals", flagCode: "DZ", ar: "علم الجزائر (الجزائر)", en: "Algeria (Algiers)", subtitleAr: "العاصمة: الجزائر", subtitleEn: "Capital: Algiers", icon: "flag_banner", keywords: ["الجزائر", "algeria", "algiers"] },
  { itemId: "flag-tn", category: "flags_capitals", flagCode: "TN", ar: "علم تونس (تونس)", en: "Tunisia (Tunis)", subtitleAr: "العاصمة: تونس", subtitleEn: "Capital: Tunis", icon: "flag_banner", keywords: ["تونس", "tunisia", "tunis"] },
  { itemId: "flag-qa", category: "flags_capitals", flagCode: "QA", ar: "علم قطر (الدوحة)", en: "Qatar (Doha)", subtitleAr: "العاصمة: الدوحة", subtitleEn: "Capital: Doha", icon: "flag_banner", keywords: ["قطر", "الدوحة", "qatar", "doha"] },
  { itemId: "flag-kw", category: "flags_capitals", flagCode: "KW", ar: "علم الكويت (الكويت)", en: "Kuwait (Kuwait City)", subtitleAr: "العاصمة: الكويت", subtitleEn: "Capital: Kuwait City", icon: "flag_banner", keywords: ["الكويت", "kuwait"] },
  { itemId: "flag-jo", category: "flags_capitals", flagCode: "JO", ar: "علم الأردن (عمّان)", en: "Jordan (Amman)", subtitleAr: "العاصمة: عمّان", subtitleEn: "Capital: Amman", icon: "flag_banner", keywords: ["الأردن", "عمان", "jordan", "amman"] },
  { itemId: "flag-ps", category: "flags_capitals", flagCode: "PS", ar: "علم فلسطين (القدس)", en: "Palestine (Jerusalem)", subtitleAr: "العاصمة: القدس", subtitleEn: "Capital: Jerusalem", icon: "flag_banner", keywords: ["فلسطين", "القدس", "palestine", "jerusalem"] },
  { itemId: "flag-iq", category: "flags_capitals", flagCode: "IQ", ar: "علم العراق (بغداد)", en: "Iraq (Baghdad)", subtitleAr: "العاصمة: بغداد", subtitleEn: "Capital: Baghdad", icon: "flag_banner", keywords: ["العراق", "بغداد", "iraq", "baghdad"] },
  { itemId: "flag-us", category: "flags_capitals", flagCode: "US", ar: "علم أمريكا (واشنطن)", en: "USA (Washington D.C.)", subtitleAr: "العاصمة: واشنطن", subtitleEn: "Capital: Washington", icon: "flag_banner", keywords: ["أمريكا", "الولايات المتحدة", "واشنطن", "usa", "america", "washington"] },
  { itemId: "flag-gb", category: "flags_capitals", flagCode: "GB", ar: "علم بريطانيا (لندن)", en: "UK (London)", subtitleAr: "العاصمة: لندن", subtitleEn: "Capital: London", icon: "flag_banner", keywords: ["بريطانيا", "إنجلترا", "لندن", "britain", "london", "england"] },
  { itemId: "flag-fr", category: "flags_capitals", flagCode: "FR", ar: "علم فرنسا (باريس)", en: "France (Paris)", subtitleAr: "العاصمة: باريس", subtitleEn: "Capital: Paris", icon: "flag_banner", keywords: ["فرنسا", "باريس", "france", "paris"] },
  { itemId: "flag-de", category: "flags_capitals", flagCode: "DE", ar: "علم ألمانيا (برلين)", en: "Germany (Berlin)", subtitleAr: "العاصمة: برلين", subtitleEn: "Capital: Berlin", icon: "flag_banner", keywords: ["ألمانيا", "برلين", "germany", "berlin"] },
  { itemId: "flag-jp", category: "flags_capitals", flagCode: "JP", ar: "علم اليابان (طوكيو)", en: "Japan (Tokyo)", subtitleAr: "العاصمة: طوكيو", subtitleEn: "Capital: Tokyo", icon: "flag_banner", keywords: ["اليابان", "طوكيو", "japan", "tokyo"] },
  { itemId: "flag-cn", category: "flags_capitals", flagCode: "CN", ar: "علم الصين (بكين)", en: "China (Beijing)", subtitleAr: "العاصمة: بكين", subtitleEn: "Capital: Beijing", icon: "flag_banner", keywords: ["الصين", "بكين", "china", "beijing"] },
  { itemId: "flag-tr", category: "flags_capitals", flagCode: "TR", ar: "علم تركيا (أنقرة)", en: "Turkey (Ankara)", subtitleAr: "العاصمة: أنقرة", subtitleEn: "Capital: Ankara", icon: "flag_banner", keywords: ["تركيا", "أنقرة", "إسطنبول", "turkey", "ankara"] },
  // Fruits & Vegetables
  { itemId: "fruit-apple", category: "fruits", ar: "تفاح", en: "Apple", icon: "apple_fruit", keywords: ["تفاح", "تفاحة", "apple"] },
  { itemId: "fruit-banana", category: "fruits", ar: "موز", en: "Banana", icon: "leaf", keywords: ["موز", "banana"] },
  { itemId: "fruit-orange", category: "fruits", ar: "برتقال", en: "Orange", icon: "sun_energy", keywords: ["برتقال", "orange"] },
  { itemId: "fruit-grapes", category: "fruits", ar: "عنب", en: "Grapes", icon: "leaf", keywords: ["عنب", "grape"] },
  { itemId: "fruit-strawberry", category: "fruits", ar: "فراولة", en: "Strawberry", icon: "apple_fruit", keywords: ["فراولة", "strawberry"] },
  { itemId: "fruit-watermelon", category: "fruits", ar: "بطيخ", en: "Watermelon", icon: "apple_fruit", keywords: ["بطيخ", "watermelon"] },
  { itemId: "fruit-dates", category: "fruits", ar: "تمر", en: "Dates", icon: "leaf", keywords: ["تمر", "نخيل", "dates"] },
  { itemId: "veg-tomato", category: "vegetables", ar: "طماطم", en: "Tomato", icon: "leaf", keywords: ["طماطم", "بندورة", "tomato"] },
  { itemId: "veg-carrot", category: "vegetables", ar: "جزر", en: "Carrot", icon: "wheat", keywords: ["جزر", "carrot"] },
  { itemId: "veg-potato", category: "vegetables", ar: "بطاطس", en: "Potato", icon: "wheat", keywords: ["بطاطس", "بطاطا", "potato"] },
  { itemId: "veg-corn", category: "vegetables", ar: "ذرة", en: "Corn", icon: "wheat", keywords: ["ذرة", "corn"] },
  { itemId: "veg-olive", category: "vegetables", ar: "زيتون", en: "Olive", icon: "leaf", keywords: ["زيتون", "olive"] },
  // Foods
  { itemId: "food-bread", category: "foods", ar: "خبز", en: "Bread", icon: "utensils", keywords: ["خبز", "الخبز", "قمح", "bread"] },
  { itemId: "food-coffee", category: "foods", ar: "قهوة", en: "Coffee", icon: "utensils", keywords: ["قهوة", "القهوة", "coffee"] },
  { itemId: "food-honey", category: "foods", ar: "عسل", en: "Honey", icon: "droplet", keywords: ["عسل", "العسل", "honey"] },
  { itemId: "food-fish", category: "foods", ar: "سمك", en: "Fish", icon: "utensils", keywords: ["سمك", "أسماك", "السمك", "fish"] },
  // Human Body
  { itemId: "body-heart", category: "human_body", ar: "القلب البشري", en: "Human Heart", icon: "heart_pulse", keywords: ["قلب", "القلب", "شريان", "heart", "cardiac"] },
  { itemId: "body-brain", category: "human_body", ar: "الدماغ البشري", en: "Human Brain", icon: "brain", keywords: ["دماغ", "الدماغ", "مخ", "أعصاب", "brain"] },
  { itemId: "body-lungs", category: "human_body", ar: "الرئتان", en: "Lungs", icon: "heart_pulse", keywords: ["رئة", "رئتان", "الرئتان", "تنفس", "lungs"] },
  { itemId: "body-eye", category: "human_body", ar: "العين والبصر", en: "Human Eye", icon: "search", keywords: ["العين", "بصر", "شبكية", "eye", "vision", "optics"] },
  { itemId: "body-dna", category: "human_body", ar: "الحمض النووي DNA", en: "DNA Helix", icon: "dna", keywords: ["حمض نووي", "جين", "وراثة", "dna", "gene"] },
  // Professions & Tools
  { itemId: "prof-doctor", category: "professions_tools", ar: "طبيب وسماعة", en: "Physician & Stethoscope", icon: "stethoscope", keywords: ["طبيب", "طب", "الطب", "سماعة", "علاج", "doctor", "physician", "medicine"] },
  { itemId: "prof-scientist", category: "professions_tools", ar: "عالم ومجهر", en: "Scientist & Microscope", icon: "microscope", keywords: ["مجهر", "مختبر", "تجربة", "microscope", "lab"] },
  { itemId: "prof-engineer", category: "professions_tools", ar: "مهندس ومفتاح ربط", en: "Engineer & Wrench", icon: "wrench", keywords: ["مهندس", "مفتاح ربط", "ورشة", "صيانة", "engineer", "wrench", "tool"] },
  { itemId: "prof-carpenter", category: "professions_tools", ar: "نجار ومطرقة", en: "Carpenter & Hammer", icon: "hammer", keywords: ["نجار", "مطرقة", "حرفة", "hammer", "carpenter", "craft"] },
  // Places & Real Estate
  { itemId: "place-house", category: "places_realestate", ar: "منزل وعقار", en: "House & Property", icon: "home_building", keywords: ["منزل", "بيت", "عقار", "عقارات", "سكن", "فيلا", "house", "real estate", "home", "villa"] },
  { itemId: "place-skyscraper", category: "places_realestate", ar: "برج وناطحات سحاب", en: "Skyscraper & City", icon: "city_skyline", keywords: ["برج", "مدينة", "عمارة", "شركة", "ناطحة", "city", "building", "skyscraper"] },
  { itemId: "place-hospital", category: "places_realestate", ar: "مستشفى", en: "Hospital", icon: "home_building", keywords: ["مستشفى", "عيادة", "hospital"] },
  { itemId: "place-university", category: "places_realestate", ar: "جامعة ومدرسة", en: "University & School", icon: "graduation_cap", keywords: ["جامعة", "مدرسة", "كلية", "university", "school"] },
  // Vehicles
  { itemId: "veh-car", category: "vehicles", ar: "سيارة حديثة", en: "Modern Car", icon: "car_sedan", keywords: ["سيارة", "السيارة", "سيارات", "قيادة", "مركبة", "محرك", "car", "vehicle", "auto"] },
  { itemId: "veh-plane", category: "vehicles", ar: "طائرة", en: "Airplane", icon: "plane", keywords: ["طائرة", "طيران", "مطار", "airplane", "flight", "aircraft"] },
  { itemId: "veh-ship", category: "vehicles", ar: "سفينة بحرية", en: "Cargo Ship", icon: "ship", keywords: ["سفينة", "بحر", "ميناء", "ship", "vessel"] },
  { itemId: "veh-train", category: "vehicles", ar: "قطار سريع", en: "High-Speed Train", icon: "train", keywords: ["قطار", "سكة", "train", "railway"] },
];

function matchKeywordBoundary(haystack: string, kw: string): number {
  const escaped = kw.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(?:^|[\\s،,.;:!?()\\[\\]"'«»\\-/])(?:ال|و|ب|ف|ك)?${escaped}(?:$|\\s|[،,.;:!?()\\[\\]"'«»\\-/])`, "i");
  const m = re.exec(haystack);
  return m ? m.index : -1;
}

function detectDomainObjectsServer(text: string, isAr: boolean, maxItems = 4) {
  const lower = text.toLowerCase();
  const hits: Array<{ entry: ServerDomainEntry; pos: number }> = [];
  for (const entry of SERVER_DOMAIN_ENTRIES) {
    let bestPos = 999999;
    for (const kw of entry.keywords) {
      const idx = matchKeywordBoundary(lower, kw);
      if (idx !== -1 && idx < bestPos) bestPos = idx;
    }
    if (bestPos < 999999) {
      hits.push({ entry, pos: bestPos });
    }
  }
  hits.sort((a, b) => a.pos - b.pos);
  return hits.slice(0, maxItems).map((h, idx) => ({
    id: `dom-${h.entry.itemId}`,
    label: isAr ? h.entry.ar : h.entry.en,
    subtitle: isAr ? h.entry.subtitleAr : h.entry.subtitleEn,
    icon: h.entry.icon,
    role: (idx === 0 ? "focal" : idx === 1 ? "supporting" : "accent") as "focal" | "supporting" | "accent",
    appearAtNorm: Number(Math.min(0.76, 0.14 + idx * 0.2).toFixed(2)),
    visualKind: (h.entry.flagCode ? "flag" : "domain_item") as "flag" | "domain_item",
    libraryCategory: h.entry.category,
    itemId: h.entry.itemId,
    flagCode: h.entry.flagCode,
  }));
}

app.get("/api/opus/people", (req, res) => {
  const db = getOpusPeopleDb();
  const q = typeof req.query.q === "string" ? normalizeOpusSearchText(req.query.q) : "";
  const era = req.query.era === "ancient" || req.query.era === "modern" ? req.query.era : "all";
  const offset = Math.max(0, Number(req.query.offset) || 0);
  const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 48));

  let filtered = db;
  if (era !== "all") {
    filtered = filtered.filter((p) => p.era === era);
  }
  if (q) {
    filtered = filtered.filter(
      (p) =>
        (p.normAr && p.normAr.includes(q)) ||
        (p.normEn && p.normEn.includes(q)) ||
        p.fieldAr.toLowerCase().includes(q) ||
        p.fieldEn.toLowerCase().includes(q)
    );
  }

  const page = filtered.slice(offset, offset + limit).map((p) => ({
    id: p.id,
    nameAr: p.nameAr,
    nameEn: p.nameEn,
    fieldAr: p.fieldAr,
    fieldEn: p.fieldEn,
    era: p.era,
    birthYear: p.birthYear,
    thumbUrl: p.thumbUrl,
    proxiedThumbUrl: buildProxiedPortraitUrl(p.thumbUrl),
    wikiTitle: p.wikiTitle,
  }));

  res.json({
    totalDb: db.length,
    ancientTotal: db.filter((x) => x.era === "ancient").length,
    modernTotal: db.filter((x) => x.era === "modern").length,
    filteredTotal: filtered.length,
    offset,
    limit,
    items: page,
  });
});

app.get("/api/opus/wiki-lookup", async (req, res) => {
  const nameEn = typeof req.query.nameEn === "string" ? req.query.nameEn.trim() : "";
  const nameAr = typeof req.query.nameAr === "string" ? req.query.nameAr.trim() : "";
  if (!nameEn && !nameAr) {
    res.status(400).json({ error: "Provide nameEn or nameAr" });
    return;
  }
  const db = getOpusPeopleDb();
  const normQ = normalizeOpusSearchText(nameEn || nameAr);
  const localMatch = db.find(
    (p) => (p.normEn && p.normEn === normQ) || (p.normAr && p.normAr === normQ)
  );
  if (localMatch && localMatch.thumbUrl) {
    res.json({
      found: true,
      nameAr: localMatch.nameAr,
      nameEn: localMatch.nameEn,
      fieldAr: localMatch.fieldAr,
      fieldEn: localMatch.fieldEn,
      thumbUrl: localMatch.thumbUrl,
      proxiedThumbUrl: buildProxiedPortraitUrl(localMatch.thumbUrl),
    });
    return;
  }
  const live = await fetchWikiSummaryThumb(nameEn, nameAr);
  res.json({
    found: Boolean(live.thumbUrl),
    thumbUrl: live.thumbUrl,
    proxiedThumbUrl: buildProxiedPortraitUrl(live.thumbUrl),
    summary: live.summary,
  });
});

function sendEditorialSvgFallback(res: express.Response, label = "Opus") {
  const initials = label.trim().slice(0, 2).toUpperCase() || "OP";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#D97757"/><stop offset="100%" stop-color="#2B5B84"/></linearGradient></defs><rect width="160" height="160" rx="80" fill="url(#g)"/><circle cx="80" cy="60" r="24" fill="#FAF7F2" fill-opacity="0.92"/><path d="M36 138c6-26 24-40 44-40s38 14 44 40" fill="#FAF7F2" fill-opacity="0.92"/><text x="80" y="152" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#141413">${initials}</text></svg>`;
  res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.send(svg);
}

app.get("/api/opus/media-proxy", async (req, res) => {
  const rawUrl = typeof req.query.url === "string" ? req.query.url.trim() : "";
  const validated = isAllowedWikimediaUrl(rawUrl);
  if (!validated) {
    sendEditorialSvgFallback(res, "OP");
    return;
  }

  const cached = OPUS_MEDIA_PROXY_CACHE.get(validated.toString());
  if (cached) {
    res.setHeader("Content-Type", cached.contentType);
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.send(cached.buf);
    return;
  }

  try {
    const upstream = await fetch(validated.toString(), {
      headers: {
        "User-Agent": "OpusExplainerStudio/1.0 (https://aistudio.google.com; contact@example.com)",
        Accept: "image/*,*/*;q=0.8",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(7000),
    });
    if (!upstream.ok) {
      sendEditorialSvgFallback(res, "OP");
      return;
    }
    // Validate final URL host after redirects
    const finalParsed = isAllowedWikimediaUrl(upstream.url || validated.toString());
    if (!finalParsed) {
      sendEditorialSvgFallback(res, "OP");
      return;
    }
    const contentType = upstream.headers.get("content-type") || "image/jpeg";
    if (!contentType.startsWith("image/")) {
      sendEditorialSvgFallback(res, "OP");
      return;
    }
    const arr = await upstream.arrayBuffer();
    const buf = Buffer.from(arr);
    if (buf.length < 100 || buf.length > 5 * 1024 * 1024) {
      sendEditorialSvgFallback(res, "OP");
      return;
    }
    if (OPUS_MEDIA_PROXY_CACHE.size >= 240) {
      const oldest = OPUS_MEDIA_PROXY_CACHE.keys().next().value;
      if (oldest) OPUS_MEDIA_PROXY_CACHE.delete(oldest);
    }
    OPUS_MEDIA_PROXY_CACHE.set(validated.toString(), { contentType, buf });

    res.setHeader("Content-Type", contentType);
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.send(buf);
  } catch {
    sendEditorialSvgFallback(res, "OP");
  }
});

const OPUS_BACKDROP_ROTATION = [
  "dot_grid",
  "blueprint_mesh",
  "contour_waves",
  "editorial_lines",
  "topographic_rings",
] as const;
const OPUS_DEPTH_ROTATION = ["layered_cards", "glass_depth", "layered_cards", "subtle", "glass_depth"] as const;
const OPUS_ACCENT_ROTATION = ["primary", "secondary", "tertiary", "primary", "secondary"] as const;

function resolveOpusVisualLayersServer(raw: any, idx: number) {
  const backdropStyle =
    raw && OPUS_ALLOWED_BACKDROPS.has(raw.backdropStyle)
      ? raw.backdropStyle
      : OPUS_BACKDROP_ROTATION[idx % OPUS_BACKDROP_ROTATION.length];
  const depthLayer =
    raw && OPUS_ALLOWED_DEPTH_LAYERS.has(raw.depthLayer)
      ? raw.depthLayer
      : OPUS_DEPTH_ROTATION[idx % OPUS_DEPTH_ROTATION.length];
  const accentShift =
    raw && OPUS_ALLOWED_ACCENT_SHIFTS.has(raw.accentShift)
      ? raw.accentShift
      : OPUS_ACCENT_ROTATION[idx % OPUS_ACCENT_ROTATION.length];
  return { backdropStyle, depthLayer, accentShift };
}

app.post("/api/opus/generate-icons", async (req, res) => {
  try {
    const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<string, unknown>;
    const lang = body.lang === "en" ? "en" : "ar";
    const isAr = lang === "ar";
    const topic = typeof body.topic === "string" ? body.topic.trim().slice(0, 220) : "";
    const concept = typeof body.concept === "string" ? body.concept.trim().slice(0, 140) : "";
    const rawConcepts = Array.isArray(body.concepts)
      ? body.concepts.map((c) => String(c).trim()).filter(Boolean).slice(0, 6)
      : [];
    const count = Math.round(clampNum(body.count, 1, 6, rawConcepts.length > 0 ? rawConcepts.length : 3));

    const queryText = [concept, topic, ...rawConcepts].filter(Boolean).join(" · ").trim();
    if (!queryText) {
      res.status(400).json({ error: isAr ? "أدخل موضوعاً أو مفهوماً لتوليد الأيقونات." : "Provide a topic or concept." });
      return;
    }

    const seedConcepts: string[] =
      rawConcepts.length > 0
        ? rawConcepts
        : concept
        ? [concept, `${concept} (${topic || "core"})`, `${topic || concept} insight`].slice(0, count)
        : [topic, `${topic} process`, `${topic} impact`].slice(0, count);

    try {
      const schemaHint = `{"icons":[{"nameAr":"اسم عربي مختصر للأيقونة","nameEn":"Short English Emblem Name","concept":"topic concept","shapes":[{"kind":"circle|rect|line|polygon|arc","strokeRole":"primary|secondary|none","fillRole":"soft|primary|secondary|none","dashed":false,"cx":0,"cy":0,"r":0.5,"x":-0.4,"y":-0.4,"w":0.8,"h":0.8,"rx":0.1,"x1":-0.6,"y1":0,"x2":0.6,"y2":0,"startAngle":0,"endAngle":3.14,"points":[[0,-0.6],[0.6,0.5],[-0.6,0.5]]}]}]}`;
      const sysInst = `You are a Claude Opus Editorial Vector Icon Designer. Design ${count} minimal, iconic duotone geometric emblems specifically tailored to the requested video topic. Each icon uses coordinates normalized inside -0.85..+0.85 and 4 to 8 crisp geometric primitives ("circle", "rect", "line", "polygon", "arc") with strokeRole ("primary" terracotta accent | "secondary" steel blue accent | "none") and fillRole ("soft" translucent tint | "primary" | "secondary" | "none"). Keep icons clean, architectural, balanced, and unmistakably recognizable for the topic. Return ONLY valid JSON.`;
      const promptText = `TOPIC: ${topic || concept}\nCONCEPTS TO ILLUSTRATE:\n${seedConcepts.map((c, i) => `${i + 1}. ${c}`).join("\n")}\n\nOutput ${count} bespoke Claude Opus geometric icons matching:\n${schemaHint}`;

      const llm = await runStructuredJsonModel<Record<string, unknown>>({
        modelId: DEFAULT_GEMINI_MODEL,
        autoSwitch: true,
        systemInstruction: sysInst,
        promptText,
        schema: { type: "object" },
        compactSchemaHint: schemaHint,
        maxTokens: 2500,
        timeoutMs: 25000,
      });

      const rawIcons = Array.isArray(llm.icons) ? llm.icons : [];
      const sanitized = rawIcons
        .slice(0, count)
        .map((ic, idx) =>
          sanitizeOpusCustomIconSpec(ic, seedConcepts[idx] || queryText, isAr, idx)
        )
        .filter((x): x is NonNullable<typeof x> => Boolean(x));

      while (sanitized.length < count) {
        const idx = sanitized.length;
        sanitized.push(composeProceduralOpusIcon(seedConcepts[idx] || queryText, isAr, idx));
      }

      res.json({
        icons: sanitized,
        usedModel: (llm as { _modelMeta?: { usedModel?: string } })._modelMeta?.usedModel ?? "llm",
      });
      return;
    } catch {
      const procedural = Array.from({ length: count }, (_, idx) =>
        composeProceduralOpusIcon(seedConcepts[idx] || queryText, isAr, idx)
      );
      res.json({
        icons: procedural,
        usedModel: "opus-semantic-icon-synthesizer",
      });
    }
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

function inferSingleOpusIcon(text: string, fallback = "claude_spark"): string {
  const lower = text.toLowerCase();
  for (const meta of OPUS_ICON_CATALOG_SERVER) {
    for (const kw of meta.keywords) {
      if (lower.includes(kw.toLowerCase())) {
        return meta.id;
      }
    }
  }
  return fallback;
}

function extractOpusObjectsFromScenario(
  text: string,
  isAr: boolean,
  maxItems = 3,
  extraRequiredNote = ""
): Array<{
  id: string;
  label: string;
  icon: string;
  role: "focal" | "supporting" | "accent";
  appearAtNorm: number;
}> {
  const combined = [extraRequiredNote, text].filter(Boolean).join(" ").trim();
  const lower = combined.toLowerCase();
  const matched: Array<{ meta: (typeof OPUS_ICON_CATALOG_SERVER)[number]; score: number; pos: number }> = [];

  for (const meta of OPUS_ICON_CATALOG_SERVER) {
    let score = 0;
    let firstPos = 99999;
    for (const kw of meta.keywords) {
      const idx = lower.indexOf(kw.toLowerCase());
      if (idx !== -1) {
        score += kw.length >= 4 ? 2 : 1;
        if (idx < firstPos) firstPos = idx;
      }
    }
    if (score > 0) matched.push({ meta, score, pos: firstPos });
  }

  matched.sort((a, b) => a.pos - b.pos || b.score - a.score);

  const customTokens = extraRequiredNote
    .split(/[،,;+\n]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2)
    .slice(0, maxItems);

  if (customTokens.length > 0) {
    const results = customTokens.map((tok, idx) => ({
      id: `obj-req-${idx + 1}`,
      label: tok.slice(0, 32),
      icon: inferSingleOpusIcon(tok, matched[idx]?.meta.id || "claude_spark"),
      role: (idx === 0 ? "focal" : idx === 1 ? "supporting" : "accent") as "focal" | "supporting" | "accent",
      appearAtNorm: Number(Math.min(0.75, 0.1 + idx * 0.24).toFixed(2)),
    }));
    for (const m of matched) {
      if (results.length >= maxItems) break;
      if (!results.some((r) => r.icon === m.meta.id)) {
        const idx = results.length;
        results.push({
          id: `obj-det-${idx + 1}`,
          label: isAr ? m.meta.ar : m.meta.en,
          icon: m.meta.id,
          role: idx === 1 ? "supporting" : "accent",
          appearAtNorm: Number(Math.min(0.75, 0.1 + idx * 0.24).toFixed(2)),
        });
      }
    }
    return results.slice(0, maxItems);
  }

  const chosen = matched.slice(0, maxItems);
  if (chosen.length === 0) {
    return [
      { id: "obj-auto-1", label: isAr ? "شرارة كلود" : "Core Spark", icon: "claude_spark", role: "focal", appearAtNorm: 0.1 },
      { id: "obj-auto-2", label: isAr ? "بنية الفكرة" : "Structure Layers", icon: "layers", role: "supporting", appearAtNorm: 0.36 },
      { id: "obj-auto-3", label: isAr ? "الهدف النهائي" : "Precision Target", icon: "target", role: "accent", appearAtNorm: 0.62 },
    ];
  }

  return chosen.map((entry, idx) => ({
    id: `obj-det-${idx + 1}-${entry.meta.id}`,
    label: isAr ? entry.meta.ar : entry.meta.en,
    icon: entry.meta.id,
    role: (idx === 0 ? "focal" : idx === 1 ? "supporting" : "accent") as "focal" | "supporting" | "accent",
    appearAtNorm: Number(Math.min(0.75, 0.1 + idx * 0.24).toFixed(2)),
  }));
}

function formatOpusScriptDirective(
  storyObjects: Array<{ label: string }>,
  isAr: boolean
): string {
  const names = storyObjects.map((o) => o.label).filter(Boolean).join("، ");
  return isAr
    ? `الأشياء التي يجب إضافتها للمشهد: ${names}`
    : `Required scene objects: ${names}`;
}

function normalizeOpusSceneDurations<T extends { durationSec: number; narration?: string }>(
  scenes: T[],
  targetTotalSec: number
): T[] {
  if (scenes.length === 0) return scenes;
  const clampedTarget = Math.max(scenes.length * 2.5, Math.min(240, targetTotalSec));
  const weights = scenes.map((s) => {
    const wordCount = (s.narration || "").trim().split(/\s+/).filter(Boolean).length;
    const base = Math.max(2.5, Number(s.durationSec) || 5);
    return wordCount > 0 ? Math.max(2.5, wordCount * 0.44 + 1.2) : base;
  });
  const totalWeight = weights.reduce((a, b) => a + b, 0) || scenes.length;
  let running = 0;
  return scenes.map((s, idx) => {
    if (idx === scenes.length - 1) {
      const rem = Math.max(2.5, Number((clampedTarget - running).toFixed(2)));
      return { ...s, durationSec: rem };
    }
    const share = Math.max(2.5, Number(((weights[idx] / totalWeight) * clampedTarget).toFixed(2)));
    running += share;
    return { ...s, durationSec: share };
  });
}

function buildFallbackOpusExplainerFromPrompt(opts: {
  sourceText: string;
  requiredObjectsNote?: string;
  outputLang: string;
  aspect: string;
  theme: string;
  targetDurationSec: number;
  sceneCount: number;
  depthLevel: string;
  completionMode?: "all" | "single";
}) {
  const isAr = opts.outputLang === "ar";
  const isFr = opts.outputLang === "fr";
  const topicClean =
    opts.sourceText.replace(/\s+/g, " ").trim().slice(0, 72) ||
    (isAr ? "مفهوم علمي وتقني مبسط" : "Core Concept Explained");
  const count = Math.max(1, Math.min(12, opts.sceneCount));
  const perScene = Number((Math.max(count * 3, opts.targetDurationSec) / count).toFixed(2));
  const layoutSequence = [
    "concept_hero",
    "radial_hub",
    "step_flow",
    "matrix_grid",
    "quote_spotlight",
    "comparison_chart",
    "pros_cons_split",
    "timeline",
    "code_formula",
    "summary_callout",
  ];

  const scenes = Array.from({ length: count }, (_, idx) => {
    const layout = idx === count - 1 ? "summary_callout" : layoutSequence[idx % (layoutSequence.length - 1)];
    const numStr = String(idx + 1).padStart(2, "0");
    const visualLayers = resolveOpusVisualLayersServer(null, idx);

    const finalScene = (() => {
      if (layout === "concept_hero") {
        return {
          id: `opus-sc-${idx + 1}`,
          sceneNumber: idx + 1,
          layout,
          visualLayers,
          kicker: isAr ? `${numStr} · الفكرة الأساسية` : isFr ? `${numStr} · L'ESSENTIEL` : `${numStr} · CORE IDEA`,
          headline: isAr ? `فهم جوهري لموضوع: ${topicClean}` : `Understanding ${topicClean}`,
          subheadline: isAr
            ? "تحليل الفكرة من الأساس إلى الصورة الكاملة بخطوات بصرية واضحة."
            : "Breaking down complexity into clear visual building blocks.",
          narration: isAr
            ? `لفهم ${topicClean} بعمق، نبدأ بتفكيك الفكرة إلى ثلاثة أركان واضحة مترابطة.`
            : `To truly understand ${topicClean}, we break it into three connected pillars.`,
          emotion: "curious",
          durationSec: perScene,
          items: [
            {
              title: isAr ? "المبدأ الأساسي" : "Core Principle",
              subtitle: isAr ? "كيف تعمل الفكرة من الداخل" : "Underlying mechanism",
              badge: "01",
              icon: inferSingleOpusIcon(opts.sourceText, "claude_spark"),
              highlight: true,
            },
            {
              title: isAr ? "السياق والترابط" : "Context & Structure",
              subtitle: isAr ? "لماذا ترتبط العناصر ببعضها" : "How components interact",
              badge: "02",
              icon: "layers",
            },
            {
              title: isAr ? "الأثر العملي" : "Practical Impact",
              subtitle: isAr ? "تطبيقات واضحة في الواقع" : "Real-world usefulness",
              badge: "03",
              icon: "target",
            },
          ],
          takeaway: isAr ? "الوضوح يبدأ بفهم الرابط بين السبب والنتيجة." : "Clarity begins with structure.",
        };
      }

      if (layout === "radial_hub") {
        return {
          id: `opus-sc-${idx + 1}`,
          sceneNumber: idx + 1,
          layout,
          visualLayers,
          kicker: isAr ? `${numStr} · منظومة الروابط` : `${numStr} · RADIAL CONSTELLATION`,
          headline: isAr ? `المحاور المترابطة داخل ${topicClean}` : `Connected Pillars of ${topicClean}`,
          subheadline: isAr ? "رؤية مركزية تربط النواة الأساسية بالعناصر المحيطة بها." : "How peripheral forces orbit and reinforce the core concept.",
          narration: isAr
            ? `في قلب ${topicClean} تتفرع أربعة مسارات متكاملة تغذي بعضها لتحقيق توازن الفكرة.`
            : `Around the central core of ${topicClean}, four connected branches reinforce each other dynamically.`,
          emotion: "curious",
          durationSec: perScene,
          items: [
            { title: isAr ? "المدخل الذكي" : "Primary Signal", subtitle: isAr ? "التقاط المعطيات" : "Initial stimulus", badge: "01", icon: "search", highlight: true },
            { title: isAr ? "معالجة السياق" : "Context Synthesis", subtitle: isAr ? "ترابط الأنماط" : "Semantic link", badge: "02", icon: "network_nodes" },
            { title: isAr ? "آلية التوازن" : "Dynamic Balance", subtitle: isAr ? "ضبط التفاعل" : "Feedback tuning", badge: "03", icon: "compass" },
            { title: isAr ? "الثمرة النهائية" : "Applied Outcome", subtitle: isAr ? "قيمة مستدامة" : "Durable value", badge: "04", icon: "lightbulb", highlight: true },
          ],
        };
      }

      if (layout === "matrix_grid") {
        return {
          id: `opus-sc-${idx + 1}`,
          sceneNumber: idx + 1,
          layout,
          visualLayers,
          kicker: isAr ? `${numStr} · مصفوفة الأبعاد` : `${numStr} · ARCHITECTURAL MATRIX`,
          headline: isAr ? `أربعة أبعاد تحكم ${topicClean}` : `Four Dimensions of ${topicClean}`,
          subheadline: isAr ? "تصنيف رباعي متوازن يوضح التفاعل بين المحاور الرئيسية." : "A clean 2×2 breakdown illuminating the key drivers.",
          narration: isAr
            ? `تتوزع قوة ${topicClean} على أربعة أرباع متكاملة: الجوهر، الآلية، السرعة، والاستدامة.`
            : `Four balanced quadrants frame ${topicClean}: foundation, execution, velocity, and long-term resilience.`,
          emotion: "determined",
          durationSec: perScene,
          items: [
            { title: isAr ? "الأساس العلمي" : "Core Foundation", subtitle: isAr ? "القوانين والمبادئ الثابتة" : "First principles", badge: "Q1", icon: "book", highlight: true },
            { title: isAr ? "كفاءة التنفيذ" : "Execution Engine", subtitle: isAr ? "تحويل الفكرة إلى واقع" : "Practical workflow", badge: "Q2", icon: "bolt" },
            { title: isAr ? "القياس والتحقق" : "Precision Audit", subtitle: isAr ? "ضمان جودة النتائج" : "Quality validation", badge: "Q3", icon: "shield_check" },
            { title: isAr ? "الأثر والتوسع" : "Scale & Impact", subtitle: isAr ? "نمو قابل للاستمرار" : "Future expansion", badge: "Q4", icon: "rocket", highlight: true },
          ],
        };
      }

      if (layout === "quote_spotlight") {
        return {
          id: `opus-sc-${idx + 1}`,
          sceneNumber: idx + 1,
          layout,
          visualLayers,
          kicker: isAr ? `${numStr} · بصيرة محورية` : `${numStr} · KEY INSIGHT`,
          headline: isAr ? `الفكرة الجوهرية في ${topicClean}` : `The Defining Insight`,
          subheadline: isAr ? "لحظة تركيز تلخص جوهر الموضوع في عبارة بصرية مضيئة." : "Distilling the entire paradigm into one unforgettable principle.",
          narration: isAr
            ? `أهم ما يميز ${topicClean} هو القدرة على تحويل التعقيد الصامت إلى نظام حي يفهمه الجميع.`
            : `What defines ${topicClean} is its ability to turn quiet complexity into effortless clarity.`,
          emotion: "excited",
          durationSec: perScene,
          items: [
            { title: isAr ? "رؤية عميقة" : "Deep Clarity", subtitle: isAr ? "فهم الجوهر قبل الشكل" : "Meaning over noise", badge: "01", icon: "lightbulb", highlight: true },
            { title: isAr ? "إبداع منظم" : "Structured Craft", subtitle: isAr ? "جمال بصري مدروس" : "Intentional design", badge: "02", icon: "claude_spark" },
          ],
          takeaway: isAr
            ? "العبقرية في الشرح أن ترى البساطة الكامنة خلف أكثر الأنظمة تعقيداً."
            : "True mastery reveals the elegant simplicity hidden inside complex systems.",
        };
      }

      if (layout === "step_flow") {
        return {
          id: `opus-sc-${idx + 1}`,
          sceneNumber: idx + 1,
          layout,
          visualLayers,
          kicker: isAr ? `${numStr} · آلية العمل` : `${numStr} · HOW IT WORKS`,
          headline: isAr ? `كيف تتسلسل خطوات ${topicClean}؟` : `How the Process Flows`,
          subheadline: isAr ? "أربع محطات متصلة تحوّل المدخلات إلى نتائج دقيقة." : "Four connected stages from input to outcome.",
          narration: isAr
            ? "تبدأ الآلية باستقبال المعطيات، ثم تحليلها وتصنيفها، وبعدها ربط الأنماط للوصول إلى نتيجة متكاملة."
            : "The pipeline gathers inputs, structures signals, verifies logic, and produces a reliable output.",
          emotion: "calm",
          durationSec: perScene,
          items: [
            { title: isAr ? "المدخلات الأولية" : "Input Signal", subtitle: isAr ? "جمع البيانات والسياق" : "Collect context", badge: "1", icon: "database" },
            { title: isAr ? "التحليل البنيوي" : "Structuring", subtitle: isAr ? "ترتيب الأنماط والعلاقات" : "Map key relations", badge: "2", icon: "brain", highlight: true },
            { title: isAr ? "المعالجة والتحقق" : "Verification", subtitle: isAr ? "اختبار التماسك المنطقي" : "Check consistency", badge: "3", icon: "shield_check" },
            { title: isAr ? "النتيجة الواضحة" : "Clear Result", subtitle: isAr ? "مخرج قابل للتطبيق" : "Actionable insight", badge: "4", icon: "rocket" },
          ],
        };
      }

      if (layout === "comparison_chart") {
        return {
          id: `opus-sc-${idx + 1}`,
          sceneNumber: idx + 1,
          layout,
          visualLayers,
          kicker: isAr ? `${numStr} · مقارنة الأداء` : `${numStr} · BENCHMARK`,
          headline: isAr ? "الفرق بين الأسلوب السطحي والمنهجي" : "Impact of Structured Reasoning",
          subheadline: isAr ? "تأثير التنظيم المنهجي على الفهم وسرعة الإنجاز." : "Measurable gains from clarity and step ordering.",
          narration: isAr
            ? "المقارنة توضح أن التقسيم المنظم يرفع كفاءة الاستيعاب وجودة التطبيق إلى مستويات أعلى بكثير."
            : "Structured explanation improves retention and precision dramatically compared to unorganized notes.",
          emotion: "determined",
          durationSec: perScene,
          items: [
            { title: isAr ? "الطريقة التقليدية" : "Unstructured Notes", subtitle: isAr ? "سرد عام بدون أمثلة" : "Dense paragraphs", icon: "book", value: 48, unit: "%" },
            { title: isAr ? "التلخيص البصري" : "Visual Outline", subtitle: isAr ? "نقاط مرتبة" : "Grouped highlights", icon: "layers", value: 74, unit: "%" },
            { title: isAr ? "الشرح التحليلي المتكامل" : "Opus Structured Clarity", subtitle: isAr ? "تدفق + مقارنة + خلاصة" : "Diagrams + synthesis", icon: "chart_up", value: 93, unit: "%", highlight: true },
          ],
        };
      }

      if (layout === "pros_cons_split") {
        return {
          id: `opus-sc-${idx + 1}`,
          sceneNumber: idx + 1,
          layout,
          visualLayers,
          kicker: isAr ? `${numStr} · مقارنة محورية` : `${numStr} · COMPARISON`,
          headline: isAr ? "نظرة متوازنة: التحدي مقابل الحل" : "Old Mental Model vs. New Insight",
          subheadline: isAr ? "كيف تتغير الصورة عندما نعيد صياغة المفهوم." : "Side-by-side conceptual contrast.",
          narration: isAr
            ? "الفرق الجوهري أن الطريقة القديمة تركز على الحفظ، بينما المنهج التحليلي يبني فهماً عميقاً يسهل تذكره."
            : "While traditional views rely on memorization, structured reasoning illuminates the underlying pattern.",
          emotion: "curious",
          durationSec: perScene,
          items: [],
          leftColumn: {
            heading: isAr ? "النظرة التقليدية" : "Legacy Approach",
            tone: "neutral" as const,
            points: isAr
              ? ["الاعتماد على الحفظ المجرد", "خطوات منفصلة غير مترابطة", "صعوبة التطبيق في مواقف جديدة"]
              : ["Isolated memorization", "Disconnected steps", "Hard to transfer to new problems"],
          },
          rightColumn: {
            heading: isAr ? "المنهج التحليلي الواضح" : "Structured Clarity",
            tone: "accent" as const,
            points: isAr
              ? ["فهم العلاقة بين السبب والأثر", "تسلسل منطقي منظم بصرياً", "قابلية تطبيق فورية ودقيقة"]
              : ["Causal cause-and-effect model", "Visual step progression", "Immediate practical application"],
          },
        };
      }

      if (layout === "code_formula") {
        return {
          id: `opus-sc-${idx + 1}`,
          sceneNumber: idx + 1,
          layout,
          visualLayers,
          kicker: isAr ? `${numStr} · المعادلة والتطبيق` : `${numStr} · CORE FORMULA`,
          headline: isAr ? "ترجمة الفكرة إلى نموذج واضح" : "Expressing the Concept Precisely",
          subheadline: isAr ? "تمثيل مختصر يجمع العناصر الأساسية في قاعدة واحدة." : "Compact rule capturing the entire mechanism.",
          narration: isAr
            ? "يمكن تلخيص الفكرة في معادلة بسيطة تجمع السياق والتنظيم لتوليد فهم موثوق وعملي."
            : "Everything distills cleanly into a clear pipeline connecting context, rules, and verification.",
          emotion: "calm",
          durationSec: perScene,
          items: [
            { title: isAr ? "الدقة والوضوح" : "Clarity First", subtitle: isAr ? "إزالة التعقيد غير اللازم" : "Minimal noise", badge: "K1", icon: "code_brackets", highlight: true },
            { title: isAr ? "قابلية الاختبار" : "Verifiable Logic", subtitle: isAr ? "نتائج متوقعة وثابتة" : "Repeatable steps", badge: "K2", icon: "shield_check" },
          ],
          formulaLine: "Output = Synthesize( Context × Structure ) ÷ Complexity",
          codeSnippet: [
            "// Conceptual Pipeline",
            "function explain(topic, context) {",
            "  const pillars = decompose(topic);",
            "  const diagram = mapRelations(pillars, context);",
            "  return verifyClarity(diagram);",
            "}",
          ],
        };
      }

      if (layout === "timeline") {
        return {
          id: `opus-sc-${idx + 1}`,
          sceneNumber: idx + 1,
          layout,
          visualLayers,
          kicker: isAr ? `${numStr} · التطور والمسار` : `${numStr} · TIMELINE`,
          headline: isAr ? `مسار تطور ${topicClean}` : `Evolution Over Time`,
          subheadline: isAr ? "كيف تنضج الفكرة من البداية إلى الإتقان." : "Key milestones from foundation to mastery.",
          narration: isAr
            ? "يمر أي مفهوم عميق بأربع مراحل زمنية من الأساس الأول حتى الوصول إلى التكامل والابتكار."
            : "Every foundational idea evolves across four clear milestones toward practical mastery.",
          emotion: "calm",
          durationSec: perScene,
          items: [
            { title: isAr ? "التأسيس" : "Foundation", subtitle: isAr ? "بناء المبادئ" : "Core rules", badge: "T1", icon: "book" },
            { title: isAr ? "التوسع" : "Expansion", subtitle: isAr ? "ربط المفاهيم" : "Broader links", badge: "T2", icon: "compass", highlight: true },
            { title: isAr ? "التحسين" : "Refinement", subtitle: isAr ? "رفع الدقة" : "Sharper focus", badge: "T3", icon: "bolt" },
            { title: isAr ? "الإتقان" : "Mastery", subtitle: isAr ? "التطبيق العملي" : "Real impact", badge: "T4", icon: "trophy", highlight: true },
          ],
        };
      }

      return {
        id: `opus-sc-${idx + 1}`,
        sceneNumber: idx + 1,
        layout: "summary_callout",
        visualLayers,
        kicker: isAr ? `${numStr} · الخلاصة النهائية` : `${numStr} · KEY TAKEAWAY`,
        headline: isAr ? `أهم ما نستنتجه من ${topicClean}` : `What to Remember About ${topicClean}`,
        subheadline: isAr ? "ثلاث نقاط ذهبية تلخص الشرح بالكامل." : "Three essential takeaways to keep in mind.",
        narration: isAr
          ? `الخلاصة في ${topicClean} أن الوضوح والتنظيم والربط البصري تجعل أصعب الأفكار واضحة وقابلة للتنفيذ.`
          : `The core lesson of ${topicClean} is that clear structure turns complexity into lasting understanding.`,
        emotion: "happy",
        durationSec: perScene,
        items: [
          { title: isAr ? "ابدأ بالصورة الكبيرة" : "Start With the Big Picture", subtitle: isAr ? "افهم الغاية قبل التفاصيل" : "Anchor why it matters", badge: "01", icon: "lightbulb", highlight: true },
          { title: isAr ? "قسّم التعقيد لخطوات" : "Break Down Complexity", subtitle: isAr ? "كل جزء واضح يخدم الكل" : "Modular thinking", badge: "02", icon: "layers" },
          { title: isAr ? "طبّق وقِس النتيجة" : "Apply & Measure", subtitle: isAr ? "حوّل المعرفة إلى أثر حقيقي" : "Turn insight into action", badge: "03", icon: "trophy" },
        ],
        takeaway: isAr
          ? "الفهم الحقيقي يُقاس بقدرتنا على الشرح ببساطة."
          : "True mastery is making complex ideas effortlessly clear.",
      };
    })();

    const sceneCombinedText = `${opts.sourceText} ${finalScene.headline} ${finalScene.subheadline} ${finalScene.narration} ${idx === 0 ? opts.requiredObjectsNote || "" : ""}`;
    const detectedPeople = detectMentionedPeopleServer(sceneCombinedText, isAr, 2);
    const detectedDomain = detectDomainObjectsServer(sceneCombinedText, isAr, 2);
    const baseObjects = extractOpusObjectsFromScenario(
      sceneCombinedText,
      isAr,
      3,
      idx === 0 ? opts.requiredObjectsNote || "" : ""
    );

    const synthTopicIconSpec = composeProceduralOpusIcon(
      `${topicClean} ${finalScene.headline}`,
      isAr,
      idx
    );
    const customIconObj = {
      id: `obj-synth-${idx + 1}`,
      label: isAr ? synthTopicIconSpec.nameAr : synthTopicIconSpec.nameEn,
      icon: inferSingleOpusIcon(sceneCombinedText, "claude_spark"),
      customIconSpec: synthTopicIconSpec,
      visualKind: "custom_icon" as const,
      role: "focal" as const,
      appearAtNorm: 0.12,
    };

    const mergedStoryObjects: Array<Record<string, unknown>> = [];
    const seenLabels = new Set<string>();
    for (const obj of [...detectedPeople, customIconObj, ...detectedDomain, ...baseObjects]) {
      const k = obj.label.toLowerCase();
      if (seenLabels.has(k)) continue;
      seenLabels.add(k);
      mergedStoryObjects.push(obj);
      if (mergedStoryObjects.length >= 4) break;
    }

    return {
      ...finalScene,
      storyObjects: mergedStoryObjects,
      scriptDirective: formatOpusScriptDirective(
        mergedStoryObjects as Array<{ label: string }>,
        isAr
      ),
    };
  });

  const normalizedScenes = normalizeOpusSceneDurations(scenes, opts.targetDurationSec);

  return {
    title: isAr ? `شرح مبسط: ${topicClean}` : `Explained: ${topicClean}`,
    subtitle: isAr
      ? "فيديو شرح تفاعلي بأسلوب كلود أوبوس التحليلي"
      : "Editorial visual explanation in Claude Opus style",
    outputLang: opts.outputLang,
    aspect: opts.aspect,
    theme: opts.theme,
    targetDurationSec: opts.targetDurationSec,
    completionMode: opts.completionMode === "single" ? "single" : "all",
    usedModel: "opus-editorial-director",
    scenes: normalizedScenes,
  };
}

app.post("/api/explainer/generate-video", async (req, res) => {
  try {
    const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<
      string,
      unknown
    >;
    const lang = body.lang === "en" ? "en" : "ar";
    const sourceType =
      body.sourceType === "youtube" || body.sourceType === "pdf" || body.sourceType === "paste"
        ? body.sourceType
        : "topic";
    const outputLang =
      typeof body.outputLang === "string" && ["ar", "en", "fr", "es", "tr", "de"].includes(body.outputLang)
        ? body.outputLang
        : lang;
    const aspect =
      typeof body.aspect === "string" && STICKMAN_ALLOWED_ASPECTS.has(body.aspect)
        ? body.aspect
        : "16:9";
    const theme =
      typeof body.theme === "string" && OPUS_ALLOWED_THEMES.has(body.theme)
        ? body.theme
        : "warm_alabaster";
    const depthLevel =
      body.depthLevel === "concise" || body.depthLevel === "deep"
        ? body.depthLevel
        : "balanced";
    const targetDurationSec = Math.round(clampNum(body.targetDurationSec, 10, 240, 45));
    const sceneCount = Math.round(clampNum(body.sceneCount, 1, 12, 5));
    const completionMode: "all" | "single" = body.completionMode === "single" ? "single" : "all";
    const topic = typeof body.topic === "string" ? body.topic.trim() : "";
    const youtubeUrl = typeof body.youtubeUrl === "string" ? body.youtubeUrl.trim() : "";
    const pdfNameRaw =
      typeof body.pdfName === "string" && body.pdfName.trim()
        ? path.basename(body.pdfName.trim()).slice(0, 120)
        : "document.pdf";
    const pdfBase64Raw = typeof body.pdfBase64 === "string" ? body.pdfBase64.trim() : "";
    const pastedText = typeof body.pastedText === "string" ? body.pastedText.trim() : "";
    const requiredObjectsNote =
      typeof body.requiredObjectsNote === "string" ? body.requiredObjectsNote.trim().slice(0, 400) : "";

    let sourcePromptContext = "";
    let sourceSummary = "";
    let fallbackTopicText = "";
    let pdfDocumentBlock: { type: "document"; mime_type: "application/pdf"; data: string } | null =
      null;

    if (sourceType === "youtube") {
      const videoId = extractYoutubeVideoId(youtubeUrl);
      if (!videoId) {
        res.status(400).json({
          error:
            lang === "ar"
              ? "رابط فيديو يوتيوب غير صالح. استخدم رابط youtube.com أو youtu.be."
              : "Invalid YouTube URL. Please provide a valid youtube.com or youtu.be link.",
        });
        return;
      }
      const meta = await fetchYoutubeOembed(videoId);
      const videoTitle = meta?.title || topic || `YouTube Video (${videoId})`;
      const authorPart = meta?.authorName ? ` (${meta.authorName})` : "";
      sourceSummary =
        lang === "ar" ? `يوتيوب: ${videoTitle}${authorPart}` : `YouTube: ${videoTitle}${authorPart}`;
      fallbackTopicText = [videoTitle, topic, pastedText.slice(0, 180)].filter(Boolean).join(" — ");
      sourcePromptContext = [
        `SOURCE TYPE: YouTube Video`,
        `URL: https://www.youtube.com/watch?v=${videoId}`,
        `VIDEO TITLE: ${videoTitle}${authorPart}`,
        topic ? `EXPLANATION ANGLE: ${topic}` : "",
        pastedText ? `TRANSCRIPT / NOTES:\n${pastedText.slice(0, 8000)}` : "",
      ]
        .filter(Boolean)
        .join("\n");
    } else if (sourceType === "pdf") {
      const cleanedBase64 = pdfBase64Raw.replace(/^data:application\/pdf;base64,/i, "").trim();
      if (pastedText && !cleanedBase64) {
        sourceSummary = lang === "ar" ? `ملف نصي: ${pdfNameRaw}` : `File: ${pdfNameRaw}`;
        fallbackTopicText =
          topic || `${pdfNameRaw.replace(/\.[^.]+$/, "")} — ${pastedText.slice(0, 140)}`;
        sourcePromptContext = [
          `SOURCE TYPE: Uploaded Text Document (${pdfNameRaw})`,
          topic ? `EXPLANATION FOCUS: ${topic}` : "",
          `CONTENT:\n${pastedText.slice(0, 10000)}`,
        ]
          .filter(Boolean)
          .join("\n");
      } else {
        if (!cleanedBase64 || cleanedBase64.length < 32) {
          res.status(400).json({
            error:
              lang === "ar"
                ? "يرجى رفع ملف PDF أو ملف نصي صالح أولاً."
                : "Please upload a valid PDF or text file first.",
          });
          return;
        }
        const decodedBytes = Buffer.from(cleanedBase64, "base64");
        if (decodedBytes.length === 0 || decodedBytes.length > 10 * 1024 * 1024) {
          res.status(400).json({
            error:
              lang === "ar"
                ? "حجم الملف يتجاوز 10 ميجابايت."
                : "PDF file exceeds the 10 MB size limit.",
          });
          return;
        }
        if (decodedBytes.subarray(0, 5).toString("ascii") !== "%PDF-") {
          res.status(400).json({
            error:
              lang === "ar"
                ? "الملف المرفوع ليس ملف PDF صالح."
                : "Uploaded file is not a valid PDF document.",
          });
          return;
        }
        pdfDocumentBlock = {
          type: "document",
          mime_type: "application/pdf",
          data: cleanedBase64,
        };
        const cleanDocName = pdfNameRaw.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ");
        sourceSummary = lang === "ar" ? `ملف PDF: ${pdfNameRaw}` : `PDF: ${pdfNameRaw}`;
        fallbackTopicText = [cleanDocName, topic].filter(Boolean).join(" — ");
        sourcePromptContext = [
          `SOURCE TYPE: Attached PDF document (${pdfNameRaw})`,
          topic ? `EXPLANATION FOCUS: ${topic}` : "",
          `Analyze this PDF and explain its core concepts in clear Claude Opus editorial video slides.`,
        ]
          .filter(Boolean)
          .join("\n");
      }
    } else if (sourceType === "paste") {
      if (!pastedText && !topic) {
        res.status(400).json({
          error:
            lang === "ar" ? "يرجى لصق النص أولاً." : "Please paste article or notes first.",
        });
        return;
      }
      sourceSummary =
        lang === "ar"
          ? `نص ملصق (${pastedText.length} حرف)`
          : `Pasted notes (${pastedText.length} chars)`;
      fallbackTopicText = topic || pastedText.slice(0, 140);
      sourcePromptContext = [
        `SOURCE TYPE: Pasted Notes / Article`,
        topic ? `TITLE / FOCUS: ${topic}` : "",
        `CONTENT:\n${pastedText.slice(0, 10000)}`,
      ]
        .filter(Boolean)
        .join("\n");
    } else {
      if (!topic) {
        res.status(400).json({
          error:
            lang === "ar"
              ? "يرجى كتابة الموضوع المراد شرحه أولاً."
              : "Please enter a topic to explain first.",
        });
        return;
      }
      sourceSummary = lang === "ar" ? `موضوع: ${topic}` : `Topic: ${topic}`;
      fallbackTopicText = topic;
      sourcePromptContext = `SOURCE TYPE: Explainer Topic\nTOPIC: ${topic}`;
    }

    const allowedIconsCsv = Array.from(OPUS_ALLOWED_ICONS).join("|");
    const avgSecPerSlide = Number((targetDurationSec / sceneCount).toFixed(1));
    const targetWordsTotal = Math.max(20, Math.round(targetDurationSec * 2.15));
    const wordsPerSlide = Math.max(10, Math.round(targetWordsTotal / sceneCount));
    try {
      const compactSchemaHint = `{"title":"clear series title","subtitle":"short subtitle","scenes":[{"sceneNumber":1,"layout":"concept_hero|radial_hub|step_flow|matrix_grid|quote_spotlight|comparison_chart|pros_cons_split|timeline|code_formula|summary_callout","visualLayers":{"backdropStyle":"dot_grid|editorial_lines|blueprint_mesh|contour_waves|topographic_rings","depthLayer":"subtle|layered_cards|glass_depth","accentShift":"primary|secondary|tertiary"},"kicker":"01 · SECTION","headline":"concise visual headline","subheadline":"short 1-line explanation","narration":"eloquent natural spoken sentence for voiceover ending cleanly with period","emotion":"calm|curious|determined|excited|happy","durationSec":${avgSecPerSlide},"items":[{"title":"card/step/bar title","subtitle":"short detail","badge":"01","icon":"${allowedIconsCsv}","value":85,"unit":"%","highlight":true}],"storyObjects":[{"label":"person, flag, topic emblem, or visual object matching the narrative","icon":"${allowedIconsCsv}","role":"focal|supporting|accent","visualKind":"icon|custom_icon|person|flag|domain_item","customIconSpec":{"nameAr":"اسم الأيقونة","nameEn":"Icon Name","concept":"topic concept","shapes":[{"kind":"circle|rect|line|polygon|arc","strokeRole":"primary|secondary","fillRole":"soft|primary|secondary|none","cx":0,"cy":0,"r":0.45}]},"appearAtNorm":0.15}],"scriptDirective":"Explicit list of characters & visual objects/icons that must be added to this scene based on the story","leftColumn":{"heading":"string","tone":"neutral","points":["pt1","pt2","pt3"]},"rightColumn":{"heading":"string","tone":"accent","points":["pt1","pt2","pt3"]},"formulaLine":"optional concise equation or key rule","codeSnippet":["optional line 1","optional line 2"],"takeaway":"optional memorable 1-line takeaway"}]}`;
      const sysInst = `You are a Master Editorial Motion-Graphics Explainer Director (Claude Opus keynote style: warm architectural minimalism, bespoke custom geometric duotone icons, multi-layer editorial depth, portraits of scholars & celebrities, national flags, and topic visual props). Output ONLY valid JSON in language="${outputLang}" with EXACTLY ${sceneCount} visual explainer scenes totaling EXACTLY ${targetDurationSec}s (~${avgSecPerSlide}s and ~${wordsPerSlide} spoken words per slide, depth="${depthLevel}").
CRITICAL STORY COMPLETION, CREATIVE DIVERSITY & CUSTOM ICON RULES:
1) COMPLETE THE ENTIRE STORY / TOPIC: Tell the full story from beginning to climax to complete ending across the ${sceneCount} slides. Scene 1 opens, middle scenes cover every milestone, and the FINAL scene (#${sceneCount}) delivers the complete resolution ("summary_callout").
2) CREATIVE LAYOUT & LAYER DIVERSITY: NEVER repeat the same "layout" on two consecutive slides! Actively vary across all 10 layouts (concept_hero, radial_hub, step_flow, matrix_grid, quote_spotlight, comparison_chart, pros_cons_split, timeline, code_formula, summary_callout) and rotate visualLayers (backdropStyle, depthLayer, accentShift) so every chapter feels fresh and layered.
3) BESPOKE TOPIC CUSTOM ICONS: For technical, scientific, or topic-specific concepts, synthesize a crisp "customIconSpec" on focal storyObjects using 4-7 clean geometric primitives ("circle", "rect", "line", "polygon", "arc") in -0.85..+0.85 coordinates with visualKind="custom_icon".
4) DIRECT CHARACTER & OBJECT INSERTION: Whenever ANY scientist, scholar, inventor, writer, or celebrity is mentioned, include them in "storyObjects" with visualKind="person" and their exact name as "label". Whenever a country/capital, vehicle, fruit, food, organ, tool, or building is mentioned, include it with visualKind="flag" or "domain_item".
5) Write "scriptDirective" in "${outputLang}" explicitly naming the characters & visual objects/icons added to the scene. End narration cleanly in pure eloquent grammar in language="${outputLang}".`;
      const promptMsg = `${sourcePromptContext}${
        requiredObjectsNote
          ? `\nUSER-SPECIFIED VISUAL OBJECTS TO INCLUDE ACROSS SCENES: ${requiredObjectsNote}`
          : ""
      }\n\nIMPORTANT: Complete the entire story/explanation across EXACTLY ${sceneCount} slides with total duration = ${targetDurationSec}s (mode="${completionMode}"). Ensure zero consecutive duplicate layouts and rich visualLayers + custom topic icons. Output JSON matching:\n${compactSchemaHint}`;

      let llm: Record<string, unknown>;
      if (pdfDocumentBlock) {
        const ai = getAiClient();
        const interaction = await ai.interactions.create({
          model: DEFAULT_GEMINI_MODEL,
          store: false,
          system_instruction: sysInst,
          input: [pdfDocumentBlock, { type: "text", text: promptMsg }],
          generation_config: { thinking_level: "low" },
        });
        llm = extractJsonObject<Record<string, unknown>>(interaction.output_text?.trim() || "{}");
      } else {
        llm = await runStructuredJsonModel<Record<string, unknown>>({
          modelId: DEFAULT_GEMINI_MODEL,
          autoSwitch: true,
          systemInstruction: sysInst,
          promptText: promptMsg,
          schema: { type: "object" },
          compactSchemaHint,
          maxTokens: 8192,
          timeoutMs: 45000,
        });
      }

      const rawScenes = Array.isArray(llm.scenes) ? llm.scenes : [];
      if (rawScenes.length === 0) throw new Error("Empty explainer scenes");

      const defaultLayouts = [
        "concept_hero",
        "radial_hub",
        "step_flow",
        "matrix_grid",
        "quote_spotlight",
        "comparison_chart",
        "pros_cons_split",
        "timeline",
        "summary_callout",
      ];
      const isOutAr = outputLang === "ar";
      let prevChosenLayout = "";

      let scenes: Array<{
        id: string;
        sceneNumber: number;
        durationSec: number;
        narration: string;
        [key: string]: unknown;
      }> = rawScenes.slice(0, sceneCount).map((s: any, idx: number) => {
        let layout = OPUS_ALLOWED_LAYOUTS.has(s.layout)
          ? s.layout
          : idx === rawScenes.length - 1
          ? "summary_callout"
          : defaultLayouts[idx % defaultLayouts.length];
        if (layout === prevChosenLayout) {
          layout = defaultLayouts.find((cand) => cand !== prevChosenLayout) || "radial_hub";
        }
        prevChosenLayout = layout;
        const visualLayers = resolveOpusVisualLayersServer(s.visualLayers, idx);
        const cleanNarration = sanitizeTtsNarration(
          typeof s.narration === "string" ? s.narration : "",
          outputLang
        );
        const headline =
          typeof s.headline === "string" && s.headline.trim()
            ? s.headline.trim().slice(0, 96)
            : `Section ${idx + 1}`;
        const subheadline =
          typeof s.subheadline === "string" ? s.subheadline.trim().slice(0, 150) : "";

        const rawItems = Array.isArray(s.items) ? s.items : [];
        const items = rawItems.slice(0, 5).map((it: any, ii: number) => {
          const itemTitle = typeof it.title === "string" ? it.title.slice(0, 64) : `Item ${ii + 1}`;
          const itemSub = typeof it.subtitle === "string" ? it.subtitle.slice(0, 96) : undefined;
          const rawIcon = typeof it.icon === "string" ? it.icon.trim() : "";
          const safeIcon = OPUS_ALLOWED_ICONS.has(rawIcon)
            ? rawIcon
            : inferSingleOpusIcon(`${itemTitle} ${itemSub || ""}`, ii === 0 ? "claude_spark" : "layers");
          const itemCustomSpec = sanitizeOpusCustomIconSpec(it.customIconSpec, itemTitle, isOutAr, ii);
          return {
            title: itemTitle,
            subtitle: itemSub,
            badge: typeof it.badge === "string" ? it.badge.slice(0, 8) : String(ii + 1).padStart(2, "0"),
            icon: safeIcon,
            ...(itemCustomSpec ? { customIconSpec: itemCustomSpec } : {}),
            value: typeof it.value === "number" ? clampNum(it.value, 5, 100, 75) : undefined,
            unit: typeof it.unit === "string" ? it.unit.slice(0, 6) : "%",
            highlight: Boolean(it.highlight),
          };
        });

        type ServerOpusStoryObject = {
          id: string;
          label: string;
          subtitle?: string;
          icon: string;
          customIconSpec?: ReturnType<typeof composeProceduralOpusIcon>;
          role: "focal" | "supporting" | "accent";
          appearAtNorm: number;
          visualKind?: "icon" | "person" | "flag" | "domain_item" | "custom_icon";
          libraryCategory?: string;
          itemId?: string;
          portraitUrl?: string;
          flagCode?: string;
        };
        const rawStoryObjects: any[] = Array.isArray(s.storyObjects) ? s.storyObjects : [];
        let storyObjects: ServerOpusStoryObject[] = rawStoryObjects
          .slice(0, 4)
          .map((obj: any, oi: number): ServerOpusStoryObject | null => {
            const label =
              typeof obj?.label === "string" && obj.label.trim()
                ? obj.label.trim().slice(0, 42)
                : "";
            if (!label) return null;
            const rawIcon = typeof obj.icon === "string" ? obj.icon.trim() : "";
            const icon = OPUS_ALLOWED_ICONS.has(rawIcon)
              ? rawIcon
              : inferSingleOpusIcon(label, oi === 0 ? "claude_spark" : "layers");
            const role: "focal" | "supporting" | "accent" = OPUS_ALLOWED_ROLES.has(obj.role)
              ? (obj.role as "focal" | "supporting" | "accent")
              : oi === 0
              ? "focal"
              : oi === 1
              ? "supporting"
              : "accent";
            const appearAtNorm = Number(
              clampNum(obj.appearAtNorm, 0.05, 0.85, Math.min(0.75, 0.1 + oi * 0.22)).toFixed(2)
            );
            const customIconSpec = sanitizeOpusCustomIconSpec(obj.customIconSpec, label, isOutAr, oi);
            return {
              id: `opus-obj-${idx + 1}-${oi + 1}`,
              label,
              icon,
              ...(customIconSpec ? { customIconSpec } : {}),
              role,
              appearAtNorm,
              visualKind:
                customIconSpec
                  ? "custom_icon"
                  : obj.visualKind === "person" ||
                    obj.visualKind === "flag" ||
                    obj.visualKind === "domain_item" ||
                    obj.visualKind === "custom_icon"
                  ? obj.visualKind
                  : undefined,
            };
          })
          .filter((x: ServerOpusStoryObject | null): x is ServerOpusStoryObject => Boolean(x));

        const sceneTextAll = `${idx === 0 ? fallbackTopicText : ""} ${headline} ${subheadline} ${cleanNarration} ${idx === 0 ? requiredObjectsNote : ""}`;
        const autoPeople = detectMentionedPeopleServer(sceneTextAll, isOutAr, 2);
        const autoDomain = detectDomainObjectsServer(sceneTextAll, isOutAr, 3);

        if (storyObjects.length === 0) {
          storyObjects = extractOpusObjectsFromScenario(
            `${headline} ${subheadline} ${cleanNarration}`,
            isOutAr,
            3,
            idx === 0 ? requiredObjectsNote : ""
          );
        } else if (idx === 0 && requiredObjectsNote) {
          const customNoteObjs = extractOpusObjectsFromScenario("", isOutAr, 2, requiredObjectsNote);
          for (const co of customNoteObjs) {
            if (storyObjects.length < 4 && !storyObjects.some((so) => so.label === co.label)) {
              storyObjects.push(co);
            }
          }
        }

        // Ensure at least one custom topic-synthesized Opus icon emblem exists when no person/custom icon was generated
        const hasCustomOrPerson = storyObjects.some((o) => o.customIconSpec || o.visualKind === "person");
        const autoSynthObjs: ServerOpusStoryObject[] = !hasCustomOrPerson
          ? (() => {
              const synth = composeProceduralOpusIcon(`${fallbackTopicText} ${headline}`, isOutAr, idx);
              return [
                {
                  id: `opus-synth-${idx + 1}`,
                  label: isOutAr ? synth.nameAr : synth.nameEn,
                  icon: inferSingleOpusIcon(sceneTextAll, "claude_spark"),
                  customIconSpec: synth,
                  visualKind: "custom_icon",
                  role: "focal",
                  appearAtNorm: 0.12,
                },
              ];
            })()
          : [];

        // Prepend detected historical/modern people, domain items, and synthesized custom topic icons
        const prioritized: ServerOpusStoryObject[] = [];
        const seenObjKeys = new Set<string>();
        for (const cand of [...autoPeople, ...autoSynthObjs, ...autoDomain, ...storyObjects]) {
          const key = cand.label.toLowerCase();
          if (seenObjKeys.has(key)) continue;
          seenObjKeys.add(key);
          prioritized.push(cand);
          if (prioritized.length >= 4) break;
        }
        storyObjects = prioritized;
        storyObjects.sort((a, b) => a.appearAtNorm - b.appearAtNorm);

        const scriptDirective =
          typeof s.scriptDirective === "string" && s.scriptDirective.trim()
            ? s.scriptDirective.trim().slice(0, 220)
            : formatOpusScriptDirective(storyObjects, isOutAr);

        return {
          id: `opus-sc-${idx + 1}`,
          sceneNumber: idx + 1,
          layout,
          visualLayers,
          kicker:
            typeof s.kicker === "string" && s.kicker.trim()
              ? s.kicker.trim().slice(0, 48)
              : `${String(idx + 1).padStart(2, "0")}`,
          headline,
          subheadline,
          narration: cleanNarration,
          emotion: OPUS_ALLOWED_EMOTIONS.has(s.emotion) ? s.emotion : "calm",
          durationSec: clampNum(s.durationSec, 3, 25, targetDurationSec / rawScenes.length),
          items,
          storyObjects,
          scriptDirective,
          leftColumn:
            s.leftColumn && typeof s.leftColumn === "object"
              ? {
                  heading:
                    typeof s.leftColumn.heading === "string" ? s.leftColumn.heading.slice(0, 48) : "Before",
                  tone: "neutral" as const,
                  points: Array.isArray(s.leftColumn.points)
                    ? s.leftColumn.points.slice(0, 4).map((p: unknown) => String(p).slice(0, 90))
                    : [],
                }
              : undefined,
          rightColumn:
            s.rightColumn && typeof s.rightColumn === "object"
              ? {
                  heading:
                    typeof s.rightColumn.heading === "string" ? s.rightColumn.heading.slice(0, 48) : "After",
                  tone: "accent" as const,
                  points: Array.isArray(s.rightColumn.points)
                    ? s.rightColumn.points.slice(0, 4).map((p: unknown) => String(p).slice(0, 90))
                    : [],
                }
              : undefined,
          formulaLine:
            typeof s.formulaLine === "string" && s.formulaLine.trim()
              ? s.formulaLine.trim().slice(0, 100)
              : undefined,
          codeSnippet: Array.isArray(s.codeSnippet)
            ? s.codeSnippet.slice(0, 6).map((l: unknown) => String(l).slice(0, 76))
            : undefined,
          takeaway:
            typeof s.takeaway === "string" && s.takeaway.trim()
              ? s.takeaway.trim().slice(0, 130)
              : undefined,
        };
      });

      if (scenes.length < sceneCount) {
        const extraBuilt = buildFallbackOpusExplainerFromPrompt({
          sourceText: fallbackTopicText || sourcePromptContext,
          requiredObjectsNote,
          outputLang,
          aspect,
          theme,
          targetDurationSec,
          sceneCount,
          depthLevel,
          completionMode,
        });
        for (let k = scenes.length; k < sceneCount; k++) {
          const tpl = extraBuilt.scenes[k] || extraBuilt.scenes[extraBuilt.scenes.length - 1];
          scenes.push({
            ...tpl,
            id: `opus-sc-${k + 1}`,
            sceneNumber: k + 1,
          });
        }
      }
      scenes = normalizeOpusSceneDurations(scenes, targetDurationSec).map((sc, i) => ({
        ...sc,
        sceneNumber: i + 1,
      }));

      // Resolve Wikimedia portrait URLs for any person object missing a portraitUrl
      const dbForPortraits = getOpusPeopleDb();
      const pendingPortraitResolves: Array<Promise<void>> = [];
      for (const sc of scenes) {
        const objs = Array.isArray(sc.storyObjects)
          ? (sc.storyObjects as Array<{ label: string; visualKind?: string; portraitUrl?: string; subtitle?: string }>)
          : [];
        for (const o of objs) {
          if (o.visualKind === "person" && !o.portraitUrl && o.label) {
            const normLabel = normalizeOpusSearchText(o.label);
            const hit = dbForPortraits.find(
              (p) => (p.normAr && p.normAr === normLabel) || (p.normEn && p.normEn === normLabel)
            );
            if (hit?.thumbUrl) {
              o.portraitUrl = buildProxiedPortraitUrl(hit.thumbUrl);
              if (!o.subtitle) o.subtitle = isOutAr ? hit.fieldAr : hit.fieldEn;
            } else if (pendingPortraitResolves.length < 6) {
              pendingPortraitResolves.push(
                fetchWikiSummaryThumb(
                  /^[a-z0-9\s.-]+$/i.test(o.label) ? o.label : "",
                  !/^[a-z0-9\s.-]+$/i.test(o.label) ? o.label : ""
                ).then((w) => {
                  if (w.thumbUrl) {
                    o.portraitUrl = buildProxiedPortraitUrl(w.thumbUrl);
                  }
                })
              );
            }
          }
        }
      }
      if (pendingPortraitResolves.length > 0) {
        await Promise.allSettled(pendingPortraitResolves);
      }

      res.json({
        title: typeof llm.title === "string" && llm.title.trim() ? llm.title.trim() : fallbackTopicText.slice(0, 64),
        subtitle: typeof llm.subtitle === "string" ? llm.subtitle.trim() : "",
        sourceSummary,
        aspect,
        outputLang,
        theme,
        targetDurationSec,
        completionMode,
        usedModel: (llm as { _modelMeta?: { usedModel?: string } })._modelMeta?.usedModel ?? "llm",
        scenes,
      });
      return;
    } catch (llmErr) {
      console.warn(
        "Opus Explainer LLM fallback triggered:",
        llmErr instanceof Error ? llmErr.message : String(llmErr)
      );
      const built = buildFallbackOpusExplainerFromPrompt({
        sourceText: fallbackTopicText || sourcePromptContext,
        requiredObjectsNote,
        outputLang,
        aspect,
        theme,
        targetDurationSec,
        sceneCount,
        depthLevel,
        completionMode,
      });
      res.json({
        ...built,
        sourceSummary,
      });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: message });
  }
});

const TTS_ALLOWED_LANGS = new Set(["ar", "en", "fr", "es", "tr", "de"]);
const DEFAULT_VOICE_BY_LANG: Record<string, string> = {
  ar: "ar-SA-HamedNeural",
  en: "en-US-AndrewMultilingualNeural",
  fr: "fr-FR-YvesNeural",
  es: "es-ES-AlvaroNeural",
  tr: "tr-TR-AhmetNeural",
  de: "de-DE-ChristophNeural",
};
const ALLOWED_NEURAL_VOICES = new Set([
  // Arabic natural regional studio neural voices
  "ar-SA-HamedNeural",
  "ar-SA-ZariyahNeural",
  "ar-EG-ShakirNeural",
  "ar-EG-SalmaNeural",
  "ar-AE-HamdanNeural",
  "ar-AE-FatimaNeural",
  "ar-QA-MoazNeural",
  "ar-QA-AmalNeural",
  "ar-JO-TaimNeural",
  "ar-JO-SanaNeural",
  "ar-LB-RamiNeural",
  "ar-LB-LaylaNeural",
  "ar-KW-FahedNeural",
  "ar-MA-JamalNeural",
  "ar-DZ-IsmaelNeural",
  "ar-DZ-AminaNeural",
  "ar-TN-HediNeural",
  // English natural & multilingual neural voices
  "en-US-AndrewMultilingualNeural",
  "en-US-AvaMultilingualNeural",
  "en-US-BrianMultilingualNeural",
  "en-US-EmmaMultilingualNeural",
  "en-US-AndrewNeural",
  "en-US-AvaNeural",
  "en-US-BrianNeural",
  "en-US-AnaNeural",
  "en-US-JennyNeural",
  "en-GB-RyanNeural",
  "en-GB-SoniaNeural",
  "fr-FR-YvesNeural",
  "fr-FR-YvetteNeural",
  "es-ES-AlvaroNeural",
  "es-ES-ElviraNeural",
  "tr-TR-AhmetNeural",
  "tr-TR-EmelNeural",
  "de-DE-ChristophNeural",
  "de-DE-TanjaNeural",
]);

interface TtsCacheEntry {
  audioBuffer: Buffer;
  wordTimings: Array<{ text: string; startSec: number; endSec: number }>;
  engine: "neural" | "fallback";
  voiceId: string;
}

const ttsServerCache = new Map<string, TtsCacheEntry>();
function setTtsCache(key: string, entry: TtsCacheEntry) {
  if (ttsServerCache.size >= 64) {
    const firstKey = ttsServerCache.keys().next().value;
    if (firstKey) ttsServerCache.delete(firstKey);
  }
  ttsServerCache.set(key, entry);
}

function splitTextForTts(text: string, maxLen = 175): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];
  const chunks: string[] = [];
  const words = cleaned.split(" ");
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length > maxLen && cur) {
      chunks.push(cur);
      cur = w.slice(0, maxLen);
    } else {
      cur = next.slice(0, maxLen);
    }
  }
  if (cur) chunks.push(cur);
  return chunks.slice(0, 6);
}

async function synthesizeGoogleFallback(text: string, lang: string): Promise<Buffer> {
  const chunks = splitTextForTts(text, 175);
  const buffers: Buffer[] = [];
  for (const chunk of chunks) {
    const ttsUrl = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(
      lang
    )}&q=${encodeURIComponent(chunk)}`;
    const upstream = await fetch(ttsUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0",
        Accept: "audio/mpeg",
      },
      signal: AbortSignal.timeout(10000),
    });
    if (!upstream.ok) {
      throw new Error(`TTS fallback error ${upstream.status}`);
    }
    buffers.push(Buffer.from(await upstream.arrayBuffer()));
  }
  return Buffer.concat(buffers);
}

const EMOTION_PROSODY: Record<string, { rateDelta: number; pitchDelta: number }> = {
  happy: { rateDelta: 0.01, pitchDelta: 2 },
  excited: { rateDelta: 0.03, pitchDelta: 4 },
  sad: { rateDelta: -0.08, pitchDelta: -5 },
  scared: { rateDelta: 0.02, pitchDelta: 4 },
  surprised: { rateDelta: 0.02, pitchDelta: 5 },
  angry: { rateDelta: 0.01, pitchDelta: -4 },
  determined: { rateDelta: -0.01, pitchDelta: -2 },
  curious: { rateDelta: -0.03, pitchDelta: 1 },
  calm: { rateDelta: -0.06, pitchDelta: -2 },
  natural: { rateDelta: -0.03, pitchDelta: -1 },
  storyteller: { rateDelta: -0.05, pitchDelta: -2 },
  documentary: { rateDelta: -0.04, pitchDelta: -3 },
  news_anchor: { rateDelta: 0.01, pitchDelta: -1 },
  enthusiastic: { rateDelta: 0.04, pitchDelta: 3 },
};

async function synthesizeSpeechWithTimings(opts: {
  text: string;
  lang: string;
  voiceId?: string;
  rate?: number;
  pitchHz?: number;
  emotion?: string;
}): Promise<TtsCacheEntry> {
  const lang = TTS_ALLOWED_LANGS.has(opts.lang) ? opts.lang : "ar";
  const cleaned = sanitizeTtsNarration(opts.text, lang);
  const voiceId =
    opts.voiceId && ALLOWED_NEURAL_VOICES.has(opts.voiceId)
      ? opts.voiceId
      : DEFAULT_VOICE_BY_LANG[lang];
  const emo = (opts.emotion || "natural").trim().toLowerCase();
  const emoAdj = EMOTION_PROSODY[emo] ?? EMOTION_PROSODY.natural;
  const baseRate = Number.isFinite(opts.rate) && Number(opts.rate) > 0 ? Number(opts.rate) : 0.97;
  const basePitch = Number.isFinite(opts.pitchHz) ? Number(opts.pitchHz) : -1;
  const rate = Number(clampNum(baseRate + emoAdj.rateDelta, 0.78, 1.32, 0.96).toFixed(2));
  const pitchHz = Math.round(clampNum(basePitch + emoAdj.pitchDelta, -22, 22, -1));

  const cacheKey = `hq96|${voiceId}|${rate}|${pitchHz}|${emo}|${cleaned}`;
  const cached = ttsServerCache.get(cacheKey);
  if (cached) return cached;

  try {
    const tts = new MsEdgeTTS({ connectionTimeoutMs: 9000, synthesisTimeoutMs: 18000 });
    try {
      await tts.setMetadata(voiceId, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, {
        wordBoundaryEnabled: true,
      });
      const ratePct = Math.round((rate - 1.0) * 100);
      const rateStr = `${ratePct >= 0 ? "+" : ""}${ratePct}%`;
      const pitchStr = `${pitchHz >= 0 ? "+" : ""}${pitchHz}Hz`;
      const { audioStream, metadataStream } = tts.toStream(cleaned, {
        rate: rateStr,
        pitch: pitchStr,
      });

      const metaRawChunks: string[] = [];
      if (metadataStream) {
        metadataStream.on("data", (d: Buffer | string) => {
          metaRawChunks.push(d.toString());
        });
      }

      const audioChunks: Buffer[] = [];
      for await (const chunk of audioStream) {
        audioChunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      const audioBuffer = Buffer.concat(audioChunks);
      if (audioBuffer.length < 256) {
        throw new Error("Neural TTS returned empty audio stream");
      }

      const wordTimings: Array<{ text: string; startSec: number; endSec: number }> = [];
      for (const piece of metaRawChunks) {
        try {
          const parsed = JSON.parse(piece) as {
            Metadata?: Array<{
              Type?: string;
              Data?: {
                Offset?: number;
                Duration?: number;
                text?: { Text?: string };
              };
            }>;
          };
          for (const m of parsed.Metadata ?? []) {
            if (m.Type === "WordBoundary" && m.Data?.text?.Text) {
              const startSec = Number(((m.Data.Offset ?? 0) / 10_000_000).toFixed(3));
              const durSec = Number(((m.Data.Duration ?? 0) / 10_000_000).toFixed(3));
              wordTimings.push({
                text: m.Data.text.Text,
                startSec,
                endSec: Number((startSec + durSec).toFixed(3)),
              });
            }
          }
        } catch {
          // ignore partial metadata JSON frames
        }
      }

      const entry: TtsCacheEntry = {
        audioBuffer,
        wordTimings,
        engine: "neural",
        voiceId,
      };
      setTtsCache(cacheKey, entry);
      return entry;
    } finally {
      tts.close();
    }
  } catch (neuralErr) {
    console.warn(
      "Neural TTS fallback triggered:",
      neuralErr instanceof Error ? neuralErr.message : String(neuralErr)
    );
    const fallbackBuf = await synthesizeGoogleFallback(cleaned, lang);
    const entry: TtsCacheEntry = {
      audioBuffer: fallbackBuf,
      wordTimings: [],
      engine: "fallback",
      voiceId,
    };
    setTtsCache(cacheKey, entry);
    return entry;
  }
}

app.post("/api/stickman/tts-sync", async (req, res) => {
  try {
    const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<
      string,
      unknown
    >;
    const rawLang = typeof body.lang === "string" ? body.lang.trim().toLowerCase() : "ar";
    const rawText = typeof body.text === "string" ? body.text.trim().slice(0, 720) : "";
    if (!rawText) {
      res.status(400).json({ error: "Missing text parameter." });
      return;
    }
    const result = await synthesizeSpeechWithTimings({
      text: rawText,
      lang: rawLang,
      voiceId: typeof body.voiceId === "string" ? body.voiceId : undefined,
      rate: Number(body.rate),
      pitchHz: Number(body.pitchHz),
      emotion: typeof body.emotion === "string" ? body.emotion : undefined,
    });
    res.json({
      audioBase64: result.audioBuffer.toString("base64"),
      mimeType: "audio/mpeg",
      wordTimings: result.wordTimings,
      engine: result.engine,
      voiceId: result.voiceId,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(502).json({ error: message });
  }
});

app.get("/api/stickman/tts", async (req, res) => {
  try {
    const rawLang = typeof req.query.lang === "string" ? req.query.lang.trim().toLowerCase() : "ar";
    const rawText = typeof req.query.text === "string" ? req.query.text.trim().slice(0, 720) : "";
    if (!rawText) {
      res.status(400).json({ error: "Missing text parameter." });
      return;
    }
    const result = await synthesizeSpeechWithTimings({
      text: rawText,
      lang: rawLang,
      voiceId: typeof req.query.voiceId === "string" ? req.query.voiceId : undefined,
      rate: req.query.rate ? Number(req.query.rate) : 1.0,
      pitchHz: req.query.pitchHz ? Number(req.query.pitchHz) : 0,
    });
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("X-TTS-Engine", result.engine);
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.send(result.audioBuffer);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(502).json({ error: message });
  }
});

app.post(
  "/api/stickman/export-mp4",
  express.raw({ type: ["video/*", "application/octet-stream"], limit: "150mb" }),
  async (req, res) => {
    const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const inputPath = path.join(os.tmpdir(), `stickman_src_${stamp}.webm`);
    const outputPath = path.join(os.tmpdir(), `stickman_out_${stamp}.mp4`);

    try {
      const videoBuf = req.body;
      if (!Buffer.isBuffer(videoBuf) || videoBuf.length < 128) {
        res.status(400).json({ error: "Missing or empty produced video stream." });
        return;
      }

      await fs.promises.writeFile(inputPath, videoBuf);

      await execFileAsync(
        "ffmpeg",
        [
          "-y",
          "-i",
          inputPath,
          "-map",
          "0:v:0",
          "-map",
          "0:a:0?",
          "-c:v",
          "libx264",
          "-preset",
          "veryfast",
          "-crf",
          "20",
          "-pix_fmt",
          "yuv420p",
          "-vf",
          "scale=trunc(iw/2)*2:trunc(ih/2)*2",
          "-c:a",
          "aac",
          "-b:a",
          "192k",
          "-movflags",
          "+faststart",
          outputPath,
        ],
        { timeout: 120000 }
      );

      const mp4Buffer = await fs.promises.readFile(outputPath);
      const rawName = typeof req.query.filename === "string" ? req.query.filename : "studio_video";
      const safeName = rawName.replace(/[^a-zA-Z0-9_-]+/g, "_").slice(0, 64) || "studio_video";

      res.setHeader("Content-Type", "video/mp4");
      res.setHeader("Content-Disposition", `attachment; filename="${safeName}.mp4"`);
      res.setHeader("Content-Length", String(mp4Buffer.length));
      res.send(mp4Buffer);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("MP4 transcode error:", message);
      res.status(500).json({ error: `MP4 export failed: ${message}` });
    } finally {
      fs.promises.unlink(inputPath).catch(() => {});
      fs.promises.unlink(outputPath).catch(() => {});
    }
  }
);

// ───────────────────────────────────────────────────────────────────────────
// Mega Graphic Library: Live Real-Photo Search, Batch Lookup & CORS-Safe Proxy
// ───────────────────────────────────────────────────────────────────────────
const GRAPHICS_UA =
  "RustCanvasGraphicLibrary/2.0 (video studio media browser; noreply@rustcanvas.example)";
const ALLOWED_GRAPHICS_PROXY_HOSTS = new Set([
  "upload.wikimedia.org",
  "thumb.wikimedia.org",
  "commons.wikimedia.org",
]);
type GraphicLookupResult = {
  title: string;
  description: string;
  imageUrl: string;
  proxyUrl: string;
  width: number;
  height: number;
  sourceUrl: string;
};
const graphicsSearchCache = new Map<string, { ts: number; items: GraphicLookupResult[] }>();
const graphicsTitleCache = new Map<string, { ts: number; item: GraphicLookupResult | null }>();

function buildProxyGraphicUrl(rawUrl: string): string {
  return `/api/graphics/proxy?url=${encodeURIComponent(rawUrl)}`;
}

const LOW_QUALITY_IMAGE_RE =
  /(?:flag_of_|coat_of_arms|emblem_of_|seal_of_|_logo\.|logo_|_icon\.|icon_|map_of_|location_map|locator_map|commons-logo|wikimedia-logo|wikibooks|wiktionary|question_book|ambox|text_document|nuvola|gnome-|crystal_clear|open_book|padlock|disambig|edit-clear|blue_pencil|no_image|replace_this|placeholder|silhouette|signature_of|_signature\.|wordmark|_stub\.|pictogram|blank_map|outline_of_)/i;
const DISAMBIG_DESC_RE = /\b(?:disambiguation|wikimedia list article|list of)\b|توضيح|قائمة\s+/i;

function isQualityGraphicResult(
  item: { title: string; description: string; imageUrl: string; width: number; height: number },
  allowMapsOrFlags = false
): boolean {
  if (!item.imageUrl) return false;
  if (DISAMBIG_DESC_RE.test(item.description || "")) return false;
  if (!allowMapsOrFlags && LOW_QUALITY_IMAGE_RE.test(item.imageUrl)) return false;
  if (/\.svg(?:\?|$|\/)/i.test(item.imageUrl) && !allowMapsOrFlags) {
    // Reject tiny/UI SVGs unless URL explicitly depicts a scientific diagram
    if (!/(?:diagram|structure|molecule|cell|atom|orbit|circuit|wave|helix|anatomy|formula|cycle)/i.test(item.imageUrl)) {
      return false;
    }
  }
  const w = Number(item.width) || 0;
  const h = Number(item.height) || 0;
  if (w > 0 && h > 0) {
    if (w < 120 || h < 120) return false;
    const ratio = w / h;
    if (ratio > 3.2 || ratio < 0.32) return false;
  }
  return true;
}

async function fetchWikiExactGraphic(
  title: string,
  wikiLang: "en" | "ar"
): Promise<GraphicLookupResult | null> {
  const cleanTitle = title.trim();
  if (!cleanTitle) return null;
  const ck = `${wikiLang}:${cleanTitle.toLowerCase()}`;
  const cached = graphicsTitleCache.get(ck);
  if (cached && Date.now() - cached.ts < 2 * 60 * 60 * 1000) {
    return cached.item;
  }
  try {
    const url = `https://${wikiLang}.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
      cleanTitle
    )}&prop=pageimages|description&piprop=thumbnail&pithumbsize=520&redirects=1&format=json&utf8=1`;
    const resp = await fetch(url, {
      headers: { "User-Agent": GRAPHICS_UA },
      signal: AbortSignal.timeout(5500),
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            description?: string;
            thumbnail?: { source?: string; width?: number; height?: number };
          }
        >;
      };
    };
    const pages = Object.values(data.query?.pages || {});
    for (const p of pages) {
      const img = p.thumbnail?.source || "";
      const pTitle = String(p.title || "").trim();
      if (!img || !pTitle) continue;
      let hostOk = false;
      try {
        hostOk = ALLOWED_GRAPHICS_PROXY_HOSTS.has(new URL(img).hostname.toLowerCase());
      } catch {
        hostOk = false;
      }
      if (!hostOk) continue;
      const cand: GraphicLookupResult = {
        title: pTitle,
        description: String(p.description || "").trim(),
        imageUrl: img,
        proxyUrl: buildProxyGraphicUrl(img),
        width: Number(p.thumbnail?.width) || 480,
        height: Number(p.thumbnail?.height) || 480,
        sourceUrl: `https://${wikiLang}.wikipedia.org/wiki/${encodeURIComponent(pTitle.replace(/ /g, "_"))}`,
      };
      if (!isQualityGraphicResult(cand)) continue;
      graphicsTitleCache.set(ck, { ts: Date.now(), item: cand });
      return cand;
    }
  } catch {
    // ignore timeout gracefully
  }
  graphicsTitleCache.set(ck, { ts: Date.now(), item: null });
  return null;
}

async function fetchWikiSearchGraphics(
  q: string,
  targetLang: string,
  limit = 12
): Promise<GraphicLookupResult[]> {
  const cleanQ = q.trim();
  if (!cleanQ) return [];
  const url = `https://${targetLang}.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
    cleanQ
  )}&gsrlimit=${limit}&prop=pageimages|description&piprop=thumbnail&pithumbsize=520&redirects=1&format=json&utf8=1`;
  const resp = await fetch(url, {
    headers: { "User-Agent": GRAPHICS_UA },
    signal: AbortSignal.timeout(6500),
  });
  if (!resp.ok) return [];
  const data = (await resp.json()) as {
    query?: {
      pages?: Record<
        string,
        {
          title?: string;
          index?: number;
          description?: string;
          thumbnail?: { source?: string; width?: number; height?: number };
        }
      >;
    };
  };
  return Object.values(data.query?.pages || {})
    .sort((a, b) => (a.index ?? 999) - (b.index ?? 999))
    .map((p) => {
      const img = p.thumbnail?.source || "";
      if (!img) return null;
      let hostOk = false;
      try {
        hostOk = ALLOWED_GRAPHICS_PROXY_HOSTS.has(new URL(img).hostname.toLowerCase());
      } catch {
        hostOk = false;
      }
      if (!hostOk) return null;
      const title = String(p.title || "").trim();
      const cand: GraphicLookupResult = {
        title,
        description: String(p.description || "").trim(),
        imageUrl: img,
        proxyUrl: buildProxyGraphicUrl(img),
        width: Number(p.thumbnail?.width) || 480,
        height: Number(p.thumbnail?.height) || 480,
        sourceUrl: `https://${targetLang}.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`,
      };
      return isQualityGraphicResult(cand) ? cand : null;
    })
    .filter((x): x is GraphicLookupResult => Boolean(x));
}

app.get("/api/graphics/search", async (req, res) => {
  const q = String(req.query.q || "").trim().slice(0, 120);
  const langRaw = String(req.query.lang || "en").toLowerCase();
  const wikiLang = ["ar", "en", "fr", "es", "tr", "de"].includes(langRaw) ? langRaw : "en";
  const limit = Math.max(1, Math.min(24, Number(req.query.limit) || 18));
  if (!q) {
    res.json({ items: [] });
    return;
  }

  const cacheKey = `${wikiLang}:${limit}:${q.toLowerCase()}`;
  const cached = graphicsSearchCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < 60 * 60 * 1000) {
    res.json({ items: cached.items, cached: true });
    return;
  }

  try {
    let items = await fetchWikiSearchGraphics(q, wikiLang, limit);
    // If Arabic search returned few hits, supplement gently with English Wikipedia
    if (items.length < 4 && wikiLang !== "en") {
      const enItems = await fetchWikiSearchGraphics(q, "en", limit);
      const seen = new Set(items.map((x) => x.imageUrl));
      for (const it of enItems) {
        if (!seen.has(it.imageUrl)) {
          seen.add(it.imageUrl);
          items.push(it);
        }
      }
    }
    graphicsSearchCache.set(cacheKey, { ts: Date.now(), items });
    res.json({ items });
  } catch (err) {
    res.status(502).json({
      items: [],
      error: err instanceof Error ? err.message : "Search failed",
    });
  }
});

app.post("/api/graphics/smart-match", async (req, res) => {
  const body = (req.body || {}) as {
    topic?: string;
    sourceSummary?: string;
    lang?: string;
    scenes?: Array<{ id?: string; headline?: string; narration?: string }>;
  };
  const topic = String(body.topic || "").trim().slice(0, 220);
  const sourceSummary = String(body.sourceSummary || "").trim().slice(0, 320);
  const isAr = String(body.lang || "ar").toLowerCase() !== "en";
  const rawScenes = Array.isArray(body.scenes) ? body.scenes.slice(0, 14) : [];
  const scenes = rawScenes
    .map((s) => ({
      id: String(s.id || "").trim(),
      headline: String(s.headline || "").trim().slice(0, 120),
      narration: String(s.narration || "").trim().slice(0, 260),
    }))
    .filter((s) => s.id && (s.headline || s.narration));

  if (scenes.length === 0) {
    res.json({ matches: [] });
    return;
  }

  type SmartPlanItem = {
    sceneId?: string;
    wikiTitlesEn?: string[];
    wikiTitleAr?: string;
    labelAr?: string;
    labelEn?: string;
    iconKeywords?: string[];
    showPhoto?: boolean;
  };

  let plans: SmartPlanItem[] = [];
  let usedAi = false;

  try {
    const promptLines = [
      topic ? `OVERALL VIDEO TOPIC: ${topic}` : "",
      sourceSummary ? `TOPIC SUMMARY: ${sourceSummary}` : "",
      "SCENES:",
      ...scenes.map(
        (s, idx) => `${idx + 1}. id="${s.id}" | headline="${s.headline}" | narration="${s.narration}"`
      ),
    ]
      .filter(Boolean)
      .join("\n");

    const aiRes = await runStructuredJsonModel<{ scenes?: SmartPlanItem[] }>({
      systemInstruction: [
        "You are a visual research director selecting REAL, EXACT Wikipedia photographs and icon keywords for every scene of a video.",
        "CRITICAL RULES:",
        "1. Anchor EVERY scene's photo to the OVERALL VIDEO TOPIC and the specific concrete entity mentioned in that scene (person, animal, species, country landmark, planet, invention, scientific tool, molecule, vehicle, fruit, sport, historical object).",
        "2. NEVER use abstract/clickbait words as Wikipedia queries (never 'truth', 'secret', 'shocking', 'fact', 'danger', 'story', 'future', 'amazing', 'حقيقة', 'سر', 'صادم').",
        "3. Provide exact canonical ENGLISH Wikipedia article titles in `wikiTitlesEn` (array of 2 distinct specific titles per scene, e.g. ['Egyptian cobra', 'Naja haje'] or ['DNA', 'Double helix'] or ['Isaac Newton', 'Apple']).",
        "4. Ensure consecutive scenes depict DIFFERENT concrete photos/angles relevant to the topic (never repeat the same wikiTitle across all scenes).",
        "5. Provide `wikiTitleAr` (1 exact Arabic Wikipedia article title for that concrete entity).",
        "6. Provide short crisp captions `labelAr` (2-4 Arabic words) and `labelEn` (2-4 English words) naming the exact subject shown in the photo.",
        "7. Provide `iconKeywords` (2-4 concrete English/Arabic nouns like ['snake', 'venom', 'warning'] or ['dna', 'microscope', 'lab']) to match a vector icon atlas.",
        "8. Set `showPhoto` to true whenever there is a concrete photographable subject related to the topic.",
      ].join("\n"),
      promptText: promptLines,
      schema: {
        type: "object",
        properties: {
          scenes: {
            type: "array",
            items: {
              type: "object",
              properties: {
                sceneId: { type: "string" },
                wikiTitlesEn: { type: "array", items: { type: "string" } },
                wikiTitleAr: { type: "string" },
                labelAr: { type: "string" },
                labelEn: { type: "string" },
                iconKeywords: { type: "array", items: { type: "string" } },
                showPhoto: { type: "boolean" },
              },
              required: ["sceneId", "wikiTitlesEn", "labelAr", "labelEn", "iconKeywords", "showPhoto"],
            },
          },
        },
        required: ["scenes"],
      },
      compactSchemaHint:
        '{"scenes":[{"sceneId":"...","wikiTitlesEn":["Exact English Wiki Title","Backup Title"],"wikiTitleAr":"عنوان ويكيبيديا","labelAr":"وصف قصير","labelEn":"Short label","iconKeywords":["noun1","noun2"],"showPhoto":true}]}',
      maxTokens: 1600,
      timeoutMs: 14000,
    });
    if (Array.isArray(aiRes?.scenes) && aiRes.scenes.length > 0) {
      plans = aiRes.scenes;
      usedAi = true;
    }
  } catch {
    // Gracefully fall through with empty plans so client uses strict topic-aware local matcher
  }

  const planById = new Map<string, SmartPlanItem>();
  for (const p of plans) {
    if (p.sceneId) planById.set(String(p.sceneId), p);
  }

  const usedImageUrls = new Set<string>();
  const matches = await Promise.all(
    scenes.map(async (sc, idx) => {
      const plan = planById.get(sc.id) || plans[idx];
      if (!plan) {
        return {
          sceneId: sc.id,
          photo: null as GraphicLookupResult | null,
          labelAr: "",
          labelEn: "",
          iconKeywords: [] as string[],
          showPhoto: true,
        };
      }

      const enCandidates = Array.isArray(plan.wikiTitlesEn)
        ? plan.wikiTitlesEn.map((x) => String(x || "").trim()).filter(Boolean).slice(0, 3)
        : [];
      const arTitle = String(plan.wikiTitleAr || "").trim();
      let chosen: GraphicLookupResult | null = null;

      if (plan.showPhoto !== false) {
        // 1) Try exact English Wikipedia titles first (richest photography)
        for (const t of enCandidates) {
          const hit = await fetchWikiExactGraphic(t, "en");
          if (hit && !usedImageUrls.has(hit.imageUrl)) {
            chosen = hit;
            break;
          }
        }
        // 2) Try exact Arabic Wikipedia title
        if (!chosen && arTitle) {
          const hit = await fetchWikiExactGraphic(arTitle, "ar");
          if (hit && !usedImageUrls.has(hit.imageUrl)) {
            chosen = hit;
          }
        }
        // 3) Fallback to Wikipedia search using the LLM's concrete English visual subject
        if (!chosen && enCandidates[0]) {
          try {
            const results = await fetchWikiSearchGraphics(enCandidates[0], "en", 6);
            chosen = results.find((r) => !usedImageUrls.has(r.imageUrl)) || results[0] || null;
          } catch {
            // ignore
          }
        }
        // 4) Fallback to Wikipedia search using Arabic concrete subject
        if (!chosen && arTitle) {
          try {
            const results = await fetchWikiSearchGraphics(arTitle, "ar", 6);
            chosen = results.find((r) => !usedImageUrls.has(r.imageUrl)) || results[0] || null;
          } catch {
            // ignore
          }
        }
        if (chosen) usedImageUrls.add(chosen.imageUrl);
      }

      return {
        sceneId: sc.id,
        photo: chosen,
        labelAr: String(plan.labelAr || (chosen ? chosen.title : "")).trim().slice(0, 40),
        labelEn: String(plan.labelEn || (chosen ? chosen.title : "")).trim().slice(0, 40),
        iconKeywords: Array.isArray(plan.iconKeywords)
          ? plan.iconKeywords.map((x) => String(x || "").trim()).filter(Boolean).slice(0, 5)
          : [],
        showPhoto: plan.showPhoto !== false,
        preferredTitle: isAr ? String(plan.labelAr || "") : String(plan.labelEn || ""),
      };
    })
  );

  res.json({ usedAi, matches });
});

app.get("/api/graphics/batch", async (req, res) => {
  const rawTitles = String(req.query.titles || "").trim();
  const langRaw = String(req.query.lang || "en").toLowerCase();
  const wikiLang = ["ar", "en", "fr", "es", "tr", "de"].includes(langRaw) ? langRaw : "en";
  if (!rawTitles) {
    res.json({ map: {} });
    return;
  }

  const titles = Array.from(
    new Set(
      rawTitles
        .split("|")
        .map((t) => t.trim())
        .filter(Boolean)
    )
  ).slice(0, 60);

  const outMap: Record<string, GraphicLookupResult> = {};
  const missing: string[] = [];

  for (const t of titles) {
    const ck = `${wikiLang}:${t.toLowerCase()}`;
    const cached = graphicsTitleCache.get(ck);
    if (cached && Date.now() - cached.ts < 2 * 60 * 60 * 1000) {
      if (cached.item) outMap[t] = cached.item;
    } else {
      missing.push(t);
    }
  }

  // Query Wikipedia in batches of 20 titles per request (fast & polite!)
  for (let i = 0; i < missing.length; i += 20) {
    const chunk = missing.slice(i, i + 20);
    try {
      const url = `https://${wikiLang}.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
        chunk.join("|")
      )}&prop=pageimages|description&piprop=thumbnail&pithumbsize=440&redirects=1&format=json&utf8=1`;
      const resp = await fetch(url, {
        headers: { "User-Agent": GRAPHICS_UA },
        signal: AbortSignal.timeout(7000),
      });
      if (!resp.ok) continue;
      const data = (await resp.json()) as {
        query?: {
          normalized?: Array<{ from: string; to: string }>;
          redirects?: Array<{ from: string; to: string }>;
          pages?: Record<
            string,
            {
              title?: string;
              description?: string;
              thumbnail?: { source?: string; width?: number; height?: number };
            }
          >;
        };
      };
      const normMap = new Map<string, string>();
      for (const n of data.query?.normalized || []) normMap.set(n.from, n.to);
      const redirMap = new Map<string, string>();
      for (const r of data.query?.redirects || []) redirMap.set(r.from, r.to);
      const byResolvedTitle = new Map<string, GraphicLookupResult>();
      for (const p of Object.values(data.query?.pages || {})) {
        const img = p.thumbnail?.source || "";
        const title = String(p.title || "").trim();
        if (!img || !title) continue;
        let hostOk = false;
        try {
          hostOk = ALLOWED_GRAPHICS_PROXY_HOSTS.has(new URL(img).hostname.toLowerCase());
        } catch {
          hostOk = false;
        }
        if (!hostOk) continue;
        byResolvedTitle.set(title.toLowerCase(), {
          title,
          description: String(p.description || "").trim(),
          imageUrl: img,
          proxyUrl: buildProxyGraphicUrl(img),
          width: Number(p.thumbnail?.width) || 400,
          height: Number(p.thumbnail?.height) || 400,
          sourceUrl: `https://${wikiLang}.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`,
        });
      }
      for (const orig of chunk) {
        const step1 = normMap.get(orig) ?? orig;
        const step2 = redirMap.get(step1) ?? step1;
        const found =
          byResolvedTitle.get(step2.toLowerCase()) ||
          byResolvedTitle.get(step1.toLowerCase()) ||
          byResolvedTitle.get(orig.toLowerCase()) ||
          null;
        graphicsTitleCache.set(`${wikiLang}:${orig.toLowerCase()}`, {
          ts: Date.now(),
          item: found,
        });
        if (found) outMap[orig] = found;
      }
    } catch {
      // ignore chunk timeout gracefully
    }
  }

  res.json({ map: outMap });
});

app.get("/api/graphics/proxy", async (req, res) => {
  const rawUrl = String(req.query.url || "").trim();
  if (!rawUrl) {
    res.status(400).send("Missing url");
    return;
  }
  const safe = isSafeExternalHttpUrl(rawUrl);
  if (!safe || !ALLOWED_GRAPHICS_PROXY_HOSTS.has(safe.hostname.toLowerCase())) {
    res.status(403).send("Disallowed image host");
    return;
  }
  try {
    const resp = await fetch(safe.toString(), {
      headers: {
        "User-Agent": GRAPHICS_UA,
        Accept: "image/avif,image/webp,image/png,image/jpeg,image/svg+xml,*/*",
      },
      signal: AbortSignal.timeout(9000),
    });
    if (!resp.ok) {
      res.status(resp.status).send("Upstream image unavailable");
      return;
    }
    const contentType = resp.headers.get("content-type") || "image/jpeg";
    if (!/^image\//i.test(contentType)) {
      res.status(415).send("Not an image");
      return;
    }
    const buf = Buffer.from(await resp.arrayBuffer());
    res.setHeader("Content-Type", contentType);
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.send(buf);
  } catch {
    res.status(502).send("Failed to fetch image");
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// STORYMOTION AI — Multi-Source Extractors, Analyzer, Persistence & Exporter
// ═══════════════════════════════════════════════════════════════════════════

const storyMotionUsageStats = {
  extractions: 0,
  aiGenerations: 0,
  ttsCalls: 0,
  exports: 0,
  lastUsedAt: new Date().toISOString(),
  lastProvider: "none",
  lastError: "",
};

const STORYMOTION_PROJECTS_FILE = path.join(os.tmpdir(), "storymotion_ai_projects_v1.json");

function detectSimpleLanguage(text: string): string {
  const sample = text.slice(0, 1200);
  if (/[\u0600-\u06FF]/.test(sample)) {
    if (/\b(واش|كيفاش|بزاف|علاش|هكا|الجزائر|ديالنا|تاع)\b/.test(sample)) return "Algerian Arabic";
    return "Arabic";
  }
  if (/[\u3040-\u30FF]/.test(sample)) return "Japanese";
  if (/[\u4E00-\u9FFF]/.test(sample)) return "Chinese";
  if (/[\u0400-\u04FF]/.test(sample)) return "Russian";
  if (/\b(le|la|les|est|pour|avec|dans|une)\b/i.test(sample)) return "French";
  if (/\b(el|los|las|para|con|una|como)\b/i.test(sample)) return "Spanish";
  if (/\b(der|die|das|und|ist|mit|für)\b/i.test(sample)) return "German";
  if (/\b(il|la|per|con|che|una)\b/i.test(sample)) return "Italian";
  if (/\b(ve|bir|için|ile|olan)\b/i.test(sample)) return "Turkish";
  if (/\b(o|os|as|para|com|uma|não)\b/i.test(sample)) return "Portuguese";
  return "English";
}

async function extractUploadedFileBuffer(opts: {
  name: string;
  mimeType: string;
  base64: string;
}): Promise<{ text: string; method: string; thumbnailDataUrl?: string; note?: string }> {
  const lower = opts.name.toLowerCase();
  const cleanB64 = opts.base64.includes(",") ? opts.base64.split(",")[1] : opts.base64;
  const buf = Buffer.from(cleanB64, "base64");

  // Direct image pass-through + description context
  if (/\.(png|jpe?g|webp)$/i.test(lower) || opts.mimeType.startsWith("image/")) {
    const mime = opts.mimeType.startsWith("image/") ? opts.mimeType : "image/png";
    return {
      text: `Visual image asset uploaded: ${opts.name} (${Math.round(buf.length / 1024)} KB). Use as visual reference in the cartoon narrative.`,
      method: "image_reference",
      thumbnailDataUrl: `data:${mime};base64,${cleanB64}`,
    };
  }

  // Plain text / Markdown / CSV / SRT / VTT / HTML
  if (/\.(txt|csv|srt|vtt|md|json)$/i.test(lower)) {
    let raw = buf.toString("utf8");
    if (/\.(srt|vtt)$/i.test(lower)) {
      raw = raw
        .replace(/WEBVTT/gi, "")
        .replace(/^\d+$/gm, "")
        .replace(/\d{2}:\d{2}:\d{2}[.,]\d{3}\s*-->\s*\d{2}:\d{2}:\d{2}[.,]\d{3}.*$/gm, "")
        .replace(/<[^>]+>/g, " ");
    }
    return {
      text: raw.replace(/\s+/g, " ").trim().slice(0, 24000),
      method: lower.endsWith(".srt") || lower.endsWith(".vtt") ? "subtitle_parser" : "text_parser",
    };
  }

  if (/\.(html?|xhtml)$/i.test(lower)) {
    const { title, text } = extractReadableTextFromHtml(buf.toString("utf8"));
    return {
      text: [title, text].filter(Boolean).join("\n").slice(0, 24000),
      method: "html_dom_extractor",
    };
  }

  // Office OpenXML / EPUB / ZIP packages via JSZip
  if (/\.(docx|pptx|xlsx|epub|zip)$/i.test(lower) || (buf[0] === 0x50 && buf[1] === 0x4b)) {
    const zip = await JSZip.loadAsync(buf);
    const collected: string[] = [];

    if (lower.endsWith(".docx") || zip.file("word/document.xml")) {
      const t = await extractDocxText(buf);
      if (t) return { text: t, method: "docx_xml_extractor" };
    }

    if (lower.endsWith(".pptx")) {
      const slidePaths = Object.keys(zip.files)
        .filter((p) => /^ppt\/slides\/slide\d+\.xml$/i.test(p))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
      for (const sp of slidePaths.slice(0, 60)) {
        const xml = await zip.file(sp)!.async("string");
        const slideText = decodeHtmlEntitiesQuick(xml.replace(/<\/a:p>/g, "\n").replace(/<[^>]+>/g, " "))
          .replace(/\s+/g, " ")
          .trim();
        if (slideText) collected.push(slideText);
      }
      if (collected.length > 0) {
        return { text: collected.join("\n").slice(0, 24000), method: "pptx_slide_extractor" };
      }
    }

    if (lower.endsWith(".xlsx")) {
      const shared = zip.file("xl/sharedStrings.xml");
      if (shared) {
        const xml = await shared.async("string");
        const t = decodeHtmlEntitiesQuick(xml.replace(/<\/si>/g, " | ").replace(/<[^>]+>/g, " "))
          .replace(/\s+/g, " ")
          .trim();
        if (t) return { text: t.slice(0, 24000), method: "xlsx_sheet_extractor" };
      }
    }

    if (lower.endsWith(".epub")) {
      const htmlEntries = Object.keys(zip.files).filter((p) => /\.(xhtml|html?)$/i.test(p));
      for (const ep of htmlEntries.slice(0, 35)) {
        const rawHtml = await zip.file(ep)!.async("string");
        const { text } = extractReadableTextFromHtml(rawHtml);
        if (text) collected.push(text);
      }
      if (collected.length > 0) {
        return { text: collected.join("\n").slice(0, 24000), method: "epub_chapter_extractor" };
      }
    }

    // Generic ZIP fallback: read text/html/docx/srt inside
    for (const fname of Object.keys(zip.files).slice(0, 25)) {
      if (/\.(txt|md|csv|srt|vtt|html?)$/i.test(fname)) {
        const content = await zip.file(fname)!.async("string");
        const cleaned = fname.endsWith(".html") ? extractReadableTextFromHtml(content).text : content;
        if (cleaned) collected.push(`[${fname}] ${cleaned.slice(0, 4000)}`);
      }
    }
    if (collected.length > 0) {
      return { text: collected.join("\n").slice(0, 24000), method: "zip_archive_extractor" };
    }
  }

  // PDF text stream extraction + Gemini PDF document fallback if available
  if (lower.endsWith(".pdf") || buf.subarray(0, 5).toString("ascii") === "%PDF-") {
    if (process.env.GEMINI_API_KEY && Date.now() >= geminiBillingBlockedUntil) {
      try {
        const ai = getAiClient();
        const inter = await ai.interactions.create({
          model: DEFAULT_GEMINI_MODEL,
          store: false,
          input: [
            { type: "document", mime_type: "application/pdf", data: cleanB64 },
            { type: "text", text: "Extract all factual headings, concepts, and readable text faithfully from this PDF." },
          ],
        });
        const extracted = inter.output_text?.trim();
        if (extracted) return { text: extracted.slice(0, 24000), method: "gemini_pdf_reader" };
      } catch {
        // Fallback to raw literal PDF string stream extraction below
      }
    }
    // Lightweight Latin/UTF readable PDF literal text fallback
    const rawPdf = buf.toString("latin1");
    const parens = [...rawPdf.matchAll(/\(([^()\\]{3,140})\)/g)].map((m) => m[1]);
    const joined = parens.join(" ").replace(/[^\x20-\x7E\u0600-\u06FF\s]/g, " ").replace(/\s+/g, " ").trim();
    return {
      text: joined.slice(0, 18000) || `PDF Document uploaded: ${opts.name} (${Math.round(buf.length / 1024)} KB).`,
      method: "pdf_stream_extractor",
      note: joined ? undefined : "Scanned/compressed PDF detected; attach summary text if PDF contains image-only pages.",
    };
  }

  // Audio / Video upload metadata & optional Gemini transcription
  if (/\.(mp3|wav|m4a|ogg|mp4|mov|webm)$/i.test(lower)) {
    const isAudio = /\.(mp3|wav|m4a|ogg)$/i.test(lower);
    return {
      text: `${isAudio ? "Audio" : "Video"} media source imported: ${opts.name} (${Math.round(buf.length / 1024)} KB). Ready for soundtrack synchronization and visual adaptation.`,
      method: isAudio ? "audio_track_import" : "video_media_import",
      note: "Uploaded media registered; use Voice Studio to sync external audio directly with scenes.",
    };
  }

  // Legacy .doc / fallback UTF-8 text scan
  const utf = buf.toString("utf8").replace(/[^\x20-\x7E\u00A0-\u024F\u0600-\u06FF\n\r ]/g, " ").replace(/\s+/g, " ").trim();
  return {
    text: utf.slice(0, 18000) || `Imported file: ${opts.name}`,
    method: "fallback_text_scan",
  };
}

app.post("/api/storymotion/extract-source", async (req, res) => {
  try {
    storyMotionUsageStats.extractions += 1;
    storyMotionUsageStats.lastUsedAt = new Date().toISOString();
    const body = (req.body || {}) as {
      kind?: "youtube" | "website" | "file" | "text";
      youtubeUrl?: string;
      youtubeMode?: "summary" | "complete";
      websiteUrl?: string;
      includeSubpages?: boolean;
      rawText?: string;
      title?: string;
      files?: Array<{ name: string; mimeType?: string; base64: string }>;
    };

    const kind = body.kind;
    if (kind === "youtube") {
      const rawYt = (body.youtubeUrl || "").trim();
      const vid = extractYoutubeVideoId(rawYt);
      if (!vid) {
        res.status(400).json({ error: "Invalid YouTube URL. Paste a valid youtube.com, youtu.be, Shorts, or 11-character video ID." });
        return;
      }
      const prefLang = typeof (body as { preferredLang?: string }).preferredLang === "string"
        ? (body as { preferredLang?: string }).preferredLang!.slice(0, 5)
        : "en";
      const yt = await fetchYoutubeRichDetails(vid, prefLang);
      const fullContent = [
        yt.title ? `Title: ${yt.title}` : "",
        yt.author ? `Channel: ${yt.author}` : "",
        yt.keywords.length > 0 ? `Keywords: ${yt.keywords.join(", ")}` : "",
        yt.chapters.length > 0 ? `Chapters:\n${yt.chapters.map((c) => `- ${c}`).join("\n")}` : "",
        yt.description ? `Description: ${yt.description}` : "",
        yt.transcript ? `Transcript: ${yt.transcript}` : "",
      ]
        .filter(Boolean)
        .join("\n\n");
      if (!fullContent) {
        res.status(422).json({
          error:
            "This YouTube video appears private, deleted, region-restricted, or blocked from automated access. Try another public URL or paste the transcript/notes in Direct Text.",
        });
        return;
      }
      const textOut =
        body.youtubeMode === "summary"
          ? fullContent.slice(0, 6500)
          : fullContent.slice(0, 22000);
      const chapterNote = yt.chapters.length > 0 ? ` + ${yt.chapters.length} chapters` : "";
      const note =
        yt.readSource === "transcript"
          ? `Transcript (${yt.transcriptLang || prefLang})${chapterNote}`
          : yt.readSource === "description"
          ? `Description${chapterNote} (captions blocked/unavailable)`
          : "Title & channel only (captions unavailable)";
      res.json({
        items: [
          {
            id: `src_yt_${Date.now()}`,
            kind: "youtube",
            title: yt.title || `YouTube Video (${vid})`,
            metaLabel: `YouTube · ${note}${yt.durationSec ? ` · ${Math.round(yt.durationSec)}s` : ""}`,
            rawText: textOut,
            detectedLang: yt.transcriptLang || detectSimpleLanguage(textOut),
            extractionMethod: `youtube_${yt.readSource}`,
            thumbnailDataUrl: `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
          },
        ],
      });
      return;
    }

    if (kind === "website") {
      const rawUrl = (body.websiteUrl || "").trim();
      const fetched = await fetchExternalDocumentContent(rawUrl);
      const baseText = fetched.text || "";
      res.json({
        items: [
          {
            id: `src_web_${Date.now()}`,
            kind: "website",
            title: fetched.title || fetched.filename || rawUrl,
            metaLabel: `Website · ${baseText.length} chars`,
            rawText: baseText.slice(0, 24000),
            detectedLang: detectSimpleLanguage(baseText),
            extractionMethod: "website_article_extractor",
          },
        ],
      });
      return;
    }

    if (kind === "file") {
      const files = Array.isArray(body.files) ? body.files : [];
      if (files.length === 0) {
        res.status(400).json({ error: "No files received." });
        return;
      }
      const items = [];
      for (const f of files.slice(0, 12)) {
        const resEx = await extractUploadedFileBuffer({
          name: f.name || "uploaded_file",
          mimeType: f.mimeType || "application/octet-stream",
          base64: f.base64 || "",
        });
        items.push({
          id: `src_file_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          kind: "file" as const,
          title: f.name,
          metaLabel: `${resEx.method} · ${resEx.text.length} chars${resEx.note ? ` · ${resEx.note}` : ""}`,
          rawText: resEx.text,
          detectedLang: detectSimpleLanguage(resEx.text),
          extractionMethod: resEx.method,
          thumbnailDataUrl: resEx.thumbnailDataUrl,
        });
      }
      res.json({ items });
      return;
    }

    const txt = (body.rawText || "").trim();
    if (!txt) {
      res.status(400).json({ error: "Please enter text content first." });
      return;
    }
    res.json({
      items: [
        {
          id: `src_txt_${Date.now()}`,
          kind: "text",
          title: (body.title || "").trim() || "Direct Text Notes",
          metaLabel: `Direct Text · ${txt.length} chars`,
          rawText: txt.slice(0, 24000),
          detectedLang: detectSimpleLanguage(txt),
          extractionMethod: "direct_text",
        },
      ],
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    storyMotionUsageStats.lastError = msg;
    res.status(500).json({ error: msg });
  }
});

app.post("/api/storymotion/analyze", async (req, res) => {
  try {
    storyMotionUsageStats.aiGenerations += 1;
    storyMotionUsageStats.lastUsedAt = new Date().toISOString();
    const body = (req.body || {}) as {
      combinedText?: string;
      outputLangName?: string;
      storyLangName?: string;
      narrationLangName?: string;
      dialogueLangName?: string;
      subtitleLangName?: string;
      storytellingMode?: string;
      storyGenre?: string;
      styleName?: string;
      sceneCount?: number;
      secPerScene?: number;
      preserveTechTerms?: boolean;
      model?: string;
    };

    const sourceText = (body.combinedText || "").trim().slice(0, 22000);
    if (!sourceText) {
      res.status(400).json({ error: "Please import or write at least one source before generating." });
      return;
    }
    const targetScenes = Math.max(3, Math.min(28, Number(body.sceneCount) || 6));
    const secPerScene = Math.max(4, Number(body.secPerScene) || 6);
    const outLang = body.storyLangName || body.outputLangName || "English";
    const narrationLang = body.narrationLangName || outLang;
    const dialogueLang = body.dialogueLangName || outLang;

    const schema: Record<string, unknown> = {
      type: "object",
      properties: {
        projectName: { type: "string" },
        mainTopic: { type: "string" },
        keyFacts: { type: "array", items: { type: "string" } },
        creativeNotes: { type: "array", items: { type: "string" } },
        characters: {
          type: "array",
          items: {
            type: "object",
            properties: {
              id: { type: "string" },
              name: { type: "string" },
              role: { type: "string" },
              personality: { type: "string" },
              skinTone: { type: "string" },
              hairColor: { type: "string" },
              outfitColor: { type: "string" },
              accentColor: { type: "string" },
            },
            required: ["id", "name", "role", "outfitColor"],
          },
        },
        scenes: {
          type: "array",
          items: {
            type: "object",
            properties: {
              sceneNumber: { type: "integer" },
              title: { type: "string" },
              visualDescription: { type: "string" },
              visualPrompt: { type: "string" },
              backgroundDesc: { type: "string" },
              cameraAngle: { type: "string", enum: ["eye_level", "wide", "close_up", "low_angle", "overhead"] },
              cameraMovement: { type: "string", enum: ["static", "zoom_in", "zoom_out", "pan_left", "pan_right", "dolly_push", "rotate_tilt"] },
              animationInstructions: { type: "string" },
              speakerName: { type: "string" },
              dialogue: { type: "string" },
              narration: { type: "string" },
              overlayText: { type: "string" },
              sfx: { type: "string" },
              musicMood: { type: "string" },
              transition: { type: "string", enum: ["fade", "slide_left", "iris", "zoom_dissolve", "morph", "wipe_mask"] },
              expression: { type: "string", enum: ["happy", "curious", "determined", "surprised", "calm"] },
              action: { type: "string", enum: ["idle", "walk", "point", "celebrate", "explain"] },
              sourceGrounded: { type: "boolean" },
            },
            required: ["sceneNumber", "title", "visualDescription", "visualPrompt", "speakerName", "dialogue"],
          },
        },
      },
      required: ["projectName", "mainTopic", "keyFacts", "characters", "scenes"],
    };

    const sysPrompt = `You are AI MOTION COLLAGE Chief Director (Orchestrating Source Analyzer, Story Writer, Script Editor, Character Designer, Scene Designer & Visual Prompt Engineer).
Transform ONLY facts from the user's imported sources into a cohesive ${targetScenes}-scene animated motion-collage cartoon story.
Mode: ${body.storytellingMode || "educational"}. Genre: ${body.storyGenre || "general"}. Visual Style: ${body.styleName || "Motion Collage"}.
Story structure language: ${outLang}. Narration language: ${narrationLang}. Dialogue language: ${dialogueLang}.
${body.preserveTechTerms ? "Preserve core technical terminology accurately." : ""}
STRICT RULE: Preserve factual accuracy; distinguish creative framing notes in creativeNotes and never invent false source facts. Output valid JSON strictly matching the schema.`;

    try {
      const result = await runStructuredJsonModel<{
        projectName: string;
        mainTopic: string;
        keyFacts: string[];
        creativeNotes?: string[];
        characters: Array<Record<string, unknown>>;
        scenes: Array<Record<string, unknown>>;
      }>({
        modelId: body.model,
        autoSwitch: true,
        systemInstruction: sysPrompt,
        promptText: `SOURCE CONTENT:\n${sourceText}\n\nGenerate exactly ${targetScenes} cohesive scenes (${secPerScene}s each).`,
        schema,
        maxTokens: 5000,
        timeoutMs: 28000,
      });
      storyMotionUsageStats.lastProvider = result._modelMeta?.usedModel || "llm";
      res.json(result);
    } catch (llmErr) {
      const msg = llmErr instanceof Error ? llmErr.message : String(llmErr);
      storyMotionUsageStats.lastError = msg;
      storyMotionUsageStats.lastProvider = "factual_source_splitter";
      const cleanedSource = sourceText
        .replace(/^\s*\[SOURCE:[^\]]*\]\s*/gim, "")
        .replace(/^\s*Section Focus\s*\([^)]*\):\s*/gim, "")
        .replace(/^\s*Title:\s*/gim, "")
        .replace(/https?:\/\/\S+/g, " ")
        .trim();
      const sentences = cleanedSource
        .replace(/([.!?؟])\s+/g, "$1\n")
        .split(/\n+/)
        .map((s) => s.replace(/^[-•*\s]+/, "").trim())
        .filter((s) => s.length > 8 && !/^\[?source:/i.test(s));
      const chunks: string[] = [];
      for (let i = 0; i < targetScenes; i++) {
        const sIdx = Math.floor((i * Math.max(1, sentences.length)) / targetScenes);
        chunks.push(sentences[sIdx] || cleanedSource.slice(0, 160));
      }
      res.json({
        projectName: sentences[0]?.slice(0, 52) || "Source Adaptation Story",
        mainTopic: sentences[0]?.slice(0, 90) || "Imported Source Narrative",
        keyFacts: sentences.slice(0, 5),
        creativeNotes: ["Factual text segments mapped directly from your uploaded sources; characters & motion transitions staged creatively."],
        characters: [
          { id: "char_host", name: "Rami", role: "Lead Guide", personality: "Clear & enthusiastic", skinTone: "#F2C49B", hairColor: "#1E293B", outfitColor: "#0EA5E9", accentColor: "#F59E0B" },
          { id: "char_analyst", name: "Lina", role: "Domain Analyst", personality: "Precise & insightful", skinTone: "#E6B48F", hairColor: "#451A03", outfitColor: "#8B5CF6", accentColor: "#22D3EE" },
        ],
        scenes: chunks.map((chunk, idx) => ({
          sceneNumber: idx + 1,
          title: `Scene ${idx + 1}`,
          durationSec: secPerScene,
          visualDescription: `Motion collage visualization (${body.styleName || "Cartoon"}) illustrating: ${chunk.slice(0, 110)}`,
          visualPrompt: `${body.styleName || "Motion Collage"} style, clean editorial frame, expressive character staging, ${chunk.slice(0, 90)}`,
          backgroundDesc: "Dynamic layered collage stage",
          cameraAngle: idx % 2 === 0 ? "wide" : "eye_level",
          cameraMovement: idx % 3 === 0 ? "zoom_in" : idx % 3 === 1 ? "pan_right" : "dolly_push",
          animationInstructions: "Parallax collage cutouts glide in while character explains key source facts",
          speakerName: idx % 2 === 0 ? "Rami" : "Lina",
          speakerCharId: idx % 2 === 0 ? "char_host" : "char_analyst",
          dialogue: chunk.slice(0, 210),
          narration: chunk.slice(0, 140),
          overlayText: chunk.split(/\s+/).slice(0, 6).join(" "),
          sfx: idx % 2 === 0 ? "warm_chime" : "spark_pop",
          musicMood: "cinematic",
          transition: idx % 2 === 0 ? "morph" : "wipe_mask",
          expression: idx % 2 === 0 ? "curious" : "happy",
          action: idx % 2 === 0 ? "point" : "explain",
          sourceGrounded: true,
        })),
        _modelMeta: {
          usedModel: "factual-source-adapter",
          switchedFrom: "cloud-llm",
          note: `Cloud LLM unavailable (${msg.slice(0, 90)}); adapted strictly from your verified source sentences.`,
        },
      });
    }
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

app.post(
  "/api/storymotion/export-transcode",
  express.raw({ type: ["video/*", "application/octet-stream"], limit: "200mb" }),
  async (req, res) => {
    const format = String(req.query.format || "mp4").toLowerCase();
    const fnameRaw = String(req.query.filename || "storymotion_video");
    const safeName = fnameRaw.replace(/[^a-zA-Z0-9_-]+/g, "_").slice(0, 64) || "storymotion_video";
    const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const inputPath = path.join(os.tmpdir(), `sm_in_${stamp}.webm`);
    const ext = format === "gif" ? "gif" : format === "mp3" ? "mp3" : format === "webm" ? "webm" : "mp4";
    const outputPath = path.join(os.tmpdir(), `sm_out_${stamp}.${ext}`);

    try {
      storyMotionUsageStats.exports += 1;
      storyMotionUsageStats.lastUsedAt = new Date().toISOString();
      const buf = req.body;
      if (!Buffer.isBuffer(buf) || buf.length < 128) {
        res.status(400).json({ error: "Empty recorded video stream." });
        return;
      }

      if (ext === "webm") {
        res.setHeader("Content-Type", "video/webm");
        res.setHeader("Content-Disposition", `attachment; filename="${safeName}.webm"`);
        res.send(buf);
        return;
      }

      await fs.promises.writeFile(inputPath, buf);

      let args: string[] = [];
      let contentType = "video/mp4";
      if (ext === "mp3") {
        contentType = "audio/mpeg";
        args = ["-y", "-i", inputPath, "-vn", "-c:a", "libmp3lame", "-b:a", "192k", outputPath];
      } else if (ext === "gif") {
        contentType = "image/gif";
        args = [
          "-y",
          "-i",
          inputPath,
          "-vf",
          "fps=12,scale=640:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse",
          outputPath,
        ];
      } else {
        args = [
          "-y",
          "-i",
          inputPath,
          "-map",
          "0:v:0",
          "-map",
          "0:a:0?",
          "-c:v",
          "libx264",
          "-preset",
          "veryfast",
          "-crf",
          "20",
          "-pix_fmt",
          "yuv420p",
          "-vf",
          "scale=trunc(iw/2)*2:trunc(ih/2)*2",
          "-c:a",
          "aac",
          "-b:a",
          "192k",
          "-movflags",
          "+faststart",
          outputPath,
        ];
      }

      await execFileAsync("ffmpeg", args, { timeout: 150000 });
      const outBuf = await fs.promises.readFile(outputPath);
      res.setHeader("Content-Type", contentType);
      res.setHeader("Content-Disposition", `attachment; filename="${safeName}.${ext}"`);
      res.setHeader("Content-Length", String(outBuf.length));
      res.send(outBuf);
    } catch (err) {
      res.status(500).json({ error: `Export failed: ${err instanceof Error ? err.message : String(err)}` });
    } finally {
      fs.promises.unlink(inputPath).catch(() => {});
      fs.promises.unlink(outputPath).catch(() => {});
    }
  }
);

app.get("/api/storymotion/projects", async (_req, res) => {
  try {
    const raw = await fs.promises.readFile(STORYMOTION_PROJECTS_FILE, "utf8").catch(() => "[]");
    res.json({ projects: JSON.parse(raw) });
  } catch {
    res.json({ projects: [] });
  }
});

app.post("/api/storymotion/projects", async (req, res) => {
  try {
    const proj = req.body as { id?: string };
    if (!proj?.id) {
      res.status(400).json({ error: "Missing project id" });
      return;
    }
    const raw = await fs.promises.readFile(STORYMOTION_PROJECTS_FILE, "utf8").catch(() => "[]");
    const list = (JSON.parse(raw) as Array<{ id: string }>).filter((p) => p.id !== proj.id);
    list.unshift(proj as { id: string });
    await fs.promises.writeFile(STORYMOTION_PROJECTS_FILE, JSON.stringify(list.slice(0, 30)));
    res.json({ ok: true, count: list.length });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

app.get("/api/storymotion/usage", (_req, res) => {
  res.json({
    ...storyMotionUsageStats,
    adapters: {
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      nvidiaConfigured: Boolean(process.env.NVIDIA_API_KEY),
      groqConfigured: Boolean(process.env.GROQ_API_KEY),
      openrouterConfigured: Boolean(process.env.OPENROUTER_API_KEY),
      edgeTtsActive: true,
      ffmpegActive: true,
    },
  });
});

registerSaqlRoutes(app, runStructuredJsonModel);

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`RustCanvas Studio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
