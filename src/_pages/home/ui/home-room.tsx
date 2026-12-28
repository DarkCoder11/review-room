import { PullForm } from "@/features/open-pull";
import { REVIEWERS } from "@/entities/reviewer";
import { cx } from "@/shared/lib";
import { MeetingTable } from "@/shared/ui";

import { SEATS_ON_FAR_SIDE } from "../config/seats";
import { ExampleLinks } from "./example-links";
import { ReviewerSeat } from "./reviewer-seat";

/** Two reviewers sit on the far side of the table and two on the near side. */
export const HomeRoom = () => (
  <section
    className="grid grid-cols-2 gap-x-4 gap-y-1.5"
    aria-labelledby="title"
  >
    <div className="col-span-full row-start-2 text-center">
      <MeetingTable>
        <h1 id="title" className="text-hero leading-[0.96] tracking-tighter">
          Put your pull{"\u00a0"}request on the table
        </h1>
        <p
          className={cx(
            "mx-auto mt-5 mb-[clamp(1.5rem,2.6vw,2.25rem)] max-w-[48ch]",
            "text-lead",
          )}
        >
          Four AI reviewers read it at the same time, and each one looks for a
          different kind of problem.
        </p>
        <PullForm className="mx-auto" />
        <ExampleLinks />
      </MeetingTable>
    </div>
    {REVIEWERS.map((reviewer, index) => (
      <ReviewerSeat
        key={reviewer.id}
        reviewer={reviewer}
        side={index < SEATS_ON_FAR_SIDE ? "far" : "near"}
      />
    ))}
  </section>
);
