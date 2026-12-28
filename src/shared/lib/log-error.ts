/**
 * The only place that writes to the console. It records the cause of a failure
 * that the visitor sees only as a short text. An error tracker would be called
 * from here.
 */
export const logError = (message: string, error: unknown): void => {
  // biome-ignore lint/suspicious/noConsole: the one logger of the app
  console.error(message, error);
};
