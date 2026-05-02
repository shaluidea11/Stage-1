/**
 * API layer for fetching notifications.
 * Routes through our own Next.js API proxy to avoid CORS.
 */

import { Log } from "@/lib/logger";

// ── Types ────────────────────────────────────────────────────────────

export interface Notification {
  ID: string;
  Type: string;
  Message: string;
  Timestamp: string;
  [key: string]: unknown;
}

export interface FetchParams {
  limit?: number;
  page?: number;
  notification_type?: "Event" | "Result" | "Placement";
}

// ── Fetch (via local proxy) ──────────────────────────────────────────

export async function fetchNotifications(
  params?: FetchParams
): Promise<Notification[]> {
  await Log("frontend", "info", "api", "Initiating fetch for notifications");

  const query = new URLSearchParams();
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.page) query.set("page", String(params.page));
  if (params?.notification_type)
    query.set("notification_type", params.notification_type);

  const url = query.toString()
    ? `/api/notifications?${query.toString()}`
    : "/api/notifications";

  try {
    const response = await fetch(url);

    if (!response.ok) {
      await Log(
        "frontend",
        "error",
        "api",
        `Fetch failed: ${response.status} ${response.statusText}`
      );
      throw new Error(`HTTP ${response.status}`);
    }

    const data: unknown = await response.json();

    let notifications: Notification[];
    if (Array.isArray(data)) {
      notifications = data;
    } else if (data && typeof data === "object") {
      const obj = data as Record<string, unknown>;
      notifications = (obj.notifications ?? obj.data ?? []) as Notification[];
    } else {
      notifications = [];
    }

    await Log(
      "frontend",
      "info",
      "api",
      `Fetch successful — ${notifications.length} notifications received`
    );

    return notifications;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    await Log("frontend", "error", "api", `Fetch error: ${msg}`);
    throw err;
  }
}
