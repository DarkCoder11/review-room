import { cx } from "@/shared/lib";

import { STEPS } from "../config/content";

export const ReviewSteps = () => (
  <section className="grid gap-8" aria-labelledby="steps">
    <h2 id="steps" className="text-section tracking-tighter">
      How a review goes
    </h2>
    <ol
      className={cx(
        "grid gap-x-12 gap-y-8 lg:grid-cols-3",
        "[counter-reset:step]",
      )}
    >
      {STEPS.map(({ title, text }) => (
        <li
          key={title}
          className={cx(
            "grid grid-cols-[2.5rem_1fr] gap-x-2 gap-y-1.5",
            "[counter-increment:step] before:content-[counter(step)]",
            "before:font-display before:text-xl before:leading-[1.2]",
            "before:font-bold before:text-ink-soft",
          )}
        >
          <h3 className="text-xl leading-[1.2]">{title}</h3>
          <p className="col-start-2 max-w-[42ch] text-ink-soft">{text}</p>
        </li>
      ))}
    </ol>
  </section>
);
