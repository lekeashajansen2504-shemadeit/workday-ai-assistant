// Display and notification preferences, saved only in this browser.
export type TextSize = "small" | "default" | "large";
export type Prefs = { copyToasts: boolean; textSize: TextSize; reduceMotion: boolean };

const KEY = "awpa_prefs";
const DEFAULTS: Prefs = { copyToasts: true, textSize: "default", reduceMotion: false };
const SIZES: Record<TextSize, string> = { small: "14px", default: "16px", large: "18px" };

export function getPrefs(): Prefs {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    return { ...DEFAULTS, ...(JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Prefs>) };
  } catch {
    return DEFAULTS;
  }
}

export function applyPrefs(p: Prefs) {
  const root = document.documentElement;
  root.style.fontSize = SIZES[p.textSize];
  root.classList.toggle("reduce-motion", p.reduceMotion);
}

export function savePrefs(p: Prefs) {
  localStorage.setItem(KEY, JSON.stringify(p));
  applyPrefs(p);
}
