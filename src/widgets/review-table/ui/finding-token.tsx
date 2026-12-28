import type { CheckState } from "@/features/run-review";
import type { ReviewerId } from "@/entities/reviewer";
import { cx } from "@/shared/lib";

import { TOKEN_STYLES } from "../config/tokens";

interface FindingTokenProps {
  reviewer: ReviewerId;
  state: CheckState;
}

/** One finding on the table, in the color of whoever put it there. */
export const FindingToken = ({ reviewer, state }: FindingTokenProps) => (
  <span
    className={cx(
      "block size-4 flex-none rounded-full border-3",
      "transition-[background-color,scale] duration-300 ease-settle",
      "motion-reduce:transition-none",
      TOKEN_STYLES[state],
    )}
    data-reviewer={reviewer}
    aria-hidden="true"
  />
);
