import { splitInlineCode } from "@/shared/lib";

import { Code } from "./code";

interface InlineCodeProps {
  text: string;
}

/** Plain text from a model, with the parts between backticks set as code. */
export const InlineCode = ({ text }: InlineCodeProps) => (
  <>
    {splitInlineCode(text).map((part, index) =>
      part.isCode ? (
        // biome-ignore lint/suspicious/noArrayIndexKey: the parts of one fixed text never move
        <Code key={index}>{part.text}</Code>
      ) : (
        part.text
      ),
    )}
  </>
);
