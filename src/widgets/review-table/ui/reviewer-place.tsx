import {
  countChecks,
  type ReviewerState,
  useReview,
} from "@/features/run-review";
import { type Reviewer, TableGlyph } from "@/entities/reviewer";

import {
  describeDisproved,
  describeRefused,
  describeReviewer,
} from "../lib/describe-reviewer";
import { useFailureReason } from "../model/use-failure-reason";
import { FindingLinks } from "./finding-links";
import { ReadingProgress } from "./reading-progress";
import { ReviewerNote } from "./reviewer-note";
import { ReviewerWords } from "./reviewer-words";

interface ReviewerPlaceProps {
  reviewer: Reviewer;
  state: ReviewerState;
}

export const ReviewerPlace = ({ reviewer, state }: ReviewerPlaceProps) => {
  const { status, read, findings, refused, error } = state;
  const { meta } = useReview();
  const { readableCount: fileCount } = meta;
  const getFailureReason = useFailureReason();
  const disproved = countChecks(state, "disproved");

  return (
    <li
      className="grid min-w-0 content-start gap-3"
      data-reviewer={reviewer.id}
    >
      <h3 className="flex items-center gap-2.5 text-xl">
        <TableGlyph seated={[reviewer.id]} />
        {reviewer.name}
      </h3>
      <ReadingProgress opened={read.length} total={fileCount} />
      <p className="text-md leading-normal sm:min-h-[3em]">
        {status === "failed"
          ? getFailureReason(error)
          : describeReviewer(status, { reviewer, state, fileCount })}
      </p>
      <ReviewerWords reviewer={reviewer.id} state={state} />
      {findings.length > 0 ? <FindingLinks findings={findings} /> : null}
      {refused > 0 ? (
        <ReviewerNote>{describeRefused(refused)}</ReviewerNote>
      ) : null}
      {disproved > 0 ? (
        <ReviewerNote>{describeDisproved(disproved)}</ReviewerNote>
      ) : null}
    </li>
  );
};
