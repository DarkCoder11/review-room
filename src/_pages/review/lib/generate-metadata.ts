import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { openPull } from "@/entities/pull/index.server";

import type { ReviewPageProps } from "../model/review-page-props";

export const generateMetadata = async ({
  params,
}: ReviewPageProps): Promise<Metadata> => {
  const { owner, repo, number } = await params;
  const loaded = await openPull(owner, repo, number);

  if (!loaded) {
    notFound();
  }

  const title = loaded.ok
    ? `${owner}/${repo} ${number}`
    : "Pull request not available";

  return {
    title,
    robots: { index: false },
  };
};
