import {
  type ChatRequest,
  type ProviderSession,
  WalletRequestError,
} from "@tensorpass/aiconnect";

import type { ReviewOptions } from "@/features/run-review/engine/review-options";
import { runReview } from "@/features/run-review/engine/run-review";
import type { ReviewEvent } from "@/features/run-review/model/events";
import { createLiveTexts } from "@/features/run-review/model/live-text";
import {
  initialReview,
  reviewReducer,
} from "@/features/run-review/model/review-reducer";

import { asks, modelThatReads, says } from "./fake-model";
import { TOOLS } from "./fake-tools";
import { REPORT } from "./finding-fixture";
import { PULL } from "./pull-fixture";

/** Runs a review with one reviewer, unless a test names others. */
export const review = async (
  session: ProviderSession,
  options: Partial<ReviewOptions> = {},
) => {
  const events: ReviewEvent[] = [];

  await runReview({
    session,
    tools: TOOLS,
    pull: PULL,
    reviewers: ["bugs"],
    signal: new AbortController().signal,
    liveTexts: createLiveTexts(),
    waitMs: 1,
    ...options,
    onEvent: (event) => {
      events.push(event);
      options.onEvent?.(event);
    },
  });

  return {
    events,
    types: events.map(({ type }) => type),
    state: events.reduce(reviewReducer, initialReview),
  };
};

export const reports = (change: object = {}) =>
  asks("report_finding", { ...REPORT, ...change });

export const busy = () =>
  new WalletRequestError("Busy", 429, undefined, "site_busy");

export const unreachable = () =>
  new WalletRequestError("Offline", 502, undefined, "provider_unreachable");

/** An account that is busy for the first request and then answers. */
export const busyOnce = (): ProviderSession => {
  const answering = modelThatReads(() => says("Fine."));
  let isBusy = true;

  return {
    ...answering,
    async chat(request: ChatRequest) {
      if (isBusy) {
        isBusy = false;
        throw busy();
      }

      request.onStart?.({
        providerName: "Fake",
        model: "fake",
      });

      return answering.chat(request);
    },
  };
};
