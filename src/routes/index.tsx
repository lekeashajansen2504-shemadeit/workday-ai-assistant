import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail, NotebookPen, CalendarCheck, ArrowRight } from "lucide-react";
import { KeyNotice, Disclaimer } from "@/components/shared";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — AI Workplace Productivity Assistant" },
      { name: "description", content: "Write emails, summarise meetings and plan your week with AI." },
      { property: "og:title", content: "AI Workplace Productivity Assistant" },
      { property: "og:description", content: "Write emails, summarise meetings and plan your week with AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const tools = [
  { to: "/email", title: "Smart Email Generator", desc: "Turn quick instructions into polished emails in a formal, friendly or persuasive tone.", icon: Mail },
  { to: "/meeting", title: "Meeting Notes Summarizer", desc: "Condense long notes into a summary with decisions, action items, owners and deadlines.", icon: NotebookPen },
  { to: "/planner", title: "AI Task Planner", desc: "Prioritise your tasks and get a realistic daily or weekly schedule you can edit.", icon: CalendarCheck },
] as const;

function Index() {
  return (
    <div>
      <section className="mb-8 overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-card md:p-10 animate-fade-up relative">
        <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-primary/25 blur-3xl" />
        <p className="text-xs font-medium uppercase tracking-widest text-primary">Your AI workspace</p>
        <h1 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight md:text-4xl">Get through your workday faster.</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">Three focused AI tools for the work that eats your time: writing emails, making sense of meetings and planning your week.</p>
      </section>
      <KeyNotice />
      <div className="grid gap-4 md:grid-cols-3">
        {tools.map((t, i) => (
          <Link key={t.to} to={t.to} style={{ animationDelay: `${i * 80}ms` }}
            className="group rounded-2xl border border-border bg-card p-6 shadow-card transition-all hover:-translate-y-1 hover:border-primary/50 animate-fade-up">
            <div className="grid size-11 place-items-center rounded-xl bg-primary/15 text-primary transition-colors group-hover:bg-gradient-brand group-hover:text-primary-foreground"><t.icon className="size-5" /></div>
            <h2 className="mt-4 font-semibold">{t.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{t.desc}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">Open tool <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></span>
          </Link>
        ))}
      </div>
      <Disclaimer />
    </div>
  );
}
