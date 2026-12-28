import type { PullFile } from "@/entities/pull";

import { STATUS_TEXTS } from "../config/texts";

export const describeFile = (file: PullFile): string => {
  const origin = file.previousPath ? ` from ${file.previousPath}` : "";
  const status = `${STATUS_TEXTS[file.status]}${origin}`;
  const added = file.additions.toLocaleString("en");
  const removed = file.deletions.toLocaleString("en");

  return `${status}, ${added} added, ${removed} removed`;
};
