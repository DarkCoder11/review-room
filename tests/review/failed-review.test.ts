import { WalletRequestError } from "@tensorpass/aiconnect";
import { expect, test, vi } from "vitest";

import { ReviewProblem } from "@/features/run-review/model/review-problem";
import { TOOL_PROBLEM_TEXTS } from "@/entities/pull/config/tool-problems";
import { REVIEWER_IDS } from "@/entities/reviewer/model/reviewers";

/** The SDK does not export this answer, so a changed one has to show here. */
import { INTERRUPTED } from "../../node_modules/@tensorpass/aiconnect/dist/toolError.js";
import {
  asks,
  fakeModel,
  modelThatReads,
  says,
  scriptedModel,
} from "../support/fake-model";
import { toolsThat } from "../support/fake-tools";
import { review } from "../support/run-test-review";

test("one failed reviewer leaves the others running", async () => {
  const session = modelThatReads((request) => {
    const instructions = String(request.messages[0]?.content);

    if (instructions.includes("security problems")) {
      throw new WalletRequestError("Spent", 429, undefined, "account_limit");
    }

    return says("Fine.");
  });
  const { state } = await review(session, { reviewers: REVIEWER_IDS });

  expect(state.security).toMatchObject({
    status: "failed",
    error: { code: "account_limit" },
  });
  expect(state.bugs.status).toBe("finished");
  expect(state.tests.status).toBe("finished");
});

test("asks no model when the pull request cannot be read", async () => {
  const model = vi.fn(() => says(""));

  const { events } = await review(fakeModel(model), {
    tools: toolsThat(async () => "Tool error: The pull request changed."),
  });

  expect(model).not.toHaveBeenCalled();
  expect(events).toEqual([
    {
      reviewer: "bugs",
      type: "failed",
      error: new ReviewProblem("The pull request changed."),
    },
  ]);
});

test("explains a failure of this site as its own", async () => {
  const failing = toolsThat(async () => {
    throw new WalletRequestError("Too many requests", 429);
  });
  const { state } = await review(
    fakeModel(() => says("")),
    { tools: failing },
  );

  expect(state.bugs.status).toBe("failed");
  expect(state.bugs.error).toBeInstanceOf(ReviewProblem);
});

test("a reviewer that could open no file has failed, with the reason", async () => {
  const changed = toolsThat(async (name) =>
    name === "get_file_diff" ? "Tool error: The pull request changed." : "",
  );
  const { types, state } = await review(
    modelThatReads(() => says("Looks good.")),
    { tools: changed },
  );

  expect(types).toEqual(["failed"]);
  expect(state.bugs.error).toEqual(
    new ReviewProblem("The pull request changed."),
  );
});

test("a reviewer that opened no file has not found the change clean", async () => {
  const { state } = await review(fakeModel(() => says("Looks good.")));

  expect(state.bugs.status).toBe("failed");
  expect(state.bugs.error).toBeInstanceOf(ReviewProblem);
});

const opens = (path: string, page = 1) =>
  asks("get_file_diff", {
    path,
    page,
  });

/** The site's tools, where only the first file can be read. */
const toolsThatFailLater = (fail: () => string) =>
  toolsThat(async (name, { path }) =>
    name === "get_file_diff" && path !== "a.ts" ? fail() : "",
  );

test("a file that could not be read is not hidden by one that was", async () => {
  const { state } = await review(
    scriptedModel([opens("a.ts"), opens("b.ts"), says("Looks good.")]),
    {
      tools: toolsThatFailLater(
        () => `Tool error: ${TOOL_PROBLEM_TEXTS.changed}`,
      ),
    },
  );

  expect(state.bugs).toMatchObject({
    status: "failed",
    read: ["a.ts"],
    error: new ReviewProblem(TOOL_PROBLEM_TEXTS.changed),
  });
});

test("a lost connection after the first file is a failure", async () => {
  const { state } = await review(
    scriptedModel([opens("a.ts"), opens("b.ts"), says("Looks good.")]),
    {
      tools: toolsThatFailLater(() => {
        throw new TypeError("fetch failed");
      }),
    },
  );

  expect(state.bugs.status).toBe("failed");
  expect(state.bugs.error).toBeInstanceOf(ReviewProblem);
});

test("a file that is read at the second try counts as read", async () => {
  let tries = 0;

  const { state } = await review(
    scriptedModel([
      opens("a.ts"),
      opens("b.ts"),
      opens("b.ts"),
      says("Looks good."),
    ]),
    {
      tools: toolsThatFailLater(() => {
        tries += 1;

        return tries === 1
          ? `Tool error: ${TOOL_PROBLEM_TEXTS.unavailable}`
          : "";
      }),
    },
  );

  expect(state.bugs.status).toBe("finished");
});

test("a wrong path from the model does not fail a review", async () => {
  const { state } = await review(
    scriptedModel([opens("a.ts"), opens("b.ts"), says("Looks good.")]),
    {
      tools: toolsThatFailLater(
        () => "Tool error: This file is not in the pull request.",
      ),
    },
  );

  expect(state.bugs.status).toBe("finished");
});

test("a call that this site never answered is a missed file", async () => {
  const { state } = await review(
    scriptedModel([opens("a.ts"), opens("b.ts"), says("Looks good.")]),
    { tools: toolsThatFailLater(() => INTERRUPTED) },
  );

  expect(state.bugs).toMatchObject({
    status: "failed",
    error: new ReviewProblem(TOOL_PROBLEM_TEXTS.silent),
  });
});

test("a missed page is not hidden by another page of the file", async () => {
  const { state } = await review(
    scriptedModel([opens("a.ts", 2), opens("a.ts", 1), says("Looks good.")]),
    {
      tools: toolsThat(async (_, { page }) =>
        page === 2 ? `Tool error: ${TOOL_PROBLEM_TEXTS.unavailable}` : "",
      ),
    },
  );

  expect(state.bugs.status).toBe("failed");
});
