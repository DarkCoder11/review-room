import Link from "next/link";

import { REVIEWER_IDS, TableGlyph } from "@/entities/reviewer";
import { APP_NAME } from "@/shared/config";
import { cx } from "@/shared/lib";

export const SiteHeader = () => (
  <header className="px-gutter py-5">
    <Link
      href="/"
      className={cx(
        "inline-flex min-h-11 items-center gap-2.5 no-underline",
        "font-display text-lg leading-none font-bold tracking-tight",
      )}
      translate="no"
    >
      <TableGlyph size={34} seated={REVIEWER_IDS} />
      {APP_NAME}
    </Link>
  </header>
);
