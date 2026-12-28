import {
  type Problem,
  SEVERITY_TEXTS,
  UNCHECKED_TEXT,
  type VerdictState,
} from "@/features/run-review";
import { REVIEWERS_BY_ID } from "@/entities/reviewer";
import { toSafeMarkdown } from "@/shared/lib";

import { DECISION_TEXTS, REVIEW_SIGNATURE } from "../config/texts";
import type { Decisions } from "../model/decisions";

interface DecidedReview {
  verdict: VerdictState;
  /** The most serious first. */
  problems: readonly Problem[];
  decisions: Decisions;
}

const formatPlaces = ({ findings }: Problem): string =>
  findings
    .map(({ reviewer, path, line }) => {
      const place = toSafeMarkdown(`\`${path.replaceAll("`", "'")}\``);

      return `${REVIEWERS_BY_ID[reviewer].name}, ${place} line ${line}`;
    })
    .join("; ");

const formatProblem = (problem: Problem, index: number): string => {
  const [explained] = problem.findings;
  const parts = [
    `### ${index + 1}. ${toSafeMarkdown(problem.title)}`,
    `**${SEVERITY_TEXTS[problem.severity]}.** ${formatPlaces(problem)}`,
    toSafeMarkdown(explained?.explanation ?? ""),
  ];

  return (
    explained?.isDoubleChecked === false ? [...parts, UNCHECKED_TEXT] : parts
  ).join("\n\n");
};

/**
 * The accepted problems as Markdown for GitHub. The conclusion of the lead is
 * about all problems, so it is left out once one of them is not accepted.
 */
export const formatReview = ({
  verdict,
  problems,
  decisions,
}: DecidedReview): string => {
  const accepted = problems.filter(({ id }) => decisions[id] === "accepted");
  const [worst] = accepted;

  if (!worst) {
    return "";
  }

  const conclusion =
    verdict.status === "given" && accepted.length === problems.length
      ? toSafeMarkdown(verdict.conclusion)
      : "";

  return [
    `**${DECISION_TEXTS[worst.severity]}**`,
    conclusion,
    ...accepted.map(formatProblem),
    REVIEW_SIGNATURE,
  ]
    .filter((part) => part !== "")
    .join("\n\n");
};
