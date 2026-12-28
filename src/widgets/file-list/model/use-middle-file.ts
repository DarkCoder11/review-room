import { useEffect, useState } from "react";

import { getFileAnchor, type PullFile } from "@/entities/pull";

/** Shrinks the screen to a line across its middle. */
const MIDDLE_LINE = "-50% 0px";

const isBelowMiddle = (element: Element): boolean =>
  element.getBoundingClientRect().top > window.innerHeight / 2;

/**
 * The anchor of the file across the middle of the screen, which is the one that
 * fills most of it. Between two files the last one stays, and above the diff it
 * is the first file. The browser reports only a file that meets or leaves the
 * line, so scrolling inside one is free.
 */
export const useMiddleFile = (files: readonly PullFile[]): string => {
  const [anchor, setAnchor] = useState(getFileAnchor(0));

  useEffect(() => {
    const firstFile = document.getElementById(getFileAnchor(0));
    const observer = new IntersectionObserver(
      (sightings) => {
        const met = sightings.find(({ isIntersecting }) => isIntersecting);

        if (met) {
          setAnchor(met.target.id);
        } else if (firstFile && isBelowMiddle(firstFile)) {
          setAnchor(firstFile.id);
        }
      },
      { rootMargin: MIDDLE_LINE },
    );

    for (const index of files.keys()) {
      const file = document.getElementById(getFileAnchor(index));

      if (file) {
        observer.observe(file);
      }
    }

    return () => observer.disconnect();
  }, [files]);

  return anchor;
};
