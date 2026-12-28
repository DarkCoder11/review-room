import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

import type { Pull } from "@/entities/pull";
import { formatCount } from "@/shared/lib";

import { findTextFile } from "./find-text-file";
import { paginateDiff } from "./paginate-diff";
import type { FilePageArgs } from "./tool-definitions";
import { toFailure, toSuccess } from "./tool-result";

/** One page of the diff of one file. */
export const answerFileDiff = (
  pull: Pull,
  { path, page }: FilePageArgs,
): CallToolResult => {
  const file = findTextFile(pull, path);

  if (!file.ok) {
    return toFailure(file.reason);
  }

  const pages = paginateDiff(file.value.patch);
  const diff = pages[page - 1];

  if (diff === undefined) {
    return toFailure(`This diff has ${formatCount(pages.length, "page")}.`);
  }

  return toSuccess({
    path,
    page,
    pages: pages.length,
    diff,
  });
};
