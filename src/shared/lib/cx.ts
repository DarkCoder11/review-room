type ClassName = string | false | undefined;

/** Joins class names, so that a long list can be split by what it does. */
export const cx = (...classes: ClassName[]): string =>
  classes.filter(Boolean).join(" ");
