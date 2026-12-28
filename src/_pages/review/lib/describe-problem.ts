import type { PullProblem } from "@/entities/pull";
import { formatCount } from "@/shared/lib";

import { PROBLEM_TEXTS, type ProblemText } from "../config/texts";

const MINUTE_MS = 60_000;

const formatWait = (retryAt: number | null): string => {
  if (retryAt === null) {
    return "a few minutes";
  }

  const minutes = Math.ceil((retryAt - Date.now()) / MINUTE_MS);

  return formatCount(Math.max(1, minutes), "minute");
};

export const describeProblem = (problem: PullProblem): ProblemText => {
  if (problem.kind === "rateLimited") {
    return {
      title: "GitHub is not taking more requests right now",
      text: `This site reached its request limit. Try again in ${formatWait(problem.retryAt)}. Pull requests opened recently still work.`,
    };
  }

  return PROBLEM_TEXTS[problem.kind];
};
