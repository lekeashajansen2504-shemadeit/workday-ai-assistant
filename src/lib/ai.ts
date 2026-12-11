// Browser side: calls the Lovable AI server function. No API key is stored in the browser.
import { useServerFn } from "@tanstack/react-start";
import { askLovableAI, type AIResult } from "@/lib/ai.functions";

export function textFromResult(result: AIResult): string {
  if (!result.ok) throw new Error(result.message);
  return result.text;
}

export function parseAIJson<T>(raw: string): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new Error("The AI response could not be read. Please try again.");
  }
}

export function useAI() {
  const run = useServerFn(askLovableAI);

  const ask = async (system: string, user: string) => textFromResult(await run({ data: { system, user } }));

  const askJson = async <T>(system: string, user: string, schema: Record<string, unknown>): Promise<T> =>
    parseAIJson<T>(textFromResult(await run({ data: { system, user, schema } })));

  return { ask, askJson };
}
