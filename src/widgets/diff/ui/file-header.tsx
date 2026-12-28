import type { PullFile } from "@/entities/pull";
import { cx } from "@/shared/lib";

import { describeFile } from "../lib/describe-file";
import { LineText } from "./line-text";

interface FileHeaderProps {
  titleId: string;
  file: PullFile;
}

/**
 * The name of the file stays in view while its lines scroll by. On a small or
 * zoomed screen a long path would cover the code, so there it scrolls away.
 */
export const FileHeader = ({ titleId, file }: FileHeaderProps) => (
  <header
    className={cx(
      "top-0 z-1 roomy:sticky",
      "flex flex-wrap justify-between gap-x-6 gap-y-0.5",
      "border-b border-line bg-sheet px-5 py-3.5",
    )}
  >
    <h3
      id={titleId}
      className="font-sans text-base leading-[1.4] tracking-normal text-wrap"
      translate="no"
    >
      <LineText text={file.path} />
    </h3>
    <p className="text-sm leading-[1.6] text-ink-soft">{describeFile(file)}</p>
  </header>
);
