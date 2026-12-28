import { Chair, type Reviewer } from "@/entities/reviewer";
import { cx } from "@/shared/lib";

import { SEAT_SIDES } from "../config/seats";

interface ReviewerSeatProps {
  reviewer: Reviewer;
  side: keyof typeof SEAT_SIDES;
}

export const ReviewerSeat = ({ reviewer, side }: ReviewerSeatProps) => (
  <div
    className={cx(
      "flex items-center gap-4.5 text-center",
      "px-[clamp(0rem,3vw-0.75rem,3rem)]",
      SEAT_SIDES[side],
    )}
  >
    <Chair reviewer={reviewer.id} place="arriving" />
    <div>
      <h2 className="text-reviewer">{reviewer.name}</h2>
      <p className="mt-1 max-w-[32ch] text-md leading-[1.45] text-ink-soft">
        {reviewer.focus}
      </p>
    </div>
  </div>
);
