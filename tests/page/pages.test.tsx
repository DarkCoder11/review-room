// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";

import { ErrorPage } from "@/_pages/error";
import { NotFoundPage } from "@/_pages/not-found";
import { generateMetadata, ReviewLoading, ReviewPage } from "@/_pages/review";
import { SignInPage } from "@/_pages/sign-in";
import { SiteFooter, SiteHeader, SkipLink } from "@/widgets/layout";

import { stubFetch, stubGitHub } from "../support/github-stub";

const finishSignIn = vi.hoisted(() => vi.fn());

vi.mock("@tensorpass/aiconnect/callback", () => ({ finishSignIn }));

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  notFound: () => {
    throw new Error("Not found");
  },
}));

afterEach(cleanup);

const propsFor = (number: string) => ({
  params: Promise.resolve({
    owner: "acme",
    repo: "shop",
    number,
  }),
  searchParams: Promise.resolve({}),
});

test("shows a pull request under its title, with its state and size", async () => {
  stubGitHub();

  render(await ReviewPage(propsFor("7")));

  expect(
    screen.getByRole("heading", {
      level: 1,
      name: "Count the total",
    }),
  ).toBeDefined();
  expect(screen.getByText("Open")).toBeDefined();
  expect(
    screen.getByText(
      "By sam. 3 files changed with 2 lines added and 1 line removed.",
    ),
  ).toBeDefined();
});

test("explains a missing pull request and offers to open another", async () => {
  stubFetch(async () => new Response("{}", { status: 404 }));

  render(await ReviewPage(propsFor("404")));

  expect(
    screen.getByRole("heading", {
      name: "GitHub shows no public pull request here",
    }),
  ).toBeDefined();
  expect(screen.getByLabelText("Link to a public pull request")).toBeDefined();
});

test("an address that cannot be a pull request is not found", async () => {
  const github = stubGitHub();

  await expect(ReviewPage(propsFor("7;drop"))).rejects.toThrow("Not found");
  await expect(generateMetadata(propsFor("7;drop"))).rejects.toThrow(
    "Not found",
  );
  expect(github).not.toHaveBeenCalled();
});

test("titles the page and keeps it out of search engines", async () => {
  stubGitHub();
  const found = await generateMetadata(propsFor("7"));

  stubFetch(async () => new Response("{}", { status: 404 }));
  const missing = await generateMetadata(propsFor("404"));

  expect(found).toEqual({
    title: "acme/shop 7",
    robots: { index: false },
  });
  expect(missing.title).toBe("Pull request not available");
});

test("says what happens while GitHub answers", () => {
  render(<ReviewLoading />);

  expect(screen.getByRole("status").textContent).toContain(
    "Fetching the pull request…",
  );
});

test("a page that broke can be tried again", async () => {
  const retry = vi.fn();
  render(<ErrorPage retry={retry} />);

  await userEvent.click(screen.getByRole("button", { name: "Try again" }));

  expect(retry).toHaveBeenCalledOnce();
});

test("a wrong address leads back to a link form", () => {
  render(<NotFoundPage />);

  expect(screen.getByLabelText("Link to a public pull request")).toBeDefined();
});

test("the sign in window hands its result back", () => {
  render(<SignInPage />);

  expect(finishSignIn).toHaveBeenCalledOnce();
});

test("every page starts with a way past the header", () => {
  render(
    <>
      <SkipLink />
      <SiteHeader />
      <SiteFooter />
    </>,
  );

  const [first, second] = screen.getAllByRole("link");

  expect(first?.getAttribute("href")).toBe("#main");
  expect(second?.getAttribute("href")).toBe("/");
});
