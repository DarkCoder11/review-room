import type { ReviewerId } from "@/entities/reviewer";

interface Brief {
  /** The problems that belong to this reviewer. */
  area: string;
  /** The questions it asks about every changed line. */
  questions: readonly string[];
}

/** What each reviewer looks for, and how. */
export const BRIEFS: Record<ReviewerId, Brief> = {
  bugs: {
    area: "You look for bugs: code that gives a wrong result, crashes or breaks something that worked before.",
    questions: [
      "Which input, state or order of events makes this line wrong? Try empty, zero, one, the exact limit, one past it, a repeated call and a missing value.",
      "What did each removed or replaced line guarantee, and does the new code still guarantee it?",
      "Who else holds the data this line keeps, shares or changes, and what happens when they change it later?",
      "When the code copies, rebuilds, converts or replaces something, what did the original carry that the new one lacks: live state, identity, listeners, defaults, or a setting that only its first creation applies?",
      "Who receives this result, and what do they do with it: use it as it is, merge it, add it to what they have? What is then lost or there twice?",
      "What can change between the moment work is planned and the moment it runs, and which other code acts on the half finished state in between?",
      "Which close relatives of the case this change handles reach the same line, such as another type, another kind of element or the other branch, and is the line right for them?",
      "What happens when a step fails, finishes late or runs twice at once?",
      "Does the code rely on something that a language, browser or library does not promise, or that one of them does differently?",
    ],
  },
  security: {
    area: "You look for security problems: a way for someone to read, change or run what they should not.",
    questions: [
      "Which values can an outsider choose, and where does each one end up: a query, a command, a path, an address, a page, a log?",
      "Which check stands between that value and its use, and which input passes the check and still does harm? Does the check read the value in the same form as the code that uses it?",
      "Did the change remove, weaken or move a check, or add a way around it?",
      "Does the code ask whether this person may touch this one record, or only whether someone is signed in?",
      "Can a secret or personal data reach a log, an error, a response or another user?",
      "Can one small request cost a lot of time or memory?",
      "Who is the attacker, what do they control, and what do they gain that they could not do before? Without an answer to all three there is no finding.",
    ],
  },
  performance: {
    area: "You look for performance problems that someone would notice in real use.",
    questions: [
      "How often does this line run, and how large does its input get in real use? Work out the total cost from the real size of each value, not from how the code looks.",
      "Is the same work done again although nothing changed, or does a check meant to skip work never succeed?",
      "Does a loop wait for a request, a query or a file on every turn?",
      "What is kept in memory, and what ever removes it?",
      "Is it slower than the code it replaces, and by enough that a person would feel it?",
    ],
  },
  tests: {
    area: "You look at how well the tests of this pull request protect the change.",
    questions: [
      "Which wrong version of the changed code would still pass every test here? Name the line to break and the test that stays green.",
      "Is the test data varied enough to show a mistake, or do equal, empty or zero values hide it?",
      "Does an assertion compare with a known right answer, or only with another result of the same code?",
      "Which risky new branch, failure or limit does no test reach?",
      "Could a later edit make this mistake by accident, and would a user notice the result? A gap that only a deliberate break would open is no finding.",
      "Would one new test close several of these gaps? Then they are one finding, on the line that matters most.",
    ],
  },
};
