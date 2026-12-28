import { getPullPath } from "@/entities/pull";
import { REVIEWER_IDS } from "@/entities/reviewer";
import { APP_NAME, HEAD_PARAM, TOOLS_PATH } from "@/shared/config";
import { logError } from "@/shared/lib";

import { reportToAll } from "../model/events";
import { ReviewProblem } from "../model/review-problem";
import type { ReviewedPull } from "../model/types";
import type { ReviewOptions } from "./review-options";

export interface StartReviewOptions
  extends Pick<ReviewOptions, "session" | "signal" | "onEvent" | "liveTexts"> {
  pull: ReviewedPull;
}

/** The engine and the MCP client are heavy, and only a review needs them. */
const loadEngine = async () => {
  const [{ runReview }, { McpToolSource }] = await Promise.all([
    import("./run-review"),
    import("@tensorpass/aiconnect/mcp"),
  ]);

  return { runReview, McpToolSource };
};

/** Runs a review with all four reviewers and this site's tools. Never rejects. */
export const startReview = async (
  options: StartReviewOptions,
): Promise<void> => {
  const { pull, onEvent } = options;
  const toolsAddress = `${TOOLS_PATH}${getPullPath(pull.ref)}?${HEAD_PARAM}=${pull.head}`;
  reportToAll(REVIEWER_IDS, { type: "started" }, onEvent);

  try {
    const { runReview, McpToolSource } = await loadEngine();
    const tools = new McpToolSource(toolsAddress, APP_NAME);
    await runReview({
      ...options,
      tools,
      reviewers: REVIEWER_IDS,
    });
  } catch (cause) {
    const error = new ReviewProblem(
      "The review could not be loaded. Check your connection and try again.",
      { cause },
    );

    logError("The review could not be loaded.", cause);
    reportToAll(
      REVIEWER_IDS,
      {
        type: "failed",
        error,
      },
      onEvent,
    );
  }
};
