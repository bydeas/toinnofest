import { runAnalysis } from "@/lib/analyze";
import { errorJson } from "@/lib/errors";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { logCheckMetadata } from "@/lib/supabase";
import { validateAnalyzeInput } from "@/lib/validation";

export const maxDuration = 30;

/**
 * POST /api/analyze
 * body: { text: string, channel?: "sms"|"whatsapp"|"telegram"|"unknown", lang?: "kk"|"ru", source?: "web"|"android" }
 * Also intended as the API for a future Android SMS companion app (user-initiated, with consent).
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    const raw = await req.text();
    if (raw.length > 20_000) return errorJson("TOO_LONG", "kk", 413);
    body = JSON.parse(raw);
  } catch {
    return errorJson("INVALID_BODY", "kk", 400);
  }
  const lang = (body as { lang?: string })?.lang === "ru" ? "ru" : "kk";

  const rl = rateLimit(`analyze:${clientIp(req)}`, 12, 60_000);
  if (!rl.ok) return errorJson("RATE_LIMIT", lang, 429, { "Retry-After": String(rl.retryAfter) });

  const input = validateAnalyzeInput(body);
  if (!input.ok) return errorJson(input.error, lang, 400);

  try {
    const res = await runAnalysis(input.text, input.channel, input.lang);
    const origin = (body as { source?: string }).source === "android" ? "android" : "web";
    void logCheckMetadata(res, origin);
    return Response.json(res, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return errorJson("SERVER_ERROR", lang, 500);
  }
}
