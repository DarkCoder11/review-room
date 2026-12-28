import type { ReviewerChange } from "../model/events";

/** A reviewer the visitor stopped did not fail, whatever it threw. */
export const getEnding = (
  error: unknown,
  signal: AbortSignal,
): ReviewerChange =>
  signal.aborted
    ? { type: "stopped" }
    : {
        type: "failed",
        error,
      };
