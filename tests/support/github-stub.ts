import { vi } from "vitest";

import { GITHUB_FILES_URL } from "@/entities/pull/config/github";
import { MAX_PATCH_CHARS } from "@/entities/pull/config/limits";

import { PATCH, PULL } from "./pull-fixture";

const FILE = {
  status: "modified",
  additions: 2,
  deletions: 1,
};

export const DETAILS = {
  head: { sha: PULL.head },
  base: { repo: { private: false } },
  html_url: PULL.url,
  title: PULL.title,
  body: "b".repeat(9_000),
  user: { login: "sam" },
  state: "open",
  merged: false,
  additions: 2,
  deletions: 1,
  changed_files: 3,
};

export const gitHubFile = (filename: string, patch?: string) => ({
  ...FILE,
  filename,
  patch,
});

/** The patch of a new file with one line of this many characters. */
export const patchOf = (length: number): string =>
  `@@ -0,0 +1 @@\n+${"x".repeat(length)}`;

export const FILES = [
  gitHubFile("src/total.ts", PATCH),
  gitHubFile("logo.png"),
  gitHubFile("huge.json", patchOf(MAX_PATCH_CHARS)),
];

export const stubFetch = (
  answer: (url: string, init?: RequestInit) => Promise<Response>,
) => {
  const github = vi.fn(answer);
  vi.stubGlobal("fetch", github);

  return github;
};

/** What GitHub serves as the whole file, one line longer than its diff. */
export const FILE_TEXT = "const start = 0;\nexport const total = start;\n";

interface GitHubAnswers {
  /** The answer for a whole file. */
  file?: () => Response;
  details?: object;
  files?: readonly object[];
}

/** Takes the place of GitHub's API and counts the requests it gets. */
export const stubGitHub = ({
  details = {},
  files = FILES,
  file = () => new Response(FILE_TEXT),
}: GitHubAnswers = {}) =>
  stubFetch(async (url) => {
    if (url.startsWith(GITHUB_FILES_URL)) {
      return file();
    }

    return Response.json(
      url.includes("/files") ? files : { ...DETAILS, ...details },
    );
  });
