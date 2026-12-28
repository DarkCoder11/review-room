import { setTimeout as pause } from "node:timers/promises";
import { expect, test, vi } from "vitest";

import { fakeModel, says, turnOf } from "../support/fake-model";
import { toolsThat } from "../support/fake-tools";
import { busyOnce, reports, review } from "../support/run-test-review";

test("stops every reviewer and keeps what they found", async () => {
  const controller = new AbortController();

  const session = fakeModel((request) => {
    if (turnOf(request) === 0) {
      return reports();
    }

    controller.abort();

    return says("Too late.");
  });
  const { state } = await review(session, { signal: controller.signal });

  expect(state.bugs.status).toBe("stopped");
  expect(state.bugs.findings).toHaveLength(1);
});

test("stops at once while it waits for a free place", async () => {
  const controller = new AbortController();

  const { types } = await review(busyOnce(), {
    signal: controller.signal,
    waitMs: 60_000,
    onEvent: ({ type }) => {
      if (type === "waiting") {
        controller.abort();
      }
    },
  });

  expect(types).toEqual(["waiting", "stopped"]);
});

test("stops at once while the tools are still connecting", async () => {
  const controller = new AbortController();
  setTimeout(() => controller.abort(), 5);

  const { types } = await review(
    fakeModel(() => says("")),
    {
      tools: toolsThat(() => pause(60_000).then(() => "")),
      signal: controller.signal,
    },
  );

  expect(types).toEqual(["stopped"]);
});

test("a review stopped before it began asks no model", async () => {
  const model = vi.fn(() => says(""));

  const { types } = await review(fakeModel(model), {
    tools: toolsThat(() => pause(60_000).then(() => "")),
    signal: AbortSignal.abort(),
  });

  expect(types).toEqual(["stopped"]);
  expect(model).not.toHaveBeenCalled();
});
