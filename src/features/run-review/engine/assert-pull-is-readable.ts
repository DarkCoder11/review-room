import type { ToolSource } from "@tensorpass/aiconnect";

import { OVERVIEW_TOOL_NAME } from "@/entities/pull";

import { findToolProblem, type ToolResult } from "../lib/tool-problem";
import { untilAborted } from "../lib/until-aborted";
import { ReviewProblem } from "../model/review-problem";

const readOverview = async (
  tools: ToolSource,
  signal: AbortSignal,
): Promise<ToolResult> => {
  try {
    // The tools do not listen to the signal while they connect.
    return await Promise.race([
      tools.callTool(OVERVIEW_TOOL_NAME, {}, { signal }),
      untilAborted(signal),
    ]);
  } catch (cause) {
    // Without this, a failure of this site would be explained to the visitor
    // as a failure of their AI account.
    throw new ReviewProblem(
      "Review Room could not read the pull request. Try again in a minute.",
      { cause },
    );
  }
};

/**
 * Reads the pull request once, before any reviewer spends the visitor's account
 * on one that cannot be read.
 */
export const assertPullIsReadable = async (
  tools: ToolSource,
  signal: AbortSignal,
): Promise<void> => {
  const problem = findToolProblem(await readOverview(tools, signal));

  if (problem) {
    throw problem;
  }
};
