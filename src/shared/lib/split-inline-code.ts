interface TextPart {
  text: string;
  isCode: boolean;
}

/** The group keeps the code in the result of a split, at every odd place. */
const CODE_IN_BACKTICKS = /`([^`]*)`/;

/** Splits a text at its code. A backtick without a partner stays in the text. */
export const splitInlineCode = (text: string): TextPart[] =>
  text.split(CODE_IN_BACKTICKS).map((part, index) => ({
    text: part,
    isCode: index % 2 === 1,
  }));
