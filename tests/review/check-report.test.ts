import { expect, test } from "vitest";

import { checkReport } from "@/features/run-review/lib/check-report";
import { createDiffIndex } from "@/features/run-review/lib/diff-index";

import { REPORT } from "../support/finding-fixture";
import { PULL } from "../support/pull-fixture";

const lines = createDiffIndex(PULL.files);

test("accepts added, unchanged and removed lines of the diff", () => {
  expect(checkReport(REPORT, lines)).toMatchObject({
    ok: true,
    value: {
      side: "new",
      line: 11,
    },
  });
  expect(
    checkReport(
      {
        ...REPORT,
        line: 14,
      },
      lines,
    ).ok,
  ).toBe(true);
  expect(
    checkReport(
      {
        ...REPORT,
        side: "old",
      },
      lines,
    ).ok,
  ).toBe(true);
});

test.each([
  ["a file outside the diff", { path: "src/other.ts" }],
  ["a line outside the diff", { line: 15 }],
  [
    "an unchanged line named on the old side",
    {
      side: "old",
      line: 10,
    },
  ],
  [
    "a file without a text diff",
    {
      path: "logo.png",
      line: 1,
    },
  ],
  ["an object property name as a path", { path: "constructor" }],
  ["a line that is not a number", { line: "11" }],
  ["a report that names no side", { side: undefined }],
  ["an unknown severity", { severity: "critical" }],
  ["an empty title", { title: "  " }],
  ["an endless explanation", { explanation: "x".repeat(1_001) }],
])("refuses %s", (_, change) =>
  expect(checkReport({ ...REPORT, ...change }, lines).ok).toBe(false),
);
