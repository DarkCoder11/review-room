import { cx } from "@/shared/lib";

import { ActionButton } from "./action-button";
import { ReviewClock } from "./review-clock";
import { ReviewStatus } from "./review-status";

export const ReviewControls = () => (
  <div
    className={cx(
      "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-5",
      "lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-x-8",
    )}
  >
    <ActionButton />
    <ReviewStatus />
    <ReviewClock />
  </div>
);
