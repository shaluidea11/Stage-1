/**
 * Logging Middleware — Browser-compatible
 *
 * Same Log(stack, level, package, message) signature as Stage 1.
 * POSTs through our local /api/logs proxy to avoid CORS.
 * Replaces ALL console.log usage.
 */

// ── Types ────────────────────────────────────────────────────────────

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

// ── Constants ────────────────────────────────────────────────────────

const LOG_ENDPOINT = "/api/logs";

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

// ── Validation ───────────────────────────────────────────────────────

function validate(
  stack: string,
  level: string,
  pkg: string,
  message: string
): void {
  if (stack !== "frontend") {
    throw new Error(`Invalid stack "${stack}". Only "frontend" is allowed.`);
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

// ── Core ─────────────────────────────────────────────────────────────

/**
 * Posts a structured log entry via our local proxy.
 * Fire-and-forget — failures silently swallowed.
 */
export async function Log(
  stack: LogStack,
  level: LogLevel,
  pkg: LogPackage,
  message: string
): Promise<void> {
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
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      // Silently swallow — no console.log
    }
  } catch {
    // Network error — swallow silently
  }
}
