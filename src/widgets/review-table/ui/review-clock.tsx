import { useReview } from "@/features/run-review";
import { cx } from "@/shared/lib";

import { formatDuration } from "../lib/format-duration";
import { useElapsedSeconds } from "../model/use-elapsed-seconds";

/** How long the review takes. A component of its own, because it ticks. */
export const ReviewClock = () => {
  const { state } = useReview();
  const { startedAt, phase } = state;
  const seconds = useElapsedSeconds(startedAt, phase === "running");

  return (
    <p
      className={cx(
        "min-w-[2.4em] text-right font-display text-title leading-none",
        "font-bold tabular-nums",
        phase === "ready" && "text-ink-soft",
      )}
    >
      <span className="sr-only">Time: </span>
      {formatDuration(seconds)}
    </p>
  );
};
