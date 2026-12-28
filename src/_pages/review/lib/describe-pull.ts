import type { Pull } from "@/entities/pull";
import { formatCount } from "@/shared/lib";

export const describePull = (pull: Pull): string => {
  const files = formatCount(pull.changedFiles, "file");
  const added = formatCount(pull.additions, "line");
  const removed = formatCount(pull.deletions, "line");

  return `By ${pull.author}. ${files} changed with ${added} added and ${removed} removed.`;
};
