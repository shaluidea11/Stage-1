"use client";

import { createTheme } from "@mui/material/styles";

/**
 * Custom MUI theme.
 * Dark, muted palette — feels like something a dev would actually ship.
 * No neon gradients, no glassmorphism. Just solid, readable, functional.
 */
const theme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#5b8def",
      light: "#89b4f8",
      dark: "#3a6bc5",
    },
    secondary: {
      main: "#9ca3af",
      light: "#d1d5db",
      dark: "#6b7280",
    },
    background: {
      default: "#111318",
      paper: "#1a1d24",
    },
    text: {
      primary: "#e5e7eb",
      secondary: "#9ca3af",
    },
    error: {
      main: "#ef4444",
    },
    warning: {
      main: "#f59e0b",
    },
    success: {
      main: "#22c55e",
    },
    divider: "rgba(255, 255, 255, 0.06)",
  },
  typography: {
    fontFamily:
      '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    h4: {
      fontWeight: 600,
      fontSize: "1.5rem",
      letterSpacing: "-0.01em",
    },
    h5: {
      fontWeight: 600,
      fontSize: "1.25rem",
      letterSpacing: "-0.01em",
    },
    h6: {
      fontWeight: 600,
      fontSize: "1rem",
    },
    body1: {
      fontSize: "0.9375rem",
      lineHeight: 1.6,
    },
    body2: {
      fontSize: "0.8125rem",
      lineHeight: 1.5,
    },
    caption: {
      fontSize: "0.75rem",
      color: "#6b7280",
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          scrollbarWidth: "thin",
          scrollbarColor: "#374151 transparent",
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: "#111318",
          borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
          boxShadow: "none",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: "#1a1d24",
          border: "1px solid rgba(255, 255, 255, 0.06)",
          boxShadow: "none",
          transition: "border-color 0.15s ease",
          "&:hover": {
            borderColor: "rgba(255, 255, 255, 0.12)",
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
          fontSize: "0.75rem",
          height: 24,
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 500,
          fontSize: "0.8125rem",
          borderColor: "rgba(255, 255, 255, 0.1)",
          color: "#9ca3af",
          "&.Mui-selected": {
            backgroundColor: "rgba(91, 141, 239, 0.12)",
            color: "#5b8def",
            borderColor: "rgba(91, 141, 239, 0.3)",
            "&:hover": {
              backgroundColor: "rgba(91, 141, 239, 0.18)",
            },
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          fontSize: "0.875rem",
        },
      },
    },
    MuiSkeleton: {
      styleOverrides: {
        root: {
          backgroundColor: "rgba(255, 255, 255, 0.04)",
        },
      },
    },
  },
});

export default theme;
