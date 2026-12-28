import type { ComponentProps } from "react";

import { BUTTON_VARIANTS } from "@/shared/config";
import { cx } from "@/shared/lib";

interface ButtonProps extends ComponentProps<"button"> {
  type: "button" | "submit";
  variant?: keyof typeof BUTTON_VARIANTS;
}

export const Button = ({
  type,
  variant = "solid",
  className,
  ...props
}: ButtonProps) => (
  <button
    {...props}
    type={type}
    className={cx(
      "min-h-14 rounded-2xl border-2 border-ink px-5 py-3 font-bold sm:px-7",
      "cursor-pointer disabled:cursor-default",
      BUTTON_VARIANTS[variant],
      className,
    )}
  />
);
