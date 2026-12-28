// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";

import { HomePage } from "@/_pages/home";

const push = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

afterEach(() => {
  cleanup();
  push.mockClear();
});

const submit = async (link: string) => {
  const user = userEvent.setup();
  render(<HomePage />);
  const input = screen.getByLabelText("Link to a public pull request");
  await user.type(input, link);
  await user.click(
    screen.getByRole("button", { name: "Open the pull request" }),
  );

  return input;
};

test("opens the review of a pasted link", async () => {
  await submit("https://github.com/acme/shop/pull/7/files");

  expect(push).toHaveBeenCalledExactlyOnceWith("/acme/shop/7");
});

test("explains a wrong link and gives the field back", async () => {
  const input = await submit("https://github.com/acme/shop");

  expect(push).not.toHaveBeenCalled();
  expect(screen.getByRole("status").textContent).toContain(
    "This is not a pull request link.",
  );
  expect(input.getAttribute("aria-invalid")).toBe("true");
  expect(document.activeElement).toBe(input);
});
