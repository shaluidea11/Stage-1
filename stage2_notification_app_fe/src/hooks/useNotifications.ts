"use client";

import { useState, useEffect, useCallback } from "react";
import { fetchNotifications, Notification } from "@/api/notifications";
import { Log } from "@/lib/logger";

interface UseNotificationsOptions {
  typeFilter?: "Event" | "Result" | "Placement" | null;
}

export function useNotifications(options?: UseNotificationsOptions) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const typeFilter = options?.typeFilter ?? null;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchNotifications();

      // Client-side type filter
      const filtered = typeFilter
        ? data.filter(
            (n) => n.Type.toLowerCase() === typeFilter.toLowerCase()
          )
        : data;

      setNotifications(filtered);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
      await Log("frontend", "error", "hook", `useNotifications error: ${msg}`);
    } finally {
      setLoading(false);
    }
  }, [typeFilter]);

  useEffect(() => {
    load();
  }, [load]);

  return { notifications, loading, error, refetch: load };
}
