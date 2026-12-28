export const getFileName = (path: string): string =>
  path.slice(path.lastIndexOf("/") + 1);

/** The folder of a file, or nothing for a file at the root. */
export const getFolderName = (path: string): string =>
  path.slice(0, Math.max(0, path.lastIndexOf("/")));
