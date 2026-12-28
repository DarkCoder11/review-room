import type { ToolAnnotations } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";

import { MAX_PATH_CHARS, OVERVIEW_TOOL_NAME } from "@/entities/pull";

import { MAX_PAGES } from "../config/limits";

const READ_ONLY = {
  readOnlyHint: true,
  openWorldHint: true,
} as const satisfies ToolAnnotations;

export const OVERVIEW_TOOL = {
  title: "Read the pull request",
  description:
    "The title, description and changed files of the pull request under review, as JSON. Files with hasDiff false have no text diff to read. Call it first.",
  annotations: READ_ONLY,
};

const filePageSchema = z.object({
  path: z
    .string()
    .min(1)
    .max(MAX_PATH_CHARS)
    .describe(
      `The path of the file, exactly as ${OVERVIEW_TOOL_NAME} gives it.`,
    ),
  page: z
    .number()
    .int()
    .min(1)
    .max(MAX_PAGES)
    .default(1)
    .describe("The page to read, from 1 to the pages value of the result."),
});

export type FilePageArgs = z.infer<typeof filePageSchema>;

export const FILE_DIFF_TOOL = {
  title: "Read the diff of a file",
  description:
    "The diff of one changed file, as JSON with numbered lines. A line starting with + was added and one starting with - was removed, each followed by its line number; the other lines are unchanged. Removed lines carry their number in the old file, all others in the new file. A long diff has several pages.",
  inputSchema: filePageSchema,
  annotations: READ_ONLY,
};

export const FILE_TOOL = {
  title: "Read a whole changed file",
  description:
    "One changed file from its first to its last line, as JSON with numbered lines, the way the pull request leaves it. Use it when a judgment depends on code around the diff, such as a function that a changed line calls. Files that the pull request does not change cannot be read. A long file has several pages.",
  inputSchema: filePageSchema,
  annotations: READ_ONLY,
};
