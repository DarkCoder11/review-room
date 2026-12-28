import { expect, test } from "vitest";

import { getTokens } from "@/widgets/review-table/lib/get-tokens";
import type { ReviewEvent } from "@/features/run-review/model/events";
import {
  initialReview,
  reviewReducer,
} from "@/features/run-review/model/review-reducer";

import { FINDING } from "../support/finding-fixture";

const CHECKING: ReviewEvent = {
  reviewer: "bugs",
  type: "checking",
};

const FOUND: ReviewEvent = {
  reviewer: "bugs",
  type: "found",
  finding: FINDING,
};

const REJECTED: ReviewEvent = {
  reviewer: "bugs",
  type: "rejected",
};

const statesAfter = (...events: ReviewEvent[]) =>
  getTokens(events.reduce(reviewReducer, initialReview)).map(
    ({ id, state }) => `${id} ${state}`,
  );

test("each token keeps its place, whatever its check says", () => {
  const events = [CHECKING, FOUND, CHECKING, REJECTED, CHECKING];

  expect(statesAfter(...events)).toEqual([
    "bugs-0 kept",
    "bugs-1 disproved",
    "bugs-2 checking",
  ]);
  expect(statesAfter(...events, FOUND)).toEqual([
    "bugs-0 kept",
    "bugs-1 disproved",
    "bugs-2 kept",
  ]);
});
