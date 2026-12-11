// Display and notification preferences, saved only in this browser.
export type TextSize = "small" | "default" | "large";
export type Theme = "dark" | "light" | "system";
export type Prefs = {
  copyToasts: boolean;
  taskReminders: boolean;
  meetingReminders: boolean;
  deadlineAlerts: boolean;
  dailySummary: boolean;
  theme: Theme;
  textSize: TextSize;
  reduceMotion: boolean;
};

const KEY = "awpa_prefs";
const DEFAULTS: Prefs = {
  copyToasts: true,
  taskReminders: true,
  meetingReminders: true,
  deadlineAlerts: true,
  dailySummary: false,
  theme: "dark",
  textSize: "default",
  reduceMotion: false,
};

export function isDark(theme: Theme, systemDark: boolean): boolean {
  return theme === "system" ? systemDark : theme === "dark";
}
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
  root.classList.toggle("dark", isDark(p.theme, window.matchMedia("(prefers-color-scheme: dark)").matches));
}

export function savePrefs(p: Prefs) {
  localStorage.setItem(KEY, JSON.stringify(p));
  applyPrefs(p);
}
