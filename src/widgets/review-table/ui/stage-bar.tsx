import type { ReactNode } from "react";

interface StageBarProps {
  children?: ReactNode;
}

/** A bar that its parts fill from the left, or an empty one without parts. */
export const StageBar = ({ children }: StageBarProps) => (
  <div
    className="flex h-3 w-full gap-0.5 overflow-hidden rounded-2xl bg-white/14"
    aria-hidden="true"
  >
    {children}
  </div>
);
