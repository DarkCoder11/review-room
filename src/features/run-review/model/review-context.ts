"use client";

import { createContext, use } from "react";

import type { LiveTexts } from "./live-text";
import type { ReviewPhase, ReviewState } from "./review-state";
import type { ReviewedPull } from "./types";

export interface ReviewContextValue {
  state: {
    review: ReviewState;
    phase: ReviewPhase;
    /** When the last review began, in milliseconds. */
    startedAt: number | null;
    /** What each model is writing right now. */
    liveTexts: LiveTexts;
  };
  actions: {
    start: () => void;
    stop: () => void;
  };
  meta: {
    pull: ReviewedPull;
    /** How many files have a text diff that the reviewers can read. */
    readableCount: number;
  };
}

export const ReviewContext = createContext<ReviewContextValue | null>(null);

export const useReview = (): ReviewContextValue => {
  const value = use(ReviewContext);

  if (!value) {
    throw new Error("useReview needs a review provider above it");
  }

  return value;
};
