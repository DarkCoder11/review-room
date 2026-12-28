import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

import type { Pull, PullFile } from "@/entities/pull";

import { toSuccess } from "./tool-result";

const toFileEntry = ({ patch, ...file }: PullFile) => ({
  ...file,
  hasDiff: patch !== null,
});

/** The pull request without its diffs, which a reviewer reads file by file. */
export const answerOverview = (pull: Pull): CallToolResult =>
  toSuccess({
    title: pull.title,
    author: pull.author,
    state: pull.state,
    description: pull.description,
    changedFiles: pull.changedFiles,
    files: pull.files.map(toFileEntry),
  });
