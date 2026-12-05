import { km } from "./km";

export type Lang = "en" | "km";

const KEY = "thae.prototype.lang.v1";
const listeners = new Set<() => void>();
let stored: Lang | null = null;
/** The language being rendered. Stays "en" on the server and during hydration. */
let active: Lang = "en";

export const getLang = () => active;
export const applyLang = (lang: Lang) => { active = lang; };

export function readLang(): Lang {
  if (stored) return stored;
  try {
    stored = window.localStorage.getItem(KEY) === "km" ? "km" : "en";
  } catch {
    stored = "en";
  }
  return stored;
}

export function setLang(lang: Lang) {
  stored = lang;
  try {
    window.localStorage.setItem(KEY, lang);
  } catch {
    // The choice then lasts until the page is reloaded.
  }
  listeners.forEach((listener) => listener());
}

export function subscribeLang(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/** Translates an English string. Unknown strings (such as user input) are returned unchanged. */
export function tr(text: string, values: Record<string, string | number> = {}) {
  const template = active === "km" && Object.hasOwn(km, text) ? km[text] : text;
  return template.replace(/\{(\w+)\}/g, (match, name) => String(values[name] ?? match));
}
