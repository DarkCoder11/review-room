/** A number with its noun, such as "1 file" or "1,200 files". */
export const formatCount = (count: number, noun: string): string => {
  const ending = count === 1 ? "" : "s";

  return `${count.toLocaleString("en")} ${noun}${ending}`;
};
