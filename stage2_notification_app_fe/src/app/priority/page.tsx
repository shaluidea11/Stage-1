"use client";

import React, { useState, useEffect } from "react";
import {
  Typography,
  Box,
  Skeleton,
  Alert,
} from "@mui/material";
import { usePriorityInbox } from "@/hooks/usePriorityInbox";
import { useReadState } from "@/hooks/useReadState";
import FilterBar from "@/components/FilterBar";
import TopNSelector from "@/components/TopNSelector";
import NotificationCard from "@/components/NotificationCard";
import { Log } from "@/lib/logger";

type FilterValue = "all" | "Event" | "Result" | "Placement";

export default function PriorityInboxPage() {
  const [topN, setTopN] = useState(10);
  const [filter, setFilter] = useState<FilterValue>("all");

  const typeFilter =
    filter === "all" ? undefined : (filter as "Event" | "Result" | "Placement");

  const { notifications, loading, error } = usePriorityInbox({
    topN,
    typeFilter: typeFilter ?? null,
  });
  const { isRead, markAsRead } = useReadState();

  // Log page load once
  useEffect(() => {
    Log("frontend", "info", "page", "Priority inbox page loaded");
  }, []);

  const unreadCount = notifications.filter((n) => !isRead(n.ID)).length;

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ mb: 0.5 }}>
          Priority Inbox
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {loading
            ? "Loading…"
            : `Top ${notifications.length} by priority score${
                unreadCount > 0 ? ` · ${unreadCount} unread` : ""
              }`}
        </Typography>
      </Box>

      {/* Controls row */}
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 2,
          mb: 0.5,
        }}
      >
        <FilterBar value={filter} onChange={setFilter} />
        <TopNSelector value={topN} onChange={setTopN} />
      </Box>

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
        notifications.map((n, index) => (
          <Box key={n.ID} sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
            {/* Rank number */}
            <Typography
              sx={{
                fontSize: "0.75rem",
                fontWeight: 500,
                color: "text.secondary",
                minWidth: 20,
                textAlign: "right",
                pt: 1.75,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {index + 1}
            </Typography>

            <Box sx={{ flex: 1 }}>
              <NotificationCard
                notification={n}
                isRead={isRead(n.ID)}
                onMarkRead={markAsRead}
                showScore
              />
            </Box>
          </Box>
        ))}
    </Box>
  );
}
