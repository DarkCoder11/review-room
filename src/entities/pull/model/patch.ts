/** The version of the file a line number counts in. */
export const SIDES = ["new", "old"] as const;

export type Side = (typeof SIDES)[number];

/** The header of a group of lines, such as "@@ -10,3 +10,4 @@". */
export interface HunkLine {
  kind: "hunk";
  text: string;
}

export interface AddedLine {
  kind: "added";
  text: string;
  new: number;
}

export interface RemovedLine {
  kind: "removed";
  text: string;
  old: number;
}

/** An unchanged line, which both versions of the file have. */
export interface ContextLine {
  kind: "context";
  text: string;
  old: number;
  new: number;
}

/** A line of the file itself, unlike the header of a hunk. */
export type CodeLine = AddedLine | RemovedLine | ContextLine;

export type LineKind = CodeLine["kind"];

export type PatchLine = HunkLine | CodeLine;
