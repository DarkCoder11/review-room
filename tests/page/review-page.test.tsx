// @vitest-environment happy-dom
import { type ChatRequest, WalletRequestError } from "@tensorpass/aiconnect";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { PullHeading } from "@/_pages/review/ui/pull-heading";
import { ReviewWorkspace } from "@/_pages/review/ui/review-workspace";
import { BRIEFS } from "@/features/run-review/config/briefs";

import {
  asks,
  fakeModel,
  keepsAll,
  opensFile,
  says,
  turnOf,
} from "../support/fake-model";
import { finishReview, openReview } from "../support/open-review";
import { PULL } from "../support/pull-fixture";
import { reports } from "../support/run-test-review";

const REVIEWER_SCRIPT = [
  opensFile(),
  reports(),
  says("One problem in the loop."),
];

const LEAD_SCRIPT = [
  asks("give_verdict", {
    problems: [
      {
        title: "The loop reads too far",
        severity: "medium",
        findings: ["bugs-1", "security-1"],
      },
      {
        title: "No test covers it",
        severity: "low",
        findings: ["performance-1", "tests-1"],
      },
    ],
  }),
  says("Fix the loop first."),
];

const reviews = (request: ChatRequest) =>
  REVIEWER_SCRIPT[turnOf(request)] ?? says("");

const leads = (request: ChatRequest) =>
  LEAD_SCRIPT[turnOf(request)] ?? says("");

const isSecurity = ({ messages }: ChatRequest) =>
  String(messages[0]?.content).includes("security problems");

const getTask = ({ messages }: ChatRequest) => String(messages[1]?.content);

const session = () => fakeModel(reviews, keepsAll, leads);

const getButton = (name: string) => screen.getByRole("button", { name });

/** Accepts or rejects the problem with this title. */
const getDecision = (problem: string, name: "Accept" | "Reject") =>
  within(screen.getByRole("group", { name: problem })).getByRole("button", {
    name,
  });

test("leads from the start to a verdict with every finding in the diff", async () => {
  await finishReview(session());

  expect(screen.getByText("Fix the loop first.")).toBeDefined();
  expect(
    screen.getByText(/Some of this is worth fixing before the merge/),
  ).toBeDefined();
  expect(
    screen.getAllByRole("article", { name: "Reads past the end" }),
  ).toHaveLength(4);
  expect(
    screen.getByRole("link", { name: /total\.ts.*Opened by Bugs.*4 findings/ }),
  ).toBeDefined();
});

test("reads only the commit that the page shows", async () => {
  await finishReview(session());

  const addresses = vi
    .mocked(fetch)
    .mock.calls.map(([address]) => String(address))
    .filter((address) => address.includes("/api/mcp"));

  expect(addresses).not.toHaveLength(0);
  expect(addresses.filter((it) => !it.endsWith("?head=abc123"))).toEqual([]);
});

test("a double click on the start button does not stop the review", async () => {
  const signals: (AbortSignal | undefined)[] = [];
  const user = await openReview({
    ...session(),
    chat: ({ signal }) => {
      signals.push(signal);

      return new Promise(() => undefined);
    },
  });

  await user.click(getButton("Start the review"));
  fireEvent.click(getButton("Stop the review"), { detail: 2 });

  await waitFor(() => expect(signals).toHaveLength(4));
  expect(signals.some((signal) => signal?.aborted)).toBe(false);
});

/** The explanation of the first problem comes from the bugs reviewer. */
test.each([
  {
    failing: ["bugs", "security"],
    isProblemUnchecked: true,
  },
  {
    failing: ["bugs"],
    isProblemUnchecked: true,
  },
  {
    failing: ["security"],
    isProblemUnchecked: false,
  },
])("warns when nothing confirmed a finding, case %#", async (example) => {
  const { failing, isProblemUnchecked } = example;
  vi.spyOn(console, "error").mockReturnValue(undefined);
  await finishReview(
    fakeModel(
      reviews,
      (request) => {
        if (failing.some((id) => getTask(request).includes(`the ${id} rev`))) {
          throw new WalletRequestError("The daily limit is used up.", 429);
        }

        return keepsAll(request);
      },
      leads,
    ),
  );

  const isWarned = (element: Element | null | undefined) =>
    element?.textContent?.includes("The second check of this finding");
  const problems = screen
    .getAllByRole("group")
    .map((group) => isWarned(group.closest("li")));
  const notes = screen
    .getAllByRole("article", { name: "Reads past the end" })
    .filter(isWarned)
    .map(({ id }) => id);
  expect(problems).toEqual([isProblemUnchecked, false]);
  expect(notes.toSorted()).toEqual(failing.map((id) => `${id}-1`));
});

