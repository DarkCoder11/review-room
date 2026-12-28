export const GITHUB_API_URL = "https://api.github.com";

/** Serves the files of public repositories, outside the API's hourly limit. */
export const GITHUB_FILES_URL = "https://raw.githubusercontent.com";

export const GITHUB_REQUEST_HEADERS = {
  Accept: "application/vnd.github+json",
  "User-Agent": "review-room",
  "X-GitHub-Api-Version": "2022-11-28",
} as const;

export const GITHUB_HEADER = {
  requestsLeft: "x-ratelimit-remaining",
  /** When the hourly limit starts again, in seconds since 1970. */
  limitReset: "x-ratelimit-reset",
} as const;
