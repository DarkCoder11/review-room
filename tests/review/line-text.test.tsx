import { renderToStaticMarkup } from "react-dom/server";

import { expect, test } from "vitest";

import { LineText } from "@/widgets/diff/ui/line-text";

test("shows a character that changes the text direction as a mark", () => {
  const markup = renderToStaticMarkup(
    <LineText text={"/* \u202e return; \u2066*/"} />,
  );

  expect(markup).not.toMatch(/[\u202e\u2066]/);
  expect(markup).toContain("U+202E");
  expect(markup).toContain("U+2066");
});

test("shows characters that only a model would read", () => {
  const markup = renderToStaticMarkup(
    <LineText text={"ok\u{e0041}\u200b\ufeff"} />,
  );

  expect(markup).not.toMatch(/[\u{e0041}\u200b\ufeff]/u);
  expect(markup).toContain("U+E0041");
  expect(markup).toContain("U+200B");
});

test("leaves other text as it is, in any language", () => {
  const text = "const name = 'שלום 👩‍💻';";

  expect(renderToStaticMarkup(<LineText text={text} />)).toBe(
    text.replaceAll("'", "&#x27;"),
  );
});
