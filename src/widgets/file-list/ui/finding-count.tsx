import { cx } from "@/shared/lib";

interface FindingCountProps {
  count: number;
}

export const FindingCount = ({ count }: FindingCountProps) => (
  <span
    className={cx(
      "min-w-6.5 rounded-2xl bg-ink px-2 py-0.5 text-center text-floor",
      "text-sm font-bold tabular-nums",
    )}
  >
    {count}
    <span className="sr-only">{count === 1 ? " finding" : " findings"}</span>
  </span>
);
