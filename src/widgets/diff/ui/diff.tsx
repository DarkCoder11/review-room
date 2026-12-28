"use client";

import { useReview } from "@/features/run-review";
import { getFileAnchor } from "@/entities/pull";
import { formatCount } from "@/shared/lib";

import { usePinnedFindings } from "../model/use-pinned-findings";
import { FileDiff } from "./file-diff";

export const Diff = () => {
  const { meta } = useReview();
  const { files, changedFiles } = meta.pull;
  const findingsByPath = usePinnedFindings();

  return (
    <section
      className="grid grid-cols-1 content-start gap-5"
      aria-labelledby="diff-title"
    >
      <h2 id="diff-title" className="text-2xl">
        The diff
      </h2>
      {changedFiles > files.length ? (
        <p>
          This pull request changes {formatCount(changedFiles, "file")}. The
          first {files.length} are shown and reviewed.
        </p>
      ) : null}
      {files.map((file, index) => (
        <FileDiff
          key={file.path}
          id={getFileAnchor(index)}
          file={file}
          findings={findingsByPath.get(file.path)}
        />
      ))}
    </section>
  );
};
