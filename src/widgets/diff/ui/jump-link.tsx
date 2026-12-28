import type { ReactNode } from "react";

interface JumpLinkProps {
  /** The id of the element on this page to go to. */
  target: string;
  children: ReactNode;
}

export const JumpLink = ({ target, children }: JumpLinkProps) => (
  <a className="scroll-mt-32 py-1" href={`#${target}`}>
    {children}
  </a>
);
