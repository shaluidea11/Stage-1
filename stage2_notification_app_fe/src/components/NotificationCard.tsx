"use client";

import React from "react";
import {
  Card,
  CardActionArea,
  CardContent,
  Typography,
  Chip,
  Box,
} from "@mui/material";
import { Log } from "@/lib/logger";
import type { Notification } from "@/api/notifications";
import type { ScoredNotification } from "@/hooks/usePriorityInbox";

// ── Type colors — muted, not screaming ───────────────────────────────

const TYPE_CONFIG: Record<
  string,
  { color: string; bg: string; label: string }
> = {
  event: {
    color: "#60a5fa",
    bg: "rgba(96, 165, 250, 0.1)",
    label: "Event",
  },
  result: {
    color: "#a78bfa",
    bg: "rgba(167, 139, 250, 0.1)",
    label: "Result",
  },
  placement: {
    color: "#34d399",
    bg: "rgba(52, 211, 153, 0.1)",
    label: "Placement",
  },
};

function getTypeConfig(type: string) {
  return (
    TYPE_CONFIG[type.toLowerCase()] ?? {
      color: "#9ca3af",
      bg: "rgba(156, 163, 175, 0.1)",
      label: type,
    }
  );
}

function formatTimestamp(ts: string): string {
  try {
    const date = new Date(ts);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    });
  } catch {
    return ts;
  }
}

// ── Component ────────────────────────────────────────────────────────

interface NotificationCardProps {
  notification: Notification | ScoredNotification;
  isRead: boolean;
  onMarkRead: (id: string) => void;
  showScore?: boolean;
}

export default function NotificationCard({
  notification,
  isRead,
  onMarkRead,
  showScore = false,
}: NotificationCardProps) {
  const typeConf = getTypeConfig(notification.Type);
  const score =
    "score" in notification ? (notification as ScoredNotification).score : undefined;

  const handleClick = async () => {
    onMarkRead(notification.ID);
    await Log(
      "frontend",
      "info",
      "state",
      `Notification viewed: ${notification.ID}`
    );
  };

  return (
    <Card
      sx={{
        mb: 1,
        borderLeft: isRead ? "3px solid transparent" : `3px solid ${typeConf.color}`,
        opacity: isRead ? 0.7 : 1,
        transition: "opacity 0.2s ease, border-color 0.2s ease",
      }}
    >
      <CardActionArea onClick={handleClick} disableRipple>
        <CardContent sx={{ py: 1.5, px: 2, "&:last-child": { pb: 1.5 } }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: 2,
            }}
          >
            {/* Left: main content */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  mb: 0.5,
                }}
              >
                {/* Unread dot */}
                {!isRead && (
                  <Box
                    sx={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      backgroundColor: typeConf.color,
                      flexShrink: 0,
                    }}
                  />
                )}

                <Chip
                  label={typeConf.label}
                  size="small"
                  sx={{
                    backgroundColor: typeConf.bg,
                    color: typeConf.color,
                    fontWeight: 500,
                    height: 20,
                    fontSize: "0.6875rem",
                  }}
                />

                <Typography
                  variant="caption"
                  sx={{ color: "text.secondary", ml: "auto", flexShrink: 0 }}
                >
                  {formatTimestamp(notification.Timestamp)}
                </Typography>
              </Box>

              <Typography
                variant="body2"
                sx={{
                  fontWeight: isRead ? 400 : 500,
                  color: isRead ? "text.secondary" : "text.primary",
                  lineHeight: 1.5,
                }}
              >
                {notification.Message}
              </Typography>
            </Box>

            {/* Right: score badge (priority page only) */}
            {showScore && score !== undefined && (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  flexShrink: 0,
                  pt: 0.25,
                }}
              >
                <Typography
                  sx={{
                    fontSize: "0.9375rem",
                    fontWeight: 600,
                    color: "primary.main",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {score.toFixed(2)}
                </Typography>
                <Typography
                  sx={{
                    fontSize: "0.625rem",
                    color: "text.secondary",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                  }}
                >
                  score
                </Typography>
              </Box>
            )}
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
