import { PullForm } from "@/features/open-pull";
import type { PullProblem } from "@/entities/pull";
import { Notice } from "@/shared/ui";

import { describeProblem } from "../lib/describe-problem";

interface PullProblemNoticeProps {
  problem: PullProblem;
}

export const PullProblemNotice = ({ problem }: PullProblemNoticeProps) => {
  const { title, text } = describeProblem(problem);

  return (
    <Notice title={title} text={text}>
      <PullForm className="mt-4" />
    </Notice>
  );
};
