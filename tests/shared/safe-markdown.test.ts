import { expect, test } from "vitest";

import { toSafeMarkdown } from "@/shared/lib/to-safe-markdown";

test.each([
  ["keeps code as code", "Use `items[0]` here", "Use `items[0]` here"],
  ["notifies nobody", "Ask @sam or @acme/team", "Ask `@sam` or `@acme/team`"],
  ["links no issue", "Same as #12", "Same as `#12`"],
  ["adds no link", "[here](https://a.b)", "\\[here\\](`https://a.b`)"],
  [
    "links no address",
    "See www.a.b/c or HTTPS://a.b",
    "See `www.a.b/c` or `HTTPS://a.b`",
  ],
  ["links no issue by its long name", "Same as GH-12", "Same as `GH-12`"],
  [
    "hides no mention in an entity",
    "&commat;sam &#64;sam",
    "\\&commat;sam &`#64`;sam",
  ],
  ["leaves a plain & alone", "a && b", "a && b"],
  ["adds no image", "![x](y)", "!\\[x\\](y)"],
  ["adds no HTML", "<img src=x>", "\\<img src=x>"],
  ["leaves no code open", "One ` alone", "One \\` alone"],
  ["stays on one line", "One\n\n# Two", "One # Two"],
])("%s", (_, text, markdown) => {
  expect(toSafeMarkdown(text)).toBe(markdown);
});
