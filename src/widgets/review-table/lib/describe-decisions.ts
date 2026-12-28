import type { Problem } from "@/features/run-review";

import type { Decision, Decisions } from "../model/decisions";

const countDecisions = (
  problems: readonly Problem[],
  decisions: Decisions,
  decision: Decision,
): number => problems.filter(({ id }) => decisions[id] === decision).length;

/** How far the visitor is with the problems. */
export const describeDecisions = (
  problems: readonly Problem[],
  decisions: Decisions,
): string => {
  const accepted = countDecisions(problems, decisions, "accepted");
  const rejected = countDecisions(problems, decisions, "rejected");
  const open = problems.length - accepted - rejected;

  return `${accepted} accepted, ${rejected} rejected, ${open} to decide.`;
};
