import type { ToolDefinition } from "@tensorpass/aiconnect";
import { z } from "zod";

import { verdictSchema } from "../model/verdict";
import { VERDICT_TOOL_NAME } from "./tool-names";

export const VERDICT_TOOL: ToolDefinition = {
  name: VERDICT_TOOL_NAME,
  title: "Record the problems",
  description:
    "Records the problems of the verdict for the visitor. It is refused unless every finding belongs to exactly one problem.",
  inputSchema: z.toJSONSchema(verdictSchema),
};
