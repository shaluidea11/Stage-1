/**
 * Reusable Logging Middleware for Campus Notifications Frontend
 *
 * Exposes a single function Log(stack, level, package, message) that
 * POSTs structured log entries to the evaluation-service API.
 *
 * This module replaces ALL console.log usage across the project.
 */

import { CONFIG } from "../config";

// ── Types ──────────────────────────────────────────────────────────────────────

type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";

type LogPackage =
  | "api"
  | "component"
  | "hook"
  | "page"
  | "state"
  | "style"
  | "auth"
  | "config"
  | "middleware"
  | "utils";

type LogStack = "frontend";

interface LogPayload {
  stack: LogStack;
  level: LogLevel;
  package: LogPackage;
  message: string;
}

// ── Constants ──────────────────────────────────────────────────────────────────

const LOG_ENDPOINT = `${CONFIG.BASE_URL}${CONFIG.ENDPOINTS.LOGS}`;
const AUTH_HEADER = CONFIG.AUTH_TOKEN;

const VALID_LEVELS: ReadonlySet<string> = new Set<LogLevel>([
  "debug",
  "info",
  "warn",
  "error",
  "fatal",
]);

const VALID_PACKAGES: ReadonlySet<string> = new Set<LogPackage>([
  "api",
  "component",
  "hook",
  "page",
  "state",
  "style",
  "auth",
  "config",
  "middleware",
  "utils",
]);

// ── Validation ─────────────────────────────────────────────────────────────────

function validate(
  stack: string,
  level: string,
  pkg: string,
  message: string
): void {
  if (stack !== "frontend") {
    throw new Error(
      `Invalid stack "${stack}". Only "frontend" is allowed.`
    );
  }
  if (!VALID_LEVELS.has(level)) {
    throw new Error(
      `Invalid level "${level}". Allowed: ${[...VALID_LEVELS].join(", ")}`
    );
  }
  if (!VALID_PACKAGES.has(pkg)) {
    throw new Error(
      `Invalid package "${pkg}". Allowed: ${[...VALID_PACKAGES].join(", ")}`
    );
  }
  if (!message || message.trim().length === 0) {
    throw new Error("Log message must not be empty.");
  }
}

// ── Core Log Function ──────────────────────────────────────────────────────────

/**
 * Posts a structured log entry to the evaluation-service.
 *
 * @param stack   - Always "frontend" for this project
 * @param level   - One of: debug | info | warn | error | fatal
 * @param pkg     - Package area (e.g. "api", "page", "utils")
 * @param message - Human-readable log message
 */
export async function Log(
  stack: LogStack,
  level: LogLevel,
  pkg: LogPackage,
  message: string
): Promise<void> {
  // Enforce lowercase
  const normStack = stack.toLowerCase() as LogStack;
  const normLevel = level.toLowerCase() as LogLevel;
  const normPkg = pkg.toLowerCase() as LogPackage;

  validate(normStack, normLevel, normPkg, message);

  const payload: LogPayload = {
    stack: normStack,
    level: normLevel,
    package: normPkg,
    message,
  };

  try {
    const response = await fetch(LOG_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: AUTH_HEADER,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      // Silently handle — we never fall back to console.log
      process.stderr.write(
        `[LogMiddleware] POST failed: ${response.status} ${response.statusText}\n`
      );
    }
  } catch (err: unknown) {
    // Network error — write to stderr (not console.log)
    const msg = err instanceof Error ? err.message : String(err);
    process.stderr.write(`[LogMiddleware] Network error: ${msg}\n`);
  }
}
