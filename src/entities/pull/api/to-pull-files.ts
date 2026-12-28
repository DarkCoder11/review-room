import { MAX_PATCH_CHARS, MAX_TOTAL_PATCH_CHARS } from "../config/limits";
import type { PullFile } from "../model/types";
import type { GitHubFile } from "./schemas";

const toPullFile = (file: GitHubFile, patch: string | null): PullFile => ({
  path: file.filename,
  previousPath: file.previous_filename ?? null,
  status: file.status,
  additions: file.additions,
  deletions: file.deletions,
  patch,
});

/** Keeps every file, but drops the diffs that are too long to review. */
export const toPullFiles = (files: readonly GitHubFile[]): PullFile[] => {
  let charsLeft = MAX_TOTAL_PATCH_CHARS;

  return files.map((file) => {
    const { patch } = file;

    if (!patch || patch.length > Math.min(MAX_PATCH_CHARS, charsLeft)) {
      return toPullFile(file, null);
    }

    charsLeft -= patch.length;

    return toPullFile(file, patch);
  });
};
