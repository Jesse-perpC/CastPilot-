import { useEffect, useState } from "react";
import { Cpu, KeyRound, Plug, FlaskConical, RotateCcw, Check, X, Loader2 } from "lucide-react";

interface AIStatus {
  configured: boolean;
  provider: string;
  model: string;
  baseUrl?: string;
  keyMasked: string;
  source: string;
  providers?: Array<{ kind: string; label: string; configured: boolean; detail: string }>;
}

interface AiEngineSettingsProps {
  addToast: (message: string, type?: "success" | "info" | "error") => void;
}

type ProviderKind = "gemini" | "openai" | "custom";

export default function AiEngineSettings({ addToast }: AiEngineSettingsProps) {
  const [status, setStatus] = useState<AIStatus | null>(null);
  const [provider, setProvider] = useState<ProviderKind>("gemini");
  const [model, setModel] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [baseUrl, setBaseUrl] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; detail: string } | null>(null);

  useEffect(() => {
    fetch("/api/ai/status")
      .then(r => r.json())
      .then((s: AIStatus) => {
        setStatus(s);
        setProvider(s.provider as ProviderKind);
        setModel(s.model || "");
        setBaseUrl(s.baseUrl || "");
      })
      .catch(() => addToast("Could not load AI engine status", "error"));
  }, [addToast]);

  async function handleSave() {
    setSaving(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/ai/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          model: model.trim() || undefined,
          apiKey: apiKey || undefined,
          baseUrl: provider === "custom" ? (baseUrl.trim() || undefined) : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      const s: AIStatus = data.status;
      setStatus(s);
      addToast(`AI engine configured: ${s.provider} / ${s.model}`, "success");
    } catch (err: unknown) {
      addToast(`Failed to save AI engine config: ${(err as Error).message}`, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleTest() {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/ai/test", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setTestResult({ ok: data.ok !== false, detail: `${data.provider} · ${data.model} · ${data.latencyMs}ms` });
        addToast("AI engine test succeeded", "success");
      } else {
        setTestResult({ ok: false, detail: data.error || `HTTP ${res.status}` });
        addToast("AI engine test failed", "error");
      }
    } catch {
      setTestResult({ ok: false, detail: "Network error — server unreachable" });
    } finally {
      setTesting(false);
    }
  }

  async function handleReset() {
    await fetch("/api/ai/config", { method: "DELETE" });
    const s: AIStatus = await fetch("/api/ai/status").then(r => r.json());
    setStatus(s);
    setApiKey("");
    addToast("Runtime AI config cleared — env settings apply", "info");
  }

  const needsKey = provider !== "custom";
  const inputCls =
    "w-full bg-slate-950/60 border border-slate-700/70 rounded-xl px-3.5 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 transition";

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-gradient-to-br from-cyan-500/20 to-violet-500/20 border border-cyan-500/30">
          <Cpu className="h-5 w-5 text-cyan-300" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-100">AI Engine</h2>
          <p className="text-xs text-slate-500">
            Power every CastPilot AI feature with Google Gemini, any OpenAI-compatible API, or your own custom endpoint.
          </p>
        </div>
        {status?.configured && (
          <span className="ml-auto flex items-center gap-1.5 text-xs font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-full">
            <Check className="h-3 w-3" /> Active
          </span>
        )}
      </div>

      {/* Active engine card */}
      {status && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4 flex items-center gap-3">
          <FlaskConical className={`h-4 w-4 ${status.configured ? "text-cyan-400" : "text-slate-500"}`} />
          <div className="text-sm flex-1 min-w-0">
            <span className="text-slate-200 font-medium">{status.provider}</span>
            <span className="text-slate-500"> · </span>
            <span className="text-slate-400 font-mono text-xs">{status.model}</span>
            {status.baseUrl && <span className="text-slate-500"> · <span className="font-mono text-xs">{status.baseUrl}</span></span>}
            {status.keyMasked && <span className="text-slate-500"> · key {status.keyMasked}</span>}
          </div>
          <span className="text-[10px] uppercase tracking-wider text-slate-500 border border-slate-700 px-2 py-0.5 rounded-full">
            via {status.source}
          </span>
        </div>
      )}

      {/* Provider selection */}
      <div className="grid grid-cols-3 gap-3">
        {(
          [
            { kind: "gemini", label: "Google Gemini", hint: "Google AI Studio key" },
            { kind: "openai", label: "OpenAI / compatible", hint: "OpenAI, Groq, OpenRouter…" },
            { kind: "custom", label: "Custom endpoint", hint: "Ollama, LM Studio, vLLM…" },
          ] as Array<{ kind: ProviderKind; label: string; hint: string }>
        ).map(p => (
          <button
            key={p.kind}
            onClick={() => setProvider(p.kind)}
            className={`text-left rounded-xl border p-3 transition ${
              provider === p.kind
                ? "border-cyan-500/60 bg-cyan-500/10 ring-1 ring-cyan-500/30"
                : "border-slate-800 bg-slate-900/40 hover:border-slate-700"
            }`}
          >
            <div className="flex items-center gap-2">
              {provider === p.kind ? (
                <Check className="h-3.5 w-3.5 text-cyan-400" />
              ) : (
                <Plug className="h-3.5 w-3.5 text-slate-500" />
              )}
              <span className="text-sm font-medium text-slate-200">{p.label}</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">{p.hint}</p>
          </button>
        ))}
      </div>

      {/* Fields */}
      <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
        <div>
          <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Model</label>
          <input
            className={`${inputCls} mt-1.5`}
            placeholder={provider === "gemini" ? "gemini-3.8-flash" : provider === "openai" ? "gpt-4o-mini" : "local-model"}
            value={model}
            onChange={e => setModel(e.target.value)}
          />
        </div>

        {needsKey && (
          <div>
            <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">API Key</label>
            <div className="relative mt-1.5">
              <input
                className={inputCls}
                type={showKey ? "text" : "password"}
                placeholder="paste key — stored in memory only, never on disk"
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowKey(v => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-300 rounded-lg"
                title={showKey ? "Hide key" : "Show key"}
              >
                {showKey ? <X className="h-4 w-4" /> : <KeyRound className="h-4 w-4" />}
              </button>
            </div>
          </div>
        )}

        {provider === "custom" && (
          <div>
            <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Base URL</label>
            <input
              className={`${inputCls} mt-1.5`}
              placeholder="http://localhost:11434/v1"
              value={baseUrl}
              onChange={e => setBaseUrl(e.target.value)}
            />
            <p className="text-[11px] text-slate-500 mt-1.5">
              OpenAI-compatible /chat/completions endpoint. API key optional for local servers.
            </p>
          </div>
        )}

        <div className="flex items-center gap-3 pt-1">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 disabled:opacity-50 text-slate-950 text-sm font-semibold px-4 py-2.5 rounded-xl transition"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            Save Engine
          </button>
          <button
            onClick={handleTest}
            disabled={testing}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium px-4 py-2.5 rounded-xl border border-slate-700 transition"
          >
            {testing ? <Loader2 className="h-4 w-4 animate-spin" /> : <FlaskConical className="h-4 w-4" />}
            Test Connection
          </button>
          <button
            onClick={handleReset}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-300 text-sm px-3 py-2.5 rounded-xl transition"
            title="Clear runtime overrides and fall back to environment settings"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>

        {testResult && (
          <div
            className={`text-sm rounded-xl border px-3.5 py-2.5 flex items-center gap-2 ${
              testResult.ok
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                : "border-rose-500/40 bg-rose-500/10 text-rose-300"
            }`}
          >
            {testResult.ok ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
            <span>{testResult.detail}</span>
          </div>
        )}
      </div>

      {/* Provider availability */}
      {status?.providers && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Providers available on this server
          </h3>
          <ul className="space-y-2">
            {status.providers.map(p => (
              <li key={p.kind} className="flex items-center gap-2.5 text-sm">
                {p.configured ? (
                  <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                ) : (
                  <X className="h-4 w-4 text-slate-600 shrink-0" />
                )}
                <span className="text-slate-300 font-medium min-w-40">{p.label}</span>
                <span className="text-slate-500 text-xs">{p.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
