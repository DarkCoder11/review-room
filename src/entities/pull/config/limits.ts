/** The longest file path a tool or a finding may name. */
export const MAX_PATH_CHARS = 1_000;

export const GITHUB_TIMEOUT_MS = 10_000;

// shortcut: only the first page of files is loaded. Raise it once a review can
// be split into batches.
export const MAX_FILES = 100;

export const MAX_DESCRIPTION_CHARS = 4_000;

/** A longer diff of one file is left out. */
export const MAX_PATCH_CHARS = 60_000;

/** All diffs of one pull request together. */
export const MAX_TOTAL_PATCH_CHARS = 400_000;

/** A longer file is not read as a whole. */
export const MAX_FILE_BYTES = 400_000;

/**
 * How long a loaded pull request is served again.
 *
 * shortcut: without a token GitHub allows 60 requests an hour, and one load
 * takes 2. Set GITHUB_TOKEN before real traffic.
 */
export const CACHE_SECONDS = 300;

/**
 * Pull requests one visitor may load from GitHub in ten minutes. Those already
 * in the cache do not count.
 */
export const VISITOR_LOADS = {
  max: 20,
  windowMs: 600_000,
};
