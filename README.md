# QYRAQ AI 🛡️ — «Күмәнді байқайды. Сені қорғайды.»

AI-помощник, который распознаёт мошеннические SMS, WhatsApp и Telegram сообщения на **казахском и русском** языках.
INNOFEST QYZYLORDA 2026 · AI Software · направление «Заң мен тәртіп».

Пользователь вставляет подозрительное сообщение → сервер отправляет его в **Google Gemini** → модель возвращает структурированный JSON → сервер **проверяет** JSON → сайт показывает уровень риска (0–100), признаки, тип мошенничества и что делать.

---

## 🚀 Быстрый старт (локально, 2 минуты)

Нужен Node.js 20+ (`node -v`).

```bash
npm install
cp .env.example .env.local     # впишите GEMINI_API_KEY (без ключа работает демо-режим)
npm run dev                    # http://localhost:3000
```

Проверка сборки и типов: `npm run build` (TypeScript ошибок нет).
Автотест 8 сценариев: запустите сервер и `node scripts/test-scenarios.mjs http://localhost:3000`.

## 🌐 Деплой на Vercel (обязательно для жюри — нужен публичный URL)

1. Залейте папку в GitHub (приватный репозиторий подойдёт) **или** выполните `npx vercel` в папке проекта.
2. На vercel.com → **Add New → Project** → выберите репозиторий → Framework: Next.js (определится сам).
3. **Settings → Environment Variables**: добавьте `GEMINI_API_KEY` (и при желании остальные из `.env.example`). Нажмите **Redeploy**.
4. Откройте `https://<ваш-проект>.vercel.app/api/health` — должно быть `"mode":"live"`.
5. Проверьте сайт в режиме инкогнито и с телефона.

> Ключи вводятся только в Vercel / `.env.local`. Никогда не коммитьте `.env.local`.

## ✈️ Telegram-бот (необязательно, ~5 минут)

1. В Telegram откройте **@BotFather** → `/newbot` → получите токен.
2. В Vercel добавьте `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET` (любая строка, напр. `qyraq_2026_secret`), `NEXT_PUBLIC_TELEGRAM_BOT_USERNAME`. Redeploy.
3. Подключите webhook (один раз, в терминале):
```bash
curl "https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://<ваш-проект>.vercel.app/api/telegram/webhook&secret_token=<TELEGRAM_WEBHOOK_SECRET>"
```
4. Напишите боту `/start`, затем перешлите ему подозрительное сообщение. Команды: `/kk`, `/ru`, `/help`.

## 🗄 Supabase (необязательно)

Сохраняются **только анонимные метаданные** (канал, уровень риска, тип), текст сообщений — никогда.
```sql
create table checks (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  channel text, source text, risk_level text, risk_score int, scam_type text, msg_language text
);
```
Без Supabase всё работает. История «Соңғы тексерулер» хранится в браузере пользователя (localStorage) без текста.

---

## 🧱 Архитектура

```
app/
  page.tsx                    главная (hero, каналы, проверка, как работает)
  about/ privacy/ disclaimer/ страницы (kk/ru)
  manifest.ts, icon.svg       PWA
  api/analyze/route.ts        POST — анализ сообщения (сайт + будущий Android-клиент)
  api/telegram/webhook/       POST — Telegram бот
  api/whatsapp/webhook/       GET/POST — безопасный placeholder WhatsApp Business
  api/health/route.ts         GET — статус интеграций (без секретов)
components/                   Checker, ResultCard, History, Header, Footer, Logo, LangProvider…
lib/
  gemini.ts                   вызов Gemini (@google/genai), JSON-схема, таймаут, запасная модель
  prompt.ts                   системный промпт + JSON schema
  validation.ts               проверка входа + валидация/нормализация ответа модели
  heuristics.ts               локальные правила (демо-режим / fallback, всегда помечаются «не AI»)
  analyze.ts                  единая точка: Gemini → иначе демо/fallback
  telegram.ts, supabase.ts, rateLimit.ts, errors.ts, i18n.ts
types/analysis.ts             типы результата
scripts/test-scenarios.mjs    автотест сценариев
```

### API
`POST /api/analyze` body: `{ "text": "...", "channel": "sms|whatsapp|telegram|unknown", "lang": "kk|ru", "source": "web|android" }`
Ответ: `{ ok, source: "gemini|demo|fallback", model, channel, result: { riskLevel, riskScore, language, summary, explanation, warningSigns[], scamType, recommendedActions[], shouldBlock, confidence }, notice? }`
Ошибки: `{ ok:false, error: "EMPTY_TEXT|TOO_LONG|TOO_SHORT|INVALID_BODY|RATE_LIMIT|SERVER_ERROR", message }`.

### Безопасность и приватность
- Ключ Gemini только на сервере (нет `NEXT_PUBLIC_`), в логи не пишется; текст сообщений не логируется и не хранится.
- Ответ модели никогда не идёт на фронт без проверки: парсинг, enum-проверки, ограничение длины, clamp оценки, согласование оценки с уровнем; иначе — безопасный fallback.
- Защита от prompt injection: сообщение передаётся как данные между маркерами, промпт велит игнорировать инструкции внутри.
- React экранирует весь вывод (нет `dangerouslySetInnerHTML`), Telegram-ответы — plain text.
- Rate limiting (12 запр./мин на IP, 8/мин на чат Telegram), лимит 3000 символов, проверка секрета webhook (timing-safe).
- Нет чтения личных чатов WhatsApp/Telegram и SMS без разрешения. WhatsApp — только через официальный Business Platform (пользователь сам пересылает сообщение). Android — только с согласия и по правилам Google Play.
- Сайт не утверждает, что что-то «заблокировал» или «сообщил в полицию».

### Демо-режим
Если `GEMINI_API_KEY` не задан — результат считается локальными правилами и помечается «Демо мысалы — AI талдауы емес». Если Gemini недоступен (ошибка, лимит, сеть) — тоже локальные правила с пометкой. Как только ключ добавлен, реальный анализ включается автоматически.

## ✅ Тест-сценарии

| # | Сценарий | Ожидание | Результат |
|---|---|---|---|
| 1 | Казахское подозрительное SMS | не safe | ✅ |
| 2 | Русское фейковое от банка | не safe | ✅ |
| 3 | Запрос OTP-кода | high | ✅ |
| 4 | Фейковый выигрыш | не safe | ✅ |
| 5 | Обычное безопасное сообщение | safe | ✅ |
| 6 | Пустой текст | 400 EMPTY_TEXT, кнопка не отправляет | ✅ |
| 7 | Очень длинный текст | 400 TOO_LONG, счётчик красный | ✅ |
| 8 | Ошибка Gemini API (неверный ключ) | fallback с пометкой, ключ не в логах | ✅ |
| 9 | Нет токена Telegram | 503 TELEGRAM_NOT_CONFIGURED, без падения | ✅ |
| 10 | Нет интернета | понятное сообщение на kk/ru | ✅ |

(Сценарии 1–8 проверены в демо-режиме локальными правилами; с реальным ключом результат даёт Gemini.)

## 🧩 Что готовое, что делает AI, что сделано на хакатоне
- **Готовое:** Google Gemini (модель), Next.js, React, Tailwind, `@google/genai`, Telegram Bot API, Vercel.
- **AI делает:** анализ контекста сообщения, уровень риска, объяснение, признаки, советы (JSON).
- **Сделано на хакатоне:** бренд и логотип, kk/ru интерфейс, промпт и JSON-схема, валидация ответа и fallback, локальные правила, API и Telegram-бот, приватность, rate limiting, PWA.
