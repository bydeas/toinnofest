"use client";

import Link from "next/link";
import { Logo } from "@/components/Logo";
import { useLang } from "@/components/LangProvider";

export function Footer() {
  const { t } = useLang();
  return (
    <footer className="mt-auto bg-navy-950 text-slate-400">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 md:grid-cols-[1fr_auto]">
        <div className="space-y-3">
          <Logo light size={30} />
          <p className="text-sm text-slate-300">Күмәнді байқайды. Сені қорғайды.</p>
          <p className="max-w-xl text-xs">{t.footer.note}</p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm md:flex-col">
          <Link href="/about" className="hover:text-white">{t.nav.about}</Link>
          <Link href="/privacy" className="hover:text-white">{t.nav.privacy}</Link>
          <Link href="/disclaimer" className="hover:text-white">{t.nav.disclaimer}</Link>
        </div>
      </div>
      <div className="border-t border-white/5 py-4 text-center text-xs">{t.footer.rights}</div>
    </footer>
  );
}
