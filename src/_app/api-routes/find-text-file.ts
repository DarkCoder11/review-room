import { OVERVIEW_TOOL_NAME, type Pull, type PullFile } from "@/entities/pull";
import { fail, type Result, succeed } from "@/shared/lib";

interface TextFile extends PullFile {
  patch: string;
}

/** Finds a file that a model may read, or says why there is none. */
export const findTextFile = (
  pull: Pull,
  path: string,
): Result<TextFile, string> => {
  const file = pull.files.find((candidate) => candidate.path === path);

  if (!file) {
    return fail(
      `This file is not in the pull request. Copy a path from ${OVERVIEW_TOOL_NAME}.`,
    );
  }

  const { patch } = file;

  return patch === null
    ? fail("This file has no text diff to read.")
    : succeed({ ...file, patch });
};
