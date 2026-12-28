import type { PullProblem } from "../model/types";

/** Thrown out of the cache, which would keep a failure that is returned. */
export class PullError extends Error {
  override readonly name = "PullError";

  constructor(readonly problem: PullProblem) {
    super(`GitHub could not give the pull request: ${problem.kind}`);
  }
}
