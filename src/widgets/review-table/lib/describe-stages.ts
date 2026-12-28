import {
  countChecks,
  getFindings,
  getPhase,
  getProblems,
  type Problem,
  type ReviewerState,
  type ReviewState,
  SEVERITIES,
} from "@/features/run-review";
import { REVIEWER_IDS } from "@/entities/reviewer";
import { formatCount } from "@/shared/lib";

/** One stage of the review: its figure and the sentence that explains it. */
export interface Stage {
  value: string;
  /** What the figure counts. */
  unit?: string;
  text: string;
  /** Whether the review came this far. */
  isReached: boolean;
}

const sumUp = (
  review: ReviewState,
  count: (reviewer: ReviewerState) => number,
): number => REVIEWER_IDS.reduce((total, id) => total + count(review[id]), 0);

export const describeReading = (
  review: ReviewState,
  fileCount: number,
): Stage => ({
  value: String(sumUp(review, ({ read }) => read.length)),
  unit: `of ${formatCount(fileCount * REVIEWER_IDS.length, "file")}`,
  text: `Each of the four reviewers opens ${formatCount(fileCount, "file")}.`,
  isReached: getPhase(review) !== "ready",
});

const describeCheck = (review: ReviewState): string => {
  const checking = sumUp(review, (state) => countChecks(state, "checking"));
  const disproved = sumUp(review, (state) => countChecks(state, "disproved"));
  const unfinished = sumUp(review, (state) => countChecks(state, "unfinished"));

  if (checking > 0) {
    return `A second check tests ${checking} more now.`;
  }

  if (unfinished > 0) {
    return `The second check did not finish for ${formatCount(unfinished, "finding")}.`;
  }

  return disproved > 0
    ? `A second check disproved ${disproved} more.`
    : "A second check tries to disprove each one.";
};

export const describeChecking = (review: ReviewState): Stage => {
  const { length } = getFindings(review);

  return {
    value: String(length),
    unit: length === 1 ? "finding kept" : "findings kept",
    text: describeCheck(review),
    isReached: sumUp(review, ({ checks }) => checks.length) > 0,
  };
};

/** How many problems there are of each severity, such as "1 high, 2 low". */
const describeSeverities = (problems: readonly Problem[]): string => {
  const counts = SEVERITIES.map((severity) => ({
    severity,
    count: problems.filter((problem) => problem.severity === severity).length,
  }));

  return counts
    .filter(({ count }) => count > 0)
    .map(({ severity, count }) => `${count} ${severity}`)
    .join(", ");
};

const LEAD_WAITS: Stage = {
  value: "Waiting",
  text: "A lead joins the findings with one cause.",
  isReached: false,
};

const LEAD_WEIGHS: Stage = {
  value: "Weighing",
  text: "The lead joins the findings with one cause.",
  isReached: true,
};

const describeProblems = (review: ReviewState): Stage => {
  const problems = getProblems(review);
  const { length } = problems;

  return {
    value: String(length),
    unit: length === 1 ? "problem" : "problems",
    text:
      length === 0
        ? "There is nothing to decide."
        : `By severity: ${describeSeverities(problems)}.`,
    isReached: length > 0,
  };
};

export const describeDeciding = (review: ReviewState): Stage => {
  const { status } = review.verdict;

  if (status === "deciding") {
    return LEAD_WEIGHS;
  }

  return status === "concluding" || getPhase(review) === "done"
    ? describeProblems(review)
    : LEAD_WAITS;
};
