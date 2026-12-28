import type { Ref } from "react";

import { cx } from "@/shared/lib";
import { Button } from "@/shared/ui";

interface RestartDialogProps {
  ref: Ref<HTMLDialogElement>;
  onConfirm: () => void;
}

/** Asks before a new review clears the findings of the last one. */
export const RestartDialog = ({ ref, onConfirm }: RestartDialogProps) => (
  <dialog
    ref={ref}
    className={cx(
      "tabletop m-auto max-w-[min(32rem,calc(100vw-2rem))]",
      "rounded-[1.75rem] border border-edge p-[clamp(1.5rem,5vw,2.25rem)]",
      "bg-table text-ink backdrop:bg-scrim",
    )}
    aria-labelledby="restart-title"
  >
    <h3 id="restart-title" className="text-2xl">
      Start a new review?
    </h3>
    <p className="mt-3 mb-6">
      It clears the findings and your decisions on this page and uses your AI
      account again.
    </p>
    <form method="dialog" className="flex flex-wrap gap-3">
      <Button type="submit">Keep the findings</Button>
      <Button type="submit" variant="quiet" onClick={onConfirm}>
        Start a new review
      </Button>
    </form>
  </dialog>
);
