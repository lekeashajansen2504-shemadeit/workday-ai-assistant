import { describe, expect, it } from "vitest";

import { parseAIJson, textFromResult } from "@/lib/ai";

// The AI now runs on the server through Lovable AI, so the browser only ever
// sees a result that is either text or a clear message.
describe("AI responses", () => {
  it("returns the generated text when the AI succeeds", () => {
    expect(textFromResult({ ok: true, text: "Subject: Review move" })).toBe("Subject: Review move");
  });

  it("shows the AI service message when generation fails", () => {
    expect(() => textFromResult({ ok: false, message: "The AI is busy right now. Please wait a few seconds and try again." }))
      .toThrow("The AI is busy right now. Please wait a few seconds and try again.");
  });

  it("reads structured JSON the AI returns", () => {
    expect(parseAIJson<{ summary: string }>('{"summary":"Launch on 5 January"}')).toEqual({ summary: "Launch on 5 January" });
  });

  it("explains an unreadable AI response instead of crashing", () => {
    expect(() => parseAIJson("not json at all")).toThrow("The AI response could not be read. Please try again.");
  });
});
