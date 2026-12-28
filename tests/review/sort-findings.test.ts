import { expect, test } from "vitest";

import { sortFindings } from "@/widgets/diff/lib/sort-findings";
import type { Finding } from "@/features/run-review/model/finding";
import type { PullFile } from "@/entities/pull/model/types";

const file = (path: string): PullFile => ({
  path,
  previousPath: null,
  status: "modified",
  additions: 1,
  deletions: 3,
  patch: "@@ -1,2 +0,0 @@\n-a\n-b\n@@ -500,2 +498,2 @@\n-old\n+new\n same",
});

const finding = (
  id: string,
  path: string,
  side: Finding["side"],
  line: number,
): Finding => ({
  id,
  path,
  side,
  line,
  reviewer: "bugs",
  isDoubleChecked: true,
  severity: "low",
  title: id,
  explanation: id,
});

test("follows the page: file by file, and a removed line where the diff shows it", () => {
  const found = [
    finding("fourth", "b.ts", "new", 498),
    finding("second", "a.ts", "new", 498),
    finding("third", "a.ts", "new", 499),
    finding("first", "a.ts", "old", 500),
  ];
  expect(
    sortFindings([file("a.ts"), file("b.ts")], found).map(({ id }) => id),
  ).toEqual(["first", "second", "third", "fourth"]);
});
