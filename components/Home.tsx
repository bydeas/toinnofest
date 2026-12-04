"use client";

import { Checker } from "@/components/Checker";
import { LogoMark } from "@/components/Logo";
import { useLang } from "@/components/LangProvider";

const BOT_USERNAME = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME;

export function Home() {
  const { t } = useLang();
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-brand-blue/30 blur-3xl" />
          <div className="absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-brand-green/20 blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
              backgroundSize: "44px 44px",
            }}
          />
        </div>
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-24 pt-14 md:grid-cols-[1.3fr_1fr] md:pt-20">
          <div className="animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-green" /> {t.hero.badge}
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl md:text-6xl">
              {t.hero.title}
            </h1>
            <p className="mt-4 bg-gradient-to-r from-[#7fb0ff] to-brand-green bg-clip-text text-xl font-semibold text-transparent sm:text-2xl">
              «{t.hero.slogan}»
            </p>
            <p className="mt-5 max-w-xl text-slate-300">{t.hero.desc}</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a href="#check" className="btn-primary">
                ✦ {t.hero.cta}
              </a>
              <div className="flex flex-wrap gap-2 text-xs text-slate-400">
                {t.hero.stats.map((s) => (
                  <span key={s} className="rounded-full bg-white/5 px-3 py-1">{s}</span>
                ))}
              </div>
            </div>
          </div>
          <div className="relative mx-auto hidden md:block" aria-hidden>
            <div className="relative flex h-72 w-72 animate-float items-center justify-center rounded-[3rem] border border-white/10 bg-white/5 backdrop-blur">
              <LogoMark size={170} />
              <div className="absolute inset-x-10 top-1/2 h-0.5 animate-scan bg-gradient-to-r from-transparent via-brand-green to-transparent" />
            </div>
            <div className="absolute -left-10 top-8 rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-risk-high shadow-card">⛔ OTP / SMS-код</div>
            <div className="absolute -right-6 bottom-10 rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-amber-600 shadow-card">⚠️ bit.ly/…</div>
          </div>
        </div>
      </section>

      {/* CHANNELS */}
      <section className="relative mx-auto -mt-14 max-w-6xl px-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {(["sms", "whatsapp", "telegram"] as const).map((c, i) => (
            <div key={c} className="animate-rise rounded-3xl bg-white p-5 shadow-card" style={{ animationDelay: `${i * 80}ms` }}>
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-lg">
                  {c === "sms" ? "✉️" : c === "whatsapp" ? "💬" : "✈️"}
                </span>
                <h3 className="font-bold">{t.channels[c].name}</h3>
              </div>
              <p className="mt-3 text-sm text-slate-600">{t.channels[c].desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CHECKER */}
      <section id="check" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14">
        <Checker />
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="scroll-mt-20 bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-extrabold">{t.how.title}</h2>
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {t.how.steps.map((s, i) => (
              <li key={s.t} className="rounded-3xl border border-slate-100 bg-surface p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-brand-blue to-brand-green font-bold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-bold">{s.t}</h3>
                <p className="mt-2 text-sm text-slate-600">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* BOT + FUTURE */}
      <section className="mx-auto grid max-w-6xl gap-5 px-4 py-14 md:grid-cols-2">
        <div className="rounded-3xl bg-navy-900 p-7 text-white shadow-card">
          <h3 className="text-xl font-bold">✈️ {t.bot.title}</h3>
          <p className="mt-2 text-slate-300">{t.bot.desc}</p>
          {BOT_USERNAME ? (
            <a
              href={`https://t.me/${BOT_USERNAME.replace(/^@/, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary mt-5"
            >
              @{BOT_USERNAME.replace(/^@/, "")}
            </a>
          ) : (
            <p className="mt-5 text-sm text-slate-400">{t.bot.soon}</p>
          )}
        </div>
        <div className="rounded-3xl bg-white p-7 shadow-card">
          <h3 className="text-xl font-bold">🧩 {t.future.title}</h3>
          <ul className="mt-3 space-y-3 text-sm text-slate-600">
            <li>📱 {t.future.android}</li>
            <li>💬 {t.future.whatsapp}</li>
          </ul>
        </div>
      </section>
    </>
  );
}
