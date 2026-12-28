import type { LineKind } from "@/entities/pull";

export const LINE_TINTS: Record<LineKind, string> = {
  added: "bg-added",
  removed: "bg-removed",
  context: "",
};
