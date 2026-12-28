import type { Result } from "@/shared/lib";

export interface PullRef {
  owner: string;
  repo: string;
  number: number;
}

export type PullState = "open" | "closed" | "merged" | "draft";

export const FILE_STATUSES = [
  "added",
  "removed",
  "modified",
  "renamed",
  "copied",
  "changed",
  "unchanged",
] as const;

export type FileStatus = (typeof FILE_STATUSES)[number];

export interface PullFile {
  path: string;
  previousPath: string | null;
  status: FileStatus;
  additions: number;
  deletions: number;
  /** Null without a text diff to review: a binary file, or one too long. */
  patch: string | null;
}

export interface Pull {
  ref: PullRef;
  url: string;
  /** The commit this diff belongs to. */
  head: string;
  title: string;
  author: string;
  description: string;
  state: PullState;
  additions: number;
  deletions: number;
  /** GitHub's own count, which can be higher than the files loaded here. */
  changedFiles: number;
  files: readonly PullFile[];
}

/** A problem that needs no more than its name. */
export interface PlainProblem {
  kind: "missing" | "tooMany" | "unavailable";
}

export interface RateLimitProblem {
  kind: "rateLimited";
  /** When GitHub answers again, in milliseconds. Null when it does not say. */
  retryAt: number | null;
}

/** Why a pull request cannot be shown. */
export type PullProblem = PlainProblem | RateLimitProblem;

export type PullResult = Result<Pull, PullProblem>;

/** Why a changed file cannot be read as a whole. */
export type FileProblem = "missing" | "tooLong" | "unavailable";
