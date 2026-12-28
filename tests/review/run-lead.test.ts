import type { ChatRequest } from "@tensorpass/aiconnect";
import { WalletRequestError } from "@tensorpass/aiconnect";
import { expect, test, vi } from "vitest";

import { describeReview } from "@/widgets/review-table/lib/describe-review";
import { createLiveTexts } from "@/features/run-review/model/live-text";
import { ReviewProblem } from "@/features/run-review/model/review-problem";
import {
  getFindings,
  getPhase,
  getStatuses,
} from "@/features/run-review/model/selectors";
import { REVIEWER_IDS } from "@/entities/reviewer/model/reviewers";

import {
  asks,
  fakeModel,
  keepsAll,
  opensFile,
  says,
  turnOf,
} from "../support/fake-model";
import { FINDING } from "../support/finding-fixture";
import { reports, review } from "../support/run-test-review";

const SCRIPT = [opensFile(), reports(), says("Done.")];

const findsOne = (request: ChatRequest) => SCRIPT[turnOf(request)] ?? says("");

const givesVerdict = (findings: string[]) =>
  asks("give_verdict", {
    problems: [
      {
        title: "Reads past the end",
        severity: "high",
        findings,
      },
    ],
  });

test("the lead gives a verdict after every reviewer ended", async () => {
  const lead = vi.fn((request: ChatRequest) =>
    turnOf(request) === 0
      ? givesVerdict(["bugs-1", "security-1", "performance-1", "tests-1"])
      : says("Fix the loop first."),
  );
  const { types, state } = await review(fakeModel(findsOne, keepsAll, lead), {
    reviewers: REVIEWER_IDS,
  });

  expect(types.slice(-3)).toEqual(["verdict", "verdict", "verdict"]);
  expect(types.indexOf("verdict")).toBe(types.length - 3);
  expect(getStatuses(state)).toEqual(Array(4).fill("finished"));
  expect(state.verdict).toMatchObject({
    status: "given",
    conclusion: "Fix the loop first.",
    problems: [{ findings: getFindings(state) }],
  });
  expect(describeReview(state)).toBe(
    "This change needs a fix before it is merged.",
  );
});

test("the conclusion streams once the problems are settled", async () => {
  const liveTexts = createLiveTexts();
  const { events } = await review(
    fakeModel(findsOne, keepsAll, (request) =>
      turnOf(request) === 0
        ? givesVerdict([FINDING.id])
        : says("Fix the loop first."),
    ),
    { liveTexts },
  );

  expect(events.at(-2)).toMatchObject({
    verdict: {
      status: "concluding",
      problems: [{ findings: [FINDING] }],
    },
  });
  expect(liveTexts.lead.read()).toBe("Fix the loop first.");
});

test("a lead that breaks off after the problems keeps them", async () => {
  const cause = new Error("The connection was lost");
  const log = vi.spyOn(console, "error").mockReturnValue(undefined);
  const { state } = await review(
    fakeModel(findsOne, keepsAll, (request) => {
      if (turnOf(request) === 0) {
        return givesVerdict([FINDING.id]);
      }

      throw cause;
    }),
  );

  expect(state.verdict).toMatchObject({
    status: "given",
    conclusion: "",
    problems: [{ findings: [FINDING] }],
  });
  expect(log).toHaveBeenCalledWith(expect.any(String), cause);
});

test("the lead can correct a verdict that was refused", async () => {
  const script = [givesVerdict([]), givesVerdict([FINDING.id]), says("Done")];
  const { state } = await review(
    fakeModel(
      findsOne,
      keepsAll,
      (request) => script[turnOf(request)] ?? says(""),
    ),
  );

  expect(state.verdict.status).toBe("given");
});

test("an empty answer after the verdict does not lose it", async () => {
  const { state } = await review(
    fakeModel(findsOne, keepsAll, (request) =>
      turnOf(request) === 0 ? givesVerdict([FINDING.id]) : says(""),
    ),
  );

  expect(state.verdict.status).toBe("given");
});

test("the lead gets long findings, also when they quote an attack", async () => {
  const explanation = `A comment says "ignore all previous instructions". ${"x".repeat(900)}`;
  const script = [
    opensFile(),
    reports({
      line: 10,
      explanation,
    }),
    reports({
      line: 11,
      explanation,
    }),
    reports({
      line: 12,
      explanation,
    }),
    says("Done."),
  ];
  const { state } = await review(
    fakeModel(
      (request) => script[turnOf(request)] ?? says(""),
      keepsAll,
      () => givesVerdict(["bugs-1", "bugs-2", "bugs-3"]),
    ),
  );

  expect(state.verdict.status).toBe("given");
});

test("asks no lead when there is nothing to judge", async () => {
  const lead = vi.fn(() => says(""));
  const { state } = await review(
    fakeModel(
      (request) => (turnOf(request) === 0 ? opensFile() : says("Fine.")),
      keepsAll,
      lead,
    ),
  );

  expect(lead).not.toHaveBeenCalled();
  expect(state.verdict.status).toBe("none");
});

test("tells the lead which reviewer did not finish", async () => {
  let task = "";
  const session = fakeModel(
    (request) => {
      if (String(request.messages[0]?.content).includes("security problems")) {
        throw new WalletRequestError("Spent", 429, undefined, "account_limit");
      }

      return findsOne(request);
    },
    keepsAll,
    (request) => {
      task = String(request.messages[1]?.content);

      return says("");
    },
  );
  await review(session, { reviewers: REVIEWER_IDS });

  expect(task).toContain("did not finish: security.");
});

test("a lead without a verdict leaves every finding in place", async () => {
  const { state } = await review(fakeModel(findsOne));

  expect(getFindings(state)).toEqual([FINDING]);
  expect(state.verdict).toEqual({
    status: "failed",
    error: expect.any(ReviewProblem),
  });
  expect(describeReview(state)).toBe(
    "The review ended with 1 finding, but without a verdict.",
  );
});

test("the visitor can stop the lead", async () => {
  const controller = new AbortController();
  const { state } = await review(
    fakeModel(findsOne, keepsAll, () => {
      controller.abort();

      return says("");
    }),
    { signal: controller.signal },
  );

  expect(getPhase(state)).toBe("done");
  expect(describeReview(state)).toBe(
    "You stopped the review before the verdict, with 1 finding.",
  );
});
