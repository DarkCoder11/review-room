import { MAX_LINE_CHARS, MAX_PAGE_CHARS } from "../config/limits";

const shorten = (line: string): string =>
  line.length > MAX_LINE_CHARS
    ? `${line.slice(0, MAX_LINE_CHARS)} [line cut]`
    : line;

/**
 * Splits numbered lines into pages, so that no single tool result fills the
 * visitor's context.
 */
export const toPages = (lines: readonly string[]): string[] => {
  const pages: string[] = [];
  let page = "";

  for (const line of lines) {
    const text = shorten(line);

    if (page && page.length + text.length > MAX_PAGE_CHARS) {
      pages.push(page);
      page = "";
    }

    page += `${text}\n`;
  }

  return page ? [...pages, page] : pages;
};
