import "server-only";
import { unstable_cache } from "next/cache";

import { HTTP_STATUS } from "@/shared/config";
import { fail, logError, type Result, succeed } from "@/shared/lib";

import { GITHUB_FILES_URL } from "../config/github";
import {
  CACHE_SECONDS,
  GITHUB_TIMEOUT_MS,
  MAX_FILE_BYTES,
} from "../config/limits";
import type { FileProblem, Pull } from "../model/types";

const createAddress = ({ ref, head }: Pull, path: string): string => {
  const parts = [ref.owner, ref.repo, head, ...path.split("/")];

  return `${GITHUB_FILES_URL}/${parts.map(encodeURIComponent).join("/")}`;
};

/** Stops reading at the limit. */
const readText = async (
  response: Response,
): Promise<Result<string, FileProblem>> => {
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;

  for await (const chunk of response.body ?? []) {
    size += chunk.byteLength;

    if (size > MAX_FILE_BYTES) {
      return fail("tooLong");
    }

    text += decoder.decode(chunk, { stream: true });
  }

  return succeed(text + decoder.decode());
};

/**
 * Sends no token, so that it can only ever read public code. What it returns is
 * cached, and what it throws is tried again.
 */
const fetchFile = async (
  address: string,
): Promise<Result<string, FileProblem>> => {
  const response = await fetch(address, {
    signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS),
    cache: "no-store",
  });

  if (response.status === HTTP_STATUS.notFound) {
    return fail("missing");
  }

  if (!response.ok) {
    throw new Error(`GitHub answered ${response.status} for a file.`);
  }

  return readText(response);
};

/**
 * Loads a whole file as the pull request leaves it. The path has to come from
 * the pull request itself.
 */
export const loadFile = async (
  pull: Pull,
  path: string,
): Promise<Result<string, FileProblem>> => {
  const address = createAddress(pull, path);
  const readCached = unstable_cache(
    () => fetchFile(address),
    ["file", address],
    { revalidate: CACHE_SECONDS },
  );

  try {
    return await readCached();
  } catch (error) {
    logError("A file could not be read from GitHub.", error);

    return fail("unavailable");
  }
};
