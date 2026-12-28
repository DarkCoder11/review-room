import { useState } from "react";

interface CopyAttempt {
  text: string;
  worked: boolean;
}

/** Whether the text on the page is the one that was copied last. */
export type CopyStatus = "waiting" | "copied" | "failed";

interface Copy {
  status: CopyStatus;
  copy: () => Promise<void>;
}

/** A browser can refuse to copy, so the visitor has to hear about it. */
const tryToCopy = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);

    return true;
  } catch {
    return false;
  }
};

const getStatus = (last: CopyAttempt | null, text: string): CopyStatus => {
  if (last?.text !== text) {
    return "waiting";
  }

  return last.worked ? "copied" : "failed";
};

/** Copies a text. A text that changed afterwards counts as not copied. */
export const useCopy = (text: string): Copy => {
  const [last, setLast] = useState<CopyAttempt | null>(null);

  const copy = async () =>
    setLast({
      text,
      worked: await tryToCopy(text),
    });

  return {
    status: getStatus(last, text),
    copy,
  };
};
