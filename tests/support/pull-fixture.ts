import type { Pull } from "@/entities/pull/model/types";

export const PATCH = [
  "@@ -10,4 +10,5 @@ export function total(items) {",
  " let sum = 0;",
  "-for (const item of items) sum += item.price;",
  "+for (let i = 0; i <= items.length; i++) {",
  "+	sum += items[i].price;",
  " }",
  " return sum;",
  "\\ No newline at end of file",
].join("\n");

export const PULL: Pull = {
  ref: {
    owner: "acme",
    repo: "shop",
    number: 7,
  },
  url: "https://github.com/acme/shop/pull/7",
  head: "abc123",
  title: "Count the total",
  author: "sam",
  description: "",
  state: "open",
  additions: 2,
  deletions: 1,
  changedFiles: 2,
  files: [
    {
      path: "src/total.ts",
      previousPath: null,
      status: "modified",
      additions: 2,
      deletions: 1,
      patch: PATCH,
    },
    {
      path: "logo.png",
      previousPath: null,
      status: "added",
      additions: 0,
      deletions: 0,
      patch: null,
    },
  ],
};
