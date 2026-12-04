"use client";

import { useLang } from "@/components/LangProvider";
import type { Channel, ResultSource, RiskLevel } from "@/types/analysis";

export interface HistoryItem {
  id: string;
  at: number;
  channel: Channel;
  riskLevel: RiskLevel;
  riskScore: number;
  summary: string;
  scamType: string;
  source: ResultSource;
}

const DOT: Record<RiskLevel, string> = { high: "bg-risk-high", suspicious: "bg-risk-warn", safe: "bg-risk-safe" };

export function History({
  items,
  enabled,
  onToggle,
  onClear,
}: {
  items: HistoryItem[];
  enabled: boolean;
  onToggle: (v: boolean) => void;
  onClear: () => void;
}) {
  const { t, lang } = useLang();
  return (
    <section className="rounded-3xl bg-white p-6 shadow-card">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold text-navy-900">🕘 {t.history.title}</h3>
        {items.length > 0 && (
          <button onClick={onClear} className="text-xs text-slate-500 underline hover:text-risk-high">
            {t.history.clear}
          </button>
        )}
      </div>
      <label className="mt-3 flex cursor-pointer items-start gap-2 text-sm text-slate-600">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => onToggle(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-brand-blue"
        />
        <span>
          {t.history.save}
          <span className="block text-xs text-slate-400">{t.history.saveNote}</span>
        </span>
      </label>
      <ul className="mt-4 space-y-2">
        {items.length === 0 && <li className="text-sm text-slate-400">{t.history.empty}</li>}
        {items.map((h) => (
          <li key={h.id} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${DOT[h.riskLevel]}`} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-navy-900">{h.summary}</p>
              <p className="text-xs text-slate-500">
                {t.checker.channel[h.channel]} · {t.result.level[h.riskLevel]} · {h.riskScore}/100
                {h.source !== "gemini" ? " · demo" : ""} ·{" "}
                {new Date(h.at).toLocaleString(lang === "ru" ? "ru-RU" : "kk-KZ", {
                  day: "2-digit",
                  month: "2-digit",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