test("shows a finding under its line, and links to it", async () => {
  const script = [opensFile(), reports({ side: "old" }), says("Done.")];
  await finishReview(
    fakeModel(
      (request) => script[turnOf(request)] ?? says(""),
      keepsAll,
      leads,
    ),
  );

  const [note] = screen.getAllByRole("article", { name: "Reads past the end" });
  const line = note?.closest("tr")?.previousElementSibling;
  expect(note?.id).toBe("bugs-1");
  expect(line?.textContent).toContain("for (const item of items)");

  const links = screen
    .getAllByRole("link", { name: "Bugs, total.ts line 11" })
    .map((link) => link.getAttribute("href"));
  expect(links).toEqual(["#bugs-1"]);
  expect(
    screen
      .getAllByRole("link", { name: "Next finding" })
      .map((link) => link.getAttribute("href")),
  ).toEqual(["#security-1", "#performance-1", "#tests-1"]);
  expect(
    screen.getByRole("link", { name: /logo\.png/ }).textContent,
  ).not.toMatch(/Opened by|finding/);
});

test("shows the severity of the lead in the diff, not the reviewer's", async () => {
  await finishReview(session());

  const notes = screen.getAllByRole("article", { name: "Reads past the end" });
  const severities = notes.map(
    (note) => within(note).getByText(/severity$/).textContent,
  );

  expect(severities).toEqual([
    "Medium severity",
    "Medium severity",
    "Low severity",
    "Low severity",
  ]);
});

test("copies only what the visitor accepted", async () => {
  const user = await finishReview(session());
  const copy = getButton("Copy the review");
  expect(copy).toHaveProperty("disabled", true);

  await user.click(getDecision("The loop reads too far", "Accept"));
  await user.click(getDecision("No test covers it", "Reject"));
  expect(
    screen.getByText("1 accepted, 1 rejected, 0 to decide."),
  ).toBeDefined();
  await user.click(copy);

  const copied = await navigator.clipboard.readText();
  expect(copied).toContain("The loop reads too far");
  expect(copied).not.toContain("No test covers it");
  expect(screen.getByText("Copied. Paste it on GitHub.")).toBeDefined();
});

test("a changed decision is no longer the copied review", async () => {
  const user = await finishReview(session());
  const accept = getDecision("The loop reads too far", "Accept");
  await user.click(accept);
  expect(accept.getAttribute("aria-pressed")).toBe("true");
  await user.click(getButton("Copy the review"));

  await user.click(accept);

  expect(accept.getAttribute("aria-pressed")).toBe("false");
  expect(
    screen.getByText("0 accepted, 0 rejected, 2 to decide."),
  ).toBeDefined();
});

test("offers the text when the browser refuses to copy", async () => {
  const user = await finishReview(session());
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(
    new DOMException("Denied", "NotAllowedError"),
  );

  await user.click(getDecision("No test covers it", "Accept"));
  await user.click(getButton("Copy the review"));

  expect(screen.getByText(/^Not copied\./)).toBeDefined();
  expect(screen.getByLabelText("The review as Markdown")).toHaveProperty(
    "value",
    expect.stringContaining("No test covers it"),
  );
});

test("asks before a new review clears the findings", async () => {
  const user = await finishReview(session());
  await user.click(getDecision("No test covers it", "Accept"));

  await user.click(getButton("Review it again"));
  await user.click(getButton("Keep the findings"));
  expect(
    screen.getByText("1 accepted, 0 rejected, 1 to decide."),
  ).toBeDefined();

  await user.click(getButton("Review it again"));
  await user.click(getButton("Start a new review"));
  expect(
    await screen.findByText("0 accepted, 0 rejected, 2 to decide."),
  ).toBeDefined();
});

test("shows the words of a reviewer while it writes, and can be stopped", async () => {
  const user = await openReview({
    ...session(),
    chat: ({ messages, onText, signal }) => {
      const isBugs = String(messages[0]?.content).includes(BRIEFS.bugs.area);
      onText?.("I follow the loop ");
      onText?.(isBugs ? "as Bugs." : "as another.");

      return new Promise((_, reject) =>
        signal?.addEventListener("abort", () => reject(signal.reason)),
      );
    },
  });

  await user.click(getButton("Start the review"));
  await waitFor(() =>
    expect(screen.getAllByText("I follow the loop as another.")).toHaveLength(
      3,
    ),
  );
  const bugs = screen.getByRole("heading", { name: "Bugs" }).closest("li");
  expect(bugs?.textContent).toContain("I follow the loop as Bugs.");
  await user.click(getButton("Stop the review"));

  expect(
    await screen.findByText("You stopped the review with no findings."),
  ).toBeDefined();
  expect(getButton("Review it again")).toBeDefined();
});

test("a review ends with the page it belongs to", async () => {
  const signals: (AbortSignal | undefined)[] = [];
  const user = await openReview({
    ...session(),
    chat: ({ signal }) => {
      signals.push(signal);

      return new Promise(() => undefined);
    },
  });
  await user.click(getButton("Start the review"));
  await waitFor(() => expect(signals).toHaveLength(4));

  cleanup();

  expect(signals.every((signal) => signal?.aborted)).toBe(true);
});

