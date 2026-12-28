import type { ReactNode } from "react";

interface ReviewerNoteProps {
  children: ReactNode;
}

export const ReviewerNote = ({ children }: ReviewerNoteProps) => (
  <p className="text-md leading-normal text-ink-soft">{children}</p>
);
