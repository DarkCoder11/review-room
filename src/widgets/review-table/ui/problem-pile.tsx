import type { Problem } from "@/features/run-review";

import { FindingToken } from "./finding-token";

interface ProblemPileProps {
  problem: Problem;
}

/** The findings with one cause, pushed together. */
export const ProblemPile = ({ problem }: ProblemPileProps) => (
  <span className="flex gap-0.5 rounded-full bg-white/14 p-1">
    {problem.findings.map(({ id, reviewer }) => (
      <FindingToken key={id} reviewer={reviewer} state="kept" />
    ))}
  </span>
);
