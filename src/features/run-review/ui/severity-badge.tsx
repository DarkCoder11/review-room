import { cx } from "@/shared/lib";

import { SEVERITY_STYLES, SEVERITY_TEXTS } from "../config/severity";
import type { Severity } from "../model/finding";

interface SeverityBadgeProps {
  severity: Severity;
}

export const SeverityBadge = ({ severity }: SeverityBadgeProps) => (
  <span
    className={cx(
      "rounded-2xl border px-2.5 py-0.25 text-sm",
      SEVERITY_STYLES[severity],
    )}
  >
    {SEVERITY_TEXTS[severity]}
  </span>
);
