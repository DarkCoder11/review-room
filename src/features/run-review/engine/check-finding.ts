import type { ProviderSession, ToolSource } from "@tensorpass/aiconnect";

import type { ReviewerId } from "@/entities/reviewer";
import { logError } from "@/shared/lib";

import {
  CHECK_INSTRUCTIONS,
  KEPT,
  REJECTED,
} from "../config/check-instructions";
import { CHECK_MAX_STEPS } from "../config/limits";
import type { Report } from "../model/finding";
import { ReviewProblem } from "../model/review-problem";
import { converse } from "./converse";
import { SiteTools } from "./site-tools";

interface CheckOptions {
  reviewer: ReviewerId;
  session: ProviderSession;
  /** The site's read-only tools. */
  tools: ToolSource;
  signal: AbortSignal;
}

interface StandingResult {
  outcome: "kept" | "unfinished";
}

interface DisprovedResult {
  outcome: "disproved";
  /** Why the finding is wrong, for the reviewer. */
  reason: string;
}

export type CheckResult = StandingResult | DisprovedResult;

/** Only a last line that holds nothing but one of the words is a decision. */
const toResult = (answer: string): CheckResult => {
  const lastLine = answer.split("\n").at(-1) ?? "";
  const decision = lastLine.replace(/[^a-z]/gi, "");

  if (decision === REJECTED) {
    return {
      outcome: "disproved",
      reason: answer,
    };
  }

  if (decision === KEPT) {
    return { outcome: "kept" };
  }

  throw new ReviewProblem("The second check ended without a decision.");
};

/**
 * Lets a second conversation try to disprove a finding. A check that cannot
 * finish, or that did not see the code, must not hide a finding, so that one
 * stands as well and is marked as unfinished.
 */
export const checkFinding = async (
  report: Report,
  { reviewer, session, tools, signal }: CheckOptions,
): Promise<CheckResult> => {
  const site = new SiteTools({ tools });

  try {
    const answer = await converse({
      session,
      tools: site,
      instructions: CHECK_INSTRUCTIONS,
      task: `The finding, from the ${reviewer} reviewer:\n${JSON.stringify(report, null, 2)}`,
      maxSteps: CHECK_MAX_STEPS,
      signal,
    });
    site.assertCodeWasRead();
    const result = toResult(answer);

    if (result.outcome === "disproved") {
      site.assertFilesWereRead();
    }

    return result;
  } catch (error) {
    signal.throwIfAborted();
    logError("A finding could not be checked.", error);

    return { outcome: "unfinished" };
  }
};
