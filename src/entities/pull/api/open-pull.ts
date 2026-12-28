import { headers } from "next/headers";
import { cache } from "react";

import { getVisitor } from "@/shared/lib";

import { toPullRef } from "../lib/pull-link";
import type { PullResult } from "../model/types";
import { loadPull } from "./load-pull";

/**
 * Loads the pull request of a page address, or gives null for an address that
 * cannot be one. It is cached for one request, so the title and the page share
 * one load.
 */
export const openPull = cache(
  async (
    owner: string,
    repo: string,
    number: string,
  ): Promise<PullResult | null> => {
    const ref = toPullRef(owner, repo, number);

    return ref ? loadPull(ref, getVisitor(await headers())) : null;
  },
);
