import { beforeEach, expect, test, vi } from "vitest";

import type { loadPull as LoadPull } from "@/entities/pull/api/load-pull";
import { MAX_PATCH_CHARS } from "@/entities/pull/config/limits";
import type { PullProblem, PullRef } from "@/entities/pull/model/types";

import {
  gitHubFile,
  patchOf,
  stubFetch,
  stubGitHub,
} from "../support/github-stub";
import { PULL } from "../support/pull-fixture";

const CACHE_MS = 300_000;

interface LoadOptions extends Partial<PullRef> {
  visitor?: string;
}

let loadPull: typeof LoadPull;

// The limits and the pause live in the module, so each test gets a new one.
beforeEach(async () => {
  vi.resetModules();
  ({ loadPull } = await import("@/entities/pull/api/load-pull"));
});

const load = ({ visitor = "10.0.0.1", ...ref }: LoadOptions = {}) =>
  loadPull({ ...PULL.ref, ...ref }, visitor);

const refuse = (headers: Record<string, string> = {}) =>
  new Response("{}", {
    status: 429,
    headers,
  });

test("keeps diffs only up to the total limit", async () => {
  const patch = patchOf(MAX_PATCH_CHARS - 100);
  const files = Array.from({ length: 10 }, (_, index) =>
    gitHubFile(`${index}.txt`, patch),
  );
  stubGitHub({ files });

  const loaded = await load();
  const kept = loaded.ok && loaded.value.files.filter((file) => file.patch);

  expect(kept).toHaveLength(6);
});

test.each([
  [
    "a merged pull request",
    {
      state: "closed",
      merged: true,
    },
    "merged",
  ],
  ["a draft", { draft: true }, "draft"],
  [
    "a closed draft",
    {
      state: "closed",
      draft: true,
    },
    "closed",
  ],
])("names the state of %s", async (_, details, state) => {
  stubGitHub({ details });

  expect(await load()).toMatchObject({
    ok: true,
    value: { state },
  });
});

test("never shows a private repository, whatever the token can read", async () => {
  stubGitHub({ details: { base: { repo: { private: true } } } });

  expect(await load()).toEqual({
    ok: false,
    reason: { kind: "missing" },
  });
});

interface Refusal {
  status: number;
  headers: Record<string, string>;
  problem: PullProblem;
}

test.each<Refusal>([
  {
    status: 404,
    headers: {},
    problem: { kind: "missing" },
  },
  {
    status: 403,
    headers: {
      "x-ratelimit-remaining": "0",
      "x-ratelimit-reset": "1700000000",
    },
    problem: {
      kind: "rateLimited",
      retryAt: 1_700_000_000_000,
    },
  },
  {
    status: 429,
    headers: {},
    problem: {
      kind: "rateLimited",
      retryAt: null,
    },
  },
  {
    status: 429,
    headers: {
      "x-ratelimit-remaining": "4000",
      "x-ratelimit-reset": "1700000000",
    },
    problem: {
      kind: "rateLimited",
      retryAt: null,
    },
  },
  {
    status: 403,
    headers: { "retry-after": "0" },
    problem: {
      kind: "rateLimited",
      retryAt: null,
    },
  },
  {
    status: 403,
    headers: {},
    problem: { kind: "unavailable" },
  },
  {
    status: 502,
    headers: {},
    problem: { kind: "unavailable" },
  },
])("explains GitHub's $status as $problem.kind", async (refusal) => {
  const { status, headers, problem } = refusal;
  stubFetch(async () => new Response("{}", { status, headers }));

  expect(await load()).toEqual({
    ok: false,
    reason: problem,
  });
});

test("a broken answer or a lost connection is a problem, not a crash", async () => {
  const log = vi.spyOn(console, "error").mockReturnValue(undefined);
  const problem = {
    ok: false,
    reason: { kind: "unavailable" },
  };

  stubFetch(async () => Response.json({ surprise: true }));
  expect(await load()).toEqual(problem);

  stubFetch(async () => {
    throw new TypeError("fetch failed");
  });
  expect(await load()).toEqual(problem);
  expect(log).toHaveBeenCalledTimes(2);
});

