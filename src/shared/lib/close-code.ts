const BACKTICK = "`";

/**
 * Closes the code at the end of a text that is still being written, so that it
 * is set as code from its first letter and does not change its look later.
 */
export const closeCode = (text: string): string => {
  const isOpen = text.split(BACKTICK).length % 2 === 0;

  if (!isOpen) {
    return text;
  }

  return text.endsWith(BACKTICK) ? text.slice(0, -1) : text + BACKTICK;
};
