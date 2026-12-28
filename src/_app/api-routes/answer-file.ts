import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

import { FILE_PROBLEM_TEXTS, type Pull } from "@/entities/pull";
import { loadFile } from "@/entities/pull/index.server";
import { formatCount } from "@/shared/lib";

import { findTextFile } from "./find-text-file";
import { toPages } from "./to-pages";
import type { FilePageArgs } from "./tool-definitions";
import { toFailure, toSuccess } from "./tool-result";

const toNumberedLines = (text: string): string[] =>
  text.split("\n").map((line, index) => `${index + 1} | ${line}`);

/** One page of a whole changed file, as the pull request leaves it. */
export const answerFile = async (
  pull: Pull,
  { path, page }: FilePageArgs,
): Promise<CallToolResult> => {
  const file = findTextFile(pull, path);

  if (!file.ok) {
    return toFailure(file.reason);
  }

  if (file.value.status === "removed") {
    return toFailure("The pull request deletes this file.");
  }

  const loaded = await loadFile(pull, path);

  if (!loaded.ok) {
    return toFailure(FILE_PROBLEM_TEXTS[loaded.reason]);
  }

  const pages = toPages(toNumberedLines(loaded.value));
  const code = pages[page - 1];

  if (code === undefined) {
    return toFailure(`This file has ${formatCount(pages.length, "page")}.`);
  }

  return toSuccess({
    path,
    page,
    pages: pages.length,
    code,
  });
};
