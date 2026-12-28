import type { CheckState, ReviewState } from "@/features/run-review";
import { REVIEWER_IDS, type ReviewerId } from "@/entities/reviewer";

interface Token {
  id: string;
  reviewer: ReviewerId;
  state: CheckState;
}

/** One token for each finding that was checked. It keeps its place for good. */
export const getTokens = (review: ReviewState): Token[] =>
  REVIEWER_IDS.flatMap((reviewer) =>
    review[reviewer].checks.map((state, index) => ({
      id: `${reviewer}-${index}`,
      reviewer,
      state,
    })),
  );
