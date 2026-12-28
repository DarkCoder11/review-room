import { getLineKey, type PullFile, parsePatch } from "@/entities/pull";

/** Every line a finding may be pinned to, by file. */
export type DiffIndex = ReadonlyMap<string, ReadonlySet<string>>;

const collectLineKeys = ({ patch }: PullFile): Set<string> => {
  const lines = parsePatch(patch ?? "");

  return new Set(lines.filter(({ kind }) => kind !== "hunk").map(getLineKey));
};

export const createDiffIndex = (files: readonly PullFile[]): DiffIndex =>
  new Map(files.map((file) => [file.path, collectLineKeys(file)]));
