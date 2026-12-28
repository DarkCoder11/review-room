import { McpToolSource } from "@tensorpass/aiconnect/mcp";
import { expect, test, vi } from "vitest";
import { z } from "zod";

import { DELETE, GET, POST } from "@/_app/api-routes/pull-tools";
import { runReview } from "@/features/run-review/engine/run-review";
import type { ReviewEvent } from "@/features/run-review/model/events";
import { createLiveTexts } from "@/features/run-review/model/live-text";
import {
  initialReview,
  reviewReducer,
} from "@/features/run-review/model/review-reducer";
import { MAX_FILE_BYTES } from "@/entities/pull/config/limits";
import { REVIEWER_IDS } from "@/entities/reviewer/model/reviewers";

import { asks, opensFile, says, scriptedModel } from "../support/fake-model";
import { FILES, gitHubFile, stubGitHub } from "../support/github-stub";
import { PATCH, PULL } from "../support/pull-fixture";

const pageSchema = z.object({
  pages: z.number(),
  code: z.string(),
});

const ADDRESS = "http://localhost/api/mcp/acme/shop/7";

/** The SDK's own MCP client, talking to the route without a network. */
const connectTools = (head = PULL.head) =>
  new McpToolSource(`${ADDRESS}?head=${head}`, "tests", {
    announce: false,
    fetch: async (url, init) => {
      const request = new Request(url, init);

      return request.method === "POST" ? POST(request, contextFor()) : GET();
    },
  });

const contextFor = (number = "7") => ({
  params: Promise.resolve({
    owner: "acme",
    repo: "shop",
    number,
  }),
});

const post = (body: unknown, { number = "7", visitor = "10.0.0.1" } = {}) => {
  const request = new Request(ADDRESS, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "x-real-ip": visitor,
    },
    body: JSON.stringify(body),
  });

  return POST(request, contextFor(number));
};

test("offers three read-only tools that take no address", async () => {
  const tools = await connectTools().listTools();
  const [overview, fileDiff, file, ...others] = tools;

  expect(overview?.name).toBe("get_pull_request");
  expect(overview?.annotations?.readOnlyHint).toBe(true);
  expect(fileDiff?.name).toBe("get_file_diff");
  expect(fileDiff?.annotations?.readOnlyHint).toBe(true);
  expect(Object.keys(fileDiff?.inputSchema.properties ?? {})).toEqual([
    "path",
    "page",
  ]);
  expect(file?.name).toBe("get_file");
  expect(file?.annotations?.readOnlyHint).toBe(true);
  expect(file?.inputSchema).toEqual(fileDiff?.inputSchema);
  expect(others).toEqual([]);
});

test("bounds the description and marks files without a readable diff", async () => {
  stubGitHub();

  const answer = await connectTools().callTool("get_pull_request", {});
  expect(JSON.parse(String(answer))).toMatchObject({
    description: "b".repeat(4_000),
    files: [
      {
        path: "src/total.ts",
        hasDiff: true,
      },
      {
        path: "logo.png",
        hasDiff: false,
      },
      {
        path: "huge.json",
        hasDiff: false,
      },
    ],
  });
});

test("serves a diff with numbered lines", async () => {
  stubGitHub();

  const answer = await connectTools().callTool("get_file_diff", {
    path: "src/total.ts",
  });
  const { diff, pages } = JSON.parse(String(answer));

  expect(pages).toBe(1);
  expect(diff).toContain("+11 | for (let i = 0; i <= items.length; i++) {");
  expect(diff).toContain("-11 | for (const item of items)");
});

test.each([
  [{ path: "../secrets" }, "not in the pull request"],
  [{ path: "logo.png" }, "no text diff"],
  [
    {
      path: "src/total.ts",
      page: 2,
    },
    "has 1 page.",
  ],
  [
    {
      path: "src/total.ts",
      page: 0,
    },
    "Tool error",
  ],
  [{ path: "x".repeat(1_001) }, "Tool error"],
])("refuses a diff it does not have, case %#", async (args, reason) => {
  stubGitHub();

  const answer = await connectTools().callTool("get_file_diff", args);

  expect(answer).toContain(reason);
});

