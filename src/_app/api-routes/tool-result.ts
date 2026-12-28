import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

export const toSuccess = (value: unknown): CallToolResult => ({
  content: [
    {
      type: "text",
      text: JSON.stringify(value),
    },
  ],
});

export const toFailure = (reason: string): CallToolResult => ({
  content: [
    {
      type: "text",
      text: reason,
    },
  ],
  isError: true,
});
