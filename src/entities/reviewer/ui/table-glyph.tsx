import { SEAT_SHAPE } from "../config/shapes";
import { REVIEWER_IDS, type ReviewerId } from "../model/reviewers";

interface TableGlyphProps {
  seated: readonly ReviewerId[];
  size?: number;
}

/**
 * The table from above, with one seat a side. It is the logo, and on a file it
 * shows which reviewers opened that file.
 */
export const TableGlyph = ({ seated, size = 28 }: TableGlyphProps) => (
  <svg
    className="flex-none"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <rect
      className="fill-ink forced-colors:fill-[CanvasText]"
      x="5.5"
      y="5.5"
      width="13"
      height="13"
      rx="3.5"
    />
    {REVIEWER_IDS.map((id, side) => (
      <path
        key={id}
        className={seated.includes(id) ? "fill-seat" : "fill-edge/40"}
        d={SEAT_SHAPE}
        transform={`rotate(${side * 90} 12 12)`}
        data-reviewer={id}
      />
    ))}
  </svg>
);
