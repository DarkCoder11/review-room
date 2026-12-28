import {
  getSeverity,
  SeverityBadge,
  UncheckedNote,
  useReview,
} from "@/features/run-review";
import { REVIEWERS_BY_ID, TableGlyph } from "@/entities/reviewer";
import { REVIEW_ANCHOR } from "@/shared/config";
import { cx } from "@/shared/lib";
import { InlineCode } from "@/shared/ui";

import type { PinnedFinding } from "../lib/pin-findings";
import { JumpLink } from "./jump-link";

export const FindingNote = ({ finding, nextId }: PinnedFinding) => {
  const { state } = useReview();
  const { review } = state;
  const titleId = `${finding.id}-title`;

  return (
    <tr data-reviewer={finding.reviewer}>
      <td
        className="px-5 pt-3 pb-5 font-sans text-base leading-normal sm:pl-18"
        colSpan={3}
      >
        <article
          id={finding.id}
          className={cx(
            "grid max-w-184 scroll-mt-32 gap-2 px-5 py-4.5",
            "rounded-[1.125rem] border-2 border-seat bg-sheet",
          )}
          tabIndex={-1}
          aria-labelledby={titleId}
        >
          <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-md">
            <TableGlyph seated={[finding.reviewer]} />
            <strong>{REVIEWERS_BY_ID[finding.reviewer].name}</strong>
            <SeverityBadge severity={getSeverity(review, finding)} />
          </p>
          <h4
            id={titleId}
            className="text-lg leading-[1.25] tracking-snug text-wrap"
          >
            <InlineCode text={finding.title} />
          </h4>
          <p>
            <InlineCode text={finding.explanation} />
          </p>
          <UncheckedNote finding={finding} />
          <p className="flex flex-wrap gap-x-5 gap-y-1 text-md font-semibold">
            {nextId ? <JumpLink target={nextId}>Next finding</JumpLink> : null}
            <JumpLink target={REVIEW_ANCHOR}>Back to the review</JumpLink>
          </p>
        </article>
      </td>
    </tr>
  );
};
