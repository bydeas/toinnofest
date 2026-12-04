import type { UiLang } from "@/types/analysis";
import { MAX_TEXT_LENGTH } from "@/lib/validation";

export const ERROR_MESSAGES: Record<string, Record<UiLang, string>> = {
  INVALID_BODY: { kk: "Сұрау форматы дұрыс емес.", ru: "Неверный формат запроса." },
  EMPTY_TEXT: { kk: "Тексеру үшін хабарлама мәтінін енгізіңіз.", ru: "Введите текст сообщения для проверки." },
  TOO_SHORT: { kk: "Мәтін тым қысқа.", ru: "Текст слишком короткий." },
  TOO_LONG: {
    kk: `Мәтін тым ұзын. Ең көбі ${MAX_TEXT_LENGTH} таңба.`,
    ru: `Текст слишком длинный. Максимум ${MAX_TEXT_LENGTH} символов.`,
  },
  RATE_LIMIT: { kk: "Тым көп сұрау. Біраз күтіп, қайталаңыз.", ru: "Слишком много запросов. Подождите немного." },
  SERVER_ERROR: { kk: "Сервер қатесі. Кейінірек қайталаңыз.", ru: "Ошибка сервера. Попробуйте позже." },
};

export function errorJson(code: string, lang: UiLang, status: number, headers?: HeadersInit) {
  const m = ERROR_MESSAGES[code] ?? ERROR_MESSAGES.SERVER_ERROR;
  return Response.json({ ok: false, error: code, message: m[lang] }, { status, headers });
}
