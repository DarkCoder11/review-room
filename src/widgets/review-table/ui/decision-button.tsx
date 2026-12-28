import type { ReactNode } from "react";

import { cx } from "@/shared/lib";

interface DecisionButtonProps {
  isChosen: boolean;
  onToggle: () => void;
  children: ReactNode;
}

/** Fills in place when it is chosen. */
export const DecisionButton = ({
  isChosen,
  onToggle,
  children,
}: DecisionButtonProps) => (
  <button
    type="button"
    className={cx(
      "min-h-12 cursor-pointer scroll-mb-bar rounded-xl border-2 border-edge px-4",
      "text-md font-bold hover:bg-ink/10",
      "aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-sheet",
      // High contrast mode replaces the colors that show the choice.
      "forced-colors:aria-pressed:forced-color-adjust-none",
      "forced-colors:aria-pressed:bg-[Highlight]",
      "forced-colors:aria-pressed:text-[HighlightText]",
    )}
    aria-pressed={isChosen}
    onClick={onToggle}
  >
    {children}
  </button>
);
