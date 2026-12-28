import { useMemo } from "react";

import { type Finding, useReview } from "@/features/run-review";
import type { ReviewerId } from "@/entities/reviewer";

import { type PinnedFinding, pinFindings } from "../lib/pin-findings";

/**
 * Findings by file. A long diff is slow to draw, so the result changes only for
 * a new finding and not for every step a reviewer takes.
 */
export const usePinnedFindings = (): Map<string, PinnedFinding[]> => {
  const { state, meta } = useReview();
  const { files } = meta.pull;
  const { bugs, security, performance, tests } = state.review;

  return useMemo(() => {
    const found: Record<ReviewerId, readonly Finding[]> = {
      bugs: bugs.findings,
      security: security.findings,
      performance: performance.findings,
      tests: tests.findings,
    };

    return pinFindings(files, Object.values(found).flat());
  }, [
    files,
    bugs.findings,
    security.findings,
    performance.findings,
    tests.findings,
  ]);
};
