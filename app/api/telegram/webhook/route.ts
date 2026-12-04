import { connection } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { runAnalysis } from "@/lib/analyze";
import { rateLimit } from "@/lib/rateLimit";
import { logCheckMetadata } from "@/lib/supabase";
import { botText, formatResultForTelegram, isTelegramConfigured, sendTelegramMessage } from "@/lib/telegram";
import { MAX_TEXT_LENGTH } from "@/lib/validation";
import type { UiLang } from "@/types/analysis";

export const maxDuration = 30;

// per-chat language preference (in-memory; resets on cold start — fine for MVP)
const chatLang = new Map<number, UiLang>();

function safeEqual(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

interface TgUpdate {
  message?: {
    chat?: { id?: number; type?: string };
    from?: { language_code?: string };
    text?: string;
    caption?: string;
  };
}

/** POST /api/telegram/webhook — receives updates that users send to the bot themselves. */
export async function POST(req: Request) {
  if (!isTelegramConfigured()) {
    return Response.json({ ok: false, error: "TELEGRAM_NOT_CONFIGURED" }, { status: 503 });
  }
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (secret) {
    const got = req.headers.get("x-telegram-bot-api-secret-token") ?? "";
    if (!safeEqual(got, secret)) return Response.json({ ok: false }, { status: 401 });
  }

  let update: TgUpdate;
  try {
    update = (await req.json()) as TgUpdate;
  } catch {
    return Response.json({ ok: true }); // ignore garbage, don't make Telegram retry
  }

  const msg = update.message;
  const chatId = msg?.chat?.id;
  if (!msg || typeof chatId !== "number") return Response.json({ ok: true });

  const lang: UiLang = chatLang.get(chatId) ?? (msg.from?.language_code === "ru" ? "ru" : "kk");
  const t = botText(lang);
  const text = (msg.text ?? msg.caption ?? "").trim();

  if (!text) {
    await sendTelegramMessage(chatId, t.noText);
    return Response.json({ ok: true });
  }
  if (text === "/ru" || text === "/kk") {
    const nl: UiLang = text === "/ru" ? "ru" : "kk";
    chatLang.set(chatId, nl);
    await sendTelegramMessage(chatId, botText(nl).switched);
    return Response.json({ ok: true });
  }
  if (text.startsWith("/start")) {
    await sendTelegramMessage(chatId, t.start);
    return Response.json({ ok: true });
  }
  if (text.startsWith("/help")) {
    await sendTelegramMessage(chatId, t.help);
    return Response.json({ ok: true });
  }
  if (text.length > MAX_TEXT_LENGTH) {
    await sendTelegramMessage(chatId, t.tooLong);
    return Response.json({ ok: true });
  }
  if (!rateLimit(`tg:${chatId}`, 8, 60_000).ok) {
    await sendTelegramMessage(chatId, t.rate);
    return Response.json({ ok: true });
  }

  try {
    const res = await runAnalysis(text, "telegram", lang);
    void logCheckMetadata(res, "telegram");
    await sendTelegramMessage(chatId, formatResultForTelegram(res, lang));
  } catch {
    console.error("[telegram] analysis failed");
  }
  return Response.json({ ok: true });
}

export async function GET() {
  await connection(); // always evaluate at request time (env may change per deploy)
  return Response.json({ ok: true, endpoint: "telegram-webhook", configured: isTelegramConfigured() });
}
