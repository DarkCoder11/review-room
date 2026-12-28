import { cx } from "@/shared/lib";

import { CHAIR_STYLES, type ChairPlace } from "../config/shapes";
import type { ReviewerId } from "../model/reviewers";

interface ChairProps {
  reviewer: ReviewerId;
  place: ChairPlace;
}

/** A chair stands back from the table until its reviewer sits down. */
export const Chair = ({ reviewer, place }: ChairProps) => (
  <span
    className={cx(
      "block h-[clamp(1.125rem,2.4vw,1.75rem)] w-[clamp(3.5rem,12vw,8rem)]",
      "rounded-t-[2rem] rounded-b-md bg-seat",
      "transition-transform duration-700 ease-settle",
      "motion-reduce:transition-none",
      CHAIR_STYLES[place],
    )}
    data-reviewer={reviewer}
    aria-hidden="true"
  />
);
