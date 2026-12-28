import type { Problem } from "@/features/run-review";
import { cx } from "@/shared/lib";
import { Button } from "@/shared/ui";

import { COPY_TEXTS } from "../config/texts";
import { describeDecisions } from "../lib/describe-decisions";
import type { Decisions } from "../model/decisions";
import { useCopy } from "../model/use-copy";

interface DecisionBarProps {
  problems: readonly Problem[];
  decisions: Decisions;
  /** The review as Markdown, or nothing while no problem is accepted. */
  text: string;
}

/** Stays in reach while the visitor goes through the problems. */
export const DecisionBar = ({
  problems,
  decisions,
  text,
}: DecisionBarProps) => {
  const { status, copy } = useCopy(text);

  return (
    <div
      className={cx(
        "tall:sticky tall:bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-10",
        "grid items-center gap-x-4 gap-y-2.5",
        "min-[22.5rem]:grid-cols-[minmax(0,1fr)_auto]",
        "rounded-[1.25rem] bg-table-deep p-2.5 shadow-bar min-[22.5rem]:pl-4",
        "sm:gap-x-6 sm:p-3 sm:pl-6",
      )}
    >
      <p
        className="px-1 text-md leading-[1.35] font-semibold tabular-nums sm:text-base"
        role="status"
      >
        {status === "waiting"
          ? describeDecisions(problems, decisions)
          : COPY_TEXTS[status]}
      </p>
      <Button type="button" onClick={copy} disabled={text === ""}>
        Copy the review
      </Button>
    </div>
  );
};
