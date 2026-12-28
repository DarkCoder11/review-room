import { expect, test, vi } from "vitest";

import { describeProblem } from "@/_pages/review/lib/describe-problem";

const NOW = 1_600_000_000_000;

test.each([
  ["an unknown time", null, "in a few minutes."],
  ["a time that has passed", NOW - 1, "in 1 minute."],
  ["a part of a minute", NOW + 61_000, "in 2 minutes."],
])("says how long GitHub's limit lasts, for %s", (_, retryAt, wait) => {
  vi.useFakeTimers({
    toFake: ["Date"],
    now: NOW,
  });

  const { text } = describeProblem({
    kind: "rateLimited",
    retryAt,
  });

  expect(text).toContain(wait);
});
