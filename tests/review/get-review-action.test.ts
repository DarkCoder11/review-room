import { expect, test } from "vitest";

import { getReviewAction } from "@/widgets/review-table/lib/get-review-action";

const READY = {
  phase: "ready",
  connection: "connected",
  hasFindings: false,
} as const;

test.each([
  ["starts a first review", {}, "start"],
  [
    "waits while the account is looked up",
    { connection: "checking" },
    "checkAccount",
  ],
  [
    "connects an account when there is none",
    { connection: "noWallet" },
    "connect",
  ],
  ["connects again after an error", { connection: "error" }, "connect"],
  ["repeats a review that found nothing", { phase: "done" }, "repeat"],
  [
    "asks before findings are lost",
    {
      phase: "done",
      hasFindings: true,
    },
    "confirmRepeat",
  ],
  ["stops a running review", { phase: "running" }, "stop"],
  [
    "stops it even without the account",
    {
      phase: "running",
      connection: "disconnected",
    },
    "stop",
  ],
] as const)("%s", (_, change, action) => {
  expect(getReviewAction({ ...READY, ...change })).toBe(action);
});
