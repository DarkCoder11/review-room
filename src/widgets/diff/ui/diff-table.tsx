import { Fragment, useMemo } from "react";

import { getLineKey, parsePatch, toLineKey } from "@/entities/pull";

import type { PinnedFinding } from "../lib/pin-findings";
import { DiffLine } from "./diff-line";
import { FindingNote } from "./finding-note";

interface DiffTableProps {
  patch: string;
  findings: readonly PinnedFinding[];
}

export const DiffTable = ({ patch, findings }: DiffTableProps) => {
  const lines = useMemo(() => parsePatch(patch), [patch]);
  const findingsByLine = Map.groupBy(findings, ({ finding }) =>
    toLineKey(finding.side, finding.line),
  );

  return (
    <table className="w-full table-fixed font-mono text-xs leading-[1.6]">
      <colgroup>
        <col className="w-13" />
        <col className="w-5" />
        <col />
      </colgroup>
      <thead className="sr-only">
        <tr>
          <th scope="col">Line</th>
          <th scope="col">Change</th>
          <th scope="col">Code</th>
        </tr>
      </thead>
      <tbody className="align-top">
        {lines.map((line) => {
          const key = getLineKey(line);
          const pinned = findingsByLine.get(key) ?? [];

          return (
            <Fragment key={key}>
              <DiffLine line={line} reviewer={pinned[0]?.finding.reviewer} />
              {pinned.map(({ finding, nextId }) => (
                <FindingNote
                  key={finding.id}
                  finding={finding}
                  nextId={nextId}
                />
              ))}
            </Fragment>
          );
        })}
      </tbody>
    </table>
  );
};
