import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Settings, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { PageHeader, Panel } from "@/components/shared";
import { KEY_STORAGE, MODEL_STORAGE, DEFAULT_MODEL, getApiKey, getModel } from "@/lib/ai";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — AI Workplace Assistant" },
      { name: "description", content: "Connect your AI API key." },
      { property: "og:title", content: "Settings" },
      { property: "og:description", content: "Connect your AI API key." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const [key, setKey] = useState("");
  const [model, setModel] = useState(DEFAULT_MODEL);
  const [saved, setSaved] = useState(false);
  useEffect(() => { setKey(getApiKey()); setModel(getModel()); setSaved(!!getApiKey()); }, []);

  const save = () => {
    localStorage.setItem(KEY_STORAGE, key.trim());
    localStorage.setItem(MODEL_STORAGE, model.trim() || DEFAULT_MODEL);
    setSaved(!!key.trim());
    window.dispatchEvent(new Event("awpa-key-change"));
    toast.success(key.trim() ? "API key saved" : "API key removed");
  };
  const clear = () => { setKey(""); localStorage.removeItem(KEY_STORAGE); setSaved(false); window.dispatchEvent(new Event("awpa-key-change")); toast.success("API key removed"); };

  return (
    <div className="max-w-2xl">
      <PageHeader title="Settings" desc="Connect an AI provider so the tools can generate real responses." icon={<Settings className="size-6" />} />
      <Panel className="space-y-5">
        <div className="flex items-center gap-2 text-sm">
          <span className={`size-2.5 rounded-full ${saved ? "bg-primary shadow-glow" : "bg-muted-foreground"}`} />
          {saved ? "API key connected" : "No API key connected"}
        </div>
        <div className="space-y-1.5"><Label htmlFor="key">OpenAI API key</Label><Input id="key" type="password" autoComplete="off" value={key} onChange={(e) => setKey(e.target.value)} placeholder="sk-..." /></div>
        <div className="space-y-1.5"><Label htmlFor="model">Model</Label><Input id="model" value={model} onChange={(e) => setModel(e.target.value)} /><p className="text-xs text-muted-foreground">Default: {DEFAULT_MODEL} (fast and low cost).</p></div>
        <div className="flex gap-2"><Button onClick={save} className="bg-gradient-brand shadow-glow">Save</Button><Button variant="outline" onClick={clear}>Remove key</Button></div>
      </Panel>
      <Panel className="mt-6 space-y-3 text-sm">
        <h2 className="font-semibold">How to connect (2 minutes)</h2>
        <ol className="list-decimal space-y-1.5 pl-5 text-muted-foreground">
          <li>Sign in at <a className="text-primary underline" href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer">platform.openai.com/api-keys <ExternalLink className="inline size-3" /></a>.</li>
          <li>Click <strong>Create new secret key</strong> and copy it.</li>
          <li>Make sure your OpenAI account has billing or credits set up.</li>
          <li>Paste the key above and click <strong>Save</strong>.</li>
        </ol>
        <p className="text-xs text-muted-foreground">Your key is stored only in this browser and sent directly to OpenAI. Don't use this on shared computers, and never share a published link with your key saved in someone else's browser.</p>
      </Panel>
    </div>
  );
}
