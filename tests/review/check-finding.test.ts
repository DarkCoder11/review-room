import type { ProviderSession } from "@tensorpass/aiconnect";
import { expect, test, vi } from "vitest";

import { getFindings } from "@/features/run-review/model/selectors";
import {
  FILE_PROBLEM_TEXTS,
  TOOL_PROBLEM_TEXTS,
} from "@/entities/pull/config/tool-problems";

import {
  asks,
  checks,
  fakeModel,
  opensFile,
  says,
  scriptedModel,
  turnOf,
} from "../support/fake-model";
import { toolsThat } from "../support/fake-tools";
import { FINDING } from "../support/finding-fixture";
import { reports, review } from "../support/run-test-review";

const SCRIPT = [opensFile(), reports(), says("Done.")];

const UNCHECKED = {
  ...FINDING,
  isDoubleChecked: false,
};

test("leaves out a finding that the second check disproves, and says why", async () => {
  const replies: unknown[] = [];
  const session = scriptedModel(
    SCRIPT,
    checks("Line 11 already stops at the end.\n**REJECT**"),
  );
  const { state } = await review({
    ...session,
    chat: (request) => {
      replies.push(request.messages.at(-1)?.content);

      return session.chat(request);
    },
  });

  expect(getFindings(state)).toEqual([]);
  expect(state.bugs).toMatchObject({
    status: "finished",
    checks: ["disproved"],
  });
  expect(replies.at(-1)).toContain("Line 11 already stops at the end.");
});

test("the second check gets the finding and not the reviewer's conversation", async () => {
  const conversations: unknown[][] = [];
  const session = scriptedModel(SCRIPT, (request) => {
    conversations.push([...request.messages]);

    return checks("It holds.\nKEEP")(request);
  });
  const { state } = await review(session);

  expect(getFindings(state)).toEqual([FINDING]);
  expect(conversations[0]).toHaveLength(2);
  expect(JSON.stringify(conversations[0])).toContain(FINDING.title);
});

test("only the last line decides", async () => {
  const answer = "I looked for a reason to REJECT it.\n**KEEP**";
  const { state } = await review(scriptedModel(SCRIPT, checks(answer)));

  expect(getFindings(state)).toEqual([FINDING]);
});

test.each(["KEEP, there is no reason to REJECT it.", "It is wrong.", ""])(
  "a check without a decision is unfinished, case %#",
  async (answer) => {
    const log = vi.spyOn(console, "error").mockReturnValue(undefined);
    const { state } = await review(scriptedModel(SCRIPT, checks(answer)));

    expect(getFindings(state)).toEqual([UNCHECKED]);
    expect(state.bugs.checks).toEqual(["unfinished"]);
    expect(log).toHaveBeenCalledOnce();
  },
);

test.each(["KEEP", "REJECT"])(
  "a check that opened no file does not count, case %s",
  async (answer) => {
    vi.spyOn(console, "error").mockReturnValue(undefined);
    const { state } = await review(scriptedModel(SCRIPT, () => says(answer)));

    expect(getFindings(state)).toEqual([UNCHECKED]);
  },
);

test("keeps a finding when the check could not read the code", async () => {
  const log = vi.spyOn(console, "error").mockReturnValue(undefined);
  let reads = 0;
  const tools = toolsThat(async (name) => {
    reads += name === "get_file_diff" ? 1 : 0;

    return reads > 1 ? `Tool error: ${TOOL_PROBLEM_TEXTS.rateLimited}` : "";
  });
  const { state } = await review(
    scriptedModel(SCRIPT, checks("I see no such line.\nREJECT")),
    { tools },
  );

  expect(getFindings(state)).toEqual([UNCHECKED]);
  expect(log).toHaveBeenCalledOnce();
});

const reads = (name: string) => asks(name, { path: "src/total.ts" });

test.each([
  TOOL_PROBLEM_TEXTS.silent,
  FILE_PROBLEM_TEXTS.unavailable,
  FILE_PROBLEM_TEXTS.tooLong,
])("a missing whole file saves a finding, case %#", async (problem) => {
  vi.spyOn(console, "error").mockReturnValue(undefined);
  const tools = toolsThat(async (name) =>
    name === "get_file" ? `Tool error: ${problem}` : "",
  );
  const script = [opensFile(), reads("get_file"), says("REJECT")];
  const { state } = await review(
    scriptedModel(SCRIPT, (request) => script[turnOf(request)] ?? says("")),
    { tools },
  );

  expect(getFindings(state)).toEqual([UNCHECKED]);
});

test("a check may read the whole file instead of the diff", async () => {
  const { state } = await review(
    scriptedModel(SCRIPT, (request) =>
      turnOf(request) === 0 ? reads("get_file") : says("KEEP"),
    ),
  );

  expect(getFindings(state)).toEqual([FINDING]);
});

test("a disproved finding can be corrected on the same line", async () => {
  const session = scriptedModel(
    [opensFile(), reports({ title: "Wrong" }), reports(), says("Done.")],
    (request) =>
      String(request.messages[1]?.content).includes("Wrong")
        ? checks("REJECT")(request)
        : checks("KEEP")(request),
  );
  const { state } = await review(session);

  expect(state.bugs.findings).toEqual([{ ...FINDING, id: "bugs-2" }]);
  expect(state.bugs.checks).toEqual(["disproved", "kept"]);
});

test("keeps a finding whose check fails, and logs the failure", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
  const session: ProviderSession = scriptedModel(SCRIPT, () => {
    throw new Error("The provider is down.");
  });
  const { state } = await review(session);

  expect(getFindings(state)).toEqual([UNCHECKED]);
  expect(log).toHaveBeenCalledOnce();
  log.mockRestore();
});

test("a stopped check leaves no finding behind", async () => {
  const controller = new AbortController();
  const session = fakeModel(
    () => reports(),
    () => {
      controller.abort();

      return says("KEEP");
    },
  );
  const { state } = await review(session, { signal: controller.signal });

  expect(getFindings(state)).toEqual([]);
  expect(state.bugs.status).toBe("stopped");
});
