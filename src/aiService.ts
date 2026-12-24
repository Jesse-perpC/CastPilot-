import { GoogleGenAI } from "@google/genai";

/**
 * CastPilot AI Gateway
 * --------------------
 * A provider-agnostic layer over the app's AI features. Supports:
 *
 *  - "gemini"  : Google Gemini via the @google/genai SDK
 *  - "openai"  : any OpenAI-compatible /chat/completions endpoint
 *  - "custom"  : a user-defined OpenAI-compatible endpoint (Ollama, LM
 *                Studio, vLLM, Groq, OpenRouter, local servers, ...)
 *
 * Configuration resolution (highest priority first):
 *  1. Runtime overrides set via POST /api/ai/config (in-memory, per session)
 *  2. Environment variables (AI_PROVIDER, AI_MODEL, AI_API_KEY, AI_BASE_URL,
 *     GEMINI_API_KEY, GEMINI_MODEL, OPENAI_API_KEY, ...)
 *
 * When no provider is configured the app falls back to its built-in
 * mock engine, so the UI keeps working out of the box.
 */

export type AIProviderKind = "gemini" | "openai" | "custom";

export interface AIGenerateParams {
  prompt: string;
  /** Override the active model for this single call. */
  model?: string;
  temperature?: number;
  /** Request strict JSON output. */
  json?: boolean;
}

export interface AIGenerateResult {
  text: string;
  /** Human-readable engine label, e.g. "gemini-api" or "openai-compatible". */
  provider: string;
  model: string;
  latencyMs: number;
}

/**
 * Provider-agnostic AI engine contract. Any implementation satisfies it;
 * the server and the podcast router consume this interface so swapping the
 * engine never requires touching call sites.
 */
export interface AIEngine {
  generate(params: AIGenerateParams): Promise<AIGenerateResult>;
  isConfigured(): boolean;
}

export interface AIProviderConfig {
  provider: AIProviderKind;
  model: string;
  apiKey?: string;
  /** Base URL for openai/custom providers (e.g. http://localhost:11434/v1). */
  baseUrl?: string;
}

export interface AIStatusInfo {
  configured: boolean;
  provider: AIProviderKind;
  model: string;
  baseUrl?: string;
  keyMasked: string;
  /** Where the active settings come from. */
  source: "runtime" | "env" | "default";
}

const DEFAULT_MODELS: Record<AIProviderKind, string> = {
  gemini: "gemini-3.8-flash",
  openai: "gpt-4o-mini",
  custom: "local-model",
};

const PROVIDER_LABELS: Record<AIProviderKind, string> = {
  gemini: "gemini-api",
  openai: "openai-compatible",
  custom: "custom-endpoint",
};

// ---------------------------------------------------------------------------
// Config resolution
// ---------------------------------------------------------------------------

/** In-memory runtime override (set from the UI; not persisted to disk). */
let runtimeConfig: Partial<AIProviderConfig> | null = null;

function env(name: string): string | undefined {
  const v = process.env[name];
  return v && v.trim() !== "" ? v : undefined;
}

/** Build the baseline config from environment variables. */
export function getEnvConfig(): AIProviderConfig {
  const provider = (env("AI_PROVIDER") as AIProviderKind | undefined)
    || (env("GEMINI_API_KEY") ? "gemini"
    : env("OPENAI_API_KEY") ? "openai"
    : (env("AI_BASE_URL") || env("OPENAI_BASE_URL")) ? "custom"
    : "gemini");

  const apiKey =
    provider === "gemini"
      ? (env("GEMINI_API_KEY") ?? env("AI_API_KEY"))
      : (env("OPENAI_API_KEY") ?? env("AI_API_KEY"));

  const baseUrl =
    provider === "gemini"
      ? undefined
      : (env("AI_BASE_URL") ?? env("OPENAI_BASE_URL"));

  const model =
    env("AI_MODEL")
    ?? (provider === "gemini" ? env("GEMINI_MODEL") : undefined)
    ?? (provider === "openai" ? env("OPENAI_MODEL") : undefined)
    ?? DEFAULT_MODELS[provider];

  return { provider, model, apiKey, baseUrl };
}

