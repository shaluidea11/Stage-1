"use client";

import React, { useState, useEffect } from "react";
import {
  Typography,
  Box,
  Skeleton,
  Alert,
} from "@mui/material";
import { useNotifications } from "@/hooks/useNotifications";
import { useReadState } from "@/hooks/useReadState";
import FilterBar from "@/components/FilterBar";
import NotificationCard from "@/components/NotificationCard";
import { Log } from "@/lib/logger";

type FilterValue = "all" | "Event" | "Result" | "Placement";

export default function AllNotificationsPage() {
  const [filter, setFilter] = useState<FilterValue>("all");
  const typeFilter =
    filter === "all" ? undefined : (filter as "Event" | "Result" | "Placement");

  const { notifications, loading, error } = useNotifications({
    typeFilter: typeFilter ?? null,
  });
  const { isRead, markAsRead } = useReadState();

  // Log page load once
  useEffect(() => {
    Log("frontend", "info", "page", "All notifications page loaded");
  }, []);

  const unreadCount = notifications.filter((n) => !isRead(n.ID)).length;

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ mb: 0.5 }}>
          All Notifications
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {loading
            ? "Loading…"
            : `${notifications.length} notifications${
                unreadCount > 0 ? ` · ${unreadCount} unread` : ""
              }`}
        </Typography>
      </Box>

      {/* Filters */}
      <FilterBar value={filter} onChange={setFilter} />

      {/* Error */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Failed to load notifications: {error}
        </Alert>
      )}

      {/* Loading skeletons */}
      {loading && (
        <Box>
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton
              key={i}
              variant="rounded"
              height={72}
              sx={{ mb: 1, borderRadius: 1 }}
            />
          ))}
        </Box>
      )}

      {/* Notification list */}
      {!loading && !error && notifications.length === 0 && (
        <Box
          sx={{
            textAlign: "center",
            py: 8,
            color: "text.secondary",
          }}
        >
          <Typography variant="body1">No notifications found.</Typography>
          {filter !== "all" && (
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              Try changing the filter.
            </Typography>
          )}
        </Box>
      )}

      {!loading &&
        notifications.map((n) => (
          <NotificationCard
            key={n.ID}
            notification={n}
            isRead={isRead(n.ID)}
            onMarkRead={markAsRead}
          />
        ))}
    </Box>
  );
}
