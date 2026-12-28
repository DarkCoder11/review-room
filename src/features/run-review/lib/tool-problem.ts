import {
  isToolError,
  type ToolResultPart,
  toolError,
} from "@tensorpass/aiconnect";

import { FILE_PROBLEM_TEXTS, TOOL_PROBLEM_TEXTS } from "@/entities/pull";

import { ReviewProblem } from "../model/review-problem";

/** The SDK does not export the words it puts before a failure. */
const ERROR_PREFIX = toolError("");

/** What the SDK answers for this site when a call stays silent. */
const INTERRUPTED = "This action was interrupted.";

const SITE_PROBLEMS = new Set([
  ...Object.values(TOOL_PROBLEM_TEXTS),
  ...Object.values(FILE_PROBLEM_TEXTS),
]);

export type ToolResult = string | ToolResultPart[];

/** The error a tool answered with, as a problem the visitor can read. */
export const findToolProblem = (result: ToolResult): ReviewProblem | null => {
  if (typeof result !== "string" || !isToolError(result)) {
    return null;
  }

  const message = result.slice(ERROR_PREFIX.length);

  return new ReviewProblem(
    message.startsWith(INTERRUPTED) ? TOOL_PROBLEM_TEXTS.silent : message,
  );
};

/** Tells code that this site could not give from a wrong call of a model. */
export const isSiteProblem = ({ message }: ReviewProblem): boolean =>
  SITE_PROBLEMS.has(message);
