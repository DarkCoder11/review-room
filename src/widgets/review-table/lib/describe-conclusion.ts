import type { VerdictState } from "@/features/run-review";

import { LEAD_IS_READING, NO_CONCLUSION, NO_VERDICT } from "../config/texts";

/** A conclusion that is being written is shown live instead. */
type DescribedVerdict = Exclude<VerdictState, { status: "concluding" }>;

/** What the lead concluded, or why there is no conclusion. */
export const describeConclusion = (
  verdict: DescribedVerdict,
  getFailureReason: (error: unknown) => string,
): string => {
  if (verdict.status === "deciding") {
    return LEAD_IS_READING;
  }

  if (verdict.status === "given") {
    return verdict.conclusion || NO_CONCLUSION;
  }

  if (verdict.status === "failed") {
    return `The lead could not give a verdict. ${getFailureReason(verdict.error)} Each finding stands on its own here.`;
  }

  return NO_VERDICT;
};
