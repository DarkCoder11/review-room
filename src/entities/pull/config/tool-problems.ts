import type { FileProblem, PullProblem } from "../model/types";

type ToolProblem = PullProblem["kind"] | "changed" | "silent";

/**
 * What a tool answers when the pull request itself cannot be read, and not
 * because of what a model asked for.
 */
export const TOOL_PROBLEM_TEXTS: Record<ToolProblem, string> = {
  missing: "This pull request does not exist or is private.",
  rateLimited: "GitHub’s request limit is reached. Try again later.",
  unavailable: "GitHub could not be read. Try again later.",
  tooMany: "Too many requests from this address. Try again later.",
  silent: "Review Room did not answer in time. Try again in a minute.",
  changed:
    "The pull request changed since this page was opened. Reload the page.",
};

/** What a tool answers when it cannot give a whole file that it should have. */
export const FILE_PROBLEM_TEXTS: Record<FileProblem, string> = {
  missing: "GitHub has no text for this file.",
  tooLong: "This file is too long to read as a whole.",
  unavailable: "The whole file could not be read.",
};
