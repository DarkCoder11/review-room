import {
  getFindings,
  getPhase,
  getStatuses,
  isWorking,
  type ReviewState,
  type Verdict,
} from "@/features/run-review";
import { formatCount } from "@/shared/lib";

import { DECISION_TEXTS } from "../config/texts";

const describeFindings = (review: ReviewState): string => {
  const { length } = getFindings(review);

  return length === 0 ? "no findings" : formatCount(length, "finding");
};

const describeProgress = (review: ReviewState): string => {
  if (review.verdict.status === "deciding") {
    return `The lead is weighing ${describeFindings(review)}.`;
  }

  if (review.verdict.status === "concluding") {
    return "The lead is writing the conclusion.";
  }

  const working = getStatuses(review).filter(isWorking).length;
  const reviewers = formatCount(working, "reviewer");

  return `${reviewers} at work, ${describeFindings(review)} so far.`;
};

/** The first problem decides, because it is the most serious one. */
const describeVerdict = (
  { problems }: Verdict,
  hasFailures: boolean,
): string => {
  const decision = DECISION_TEXTS[problems[0]?.severity ?? "low"];

  return hasFailures ? `${decision} Not every reviewer finished.` : decision;
};

const describeEnding = (review: ReviewState): string => {
  const statuses = getStatuses(review);
  const findings = describeFindings(review);

  if (statuses.every((status) => status === "failed")) {
    return "No reviewer could finish. The reason is under each name.";
  }

  if (review.verdict.status === "stopped") {
    return `You stopped the review before the verdict, with ${findings}.`;
  }

  if (statuses.includes("stopped")) {
    return `You stopped the review with ${findings}.`;
  }

  const hasFailures = statuses.includes("failed");

  if (review.verdict.status === "given") {
    return describeVerdict(review.verdict, hasFailures);
  }

  if (hasFailures) {
    return `The review ended with ${findings}, but not every reviewer finished.`;
  }

  if (getFindings(review).length === 0) {
    return "Every reviewer finished and found nothing. That is not proof that the change is safe.";
  }

  if (review.verdict.status === "failed") {
    return `The review ended with ${findings}, but without a verdict.`;
  }

  return `The review is finished with ${findings}.`;
};

export const describeReview = (review: ReviewState): string =>
  getPhase(review) === "running"
    ? describeProgress(review)
    : describeEnding(review);
