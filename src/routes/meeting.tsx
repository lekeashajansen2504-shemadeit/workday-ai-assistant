import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { NotebookPen, Plus, Trash2 } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { PageHeader, Panel, GenerateButton, ErrorBox, CopyButton, Disclaimer, LoadingBlock } from "@/components/shared";
import { useAI } from "@/lib/ai";
import { MEETING_SCHEMA } from "@/lib/schemas";

export const Route = createFileRoute("/meeting")({
  head: () => ({
    meta: [
      { title: "Meeting Notes Summarizer — AI Workplace Assistant" },
      { name: "description", content: "Summarise meeting notes and extract decisions and action items with AI." },
      { property: "og:title", content: "Meeting Notes Summarizer" },
      { property: "og:description", content: "Summarise meeting notes and extract decisions and action items with AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MeetingPage,
});

type Action = { task: string; owner: string; deadline: string };
type Result = { summary: string; decisions: string[]; actions: Action[] };

function toText(r: Result) {
  return `SUMMARY\n${r.summary}\n\nKEY DECISIONS\n${r.decisions.map((d) => `- ${d}`).join("\n") || "- None"}\n\nACTION ITEMS\n${r.actions.map((a) => `- ${a.task} | Owner: ${a.owner} | Deadline: ${a.deadline}`).join("\n") || "- None"}`;
}

function MeetingPage() {
  const { askJson } = useAI();
  const [notes, setNotes] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const run = async () => {
    setLoading(true); setError(null);
    try {
      const r = await askJson<Partial<Result>>(
        'You summarise meeting notes for busy professionals. Write a clear 3-6 sentence summary, list the key decisions, and list every action item with the person responsible and its deadline. Only extract what the notes support. Use "Unassigned" or "Not specified" when an owner or deadline is missing.',
        notes,
        MEETING_SCHEMA,
      );
      setRes({ summary: r.summary ?? "", decisions: r.decisions ?? [], actions: r.actions ?? [] });
    } catch (e) { setError(e); } finally { setLoading(false); }
  };

  const upd = (fn: (r: Result) => Result) => setRes((r) => (r ? fn(r) : r));

  return (
    <div>
      <PageHeader title="Meeting Notes Summarizer" desc="Paste your notes or transcript and get a clear summary with decisions and action items." icon={<NotebookPen className="size-6" />} />
      <Panel className="space-y-4">
        <Label htmlFor="notes">Meeting notes</Label>
        <Textarea id="notes" rows={10} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Paste your meeting notes here — the longer and messier, the better." />
        <div className="flex flex-wrap items-center gap-3">
          <GenerateButton loading={loading} disabled={!notes.trim()} onClick={run}>Summarise notes</GenerateButton>
          <span className="text-xs text-muted-foreground">{notes.trim() ? notes.trim().split(/\s+/).length : 0} words</span>
        </div>
        <ErrorBox error={error} />
      </Panel>

      {loading && <Panel className="mt-6"><LoadingBlock /></Panel>}
      {res && !loading && (
        <div className="mt-6 space-y-6">
          <div className="flex justify-end"><CopyButton text={toText(res)} label="Copy all" /></div>
          <Panel>
            <h2 className="mb-3 font-semibold">Summary</h2>
            <Textarea aria-label="Summary" rows={5} value={res.summary} onChange={(e) => upd((r) => ({ ...r, summary: e.target.value }))} />
          </Panel>
          <Panel>
            <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Key decisions</h2>
              <Button size="sm" variant="ghost" onClick={() => upd((r) => ({ ...r, decisions: [...r.decisions, ""] }))}><Plus className="size-4" /> Add</Button></div>
            <div className="space-y-2">
              {res.decisions.length === 0 && <p className="text-sm text-muted-foreground">No decisions found.</p>}
              {res.decisions.map((d, i) => (
                <div key={i} className="flex gap-2">
                  <Input aria-label={`Decision ${i + 1}`} value={d} onChange={(e) => upd((r) => ({ ...r, decisions: r.decisions.map((x, j) => (j === i ? e.target.value : x)) }))} />
                  <Button size="icon" variant="ghost" aria-label="Remove decision" onClick={() => upd((r) => ({ ...r, decisions: r.decisions.filter((_, j) => j !== i) }))}><Trash2 className="size-4" /></Button>
                </div>
              ))}
            </div>
          </Panel>
          <Panel>
            <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Action items</h2>
              <Button size="sm" variant="ghost" onClick={() => upd((r) => ({ ...r, actions: [...r.actions, { task: "", owner: "Unassigned", deadline: "Not specified" }] }))}><Plus className="size-4" /> Add</Button></div>
            <div className="hidden grid-cols-[2fr_1fr_1fr_auto] gap-2 px-1 pb-2 text-xs uppercase tracking-wide text-muted-foreground md:grid"><span>Task</span><span>Responsible</span><span>Deadline</span><span className="w-9" /></div>
            <div className="space-y-3">
              {res.actions.length === 0 && <p className="text-sm text-muted-foreground">No action items found.</p>}
              {res.actions.map((a, i) => {
                const set = (k: keyof Action, v: string) => upd((r) => ({ ...r, actions: r.actions.map((x, j) => (j === i ? { ...x, [k]: v } : x)) }));
                return (
                  <div key={i} className="grid gap-2 rounded-lg border border-border p-2 md:grid-cols-[2fr_1fr_1fr_auto] md:border-0 md:p-0">
                    <Input aria-label="Task" value={a.task} onChange={(e) => set("task", e.target.value)} />
                    <Input aria-label="Responsible person" value={a.owner} onChange={(e) => set("owner", e.target.value)} />
                    <Input aria-label="Deadline" value={a.deadline} onChange={(e) => set("deadline", e.target.value)} />
                    <Button size="icon" variant="ghost" aria-label="Remove action" onClick={() => upd((r) => ({ ...r, actions: r.actions.filter((_, j) => j !== i) }))}><Trash2 className="size-4" /></Button>
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>
      )}
      <Disclaimer />
    </div>
  );
}
