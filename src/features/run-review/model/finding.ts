import { z } from "zod";

import { MAX_PATH_CHARS, SIDES } from "@/entities/pull";
import type { ReviewerId } from "@/entities/reviewer";

import { MAX_EXPLANATION_CHARS, MAX_TITLE_CHARS } from "../config/limits";

/** The most serious first. */
export const SEVERITIES = ["high", "medium", "low"] as const;

export const titleSchema = z
  .string()
  .trim()
  .min(1)
  .max(MAX_TITLE_CHARS)
  .describe("The problem in one short sentence of at most 15 words.");

export const reportSchema = z.object({
  path: z
    .string()
    .max(MAX_PATH_CHARS)
    .describe("The path of the file, exactly as the tools give it."),
  line: z.number().int().min(1).describe("The line number shown in the diff."),
  side: z
    .enum(SIDES)
    .describe(
      "old for a removed line, which starts with - in the diff. new for every other line.",
    ),
  severity: z
    .enum(SEVERITIES)
    .describe(
      "high breaks something for users, medium does so in some cases, low is minor.",
    ),
  title: titleSchema,
  explanation: z
    .string()
    .trim()
    .min(1)
    .max(MAX_EXPLANATION_CHARS)
    .describe("When it goes wrong and what to change, in plain sentences."),
});

export type Report = z.infer<typeof reportSchema>;

export type Severity = (typeof SEVERITIES)[number];

export interface Finding extends Report {
  id: string;
  reviewer: ReviewerId;
  /** Whether a second check read the code and let the finding stand. */
  isDoubleChecked: boolean;
}

/** Puts the most serious first. */
export const bySeverity = (
  a: { severity: Severity },
  b: { severity: Severity },
): number => SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity);