/** The effective config: env baseline + runtime override. */
export function getActiveConfig(): AIProviderConfig {
  const base = getEnvConfig();
  if (!runtimeConfig) return base;
  const merged: AIProviderConfig = { ...base };
  if (runtimeConfig.provider !== undefined) merged.provider = runtimeConfig.provider;
  if (runtimeConfig.model !== undefined) merged.model = runtimeConfig.model;
  if (runtimeConfig.apiKey !== undefined && runtimeConfig.apiKey !== "") merged.apiKey = runtimeConfig.apiKey;
  if (runtimeConfig.baseUrl !== undefined && runtimeConfig.baseUrl !== "") merged.baseUrl = runtimeConfig.baseUrl;
  // If the runtime override picks a provider without a model, apply the
  // provider's default model so "provider" and "model" stay coherent.
  if (runtimeConfig.provider && runtimeConfig.model === undefined) {
    merged.model = DEFAULT_MODELS[merged.provider];
  }
  return merged;
}

/** Whether the active provider has what it needs to make a real call. */
export function isConfigured(): boolean {
  const cfg = getActiveConfig();
  switch (cfg.provider) {
    case "gemini":
    case "openai":
      return Boolean(cfg.apiKey);
    case "custom":
      // Key is optional for local/self-hosted endpoints; a base URL is not.
      return Boolean(cfg.baseUrl);
  }
}

export function setRuntimeConfig(partial: Partial<AIProviderConfig>): void {
  runtimeConfig = { ...runtimeConfig, ...partial };
}

export function clearRuntimeConfig(): void {
  runtimeConfig = null;
}

export function hasRuntimeConfig(): boolean {
  return runtimeConfig !== null;
}

function maskKey(key?: string): string {
  if (!key) return "";
  if (key.length <= 8) return "••••";
  return `${key.slice(0, 4)}••••${key.slice(-4)}`;
}

export function getStatus(): AIStatusInfo {
  const cfg = getActiveConfig();
  const envCfg = getEnvConfig();
  const source: AIStatusInfo["source"] = runtimeConfig
    ? "runtime"
    : (envCfg.apiKey || envCfg.baseUrl)
      ? "env"
      : "default";
  return {
    configured: isConfigured(),
    provider: cfg.provider,
    model: cfg.model,
    baseUrl: cfg.baseUrl,
    keyMasked: maskKey(cfg.apiKey),
    source,
  };
}

export interface AIProviderInfo {
  kind: AIProviderKind;
  label: string;
  configured: boolean;
  detail: string;
}

export function listProviders(): AIProviderInfo[] {
  const cfg = getActiveConfig();
  const geminiKey = env("GEMINI_API_KEY") ?? (runtimeConfig?.apiKey ?? undefined);
  const openaiKey = env("OPENAI_API_KEY") ?? env("AI_API_KEY") ?? runtimeConfig?.apiKey;
  const customUrl = env("AI_BASE_URL") ?? env("OPENAI_BASE_URL") ?? runtimeConfig?.baseUrl;
  return [
    {
      kind: "gemini",
      label: "Google Gemini",
      configured: Boolean(geminiKey && cfg.provider !== "openai" && cfg.provider !== "custom" ? true : geminiKey),
      detail: geminiKey ? `Key ${maskKey(geminiKey)} available` : "No GEMINI_API_KEY set",
    },
    {
      kind: "openai",
      label: "OpenAI / compatible",
      configured: Boolean(openaiKey),
      detail: openaiKey ? `Key ${maskKey(openaiKey)} available` : "No OPENAI_API_KEY / AI_API_KEY set",
    },
    {
      kind: "custom",
      label: "Custom endpoint",
      configured: Boolean(customUrl),
      detail: customUrl ? `Base URL ${customUrl}` : "No AI_BASE_URL set (Ollama, LM Studio, vLLM, OpenRouter...)",
    },
  ];
}

// ---------------------------------------------------------------------------
// Generation
// ---------------------------------------------------------------------------

const geminiClients = new Map<string, GoogleGenAI>();

function getGeminiClient(apiKey: string): GoogleGenAI {
  let client = geminiClients.get(apiKey);
  if (!client) {
    client = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "castpilot" } },
    });
    geminiClients.set(apiKey, client);
  }
  return client;
}

function resolveEndpoint(cfg: AIProviderConfig): string {
  const base = cfg.baseUrl ?? "https://api.openai.com/v1";
  return base.endsWith("/chat/completions")
    ? base
    : `${base.replace(/\/+$/, "")}/chat/completions`;
}

interface OpenAIChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

