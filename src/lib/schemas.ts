// JSON shapes the AI must return for the structured tools (strict json_schema).
export const MEETING_SCHEMA: Record<string, unknown> = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "decisions", "actions"],
  properties: {
    summary: { type: "string" },
    decisions: { type: "array", items: { type: "string" } },
    actions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["task", "owner", "deadline"],
        properties: {
          task: { type: "string" },
          owner: { type: "string" },
          deadline: { type: "string" },
        },
      },
    },
  },
};

export const PLAN_SCHEMA: Record<string, unknown> = {
  type: "object",
  additionalProperties: false,
  required: ["overview", "blocks"],
  properties: {
    overview: { type: "string" },
    blocks: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["label", "items"],
        properties: {
          label: { type: "string" },
          items: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["time", "task", "priority", "duration", "deadline", "note"],
              properties: {
                time: { type: "string" },
                task: { type: "string" },
                priority: { type: "string" },
                duration: { type: "string" },
                deadline: { type: "string" },
                note: { type: "string" },
              },
            },
          },
        },
      },
    },
  },
};
