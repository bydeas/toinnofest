import type { AnalyzeResponse, Channel, UiLang } from "@/types/analysis";
import { analyzeWithGemini, GeminiError, isGeminiConfigured } from "@/lib/gemini";
import { analyzeWithRules } from "@/lib/heuristics";

const NOTICES = {
  demo: {
    kk: "Демо режимі: Gemini API кілті қосылмаған. Нәтиже жергілікті ережелермен есептелді, бұл AI талдауы емес.",
    ru: "Демо-режим: ключ Gemini API не подключён. Результат рассчитан локальными правилами, это не анализ AI.",
  },
  fallback: {
    kk: "Gemini қазір қолжетімсіз, сондықтан нәтиже жергілікті ережелермен алдын ала есептелді. Кейінірек қайта тексеріңіз.",
    ru: "Gemini сейчас недоступен, поэтому результат рассчитан локальными правилами. Попробуйте позже ещё раз.",
  },
};

/** Single entry point used by the website, Telegram bot and future integrations. */
export async function runAnalysis(text: string, channel: Channel, lang: UiLang): Promise<AnalyzeResponse> {
  if (!isGeminiConfigured()) {
    return { ok: true, source: "demo", channel, result: analyzeWithRules(text, lang), notice: NOTICES.demo[lang] };
  }
  try {
    const { result, model } = await analyzeWithGemini(text, channel, lang);
    return { ok: true, source: "gemini", model, channel, result };
  } catch (err) {
    const code = err instanceof GeminiError ? err.code : "API_ERROR";
    return {
      ok: true,
      source: "fallback",
      channel,
      result: analyzeWithRules(text, lang),
      notice: `${NOTICES.fallback[lang]} (${code})`,
    };
  }
}
