interface HiddenMarkProps {
  name: string;
}

/** Stands for a character that the visitor could not see otherwise. */
export const HiddenMark = ({ name }: HiddenMarkProps) => (
  <mark className="rounded-[0.35em] bg-ink px-[0.35em] font-bold text-sheet">
    <span className="sr-only">Hidden character </span>
    {name}
  </mark>
);
