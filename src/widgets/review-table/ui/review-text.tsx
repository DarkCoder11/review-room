interface ReviewTextProps {
  /** The review as Markdown. */
  text: string;
}

/** The finished review for whoever wants to read it before it is pasted. */
export const ReviewText = ({ text }: ReviewTextProps) => (
  <details>
    <summary className="w-fit cursor-pointer py-3 text-md font-semibold">
      See the text
    </summary>
    <textarea
      className="mt-2 block w-full rounded-2xl bg-table-deep p-5 font-mono text-sm leading-[1.6]"
      aria-label="The review as Markdown"
      rows={14}
      value={text}
      readOnly
    />
  </details>
);
