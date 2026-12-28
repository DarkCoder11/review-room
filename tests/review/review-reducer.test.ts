import { expect, test } from "vitest";

import {
  initialReview,
  reviewReducer,
} from "@/features/run-review/model/review-reducer";
import {
  getFindings,
  getPhase,
  getProblems,
  getSeverity,
} from "@/features/run-review/model/selectors";

import { FINDING } from "../support/finding-fixture";

test("a new review starts without the findings of the last one", () => {
  const finished = reviewReducer(initialReview, {
    reviewer: "bugs",
    type: "found",
    finding: FINDING,
  });
  const restarted = reviewReducer(finished, {
    reviewer: "bugs",
    type: "started",
  });

  expect(getFindings(finished)).toEqual([FINDING]);
  expect(getFindings(restarted)).toEqual([]);
});

test("a review that only waits for a free place is still running", () => {
  const waiting = reviewReducer(initialReview, {
    reviewer: "bugs",
    type: "waiting",
  });

  expect(getPhase(initialReview)).toBe("ready");
  expect(getPhase(waiting)).toBe("running");
});

test("a verdict goes away with the findings it is about", () => {
  const finished = reviewReducer(initialReview, {
    reviewer: "bugs",
    type: "finished",
    summary: "",
  });
  const deciding = reviewReducer(finished, {
    type: "verdict",
    verdict: { status: "deciding" },
  });
  const restarted = reviewReducer(deciding, {
    reviewer: "bugs",
    type: "started",
  });

  expect(getPhase(finished)).toBe("done");
  expect(getPhase(deciding)).toBe("running");
  expect(restarted.verdict.status).toBe("none");
});

test("the severity of the lead replaces the one of the reviewer", () => {
  const found = reviewReducer(initialReview, {
    reviewer: "bugs",
    type: "found",
    finding: FINDING,
  });
  const judged = reviewReducer(found, {
    type: "verdict",
    verdict: {
      status: "concluding",
      problems: [
        {
          id: FINDING.id,
          title: FINDING.title,
          severity: "low",
          findings: [FINDING],
        },
      ],
    },
  });

  expect(getSeverity(found, FINDING)).toBe("high");
  expect(getSeverity(judged, FINDING)).toBe("low");
});

test("without a verdict the most serious finding comes first", () => {
  const review = {
    ...initialReview,
    bugs: {
      ...initialReview.bugs,
      status: "finished" as const,
      findings: [
        { ...FINDING, id: "bugs-1", severity: "low" as const },
        { ...FINDING, id: "bugs-2", severity: "high" as const },
      ],
    },
  };

  expect(getProblems(review).map(({ id }) => id)).toEqual(["bugs-2", "bugs-1"]);
});
