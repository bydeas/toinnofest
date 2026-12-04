import type { AnalysisResult, Channel, Confidence, RiskLevel, UiLang } from "@/types/analysis";

export const MAX_TEXT_LENGTH = 3000;
export const MIN_TEXT_LENGTH = 3;

const CHANNELS: Channel[] = ["sms", "whatsapp", "telegram", "unknown"];

export type InputCheck =
  | { ok: true; text: string; channel: Channel; lang: UiLang }
  | { ok: false; error: "INVALID_BODY" | "EMPTY_TEXT" | "TOO_SHORT" | "TOO_LONG" };

/** Validates the untrusted body of POST /api/analyze. */
export function validateAnalyzeInput(body: unknown): InputCheck {
  if (!body || typeof body !== "object") return { ok: false, error: "INVALID_BODY" };
  const b = body as Record<string, unknown>;
  if (typeof b.text !== "string") return { ok: false, error: "EMPTY_TEXT" };
  // strip control chars except newlines/tabs, normalize whitespace at edges
  const text = b.text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
  if (text.length === 0) return { ok: false, error: "EMPTY_TEXT" };
  if (text.length < MIN_TEXT_LENGTH) return { ok: false, error: "TOO_SHORT" };
  if (text.length > MAX_TEXT_LENGTH) return { ok: false, error: "TOO_LONG" };
  const channel = CHANNELS.includes(b.channel as Channel) ? (b.channel as Channel) : "unknown";
  const lang: UiLang = b.lang === "ru" ? "ru" : "kk";
  return { ok: true, text, channel, lang };
}

function str(v: unknown, max: number, fallback = ""): string {
  if (typeof v !== "string") return fallback;
  const s = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
  return s.length > max ? s.slice(0, max - 1) + "…" : s || fallback;
}

function strArr(v: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(v)) return [];
  return v
    .map((x) => str(x, maxLen))
    .filter((x) => x.length > 0)
    .slice(0, maxItems);
}

/**
 * Never trust model output: parse + validate + clamp.
 * Returns null if the payload is not usable → caller uses a safe fallback.
 */
export function sanitizeModelResult(raw: unknown): AnalysisResult | null {
  let obj: unknown = raw;
  if (typeof raw === "string") {
    const cleaned = raw.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    try {
      obj = JSON.parse(cleaned);
    } catch {
      return null;
    }
  }
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return null;
  const o = obj as Record<string, unknown>;

  const levels: RiskLevel[] = ["safe", "suspicious", "high"];
  if (!levels.includes(o.riskLevel as RiskLevel)) return null;
  const riskLevel = o.riskLevel as RiskLevel;

  let score = typeof o.riskScore === "number" ? o.riskScore : Number(o.riskScore);
  if (!Number.isFinite(score)) score = riskLevel === "high" ? 85 : riskLevel === "suspicious" ? 50 : 10;
  score = Math.round(Math.min(100, Math.max(0, score)));
  // keep score consistent with the level so the UI never contradicts itself
  if (riskLevel === "high") score = Math.max(score, 70);
  if (riskLevel === "suspicious") score = Math.min(Math.max(score, 35), 69);
  if (riskLevel === "safe") score = Math.min(score, 34);

  const summary = str(o.summary, 400);
  const explanation = str(o.explanation, 1500);
  if (!summary && !explanation) return null;

  const confidences: Confidence[] = ["low", "medium", "high"];
  const language = o.language === "kk" || o.language === "ru" ? o.language : "other";

  return {
    riskLevel,
    riskScore: score,
    language,
    summary: summary || explanation.slice(0, 200),
    explanation: explanation || summary,
    warningSigns: strArr(o.warningSigns, 8, 220),
    scamType: str(o.scamType, 120, "—"),
    recommendedActions: strArr(o.recommendedActions, 8, 220),
    shouldBlock: o.shouldBlock === true,
    confidence: confidences.includes(o.confidence as Confidence) ? (o.confidence as Confidence) : "medium",
  };
}

export function detectLanguage(text: string): "kk" | "ru" | "other" {
  if (/[әғқңөұүһіӘҒҚҢӨҰҮҺІ]/.test(text)) return "kk";
  if (/[а-яё]/i.test(text)) return "ru";
  return "other";
}
