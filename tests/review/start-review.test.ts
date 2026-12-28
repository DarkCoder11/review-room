import { expect, test, vi } from "vitest";

import { runReview } from "@/features/run-review/engine/run-review";
import { startReview } from "@/features/run-review/engine/start-review";
import type { ReviewEvent } from "@/features/run-review/model/events";
import { createLiveTexts } from "@/features/run-review/model/live-text";
import { REVIEWER_IDS } from "@/entities/reviewer/model/reviewers";

import { fakeModel, says } from "../support/fake-model";
import { PULL } from "../support/pull-fixture";

vi.mock("@/features/run-review/engine/run-review", () => ({
  runReview: vi.fn(),
}));

const start = async () => {
  const events: ReviewEvent[] = [];

  await startReview({
    session: fakeModel(() => says("")),
    pull: PULL,
    signal: new AbortController().signal,
    onEvent: (event) => events.push(event),
    liveTexts: createLiveTexts(),
  });

  return events.map(({ type }) => type);
};

test("shows every reviewer at work before the engine runs", async () => {
  expect(await start()).toEqual(["started", "started", "started", "started"]);
  expect(runReview).toHaveBeenCalledOnce();
  expect(runReview).toHaveBeenCalledWith(
    expect.objectContaining({
      pull: PULL,
      reviewers: REVIEWER_IDS,
    }),
  );
});

test("fails every reviewer, and logs why, when the engine cannot load", async () => {
  const cause = new Error("offline");
  const log = vi.spyOn(console, "error").mockReturnValue(undefined);
  vi.mocked(runReview).mockRejectedValueOnce(cause);

  const types = await start();

  expect(types.slice(4)).toEqual(["failed", "failed", "failed", "failed"]);
  expect(log).toHaveBeenCalledWith(expect.any(String), cause);
});
