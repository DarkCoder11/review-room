import "server-only";
import { unstable_cache } from "next/cache";

import { fail, logError, RateLimiter, succeed } from "@/shared/lib";

import { CACHE_SECONDS, VISITOR_LOADS } from "../config/limits";
import type { Pull, PullRef, PullResult } from "../model/types";
import { type FetchedPull, fetchPull } from "./fetch-pull";
import { PullError } from "./pull-error";
import { requestPause } from "./request-pause";
import { toPull } from "./to-pull";

const visitorLimit = new RateLimiter(VISITOR_LOADS);

/**
 * Next serves an entry past its age once more while it reads a new one, so the
 * current period is part of the key.
 */
const createCacheKey = ({ owner, repo, number }: PullRef): string[] => {
  const period = Math.floor(Date.now() / (CACHE_SECONDS * 1000));

  return ["pull", owner, repo, String(number), String(period)];
};

/** Fetches, and keeps the next requests back when GitHub says to wait. */
const fetchOrPause = async (ref: PullRef): Promise<FetchedPull> => {
  try {
    return await fetchPull(ref);
  } catch (error) {
    const problem = error instanceof PullError ? error.problem : null;

    if (problem?.kind === "rateLimited" && problem.retryAt !== null) {
      requestPause.holdUntil(problem.retryAt);
    }

    throw error;
  }
};

const readPull = async (ref: PullRef, visitor: string): Promise<Pull> => {
  // Checked first, so that a pause does not use up the visitor's own limit.
  requestPause.assertOver();

  if (visitorLimit.isExceeded(visitor)) {
    throw new PullError({ kind: "tooMany" });
  }

  const { details, files } = await fetchOrPause(ref);

  // A token with too much access must not make private code public.
  if (details.base.repo.private) {
    throw new PullError({ kind: "missing" });
  }

  return toPull(ref, details, files);
};

const toFailure = (error: unknown): PullResult => {
  if (error instanceof PullError) {
    return fail(error.problem);
  }

  logError("GitHub could not be read.", error);

  return fail({ kind: "unavailable" });
};

/** Loads a public pull request, for the page and for the MCP tools. */
export const loadPull = async (
  ref: PullRef,
  visitor: string,
): Promise<PullResult> => {
  // `use cache` does not fit here. It makes the visitor part of the key, so each
  // visitor would load the same pull request again. On serverless hosting it
  // also keeps entries in the memory of one instance, and an error that leaves
  // it loses its class, so a PullError could not be told from a bug.
  //
  // The visitor is left out of this key on purpose: it decides who may load, not
  // what is loaded. The trimmed pull request is cached and not GitHub's answers,
  // because those can pass the 2 MB that Next keeps for one entry.
  const readCached = unstable_cache(
    () => readPull(ref, visitor),
    createCacheKey(ref),
    { revalidate: CACHE_SECONDS },
  );

  try {
    return succeed(await readCached());
  } catch (error) {
    return toFailure(error);
  }
};
