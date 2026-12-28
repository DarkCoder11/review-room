import { expect, test } from "vitest";

import { pinFindings } from "@/widgets/diff/lib/pin-findings";

import { FINDING } from "../support/finding-fixture";
import { PULL } from "../support/pull-fixture";

test("links each finding to the next one on the page, across files", () => {
  const [first, second] = PULL.files;
  const files = [first, second].flatMap((file, index) =>
    file
      ? [
          {
            ...file,
            path: `${index}.ts`,
          },
        ]
      : [],
  );
  const findings = [
    {
      ...FINDING,
      id: "last",
      path: "1.ts",
    },
    {
      ...FINDING,
      id: "middle",
      path: "0.ts",
      line: 12,
    },
    {
      ...FINDING,
      id: "first",
      path: "0.ts",
      line: 11,
    },
  ];

  const pinned = pinFindings(files, findings);
  const links = [...pinned.values()]
    .flat()
    .map(({ finding, nextId }) => [finding.id, nextId]);

  expect([...pinned.keys()]).toEqual(["0.ts", "1.ts"]);
  expect(links).toEqual([
    ["first", "middle"],
    ["middle", "last"],
    ["last", undefined],
  ]);
});
