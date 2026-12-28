const MINUTE_SECONDS = 60;

/** Minutes and seconds, such as "2:05". */
export const formatDuration = (seconds: number): string => {
  const minutes = Math.floor(seconds / MINUTE_SECONDS);
  const rest = String(seconds % MINUTE_SECONDS).padStart(2, "0");

  return `${minutes}:${rest}`;
};
