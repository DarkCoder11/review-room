import { expect, test } from "vitest";

import { parsePullLink, toPullRef } from "@/entities/pull/lib/pull-link";

const ref = {
  owner: "tensorpass",
  repo: "aiconnect",
  number: 1883,
};

test.each([
  "https://github.com/tensorpass/aiconnect/pull/1883",
  "  http://www.github.com/tensorpass/aiconnect/pull/1883/files?w=1#diff-1 ",
  "github.com/tensorpass/aiconnect/pull/1883/commits/abc",
])("reads %s", (link) => expect(parsePullLink(link)).toEqual(ref));

test.each([
  "",
  "hello",
  "https://github.com/tensorpass/aiconnect",
  "https://github.com/tensorpass/aiconnect/issues/1883",
  "https://github.com/tensorpass/aiconnect/pull/0",
  "https://github.com/tensorpass/aiconnect/pull/12abc",
  "https://github.com.evil.example/tensorpass/aiconnect/pull/1883",
  "https://github.com@evil.example/tensorpass/aiconnect/pull/1883",
  "https://gitlab.com/tensorpass/aiconnect/pull/1883",
])("refuses %j", (link) => expect(parsePullLink(link)).toBeNull());

test("refuses parts that would change the GitHub address", () => {
  expect(toPullRef("acme", "..", "1")).toBeNull();
  expect(toPullRef("acme/x", "shop", "1")).toBeNull();
  expect(toPullRef("acme", "shop?x=1", "1")).toBeNull();
  expect(toPullRef("acme", "shop", "1/files")).toBeNull();
});
