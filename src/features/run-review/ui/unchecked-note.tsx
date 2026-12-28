import { UNCHECKED_TEXT } from "../config/unchecked-text";
import type { Finding } from "../model/finding";

interface UncheckedNoteProps {
  finding: Finding | undefined;
}

/** Warns about a finding that no second check confirmed. */
export const UncheckedNote = ({ finding }: UncheckedNoteProps) =>
  finding?.isDoubleChecked === false ? (
    <p className="text-md font-semibold">{UNCHECKED_TEXT}</p>
  ) : null;
