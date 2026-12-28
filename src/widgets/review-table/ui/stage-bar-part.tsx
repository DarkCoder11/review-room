import type { ReviewerId } from "@/entities/reviewer";
import { cx } from "@/shared/lib";

interface StageBarPartProps {
  /** Gives the part the color of this reviewer. */
  reviewer: ReviewerId;
  /** How much of the bar it fills, from 0 to 1. */
  share: number;
}

export const StageBarPart = ({ reviewer, share }: StageBarPartProps) => (
  <span
    className={cx(
      "w-[calc(var(--share)*100%)] bg-seat",
      "transition-[width] duration-600 ease-settle",
      "motion-reduce:transition-none",
    )}
    style={{ "--share": share.toFixed(3) }}
    data-reviewer={reviewer}
  />
);
