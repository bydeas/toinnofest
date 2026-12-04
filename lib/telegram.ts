import type { AnalyzeResponse, UiLang } from "@/types/analysis";

export function isTelegramConfigured(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN);
}

export async function sendTelegramMessage(chatId: number, text: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return false;
  try {
    // plain text (no parse_mode) → user text can never inject markup
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: text.slice(0, 4000), disable_web_page_preview: true }),
      signal: AbortSignal.timeout(8000),
    });
    return r.ok;
  } catch {
    console.error("[telegram] sendMessage failed");
    return false;
  }
}

const ICON = { high: "🔴", suspicious: "🟡", safe: "🟢" } as const;

const L = {
  kk: {
    level: { high: "Жоғары қауіп", suspicious: "Күмәнді", safe: "Қауіп белгілері табылмады" },
    score: "Қауіп бағасы",
    why: "Неге?",
    signs: "Табылған белгілер",
    type: "Алаяқтық түрі",
    todo: "Не істеу керек?",
    scoreNote: "Баға — AI моделінің болжамы, ресми статистика емес.",
    demo: "⚠️ Демо/жергілікті ережелер нәтижесі — Gemini AI талдауы емес.",
    start:
      "Сәлем! Мен QYRAQ AI 🛡️\nКүмәнді байқаймын. Сені қорғаймын.\n\nКүмәнді SMS, WhatsApp немесе Telegram хабарламасының мәтінін маған жіберіңіз (немесе forward жасаңыз) — мен оны тексеремін.\n\n🔒 Мәтін тек талдау үшін Gemini API-ге жіберіледі және ботта сақталмайды.\n\n/ru — на русском\n/help — көмек",
    help: "Хабарламаның мәтінін жіберіңіз. Мен қауіп деңгейін, белгілерін және не істеу керегін айтамын.\n/ru — переключить на русский\n/kk — қазақ тілі",
    noText: "Тек мәтінді хабарламаларды тексере аламын. Мәтінді көшіріп жіберіңіз.",
    tooLong: "Мәтін тым ұзын (ең көбі 3000 таңба).",
    rate: "Тым көп сұрау. Бір минуттан кейін қайталаңыз.",
    switched: "Тіл: қазақша 🇰🇿",
  },
  ru: {
    level: { high: "Высокий риск", suspicious: "Подозрительно", safe: "Признаков угрозы не найдено" },
    score: "Оценка риска",
    why: "Почему?",
    signs: "Найденные признаки",
    type: "Тип мошенничества",
    todo: "Что делать?",
    scoreNote: "Оценка — прогноз AI-модели, а не официальная статистика.",
    demo: "⚠️ Результат демо/локальных правил — не анализ Gemini AI.",
    start:
      "Здравствуйте! Я QYRAQ AI 🛡️\nЗамечаю подозрительное. Защищаю вас.\n\nОтправьте мне текст подозрительного SMS, WhatsApp или Telegram сообщения (или перешлите его) — я его проверю.\n\n🔒 Текст отправляется в Gemini API только для анализа и не сохраняется ботом.\n\n/kk — қазақша\n/help — помощь",
    help: "Пришлите текст сообщения. Я скажу уровень риска, признаки и что делать.\n/kk — қазақ тіліне ауысу\n/ru — русский",
    noText: "Я могу проверять только текстовые сообщения. Скопируйте и отправьте текст.",
    tooLong: "Текст слишком длинный (максимум 3000 символов).",
    rate: "Слишком много запросов. Повторите через минуту.",
    switched: "Язык: русский 🇷🇺",
  },
};

export function botText(lang: UiLang) {
  return L[lang];
}

export function formatResultForTelegram(res: AnalyzeResponse, lang: UiLang): string {
  const t = L[lang];
  const r = res.result;
  const lines = [
    `${ICON[r.riskLevel]} ${t.level[r.riskLevel]} — ${t.score}: ${r.riskScore}/100`,
    "",
    r.summary,
    "",
    `❓ ${t.why}`,
    r.explanation,
  ];
  if (r.warningSigns.length) lines.push("", `🚩 ${t.signs}:`, ...r.warningSigns.map((s) => `• ${s}`));
  lines.push("", `🏷 ${t.type}: ${r.scamType}`);
  if (r.recommendedActions.length) lines.push("", `✅ ${t.todo}`, ...r.recommendedActions.map((s) => `• ${s}`));
  lines.push("", `ℹ️ ${t.scoreNote}`);
  if (res.source !== "gemini") lines.push(t.demo);
  lines.push("", "QYRAQ AI — Күмәнді байқайды. Сені қорғайды.");
  return lines.join("\n");
}
