import { beforeEach, expect, test, vi } from "vitest";

import { ReviewRunner } from "@/features/run-review/engine/review-runner";
import { startReview } from "@/features/run-review/engine/start-review";
import type { ReviewEvent } from "@/features/run-review/model/events";
import { createLiveTexts } from "@/features/run-review/model/live-text";

import { fakeModel, says } from "../support/fake-model";
import { PULL } from "../support/pull-fixture";

vi.mock("@/features/run-review/engine/start-review", () => ({
  startReview: vi.fn(),
}));

const session = fakeModel(() => says(""));
const STOPPED: ReviewEvent = {
  reviewer: "bugs",
  type: "stopped",
};

/** What the runner handed to the review it started as this number. */
const runNumber = (index: number) => {
  const options = vi.mocked(startReview).mock.calls[index]?.[0];

  if (!options) {
    throw new Error(`Review ${index} was not started`);
  }

  return options;
};

beforeEach(() => vi.mocked(startReview).mockClear());

test("stops the last review when a new one starts, and mutes it", () => {
  const runner = new ReviewRunner();
  const onEvent = vi.fn();

  runner.start({
    session,
    pull: PULL,
    onEvent,
    liveTexts: createLiveTexts(),
  });
  runner.start({
    session,
    pull: PULL,
    onEvent,
    liveTexts: createLiveTexts(),
  });
  runNumber(0).onEvent(STOPPED);

  expect(runNumber(0).signal.aborted).toBe(true);
  expect(runNumber(1).signal.aborted).toBe(false);
  expect(onEvent).not.toHaveBeenCalled();
});

test("a stopped review still reports how it ended", () => {
  const runner = new ReviewRunner();
  const onEvent = vi.fn();

  runner.start({
    session,
    pull: PULL,
    onEvent,
    liveTexts: createLiveTexts(),
  });
  runner.stop();
  runNumber(0).onEvent(STOPPED);

  expect(runNumber(0).signal.aborted).toBe(true);
  expect(onEvent).toHaveBeenCalledWith(STOPPED);
});
