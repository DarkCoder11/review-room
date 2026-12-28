import { useEffect, useReducer, useState } from "react";

import type { ProviderSession } from "@tensorpass/aiconnect";

import { ReviewRunner } from "../engine/review-runner";
import { createLiveTexts, type LiveTexts } from "./live-text";
import { initialReview, reviewReducer } from "./review-reducer";
import type { ReviewState } from "./review-state";
import type { ReviewedPull } from "./types";

interface ReviewRun {
  review: ReviewState;
  startedAt: number | null;
  liveTexts: LiveTexts;
  start: (session: ProviderSession) => void;
  stop: () => void;
}

export const useReviewRun = (pull: ReviewedPull): ReviewRun => {
  const [review, dispatch] = useReducer(reviewReducer, initialReview);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [liveTexts, setLiveTexts] = useState(createLiveTexts);
  const [runner] = useState(() => new ReviewRunner());

  useEffect(() => () => runner.stop(), [runner]);

  const start = (session: ProviderSession) => {
    const newTexts = createLiveTexts();
    setLiveTexts(newTexts);
    setStartedAt(Date.now());
    runner.start({
      session,
      pull,
      onEvent: dispatch,
      liveTexts: newTexts,
    });
  };

  return {
    review,
    startedAt,
    liveTexts,
    start,
    stop: () => runner.stop(),
  };
};
