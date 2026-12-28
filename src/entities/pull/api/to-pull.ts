import { MAX_DESCRIPTION_CHARS } from "../config/limits";
import type { Pull, PullRef, PullState } from "../model/types";
import type { GitHubDetails, GitHubFile } from "./schemas";
import { toPullFiles } from "./to-pull-files";

/** The name GitHub itself shows for a deleted account. */
const DELETED_AUTHOR = "ghost";

const toPullState = ({ merged, draft, state }: GitHubDetails): PullState => {
  if (merged) {
    return "merged";
  }

  return draft && state === "open" ? "draft" : state;
};

/** Keeps only what a review needs from GitHub's answers. */
export const toPull = (
  ref: PullRef,
  details: GitHubDetails,
  files: readonly GitHubFile[],
): Pull => ({
  ref,
  url: details.html_url,
  head: details.head.sha,
  title: details.title,
  author: details.user?.login ?? DELETED_AUTHOR,
  description: (details.body ?? "").slice(0, MAX_DESCRIPTION_CHARS),
  state: toPullState(details),
  additions: details.additions,
  deletions: details.deletions,
  changedFiles: details.changed_files,
  files: toPullFiles(files),
});
