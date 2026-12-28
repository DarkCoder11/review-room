import type { Finding } from "@/features/run-review";
import {
  getLineKey,
  type PullFile,
  parsePatch,
  toLineKey,
} from "@/entities/pull";

/**
 * Line numbers alone cannot order findings: a removed line counts in the old
 * file and every other line in the new one.
 */
const sortInFile = (
  { patch }: PullFile,
  findings: readonly Finding[],
): Finding[] => {
  const keys = parsePatch(patch ?? "").map(getLineKey);
  const places = new Map(keys.map((key, index) => [key, index]));
  const getPlace = ({ side, line }: Finding) =>
    places.get(toLineKey(side, line)) ?? 0;

  return findings.toSorted((a, b) => getPlace(a) - getPlace(b));
};

/** Puts findings in the order a reader meets them on the page. */
export const sortFindings = (
  files: readonly PullFile[],
  findings: readonly Finding[],
): Finding[] => {
  const findingsByPath = Map.groupBy(findings, ({ path }) => path);

  return files.flatMap((file) => {
    const inFile = findingsByPath.get(file.path) ?? [];

    return inFile.length > 1 ? sortInFile(file, inFile) : inFile;
  });
};
