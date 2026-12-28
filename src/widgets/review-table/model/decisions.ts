export const DECISIONS = ["accepted", "rejected"] as const;

/** What the visitor thinks of a problem. */
export type Decision = (typeof DECISIONS)[number];

/** The decisions by the id of the problem. One without is still open. */
export type Decisions = Readonly<Partial<Record<string, Decision>>>;
