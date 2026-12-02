# FirstHire Architecture

## Overview

FirstHire is an offline-first, real-time job discovery platform built with React 18, TypeScript (strict mode), Zustand, IndexedDB (`idb`), `@tanstack/react-virtual`, and a dedicated Express + `ws` WebSocket backend.

## System Components

### 1. Real-Time WebSocket Pipeline (`src/services/websocket/jobsSocket.ts` & `server/index.js`)
- **Backend**: Express HTTP server + `ws` WebSocketServer at `/ws/jobs` broadcasting a new `NEW_JOB` event every 10–18 seconds (configurable via `JOB_BROADCAST_MIN_MS` / `JOB_BROADCAST_MAX_MS`).
- **Client**: `JobsWebSocketClient` connects automatically on mount, validates incoming payloads with `isValidJobPayload`, ignores malformed JSON safely, and reconnects using exponential backoff with jitter (`1s` up to `30s`).
- **Non-intrusive Live Queue**: Incoming jobs are placed into `pendingLiveJobs` in Zustand rather than mutating the visible feed. A sticky accessible `LiveUpdatePill` (`aria-live="polite"`) notifies the user and prepends jobs only on click while preserving scroll position.

### 2. Centralized State (`src/stores/useJobsStore.ts`)
- **Zustand Store**: Manages `jobs`, `pendingLiveJobs`, `searchQuery`, `filters`, `sortBy`, `savedJobIds`, `savedJobsById`, `connectionStatus`, `isLoading`, `isOffline`, `syncError`, and `pendingSyncCount`.
- **Optimistic Save/Unsave + Rollback**:
  1. Immediately updates `savedJobIds` and `savedJobsById` (guarded by `inFlightSaveIds` to prevent duplicate concurrent mutations).
  2. Persists to IndexedDB `savedJobs`.
  3. If offline, queues a deduplicated `PendingAction` in IndexedDB `pendingActions`.
  4. If online, sends `POST`/`DELETE /api/jobs/:id/save`. On server failure, rolls back both Zustand state and IndexedDB and displays a `SyncErrorToast`.
- **Selective Persistence**: Only user filter/sort preferences are persisted via `zustand/middleware` `persist`; transient UI state is never persisted.

### 3. IndexedDB Persistence (`src/services/database/indexedDb.ts`)
Four object stores under `firsthire-db` (v1):
- `jobs`: Caches up to 200 most recent jobs (`by-postedAt` index).
- `savedJobs`: Persists bookmarked jobs (`by-savedAt` index) for reload and offline access.
- `pendingActions`: Queues offline save/unsave mutations (`by-jobId` index deduplicates conflicting actions).
- `metadata`: Stores sync timestamps.

### 4. Offline-First PWA (`vite.config.ts`)
- Configured with `vite-plugin-pwa` and Workbox (`generateSW`), precaching the app shell and static assets, with `NetworkFirst` for `/api/jobs` and `StaleWhileRevalidate` for scripts/styles/fonts.
- Window `online`/`offline` listeners trigger `OfflineBanner` and automatically replay `pendingActions` on reconnect.

### 5. Performance & Virtualization
- **Virtualization**: `@tanstack/react-virtual` (`VirtualizedJobList.tsx`) renders only visible `JobCard` items with stable `job.id` keys, dynamic `measureElement`, infinite scroll (`loadMoreJobs`), and scroll-offset compensation when live jobs are prepended.
- **Code Splitting**: Route-level `React.lazy` (`DiscoverPage`, `SavedJobsPage`) and component-level `React.lazy` (`JobDetailModal`), plus manual vendor chunks in `vite.config.ts`.
