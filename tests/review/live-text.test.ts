import { afterEach, beforeEach, expect, test, vi } from "vitest";

import {
  LIVE_TEXT_PAUSE_MS,
  MAX_TEXT_CHARS,
} from "@/features/run-review/config/limits";
import {
  createLiveTexts,
  LiveText,
} from "@/features/run-review/model/live-text";

import { asks, opensFile, says, scriptedModel } from "../support/fake-model";
import { review } from "../support/run-test-review";

const write = (live: LiveText, ...deltas: string[]) => {
  for (const delta of deltas) {
    live.add(delta);
  }
};

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

test("shows words that arrive together in one update", () => {
  const live = new LiveText();
  const listener = vi.fn();
  live.subscribe(listener);

  write(live, "I check ", "the ", "loop.");
  vi.advanceTimersByTime(LIVE_TEXT_PAUSE_MS);

  expect(live.read()).toBe("I check the loop.");
  expect(listener).toHaveBeenCalledOnce();
});

test("keeps the last words until the next answer has some", () => {
  const live = new LiveText();

  write(live, "I check the loop.");
  live.startAnswer();
  const during = live.read();
  write(live, "\n", "Now the tests.");

  expect(during).toBe("I check the loop.");
  expect(live.read()).toBe("Now the tests.");
});

test("a listener that left hears nothing more", () => {
  const live = new LiveText();
  const listener = vi.fn();
  const leave = live.subscribe(listener);

  write(live, "I check");
  leave();
  vi.runAllTimers();

  expect(listener).not.toHaveBeenCalled();
});

test("a model that never ends its text cannot fill the page", () => {
  const live = new LiveText();

  write(live, "x".repeat(MAX_TEXT_CHARS), "more");

  expect(live.read()).toHaveLength(MAX_TEXT_CHARS);
});

test("each reviewer writes into its own text", async () => {
  vi.useRealTimers();
  const liveTexts = createLiveTexts();

  await review(
    scriptedModel([
      opensFile(),
      asks("get_pull_request", {}, "I compare it with the description."),
      says("Fine."),
    ]),
    { liveTexts },
  );

  expect(liveTexts.bugs.read()).toBe("Fine.");
  expect(liveTexts.security.read()).toBe("");
});
