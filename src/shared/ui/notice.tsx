import type { ReactNode } from "react";

import { MeetingTable } from "./meeting-table";

interface NoticeProps {
  title: string;
  text: string;
  children?: ReactNode;
}

/** A page that only has something to say, such as a missing pull request. */
export const Notice = ({ title, text, children }: NoticeProps) => (
  <div className="px-gutter pt-[clamp(0.5rem,3vw,2.5rem)]">
    <MeetingTable className="grid min-h-96 content-center justify-items-start gap-5">
      <h1 className="max-w-[18ch] text-notice tracking-tighter">{title}</h1>
      <p className="max-w-[56ch]">{text}</p>
      {children}
    </MeetingTable>
  </div>
);
