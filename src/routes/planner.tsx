import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CalendarCheck, Plus, Trash2 } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { PageHeader, KeyNotice, Panel, GenerateButton, ErrorBox, CopyButton, Disclaimer, LoadingBlock } from "@/components/shared";
import { askAIJson } from "@/lib/ai";

export const Route = createFileRoute("/planner")({
  head: () => ({
    meta: [
      { title: "AI Task Planner — AI Workplace Assistant" },
      { name: "description", content: "Turn your task list into a prioritised daily or weekly schedule with AI." },
      { property: "og:title", content: "AI Task Planner" },
      { property: "og:description", content: "Turn your task list into a prioritised daily or weekly schedule with AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PlannerPage,
});

type Item = { time: string; task: string; priority: string; duration: string; deadline: string; note: string };
type Block = { label: string; items: Item[] };
type Plan = { overview: string; blocks: Block[] };
const empty: Item = { time: "", task: "", priority: "Medium", duration: "", deadline: "", note: "" };

const prioClass = (p: string) => {
  const l = p.toLowerCase();
  if (l.includes("urgent") || l.includes("high")) return "border-primary bg-primary/20";
  if (l.includes("low")) return "border-border bg-secondary";
  return "border-primary/40 bg-primary/5";
};

function PlannerPage() {
  const [tasks, setTasks] = useState("");
  const [mode, setMode] = useState<"Daily" | "Weekly">("Daily");
  const [hours, setHours] = useState("09:00 – 17:00");
  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const run = async () => {
    setLoading(true); setError(null);
    try {
      const today = new Date().toDateString();
      const r = await askAIJson<Partial<Plan>>(
        `You are a productivity coach. Build a realistic ${mode.toLowerCase()} schedule. Prioritise with the Eisenhower matrix (urgent/important). Include short breaks, estimate realistic durations, and suggest a deadline for each task. Return JSON: {"overview": string (2-3 sentences on prioritisation), "blocks": [{"label": string (${mode === "Daily" ? "one block labelled with today's date" : "one block per weekday, e.g. 'Monday'"}), "items": [{"time": string (e.g. "09:00–10:30"), "task": string, "priority": "Urgent & Important" | "Important" | "Urgent" | "Low", "duration": string, "deadline": string, "note": string (short tip)}]}]}`,
        `Today is ${today}. Working hours: ${hours}.\nTasks:\n${tasks}`,
      );
      setPlan({ overview: r.overview ?? "", blocks: (r.blocks ?? []).map((b) => ({ label: b.label ?? "", items: b.items ?? [] })) });
    } catch (e) { setError(e); } finally { setLoading(false); }
  };

  const setItem = (bi: number, ii: number, k: keyof Item, v: string) =>
    setPlan((p) => p && { ...p, blocks: p.blocks.map((b, x) => (x !== bi ? b : { ...b, items: b.items.map((it, y) => (y === ii ? { ...it, [k]: v } : it)) })) });
  const text = plan ? `${plan.overview}\n\n` + plan.blocks.map((b) => `${b.label}\n` + b.items.map((i) => `${i.time}  ${i.task} [${i.priority}] (${i.duration}) – due ${i.deadline}${i.note ? ` – ${i.note}` : ""}`).join("\n")).join("\n\n") : "";

  return (
    <div>
      <PageHeader title="AI Task Planner" desc="List your tasks and get a prioritised schedule with realistic time blocks." icon={<CalendarCheck className="size-6" />} />
      <KeyNotice />
      <Panel className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="tasks">Your tasks (one per line, add any known deadlines)</Label>
          <Textarea id="tasks" rows={7} value={tasks} onChange={(e) => setTasks(e.target.value)} placeholder={"Finish Q4 budget report – due Friday\nPrepare slides for Monday client pitch\nReply to supplier emails\nReview Jade's onboarding plan"} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5"><Label>Schedule type</Label>
            <div className="grid grid-cols-2 gap-2" role="radiogroup">
              {(["Daily", "Weekly"] as const).map((m) => (
                <button key={m} role="radio" aria-checked={mode === m} onClick={() => setMode(m)} className={`rounded-lg border px-3 py-2 text-sm transition-all ${mode === m ? "border-primary bg-primary/15" : "border-border text-muted-foreground hover:border-primary/40"}`}>{m}</button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5"><Label htmlFor="hrs">Working hours</Label><Input id="hrs" value={hours} onChange={(e) => setHours(e.target.value)} /></div>
        </div>
        <GenerateButton loading={loading} disabled={!tasks.trim()} onClick={run}>Generate {mode.toLowerCase()} plan</GenerateButton>
        <ErrorBox error={error} />
      </Panel>

      {loading && <Panel className="mt-6"><LoadingBlock /></Panel>}
      {plan && !loading && (
        <div className="mt-6 space-y-6">
          <Panel>
            <div className="mb-3 flex items-center justify-between gap-2"><h2 className="font-semibold">Prioritisation overview</h2><CopyButton text={text} label="Copy plan" /></div>
            <Textarea aria-label="Overview" rows={3} value={plan.overview} onChange={(e) => setPlan({ ...plan, overview: e.target.value })} />
          </Panel>
          {plan.blocks.map((b, bi) => (
            <Panel key={bi}>
              <div className="mb-4 flex items-center justify-between gap-2">
                <Input aria-label="Day label" className="max-w-xs border-0 bg-transparent px-0 text-lg font-semibold" value={b.label} onChange={(e) => setPlan({ ...plan, blocks: plan.blocks.map((x, i) => (i === bi ? { ...x, label: e.target.value } : x)) })} />
                <Button size="sm" variant="ghost" onClick={() => setPlan({ ...plan, blocks: plan.blocks.map((x, i) => (i === bi ? { ...x, items: [...x.items, { ...empty }] } : x)) })}><Plus className="size-4" /> Add task</Button>
              </div>
              <div className="space-y-3">
                {b.items.map((it, ii) => (
                  <div key={ii} className={`rounded-xl border-l-4 p-3 ${prioClass(it.priority)}`}>
                    <div className="grid gap-2 md:grid-cols-[8rem_minmax(0,1fr)_auto]">
                      <Input aria-label="Time" value={it.time} onChange={(e) => setItem(bi, ii, "time", e.target.value)} />
                      <Input aria-label="Task" className="font-medium" value={it.task} onChange={(e) => setItem(bi, ii, "task", e.target.value)} />
                      <Button size="icon" variant="ghost" aria-label="Remove task" onClick={() => setPlan({ ...plan, blocks: plan.blocks.map((x, i) => (i === bi ? { ...x, items: x.items.filter((_, j) => j !== ii) } : x)) })}><Trash2 className="size-4" /></Button>
                    </div>
                    <div className="mt-2 grid gap-2 sm:grid-cols-3">
                      <Input aria-label="Priority" value={it.priority} onChange={(e) => setItem(bi, ii, "priority", e.target.value)} />
                      <Input aria-label="Duration" value={it.duration} onChange={(e) => setItem(bi, ii, "duration", e.target.value)} />
                      <Input aria-label="Deadline" value={it.deadline} onChange={(e) => setItem(bi, ii, "deadline", e.target.value)} />
                    </div>
                    {it.note && <p className="mt-2 text-xs text-muted-foreground">{it.note}</p>}
                  </div>
                ))}
              </div>
            </Panel>
          ))}
        </div>
      )}
      <Disclaimer />
    </div>
  );
}
