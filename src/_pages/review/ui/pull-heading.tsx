import type { Pull } from "@/entities/pull";
import { cx } from "@/shared/lib";
import { InlineCode } from "@/shared/ui";

import { STATE_TEXTS } from "../config/texts";
import { describePull } from "../lib/describe-pull";

interface PullHeadingProps {
  pull: Pull;
}

export const PullHeading = ({ pull }: PullHeadingProps) => {
  const { owner, repo, number } = pull.ref;

  return (
    <div className="grid gap-3.5">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span
          className={cx(
            "rounded-2xl bg-ink px-3 py-0.5",
            "text-md font-semibold text-floor",
          )}
        >
          {STATE_TEXTS[pull.state]}
        </span>
        <a href={pull.url} target="_blank" rel="noreferrer" translate="no">
          {owner}/{repo} {number}
        </a>
      </p>
      <h1
        className={cx(
          "max-w-[40ch] text-title leading-[1.04] tracking-tighter",
          "[&_code]:py-0",
        )}
      >
        <InlineCode text={pull.title} />
      </h1>
      <p className="text-ink-soft">{describePull(pull)}</p>
    </div>
  );
};
