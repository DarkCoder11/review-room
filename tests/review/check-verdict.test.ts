import { expect, test } from "vitest";

import { checkVerdict } from "@/features/run-review/lib/check-verdict";
import type { Finding } from "@/features/run-review/model/finding";

import { FINDING } from "../support/finding-fixture";

const SAME: Finding = {
  ...FINDING,
  id: "security-1",
  reviewer: "security",
};
const OTHER: Finding = {
  ...FINDING,
  id: "tests-1",
  reviewer: "tests",
};
const FINDINGS = [FINDING, SAME, OTHER];

const problem = (findings: string[], severity = "low") => ({
  title: "Reads past the end",
  severity,
  findings,
});

const check = (...problems: object[]) => checkVerdict({ problems }, FINDINGS);

test("joins findings in the order of the lead, and puts the most serious problem first", () => {
  const checked = check(
    problem(["tests-1"]),
    problem(["security-1", "bugs-1"], "high"),
  );

  expect(checked).toMatchObject({
    ok: true,
    value: [
      {
        severity: "high",
        findings: [SAME, FINDING],
      },
      {
        severity: "low",
        findings: [OTHER],
      },
    ],
  });
});

test.each([
  ["hides a finding", [["bugs-1", "security-1"]], "tests-1"],
  ["invents one", [["bugs-1", "security-1", "tests-1", "bugs-9"]], "bugs-9"],
  [
    "names one twice",
    [
      ["bugs-1", "security-1"],
      ["tests-1", "bugs-1"],
    ],
    "one problem only",
  ],
  ["names a problem without a finding", [[]], "not valid"],
])("refuses a verdict that %s", (_, groups, reason) => {
  expect(check(...groups.map((ids) => problem(ids)))).toEqual({
    ok: false,
    reason: expect.stringContaining(reason),
  });
});
