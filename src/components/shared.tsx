import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Copy, Check, KeyRound, AlertCircle, ShieldAlert, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getApiKey, MissingKeyError } from "@/lib/ai";

export function PageHeader({ title, desc, icon }: { title: string; desc: string; icon: ReactNode }) {
  return (
    <div className="mb-6 flex items-start gap-4 animate-fade-up">
      <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-gradient-brand text-primary-foreground shadow-glow">{icon}</div>
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
      </div>
    </div>
  );
}

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={!text}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          toast.success("Copied to clipboard");
          setTimeout(() => setDone(false), 1500);
        } catch {
          toast.error("Couldn't copy. Select the text and copy manually.");
        }
      }}
    >
      {done ? <Check className="size-4" /> : <Copy className="size-4" />} {label}
    </Button>
  );
}

export function useHasKey() {
  const [has, setHas] = useState<boolean | null>(null);
  useEffect(() => {
    const check = () => setHas(!!getApiKey());
    check();
    window.addEventListener("awpa-key-change", check);
    window.addEventListener("storage", check);
    return () => {
      window.removeEventListener("awpa-key-change", check);
      window.removeEventListener("storage", check);
    };
  }, []);
  return has;
}

export function KeyNotice() {
  const has = useHasKey();
  if (has !== false) return null;
  return (
    <div className="mb-6 flex flex-col gap-3 rounded-xl border border-primary/40 bg-primary/10 p-4 sm:flex-row sm:items-center">
      <KeyRound className="size-5 shrink-0 text-primary" />
      <p className="min-w-0 flex-1 text-sm">
        <strong>No AI key connected.</strong> These tools use real AI and need your own OpenAI API key. Nothing will be generated until you add one.
      </p>
      <Button asChild size="sm"><Link to="/settings">Connect API key</Link></Button>
    </div>
  );
}

export function ErrorBox({ error }: { error: unknown }) {
  if (!error) return null;
  const missing = error instanceof MissingKeyError;
  const msg = error instanceof Error ? error.message : "Something went wrong.";
  return (
    <div role="alert" className="flex items-start gap-3 rounded-xl border border-destructive/50 bg-destructive/10 p-4 text-sm">
      <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
      <div className="min-w-0 flex-1">
        <p>{msg}</p>
        {missing && <Link to="/settings" className="mt-1 inline-block font-medium text-primary underline">Go to Settings</Link>}
      </div>
    </div>
  );
}

export function Disclaimer() {
  return (
    <p className="mt-6 flex items-start gap-2 text-xs text-muted-foreground">
      <ShieldAlert className="mt-0.5 size-4 shrink-0 text-primary" />
      AI-generated content can be inaccurate or incomplete. Always review, fact-check and edit results before sending or relying on them, and avoid pasting confidential information.
    </p>
  );
}

export function GenerateButton({ loading, children, ...p }: { loading: boolean; children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <Button onClick={p.onClick} disabled={loading || p.disabled} className="bg-gradient-brand shadow-glow hover:opacity-90">
      {loading ? <Loader2 className="size-4 animate-spin" /> : null}
      {loading ? "Generating…" : children}
    </Button>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-border bg-card p-5 shadow-card animate-fade-up ${className}`}>{children}</div>;
}

export function LoadingBlock() {
  return (
    <div className="space-y-3" aria-label="Loading">
      {[90, 75, 85, 60].map((w) => (
        <div key={w} className="h-4 animate-pulse rounded bg-muted" style={{ width: `${w}%` }} />
      ))}
    </div>
  );
}
