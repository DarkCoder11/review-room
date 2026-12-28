import { afterEach, vi } from "vitest";

const stored = vi.hoisted(() => new Map<string, unknown>());

// Next keeps its cache only inside a running server, so this one takes its
// place. Like the real one, it keeps no failure.
vi.mock("next/cache", () => ({
  unstable_cache: (read: () => Promise<unknown>, key: string[]) => async () => {
    const name = key.join("/");

    if (!stored.has(name)) {
      stored.set(name, await read());
    }

    return stored.get(name);
  },
}));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.useRealTimers();
  stored.clear();
});
