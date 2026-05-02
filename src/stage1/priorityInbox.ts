/**
 * Priority Inbox — Stage 1
 *
 * Fetches notifications from the evaluation-service API, scores each by
 * type-weight and recency, then returns the top 10 highest-priority items.
 *
 * All logging goes through the custom Log() middleware — no console.log.
 */

import { Log } from "../logger";
import { CONFIG } from "../config";

// ── Types ──────────────────────────────────────────────────────────────────────

interface RawNotification {
  id: string;
  type: string;
  message: string;
  timestamp: string;
  [key: string]: unknown; // tolerate extra fields
}

interface ScoredNotification {
  id: string;
  type: string;
  message: string;
  timestamp: string;
  score: number;
}

// ── Constants ──────────────────────────────────────────────────────────────────

const API_URL = `${CONFIG.BASE_URL}${CONFIG.ENDPOINTS.NOTIFICATIONS}`;
const AUTH_HEADER = CONFIG.AUTH_TOKEN;

const TYPE_WEIGHTS: Record<string, number> = {
  placement: 3,
  result: 2,
  event: 1,
};

const TYPE_WEIGHT_FACTOR = 0.6;
const RECENCY_FACTOR = 0.4;
const TOP_N = 10;

// ── Min-Heap (size-bounded) ────────────────────────────────────────────────────

/**
 * A min-heap bounded to `maxSize` elements.
 * Keeps the top-N highest-scored items efficiently in O(n log k) time
 * where k = TOP_N. This allows streaming / live-update scenarios
 * without re-sorting the entire list.
 */
class BoundedMinHeap {
  private heap: ScoredNotification[] = [];
  constructor(private maxSize: number) {}

  private parent(i: number): number {
    return Math.floor((i - 1) / 2);
  }
  private left(i: number): number {
    return 2 * i + 1;
  }
  private right(i: number): number {
    return 2 * i + 2;
  }

  private swap(i: number, j: number): void {
    [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
  }

  private siftUp(i: number): void {
    while (i > 0 && this.heap[this.parent(i)].score > this.heap[i].score) {
      this.swap(i, this.parent(i));
      i = this.parent(i);
    }
  }

  private siftDown(i: number): void {
    const n = this.heap.length;
    let smallest = i;
    const l = this.left(i);
    const r = this.right(i);
    if (l < n && this.heap[l].score < this.heap[smallest].score) smallest = l;
    if (r < n && this.heap[r].score < this.heap[smallest].score) smallest = r;
    if (smallest !== i) {
      this.swap(i, smallest);
      this.siftDown(smallest);
    }
  }

  /** Insert a notification, evicting the smallest if heap is full. */
  push(item: ScoredNotification): void {
    if (this.heap.length < this.maxSize) {
      this.heap.push(item);
      this.siftUp(this.heap.length - 1);
    } else if (item.score > this.heap[0].score) {
      this.heap[0] = item;
      this.siftDown(0);
    }
  }

  /** Drain the heap into a sorted array (descending by score). */
  drainSorted(): ScoredNotification[] {
    return [...this.heap].sort((a, b) => b.score - a.score);
  }
}

// ── Fetch ──────────────────────────────────────────────────────────────────────

async function fetchNotifications(): Promise<RawNotification[]> {
  await Log("frontend", "info", "api", "Initiating fetch for notifications");

  try {
    const response = await fetch(API_URL, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: AUTH_HEADER,
      },
    });

    if (!response.ok) {
      await Log(
        "frontend",
        "error",
        "api",
        `Fetch failed with status ${response.status} ${response.statusText}`
      );
      throw new Error(`HTTP ${response.status}`);
    }

    const data: any = await response.json();

    // The response may be an array directly or nested under a key
    const notifications: RawNotification[] = Array.isArray(data)
      ? data
      : data.notifications ?? data.data ?? [];

    await Log(
      "frontend",
      "info",
      "api",
      `Fetch successful — received ${notifications.length} notifications`
    );

