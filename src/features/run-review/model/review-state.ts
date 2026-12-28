import type { ReviewerId } from "@/entities/reviewer";

import type { Finding } from "./finding";
import type { VerdictState } from "./verdict";

export type ReviewerStatus =
  "idle" | "running" | "waiting" | "finished" | "failed" | "stopped";

/**
 * A second check that still runs, or how it ended. The finding of an unfinished
 * check is shown too, and the page says so.
 */
export type CheckState = "checking" | "kept" | "disproved" | "unfinished";

export interface ReviewerState {
  status: ReviewerStatus;
  /** Every file this reviewer opened. The last one is the latest. */
  read: readonly string[];
  findings: readonly Finding[];
  /** The second check of each finding, in the order they began. */
  checks: readonly CheckState[];
  /** Reports that were incomplete or not on the diff. */
  refused: number;
  summary: string;
  error: unknown;
}

export interface ReviewState
  extends Readonly<Record<ReviewerId, ReviewerState>> {
  readonly verdict: VerdictState;
}

export type ReviewPhase = "ready" | "running" | "done";
