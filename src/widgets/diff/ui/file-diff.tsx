import { memo } from "react";

import type { PullFile } from "@/entities/pull";
import { cx } from "@/shared/lib";

import type { PinnedFinding } from "../lib/pin-findings";
import { DiffTable } from "./diff-table";
import { FileHeader } from "./file-header";

interface FileDiffProps {
  id: string;
  file: PullFile;
  findings: readonly PinnedFinding[] | undefined;
}

/**
 * The browser skips the layout of a file that is out of view, which keeps a
 * very large diff quick on a phone. Only where it also holds the scroll
 * position, so that nothing jumps when a skipped file gets its real height, and
 * only until a link on the page is used: a smooth scroll needs real heights to
 * end in the right place.
 */
const FileDiffView = ({ id, file, findings = [] }: FileDiffProps) => {
  const titleId = `${id}-title`;

  return (
    <article
      id={id}
      className={cx(
        "scroll-mt-4 overflow-clip rounded-[1.25rem] bg-sheet pb-3",
        "supports-[overflow-anchor:auto]:[content-visibility:auto]",
        "[contain-intrinsic-size:auto_40rem]",
        "[html:has(:target)_&]:[content-visibility:visible]",
      )}
      aria-labelledby={titleId}
    >
      <FileHeader titleId={titleId} file={file} />
      {file.patch ? (
        <DiffTable patch={file.patch} findings={findings} />
      ) : (
        <p className="px-5 pt-4 pb-2 text-ink-soft">
          There is no text diff to show for this file, so no reviewer reads it.
        </p>
      )}
    </article>
  );
};

/** One file of the diff. One without findings draws only once. */
export const FileDiff = memo(FileDiffView);
