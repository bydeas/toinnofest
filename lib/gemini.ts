import { GoogleGenAI } from "@google/genai";
import type { AnalysisResult, Channel, UiLang } from "@/types/analysis";
import { buildUserPrompt, RESPONSE_JSON_SCHEMA, SYSTEM_PROMPT } from "@/lib/prompt";
import { sanitizeModelResult } from "@/lib/validation";

// Server-only module: the API key never reaches the browser.
export const DEFAULT_MODEL = "gemini-3.8-flash";
const BACKUP_MODEL = "gemini-flash-latest";
const TIMEOUT_MS = 25_000;

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 10);
}

export function geminiModel(): string {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
}

export class GeminiError extends Error {
  constructor(public code: "NO_KEY" | "TIMEOUT" | "API_ERROR" | "BAD_OUTPUT", message: string) {
    super(message);
  }
}

let client: GoogleGenAI | null = null;
function getClient(): GoogleGenAI {
  if (!isGeminiConfigured()) throw new GeminiError("NO_KEY", "Gemini API key is not configured");
  if (!client) client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  return client;
}

async function callModel(model: string, text: string, channel: Channel, lang: UiLang): Promise<string> {
  const ai = getClient();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await ai.models.generateContent({
      model,
      contents: buildUserPrompt(text, channel, lang),
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseJsonSchema: RESPONSE_JSON_SCHEMA,
        temperature: 0.2,
        maxOutputTokens: 2048,
        abortSignal: controller.signal,
      },
    });
    return res.text ?? "";
  } finally {
    clearTimeout(timer);
  }
}

/** Analyze a message with Gemini. Throws GeminiError; never returns unvalidated data. */
export async function analyzeWithGemini(
  text: string,
  channel: Channel,
  lang: UiLang,
): Promise<{ result: AnalysisResult; model: string }> {
  const primary = geminiModel();
  const models = primary === BACKUP_MODEL ? [primary] : [primary, BACKUP_MODEL];
  let lastErr: unknown = null;

  for (const model of models) {
    try {
      const raw = await callModel(model, text, channel, lang);
      const result = sanitizeModelResult(raw);
      if (!result) throw new GeminiError("BAD_OUTPUT", "Model returned invalid JSON");
      return { result, model };
    } catch (err) {
      lastErr = err;
      if (err instanceof GeminiError && err.code === "NO_KEY") throw err;
      const msg = err instanceof Error ? err.message : String(err);
      // only try the backup model when the configured model is missing/unsupported
      const modelProblem = /not found|404|not supported|unknown model/i.test(msg);
      if (!modelProblem) break;
    }
  }

  const msg = lastErr instanceof Error ? lastErr.message : String(lastErr);
  // log only a short error class, never the key or the user's message
  console.error("[gemini] analysis failed:", msg.slice(0, 200).replace(/key=[^&\s]+/gi, "key=***"));
  if (lastErr instanceof GeminiError) throw lastErr;
  if (/abort/i.test(msg)) throw new GeminiError("TIMEOUT", "Gemini timeout");
  throw new GeminiError("API_ERROR", "Gemini API error");
}
