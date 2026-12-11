// Interface language and AI output language. The choice is saved in this browser.
import { useSyncExternalStore } from "react";
import { en, type Dict } from "./en";
import { af } from "./af";
import { xh } from "./xh";
import { zu } from "./zu";
import { fr } from "./fr";
import { es } from "./es";
import { pt } from "./pt";
import { de } from "./de";

export const LANGS = [
  { code: "en", name: "English", native: "English" },
  { code: "af", name: "Afrikaans", native: "Afrikaans" },
  { code: "xh", name: "isiXhosa", native: "isiXhosa" },
  { code: "zu", name: "isiZulu", native: "isiZulu" },
  { code: "fr", name: "French", native: "Français" },
  { code: "es", name: "Spanish", native: "Español" },
  { code: "pt", name: "Portuguese", native: "Português" },
  { code: "de", name: "German", native: "Deutsch" },
] as const;

export type Lang = (typeof LANGS)[number]["code"];
export const DICTS: Record<Lang, Dict> = { en, af, xh, zu, fr, es, pt, de };

const KEY = "awpa_lang";
const listeners = new Set<() => void>();

export function isLang(v: unknown): v is Lang {
  return LANGS.some((l) => l.code === v);
}

export function getLang(): Lang {
  if (typeof window === "undefined") return "en";
  const v = localStorage.getItem(KEY);
  return isLang(v) ? v : "en";
}

export function setLang(lang: Lang) {
  localStorage.setItem(KEY, lang);
  document.documentElement.lang = lang;
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useLang(): Lang {
  return useSyncExternalStore(subscribe, getLang, () => "en" as Lang);
}

export function useT(): Dict {
  return DICTS[useLang()];
}

export function langName(code: Lang): string {
  return LANGS.find((l) => l.code === code)?.name ?? "English";
}

/** Instruction added to every AI request so the answer is written in the chosen language. */
export function languageInstruction(code: Lang): string {
  return ` Write your entire response in ${langName(code)}, including headings, labels and placeholder values, even if the input is in another language. Keep people's names as given.`;
}

export type { Dict };
