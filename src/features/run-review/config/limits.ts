/** How many findings of one reviewer are checked, and so at most kept. */
export const MAX_FINDINGS = 5;

/**
 * Some models stop in the middle of a word at this limit, so it stands far
 * above the length that the instructions ask for.
 */
export const MAX_TITLE_CHARS = 240;

export const MAX_EXPLANATION_CHARS = 1_000;

/** The most that the page keeps of a summary, a conclusion or a live text. */
export const MAX_TEXT_CHARS = 1_200;

/** How many answers a model may give before its conversation ends. */
export const REVIEWER_MAX_STEPS = 24;
export const CHECK_MAX_STEPS = 8;
export const LEAD_MAX_STEPS = 16;

export const MAX_TOOL_CALLS_PER_ANSWER = 10;

/**
 * The hidden thinking of a model counts too: Gemini used 15,038 tokens for one
 * answer. AI Wallet holds back this many tokens of the visitor's day while an
 * answer runs, and 64,000 when a site names none.
 */
export const MAX_ANSWER_TOKENS = 32_000;

/** The pause before a busy or unreachable account is asked again. */
export const BUSY_WAIT_MS = 3_000;

/** How often to ask again while no other reviewer holds a place. */
export const MAX_WAITS = 60;

/** How often to ask again when the connection to the account drops. */
export const MAX_RECONNECTS = 3;

/** Words of a model are shown together when they arrive this close. */
export const LIVE_TEXT_PAUSE_MS = 50;
