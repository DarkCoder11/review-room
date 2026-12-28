"use client";

import type { ReactNode } from "react";

import { useAiConnect } from "@tensorpass/aiconnect-react";

import {
  ReviewContext,
  type ReviewContextValue,
} from "../model/review-context";
import { getPhase } from "../model/selectors";
import type { ReviewedPull } from "../model/types";
import { useReviewRun } from "../model/use-review-run";

interface LiveReviewProviderProps {
  pull: ReviewedPull;
  children: ReactNode;
}

export const LiveReviewProvider = ({
  pull,
  children,
}: LiveReviewProviderProps) => {
  const { state: connection } = useAiConnect();
  const { review, startedAt, liveTexts, start, stop } = useReviewRun(pull);

  const startOnAccount = () => {
    if (connection.status === "connected") {
      start(connection.session);
    }
  };

  const value: ReviewContextValue = {
    state: {
      review,
      phase: getPhase(review),
      startedAt,
      liveTexts,
    },
    actions: {
      start: startOnAccount,
      stop,
    },
    meta: {
      pull,
      readableCount: pull.files.filter(({ patch }) => patch !== null).length,
    },
  };

  return <ReviewContext value={value}>{children}</ReviewContext>;
};
