"use client";

import { getFindings, useReview } from "@/features/run-review";
import { getFileAnchor } from "@/entities/pull";
import { REVIEWER_IDS } from "@/entities/reviewer";
import { cx } from "@/shared/lib";

import { useChosenFile } from "../model/use-chosen-file";
import { useMiddleFile } from "../model/use-middle-file";
import { useRevealedLink } from "../model/use-revealed-link";
import { FileLink } from "./file-link";

/**
 * Every file with its own small table: a seat fills when it is opened. The file
 * that fills the screen is marked.
 */
export const FileList = () => {
  const { state, meta } = useReview();
  const { review } = state;
  const { files } = meta.pull;
  const middle = useMiddleFile(files);
  const [chosen, choose] = useChosenFile();
  const current = chosen ?? middle;
  const list = useRevealedLink(current);
  const findingsByPath = Map.groupBy(getFindings(review), ({ path }) => path);

  return (
    <nav
      ref={list}
      className={cx(
        "grid content-start gap-1.5",
        "lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:self-start",
        // Room for the focus ring and the hover color of the links, which
        // reach past the text.
        "lg:-mx-2.5 lg:overflow-y-auto lg:px-2.5",
        "motion-safe:scroll-smooth",
      )}
      aria-labelledby="files-title"
    >
      <h2 id="files-title" className="text-2xl">
        Files
      </h2>
      <p className="text-md text-ink-soft">
        A seat fills when its reviewer opens the file.
      </p>
      <ol className="-mx-2.5 mt-2 grid gap-0.5">
        {files.map(({ path }, index) => {
          const anchor = getFileAnchor(index);

          return (
            <li key={path}>
              <FileLink
                anchor={anchor}
                path={path}
                openedBy={REVIEWER_IDS.filter((id) =>
                  review[id].read.includes(path),
                )}
                findingCount={findingsByPath.get(path)?.length ?? 0}
                isCurrent={anchor === current}
                onChoose={() => choose(anchor)}
              />
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
