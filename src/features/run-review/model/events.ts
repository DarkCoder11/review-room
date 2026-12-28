import type { ReviewerId } from "@/entities/reviewer";

import type { Finding } from "./finding";
import type { VerdictState } from "./verdict";

/** A change that says everything with its type. */
interface Change<Type extends string> {
  type: Type;
}

interface ReadingChange extends Change<"reading"> {
  path: string;
}

interface FoundChange extends Change<"found"> {
  finding: Finding;
}

interface FinishedChange extends Change<"finished"> {
  summary: string;
}

interface FailedChange extends Change<"failed"> {
  error: unknown;
}

/** Everything that can happen to one reviewer. A new change is added here. */
export interface ReviewerChanges {
  started: Change<"started">;
  reading: ReadingChange;
  waiting: Change<"waiting">;
  resumed: Change<"resumed">;
  /** A second check of a finding begins. */
  checking: Change<"checking">;
  found: FoundChange;
  /** The report was incomplete or not on the diff. */
  refused: Change<"refused">;
  /** A second check disproved the finding. */
  rejected: Change<"rejected">;
  finished: FinishedChange;
  failed: FailedChange;
  stopped: Change<"stopped">;
}

export type ChangeType = keyof ReviewerChanges;

export type ReviewerChange = ReviewerChanges[ChangeType];

export type ReviewerEvent = { reviewer: ReviewerId } & ReviewerChange;

/** The lead starts, or ends with or without a verdict. */
interface VerdictEvent {
  type: "verdict";
  verdict: VerdictState;
}

export type ReviewEvent = ReviewerEvent | VerdictEvent;

export type ReviewListener = (event: ReviewEvent) => void;

export type ChangeListener = (change: ReviewerChange) => void;

/** A way to report the changes of this one reviewer. */
export const createReporter =
  (reviewer: ReviewerId, onEvent: ReviewListener): ChangeListener =>
  (change) =>
    onEvent({ reviewer, ...change });

/** Reports the same change for every reviewer. */
export const reportToAll = (
  reviewers: readonly ReviewerId[],
  change: ReviewerChange,
  onEvent: ReviewListener,
): void => {
  for (const reviewer of reviewers) {
    onEvent({
      reviewer,
      ...change,
    });
  }
};
