import { Diff } from "@/widgets/diff";
import { FileList } from "@/widgets/file-list";
import { ReviewTable } from "@/widgets/review-table";
import { AiAccount } from "@/features/connect-ai";
import { LiveReviewProvider } from "@/features/run-review";
import type { Pull } from "@/entities/pull";
import { cx } from "@/shared/lib";

import { PullHeading } from "./pull-heading";

interface ReviewWorkspaceProps {
  pull: Pull;
}

export const ReviewWorkspace = ({ pull }: ReviewWorkspaceProps) => {
  const { ref, head, changedFiles, files } = pull;

  return (
    <AiAccount>
      <LiveReviewProvider pull={{ ref, head, changedFiles, files }}>
        <div
          className={cx(
            "grid grid-cols-1 gap-8",
            "px-gutter pt-[clamp(0.25rem,1.5vw,1rem)]",
          )}
        >
          <PullHeading pull={pull} />
          <ReviewTable />
          <div
            className={cx(
              "mt-4 grid grid-cols-1 gap-10",
              "lg:grid-cols-[17.5rem_minmax(0,1fr)]",
            )}
          >
            <FileList />
            <Diff />
          </div>
        </div>
      </LiveReviewProvider>
    </AiAccount>
  );
};
