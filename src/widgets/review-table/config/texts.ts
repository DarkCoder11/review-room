import type { ConnectionState } from "@tensorpass/aiconnect";

import type { Severity, VerdictState } from "@/features/run-review";

import type { ReviewAction } from "../lib/get-review-action";
import type { Decision } from "../model/decisions";
import type { CopyStatus } from "../model/use-copy";

export const ACTION_LABELS: Record<ReviewAction, string> = {
  stop: "Stop the review",
  checkAccount: "Looking for your AI…",
  connect: "Connect your AI",
  start: "Start the review",
  repeat: "Review it again",
  confirmRepeat: "Review it again",
};

/** What the most serious problem means for the merge. */
export const DECISION_TEXTS: Record<Severity, string> = {
  high: "This change needs a fix before it is merged.",
  medium: "Some of this is worth fixing before the merge.",
  low: "Nothing found here has to hold up the merge.",
};

export const DECISION_LABELS: Record<Decision, string> = {
  accepted: "Accept",
  rejected: "Reject",
};

/** How a copy ended. Until then the page shows the decisions instead. */
export const COPY_TEXTS: Record<Exclude<CopyStatus, "waiting">, string> = {
  copied: "Copied. Paste it on GitHub.",
  failed:
    "Not copied. Your browser refused, so open “See the text” and copy it there.",
};

/** The link to the verdict, while there is something to see. */
export const VERDICT_LINK_TEXTS: Partial<
  Record<VerdictState["status"], string>
> = {
  deciding: "Follow the lead",
  concluding: "Read along",
  given: "Read it and decide",
};

/** What the visitor reads until the lead has written its first word. */
export const LEAD_IS_READING =
  "The lead reads every finding against the code and joins those with one cause.";

export const NO_CONCLUSION =
  "The lead settled the problems and ended before it wrote a conclusion.";

export const NO_VERDICT =
  "The review stopped before the verdict, so each finding stands on its own here.";

/** Stands under a copied review, so that its readers know where it is from. */
export const REVIEW_SIGNATURE =
  "_AI reviewers wrote these findings in Review Room, and a person accepted each one._";

export const NO_FILES =
  "This pull request changes no files, so there is nothing to review.";

export const NO_DIFFS =
  "No file here has a text diff to show, so there is nothing to review.";

export const describeAccount = (name: string): string =>
  `Runs on your ${name} account and uses more of its limit than one question does. A stronger model finds more.`;

const INVITATION =
  "The review runs on your own AI account, such as ChatGPT, Claude or OpenRouter.";

const WINDOW_IS_OPEN = "Finish connecting in the window that opened.";

export const CONNECTION_TEXTS: Record<
  Exclude<ConnectionState["status"], "connected" | "error">,
  string
> = {
  checking: INVITATION,
  noWallet: INVITATION,
  disconnected: INVITATION,
  connecting: WINDOW_IS_OPEN,
  signingIn: WINDOW_IS_OPEN,
};