test("serves a whole changed file at the commit of the page", async () => {
  vi.stubEnv("GITHUB_TOKEN", "secret");
  const github = stubGitHub({ files: [gitHubFile("src/a b/#1.ts", PATCH)] });
  const tools = connectTools();

  const answer = await tools.callTool("get_file", { path: "src/a b/#1.ts" });
  await tools.callTool("get_file", { path: "src/a b/#1.ts" });

  const requests = github.mock.calls.filter(([url]) => url.includes("raw."));
  expect(JSON.parse(String(answer))).toMatchObject({
    pages: 1,
    code: "1 | const start = 0;\n2 | export const total = start;\n3 | \n",
  });
  expect(requests).toHaveLength(1);
  expect(requests[0]?.[0]).toBe(
    `https://raw.githubusercontent.com/acme/shop/${PULL.head}/src/a%20b/%231.ts`,
  );
  expect(requests[0]?.[1]?.headers).toBeUndefined();
  expect(requests[0]?.[1]?.signal).toBeInstanceOf(AbortSignal);
});

test.each([
  [{ path: "src/other.ts" }, "not in the pull request"],
  [{ path: "logo.png" }, "no text diff"],
  [{ path: "gone.ts" }, "deletes this file"],
  [
    {
      path: "src/total.ts",
      page: 2,
    },
    "has 1 page.",
  ],
])("refuses a whole file it does not have, case %#", async (args, reason) => {
  const gone = {
    ...gitHubFile("gone.ts", PATCH),
    status: "removed",
  };
  stubGitHub({ files: [...FILES, gone] });

  const answer = await connectTools().callTool("get_file", args);

  expect(answer).toContain(reason);
});

test("gives a long file in pages with the line numbers going on", async () => {
  const lines = Array.from({ length: 2_000 }, (_, index) => `line ${index}`);
  stubGitHub({ file: () => new Response(lines.join("\n")) });
  const tools = connectTools();
  const readPage = async (page: number) =>
    pageSchema.parse(
      JSON.parse(
        String(
          await tools.callTool("get_file", { path: "src/total.ts", page }),
        ),
      ),
    );

  const first = await readPage(1);
  const second = await readPage(2);

  const lastNumber = Number(first.code.trimEnd().match(/(\d+) \| .*$/)?.[1]);
  expect(first.pages).toBeGreaterThan(1);
  expect(second.code).toMatch(new RegExp(`^${lastNumber + 1} \\| `));
});

/** A file that arrives in these pieces, as a large one does. */
const stream = (...chunks: Uint8Array[]) =>
  new Response(
    new ReadableStream({
      start(controller) {
        for (const chunk of chunks) {
          controller.enqueue(chunk);
        }

        controller.close();
      },
    }),
  );

test("reads a character that arrives in two pieces", async () => {
  const bytes = new TextEncoder().encode("é");
  stubGitHub({ file: () => stream(bytes.slice(0, 1), bytes.slice(1)) });

  const answer = await connectTools().callTool("get_file", {
    path: "src/total.ts",
  });

  expect(answer).toContain("1 | é");
});

test("does not read a whole file over the limit", async () => {
  const half = new Uint8Array(MAX_FILE_BYTES / 2 + 1);
  const cancel = vi.fn();
  const endless = new ReadableStream({
    pull: (controller) => controller.enqueue(half),
    cancel,
  });
  stubGitHub({ file: () => new Response(endless) });

  const answer = await connectTools().callTool("get_file", {
    path: "src/total.ts",
  });

  expect(answer).toContain("too long");
  expect(cancel).toHaveBeenCalledOnce();
});

