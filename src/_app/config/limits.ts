export const MAX_BODY_BYTES = 16_384;

/**
 * AI Wallet starts at most 60 answers a minute for one site, and each answer
 * may read 10 files. The rest is room for connecting.
 */
export const TOOL_REQUESTS = {
  max: 660,
  windowMs: 60_000,
};

/** One page of a diff or a file, so that no tool result fills the visitor's context. */
export const MAX_PAGE_CHARS = 12_000;

/** A longer line of code is cut. */
export const MAX_LINE_CHARS = 500;

/** The highest page a model may ask for. */
export const MAX_PAGES = 100;
