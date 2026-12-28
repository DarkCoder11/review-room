import type { ReviewerStatus } from "@/features/run-review";
import type { ChairPlace } from "@/entities/reviewer";

export const CHAIR_PLACES: Record<ReviewerStatus, ChairPlace> = {
  idle: "standing",
  running: "seated",
  waiting: "seated",
  finished: "seated",
  stopped: "seated",
  failed: "standing",
};
