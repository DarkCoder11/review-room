import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": `${import.meta.dirname}/src`,
      // Throws outside a server build, which the tests are not.
      "server-only": "next/dist/compiled/server-only/empty.js",
    },
  },
  test: {
    setupFiles: "tests/support/setup.ts",
    coverage: {
      include: ["src/**"],
      reporter: ["text"],
      thresholds: {
        statements: 95,
        branches: 90,
        functions: 95,
        lines: 95,
      },
    },
  },
});
