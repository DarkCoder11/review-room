import type { Problem, VerdictState } from "@/features/run-review";

import { formatReview } from "../lib/format-review";
import { useDecisions } from "../model/use-decisions";
import { DecisionBar } from "./decision-bar";
import { ProblemItem } from "./problem-item";
import { ReviewText } from "./review-text";

interface ProblemDecisionsProps {
  verdict: VerdictState;
  problems: readonly Problem[];
}

/**
 * Each problem once, the worst first, for the visitor to accept or reject. The
 * decisions live here, so a new review starts without them.
 */
export const ProblemDecisions = ({
  verdict,
  problems,
}: ProblemDecisionsProps) => {
  const { decisions, toggleDecision } = useDecisions();
  const text = formatReview({ verdict, problems, decisions });

  return (
    <div className="grid grid-cols-1 gap-4">
      <ol className="grid grid-cols-1 gap-4">
        {problems.map((problem) => (
          <ProblemItem
            key={problem.id}
            problem={problem}
            decision={decisions[problem.id]}
            onToggle={(decision) => toggleDecision(problem.id, decision)}
          />
        ))}
      </ol>
      <DecisionBar problems={problems} decisions={decisions} text={text} />
      {text === "" ? null : <ReviewText text={text} />}
    </div>
  );
};
