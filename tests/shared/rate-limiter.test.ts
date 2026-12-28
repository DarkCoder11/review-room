import { expect, test, vi } from "vitest";

import { RateLimiter } from "@/shared/lib/rate-limiter";

test("counts each key on its own and opens again in the next window", () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  const limit = new RateLimiter({
    max: 1,
    windowMs: 1_000,
  });

  expect(limit.isExceeded("a")).toBe(false);
  expect(limit.isExceeded("a")).toBe(true);
  expect(limit.isExceeded("b")).toBe(false);

  vi.advanceTimersByTime(1_000);
  expect(limit.isExceeded("a")).toBe(false);
});
