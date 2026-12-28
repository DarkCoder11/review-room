import type { ProviderSession } from "@tensorpass/aiconnect";

import type { ReviewerId } from "@/entities/reviewer";
import { logError } from "@/shared/lib";

import { LEAD_INSTRUCTIONS } from "../config/lead-instructions";
import { LEAD_MAX_STEPS, MAX_TEXT_CHARS } from "../config/limits";
import type { Finding } from "../model/finding";
import { ReviewProblem } from "../model/review-problem";
import type { Verdict, VerdictState } from "../model/verdict";
import { converse } from "./converse";
import { LeadTools } from "./lead-tools";
import { PatientSession } from "./patient-session";
import type { ReviewOptions } from "./review-options";

type VerdictListener = (verdict: VerdictState) => void;

/** What the reviewers leave for the lead. */
interface ReviewResult {
  findings: readonly Finding[];
  /** The reviewers that failed, so that their area is not called clean. */
  failed: readonly ReviewerId[];
}

const describeResult = ({ findings, failed }: ReviewResult): string => {
  const gaps =
    failed.length > 0
      ? `These reviewers did not finish: ${failed.join(", ")}.\n\n`
      : "";

  return `${gaps}The findings:\n${JSON.stringify(findings, null, 2)}`;
};

/**
 * Resolves with the last answer of the lead. Once the problems are recorded, a
 * failure costs no more than the conclusion.
 */
const askForConclusion = async (
  result: ReviewResult,
  tools: LeadTools,
  { session, signal, liveTexts, waitMs }: ReviewOptions,
): Promise<string> => {
  try {
    const conclusion = await converse({
      session: new PatientSession(session, {
        signal,
        waitMs,
        answering: new Set<ProviderSession>(),
        onAsk: liveTexts.lead.startAnswer,
      }),
      tools,
      instructions: LEAD_INSTRUCTIONS,
      task: describeResult(result),
      maxSteps: LEAD_MAX_STEPS,
      signal,
      onText: liveTexts.lead.add,
    });

    return conclusion.slice(0, MAX_TEXT_CHARS);
  } catch (error) {
    if (!tools.problems) {
      throw error;
    }

    if (!signal.aborted) {
      logError("The lead could not write its conclusion.", error);
    }

    return "";
  }
};

/**
 * The lead records the problems first and then writes its conclusion, because
 * only text streams and the input of a tool does not.
 */
const askForVerdict = async (
  result: ReviewResult,
  options: ReviewOptions,
  report: VerdictListener,
): Promise<Verdict> => {
  const tools = new LeadTools({
    site: options.tools,
    findings: result.findings,
    onRecord: (problems) => {
      options.liveTexts.lead.clear();
      report({
        status: "concluding",
        problems,
      });
    },
  });
  const conclusion = await askForConclusion(result, tools, options);

  if (!tools.problems) {
    throw new ReviewProblem("It ended without a verdict.");
  }

  return {
    conclusion,
    problems: tools.problems,
  };
};

/** Lets the lead turn the findings into one verdict. It never rejects. */
export const runLead = async (
  result: ReviewResult,
  options: ReviewOptions,
): Promise<void> => {
  const report: VerdictListener = (verdict) =>
    options.onEvent({
      type: "verdict",
      verdict,
    });
  report({ status: "deciding" });

  try {
    report({
      status: "given",
      ...(await askForVerdict(result, options, report)),
    });
  } catch (error) {
    report(
      options.signal.aborted
        ? { status: "stopped" }
        : {
            status: "failed",
            error,
          },
    );
  }
};
