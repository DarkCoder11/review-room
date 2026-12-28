import { type RefObject, useEffect, useRef } from "react";

import { revealInList } from "../lib/reveal-in-list";

/** Keeps the link to an anchor visible in a list that scrolls by itself. */
export const useRevealedLink = (
  anchor: string,
): RefObject<HTMLElement | null> => {
  const list = useRef<HTMLElement>(null);

  useEffect(() => {
    const link = list.current?.querySelector(`a[href="#${anchor}"]`);

    if (list.current && link) {
      revealInList(list.current, link);
    }
  }, [anchor]);

  return list;
};
