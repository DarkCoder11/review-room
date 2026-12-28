import type { PullRef, PullResult } from "@/entities/pull";
import { loadPull } from "@/entities/pull/index.server";
import { fail } from "@/shared/lib";

/**
 * Answers only the first call of a POST. A POST may carry a batch of calls,
 * which would get around the request limit.
 */
export class SingleLoad {
  readonly #ref: PullRef;
  readonly #visitor: string;
  #isUsed = false;

  constructor(ref: PullRef, visitor: string) {
    this.#ref = ref;
    this.#visitor = visitor;
  }

  async load(): Promise<PullResult> {
    if (this.#isUsed) {
      return fail({ kind: "tooMany" });
    }

    this.#isUsed = true;

    return loadPull(this.#ref, this.#visitor);
  }
}
