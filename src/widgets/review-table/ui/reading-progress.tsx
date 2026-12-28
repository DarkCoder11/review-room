import { cx, formatCount } from "@/shared/lib";

interface ReadingProgressProps {
  opened: number;
  total: number;
}

/** Fills as the reviewer opens the files of the pull request. */
export const ReadingProgress = ({ opened, total }: ReadingProgressProps) => {
  const progress = opened / Math.max(total, 1);

  return (
    <div
      role="progressbar"
      aria-label="Files opened"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={opened}
      aria-valuetext={`${opened} of ${formatCount(total, "file")}`}
      className={cx(
        "h-2 rounded-2xl bg-white/14",
        "bg-linear-to-r from-seat to-seat bg-no-repeat",
        "bg-size-[calc(var(--done)*100%)_100%]",
        "transition-[background-size] duration-600 ease-settle",
        "motion-reduce:transition-none",
      )}
      style={{ "--done": progress.toFixed(3) }}
    />
  );
};
