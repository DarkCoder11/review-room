import { type Speaker, useLiveText } from "@/features/run-review";
import { closeCode } from "@/shared/lib";
import { InlineCode } from "@/shared/ui";

interface LiveWordsProps {
  speaker: Speaker;
  /** Stands here until the first word arrives. */
  placeholder?: string;
}

/**
 * The words of a model as it writes them, with a caret at the end that never
 * wraps alone. A component of its own, because it draws again every few words.
 */
export const LiveWords = ({ speaker, placeholder = "" }: LiveWordsProps) => {
  const liveText = useLiveText(speaker);
  const text = liveText.trimEnd();
  const isWriting = text !== "";

  return (
    <>
      <InlineCode text={isWriting ? closeCode(text) : placeholder} />
      {isWriting ? (
        <span className="ml-0.5 border-l-[0.4em]" aria-hidden="true" />
      ) : null}
    </>
  );
};
