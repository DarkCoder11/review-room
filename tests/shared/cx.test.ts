import { expect, test } from "vitest";

import { cx } from "@/shared/lib/cx";

test("joins class names and leaves out what does not apply", () => {
  expect(cx("grid gap-2", false, undefined, "", "mt-4")).toBe(
    "grid gap-2 mt-4",
  );
});
