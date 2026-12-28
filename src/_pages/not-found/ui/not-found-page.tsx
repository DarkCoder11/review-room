import { PullForm } from "@/features/open-pull";
import { Notice } from "@/shared/ui";

export const NotFoundPage = () => (
  <Notice
    title="There is no page at this address"
    text="A review opens at the address of its pull request. Paste the link from GitHub to get there."
  >
    <PullForm className="mt-4" />
  </Notice>
);
