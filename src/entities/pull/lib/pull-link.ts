import type { PullRef } from "../model/types";

const OWNER = /^[a-z\d][a-z\d-]{0,38}$/i;
const REPO = /^(?!\.{1,2}$)[\w.-]{1,100}$/;
const NUMBER = /^[1-9]\d{0,8}$/;
const PROTOCOL = /^https?:\/\//i;
const GITHUB_HOSTS = new Set(["github.com", "www.github.com"]);

/** Checks the three parts of an address, from a link or from a route. */
export const toPullRef = (
  owner: string,
  repo: string,
  number: string,
): PullRef | null => {
  const isValid = OWNER.test(owner) && REPO.test(repo) && NUMBER.test(number);

  return isValid
    ? {
        owner,
        repo,
        number: Number(number),
      }
    : null;
};

/**
 * Reads a pasted link such as https://github.com/owner/repo/pull/12, with any
 * tab, query or anchor after it.
 */
export const parsePullLink = (input: string): PullRef | null => {
  const text = input.trim();
  const address = PROTOCOL.test(text) ? text : `https://${text}`;

  if (!URL.canParse(address)) {
    return null;
  }

  const { hostname, pathname } = new URL(address);

  if (!GITHUB_HOSTS.has(hostname)) {
    return null;
  }

  const [, owner = "", repo = "", kind, number = ""] = pathname.split("/");

  return kind === "pull" ? toPullRef(owner, repo, number) : null;
};

export const getPullPath = ({ owner, repo, number }: PullRef): string =>
  `/${owner}/${repo}/${number}`;
