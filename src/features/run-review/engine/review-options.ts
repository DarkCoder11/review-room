import type { ProviderSession, ToolSource } from "@tensorpass/aiconnect";

import type { Pull } from "@/entities/pull";
import type { ReviewerId } from "@/entities/reviewer";

import type { ReviewListener } from "../model/events";
import type { LiveTexts } from "../model/live-text";

export interface ReviewOptions {
  /** The visitor's own AI account. */
  session: ProviderSession;
  /** The read-only tools of the pull request. */
  tools: ToolSource;
  pull: Pick<Pull, "files">;
  reviewers: readonly ReviewerId[];
  signal: AbortSignal;
  onEvent: ReviewListener;
  /** Where the words of each model go while it writes them. */
  liveTexts: LiveTexts;
  /** The pause before asking a busy account again. Tests make it short. */
  waitMs?: number;
}
