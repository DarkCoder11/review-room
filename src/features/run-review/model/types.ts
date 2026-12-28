import type { Pull } from "@/entities/pull";

/** What the browser needs of a pull request. The rest stays on the server. */
export type ReviewedPull = Pick<
  Pull,
  "ref" | "head" | "changedFiles" | "files"
>;
