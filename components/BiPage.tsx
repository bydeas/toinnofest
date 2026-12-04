"use client";

import type { ReactNode } from "react";
import { useLang } from "@/components/LangProvider";

/** Static page with Kazakh and Russian versions; shows the one matching the selected UI language. */
export function BiPage({ kk, ru }: { kk: ReactNode; ru: ReactNode }) {
  const { lang } = useLang();
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <article className="prose-page animate-rise rounded-3xl bg-white p-6 shadow-card sm:p-10">{lang === "ru" ? ru : kk}</article>
    </div>
  );
}
