import { renderToStaticMarkup } from "react-dom/server";

import { expect, test } from "vitest";

import { InlineCode } from "@/shared/ui/inline-code";

const render = (text: string) =>
  renderToStaticMarkup(<InlineCode text={text} />).replace(
    /<code[^>]*>/g,
    "<code>",
  );

test.each([
  ["text without code", "Fine.", "Fine."],
  [
    "code",
    "Call `a()` and `b()`.",
    "Call <code>a()</code> and <code>b()</code>.",
  ],
  [
    "a backtick without a partner",
    "Use `a` or `b.",
    "Use <code>a</code> or `b.",
  ],
  [
    "markup from a model as text",
    "`<b>` <i>",
    "<code>&lt;b&gt;</code> &lt;i&gt;",
  ],
])("shows %s", (_, text, markup) => {
  expect(render(text)).toBe(markup);
});
