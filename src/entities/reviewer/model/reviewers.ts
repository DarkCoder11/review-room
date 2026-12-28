export const REVIEWER_IDS = [
  "bugs",
  "security",
  "performance",
  "tests",
] as const;

export type ReviewerId = (typeof REVIEWER_IDS)[number];

export interface Reviewer {
  id: ReviewerId;
  name: string;
  /** What the visitor reads about this reviewer before a review starts. */
  focus: string;
}

/** Every reviewer under its own id, so that the two cannot disagree. */
type ReviewersById = {
  readonly [Id in ReviewerId]: Reviewer & { id: Id };
};

export const REVIEWERS_BY_ID: ReviewersById = {
  bugs: {
    id: "bugs",
    name: "Bugs",
    focus: "Looks for wrong logic, missed cases and errors nobody handles.",
  },
  security: {
    id: "security",
    name: "Security",
    focus: "Looks for unsafe input, leaked data and missing checks.",
  },
  performance: {
    id: "performance",
    name: "Performance",
    focus: "Looks for repeated work, slow paths and memory that grows.",
  },
  tests: {
    id: "tests",
    name: "Tests",
    focus: "Looks for changed behavior that no test covers.",
  },
};

export const REVIEWERS: readonly Reviewer[] = REVIEWER_IDS.map(
  (id) => REVIEWERS_BY_ID[id],
);
