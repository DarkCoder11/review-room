import type { ReactNode } from "react";

import { cx } from "@/shared/lib";

interface CodeProps {
  children: ReactNode;
}

/**
 * Code inside a sentence. Its tint comes from the color of the text around it,
 * so that it stands out on the table and on a sheet, in light and dark. Code
 * that wraps keeps its shape on both lines.
 */
export const Code = ({ children }: CodeProps) => (
  <code
    className={cx(
      "box-decoration-clone rounded-[0.35em] bg-ink/13 px-[0.35em] py-[0.1em]",
      "font-mono text-[0.9em] leading-[normal] font-bold tracking-normal text-ink",
    )}
    translate="no"
  >
    {children}
  </code>
);
