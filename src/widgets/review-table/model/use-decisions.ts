import { useState } from "react";

import type { Decision, Decisions } from "./decisions";

interface DecisionBook {
  decisions: Decisions;
  toggleDecision: (problemId: string, decision: Decision) => void;
}

/** The visitor's decisions. The same one a second time takes it back. */
export const useDecisions = (): DecisionBook => {
  const [decisions, setDecisions] = useState<Decisions>({});

  const toggleDecision = (problemId: string, decision: Decision) =>
    setDecisions((current) => ({
      ...current,
      [problemId]: current[problemId] === decision ? undefined : decision,
    }));

  return { decisions, toggleDecision };
};
