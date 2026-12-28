import {
  getLineNumber,
  type LineKind,
  type PatchLine,
  parsePatch,
} from "@/entities/pull";

import { toPages } from "./to-pages";

const MARKS: Record<LineKind, string> = {
  added: "+",
  removed: "-",
  context: " ",
};

const formatLine = (line: PatchLine): string =>
  line.kind === "hunk"
    ? line.text
    : `${MARKS[line.kind]}${getLineNumber(line)} | ${line.text}`;

/** The pages of a diff with numbered lines. */
export const paginateDiff = (patch: string): string[] =>
  toPages(parsePatch(patch).map(formatLine));