test("reads a pull request again once it is five minutes old", async () => {
  const endOfPeriod = CACHE_MS * 6_000_000 - 1_000;
  vi.useFakeTimers({
    toFake: ["Date"],
    now: endOfPeriod,
  });
  const github = stubGitHub();

  await load();
  await load();
  expect(github).toHaveBeenCalledTimes(2);

  vi.advanceTimersByTime(CACHE_MS);
  await load();
  expect(github).toHaveBeenCalledTimes(4);
});

test("limits what one visitor loads from GitHub, and no one else", async () => {
  const github = stubGitHub();

  for (let number = 1; number <= 20; number++) {
    expect((await load({ number })).ok).toBe(true);
  }

  expect(await load({ number: 21 })).toEqual({
    ok: false,
    reason: { kind: "tooMany" },
  });
  // One that is already in the cache still opens, and so does another visitor.
  expect((await load({ number: 20 })).ok).toBe(true);
  expect(
    (
      await load({
        number: 21,
        visitor: "10.0.0.2",
      })
    ).ok,
  ).toBe(true);
  expect(github).toHaveBeenCalledTimes(42);
});

test("sends GitHub nothing more until its limit opens again", async () => {
  vi.useFakeTimers({
    toFake: ["Date"],
    now: 1_800_000_000_000,
  });
  const github = stubFetch(async () => refuse({ "retry-after": "60" }));
  const problem = {
    kind: "rateLimited",
    retryAt: 1_800_000_060_000,
  };

  expect(await load()).toEqual({
    ok: false,
    reason: problem,
  });
  expect(await load()).toEqual({
    ok: false,
    reason: problem,
  });
  expect(github).toHaveBeenCalledTimes(2);

  vi.advanceTimersByTime(60_000);
  await load();
  expect(github).toHaveBeenCalledTimes(4);
});

test("a later refusal never shortens or clears the pause", async () => {
  vi.useFakeTimers({
    toFake: ["Date"],
    now: 1_800_000_000_000,
  });
  const answers = [
    refuse({ "retry-after": "600" }),
    refuse(),
    refuse({ "retry-after": "60" }),
    refuse(),
    refuse(),
    refuse(),
  ];
  const github = stubFetch(async () => answers.shift() ?? refuse());

  await Promise.all([1, 2, 3].map((number) => load({ number })));

  expect(await load({ number: 4 })).toEqual({
    ok: false,
    reason: {
      kind: "rateLimited",
      retryAt: 1_800_000_600_000,
    },
  });
  expect(github).toHaveBeenCalledTimes(6);
});

test("sends the token of this site to GitHub, when there is one", async () => {
  vi.stubEnv("GITHUB_TOKEN", "test-token");
  const github = stubGitHub();

  await load();

  const sent = github.mock.calls.map(([, init]) =>
    new Headers(init?.headers).get("Authorization"),
  );
  expect(sent).toEqual(["Bearer test-token", "Bearer test-token"]);
});

test("shows a deleted author and an empty description as GitHub does", async () => {
  stubGitHub({
    details: {
      user: null,
      body: null,
    },
  });

  expect(await load()).toMatchObject({
    value: {
      author: "ghost",
      description: "",
    },
  });
});

test("asks for the pull request of the address, and keeps each one apart", async () => {
  const github = stubGitHub();
  const address = "https://api.github.com/repos/acme/shop/pulls/7";

  await load();
  expect(github.mock.calls.map(([url]) => url)).toEqual([
    address,
    `${address}/files?per_page=100`,
  ]);

  await load({ owner: "other" });
  await load({ repo: "other" });
  expect(github).toHaveBeenCalledTimes(6);
});
