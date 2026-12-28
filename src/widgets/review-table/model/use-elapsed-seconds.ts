import { useEffect, useState } from "react";

const SECOND_MS = 1_000;

/** Twice a second, so that the clock never skips one. */
const TICK_MS = 500;

/** The age of a review in seconds. It stands still once the review is over. */
export const useElapsedSeconds = (
  startedAt: number | null,
  isRunning: boolean,
): number => {
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const timer = setInterval(() => setNow(Date.now()), TICK_MS);

    return () => clearInterval(timer);
  }, [isRunning]);

  return startedAt === null
    ? 0
    : Math.max(0, Math.floor((now - startedAt) / SECOND_MS));
};
