import { expect, test, vi } from "vitest";

import { NO_CONCLUSION, NO_VERDICT } from "@/widgets/review-table/config/texts";
import { describeConclusion } from "@/widgets/review-table/lib/describe-conclusion";

const getFailureReason = vi.fn(() => "The limit is reached.");

const given = (conclusion: string) =>
  describeConclusion(
    {
      status: "given",
      conclusion,
      problems: [],
    },
    getFailureReason,
  );

test("gives the words of the lead, or says that there are none", () => {
  expect(given("Fix the loop first.")).toBe("Fix the loop first.");
  expect(given("")).toBe(NO_CONCLUSION);
});

test("says why there is no verdict", () => {
  const error = new Error("limit");
  const failed = describeConclusion(
    {
      status: "failed",
      error,
    },
    getFailureReason,
  );

  expect(failed).toContain("The limit is reached.");
  expect(getFailureReason).toHaveBeenCalledWith(error);
  expect(describeConclusion({ status: "stopped" }, getFailureReason)).toBe(
    NO_VERDICT,
  );
});
