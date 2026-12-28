import type { Finding } from "@/features/run-review";
import { getFileName } from "@/entities/pull";
import { cx } from "@/shared/lib";
import { InlineCode } from "@/shared/ui";

interface FindingLinksProps {
  findings: readonly Finding[];
}

export const FindingLinks = ({ findings }: FindingLinksProps) => (
  <ol className="grid gap-2">
    {findings.map(({ id, title, path, line }) => (
      <li key={id}>
        <a
          className={cx(
            "block rounded-[0.875rem] bg-white/9 px-3.5 py-3 no-underline",
            "text-md leading-[1.35] font-semibold",
            "transition-[background-color] hover:bg-white/15",
          )}
          href={`#${id}`}
        >
          <InlineCode text={title} />
          <span
            className="mt-1 block text-sm font-normal text-caption"
            translate="no"
          >
            {getFileName(path)}, line {line}
          </span>
        </a>
      </li>
    ))}
  </ol>
);
