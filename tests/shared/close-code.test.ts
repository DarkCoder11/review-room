import { expect, test } from "vitest";

import { closeCode } from "@/shared/lib/close-code";

test.each([
  ["Plain text", "Plain text"],
  ["Uses `value`", "Uses `value`"],
  ["Uses `val", "Uses `val`"],
  ["Uses `", "Uses "],
])("while it is written, %s reads as %s", (text, closed) => {
  expect(closeCode(text)).toBe(closed);
});
