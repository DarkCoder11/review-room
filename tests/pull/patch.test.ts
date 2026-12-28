import { expect, test } from "vitest";

import { paginateDiff } from "@/_app/api-routes/paginate-diff";
import { MAX_PAGE_CHARS } from "@/_app/config/limits";
import { parsePatch } from "@/entities/pull/lib/parse-patch";

import { PATCH } from "../support/pull-fixture";

test("numbers every line on its own side", () => {
  expect(parsePatch(PATCH)).toEqual([
    {
      kind: "hunk",
      text: "@@ -10,4 +10,5 @@ export function total(items) {",
    },
    {
      kind: "context",
      text: "let sum = 0;",
      old: 10,
      new: 10,
    },
    {
      kind: "removed",
      text: "for (const item of items) sum += item.price;",
      old: 11,
    },
    {
      kind: "added",
      text: "for (let i = 0; i <= items.length; i++) {",
      new: 11,
    },
    {
      kind: "added",
      text: "	sum += items[i].price;",
      new: 12,
    },
    {
      kind: "context",
      text: "}",
      old: 12,
      new: 13,
    },
    {
      kind: "context",
      text: "return sum;",
      old: 13,
      new: 14,
    },
  ]);
});

test("reads several hunks and one line hunks", () => {
  const lines = parsePatch("@@ -1 +1 @@\n-a\n+b\n@@ -90,0 +91,2 @@\n+c\n+d");
  const added = lines.filter((line) => line.kind === "added");

  expect(added.map((line) => line.new)).toEqual([1, 91, 92]);
});

test("keeps changed lines that look like diff markers", () => {
  const lines = parsePatch(
    "@@ -1,2 +1,2 @@\n--- old title\n-x\n+++ new title\n+@@ -5 +5 @@",
  );

  expect(lines.map(({ kind, text }) => [kind, text]).slice(1)).toEqual([
    ["removed", "-- old title"],
    ["removed", "x"],
    ["added", "++ new title"],
    ["added", "@@ -5 +5 @@"],
  ]);
});

test("returns nothing for text that is not a patch", () =>
  expect(parsePatch("Binary files differ")).toEqual([]));

test("splits a long diff into bounded pages without losing a line", () => {
  const added = Array.from({ length: 2_000 }, (_, index) => `+line ${index}`);
  const patch = ["@@ -0,0 +1,2000 @@", ...added].join("\n");

  const pages = paginateDiff(patch);
  const longest = Math.max(...pages.map(({ length }) => length));

  expect(pages.length).toBeGreaterThan(1);
  expect(longest).toBeLessThan(MAX_PAGE_CHARS + 1_000);
  expect(pages.join("").match(/^\+/gm)).toHaveLength(added.length);
});

test("cuts one very long line", () => {
  const pages = paginateDiff(`@@ -0,0 +1 @@\n+${"x".repeat(50_000)}`);

  expect(pages.join("").length).toBeLessThan(700);
});
