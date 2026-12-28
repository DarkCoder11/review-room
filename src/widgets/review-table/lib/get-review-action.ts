import type { ConnectionState } from "@tensorpass/aiconnect";

import type { ReviewPhase } from "@/features/run-review";

/** What the one button of a review does next. */
export type ReviewAction =
  "stop" | "checkAccount" | "connect" | "start" | "repeat" | "confirmRepeat";

interface ReviewSituation {
  phase: ReviewPhase;
  connection: ConnectionState["status"];
  hasFindings: boolean;
}

export const getReviewAction = ({
  phase,
  connection,
  hasFindings,
}: ReviewSituation): ReviewAction => {
  if (phase === "running") {
    return "stop";
  }

  if (connection === "checking") {
    return "checkAccount";
  }

  if (connection !== "connected") {
    return "connect";
  }

  if (phase === "ready") {
    return "start";
  }

  return hasFindings ? "confirmRepeat" : "repeat";
};
