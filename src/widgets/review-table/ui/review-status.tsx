import { useReview } from "@/features/run-review";
import { cx } from "@/shared/lib";

import { VERDICT_ANCHOR } from "../config/anchors";
import { VERDICT_LINK_TEXTS } from "../config/texts";
import { describeReview } from "../lib/describe-review";
import { useAccountText } from "../model/use-account-text";

/**
 * One sentence that says where the review stands. The same element in every
 * phase, so that a screen reader hears each change of it.
 */
export const ReviewStatus = () => {
  const { state } = useReview();
  const { review, phase } = state;
  const accountText = useAccountText();
  const linkText = VERDICT_LINK_TEXTS[review.verdict.status];

  return (
    <p
      className={cx(
        "col-span-2 row-start-2 max-w-[60ch]",
        "lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:content-center",
        // Room for the longest sentence, so that nothing under it moves.
        "min-h-[5.2em] sm:min-h-[3.9em] min-[70rem]:min-h-[2.6em]",
        "text-status leading-[1.3]",
      )}
      role="status"
    >
      {phase === "ready" ? accountText : describeReview(review)}{" "}
      {linkText ? (
        <a className="whitespace-nowrap" href={`#${VERDICT_ANCHOR}`}>
          {linkText}
        </a>
      ) : null}
    </p>
  );
};
