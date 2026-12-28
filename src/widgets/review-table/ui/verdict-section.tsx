import { getProblems, isLeadAtWork, useReview } from "@/features/run-review";
import { cx } from "@/shared/lib";

import { VERDICT_ANCHOR } from "../config/anchors";
import { ProblemDecisions } from "./problem-decisions";
import { VerdictSummary } from "./verdict-summary";

/**
 * How the review ends. The conclusion is written here first and the problems
 * follow once it stands, so that nothing moves under the visitor's eyes.
 */
export const VerdictSection = () => {
  const { state } = useReview();
  const { review, phase } = state;
  const { verdict } = review;
  const problems = getProblems(review);
  const isWriting = isLeadAtWork(verdict);
  const isDecidable = phase === "done" && problems.length > 0;

  if (!isWriting && !isDecidable) {
    return null;
  }

  return (
    <section
      id={VERDICT_ANCHOR}
      className={cx(
        "mt-[clamp(2.5rem,5vw,4rem)] grid grid-cols-1",
        "scroll-mt-8 gap-[clamp(1.5rem,3vw,2.25rem)]",
      )}
      tabIndex={-1}
      aria-labelledby="verdict-title"
    >
      <div className="grid gap-4">
        <h3 id="verdict-title" className="text-section tracking-tighter">
          {isWriting || verdict.status === "given"
            ? "The verdict"
            : "What was found"}
        </h3>
        <VerdictSummary verdict={verdict} />
      </div>
      {isDecidable ? (
        <ProblemDecisions verdict={verdict} problems={problems} />
      ) : null}
    </section>
  );
};
