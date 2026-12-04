import type { AnalyzeResponse } from "@/types/analysis";

/**
 * OPTIONAL anonymous statistics in Supabase (REST, no extra dependency).
 * Only metadata is stored — never the message text.
 * Table (SQL in README):
 *   create table checks (id bigint generated always as identity primary key,
 *     created_at timestamptz default now(), channel text, source text,
 *     risk_level text, risk_score int, scam_type text, msg_language text);
 */
export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY));
}

export async function logCheckMetadata(res: AnalyzeResponse, origin: "web" | "telegram" | "whatsapp" | "android") {
  if (!isSupabaseConfigured()) return;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY!;
  try {
    await fetch(`${process.env.SUPABASE_URL!.replace(/\/$/, "")}/rest/v1/checks`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({
        channel: `${origin}:${res.channel}`,
        source: res.source,
        risk_level: res.result.riskLevel,
        risk_score: res.result.riskScore,
        scam_type: res.result.scamType.slice(0, 120),
        msg_language: res.result.language,
      }),
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    // statistics are optional; never break the main flow
  }
}
