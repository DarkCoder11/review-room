import { z } from "zod";

import { fail, type Result, succeed } from "@/shared/lib";

import { bySeverity, type Finding } from "../model/finding";
import {
  type NamedProblem,
  type Problem,
  verdictSchema,
} from "../model/verdict";

const toProblem = (
  { title, severity, findings: ids }: NamedProblem,
  findings: readonly Finding[],
): Problem => ({
  id: ids[0],
  title,
  severity,
  findings: findings
    .filter(({ id }) => ids.includes(id))
    .toSorted((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)),
});

/**
 * Makes sure in code that a verdict names every finding once and adds none, so
 * that the lead can join and order findings but never hide or invent one.
 */
export const checkVerdict = (
  input: unknown,
  findings: readonly Finding[],
): Result<readonly Problem[], string> => {
  const parsed = verdictSchema.safeParse(input);

  if (!parsed.success) {
    return fail(`The verdict is not valid. ${z.prettifyError(parsed.error)}`);
  }

  const { problems } = parsed.data;
  const named = problems.flatMap((problem) => problem.findings);
  const known = new Set(findings.map(({ id }) => id));
  const unknown = named.filter((id) => !known.has(id));

  if (unknown.length > 0) {
    return fail(`There is no finding with the id ${unknown.join(", ")}.`);
  }

  if (new Set(named).size < named.length) {
    return fail("A finding belongs to one problem only.");
  }

  const missing = [...known].filter((id) => !named.includes(id));

  if (missing.length > 0) {
    return fail(`No problem names the finding ${missing.join(", ")}.`);
  }

  return succeed(
    problems
      .map((problem) => toProblem(problem, findings))
      .toSorted(bySeverity),
  );
};