test("names the reason under a reviewer that failed", async () => {
  const user = await openReview(
    fakeModel((request) => {
      if (isSecurity(request)) {
        throw new WalletRequestError("Spent", 429, undefined, "account_limit");
      }

      return turnOf(request) === 0 ? opensFile() : says("Fine.");
    }),
  );

  await user.click(getButton("Start the review"));

  expect(await screen.findByText(/not every reviewer finished/)).toBeDefined();
  const security = screen
    .getByRole("heading", { name: "Security" })
    .closest("li");
  expect(security?.textContent).toContain("Test account");
});

test("says which findings did not hold up", async () => {
  const script = [
    opensFile(),
    reports({ line: 400 }),
    reports(),
    says("Nothing holds."),
  ];
  const user = await openReview(
    fakeModel(
      (request) => script[turnOf(request)] ?? says(""),
      (request) =>
        turnOf(request) === 0
          ? opensFile()
          : says("The loop stops in time.\nREJECT"),
    ),
  );

  await user.click(getButton("Start the review"));

  expect(await screen.findAllByText(/disproved/i)).not.toHaveLength(0);
  expect(await screen.findByText(/found nothing/)).toBeDefined();
  expect(screen.getAllByText(/^1 report was refused/)).toHaveLength(4);
  expect(screen.getAllByText("Nothing holds.")).toHaveLength(4);
});

test("keeps every finding when the lead gives no verdict", async () => {
  const user = await finishReview(
    fakeModel(reviews, keepsAll),
    "What was found",
  );

  await user.click(getButton("Review it again"));

  expect(screen.getAllByRole("group")).toHaveLength(4);
});

test.each([
  ["no files", [], "This pull request changes no files"],
  [
    "no text diff",
    PULL.files.filter(({ patch }) => patch === null),
    "No file here has a text diff",
  ],
])("offers no review of a pull request with %s", async (_, files, reason) => {
  await openReview(session(), {
    ...PULL,
    files,
  });

  expect(screen.getByText(new RegExp(reason))).toBeDefined();
  expect(getButton("Start the review")).toHaveProperty("disabled", true);
});

test("says how much of a very large pull request is reviewed", async () => {
  await openReview(session(), {
    ...PULL,
    changedFiles: 250,
  });

  expect(
    screen.getByText(/changes 250 files\. The first 2 are shown/),
  ).toBeDefined();
});

/** A lead that gives this answer and then never ends the next one. */
const leadThatStaysAt = (turn: number, words = "") => {
  const answering = session();

  return {
    ...answering,
    chat: async (request: ChatRequest) => {
      const isLead = String(request.messages[0]?.content).includes(
        "You lead a review",
      );

      if (!isLead || turnOf(request) < turn) {
        return answering.chat(request);
      }

      request.onText?.(words);

      return new Promise<never>(() => undefined);
    },
  };
};

test("says that the lead weighs the findings", async () => {
  const user = await openReview(leadThatStaysAt(0));

  await user.click(getButton("Start the review"));

  expect(
    await screen.findByText(/The lead is weighing 4 findings\./),
  ).toBeDefined();
});

test("shows the conclusion while the lead writes it", async () => {
  const user = await openReview(leadThatStaysAt(1, "Fix the `loop"));

  await user.click(getButton("Start the review"));

  const verdict = await screen.findByRole("region", { name: "The verdict" });
  await waitFor(() => expect(verdict.textContent).toContain("Fix the loop"));
  expect(
    screen.getByText(/The lead is writing the conclusion\./),
  ).toBeDefined();
  expect(screen.queryByRole("button", { name: "Accept" })).toBeNull();
});

test("a visitor without an AI account is asked to connect one", async () => {
  const user = userEvent.setup();
  render(<ReviewWorkspace pull={PULL} />);

  await user.click(
    await screen.findByRole(
      "button",
      { name: "Connect your AI" },
      { timeout: 5_000 },
    ),
  );

  expect(await screen.findByRole("dialog")).toBeDefined();
});

test("names the old path of a renamed file", async () => {
  const [file] = PULL.files;
  await openReview(session(), {
    ...PULL,
    files: file
      ? [
          {
            ...file,
            status: "renamed",
            previousPath: "src/sum.ts",
          },
        ]
      : [],
  });

  expect(
    screen.getByText("Renamed from src/sum.ts, 2 added, 1 removed"),
  ).toBeDefined();
});

test("sets the code in the title of a pull request as code", () => {
  const pull = {
    ...PULL,
    title: "fix: keep `null` as it is",
  };

  render(<PullHeading pull={pull} />);

  const heading = screen.getByRole("heading", {
    level: 1,
    name: "fix: keep null as it is",
  });
  expect(within(heading).getByText("null").tagName).toBe("CODE");
});
