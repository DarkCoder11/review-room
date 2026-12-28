import type { ProviderSession } from "@tensorpass/aiconnect";

import { createDiffIndex } from "../lib/diff-index";
import { getEnding } from "../lib/get-ending";
import { type ReviewListener, reportToAll } from "../model/events";
import { initialReview, reviewReducer } from "../model/review-reducer";
import { getFailed, getFindings } from "../model/selectors";
import { assertPullIsReadable } from "./assert-pull-is-readable";
import type { ReviewOptions } from "./review-options";
import { runLead } from "./run-lead";
import { runReviewer } from "./run-reviewer";

/**
 * Runs every reviewer at the same moment, and then the lead if there is
 * something to judge. One that fails leaves the others running, so this never
 * rejects.
 */
export const runReview = async (options: ReviewOptions): Promise<void> => {
  const { tools, pull, reviewers, signal, onEvent } = options;

  try {
    await assertPullIsReadable(tools, signal);
  } catch (error) {
    reportToAll(reviewers, getEnding(error, signal), onEvent);

    return;
  }

  let review = initialReview;

  const track: ReviewListener = (event) => {
    review = reviewReducer(review, event);
    onEvent(event);
  };
  const shared = {
    diffIndex: createDiffIndex(pull.files),
    answering: new Set<ProviderSession>(),
  };
  await Promise.all(
    reviewers.map((reviewer) =>
      runReviewer(reviewer, shared, {
        ...options,
        onEvent: track,
      }),
    ),
  );

  const findings = getFindings(review);

  if (findings.length > 0 && !signal.aborted) {
    await runLead(
      {
        findings,
        failed: getFailed(review),
      },
      options,
    );
  }
};
