import type { Finding, Report } from "@/features/run-review/model/finding";

export const REPORT: Report = {
  path: "src/total.ts",
  line: 11,
  side: "new",
  severity: "high",
  title: "Reads past the end",
  explanation: "The last step is undefined.",
};

export const FINDING: Finding = {
  ...REPORT,
  id: "bugs-1",
  reviewer: "bugs",
  isDoubleChecked: true,
};
