import type { ProviderSession } from "@tensorpass/aiconnect";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach } from "vitest";

import { ReviewWorkspace } from "@/_pages/review/ui/review-workspace";
import type { Pull } from "@/entities/pull/model/types";

import { PULL } from "./pull-fixture";
import { installWallet } from "./scripted-wallet";
import { stubSite } from "./site-stub";

afterEach(cleanup);

/** Opens the review page of a visitor whose AI account is connected. */
export const openReview = async (
  session: ProviderSession,
  pull: Pull = PULL,
) => {
  stubSite();
  installWallet(session);
  const user = userEvent.setup();
  render(<ReviewWorkspace pull={pull} />);
  await screen.findByText(/Runs on your Test account|nothing to review/);

  return user;
};

/** Opens the page, starts a review and waits for this heading. */
export const finishReview = async (
  session: ProviderSession,
  ending = "The verdict",
) => {
  const user = await openReview(session);
  await user.click(screen.getByRole("button", { name: "Start the review" }));
  await screen.findByRole("button", { name: "Review it again" });
  await screen.findByRole("heading", { name: ending });

  return user;
};
