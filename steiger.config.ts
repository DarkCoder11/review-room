import fsd from "@feature-sliced/steiger-plugin";
import { defineConfig } from "steiger";

export default defineConfig([
  ...fsd.configs.recommended,
  {
    // It asks to merge every slice that one page uses. Kept apart, the large
    // blocks of the review page stay small enough to find your way in.
    rules: { "fsd/insignificant-slice": "off" },
  },
]);
