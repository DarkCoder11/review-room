import { notFound } from "next/navigation";

import { openPull } from "@/entities/pull/index.server";

import type { ReviewPageProps } from "../model/review-page-props";
import { PullProblemNotice } from "./pull-problem-notice";
import { ReviewWorkspace } from "./review-workspace";

export const ReviewPage = async ({ params }: ReviewPageProps) => {
  const { owner, repo, number } = await params;
  const loaded = await openPull(owner, repo, number);

  if (!loaded) {
    notFound();
  }

  return loaded.ok ? (
    <ReviewWorkspace pull={loaded.value} />
  ) : (
    <PullProblemNotice problem={loaded.reason} />
  );
};
