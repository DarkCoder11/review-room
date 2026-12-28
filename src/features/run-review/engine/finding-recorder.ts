import { toolError } from "@tensorpass/aiconnect";

import type { ReviewerId } from "@/entities/reviewer";

import { MAX_FINDINGS } from "../config/limits";
import { checkReport } from "../lib/check-report";
import type { DiffIndex } from "../lib/diff-index";
import type { ChangeListener } from "../model/events";
import type { Report } from "../model/finding";
import type { CheckResult } from "./check-finding";

interface FindingRecorderOptions {
  reviewer: ReviewerId;
  diffIndex: DiffIndex;
  check: (report: Report) => Promise<CheckResult>;
  onChange: ChangeListener;
}

/** Keeps the findings of one reviewer that no check throws out. */
export class FindingRecorder {
  readonly #options: FindingRecorderOptions;
  /** Where a finding is kept. A disproved one may be corrected in its place. */
  readonly #places = new Set<string>();
  #checkCount = 0;

  constructor(options: FindingRecorderOptions) {
    this.#options = options;
  }

  /** Records a report, or refuses it. Returns the answer for the model. */
  async record(input: unknown): Promise<string> {
    const { reviewer, diffIndex, check, onChange } = this.#options;

    if (this.#checkCount >= MAX_FINDINGS) {
      return toolError(
        `only ${MAX_FINDINGS} findings are checked, so end your review now`,
      );
    }

    const checked = checkReport(input, diffIndex);

    if (!checked.ok) {
      onChange({ type: "refused" });

      return toolError(checked.reason);
    }

    const { path, side, line } = checked.value;
    const place = `${path}:${side}:${line}`;

    if (this.#places.has(place)) {
      return toolError("you already reported a finding on this line");
    }

    this.#checkCount += 1;
    const id = `${reviewer}-${this.#checkCount}`;
    onChange({ type: "checking" });
    const result = await check(checked.value);

    if (result.outcome === "disproved") {
      onChange({ type: "rejected" });

      return toolError(
        `a second check disproved this finding. ${result.reason}`,
      );
    }

    this.#places.add(place);
    onChange({
      type: "found",
      finding: {
        ...checked.value,
        id,
        reviewer,
        isDoubleChecked: result.outcome === "kept",
      },
    });

    return "Recorded.";
  }
}
