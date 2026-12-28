interface RateLimiterOptions {
  max: number;
  windowMs: number;
}

/**
 * Counts requests per key in fixed windows.
 *
 * shortcut: the counts live in one server instance. Before public launch, move
 * them to a shared store and count an IPv6 /64 as one key.
 */
export class RateLimiter {
  readonly #max: number;
  readonly #windowMs: number;
  readonly #hits = new Map<string, number>();
  #windowStart = 0;

  constructor({ max, windowMs }: RateLimiterOptions) {
    this.#max = max;
    this.#windowMs = windowMs;
  }

  /** Counts one request and says whether it is past the limit. */
  isExceeded(key: string): boolean {
    this.#openWindow();

    const count = (this.#hits.get(key) ?? 0) + 1;
    this.#hits.set(key, count);

    return count > this.#max;
  }

  #openWindow(): void {
    const now = Date.now();

    if (now - this.#windowStart >= this.#windowMs) {
      this.#hits.clear();
      this.#windowStart = now;
    }
  }
}
