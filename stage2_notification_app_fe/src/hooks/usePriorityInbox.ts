"use client";

import { useState, useEffect, useCallback } from "react";
import { fetchNotifications, Notification } from "@/api/notifications";
import { Log } from "@/lib/logger";

// ── Scoring types ────────────────────────────────────────────────────

export interface ScoredNotification extends Notification {
  score: number;
}

// ── Constants (same as Stage 1) ──────────────────────────────────────

const TYPE_WEIGHTS: Record<string, number> = {
  placement: 3,
  result: 2,
  event: 1,
};

const TYPE_WEIGHT_FACTOR = 0.6;
const RECENCY_FACTOR = 0.4;

// ── Min-Heap for efficient top-N selection ───────────────────────────

class BoundedMinHeap {
  private heap: ScoredNotification[] = [];
  constructor(private maxSize: number) {}

  private parent(i: number) {
    return Math.floor((i - 1) / 2);
  }
  private left(i: number) {
    return 2 * i + 1;
  }
  private right(i: number) {
    return 2 * i + 2;
  }
  private swap(i: number, j: number) {
    [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
  }

  private siftUp(i: number) {
    while (i > 0 && this.heap[this.parent(i)].score > this.heap[i].score) {
      this.swap(i, this.parent(i));
      i = this.parent(i);
    }
  }

  private siftDown(i: number) {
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

  push(item: ScoredNotification) {
    if (this.heap.length < this.maxSize) {
      this.heap.push(item);
      this.siftUp(this.heap.length - 1);
    } else if (item.score > this.heap[0].score) {
      this.heap[0] = item;
      this.siftDown(0);
    }
  }

  drainSorted(): ScoredNotification[] {
    return [...this.heap].sort((a, b) => b.score - a.score);
  }
}

// ── Scoring ──────────────────────────────────────────────────────────

function scoreNotifications(
  notifications: Notification[]
): ScoredNotification[] {
  if (notifications.length === 0) return [];

  const timestamps = notifications.map((n) => new Date(n.Timestamp).getTime());
  const minTs = Math.min(...timestamps);
  const maxTs = Math.max(...timestamps);
  const tsRange = maxTs - minTs || 1;

  return notifications.map((n, i) => {
    const typeWeight = TYPE_WEIGHTS[n.Type.toLowerCase()] ?? 1;
    const recencyScore = (timestamps[i] - minTs) / tsRange;
    const score =
      typeWeight * TYPE_WEIGHT_FACTOR + recencyScore * RECENCY_FACTOR;

    return {
      ...n,
      score: parseFloat(score.toFixed(4)),
    };
  });
}

function selectTopN(
  scored: ScoredNotification[],
  n: number
): ScoredNotification[] {
  const heap = new BoundedMinHeap(n);
  for (const item of scored) {
    heap.push(item);
  }
  return heap.drainSorted();
}

// ── Hook ─────────────────────────────────────────────────────────────

interface UsePriorityInboxOptions {
  topN?: number;
  typeFilter?: "Event" | "Result" | "Placement" | null;
}

export function usePriorityInbox(options?: UsePriorityInboxOptions) {
  const [notifications, setNotifications] = useState<ScoredNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const topN = options?.topN ?? 10;
  const typeFilter = options?.typeFilter ?? null;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchNotifications();

      // Client-side type filter before scoring
      const filtered = typeFilter
        ? data.filter(
            (n) => n.Type.toLowerCase() === typeFilter.toLowerCase()
          )
        : data;

      const scored = scoreNotifications(filtered);
      const top = selectTopN(scored, topN);

      setNotifications(top);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
      await Log("frontend", "error", "hook", `usePriorityInbox error: ${msg}`);
    } finally {
      setLoading(false);
    }
  }, [topN, typeFilter]);

  useEffect(() => {
    load();
  }, [load]);

  return { notifications, loading, error, refetch: load };
}
