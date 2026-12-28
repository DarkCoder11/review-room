import {
  type Problem,
  SeverityBadge,
  UncheckedNote,
} from "@/features/run-review";
import { getFileName } from "@/entities/pull";
import { REVIEWERS_BY_ID, TableGlyph } from "@/entities/reviewer";
import { cx } from "@/shared/lib";
import { InlineCode } from "@/shared/ui";

import { DECISION_LABELS } from "../config/texts";
import { DECISIONS, type Decision } from "../model/decisions";
import { DecisionButton } from "./decision-button";

interface ProblemItemProps {
  problem: Problem;
  decision: Decision | undefined;
  onToggle: (decision: Decision) => void;
}

/**
 * One problem on a sheet of paper, with its places in the diff and what the
 * visitor makes of it. A rejected one leaves only its outline on the table.
 */
export const ProblemItem = ({
  problem,
  decision,
  onToggle,
}: ProblemItemProps) => {
  const { id, title, severity, findings } = problem;
  const titleId = `problem-${id}`;
  const [explained] = findings;
  const isRejected = decision === "rejected";

  return (
    <li
      className={cx(
        "grid grid-cols-1 gap-x-12 gap-y-5 rounded-[1.25rem]",
        "border-2 p-[clamp(1.125rem,2.6vw,1.75rem)] text-ink",
        "lg:grid-cols-[minmax(0,1fr)_17rem]",
        isRejected
          ? "border-edge"
          : "paper border-transparent bg-sheet shadow-paper",
      )}
    >
      <div className="grid content-start gap-3">
        <p className="flex items-center gap-3">
          <TableGlyph seated={findings.map(({ reviewer }) => reviewer)} />
          <SeverityBadge severity={severity} />
        </p>
        <h4
          id={titleId}
          className={cx(
            "max-w-[44ch] text-xl leading-[1.25] tracking-snug text-wrap",
            isRejected && "line-through",
          )}
        >
          <InlineCode text={title} />
        </h4>
        <p className="max-w-[68ch] leading-[1.6]">
          <InlineCode text={explained?.explanation ?? ""} />
        </p>
        <UncheckedNote finding={explained} />
      </div>
      <div className="grid content-between gap-5">
        <ul className="grid text-md">
          {findings.map(({ id: findingId, reviewer, path, line }) => (
            <li key={findingId}>
              <a
                className="inline-block scroll-mb-bar py-1.5 wrap-anywhere"
                href={`#${findingId}`}
              >
                {REVIEWERS_BY_ID[reviewer].name},{" "}
                <span translate="no">{getFileName(path)}</span> line {line}
              </a>
            </li>
          ))}
        </ul>
        <fieldset
          className="grid max-w-96 grid-cols-[repeat(auto-fit,minmax(5.5rem,1fr))] gap-2.5"
          aria-labelledby={titleId}
        >
          {DECISIONS.map((option) => (
            <DecisionButton
              key={option}
              isChosen={decision === option}
              onToggle={() => onToggle(option)}
            >
              {DECISION_LABELS[option]}
            </DecisionButton>
          ))}
        </fieldset>
      </div>
    </li>
  );
};
