# Stage 1

## Priority Inbox — Notification Scoring System

### Overview

This module fetches campus notifications from the evaluation-service API, assigns each a priority score based on **type importance** and **recency**, and returns the **top 10** highest-priority notifications. All operations are logged through a custom middleware — no `console.log` is used anywhere.

---

### Scoring Formula

Each notification receives a composite score from two weighted components:

```
FinalScore = typeWeight × 0.6 + recencyScore × 0.4
```

| Component      | Weight | Description                                              |
| -------------- | ------ | -------------------------------------------------------- |
| `typeWeight`   | 60%    | Categorical importance of the notification type          |
| `recencyScore` | 40%    | How recent the notification is (normalized to 0–1 scale) |

#### Type Weights

| Notification Type | Weight | Rationale                                        |
| ----------------- | ------ | ------------------------------------------------ |
| **Placement**     | 3      | Career-critical — requires immediate attention   |
| **Result**        | 2      | Academic results — time-sensitive but less urgent |
| **Event**         | 1      | General campus events — informational             |

Unknown types default to weight **1** to prevent scoring failures.

---

### Recency Normalization

Timestamps are normalized to a **[0, 1]** scale using **min-max normalization**:

```
recencyScore = (timestamp - minTimestamp) / (maxTimestamp - minTimestamp)
```

- **Newest notification** → `recencyScore = 1.0`
- **Oldest notification** → `recencyScore = 0.0`
- All others are linearly interpolated between 0 and 1.

This approach is:
- **Scale-invariant**: works regardless of the absolute time range.
- **Fair**: every notification's position is relative to the current batch window.
- **Deterministic**: identical inputs always produce identical outputs.

If all timestamps are identical (range = 0), the denominator defaults to `1` to avoid division-by-zero, giving all notifications equal recency.

---

### Efficient Handling of New Notifications (Min-Heap of Size 10)

For live/streaming environments where notifications arrive continuously, re-sorting the entire list is wasteful. Instead, we use a **bounded min-heap** of size `k = 10`:

#### Algorithm

```
1. Maintain a min-heap of capacity k (k = 10).
2. For each incoming scored notification:
   a. If heap.size < k  → insert directly.
   b. Else if item.score > heap.peekMin()  → replace the root, sift down.
   c. Else → discard (lower priority than all current top-k).
3. At output time, drain the heap into a sorted array.
```

#### Complexity

| Operation          | Time Complexity | Space Complexity |
| ------------------ | --------------- | ---------------- |
| Process 1 item     | O(log k)        | O(k)             |
| Process n items    | O(n log k)      | O(k)             |
| Final sorted drain | O(k log k)      | O(k)             |

Since `k = 10` is constant, each insertion is effectively **O(1)** with a very small constant factor. This makes the system suitable for:

- **WebSocket / SSE streams** of real-time notifications
- **Polling loops** with incremental updates
- **Batch processing** of very large notification sets without memory blowup

#### Why Min-Heap (not Max-Heap)?

A **min-heap** surfaces the *smallest* element at the root. When the heap is full, we compare each new item against this minimum:

- If the new item scores **higher** than the current minimum → it belongs in the top-k, so we evict the minimum.
- If it scores **lower** → it cannot displace any current top-k item, so we skip it in O(1).

This avoids sorting the entire array and ensures we never hold more than `k` items in memory.

---

### Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    Priority Inbox Pipeline                    │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│   ┌─────────┐    ┌─────────┐    ┌──────────┐    ┌────────┐ │
│   │  FETCH  │───▶│  SCORE  │───▶│  SELECT  │───▶│ OUTPUT │ │
│   │  (API)  │    │ (Weight │    │ (MinHeap │    │(stdout)│ │
│   │         │    │ +Recency)│    │  top-10) │    │        │ │
│   └─────────┘    └─────────┘    └──────────┘    └────────┘ │
│        │              │              │              │        │
│        ▼              ▼              ▼              ▼        │
│   ┌──────────────────────────────────────────────────────┐  │
│   │              Log() Middleware (POST to API)          │  │
│   └──────────────────────────────────────────────────────┘  │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

Every stage in the pipeline emits structured log entries through the `Log()` middleware, which POSTs them to the evaluation-service `/logs` endpoint with proper `stack`, `level`, `package`, and `message` fields.

---

### File Structure

```
src/
  logger/index.ts          ← Reusable Log() middleware function
  stage1/priorityInbox.ts  ← Main pipeline script
Notification_System_Design.md  ← This file
```

---

### Running

```bash
npm start
# or
npx ts-node src/stage1/priorityInbox.ts
```

> **Note:** Set your API authorization token in both `src/logger/index.ts` and `src/stage1/priorityInbox.ts` before running (replace `YOUR_API_KEY_HERE` with your actual token).
