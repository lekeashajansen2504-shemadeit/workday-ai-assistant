// Browser-side AI client. The user's own OpenAI key is kept in this browser's localStorage only.
export const KEY_STORAGE = "awpa_openai_key";
export const MODEL_STORAGE = "awpa_openai_model";
export const DEFAULT_MODEL = "gpt-4o-mini";

export function getApiKey(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(KEY_STORAGE) ?? "";
}
export function getModel(): string {
  if (typeof window === "undefined") return DEFAULT_MODEL;
  return localStorage.getItem(MODEL_STORAGE) || DEFAULT_MODEL;
}

export class MissingKeyError extends Error {
  constructor() {
    super("No API key connected. Open Settings to add your OpenAI API key.");
  }
}

export async function askAI(system: string, user: string, json = false): Promise<string> {
  const key = getApiKey();
  if (!key) throw new MissingKeyError();
  let res: Response;
  try {
    res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: getModel(),
        temperature: 0.7,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        ...(json ? { response_format: { type: "json_object" } } : {}),
      }),
    });
  } catch {
    throw new Error("Could not reach the AI service. Check your internet connection.");
  }
  if (!res.ok) {
    if (res.status === 401) throw new Error("Your API key was rejected. Check it in Settings.");
    if (res.status === 429) throw new Error("Rate limit or quota reached on your OpenAI account. Try again shortly or check billing.");
    let msg = `AI request failed (${res.status}).`;
    try {
      const j = (await res.json()) as { error?: { message?: string } };
      if (j.error?.message) msg = j.error.message;
    } catch { /* ignore */ }
    throw new Error(msg);
  }
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("The AI returned an empty response. Please try again.");
  return content.trim();
}

export async function askAIJson<T>(system: string, user: string): Promise<T> {
  const raw = await askAI(system + "\nRespond ONLY with valid JSON.", user, true);
  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new Error("The AI response could not be read. Please try again.");
  }
}