    return notifications;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    await Log("frontend", "error", "api", `Fetch error: ${msg}`);
    throw err;
  }
}

// ── Scoring ────────────────────────────────────────────────────────────────────

function scoreNotifications(
  notifications: RawNotification[]
): ScoredNotification[] {
  if (notifications.length === 0) return [];

  // Parse all timestamps to epoch-ms
  const timestamps = notifications.map((n) => new Date(n.timestamp).getTime());
  const minTs = Math.min(...timestamps);
  const maxTs = Math.max(...timestamps);
  const tsRange = maxTs - minTs || 1; // avoid division by zero

  return notifications.map((n, i) => {
    // Type weight (default to 1 if type is unknown)
    const typeWeight = TYPE_WEIGHTS[n.type.toLowerCase()] ?? 1;

    // Recency score: normalize to [0, 1] where newest = 1
    const recencyScore = (timestamps[i] - minTs) / tsRange;

    // Final composite score
    const score =
      typeWeight * TYPE_WEIGHT_FACTOR + recencyScore * RECENCY_FACTOR;

    return {
      id: n.id,
      type: n.type,
      message: n.message,
      timestamp: n.timestamp,
      score: parseFloat(score.toFixed(4)),
    };
  });
}

// ── Top-10 Selection (min-heap) ────────────────────────────────────────────────

function selectTopN(scored: ScoredNotification[], n: number): ScoredNotification[] {
  const heap = new BoundedMinHeap(n);
  for (const item of scored) {
    heap.push(item);
  }
  return heap.drainSorted();
}

// ── Output ─────────────────────────────────────────────────────────────────────

function printTopNotifications(top: ScoredNotification[]): void {
  const divider = "═".repeat(110);
  const thinDivider = "─".repeat(110);

  process.stdout.write(`\n${divider}\n`);
  process.stdout.write(
    `  ${"#".padEnd(4)} | ${"ID".padEnd(26)} | ${"Type".padEnd(12)} | ${"Message".padEnd(30)} | ${"Timestamp".padEnd(22)} | Score\n`
  );
  process.stdout.write(`${thinDivider}\n`);

  top.forEach((n, i) => {
    const rank = String(i + 1).padEnd(4);
    const id = n.id.padEnd(26);
    const type = n.type.padEnd(12);
    const msg = n.message.length > 30
      ? n.message.substring(0, 27) + "..."
      : n.message.padEnd(30);
    const ts = n.timestamp.padEnd(22);
    const score = n.score.toFixed(4);

    process.stdout.write(`  ${rank} | ${id} | ${type} | ${msg} | ${ts} | ${score}\n`);
  });

  process.stdout.write(`${divider}\n\n`);
}

// ── Main ───────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  await Log("frontend", "info", "middleware", "Priority Inbox pipeline started");

  // Step 1: Fetch
  const raw = await fetchNotifications();

  if (raw.length === 0) {
    await Log("frontend", "warn", "api", "No notifications received — nothing to score");
    process.stdout.write("No notifications found.\n");
    return;
  }

  // Step 2: Score
  await Log("frontend", "debug", "utils", "Beginning scoring of notifications");
  const scored = scoreNotifications(raw);
  await Log("frontend", "debug", "utils", "Scoring complete, sorting notifications");

  // Step 3: Select top 10 via min-heap
  const top10 = selectTopN(scored, TOP_N);
  await Log(
    "frontend",
    "info",
    "page",
    `Top ${TOP_N} priority notifications selected`
  );

  // Step 4: Output
  await Log("frontend", "info", "page", "Rendering top 10 notifications to stdout");
  printTopNotifications(top10);

  await Log("frontend", "info", "middleware", "Priority Inbox pipeline completed");
}

// ── Entry point ────────────────────────────────────────────────────────────────
main().catch((err) => {
  process.stderr.write(`Fatal: ${err}\n`);
  process.exit(1);
});
