// @vitest-environment happy-dom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { useElapsedSeconds } from "@/widgets/review-table/model/use-elapsed-seconds";

const START = 1_800_000_000_000;

beforeEach(() => {
  vi.useFakeTimers({ now: START });
});

afterEach(cleanup);

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

test("counts the seconds of a running review and stands still after it", () => {
  const { result, rerender } = renderHook(
    ({ isRunning }) => useElapsedSeconds(START, isRunning),
    { initialProps: { isRunning: true } },
  );

  wait(65_000);
  expect(result.current).toBe(65);

  rerender({ isRunning: false });
  wait(10_000);
  expect(result.current).toBe(65);
});

test("shows no time before the first review", () => {
  const { result } = renderHook(() => useElapsedSeconds(null, false));

  expect(result.current).toBe(0);
});
