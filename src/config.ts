/**
 * Shared configuration for the Stage-1 project.
 *
 * ⚠️  Replace YOUR_API_KEY_HERE with your actual evaluation-service token.
 */

export const CONFIG = {
  /** Base URL for the evaluation service */
  BASE_URL: "http://20.207.122.201/evaluation-service",

  /** Authorization header value */
  AUTH_TOKEN: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJzbDcxMTJAc3JtaXN0LmVkdS5pbiIsImV4cCI6MTc3NzcwMzQ0MiwiaWF0IjoxNzc3NzAyNTQyLCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiMzVhZWVjZDgtMzQ5Yi00YzFmLWI1N2UtNTA1NGU3Yjc2ODBkIiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoic2hhbHUiLCJzdWIiOiIwYzZiYWE0MC0wZjNiLTRiNzAtOWZiNy1lMGZkM2FlNWQ0NDEifSwiZW1haWwiOiJzbDcxMTJAc3JtaXN0LmVkdS5pbiIsIm5hbWUiOiJzaGFsdSIsInJvbGxObyI6InJhMjMxMTAwMzA1MDAzNyIsImFjY2Vzc0NvZGUiOiJRa2JweEgiLCJjbGllbnRJRCI6IjBjNmJhYTQwLTBmM2ItNGI3MC05ZmI3LWUwZmQzYWU1ZDQ0MSIsImNsaWVudFNlY3JldCI6ImtyV2dIY1prZGJqQVN6anIifQ.Vb8xH0LtX-bbw7P936pnRS3CXRqzs5BGeC_q02RmwWU",

  /** Endpoints */
  ENDPOINTS: {
    NOTIFICATIONS: "/notifications",
    LOGS: "/logs",
  },
} as const;
