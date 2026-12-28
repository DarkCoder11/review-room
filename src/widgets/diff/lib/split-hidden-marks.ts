interface LinePart {
  text: string;
  isHidden: boolean;
}

/**
 * Characters that a browser does not draw. Some change the direction of the text
 * around them, and others can carry words that only a model reads. The two
 * joiners U+200C and U+200D are left out, because emoji and some languages need
 * them. The group keeps them in the result of a split, at every odd
 * place.
 */
const HIDDEN_MARK =
  /([\u00ad\u061c\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff\u{e0000}-\u{e007f}])/u;

const toCodePoint = (mark: string): string =>
  `U+${mark.codePointAt(0)?.toString(16).toUpperCase().padStart(4, "0")}`;

/**
 * Splits a line of code at its hidden marks and gives each one its name, so
 * that the line is shown in the order in which a computer reads it.
 */
export const splitHiddenMarks = (line: string): LinePart[] =>
  line.split(HIDDEN_MARK).map((part, index) => {
    const isHidden = index % 2 === 1;

    return {
      text: isHidden ? toCodePoint(part) : part,
      isHidden,
    };
  });
