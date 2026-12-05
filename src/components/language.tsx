"use client";

import { Languages } from "lucide-react";
import { Fragment, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { applyLang, getLang, readLang, setLang, subscribeLang, type Lang } from "@/lib/i18n";

const serverLang = (): Lang => "en";

/** Remounts the page when the language changes, so every tr() call runs again. */
export function LanguageRoot({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribeLang, readLang, serverLang);
  applyLang(lang);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  return <Fragment key={lang}>{children}</Fragment>;
}

export function LanguageToggle() {
  const next: Lang = getLang() === "en" ? "km" : "en";
  return (
    <Button variant="outline" className="shrink-0 text-foreground" lang={next} onClick={() => setLang(next)}>
      <Languages aria-hidden />
      {next === "km" ? "ខ្មែរ" : "English"}
    </Button>
  );
}
