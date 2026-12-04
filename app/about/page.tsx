import type { Metadata } from "next";
import { BiPage } from "@/components/BiPage";

export const metadata: Metadata = { title: "Жоба туралы — QYRAQ AI" };

const Stack = () => (
  <ul>
    <li>Next.js (App Router) + TypeScript + Tailwind CSS, PWA</li>
    <li>Google Gemini API (<code>@google/genai</code>), JSON schema output</li>
    <li>Telegram Bot API (webhook)</li>
    <li>Vercel · Supabase (optional)</li>
  </ul>
);

export default function AboutPage() {
  return (
    <BiPage
      kk={
        <>
          <h1 className="text-3xl font-extrabold">QYRAQ AI туралы</h1>
          <p>
            <b>QYRAQ AI</b> — «қырағы» сөзінен шыққан атау. Бұл қазақ және орыс тіліндегі алаяқтық SMS, WhatsApp және Telegram
            хабарламаларын анықтайтын AI көмекші. Жоба INNOFEST QYZYLORDA 2026 хакатонының «Заң мен тәртіп» бағыты аясында
            жасалды: телефон алаяқтығынан қорғау — Smart City және қауіпсіз Қызылорда өңірі үшін маңызды міндет.
          </p>
          <h2>Логотип</h2>
          <p>«Қырағы қалқан»: қалқан — цифрлық қорғаныс, ішіндегі ашық көз — қырағылық, ал көз қарашығы — күмәнді нәрсені байқайтын AI.</p>
          <h2>Не дайын құралдар</h2>
          <ul>
            <li>Google Gemini — тілдік модель (мәтінді талдау).</li>
            <li>Next.js, React, Tailwind CSS, @google/genai SDK — ашық кітапханалар.</li>
            <li>Telegram Bot API, Vercel хостинг.</li>
          </ul>
          <h2>AI не істейді</h2>
          <ul>
            <li>Хабарламаның толық контекстін талдайды, алаяқтық белгілерін табады.</li>
            <li>Қауіп деңгейін, бағасын, түсіндірмені және кеңестерді құрылымды JSON түрінде қайтарады.</li>
          </ul>
          <h2>Хакатон кезінде не жасалды</h2>
          <ul>
            <li>Бренд, логотип, қазақша/орысша интерфейс және дизайн.</li>
            <li>Алаяқтықты талдау промпты және JSON-схема, модель жауабын тексеру (validation) және fallback.</li>
            <li>Gemini қолжетімсіз болғанда жұмыс істейтін жергілікті ережелер (демо режимі).</li>
            <li>API: /api/analyze, /api/telegram/webhook, /api/health, /api/whatsapp/webhook (placeholder).</li>
            <li>Rate limiting, құпиялық: мәтін серверде сақталмайды, тарих тек құрылғыда.</li>
          </ul>
          <h2>Технологиялар</h2>
          <Stack />
        </>
      }
      ru={
        <>
          <h1 className="text-3xl font-extrabold">О проекте QYRAQ AI</h1>
          <p>
            <b>QYRAQ AI</b> — от казахского «қырағы» (бдительный). Это AI-помощник, который распознаёт мошеннические SMS,
            WhatsApp и Telegram сообщения на казахском и русском языках. Проект создан на INNOFEST QYZYLORDA 2026 по направлению
            «Заң мен тәртіп»: защита от телефонного мошенничества — важная задача для Smart City и безопасного Кызылординского региона.
          </p>
          <h2>Логотип</h2>
          <p>«Бдительный щит»: щит — цифровая защита, открытый глаз — бдительность, зрачок — AI, который замечает подозрительное.</p>
          <h2>Готовые инструменты</h2>
          <ul>
            <li>Google Gemini — языковая модель (анализ текста).</li>
            <li>Next.js, React, Tailwind CSS, SDK @google/genai — открытые библиотеки.</li>
            <li>Telegram Bot API, хостинг Vercel.</li>
          </ul>
          <h2>Что делает AI</h2>
          <ul>
            <li>Анализирует полный контекст сообщения и находит признаки мошенничества.</li>
            <li>Возвращает уровень риска, оценку, объяснение и советы в виде структурированного JSON.</li>
          </ul>
          <h2>Что сделано во время хакатона</h2>
          <ul>
            <li>Бренд, логотип, интерфейс на казахском/русском и дизайн.</li>
            <li>Промпт для анализа мошенничества и JSON-схема, проверка (validation) ответа модели и fallback.</li>
            <li>Локальные правила, работающие без Gemini (демо-режим).</li>
            <li>API: /api/analyze, /api/telegram/webhook, /api/health, /api/whatsapp/webhook (placeholder).</li>
            <li>Rate limiting, приватность: текст не хранится на сервере, история только на устройстве.</li>
          </ul>
          <h2>Технологии</h2>
          <Stack />
        </>
      }
    />
  );
}
