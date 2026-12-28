import Link from "next/link";

import { cx } from "@/shared/lib";

import { EXAMPLES } from "../config/content";

export const ExampleLinks = () => (
  <p
    className={cx(
      "mt-4 flex flex-wrap justify-center gap-x-1.5 gap-y-1",
      "text-md text-ink-soft",
    )}
  >
    No link at hand? Open{" "}
    {EXAMPLES.map(({ href, label }, index) => (
      <span key={href}>
        {index > 0 ? "or " : ""}
        <Link className="text-ink" href={href} prefetch={false} translate="no">
          {label}
        </Link>
      </span>
    ))}
  </p>
);
