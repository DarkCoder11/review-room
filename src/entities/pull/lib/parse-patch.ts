import type { PatchLine } from "../model/patch";
import { PatchReader } from "./patch-reader";

/**
 * Turns the patch GitHub gives for one file into lines that know their number
 * in the old and in the new file.
 */
export const parsePatch = (patch: string): PatchLine[] => {
  const reader = new PatchReader();

  for (const line of patch.split("\n")) {
    reader.read(line);
  }

  return reader.lines;
};
