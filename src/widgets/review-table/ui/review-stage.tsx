import type { ReactNode } from "react";

import { cx } from "@/shared/lib";

import type { Stage } from "../lib/describe-stages";

interface ReviewStageProps {
  name: string;
  stage: Stage;
  /** The figure again, as something to look at. */
  children: ReactNode;
}

/** One of the three stages of a review. Its line fills once it is reached. */
export const ReviewStage = ({ name, stage, children }: ReviewStageProps) => {
  const { value, unit, text, isReached } = stage;

  return (
    <li
      className={cx(
        "grid content-start gap-3 border-t-3 pt-4",
        "transition-[border-color] duration-300",
        isReached ? "border-ink" : "border-white/14",
      )}
    >
      <div
        className={cx(
          "flex items-baseline justify-between gap-x-4",
          "sm:grid sm:justify-start sm:gap-y-3",
        )}
      >
        <h4 className="text-md tracking-normal">{name}</h4>
        <p className={isReached ? undefined : "text-ink-soft"}>
          <span className="font-display text-title leading-none font-bold tabular-nums">
            {value}
          </span>
          {unit ? (
            <span className="text-base text-caption lg:text-lg"> {unit}</span>
          ) : null}
        </p>
      </div>
      <div className="flex min-h-6 flex-wrap content-center items-center gap-1.5">
        {children}
      </div>
      <p
        className={cx(
          "min-h-[2lh] text-md leading-[1.45] text-caption",
          "min-[22.5rem]:min-h-[1lh] sm:min-h-[3lh] lg:min-h-[2lh]",
        )}
      >
        {text}
      </p>
    </li>
  );
};
