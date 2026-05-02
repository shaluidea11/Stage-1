"use client";

import React from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Button,
} from "@mui/material";
import { usePathname, useRouter } from "next/navigation";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";

const NAV_ITEMS = [
  { label: "All", path: "/" },
  { label: "Priority", path: "/priority" },
];

export default function NavBar() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <AppBar position="sticky">
      <Toolbar
        sx={{
          maxWidth: 960,
          width: "100%",
          mx: "auto",
          px: { xs: 2, sm: 3 },
          minHeight: { xs: 56 },
        }}
      >
        <NotificationsNoneIcon
          sx={{ mr: 1.5, color: "primary.main", fontSize: 22 }}
        />
        <Typography
          variant="h6"
          sx={{
            fontWeight: 600,
            fontSize: "0.9375rem",
            mr: 4,
            color: "text.primary",
          }}
        >
          Notifications
        </Typography>

        <Box sx={{ display: "flex", gap: 0.5 }}>
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.path;
            return (
              <Button
                key={item.path}
                onClick={() => router.push(item.path)}
                size="small"
                sx={{
                  textTransform: "none",
                  fontWeight: active ? 600 : 400,
                  fontSize: "0.8125rem",
                  color: active ? "primary.main" : "text.secondary",
                  backgroundColor: active
                    ? "rgba(91, 141, 239, 0.08)"
                    : "transparent",
                  borderRadius: 1.5,
                  px: 1.5,
                  minWidth: "auto",
                  "&:hover": {
                    backgroundColor: active
                      ? "rgba(91, 141, 239, 0.12)"
                      : "rgba(255, 255, 255, 0.04)",
                  },
                }}
              >
                {item.label}
              </Button>
            );
          })}
        </Box>
      </Toolbar>
    </AppBar>
  );
}
