// Provider and hook
export { useReview } from "./model/review-context";
export { LiveReviewProvider } from "./ui/live-review-provider";

// Review state and selectors
export type {
  CheckState,
  ReviewerState,
  ReviewerStatus,
  ReviewPhase,
  ReviewState,
} from "./model/review-state";
export {
  countChecks,
  getFindings,
  getPhase,
  getProblems,
  getSeverity,
  getStatuses,
  isLeadAtWork,
  isWorking,
} from "./model/selectors";

// Live text
export type { Speaker } from "./model/live-text";
export { useLiveText } from "./model/use-live-text";

// Findings and errors
export { ReviewProblem } from "./model/review-problem";
export { type Finding, SEVERITIES, type Severity } from "./model/finding";
export { SEVERITY_TEXTS } from "./config/severity";
export { UNCHECKED_TEXT } from "./config/unchecked-text";
export { SeverityBadge } from "./ui/severity-badge";
export { UncheckedNote } from "./ui/unchecked-note";

// Verdict
export type { Problem, Verdict, VerdictState } from "./model/verdict";
