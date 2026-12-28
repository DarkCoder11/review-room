import { expect, test } from "vitest";

import { describeReview } from "@/widgets/review-table/lib/describe-review";
import { describeReviewer } from "@/widgets/review-table/lib/describe-reviewer";
import { initialReview } from "@/features/run-review/model/review-reducer";
import type {
  ReviewerState,
  ReviewerStatus,
  ReviewState,
} from "@/features/run-review/model/review-state";
import { REVIEWERS_BY_ID } from "@/entities/reviewer/model/reviewers";

import { FINDING } from "../support/finding-fixture";

const reviewerWith = (change: Partial<ReviewerState>): ReviewerState => ({
  ...initialReview.bugs,
  ...change,
});

type Statuses = readonly [
  bugs: ReviewerStatus,
  security: ReviewerStatus,
  performance: ReviewerStatus,
  tests: ReviewerStatus,
];

const reviewWith = (statuses: Statuses): ReviewState => ({
  bugs: reviewerWith({ status: statuses[0] }),
  security: reviewerWith({ status: statuses[1] }),
  performance: reviewerWith({ status: statuses[2] }),
  tests: reviewerWith({ status: statuses[3] }),
  verdict: { status: "none" },
});

test.each([
  [
    "a reviewer still at work",
    ["finished", "failed", "waiting", "running"],
    "2 reviewers at work, no findings so far.",
  ],
  [
    "only failures",
    ["failed", "failed", "failed", "failed"],
    "No reviewer could finish. The reason is under each name.",
  ],
  [
    "a stop, also after a failure",
    ["failed", "stopped", "finished", "finished"],
    "You stopped the review with no findings.",
  ],
  [
    "one failure",
    ["failed", "finished", "finished", "finished"],
    "The review ended with no findings, but not every reviewer finished.",
  ],
  [
    "nothing found",
    ["finished", "finished", "finished", "finished"],
    "Every reviewer finished and found nothing. That is not proof that the change is safe.",
  ],
] as const)("explains a review with %s", (_, statuses, text) => {
  expect(describeReview(reviewWith(statuses))).toBe(text);
});

test("counts the findings of a finished review", () => {
  const bugs = reviewerWith({
    status: "finished",
    findings: [FINDING],
  });
  const review = {
    ...reviewWith(["finished", "finished", "finished", "finished"]),
    bugs,
  };

  expect(describeReview(review)).toBe("The review is finished with 1 finding.");
});

test.each([
  ["idle", {}, REVIEWERS_BY_ID.bugs.focus],
  ["waiting", {}, "Waiting for a free place on your account."],
  ["running", {}, "Reading the description…"],
  ["running", { read: ["a.ts", "src/b.ts"] }, "Reading b.ts…"],
  ["finished", { read: ["a.ts"] }, "No findings. Opened 1 of 3 files."],
  [
    "stopped",
    { findings: [FINDING] },
    "Stopped. 1 finding. Opened 0 of 3 files.",
  ],
] as const)(
  "describes a reviewer that is %s, case %#",
  (status, change, text) => {
    const situation = {
      reviewer: REVIEWERS_BY_ID.bugs,
      state: reviewerWith({ status, ...change }),
      fileCount: 3,
    };

    expect(describeReviewer(status, situation)).toBe(text);
  },
);
