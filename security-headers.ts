import { LOCAL_CONNECT_SOURCES } from "@tensorpass/aiconnect/local-connection";

const isDevelopment = process.env.NODE_ENV === "development";

/** Where a visitor's AI account is reached from this page. */
const ACCOUNT_SOURCES = [
  "https://plan.tensorpass.app",
  "https://openrouter.ai",
  ...LOCAL_CONNECT_SOURCES,
];

/**
 * What the page may load and whom it may talk to. The SDK keeps a visitor's
 * sign in inside the browser, so no foreign script may run here and nothing may
 * be sent to another address.
 *
 * Next writes inline scripts into its static pages, and React uses eval while
 * developing.
 */
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self' ${ACCOUNT_SOURCES.join(" ")}`,
  "form-action 'self'",
  "base-uri 'none'",
  "object-src 'none'",
  // Another site could frame the page and trick a visitor into a review.
  "frame-ancestors 'none'",
].join("; ");

export const SECURITY_HEADERS = [
  {
    key: "Content-Security-Policy",
    value: CONTENT_SECURITY_POLICY,
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];
