import type { CheckState } from "@/features/run-review";

/**
 * Full, open or nearly gone, so that the shape says it without the color. A
 * token fills only when its check confirms the finding.
 */
export const TOKEN_STYLES: Record<CheckState, string> = {
  kept: "border-seat bg-seat",
  checking: "border-seat",
  unfinished: "border-seat",
  disproved: "scale-40 border-edge bg-edge",
};
