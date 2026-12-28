import "server-only";

import { HTTP_HEADER } from "@/shared/config";

import { GITHUB_API_URL, GITHUB_REQUEST_HEADERS } from "../config/github";
import { GITHUB_TIMEOUT_MS, MAX_FILES } from "../config/limits";
import type { PullRef } from "../model/types";
import { PullError } from "./pull-error";
import { readProblem } from "./read-problem";
import {
  detailsSchema,
  filesSchema,
  type GitHubDetails,
  type GitHubFile,
} from "./schemas";

export interface FetchedPull {
  details: GitHubDetails;
  files: GitHubFile[];
}

const createHeaders = (): Headers => {
  const token = process.env.GITHUB_TOKEN;
  const headers = new Headers(GITHUB_REQUEST_HEADERS);

  if (token) {
    headers.set(HTTP_HEADER.authorization, `Bearer ${token}`);
  }

  return headers;
};

const request = (path: string): Promise<Response> =>
  fetch(`${GITHUB_API_URL}${path}`, {
    headers: createHeaders(),
    signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS),
    cache: "no-store",
  });

const assertAnswered = (response: Response): void => {
  if (!response.ok) {
    throw new PullError(readProblem(response));
  }
};

export const fetchPull = async (ref: PullRef): Promise<FetchedPull> => {
  const path = `/repos/${ref.owner}/${ref.repo}/pulls/${ref.number}`;
  const [details, files] = await Promise.all([
    request(path),
    request(`${path}/files?per_page=${MAX_FILES}`),
  ]);

  assertAnswered(details);
  assertAnswered(files);

  return {
    details: detailsSchema.parse(await details.json()),
    files: filesSchema.parse(await files.json()),
  };
};
