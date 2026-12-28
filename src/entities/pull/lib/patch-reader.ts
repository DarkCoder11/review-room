import type { PatchLine } from "../model/patch";

const HUNK_HEADER = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/;

/** "\ No newline at end of file" is a note, not a line of the file. */
const NOTE_MARK = "\\";

/** Reads a patch line by line and keeps count in both versions of the file. */
export class PatchReader {
  readonly lines: PatchLine[] = [];
  #oldLine = 0;
  #newLine = 0;
  #oldLeft = 0;
  #newLeft = 0;

  read(raw: string): void {
    // A header counts only between hunks: a changed line may start with "@@".
    const isInsideHunk = this.#oldLeft > 0 || this.#newLeft > 0;

    if (!isInsideHunk) {
      this.#openHunk(raw);
    } else if (!raw.startsWith(NOTE_MARK)) {
      this.lines.push(this.#toLine(raw));
    }
  }

  #openHunk(raw: string): void {
    const header = HUNK_HEADER.exec(raw);

    if (!header) {
      return;
    }

    const [, oldStart, oldCount = "1", newStart, newCount = "1"] = header;
    this.#oldLine = Number(oldStart);
    this.#oldLeft = Number(oldCount);
    this.#newLine = Number(newStart);
    this.#newLeft = Number(newCount);
    this.lines.push({
      kind: "hunk",
      text: raw,
    });
  }

  #toLine(raw: string): PatchLine {
    const text = raw.slice(1);

    if (raw.startsWith("+")) {
      return {
        kind: "added",
        text,
        new: this.#nextNew(),
      };
    }

    if (raw.startsWith("-")) {
      return {
        kind: "removed",
        text,
        old: this.#nextOld(),
      };
    }

    return {
      kind: "context",
      text,
      old: this.#nextOld(),
      new: this.#nextNew(),
    };
  }

  #nextOld(): number {
    this.#oldLeft -= 1;

    return this.#oldLine++;
  }

  #nextNew(): number {
    this.#newLeft -= 1;

    return this.#newLine++;
  }
}
