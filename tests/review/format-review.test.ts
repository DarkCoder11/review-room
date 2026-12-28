import { expect, test } from "vitest";

import { describeDecisions } from "@/widgets/review-table/lib/describe-decisions";
import { formatReview } from "@/widgets/review-table/lib/format-review";
import { UNCHECKED_TEXT } from "@/features/run-review/config/unchecked-text";
import type {
  Problem,
  VerdictState,
} from "@/features/run-review/model/verdict";

import { FINDING } from "../support/finding-fixture";

const WORST: Problem = {
  id: "bugs-1",
  title: "The sum is `NaN`",
  severity: "high",
  findings: [FINDING],
};

const SMALL: Problem = {
  id: "tests-1",
  title: "No test covers an empty list",
  severity: "low",
  findings: [
    {
      ...FINDING,
      id: "tests-1",
      reviewer: "tests",
      explanation: "Add one with no items.",
    },
  ],
};

const PROBLEMS = [WORST, SMALL];

const VERDICT: VerdictState = {
  status: "given",
  conclusion: "Fix the loop first.",
  problems: PROBLEMS,
};

test("copies the accepted problems only", () => {
  const text = formatReview({
    verdict: VERDICT,
    problems: PROBLEMS,
    decisions: {
      "bugs-1": "rejected",
      "tests-1": "accepted",
    },
  });

  expect(text).toContain("### 1. No test covers an empty list");
  expect(text).toContain("**Low severity.** Tests, `src/total.ts` line 11");
  expect(text).toContain("Add one with no items.");
  expect(text).not.toContain("NaN");
});

test("the decision follows the worst accepted problem", () => {
  const copyWith = (decisions: Record<string, "accepted">) =>
    formatReview({
      verdict: VERDICT,
      problems: PROBLEMS,
      decisions,
    });

  expect(copyWith({ "bugs-1": "accepted" })).toContain("needs a fix");
  expect(copyWith({ "tests-1": "accepted" })).not.toContain("needs a fix");
});

test("the conclusion is copied only when every problem is accepted", () => {
  const some = formatReview({
    verdict: VERDICT,
    problems: PROBLEMS,
    decisions: { "bugs-1": "accepted" },
  });
  const all = formatReview({
    verdict: VERDICT,
    problems: PROBLEMS,
    decisions: {
      "bugs-1": "accepted",
      "tests-1": "accepted",
    },
  });

  expect(some).not.toContain("Fix the loop first.");
  expect(all).toContain("Fix the loop first.");
});

test("there is nothing to copy before a problem is accepted", () => {
  const text = formatReview({
    verdict: VERDICT,
    problems: PROBLEMS,
    decisions: { "bugs-1": "rejected" },
  });

  expect(text).toBe("");
});

test("counts what is accepted, rejected and still open", () => {
  expect(describeDecisions(PROBLEMS, { "bugs-1": "accepted" })).toBe(
    "1 accepted, 0 rejected, 1 to decide.",
  );
});

test("names every place of a joined problem", () => {
  const text = formatReview({
    verdict: VERDICT,
    problems: [{ ...WORST, findings: [...WORST.findings, ...SMALL.findings] }],
    decisions: { "bugs-1": "accepted" },
  });

  expect(text).toContain(
    "Bugs, `src/total.ts` line 11; Tests, `src/total.ts` line 11",
  );
});

test("the copy says that a second check did not finish", () => {
  const unchecked = {
    ...FINDING,
    isDoubleChecked: false,
  };
  const copyOf = (problem: Problem) =>
    formatReview({
      verdict: VERDICT,
      problems: [problem],
      decisions: { "bugs-1": "accepted" },
    });

  expect(copyOf({ ...WORST, findings: [unchecked] })).toContain(UNCHECKED_TEXT);
  expect(copyOf(WORST)).not.toContain(UNCHECKED_TEXT);
});
