import { useEffect, useState, type ReactNode } from "react";
import { applyPrefs, getPrefs } from "@/lib/preferences";
import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Mail, NotebookPen, CalendarCheck, Settings, Menu, X, Sparkles } from "lucide-react";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/email", label: "Email Generator", icon: Mail },
  { to: "/meeting", label: "Meeting Summarizer", icon: NotebookPen },
  { to: "/planner", label: "Task Planner", icon: CalendarCheck },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  useEffect(() => {
    applyPrefs(getPrefs());
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyPrefs(getPrefs());
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const side = (
    <nav className="flex h-full flex-col gap-1 p-4">
      <Link to="/" className="mb-6 flex items-center gap-2 px-2" onClick={() => setOpen(false)}>
        <span className="grid size-9 place-items-center rounded-lg bg-gradient-brand shadow-glow"><Sparkles className="size-5 text-primary-foreground" /></span>
        <span className="text-sm font-semibold leading-tight">AI Workplace<br /><span className="text-muted-foreground font-normal">Productivity Assistant</span></span>
      </Link>
      {nav.map((n) => {
        const active = path === n.to;
        return (
          <Link key={n.to} to={n.to} onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all ${active ? "bg-primary/15 text-foreground ring-1 ring-primary/40" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
            <n.icon className={`size-4 ${active ? "text-primary" : ""}`} /> {n.label}
          </Link>
        );
      })}
      <p className="mt-auto px-2 text-xs text-muted-foreground">Always review AI output before use.</p>
    </nav>
  );
  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-border bg-sidebar md:block">{side}</aside>
      {open && <div className="fixed inset-0 z-40 bg-background/70 backdrop-blur-sm md:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-border bg-sidebar transition-transform md:hidden ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <button aria-label="Close menu" className="absolute right-3 top-3 p-2 text-muted-foreground" onClick={() => setOpen(false)}><X className="size-5" /></button>
        {side}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur md:hidden">
          <button aria-label="Open menu" onClick={() => setOpen(true)} className="p-1"><Menu className="size-5" /></button>
          <span className="text-sm font-semibold">AI Workplace Assistant</span>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
