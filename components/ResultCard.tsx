"use client";

import { useState } from "react";
import { useLang } from "@/components/LangProvider";
import type { AnalyzeResponse, RiskLevel } from "@/types/analysis";

const STYLE: Record<RiskLevel, { ring: string; bg: string; text: string; bar: string; icon: string }> = {
  high: { ring: "ring-risk-high/40", bg: "bg-risk-high/10", text: "text-risk-high", bar: "bg-risk-high", icon: "⛔" },
  suspicious: { ring: "ring-risk-warn/50", bg: "bg-risk-warn/10", text: "text-amber-600", bar: "bg-risk-warn", icon: "⚠️" },
  safe: { ring: "ring-risk-safe/40", bg: "bg-risk-safe/10", text: "text-risk-safe", bar: "bg-risk-safe", icon: "✅" },
};

export function ResultCard({ data, onReset }: { data: AnalyzeResponse; onReset: () => void }) {
  const { t } = useLang();
  const r = data.result;
  const s = STYLE[r.riskLevel];
  const [copied, setCopied] = useState(false);

  const srcLabel = data.source === "gemini" ? t.result.srcGemini : data.source === "demo" ? t.result.srcDemo : t.result.srcFallback;

  async function copy() {
    const txt = [
      `QYRAQ AI — ${t.result.level[r.riskLevel]} (${r.riskScore}/100)`,
      r.summary,
      ...r.warningSigns.map((x) => `• ${x}`),
      `${t.result.todo}`,
      ...r.recommendedActions.map((x) => `• ${x}`),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard not available */
    }
  }

  return (
    <div className="animate-rise space-y-4" aria-live="polite">
      {/* main verdict card */}
      <div className={`rounded-3xl bg-white p-6 shadow-card ring-2 ${s.ring}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              data.source === "gemini" ? "bg-brand-blue/10 text-brand-blue" : "bg-amber-100 text-amber-800"
            }`}
          >
            {data.source === "gemini" ? "✦" : "◇"} {srcLabel}
          </span>
          <span className="text-xs text-slate-500">
            {t.result.confidence}: {t.result.conf[r.confidence]} · {t.result.msgLang}: {t.result.lang[r.language]}
          </span>
        </div>

        <div className="mt-5 flex items-start gap-4">
          <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-3xl ${s.bg}`}>{s.icon}</div>
          <div className="min-w-0">
            <h3 className={`text-2xl font-extrabold ${s.text}`}>{t.result.level[r.riskLevel]}</h3>
            <p className="mt-1 text-slate-700">{r.summary}</p>
          </div>
        </div>

        <div className="mt-6">
          <div className="flex items-end justify-between">
            <span className="text-sm font-medium text-slate-600">{t.result.score}</span>
            <span className={`text-3xl font-extrabold tabular-nums ${s.text}`}>
              {r.riskScore}
              <span className="text-base font-semibold text-slate-400">/100</span>
            </span>
          </div>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100">
            <div className={`h-full rounded-full ${s.bar} animate-grow`} style={{ width: `${Math.max(r.riskScore, 3)}%` }} />
          </div>
          <p className="mt-2 text-xs text-slate-500">ⓘ {t.result.scoreNote}</p>
        </div>

        {data.notice && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{data.notice}</p>}
        {r.shouldBlock && (
          <p className="mt-3 rounded-xl bg-risk-high/10 p-3 text-sm font-medium text-risk-high">🚫 {t.result.block}</p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-3xl bg-white p-6 shadow-card">
          <h4 className="font-bold text-navy-900">{r.riskLevel === "safe" ? t.result.why : t.result.whySusp}</h4>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">{r.explanation}</p>
          <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm">
            <span className="text-slate-500">{t.result.type}: </span>
            <span className="font-semibold text-navy-900">{r.scamType}</span>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-card">
          <h4 className="font-bold text-navy-900">🚩 {t.result.signs}</h4>
          {r.warningSigns.length ? (
            <ul className="mt-3 space-y-2">
              {r.warningSigns.map((w, i) => (
                <li key={i} className="flex gap-2 text-sm text-slate-700">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${s.bar}`} />
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-slate-500">{t.result.noSigns}</p>
          )}
        </section>
      </div>

      <section className="rounded-3xl bg-navy-900 p-6 text-white shadow-card">
        <h4 className="font-bold">✅ {t.result.todo}</h4>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {r.recommendedActions.map((a, i) => (
            <li key={i} className="flex gap-2 rounded-xl bg-white/5 p-3 text-sm text-slate-200">
              <span className="font-bold text-brand-green">{i + 1}.</span>
              <span>{a}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-slate-400">{t.result.honest}</p>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button onClick={onReset} className="btn-primary flex-1">
          ↻ {t.result.newCheck}
        </button>
        <button onClick={copy} className="btn-ghost">
          {copied ? t.result.copied : t.result.copy}
        </button>
      </div>
    </div>
  );
}
