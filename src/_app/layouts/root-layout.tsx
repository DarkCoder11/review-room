import type { ReactNode } from "react";

import { SiteFooter, SiteHeader, SkipLink } from "@/widgets/layout";
import { cx } from "@/shared/lib";

import { displayFont, monoFont, sansFont } from "../config/fonts";
import "../styles/globals.css";

interface RootLayoutProps {
  children: ReactNode;
}

export const RootLayout = ({ children }: RootLayoutProps) => (
  <html
    lang="en"
    // Tells Next to open another page at its top at once.
    data-scroll-behavior="smooth"
    className={cx(
      displayFont.variable,
      sansFont.variable,
      monoFont.variable,
      "scroll-pt-4 bg-floor motion-safe:scroll-smooth",
    )}
  >
    <body
      className={cx(
        "flex min-h-dvh flex-col bg-floor text-ink",
        "font-sans text-body leading-[1.55] wrap-anywhere antialiased",
      )}
    >
      <SkipLink />
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </body>
  </html>
);
