import { getLineNumber, type PatchLine } from "@/entities/pull";
import type { ReviewerId } from "@/entities/reviewer";
import { cx } from "@/shared/lib";

import { LINE_TINTS } from "../config/styles";
import { LINE_SIGNS } from "../config/texts";
import { LineText } from "./line-text";

interface DiffLineProps {
  line: PatchLine;
  /** Colors the line when a finding is about it. */
  reviewer: ReviewerId | undefined;
}

export const DiffLine = ({ line, reviewer }: DiffLineProps) => {
  if (line.kind === "hunk") {
    return (
      <tr>
        <td className="px-5 py-2 text-ink-soft" colSpan={3} translate="no">
          <LineText text={line.text} />
        </td>
      </tr>
    );
  }

  return (
    <tr
      className={reviewer ? "bg-marked" : LINE_TINTS[line.kind]}
      data-reviewer={reviewer}
    >
      <td
        className={cx(
          "px-2 text-right wrap-normal tabular-nums select-none",
          !reviewer && "text-ink-soft",
        )}
      >
        {getLineNumber(line)}
      </td>
      <td className="text-center select-none">{LINE_SIGNS[line.kind]}</td>
      <td className="px-2" translate="no">
        <code className="whitespace-pre-wrap tab-2">
          <LineText text={line.text} />
        </code>
      </td>
    </tr>
  );
};
