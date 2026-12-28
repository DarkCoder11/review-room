import { REVIEWER_IDS, type ReviewerId } from "@/entities/reviewer";

import { bySeverity, type Finding, type Severity } from "./finding";
import type {
  CheckState,
  ReviewerState,
  ReviewerStatus,
  ReviewPhase,
  ReviewState,
} from "./review-state";
import type { Problem, VerdictState } from "./verdict";

export const isWorking = (status: ReviewerStatus): boolean =>
  status === "running" || status === "waiting";

export const isLeadAtWork = ({ status }: VerdictState): boolean =>
  status === "deciding" || status === "concluding";

export const countChecks = (
  { checks }: ReviewerState,
  state: CheckState,
): number => checks.filter((check) => check === state).length;

export const getStatuses = (review: ReviewState): ReviewerStatus[] =>
  REVIEWER_IDS.map((id) => review[id].status);

export const getFindings = (review: ReviewState): Finding[] =>
  REVIEWER_IDS.flatMap((id) => review[id].findings);

export const getFailed = (review: ReviewState): ReviewerId[] =>
  REVIEWER_IDS.filter((id) => review[id].status === "failed");

export const getPhase = (review: ReviewState): ReviewPhase => {
  const statuses = getStatuses(review);

  if (statuses.every((status) => status === "idle")) {
    return "ready";
  }

  return statuses.some(isWorking) || isLeadAtWork(review.verdict)
    ? "running"
    : "done";
};

const toProblem = (finding: Finding): Problem => ({
  id: finding.id,
  title: finding.title,
  severity: finding.severity,
  findings: [finding],
});

/**
 * What the visitor decides about once the review is over, the worst first.
 * Without a verdict, each finding is a problem of its own.
 */
export const getProblems = (review: ReviewState): readonly Problem[] => {
  const { verdict } = review;

  if (verdict.status === "given" || verdict.status === "concluding") {
    return verdict.problems;
  }

  return getPhase(review) === "done"
    ? getFindings(review).map(toProblem).toSorted(bySeverity)
    : [];
};

/** The lead judges last, so its severity replaces the one of the reviewer. */
export const getSeverity = (
  review: ReviewState,
  { id, severity }: Finding,
): Severity => {
  const problem = getProblems(review).find(({ findings }) =>
    findings.some((finding) => finding.id === id),
  );

  return problem?.severity ?? severity;
};
