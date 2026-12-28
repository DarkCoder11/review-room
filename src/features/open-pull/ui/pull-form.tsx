"use client";

import { useRouter } from "next/navigation";
import { type SubmitEvent, useRef, useState, useTransition } from "react";

import { getPullPath, parsePullLink } from "@/entities/pull";
import { cx } from "@/shared/lib";
import { Button } from "@/shared/ui";

import { ERROR_TEXT, HELP_TEXT } from "../config/texts";

interface PullFormProps {
  className?: string;
}

export const PullForm = ({ className }: PullFormProps) => {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [isInvalid, setIsInvalid] = useState(false);
  const [isOpening, startTransition] = useTransition();

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ref = parsePullLink(input.current?.value ?? "");
    setIsInvalid(ref === null);

    if (ref) {
      startTransition(() => router.push(getPullPath(ref)));
    } else {
      input.current?.focus();
    }
  };

  return (
    <form
      className={cx("grid w-full max-w-208 gap-2", className)}
      onSubmit={handleSubmit}
      noValidate
    >
      <label htmlFor="pull-link" className="font-bold">
        Link to a public pull request
      </label>
      <div className="grid gap-2.5 sm:grid-cols-[1fr_auto]">
        <input
          ref={input}
          className={cx(
            "min-h-14 w-full min-w-0 rounded-2xl border-2 px-4 py-3",
            "border-ink-soft bg-black/22 text-ink placeholder:text-ink-soft",
            "transition-[border-color]",
            "hover:border-ink aria-invalid:border-ink",
          )}
          id="pull-link"
          name="link"
          type="url"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="github.com/owner/repo/pull/12"
          aria-invalid={isInvalid}
          aria-describedby="pull-link-help"
        />
        <Button type="submit" className="sm:min-w-58" disabled={isOpening}>
          {isOpening ? "Opening…" : "Open the pull request"}
        </Button>
      </div>
      <p
        id="pull-link-help"
        className={cx(
          "min-h-[3.1em] text-md sm:min-h-[1.55em]",
          isInvalid ? "font-bold" : "text-ink-soft",
        )}
        role="status"
      >
        {isInvalid ? ERROR_TEXT : HELP_TEXT}
      </p>
    </form>
  );
};
