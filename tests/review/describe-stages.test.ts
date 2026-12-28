import { expect, test } from "vitest";

import {
  describeChecking,
  describeDeciding,
  describeReading,
} from "@/widgets/review-table/lib/describe-stages";
import { formatDuration } from "@/widgets/review-table/lib/format-duration";
import type { ReviewEvent } from "@/features/run-review/model/events";
import {
  initialReview,
  reviewReducer,
} from "@/features/run-review/model/review-reducer";
import { REVIEWER_IDS } from "@/entities/reviewer/model/reviewers";

import { FINDING } from "../support/finding-fixture";

const after = (...events: ReviewEvent[]) =>
  events.reduce(reviewReducer, initialReview);

const everyone = (change: { type: "started" } | { type: "stopped" }) =>
  REVIEWER_IDS.map((reviewer) => ({
    reviewer,
    ...change,
  }));

const CHECKING: ReviewEvent = {
  reviewer: "bugs",
  type: "checking",
};

const FOUND: ReviewEvent = {
  reviewer: "bugs",
  type: "found",
  finding: FINDING,
};

test("counts the files that all four reviewers opened together", () => {
  const review = after(
    {
      reviewer: "bugs",
      type: "reading",
      path: "a.ts",
    },
    {
      reviewer: "tests",
      type: "reading",
      path: "a.ts",
    },
  );

  expect(describeReading(review, 3)).toMatchObject({
    value: "2",
    unit: "of 12 files",
  });
});

test("follows a finding through its second check", () => {
  const checking = after(CHECKING);
  const found = after(CHECKING, FOUND);
  const rejected = after(CHECKING, {
    reviewer: "bugs",
    type: "rejected",
  });

  expect(describeChecking(checking).text).toContain("tests 1 more");
  expect(describeChecking(found).value).toBe("1");
  expect(describeChecking(found).text).not.toContain("now");
  expect(describeChecking(rejected).text).toContain("disproved 1 more");
});

test("says for how many findings the second check did not finish", () => {
  const review = after(
    CHECKING,
    FOUND,
    CHECKING,
    {
      reviewer: "bugs",
      type: "rejected",
    },
    CHECKING,
    {
      ...FOUND,
      finding: {
        ...FINDING,
        isDoubleChecked: false,
      },
    },
  );

  expect(describeChecking(review)).toMatchObject({
    value: "2",
    text: "The second check did not finish for 1 finding.",
  });
});

test("a stopped review leaves no check open and keeps what was found", () => {
  const review = after(
    ...everyone({ type: "started" }),
    CHECKING,
    FOUND,
    CHECKING,
    ...everyone({ type: "stopped" }),
  );

  expect(describeChecking(review).text).not.toContain("now");
  expect(describeDeciding(review)).toEqual({
    value: "1",
    unit: "problem",
    text: "By severity: 1 high.",
    isReached: true,
  });
});

test("promises no problems while the review still runs", () => {
  const review = after(...everyone({ type: "started" }), CHECKING, FOUND);

  expect(describeDeciding(review)).toMatchObject({
    value: "Waiting",
    isReached: false,
  });
});

test.each([
  [0, "0:00"],
  [65, "1:05"],
  [754, "12:34"],
])("shows %i seconds as %s", (seconds, text) => {
  expect(formatDuration(seconds)).toBe(text);
});
