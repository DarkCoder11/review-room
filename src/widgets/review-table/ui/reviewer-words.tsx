import { isWorking, type ReviewerState } from "@/features/run-review";
import type { ReviewerId } from "@/entities/reviewer";
import { InlineCode } from "@/shared/ui";

import { LiveWords } from "./live-words";

interface ReviewerWordsProps {
  reviewer: ReviewerId;
  state: ReviewerState;
}

/**
 * What a reviewer says while it works, and its summary in the same place once
 * it ended. There is room for three lines, and the newest live ones stay in
 * view, so that the findings under it do not move.
 */
export const ReviewerWords = ({ reviewer, state }: ReviewerWordsProps) => {
  const { status, summary } = state;

  if (isWorking(status)) {
    return (
      <div className="h-[3lh] text-md leading-normal text-caption">
        <div className="flex max-h-full flex-col justify-end overflow-hidden">
          <p className="flex-none">
            <LiveWords speaker={reviewer} />
          </p>
        </div>
      </div>
    );
  }

  if (status !== "finished" || summary === "") {
    return null;
  }

  return (
    <p className="min-h-[3lh] text-md leading-normal text-caption">
      <InlineCode text={summary} />
    </p>
  );
};