/**
 * OpenAI-compatible transport. Tries strict JSON mode first when requested;
 * if the endpoint rejects `response_format` (many small/self-hosted servers
 * do), retries once with the JSON instruction carried in the prompt only.
 */
async function callOpenAICompatible(
  cfg: AIProviderConfig,
  params: AIGenerateParams,
  useJsonMode: boolean
): Promise<string> {
  const model = params.model ?? cfg.model;
  const messages: OpenAIChatMessage[] = [];
  if (useJsonMode && params.json) {
    messages.push({
      role: "system",
      content:
        "You are a strict JSON engine. Respond ONLY with a single valid JSON document. No markdown fences, no commentary.",
    });
  }
  messages.push({ role: "user", content: params.prompt });

  const body: Record<string, unknown> = { model, messages, temperature: params.temperature ?? 0.5 };
  if (useJsonMode && params.json) body.response_format = { type: "json_object" };

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (cfg.apiKey) headers.Authorization = `Bearer ${cfg.apiKey}`;

  const timeoutMs = Number(process.env.AI_TIMEOUT_MS) || 120_000;
  let res: Response;
  try {
    res = await fetch(resolveEndpoint(cfg), {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (err) {
    const reason = err instanceof Error ? (err.name === "TimeoutError" ? `timed out after ${timeoutMs}ms` : err.message) : String(err);
    throw new Error(`Could not reach AI endpoint at ${resolveEndpoint(cfg)}: ${reason}`);
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    const err = new Error(`AI endpoint ${res.status} ${res.statusText}: ${text.slice(0, 500)}`);
    (err as { status?: number }).status = res.status;
    throw err;
  }

  const data = (await res.json()) as Record<string, unknown>;
  const choices = (data.choices ?? data.data ?? []) as Array<Record<string, unknown>>;
  const first = choices[0];
  if (!first) {
    // Some minimal custom servers answer with { text } or { content } directly.
    const direct = data.content ?? data.text ?? data.output;
    if (typeof direct === "string" && direct.length > 0) return direct;
    throw new Error("AI endpoint returned no choices/content");
  }
  const message = first.message as Record<string, unknown> | undefined;
  const text =
    (message?.content as string | undefined)
    ?? (first.text as string | undefined)
    ?? "";
  return text;
}

/** Run a generation through the active provider. */
export async function generate(params: AIGenerateParams): Promise<AIGenerateResult> {
  const cfg = getActiveConfig();
  const started = Date.now();
  const model = params.model ?? cfg.model;

  let text: string;
  let providerLabel: string;

  if (cfg.provider === "gemini") {
    if (!cfg.apiKey) throw new Error("Gemini is selected but no API key is configured");
    const client = getGeminiClient(cfg.apiKey);
    const response = await client.models.generateContent({
      model,
      contents: params.prompt,
      config: {
        ...(params.json ? { responseMimeType: "application/json" as const } : {}),
        ...(params.temperature !== undefined ? { temperature: params.temperature } : {}),
      },
    });
    text = response.text ?? "";
    providerLabel = PROVIDER_LABELS.gemini;
  } else {
    if (cfg.provider === "openai" && !cfg.apiKey) {
      throw new Error("An OpenAI-compatible key is required (set AI_API_KEY / OPENAI_API_KEY or configure in the UI)");
    }
    providerLabel = PROVIDER_LABELS[cfg.provider];
    try {
      text = await callOpenAICompatible(cfg, { ...params, model }, true);
    } catch (err) {
      const status = (err as { status?: number }).status;
      const looksLikeJsonModeRejection =
        status === 400 || /response_format|json/i.test(String((err as Error).message ?? ""));
      if (params.json && looksLikeJsonModeRejection) {
        // Retry with JSON instruction carried in the prompt only.
        const jsonNote = params.prompt + "\n\n(Respond with a single valid JSON document only.)";
        text = await callOpenAICompatible(cfg, { ...params, model, prompt: jsonNote }, false);
      } else {
        throw err;
      }
    }
  }

  return { text, provider: providerLabel, model, latencyMs: Date.now() - started };
}

/**
 * Ping the active engine with a trivial prompt. Used by the
 * "Test connection" button and /api/ai/test.
 */
export async function testConnection(): Promise<AIGenerateResult> {
  return generate({
    prompt: "Reply with the single word: PONG",
    temperature: 0,
  });
}
