import { useEffect, useState } from "react";

type ChosenFile = [anchor: string | null, choose: (anchor: string) => void];

/**
 * The file whose link was used, while the page scrolls to it and for as long as
 * all of it is on screen. The marker goes straight to it, and a short file that
 * never reaches the middle is marked too.
 */
export const useChosenFile = (): ChosenFile => {
  const [anchor, setAnchor] = useState<string | null>(null);

  useEffect(() => {
    const file = anchor ? document.getElementById(anchor) : null;

    if (!file) {
      return;
    }

    const observer = new IntersectionObserver(
      (sightings) => {
        if (sightings.some(({ isIntersecting }) => !isIntersecting)) {
          setAnchor(null);
        }
      },
      { threshold: 1 },
    );
    const watch = () => observer.observe(file);

    // Safari before 26.2 does not tell when a scroll ends.
    if ("onscrollend" in window) {
      document.addEventListener("scrollend", watch, { once: true });
    } else {
      watch();
    }

    return () => {
      document.removeEventListener("scrollend", watch);
      observer.disconnect();
    };
  }, [anchor]);

  return [anchor, setAnchor];
};
