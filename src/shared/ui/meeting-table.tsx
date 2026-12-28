import type { ReactNode } from "react";

import { cx } from "@/shared/lib";

interface MeetingTableProps {
  className?: string;
  children: ReactNode;
}

/** The dark green table everything important lies on. */
export const MeetingTable = ({ className, children }: MeetingTableProps) => (
  <div
    className={cx(
      "tabletop relative px-table py-[clamp(1.5rem,3.6vw,3rem)]",
      "rounded-[clamp(1.75rem,4vw,3rem)] bg-table text-ink shadow-table",
      className,
    )}
  >
    {children}
  </div>
);
