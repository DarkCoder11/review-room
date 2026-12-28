import type { ToolDefinition } from "@tensorpass/aiconnect";
import { z } from "zod";

import { reportSchema } from "../model/finding";
import { REPORT_TOOL_NAME } from "./tool-names";

export const REPORT_TOOL: ToolDefinition = {
  name: REPORT_TOOL_NAME,
  title: "Report a finding",
  description:
    "Records one problem on one line of the diff, for the visitor to read. A finding whose file or line is not in the diff is refused.",
  inputSchema: z.toJSONSchema(reportSchema),
};
