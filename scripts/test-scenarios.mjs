// Usage: node scripts/test-scenarios.mjs [baseUrl]   (default http://localhost:3000)
const BASE = process.argv[2] || "http://localhost:3000";

const cases = [
  { name: "1. Қазақша күмәнді SMS", body: { channel: "sms", lang: "kk", text: "Құрметті клиент! Сіздің атыңызға 500 000 теңге ұтыс шықты. Алу үшін 24 сағат ішінде комиссия 5000 теңге аударыңыз: bit.ly/utys-kz" }, expect: (r) => r.result?.riskLevel !== "safe" },
  { name: "2. Орысша банк атынан жалған хабарлама", body: { channel: "sms", lang: "ru", text: "Halyk Bank: по вашей карте зафиксирована подозрительная операция. Срочно позвоните в службу безопасности и переведите средства на безопасный счёт." }, expect: (r) => r.result?.riskLevel !== "safe" },
  { name: "3. OTP код сұрау", body: { channel: "whatsapp", lang: "kk", text: "Здравствуйте, это Kaspi. Вам пришёл SMS-код, назовите код из SMS для отмены операции." }, expect: (r) => r.result?.riskLevel === "high" },
  { name: "4. Жалған ұтыс", body: { channel: "telegram", lang: "ru", text: "Поздравляем! Вы выиграли iPhone 17 в розыгрыше. Оплатите доставку 2990 тенге по ссылке prize-kz.top" }, expect: (r) => r.result?.riskLevel !== "safe" },
  { name: "5. Қалыпты қауіпсіз хабарлама", body: { channel: "sms", lang: "kk", text: "Сәлем! Ертең сағат 10-да сабақта кездесеміз, кітапты ұмытпа." }, expect: (r) => r.result?.riskLevel === "safe" },
  { name: "6. Бос мәтін", body: { channel: "sms", lang: "kk", text: "   " }, status: 400, expect: (r) => r.error === "EMPTY_TEXT" },
  { name: "7. Өте ұзын мәтін", body: { channel: "sms", lang: "ru", text: "а".repeat(3500) }, status: 400, expect: (r) => r.error === "TOO_LONG" },
  { name: "8. Бұзылған JSON", raw: "{not json", status: 400, expect: (r) => r.error === "INVALID_BODY" },
];

let pass = 0;
for (const c of cases) {
  const res = await fetch(`${BASE}/api/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: c.raw ?? JSON.stringify(c.body),
  });
  const json = await res.json().catch(() => ({}));
  const ok = (c.status ? res.status === c.status : res.ok) && c.expect(json);
  if (ok) pass++;
  console.log(`${ok ? "✅" : "❌"} ${c.name} → HTTP ${res.status}`, json.ok ? `${json.source} · ${json.result.riskLevel} ${json.result.riskScore}` : json.error);
}
const h = await (await fetch(`${BASE}/api/health`)).json();
console.log("health:", JSON.stringify(h));
const tg = await fetch(`${BASE}/api/telegram/webhook`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: { chat: { id: 1 }, text: "test" } }) });
console.log(`telegram webhook (token missing → 503 expected when not configured): HTTP ${tg.status}`);
console.log(`\n${pass}/${cases.length} passed`);
process.exit(pass === cases.length ? 0 : 1);
