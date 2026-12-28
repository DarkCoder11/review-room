import { splitHiddenMarks } from "../lib/split-hidden-marks";
import { HiddenMark } from "./hidden-mark";

interface LineTextProps {
  text: string;
}

/** The text of a line, with the characters that could disguise it in view. */
export const LineText = ({ text }: LineTextProps) => (
  <>
    {splitHiddenMarks(text).map((part, index) =>
      part.isHidden ? (
        // biome-ignore lint/suspicious/noArrayIndexKey: the parts of one fixed line never move
        <HiddenMark key={index} name={part.text} />
      ) : (
        part.text
      ),
    )}
  </>
);
