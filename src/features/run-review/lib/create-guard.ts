import { type ChatGuard, createChatGuard } from "@tensorpass/aiconnect";

/**
 * The guard keeps pull request text in salted envelopes, so that instructions
 * planted in it are read as data. Its check of the answer is off: it stops
 * links and emails, which this page only shows as plain text and which a review
 * of code has to be able to name. Its check of the question is off too: it is
 * for what a visitor types, and here the site writes every question. It would
 * stop a long list of findings, or one that quotes an attack.
 */
export const createGuard = (): ChatGuard => ({
  ...createChatGuard({ scope: "the pull request under review" }),
  checkQuestion: () => ({ ok: true }),
  checkAnswer: () => ({ ok: true }),
  answerStream: () => ({ add: () => ({ ok: true }) }),
});
