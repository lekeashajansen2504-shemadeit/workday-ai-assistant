import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader, KeyNotice, Panel, GenerateButton, ErrorBox, CopyButton, Disclaimer, LoadingBlock } from "@/components/shared";
import { askAI } from "@/lib/ai";

export const Route = createFileRoute("/email")({
  head: () => ({
    meta: [
      { title: "Smart Email Generator — AI Workplace Assistant" },
      { name: "description", content: "Generate personalised professional emails with AI." },
      { property: "og:title", content: "Smart Email Generator" },
      { property: "og:description", content: "Generate personalised professional emails with AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EmailPage,
});

const tones = ["Formal", "Friendly", "Persuasive"] as const;

function EmailPage() {
  const [instructions, setInstructions] = useState("");
  const [recipient, setRecipient] = useState("");
  const [sender, setSender] = useState("");
  const [tone, setTone] = useState<(typeof tones)[number]>("Formal");
  const [out, setOut] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const run = async () => {
    setLoading(true); setError(null);
    try {
      const text = await askAI(
        "You are an expert business writer. Write one complete, ready-to-send professional email. Start with a line 'Subject: ...', then a blank line, then the email body with greeting and sign-off. Use plain text, no markdown. Never invent facts beyond what is given; use [placeholders] for missing specifics.",
        `Tone: ${tone}\nRecipient: ${recipient || "not specified"}\nSender name: ${sender || "not specified"}\nInstructions: ${instructions}`,
      );
      setOut(text);
    } catch (e) { setError(e); } finally { setLoading(false); }
  };

  return (
    <div>
      <PageHeader title="Smart Email Generator" desc="Describe what you need to say, pick a tone, and get a polished email." icon={<Mail className="size-6" />} />
      <KeyNotice />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5"><Label htmlFor="rec">Recipient (optional)</Label><Input id="rec" value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="e.g. Sarah, Head of Finance" /></div>
            <div className="space-y-1.5"><Label htmlFor="snd">Your name (optional)</Label><Input id="snd" value={sender} onChange={(e) => setSender(e.target.value)} placeholder="e.g. Thabo" /></div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ins">What should the email say?</Label>
            <Textarea id="ins" rows={8} value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="e.g. Ask the client to move Thursday's review to next week because the design files are delayed. Offer two new time slots." />
          </div>
          <div className="space-y-1.5">
            <Label>Tone</Label>
            <div className="grid grid-cols-3 gap-2" role="radiogroup">
              {tones.map((t) => (
                <button key={t} role="radio" aria-checked={tone === t} onClick={() => setTone(t)}
                  className={`rounded-lg border px-3 py-2 text-sm transition-all ${tone === t ? "border-primary bg-primary/15 text-foreground" : "border-border text-muted-foreground hover:border-primary/40"}`}>{t}</button>
              ))}
            </div>
          </div>
          <GenerateButton loading={loading} disabled={!instructions.trim()} onClick={run}>Generate email</GenerateButton>
          <ErrorBox error={error} />
        </Panel>
        <Panel className="flex flex-col">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-semibold">Your email</h2>
            <CopyButton text={out} />
          </div>
          {loading ? <LoadingBlock /> : (
            <Textarea aria-label="Generated email" className="min-h-80 flex-1 font-mono text-sm" value={out} onChange={(e) => setOut(e.target.value)} placeholder="Your generated email appears here. You can edit it freely." />
          )}
        </Panel>
      </div>
      <Disclaimer />
    </div>
  );
}
