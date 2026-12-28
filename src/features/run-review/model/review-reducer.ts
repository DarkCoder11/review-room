import type {
  ChangeType,
  ReviewEvent,
  ReviewerChanges,
  ReviewerEvent,
} from "./events";
import type { CheckState, ReviewerState, ReviewState } from "./review-state";
import type { VerdictState } from "./verdict";

/** One handler for each change. A missing one fails the type check. */
type ChangeHandlers = {
  [Type in ChangeType]: (
    state: ReviewerState,
    change: ReviewerChanges[Type],
  ) => ReviewerState;
};

const IDLE: ReviewerState = {
  status: "idle",
  read: [],
  findings: [],
  checks: [],
  refused: 0,
  summary: "",
  error: null,
};

const NO_VERDICT: VerdictState = { status: "none" };

export const initialReview: ReviewState = {
  bugs: IDLE,
  security: IDLE,
  performance: IDLE,
  tests: IDLE,
  verdict: NO_VERDICT,
};

const moveToEnd = (paths: readonly string[], path: string): string[] => [
  ...paths.filter((other) => other !== path),
  path,
];

/** A reviewer has one finding checked at a time, so the last check is open. */
const endCheck = (
  checks: readonly CheckState[],
  result: CheckState,
): CheckState[] => [...checks.slice(0, -1), result];

const dropOpen = (checks: readonly CheckState[]): CheckState[] =>
  checks.filter((check) => check !== "checking");

const CHANGE_HANDLERS: ChangeHandlers = {
  started: () => ({
    ...IDLE,
    status: "running",
  }),
  reading: (state, { path }) => ({
    ...state,
    read: moveToEnd(state.read, path),
  }),
  waiting: (state) => ({
    ...state,
    status: "waiting",
  }),
  resumed: (state) => ({
    ...state,
    status: "running",
  }),
  checking: (state) => ({
    ...state,
    checks: [...state.checks, "checking"],
  }),
  found: (state, { finding }) => ({
    ...state,
    checks: endCheck(
      state.checks,
      finding.isDoubleChecked ? "kept" : "unfinished",
    ),
    findings: [...state.findings, finding],
  }),
  refused: (state) => ({
    ...state,
    refused: state.refused + 1,
  }),
  rejected: (state) => ({
    ...state,
    checks: endCheck(state.checks, "disproved"),
  }),
  finished: (state, { summary }) => ({
    ...state,
    status: "finished",
    checks: dropOpen(state.checks),
    summary,
  }),
  failed: (state, { error }) => ({
    ...state,
    status: "failed",
    checks: dropOpen(state.checks),
    error,
  }),
  stopped: (state) => ({
    ...state,
    status: "stopped",
    checks: dropOpen(state.checks),
  }),
};

/** Type is the same for both, so each change goes to its own handler. */
const applyChange = <Type extends ChangeType>(
  state: ReviewerState,
  type: Type,
  change: ReviewerChanges[Type],
): ReviewerState => CHANGE_HANDLERS[type](state, change);

/** A reviewer that starts again takes the verdict on its last findings away. */
const applyReviewerEvent = (
  state: ReviewState,
  { reviewer, ...change }: ReviewerEvent,
): ReviewState => ({
  ...state,
  [reviewer]: applyChange(state[reviewer], change.type, change),
  verdict: change.type === "started" ? NO_VERDICT : state.verdict,
});

export const reviewReducer = (
  state: ReviewState,
  event: ReviewEvent,
): ReviewState =>
  event.type === "verdict"
    ? {
        ...state,
        verdict: event.verdict,
      }
    : applyReviewerEvent(state, event);
