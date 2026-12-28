import {
  type ChatRequest,
  type ChatResponse,
  failureCodeOf,
  type ProviderSession,
} from "@tensorpass/aiconnect";

import {
  BUSY_WAIT_MS,
  MAX_ANSWER_TOKENS,
  MAX_RECONNECTS,
  MAX_WAITS,
} from "../config/limits";
import { pause } from "../lib/pause";

interface Patience {
  signal: AbortSignal;
  waitMs?: number | undefined;
  /** The sessions of this review that are answering right now. */
  answering: Set<ProviderSession>;
  /** Before each answer of the model. */
  onAsk?: () => void;
  onWait?: () => void;
  onResume?: () => void;
}

/**
 * The visitor's account for one reviewer or the lead. A wallet runs 4 answers
 * of one site at once by default, and the visitor can set 2. An answer past
 * that is refused as busy before it starts, so this session waits for a free
 * place and asks again. It keeps waiting while another reviewer is answering,
 * because that one will free its place. A short drop of the connection does not
 * end a review either: an answer that never began is asked for again.
 */
export class PatientSession implements ProviderSession {
  readonly providerId: string;
  readonly model: string;
  readonly #session: ProviderSession;
  readonly #patience: Patience;
  #isWaiting = false;

  constructor(session: ProviderSession, patience: Patience) {
    this.providerId = session.providerId;
    this.model = session.model;
    this.#session = session;
    this.#patience = patience;
  }

  async chat(request: ChatRequest): Promise<ChatResponse> {
    let waitsLeft = MAX_WAITS;
    this.#patience.onAsk?.();

    while (waitsLeft > 0) {
      try {
        return await this.#reach(request);
      } catch (error) {
        if (failureCodeOf(error) !== "site_busy") {
          throw error;
        }

        waitsLeft = this.#countDown(waitsLeft);
        await this.#wait();
      }
    }

    return this.#reach(request);
  }

  /** The SDK says unreachable only before the first text of an answer. */
  async #reach(request: ChatRequest): Promise<ChatResponse> {
    const { signal, waitMs = BUSY_WAIT_MS } = this.#patience;

    for (let triesLeft = MAX_RECONNECTS; triesLeft > 0; triesLeft -= 1) {
      try {
        return await this.#ask(request);
      } catch (error) {
        if (failureCodeOf(error) !== "provider_unreachable") {
          throw error;
        }

        await pause(waitMs, signal);
      }
    }

    return this.#ask(request);
  }

  async #ask(request: ChatRequest): Promise<ChatResponse> {
    const { answering } = this.#patience;

    try {
      const response = await this.#session.chat({
        ...request,
        options: {
          maxTokens: MAX_ANSWER_TOKENS,
          ...request.options,
        },
        onStart: (start) => {
          answering.add(this);
          this.#resume();
          request.onStart?.(start);
        },
      });

      this.#resume();

      return response;
    } finally {
      answering.delete(this);
    }
  }

  /** The count starts again while another reviewer is answering. */
  #countDown(waitsLeft: number): number {
    return this.#patience.answering.size > 0 ? MAX_WAITS : waitsLeft - 1;
  }

  async #wait(): Promise<void> {
    const { signal, waitMs = BUSY_WAIT_MS, onWait } = this.#patience;

    if (!this.#isWaiting) {
      this.#isWaiting = true;
      onWait?.();
    }

    await pause(waitMs, signal);
  }

  #resume(): void {
    if (this.#isWaiting) {
      this.#isWaiting = false;
      this.#patience.onResume?.();
    }
  }
}
