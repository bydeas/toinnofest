"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { DICTS, type Dict } from "@/lib/i18n";
import type { UiLang } from "@/types/analysis";

interface Ctx {
  lang: UiLang;
  t: Dict;
  setLang: (l: UiLang) => void;
}

const LangCtx = createContext<Ctx>({ lang: "kk", t: DICTS.kk, setLang: () => {} });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<UiLang>("kk");

  useEffect(() => {
    const saved = window.localStorage.getItem("qyraq-lang");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read persisted preference after hydration
    if (saved === "ru" || saved === "kk") setLangState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: UiLang) => {
    setLangState(l);
    window.localStorage.setItem("qyraq-lang", l);
  }, []);

  return <LangCtx.Provider value={{ lang, t: DICTS[lang], setLang }}>{children}</LangCtx.Provider>;
}

export function useLang() {
  return useContext(LangCtx);
}
