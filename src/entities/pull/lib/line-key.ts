import type { CodeLine, PatchLine, Side } from "../model/patch";

/** An unchanged line goes by its number in the new file. */
export const getLineNumber = (line: CodeLine): number =>
  line.kind === "removed" ? line.old : line.new;

export const toLineKey = (side: Side, line: number): string =>
  `${side}:${line}`;

/** Names one line of a diff. */
export const getLineKey = (line: PatchLine): string => {
  if (line.kind === "hunk") {
    return line.text;
  }

  const side = line.kind === "removed" ? "old" : "new";

  return toLineKey(side, getLineNumber(line));
};
