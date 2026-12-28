import { cx } from "@/shared/lib";

/** Lets a keyboard user jump over the header. It shows only on focus. */
export const SkipLink = () => (
  <a
    className={cx(
      "absolute top-0 left-gutter z-1 -translate-y-[110%]",
      "bg-ink px-4 py-3 text-floor focus:translate-y-0",
    )}
    href="#main"
  >
    Skip to the content
  </a>
);
