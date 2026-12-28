import { z } from "zod";

import { toLineKey } from "@/entities/pull";
import { fail, type Result, succeed } from "@/shared/lib";

import { type Report, reportSchema } from "../model/finding";
import type { DiffIndex } from "./diff-index";

/**
 * Decides in code, never by asking the model, whether a reported finding points
 * at a real line of the diff.
 */
export const checkReport = (
  input: unknown,
  diffIndex: DiffIndex,
): Result<Report, string> => {
  const parsed = reportSchema.safeParse(input);

  if (!parsed.success) {
    const details = z.prettifyError(parsed.error);

    return fail(`The finding is not valid. ${details}`);
  }

  const { path, side, line } = parsed.data;
  const lines = diffIndex.get(path);

  if (!lines) {
    return fail("This file is not in the diff.");
  }

  if (!lines.has(toLineKey(side, line))) {
    return fail(
      `Line ${line} on the ${side} side of this file is not in the diff.`,
    );
  }

  return succeed(parsed.data);
};
