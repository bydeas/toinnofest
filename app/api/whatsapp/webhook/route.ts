/**
 * Placeholder for a FUTURE WhatsApp Business Platform (Cloud API) integration.
 *
 * How it would work (official, consent-based):
 *  - A business number "QYRAQ AI" is registered in WhatsApp Business Platform.
 *  - A user FORWARDS a suspicious message to that number by themselves.
 *  - Meta calls this webhook → we analyze the text → reply via the Cloud API.
 *
 * QYRAQ AI does NOT and will NOT read personal WhatsApp chats.
 * Currently it only answers the verification handshake and acknowledges events without processing them.
 */

export async function GET(req: Request) {
  const url = new URL(req.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  const expected = process.env.WHATSAPP_VERIFY_TOKEN;
  if (mode === "subscribe" && expected && token === expected && challenge && /^[\w-]{1,128}$/.test(challenge)) {
    return new Response(challenge, { status: 200, headers: { "Content-Type": "text/plain" } });
  }
  return Response.json({ ok: false, status: "placeholder", message: "WhatsApp Business integration is not enabled yet." }, { status: 403 });
}

export async function POST(req: Request) {
  // Acknowledge quickly; payload is intentionally not stored or logged (privacy).
  try {
    await req.text();
  } catch {
    /* ignore */
  }
  return Response.json({ ok: true, status: "placeholder", processed: false });
}
