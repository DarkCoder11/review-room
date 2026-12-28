import { isLeadAtWork, type VerdictState } from "@/features/run-review";
import { cx } from "@/shared/lib";
import { InlineCode } from "@/shared/ui";

import { LEAD_IS_READING } from "../config/texts";
import { describeConclusion } from "../lib/describe-conclusion";
import { useFailureReason } from "../model/use-failure-reason";
import { LiveWords } from "./live-words";

interface VerdictSummaryProps {
  verdict: VerdictState;
}

/** The conclusion of the lead, word by word while it is written. */
export const VerdictSummary = ({ verdict }: VerdictSummaryProps) => {
  const getFailureReason = useFailureReason();

  return (
    <p
      className={cx(
        "max-w-[58ch] text-status leading-normal",
        // Room for a usual conclusion, so that nothing under it moves.
        isLeadAtWork(verdict) && "min-h-[7lh] sm:min-h-[4lh]",
      )}
    >
      {verdict.status === "concluding" ? (
        <LiveWords speaker="lead" placeholder={LEAD_IS_READING} />
      ) : (
        <InlineCode text={describeConclusion(verdict, getFailureReason)} />
      )}
    </p>
  );
};
