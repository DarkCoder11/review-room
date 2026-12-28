/** Rejects once the signal aborts. Race it against work that ignores one. */
export const untilAborted = (signal: AbortSignal): Promise<never> =>
  new Promise((_, reject) => {
    if (signal.aborted) {
      reject(signal.reason);

      return;
    }

    signal.addEventListener("abort", () => reject(signal.reason), {
      once: true,
    });
  });
