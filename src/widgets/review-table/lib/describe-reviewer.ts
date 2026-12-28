import {
  countChecks,
  type ReviewerState,
  type ReviewerStatus,
} from "@/features/run-review";
import { getFileName } from "@/entities/pull";
import type { Reviewer } from "@/entities/reviewer";
import { formatCount } from "@/shared/lib";

interface ReviewerSituation {
  reviewer: Reviewer;
  state: ReviewerState;
  fileCount: number;
}

/** A failed reviewer is explained by its error instead. */
type DescribedStatus = Exclude<ReviewerStatus, "failed">;

const describeWork = ({ state }: ReviewerSituation): string => {
  if (countChecks(state, "checking") > 0) {
    return "Testing a finding with a second check…";
  }

  const path = state.read.at(-1);

  return path ? `Reading ${getFileName(path)}…` : "Reading the description…";
};

const describeResult = ({ state, fileCount }: ReviewerSituation): string => {
  const { length } = state.findings;
  const found = length === 0 ? "No findings" : formatCount(length, "finding");
  const files = formatCount(fileCount, "file");

  return `${found}. Opened ${state.read.length} of ${files}.`;
};

const STATUS_DESCRIBERS: Record<
  DescribedStatus,
  (situation: ReviewerSituation) => string
> = {
  idle: ({ reviewer }) => reviewer.focus,
  waiting: () => "Waiting for a free place on your account.",
  running: describeWork,
  finished: describeResult,
  stopped: (situation) => `Stopped. ${describeResult(situation)}`,
};

/** What one reviewer is doing, or how it ended. */
export const describeReviewer = (
  status: DescribedStatus,
  situation: ReviewerSituation,
): string => STATUS_DESCRIBERS[status](situation);

/** How many reports the check against the diff did not let through. */
export const describeRefused = (count: number): string => {
  const reports = count === 1 ? "1 report was" : `${count} reports were`;

  return `${reports} refused for being incomplete or not on the diff.`;
};

/** How many findings a second check disproved. */
export const describeDisproved = (count: number): string => {
  const findings = formatCount(count, "finding");

  return `A second check disproved ${findings}, not shown here.`;
};
