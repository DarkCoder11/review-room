import { splitInlineCode } from "./split-inline-code";

/** With the & of an entity, which Markdown would turn into its character. */
const MARKDOWN_SIGNS = /[\\`<[\]*_~]|&(?=#?\w+;)/g;

/**
 * GitHub notifies a person for @name, and links an issue for #12 or GH-12 and
 * every bare address. The group keeps them in the result of a split, at every
 * odd place.
 */
const REFERENCES =
  /((?:(?:https?|ftp):\/\/|www\.)[^\s)]+|\bGH-\d+|[@#][\w-]+(?:\/[\w-]+)*)/i;

const toCode = (text: string): string =>
  text === "" ? "" : `\`${text.replaceAll("`", "'")}\``;

const escapeText = (text: string): string =>
  text
    .split(REFERENCES)
    .map((part, index) =>
      index % 2 === 1 ? toCode(part) : part.replace(MARKDOWN_SIGNS, "\\$&"),
    )
    .join("");

/**
 * Text from a model as one line of Markdown that shows only what it says. Its
 * code stays code, and it cannot add a link or an image or notify anyone.
 */
export const toSafeMarkdown = (text: string): string =>
  splitInlineCode(text.replace(/\s+/g, " "))
    .map((part) => (part.isCode ? toCode(part.text) : escapeText(part.text)))
    .join("");
