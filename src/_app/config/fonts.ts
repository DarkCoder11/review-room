import {
  Atkinson_Hyperlegible_Mono,
  Funnel_Display,
  Funnel_Sans,
} from "next/font/google";

export const displayFont = Funnel_Display({
  subsets: ["latin"],
  variable: "--font-funnel-display",
});

export const sansFont = Funnel_Sans({
  subsets: ["latin"],
  variable: "--font-funnel-sans",
});

// Drawn to keep look-alike characters apart, such as 0 and O or l and 1, which
// is what reading a diff needs. Next has no metrics for it, so globals.css sizes
// its fallback and nothing moves when it loads.
export const monoFont = Atkinson_Hyperlegible_Mono({
  subsets: ["latin"],
  variable: "--font-atkinson",
  adjustFontFallback: false,
  preload: false,
});
