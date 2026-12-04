export type RiskLevel = "safe" | "suspicious" | "high";
export type Channel = "sms" | "whatsapp" | "telegram" | "unknown";
export type UiLang = "kk" | "ru";
export type Confidence = "low" | "medium" | "high";

/** Structured analysis result returned by /api/analyze (always validated on the server). */
export interface AnalysisResult {
  riskLevel: RiskLevel;
  riskScore: number; // 0–100, model estimate, NOT a statistical probability
  language: "kk" | "ru" | "other";
  summary: string;
  explanation: string;
  warningSigns: string[];
  scamType: string;
  recommendedActions: string[];
  shouldBlock: boolean;
  confidence: Confidence;
}

/** Where the result came from. "gemini" = real AI analysis. Everything else is clearly labeled in UI. */
export type ResultSource = "gemini" | "demo" | "fallback";

export interface AnalyzeResponse {
  ok: true;
  source: ResultSource;
  model?: string;
  channel: Channel;
  result: AnalysisResult;
  notice?: string;
}

export interface AnalyzeError {
  ok: false;
  error: string; // machine code, e.g. "EMPTY_TEXT"
  message: string; // human readable (localized)
}
