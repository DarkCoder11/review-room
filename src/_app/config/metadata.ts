import type { Metadata, Viewport } from "next";

import { APP_NAME } from "@/shared/config";

export const metadata: Metadata = {
  title: {
    default: APP_NAME,
    template: `%s | ${APP_NAME}`,
  },
  description:
    "Paste a public GitHub pull request and watch four AI reviewers read it at once, on your own AI account.",
};

export const viewport: Viewport = {
  themeColor: [
    {
      media: "(prefers-color-scheme: light)",
      color: "#dfe8e1",
    },
    {
      media: "(prefers-color-scheme: dark)",
      color: "#0b1713",
    },
  ],
};
