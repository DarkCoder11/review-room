import { setTimeout as pause } from "node:timers/promises";
import { WalletRequestError } from "@tensorpass/aiconnect";
import { expect, test, vi } from "vitest";

import { MAX_RECONNECTS } from "@/features/run-review/config/limits";
import { getStatuses } from "@/features/run-review/model/selectors";
import { REVIEWER_IDS } from "@/entities/reviewer/model/reviewers";

import { modelThatReads, opensFile, says } from "../support/fake-model";
import {
  busy,
  busyOnce,
  review,
  unreachable,
} from "../support/run-test-review";

test("waits for a free place when the account runs fewer answers at once", async () => {
  let running = 0;

  const session = modelThatReads(async () => {
    if (running === 2) {
      throw busy();
    }

    running += 1;
    await pause(5);
    running -= 1;

    return says("Fine.");
  });
  const { types, state } = await review(session, { reviewers: REVIEWER_IDS });

  expect(types.filter((type) => type === "waiting")).toHaveLength(2);
  expect(getStatuses(state)).toEqual([
    "finished",
    "finished",
    "finished",
    "finished",
  ]);
});

test("asks again only when the account is busy", async () => {
  const chat = vi
    .fn()
    .mockRejectedValue(
      new WalletRequestError("Spent", 429, undefined, "account_limit"),
    );
  const { types } = await review({
    providerId: "fake",
    model: "fake",
    chat,
  });

  expect(chat).toHaveBeenCalledOnce();
  expect(types).toEqual(["failed"]);
});

test("asks again after a short drop of the connection", async () => {
  const answering = modelThatReads(() => says("Fine."));
  const chat = vi
    .fn(answering.chat)
    .mockRejectedValueOnce(unreachable())
    .mockRejectedValueOnce(unreachable());
  const { types } = await review({
    ...answering,
    chat,
  });

  expect(types).toEqual(["reading", "finished"]);
});

test("gives up when the connection stays down", async () => {
  const chat = vi.fn().mockRejectedValue(unreachable());
  const { state } = await review({
    providerId: "fake",
    model: "fake",
    chat,
  });

  expect(chat).toHaveBeenCalledTimes(1 + MAX_RECONNECTS);
  expect(state.bugs.error).toMatchObject({ code: "provider_unreachable" });
});

test("shows a reviewer at work as soon as its answer starts", async () => {
  const { types } = await review(busyOnce());

  expect(types).toEqual(["waiting", "resumed", "reading", "finished"]);
});

test("shows the reviewer at work before its first answer ends", async () => {
  const seen: string[] = [];
  const session = busyOnce();

  await review(
    {
      ...session,
      async chat(request) {
        const response = await session.chat(request);
        seen.push("answered");

        return response;
      },
    },
    { onEvent: ({ type }) => seen.push(type) },
  );

  expect(seen.slice(0, 3)).toEqual(["waiting", "resumed", "answered"]);
});

test("keeps waiting while other reviewers hold every place", async () => {
  let running = 0;

  const session = modelThatReads(async (request) => {
    if (running === 2) {
      throw busy();
    }

    running += 1;
    request.onStart?.({
      providerName: "Fake",
      model: "fake",
    });
    await pause(100);
    running -= 1;

    return says("Fine.");
  });
  const { state } = await review(session, { reviewers: REVIEWER_IDS });

  expect(getStatuses(state)).toEqual([
    "finished",
    "finished",
    "finished",
    "finished",
  ]);
});

test("gives up on an account that stays busy without a reviewer at work", async () => {
  const { types, state } = await review({
    providerId: "fake",
    model: "fake",
    chat: vi.fn().mockRejectedValue(busy()),
  });

  expect(types).toEqual(["waiting", "failed"]);
  expect(state.bugs.error).toMatchObject({ code: "site_busy" });
});

test("also gives up when the account answered before it stayed busy", async () => {
  let answers = 0;
  const { state } = await review(
    modelThatReads((request) => {
      answers += 1;

      if (answers > 1) {
        throw busy();
      }

      request.onStart?.({
        providerName: "Fake",
        model: "fake",
      });

      return opensFile();
    }),
  );

  expect(state.bugs.error).toMatchObject({ code: "site_busy" });
});