test("asks only once for a file that GitHub does not have", async () => {
  const github = stubGitHub({
    file: () => new Response(null, { status: 404 }),
  });
  const tools = connectTools();

  const answer = await tools.callTool("get_file", { path: "src/total.ts" });
  await tools.callTool("get_file", { path: "src/total.ts" });

  const requests = github.mock.calls.filter(([url]) => url.includes("raw."));
  expect(answer).toContain("no text for this file");
  expect(requests).toHaveLength(1);
});

test("says and logs that GitHub did not give a whole file", async () => {
  const log = vi.spyOn(console, "error").mockReturnValue();
  stubGitHub({ file: () => new Response(null, { status: 500 }) });

  const answer = await connectTools().callTool("get_file", {
    path: "src/total.ts",
  });

  expect(answer).toContain("could not be read");
  expect(log).toHaveBeenCalledOnce();
});

test("answers only for the commit the page shows", async () => {
  stubGitHub();

  const answer = await connectTools("older").callTool("get_file_diff", {
    path: "src/total.ts",
  });

  expect(answer).toContain("Reload the page");
});

test("a whole review runs through the real tools", async () => {
  stubGitHub();
  const events: ReviewEvent[] = [];
  const finding = {
    path: "src/total.ts",
    line: 11,
    side: "new",
    severity: "high",
    title: "Reads past the end",
    explanation: "Use <.",
  };

  await runReview({
    session: scriptedModel([
      asks("get_pull_request"),
      opensFile(),
      asks("report_finding", finding),
      says("One problem in the loop."),
    ]),
    tools: connectTools(),
    pull: PULL,
    reviewers: REVIEWER_IDS,
    signal: new AbortController().signal,
    onEvent: (event) => events.push(event),
    liveTexts: createLiveTexts(),
  });

  const state = events.reduce(reviewReducer, initialReview);
  const expected = {
    status: "finished",
    read: ["src/total.ts"],
    findings: [{ line: 11 }],
  };
  expect(state).toMatchObject({
    bugs: expected,
    security: expected,
    performance: expected,
    tests: expected,
  });
});

test("refuses a large body, a bad address and other methods", async () => {
  const github = stubGitHub();

  expect((await post({ x: "x".repeat(20_000) })).status).toBe(413);
  expect((await post({}, { number: "7;drop" })).status).toBe(404);
  expect(GET().status).toBe(405);
  expect(DELETE().status).toBe(405);
  expect(github).not.toHaveBeenCalled();
});

test("answers only the first call of a batch", async () => {
  const github = stubGitHub();
  const batch = Array.from({ length: 50 }, (_, id) => ({
    jsonrpc: "2.0",
    id,
    method: "tools/call",
    params: {
      name: "get_pull_request",
      arguments: {},
    },
  }));

  const response = await post(batch);
  const answers = (await response.text()).match(/Count the total/g);

  expect(answers).toHaveLength(1);
  expect(github).toHaveBeenCalledTimes(2);
});

test("limits the requests of one address, and no one else", async () => {
  const statuses: number[] = [];

  for (let count = 1; count <= 661; count++) {
    const response = await post({}, { visitor: "10.0.0.2" });
    statuses.push(response.status);
  }

  expect(statuses.indexOf(429)).toBe(660);
  expect((await post({}, { visitor: "10.0.0.3" })).status).not.toBe(429);
});

test("limits what one address loads from GitHub, and no one else", async () => {
  stubGitHub();
  const read = async (number: number, visitor: string) => {
    const response = await post(
      {
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: {
          name: "get_pull_request",
          arguments: {},
        },
      },
      {
        number: String(number),
        visitor,
      },
    );

    return response.text();
  };

  for (let number = 101; number <= 120; number++) {
    await read(number, "10.0.0.4");
  }

  expect(await read(121, "10.0.0.4")).toContain("Too many requests");
  expect(await read(121, "10.0.0.5")).toContain("Count the total");
});
