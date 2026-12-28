import type { Severity } from "../model/finding";

export const SEVERITY_TEXTS: Record<Severity, string> = {
  high: "High severity",
  medium: "Medium severity",
  low: "Low severity",
};

export const SEVERITY_STYLES: Record<Severity, string> = {
  high: "border-ink bg-ink text-sheet",
  medium: "border-edge",
  low: "border-edge",
};
