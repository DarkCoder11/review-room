import type { FileStatus, LineKind } from "@/entities/pull";

export const LINE_SIGNS: Record<LineKind, string> = {
  added: "+",
  removed: "\u2212",
  context: "",
};

export const STATUS_TEXTS: Record<FileStatus, string> = {
  added: "New file",
  removed: "Deleted file",
  modified: "Changed",
  renamed: "Renamed",
  copied: "Copied",
  changed: "Changed",
  unchanged: "Unchanged",
};
