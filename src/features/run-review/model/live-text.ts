import type { ReviewerId } from "@/entities/reviewer";

import { LIVE_TEXT_PAUSE_MS, MAX_TEXT_CHARS } from "../config/limits";

/** Everyone whose words can be read while they write. */
export type Speaker = ReviewerId | "lead";

/**
 * The words of one speaker while the model writes them. It is a store of its
 * own and not part of the review, so that a new word redraws one paragraph and
 * not the whole page. Words that arrive close together are shown together.
 */
export class LiveText {
  #text = "";
  #isAnswerNew = false;
  #timer: ReturnType<typeof setTimeout> | null = null;
  readonly #listeners = new Set<() => void>();

  readonly read = (): string => this.#text;

  readonly subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);

    return () => {
      this.#listeners.delete(listener);
    };
  };

  /** The words of the last answer stay until the new one has some. */
  readonly startAnswer = (): void => {
    this.#isAnswerNew = true;
  };

  readonly add = (delta: string): void => {
    const isFirst = this.#isAnswerNew || this.#text === "";
    const words = isFirst ? delta.trimStart() : delta;

    if (words === "") {
      return;
    }

    this.#text = `${isFirst ? "" : this.#text}${words}`.slice(
      0,
      MAX_TEXT_CHARS,
    );
    this.#isAnswerNew = false;
    this.#announceSoon();
  };

  readonly clear = (): void => {
    this.#text = "";
    this.#announceSoon();
  };

  #announceSoon(): void {
    this.#timer ??= setTimeout(() => {
      this.#timer = null;

      for (const listener of this.#listeners) {
        listener();
      }
    }, LIVE_TEXT_PAUSE_MS);
  }
}

export type LiveTexts = Readonly<Record<Speaker, LiveText>>;

/** Empty texts for a new review. */
export const createLiveTexts = (): LiveTexts => ({
  bugs: new LiveText(),
  security: new LiveText(),
  performance: new LiveText(),
  tests: new LiveText(),
  lead: new LiveText(),
});
