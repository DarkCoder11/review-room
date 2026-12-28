import { getFileName, getFolderName } from "@/entities/pull";
import {
  REVIEWERS_BY_ID,
  type ReviewerId,
  TableGlyph,
} from "@/entities/reviewer";
import { cx } from "@/shared/lib";

import { FindingCount } from "./finding-count";

interface FileLinkProps {
  anchor: string;
  path: string;
  openedBy: readonly ReviewerId[];
  findingCount: number;
  isCurrent: boolean;
  onChoose: () => void;
}

export const FileLink = ({
  anchor,
  path,
  openedBy,
  findingCount,
  isCurrent,
  onChoose,
}: FileLinkProps) => {
  const names = openedBy.map((id) => REVIEWERS_BY_ID[id].name).join(", ");

  return (
    <a
      className={cx(
        "group grid min-h-11 items-center gap-3",
        "grid-cols-[auto_minmax(0,1fr)_auto]",
        "rounded-xl px-2.5 py-2 no-underline focus-visible:-outline-offset-3",
        "transition-[background-color]",
        "hover:bg-sheet aria-[current=location]:bg-active",
      )}
      href={`#${anchor}`}
      aria-current={isCurrent ? "location" : undefined}
      onClick={onChoose}
    >
      <TableGlyph seated={openedBy} />
      <span className="text-md leading-[1.3] font-semibold" translate="no">
        {getFileName(path)}
        <small
          className={cx(
            "block text-xs font-normal text-ink-soft",
            "group-aria-[current=location]:text-ink",
          )}
        >
          {getFolderName(path)}
        </small>
      </span>
      {names ? <span className="sr-only">Opened by {names}.</span> : null}
      {findingCount > 0 ? <FindingCount count={findingCount} /> : null}
    </a>
  );
};
