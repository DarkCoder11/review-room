import { z } from "zod";

import {
  type Finding,
  SEVERITIES,
  type Severity,
  titleSchema,
} from "./finding";

const problemSchema = z.object({
  title: titleSchema,
  severity: z
    .enum(SEVERITIES)
    .describe(
      "Your own judgment. high must be fixed before the merge, medium is worth fixing before it, low can wait.",
    ),
  findings: z
    .tuple([z.string()], z.string())
    .describe(
      "The ids of every finding with this cause. The one that explains it best comes first, because the visitor reads its explanation.",
    ),
});

/** A problem as the lead gives it, with the ids of its findings. */
export type NamedProblem = z.infer<typeof problemSchema>;

export const verdictSchema = z.object({
  problems: z.array(problemSchema).min(1),
});

/** One cause, with every finding that reports it. */
export interface Problem {
  /** The id of its first finding, which no other problem names. */
  id: string;
  title: string;
  severity: Severity;
  /** In the order of the lead. The first one explains the problem. */
  findings: readonly Finding[];
}

export interface Verdict {
  /** What to do about the change. Empty when the lead ended before that. */
  conclusion: string;
  /** The most serious first. */
  problems: readonly Problem[];
}

/** A state that says everything with its status. */
interface PlainVerdictState {
  status: "none" | "deciding" | "stopped";
}

/** The problems are settled, and the conclusion arrives word by word. */
interface ConcludingVerdictState {
  status: "concluding";
  problems: readonly Problem[];
}

interface GivenVerdictState extends Verdict {
  status: "given";
}

interface FailedVerdictState {
  status: "failed";
  error: unknown;
}

export type VerdictState =
  | PlainVerdictState
  | ConcludingVerdictState
  | GivenVerdictState
  | FailedVerdictState;
