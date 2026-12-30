"use client";
import { createContext, useContext, useState, ReactNode } from "react";
import { dictionaries, Locale } from "@/lib/i18n/dictionaries";

const Ctx = createContext<{ locale: Locale; t: (k: string) => string; setLocale: (l: Locale) => void }>({
  locale: "fa",
  t: (k) => k,
  setLocale: () => {},
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("fa");
  const t = (k: string) => (dictionaries[locale] as any)[k] ?? k;
  return <Ctx.Provider value={{ locale, t, setLocale }}>{children}</Ctx.Provider>;
}

export function useT() {
  return useContext(Ctx);
}