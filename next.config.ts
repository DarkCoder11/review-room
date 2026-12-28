import type { NextConfig } from "next";

import { SECURITY_HEADERS } from "./security-headers";

const config: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"] } },
  },
  headers: async () => [
    {
      source: "/:path*",
      headers: SECURITY_HEADERS,
    },
  ],
  // The project keeps its own rules in CLAUDE.md, so `next dev` writes no AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
