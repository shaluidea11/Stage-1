/**
 * Shared configuration for the Stage-1 project.
 *
 * ⚠️  Replace YOUR_API_KEY_HERE with your actual evaluation-service token.
 */

export const CONFIG = {
  /** Base URL for the evaluation service */
  BASE_URL: "http://20.207.122.201/evaluation-service",

  /** Authorization header value — replace with your real token */
  AUTH_TOKEN: "YOUR_API_KEY_HERE",

  /** Endpoints */
  ENDPOINTS: {
    NOTIFICATIONS: "/notifications",
    LOGS: "/logs",
  },
} as const;
