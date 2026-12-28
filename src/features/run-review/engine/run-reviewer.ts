import type { ProviderSession } from "@tensorpass/aiconnect";

import type { ReviewerId } from "@/entities/reviewer";

import { MAX_TEXT_CHARS, REVIEWER_MAX_STEPS } from "../config/limits";
import { createInstructions } from "../lib/create-instructions";
import type { DiffIndex } from "../lib/diff-index";
import { getEnding } from "../lib/get-ending";
import { createReporter } from "../model/events";
import { checkFinding } from "./check-finding";
import { converse } from "./converse";
import { FindingRecorder } from "./finding-recorder";
import { PatientSession } from "./patient-session";
import type { ReviewOptions } from "./review-options";
import { ReviewerTools } from "./reviewer-tools";
import { SiteTools } from "./site-tools";

/** What the reviewers of one review have in common. */
interface SharedState {
  diffIndex: DiffIndex;
  answering: Set<ProviderSession>;
}

/** Runs one reviewer to its end and reports every step. It never rejects. */
export const runReviewer = async (
  reviewer: ReviewerId,
  { diffIndex, answering }: SharedState,
  options: ReviewOptions,
): Promise<void> => {
  const { signal, onEvent, waitMs } = options;
  const report = createReporter(reviewer, onEvent);
  const liveText = options.liveTexts[reviewer];
  const session = new PatientSession(options.session, {
    signal,
    waitMs,
    answering,
    onAsk: liveText.startAnswer,
    onWait: () => report({ type: "waiting" }),
    onResume: () => report({ type: "resumed" }),
  });
  const recorder = new FindingRecorder({
    reviewer,
    diffIndex,
    check: (finding) =>
      checkFinding(finding, {
        reviewer,
        session,
        tools: options.tools,
        signal,
      }),
    onChange: report,
  });
  const site = new SiteTools({
    tools: options.tools,
    onRead: (path) =>
      report({
        type: "reading",
        path,
      }),
  });

  try {
    const summary = await converse({
      session,
      tools: new ReviewerTools({ site, recorder }),
      instructions: createInstructions(reviewer),
      task: "Review this pull request.",
      maxSteps: REVIEWER_MAX_STEPS,
      signal,
      onText: liveText.add,
    });
    site.assertCodeWasRead();
    report({
      type: "finished",
      summary: summary.slice(0, MAX_TEXT_CHARS),
    });
  } catch (error) {
    report(getEnding(error, signal));
  }
};
