/**
 * Something on Review Room's side, and not on the visitor's AI account, kept a
 * review from happening. The message is for the visitor.
 */
export class ReviewProblem extends Error {
  override readonly name = "ReviewProblem";
}
