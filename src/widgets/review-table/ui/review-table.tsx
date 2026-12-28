"use client";

import { useReview } from "@/features/run-review";
import { Chair, REVIEWERS } from "@/entities/reviewer";
import { REVIEW_ANCHOR } from "@/shared/config";
import { cx } from "@/shared/lib";
import { MeetingTable } from "@/shared/ui";

import { CHAIR_PLACES } from "../config/styles";
import { ReviewControls } from "./review-controls";
import { ReviewStages } from "./review-stages";
import { ReviewerPlace } from "./reviewer-place";
import { VerdictSection } from "./verdict-section";

export const ReviewTable = () => {
  const { state } = useReview();
  const { review } = state;

  return (
    <section id={REVIEW_ANCHOR} aria-labelledby="table-title">
      <h2 id="table-title" className="sr-only">
        The review
      </h2>
      <div
        className={cx(
          "mb-1.5 grid grid-cols-4 justify-items-center gap-8",
          "px-table pt-3",
        )}
      >
        {REVIEWERS.map(({ id }) => (
          <Chair
            key={id}
            reviewer={id}
            place={CHAIR_PLACES[review[id].status]}
          />
        ))}
      </div>
      <MeetingTable>
        <ReviewControls />
        <ReviewStages />
        <ul
          className={cx(
            "mt-[clamp(2.25rem,4.4vw,3.5rem)] grid gap-x-8 gap-y-9",
            "sm:grid-cols-2 lg:grid-cols-4",
          )}
        >
          {REVIEWERS.map((reviewer) => (
            <ReviewerPlace
              key={reviewer.id}
              reviewer={reviewer}
              state={review[reviewer.id]}
            />
          ))}
        </ul>
        <VerdictSection />
      </MeetingTable>
    </section>
  );
};
