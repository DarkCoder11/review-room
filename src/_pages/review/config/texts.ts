import type { PlainProblem, PullState } from "@/entities/pull";

export const STATE_TEXTS: Record<PullState, string> = {
  open: "Open",
  closed: "Closed",
  merged: "Merged",
  draft: "Draft",
};

export interface ProblemText {
  title: string;
  text: string;
}

export const PROBLEM_TEXTS: Record<PlainProblem["kind"], ProblemText> = {
  missing: {
    title: "GitHub shows no public pull request here",
    text: "It may be private, deleted or mistyped. Review Room reads public pull requests only.",
  },
  tooMany: {
    title: "You opened many pull requests in a short time",
    text: "Try again in about ten minutes. The ones you opened a moment ago still work.",
  },
  unavailable: {
    title: "GitHub did not answer",
    text: "Reload the page in a moment, or open another pull request.",
  },
};
