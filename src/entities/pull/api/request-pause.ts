import { PullError } from "./pull-error";

/** Holds requests back once GitHub's limit is spent. */
class RequestPause {
  #until = 0;

  /** A later refusal never shortens the pause. */
  holdUntil(time: number): void {
    this.#until = Math.max(this.#until, time);
  }

  assertOver(): void {
    if (Date.now() < this.#until) {
      throw new PullError({
        kind: "rateLimited",
        retryAt: this.#until,
      });
    }
  }
}

export const requestPause = new RequestPause();
