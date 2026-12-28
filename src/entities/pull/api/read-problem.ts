import { HTTP_HEADER, HTTP_STATUS } from "@/shared/config";

import { GITHUB_HEADER } from "../config/github";
import type { PullProblem } from "../model/types";

const isLimitSpent = (headers: Headers): boolean =>
  headers.get(GITHUB_HEADER.requestsLeft) === "0";

/** GitHub answers 429, or 403 with a header that says to wait. */
const isRateLimited = ({ status, headers }: Response): boolean => {
  if (status === HTTP_STATUS.tooManyRequests) {
    return true;
  }

  const saysToWait =
    isLimitSpent(headers) || headers.has(HTTP_HEADER.retryAfter);

  return status === HTTP_STATUS.forbidden && saysToWait;
};

const readRetryTime = (headers: Headers): number | null => {
  const waitSeconds = Number(headers.get(HTTP_HEADER.retryAfter));

  if (waitSeconds > 0) {
    return Date.now() + waitSeconds * 1000;
  }

  // GitHub names the reset of the hourly limit even when another one was hit.
  const resetSeconds = Number(headers.get(GITHUB_HEADER.limitReset));

  return isLimitSpent(headers) && resetSeconds > 0 ? resetSeconds * 1000 : null;
};

/** Says what a refused answer means for the visitor. */
export const readProblem = (response: Response): PullProblem => {
  if (response.status === HTTP_STATUS.notFound) {
    return { kind: "missing" };
  }

  if (isRateLimited(response)) {
    return {
      kind: "rateLimited",
      retryAt: readRetryTime(response.headers),
    };
  }

  return { kind: "unavailable" };
};
