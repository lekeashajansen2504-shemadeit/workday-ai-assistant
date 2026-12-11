import { Languages } from "lucide-react";
import { LANGS, isLang, type Lang } from "@/lib/i18n";

export function LanguageSelect({ id, label, value, onChange }: { id: string; label: string; value: Lang; onChange: (l: Lang) => void }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="flex items-center gap-1.5 text-sm font-medium">
        <Languages className="size-4 text-primary" /> {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => isLang(e.target.value) && onChange(e.target.value)}
        className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {LANGS.map((l) => (
          <option key={l.code} value={l.code}>
            {l.native}
          </option>
        ))}
      </select>
    </div>
  );
}
