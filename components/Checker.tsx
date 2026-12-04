"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/LangProvider";
import { ResultCard } from "@/components/ResultCard";
import { History, type HistoryItem } from "@/components/History";
import { DEMO_EXAMPLES } from "@/lib/i18n";
import { MAX_TEXT_LENGTH } from "@/lib/validation";
import type { AnalyzeError, AnalyzeResponse, Channel } from "@/types/analysis";

const CHANNELS: { id: Channel; icon: string }[] = [
  { id: "sms", icon: "✉️" },
  { id: "whatsapp", icon: "🟢" },
  { id: "telegram", icon: "✈️" },
  { id: "unknown", icon: "❔" },
];

const HISTORY_KEY = "qyraq-history";
const HISTORY_ON_KEY = "qyraq-history-on";

export function Checker() {
  const { t, lang } = useLang();
  const [channel, setChannel] = useState<Channel>("sms");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AnalyzeResponse | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [historyOn, setHistoryOn] = useState(true);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const on = localStorage.getItem(HISTORY_ON_KEY) !== "0";
      const items = on ? (JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]") as HistoryItem[]) : [];
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage once
      setHistoryOn(on);
      setHistory(Array.isArray(items) ? items.slice(0, 10) : []);
    } catch {
      /* corrupted storage → ignore */
    }
  }, []);

  function toggleHistory(v: boolean) {
    setHistoryOn(v);
    localStorage.setItem(HISTORY_ON_KEY, v ? "1" : "0");
    if (!v) {
      localStorage.removeItem(HISTORY_KEY);
      setHistory([]);
    }
  }

  function clearHistory() {
    localStorage.removeItem(HISTORY_KEY);
    setHistory([]);
  }

  function pushHistory(res: AnalyzeResponse) {
    if (!historyOn) return;
    const item: HistoryItem = {
      id: Math.random().toString(36).slice(2),
      at: Date.now(),
      channel: res.channel,
      riskLevel: res.result.riskLevel,
      riskScore: res.result.riskScore,
      summary: res.result.summary,
      scamType: res.result.scamType,
      source: res.source,
    };
    const next = [item, ...history].slice(0, 10);
    setHistory(next);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  }

  async function submit() {
    const trimmed = text.trim();
    if (!trimmed) {
      setError(t.checker.empty);
      return;
    }
    if (trimmed.length > MAX_TEXT_LENGTH) {
      setError(t.checker.tooLong(MAX_TEXT_LENGTH));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed, channel, lang }),
      });
      const json = (await res.json().catch(() => null)) as AnalyzeResponse | AnalyzeError | null;
      if (!json) throw new Error("bad json");
      if (!json.ok) {
        setError(json.message || t.checker.generic);
        return;
      }
      setData(json);
      pushHistory(json);
      requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch {
      setError(t.checker.network);
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setData(null);
    setText("");
    setError(null);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function pickExample(kind: keyof typeof DEMO_EXAMPLES) {
    setText(DEMO_EXAMPLES[kind].text);
    setChannel(DEMO_EXAMPLES[kind].channel);
    setError(null);
  }

  const over = text.length > MAX_TEXT_LENGTH;

  return (
    <div ref={topRef} className="scroll-mt-24 grid gap-6 lg:grid-cols-[1fr_340px]">
      <div>
        {data ? (
          <ResultCard data={data} onReset={reset} />
        ) : (
          <div className="rounded-3xl bg-white p-5 shadow-card sm:p-7">
            <h2 className="text-xl font-bold text-navy-900">{t.checker.title}</h2>

            <p className="mt-4 text-sm font-medium text-slate-600">{t.checker.channelLabel}</p>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup">
              {CHANNELS.map((c) => (
                <button
                  key={c.id}
                  role="radio"
                  aria-checked={channel === c.id}
                  onClick={() => setChannel(c.id)}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                    channel === c.id
                      ? "border-brand-blue bg-brand-blue/10 text-brand-blue"
                      : "border-slate-200 text-slate-600 hover:border-slate-300"
                  }`}
                >
                  <span aria-hidden>{c.icon}</span>
                  {t.checker.channel[c.id]}
                </button>
              ))}
            </div>

            <div className="relative mt-4">
              <textarea
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={t.checker.placeholder}
                rows={7}
                maxLength={MAX_TEXT_LENGTH + 500}
                className={`w-full resize-y rounded-2xl border bg-slate-50 p-4 pb-8 text-[15px] leading-relaxed text-navy-900 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-4 ${
                  over ? "border-risk-high focus:ring-risk-high/20" : "border-slate-200 focus:border-brand-blue focus:ring-brand-blue/15"
                }`}
                aria-label={t.checker.placeholder}
              />
              <span className={`absolute bottom-3 right-4 text-xs tabular-nums ${over ? "text-risk-high" : "text-slate-400"}`}>
                {text.length}/{MAX_TEXT_LENGTH}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500">{t.checker.examples}</span>
              <button onClick={() => pickExample("high")} className="chip border-risk-high/30 text-risk-high">
                {t.checker.exHigh}
              </button>
              <button onClick={() => pickExample("suspicious")} className="chip border-risk-warn/40 text-amber-700">
                {t.checker.exSusp}
              </button>
              <button onClick={() => pickExample("safe")} className="chip border-risk-safe/30 text-risk-safe">
                {t.checker.exSafe}
              </button>
              {text && (
                <button onClick={() => setText("")} className="ml-auto text-slate-400 underline hover:text-slate-600">
                  {t.checker.clear}
                </button>
              )}
            </div>

            {error && (
              <p role="alert" className="mt-4 rounded-xl bg-risk-high/10 p-3 text-sm text-risk-high">
                {error}
              </p>
            )}

            <button onClick={submit} disabled={loading || over} className="btn-primary mt-5 w-full text-base">
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  {t.checker.loading}
                </>
              ) : (
                <>✦ {t.checker.button}</>
              )}
            </button>

            <p className="mt-4 flex gap-2 text-xs leading-relaxed text-slate-500">
              <span aria-hidden>🔒</span>
              {t.checker.privacyNote}
            </p>
          </div>
        )}
      </div>

      <aside className="space-y-6">
        <History items={history} enabled={historyOn} onToggle={toggleHistory} onClear={clearHistory} />
        <section className="rounded-3xl bg-gradient-to-br from-brand-blue/10 to-brand-green/10 p-6">
          <h3 className="font-bold text-navy-900">💡 {t.tips.title}</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            {t.tips.items.map((x) => (
              <li key={x} className="flex gap-2">
                <span className="text-brand-green">•</span>
                {x}
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </div>
  );
}
