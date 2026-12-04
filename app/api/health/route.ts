import { connection } from "next/server";
import { geminiModel, isGeminiConfigured } from "@/lib/gemini";
import { isSupabaseConfigured } from "@/lib/supabase";
import { isTelegramConfigured } from "@/lib/telegram";


/** GET /api/health — shows which integrations are configured (never exposes secrets). */
export async function GET() {
  await connection(); // always evaluate at request time (env may change per deploy)
  const gemini = isGeminiConfigured();
  return Response.json(
    {
      status: "ok",
      app: "QYRAQ AI",
      mode: gemini ? "live" : "demo",
      gemini: { configured: gemini, model: gemini ? geminiModel() : null },
      telegram: { configured: isTelegramConfigured(), webhookSecret: Boolean(process.env.TELEGRAM_WEBHOOK_SECRET) },
      whatsapp: { status: "placeholder" },
      supabase: { configured: isSupabaseConfigured() },
      time: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
