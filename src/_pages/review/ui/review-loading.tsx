import { Notice } from "@/shared/ui";

/** As tall as the screen, so the footer stays put when the page arrives. */
export const ReviewLoading = () => (
  <div role="status" className="min-h-dvh">
    <Notice
      title="Fetching the pull request…"
      text="Its details and its diff come straight from GitHub."
    />
  </div>
);
