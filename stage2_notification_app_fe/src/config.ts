/**
 * Shared configuration — endpoints, auth, and constants.
 */

export const CONFIG = {
  BASE_URL: "http://20.207.122.201/evaluation-service",

  AUTH_TOKEN:
    "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJzbDcxMTJAc3JtaXN0LmVkdS5pbiIsImV4cCI6MTc3NzcwNjU4MiwiaWF0IjoxNzc3NzA1NjgyLCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiOWQ2MTQ3MzEtMDNjMy00NzlkLWFkMTUtNWI4MmU5NTJhMDhjIiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoic2hhbHUiLCJzdWIiOiIwYzZiYWE0MC0wZjNiLTRiNzAtOWZiNy1lMGZkM2FlNWQ0NDEifSwiZW1haWwiOiJzbDcxMTJAc3JtaXN0LmVkdS5pbiIsIm5hbWUiOiJzaGFsdSIsInJvbGxObyI6InJhMjMxMTAwMzA1MDAzNyIsImFjY2Vzc0NvZGUiOiJRa2JweEgiLCJjbGllbnRJRCI6IjBjNmJhYTQwLTBmM2ItNGI3MC05ZmI3LWUwZmQzYWU1ZDQ0MSIsImNsaWVudFNlY3JldCI6ImtyV2dIY1prZGJqQVN6anIifQ.P5bgvd7Dhd4fGkoqXYANHITEFHeB4qKsPM81fhURAgU",

  ENDPOINTS: {
    NOTIFICATIONS: "/notifications",
    LOGS: "/logs",
  },
} as const;
