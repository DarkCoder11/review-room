import { type StartReviewOptions, startReview } from "./start-review";

type RunOptions = Omit<StartReviewOptions, "signal">;

/** Runs one review at a time: a new one takes the place of the last. */
export class ReviewRunner {
  #current: AbortController | null = null;

  start({ onEvent, ...options }: RunOptions): void {
    this.stop();

    const run = new AbortController();
    this.#current = run;

    // It reports its own failures as events and never rejects.
    void startReview({
      ...options,
      signal: run.signal,
      onEvent: (event) => {
        // A run that was replaced can still report for a moment.
        if (this.#current === run) {
          onEvent(event);
        }
      },
    });
  }

  stop(): void {
    this.#current?.abort();
  }
}
