export const HTTP_STATUS = {
  forbidden: 403,
  notFound: 404,
  methodNotAllowed: 405,
  tooManyRequests: 429,
} as const;

export const HTTP_HEADER = {
  /**
   * The visitor's address. Vercel sets it on every request and replaces what a
   * visitor sends. Behind another host, check that its proxy does the same.
   */
  clientAddress: "x-real-ip",
  allow: "allow",
  authorization: "authorization",
  retryAfter: "retry-after",
} as const;
