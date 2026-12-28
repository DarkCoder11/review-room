import { getProblems, useReview } from "@/features/run-review";
import { REVIEWER_IDS } from "@/entities/reviewer";
import { cx } from "@/shared/lib";

import {
  describeChecking,
  describeDeciding,
  describeReading,
} from "../lib/describe-stages";
import { getTokens } from "../lib/get-tokens";
import { FindingToken } from "./finding-token";
import { ProblemPile } from "./problem-pile";
import { ReviewStage } from "./review-stage";
import { StageBar } from "./stage-bar";
import { StageBarPart } from "./stage-bar-part";

/**
 * How far the review is. Files fill the first stage, findings land in the
 * second as tokens, and the lead pushes them together in the third.
 */
export const ReviewStages = () => {
  const { state, meta } = useReview();
  const { review } = state;
  const { readableCount } = meta;
  const tokens = getTokens(review);
  const problems = getProblems(review);
  const readingCount = Math.max(1, readableCount * REVIEWER_IDS.length);

  return (
    <section
      className="mt-[clamp(1.75rem,3.4vw,2.5rem)]"
      aria-labelledby="stages-title"
    >
      <h3 id="stages-title" className="sr-only">
        Progress
      </h3>
      <ol
        className={cx(
          "grid grid-cols-1 gap-x-6 gap-y-7",
          "sm:grid-cols-3 lg:gap-x-8",
        )}
      >
        <ReviewStage name="Read" stage={describeReading(review, readableCount)}>
          <StageBar>
            {REVIEWER_IDS.map((id) => (
              <StageBarPart
                key={id}
                reviewer={id}
                share={review[id].read.length / readingCount}
              />
            ))}
          </StageBar>
        </ReviewStage>
        <ReviewStage name="Check" stage={describeChecking(review)}>
          {tokens.length === 0 ? <StageBar /> : null}
          {tokens.map(({ id, reviewer, state: tokenState }) => (
            <FindingToken key={id} reviewer={reviewer} state={tokenState} />
          ))}
        </ReviewStage>
        <ReviewStage name="Decide" stage={describeDeciding(review)}>
          {problems.length === 0 ? <StageBar /> : null}
          {problems.map((problem) => (
            <ProblemPile key={problem.id} problem={problem} />
          ))}
        </ReviewStage>
      </ol>
    </section>
  );
};
