import type { Finding } from "@/features/run-review";
import type { PullFile } from "@/entities/pull";

import { sortFindings } from "./sort-findings";

export interface PinnedFinding {
  finding: Finding;
  /** The finding below this one, so that a reader can walk through them all. */
  nextId: string | undefined;
}

/** Findings by file, each with a link to the next one on the page. */
export const pinFindings = (
  files: readonly PullFile[],
  findings: readonly Finding[],
): Map<string, PinnedFinding[]> => {
  const sorted = sortFindings(files, findings);
  const pinned = sorted.map((finding, index) => ({
    finding,
    nextId: sorted[index + 1]?.id,
  }));

  return Map.groupBy(pinned, ({ finding }) => finding.path);
};
