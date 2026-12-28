// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { FileList } from "@/widgets/file-list";
import { AiAccount } from "@/features/connect-ai";
import { LiveReviewProvider } from "@/features/run-review";
import type { PullFile } from "@/entities/pull/model/types";

import {
  FakeObserver,
  leaveMiddle,
  leaveScreen,
  reachMiddle,
} from "../support/fake-observer";
import { PULL } from "../support/pull-fixture";

const [template] = PULL.files;

const fileAt = (path: string): PullFile => {
  if (!template) {
    throw new Error("The pull request of the tests has no file");
  }

  return {
    ...template,
    path,
  };
};

const FILES = ["src/first.ts", "src/second.ts", "third.ts"].map(fileAt);

/** The list beside stand ins for the files of the diff. */
const openList = () =>
  render(
    <AiAccount>
      <LiveReviewProvider
        pull={{
          ...PULL,
          files: FILES,
        }}
      >
        <FileList />
        {FILES.map(({ path }, index) => (
          <article key={path} id={`file-${index + 1}`} />
        ))}
      </LiveReviewProvider>
    </AiAccount>,
  );

const getMarked = () =>
  screen
    .getAllByRole("link")
    .filter((link) => link.getAttribute("aria-current") === "location")
    .map((link) => link.getAttribute("href"));

const place = (element: Element, top: number, height: number) =>
  vi
    .spyOn(element, "getBoundingClientRect")
    .mockReturnValue(new DOMRect(0, top, 100, height));

const getLink = (name: RegExp) => screen.getByRole("link", { name });

beforeEach(() => {
  FakeObserver.all.clear();
  vi.stubGlobal("IntersectionObserver", FakeObserver);
});

afterEach(cleanup);

test("marks the file across the middle of the screen, and only that one", () => {
  openList();
  const margins = [...FakeObserver.all].map(({ rootMargin }) => rootMargin);
  expect(margins).toContain("-50% 0px");
  expect(getMarked()).toEqual(["#file-1"]);

  reachMiddle("file-2");
  leaveMiddle("file-1");

  expect(getMarked()).toEqual(["#file-2"]);
});

test("marks the first file again above the diff", () => {
  openList();
  reachMiddle("file-3");
  const first = document.getElementById("file-1");
  place(first ?? document.body, window.innerHeight, 100);

  leaveMiddle("file-3");

  expect(getMarked()).toEqual(["#file-1"]);
});

test("a chosen file stays marked while the page scrolls past others", async () => {
  vi.stubGlobal("onscrollend", null);
  const user = userEvent.setup();
  openList();

  await user.click(getLink(/third\.ts/));
  reachMiddle("file-2");
  leaveScreen("file-3");
  expect(getMarked()).toEqual(["#file-3"]);

  document.dispatchEvent(new Event("scrollend"));
  leaveScreen("file-3");
  expect(getMarked()).toEqual(["#file-2"]);
});

test("a browser that does not tell when a scroll ends still lets go", async () => {
  Reflect.deleteProperty(window, "onscrollend");
  const user = userEvent.setup();
  openList();

  await user.click(getLink(/third\.ts/));
  leaveScreen("file-3");

  expect(getMarked()).toEqual(["#file-1"]);
});

test("scrolls the list only as far as its marked link needs", () => {
  openList();
  const list = screen.getByRole("navigation");
  place(list, 0, 100);

  place(getLink(/second\.ts/), 120, 40);
  reachMiddle("file-2");
  expect(list.scrollTop).toBe(60);

  place(getLink(/third\.ts/), -10, 40);
  reachMiddle("file-3");
  expect(list.scrollTop).toBe(50);

  reachMiddle("file-1");
  expect(list.scrollTop).toBe(0);
});
