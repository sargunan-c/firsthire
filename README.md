# FirstHire — Real-Time Job Discovery Platform

> Discover opportunities. Move your career forward.

FirstHire is a production-grade, offline-first job discovery platform built with **React 18**, **TypeScript (strict mode)**, **Zustand**, **IndexedDB (`idb`)**, **`@tanstack/react-virtual`**, **Workbox PWA**, and a real-time **Express + `ws` WebSocket** backend.

## Live Demo & Links

- **Live Frontend (Vercel)**: <https://firsthire-rho.vercel.app/>
- **Backend API (Render)**: <https://firsthire-lwr8.onrender.com>
- **WebSocket Endpoint**: `wss://firsthire-lwr8.onrender.com/ws/jobs`
- **GitHub Repository**: <https://github.com/sargunan-c/firsthire>

## Main Features

- **120+ Diverse Engineering Roles**: Deterministic dataset with salary ranges, locations, experience levels, workplace types (`Remote`, `Hybrid`, `Onsite`), employment types, skills, responsibilities, and requirements.
- **Virtualized Infinite Feed**: Powered by `@tanstack/react-virtual` with stable `job.id` keys, dynamic row measurement, infinite scroll, and scroll-position preservation when new live jobs are prepended.
- **Multi-Criteria Search & Filtering**: Simultaneous filtering by keyword (title, company, skills), location, minimum salary, workplace type, experience level, and employment type, plus sorting (`newest`, `salary_desc`, `salary_asc`).
- **Lazy-Loaded Job Details**: Code-split `JobDetailModal` (`React.lazy` + `Suspense`) with focus trapping, `Escape` key dismissal, trigger focus restoration, and a clearly labeled demo application flow.
- **Real-Time WebSocket Stream**: Automatic connection on startup, payload validation, exponential backoff reconnection, live connection status badge, and a non-intrusive `LiveUpdatePill` (`"1 new job"`, `"3 new jobs"`) that never force-scrolls users.
- **Optimistic Save/Unsave with Rollback**: Immediate UI update and IndexedDB persistence, backed by server synchronization with automatic state + IndexedDB rollback and error notification on failure.
- **Offline-First PWA**: Workbox Service Worker app-shell caching, offline job browsing from IndexedDB, offline save/unsave queuing (`pendingActions`), and automatic deduplicated replay when connectivity returns.
- **WCAG Accessibility**: Semantic landmarks (`<main>`, `<article>`), `aria-live` announcements, skip-to-content link, and automated `axe-core` verification.

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript (strict), Vite, React Router v6, Tailwind CSS, Lucide React |
| **State & Storage** | Zustand (`persist` for preferences), IndexedDB via `idb` |
| **Performance & PWA** | `@tanstack/react-virtual`, `React.lazy` / `Suspense`, `vite-plugin-pwa`, Workbox, `rollup-plugin-visualizer` |
| **Backend** | Node.js, Express, `ws` WebSocketServer, `cors` |
| **Testing & Quality** | Vitest, React Testing Library, MSW, `fake-indexeddb`, Playwright, `@axe-core/playwright`, ESLint, `eslint-plugin-jsx-a11y`, Prettier, Lighthouse CI |

## Architecture Overview

```mermaid
flowchart LR
  UI["React 18 UI<br/>DiscoverPage / SavedJobsPage<br/>VirtualizedJobList & Lazy Modal"]
  Store["Zustand Store<br/>useJobsStore<br/>Optimistic UI & Rollback"]
  IDB["IndexedDB (idb)<br/>jobs | savedJobs | pendingActions | metadata"]
  SW["Workbox Service Worker<br/>App Shell & API Cache"]
  WSClient["JobsWebSocketClient<br/>Exponential Backoff & Validation"]
  API["Express REST API<br/>/health, /api/jobs, /api/jobs/:id/save"]
  WSServer["ws WebSocketServer<br/>/ws/jobs (10-18s live stream)"]

  UI <--> Store
  Store <--> IDB
  Store <--> WSClient
  Store --> API
  UI --- SW
  WSClient <-->|"wss:// / ws://"| WSServer
  API --- WSServer
```

- **Frontend (`src/`)**: Modular architecture separating `pages/`, `components/` (`layout/`, `jobs/`, `filters/`, `common/`), `hooks/`, `stores/`, `services/` (`api/`, `websocket/`, `database/`), `types/`, and `utils/`.
- **State & Persistence**: `useJobsStore` manages feed state, live queue, optimistic save/unsave, and offline sync. `indexedDb.ts` manages four object stores (`jobs`, `savedJobs`, `pendingActions`, `metadata`) with `by-jobId` deduplication for queued offline mutations.
- **Backend (`server/`)**: Standalone Express + `ws` service broadcasting `NEW_JOB` events every 10–18 seconds (configurable via environment variables) with `/health` monitoring and `CORS_ORIGIN` allowlisting.

## Installation & Local Development

### Prerequisites
- Node.js 20+ (verified on Node v24.14.1)
- npm 10+

### Setup

```bash
git clone https://github.com/sargunan-c/firsthire.git
cd firsthire
npm install
cp .env.example .env
```

### Run Locally

```bash
npm run dev          # Starts Express+WS backend (:4000) and Vite frontend (:5173)
```

Or run each service individually:

```bash
npm run dev:server   # Express + WebSocket backend on port 4000
npm run dev:client   # Vite dev server on port 5173
```

## Environment Variables

See [`.env.example`](.env.example) for all supported variables:

| Variable | Target | Purpose |
| :--- | :--- | :--- |
| `VITE_API_URL` | Frontend | Base HTTP URL for the Express API |
| `VITE_WS_URL` | Frontend | WebSocket URL (`ws://` local, `wss://` production) |
| `PORT` | Backend | HTTP/WebSocket server port (default `4000`, managed by Render in prod) |
| `CORS_ORIGIN` | Backend | Allowed frontend origin(s) for HTTP CORS |
| `JOB_BROADCAST_MIN_MS` | Backend | Minimum interval between live job broadcasts (ms) |
| `JOB_BROADCAST_MAX_MS` | Backend | Maximum interval between live job broadcasts (ms) |

## Testing & Verification

### Commands

```bash
npm run typecheck    # TypeScript strict check
npm run lint         # ESLint + jsx-a11y accessibility rules
npm test             # Vitest + React Testing Library + MSW + fake-indexeddb
npm run test:e2e     # Playwright E2E, axe-core WCAG audit & visual state captures
npm run build        # TypeScript build + Vite production bundle + Workbox SW
npm run analyze      # Generates docs/bundle-stats.html
```

### Observed Verification Results

- **TypeScript (`npm run typecheck`)**: Passed (0 errors).
- **ESLint (`npm run lint`)**: Passed (0 errors, 0 warnings).
- **Vitest (`npm test`)**: **5/5 test files passed, 12/12 tests passed** (`indexedDb.test.ts`, `useJobsStore.test.ts`, `LiveUpdatePill.test.tsx`, `JobCard.test.tsx`, `FilterPanel.test.tsx`).
- **Playwright E2E (`npm run test:e2e`)**: **3/3 tests passed** (complete search/filter/modal/reload/offline-sync journey, WebSocket live job arrival + scroll preservation, and `axe-core` audit).
- **Accessibility ([`docs/accessibility-report.json`](docs/accessibility-report.json))**: **0 critical or serious violations** on `/` (40 passes) and `/saved` (34 passes, 0 violations).
- **Production Build (`npm run build`)**: Succeeded; Workbox generated `dist/sw.js` precaching 16 entries (306.12 KiB).

## Deployment Architecture & Setup

- **Frontend (Vercel)**: Configured via [`vercel.json`](vercel.json) with SPA rewrites (`/(.*) -> /index.html`) and `no-cache` headers on `/sw.js`. Set `VITE_API_URL` and `VITE_WS_URL` (`wss://`) in Vercel environment variables.
- **Backend (Render)**: Configured via [`render.yaml`](render.yaml) with `node server/index.js` and `/health` health check. Set `CORS_ORIGIN` to the deployed Vercel URL.
- **CI/CD**: [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs `typecheck`, `lint`, `test`, `build`, Playwright E2E, and Lighthouse CI (`lighthouserc.json`).

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) and [`docs/PRODUCTION_READINESS.md`](docs/PRODUCTION_READINESS.md) for the full deployment and smoke-test checklist.

## Screenshots

### Main Job Discovery Feed
![FirstHire Job Discovery Feed](docs/screenshots/job-feed.png)

### Live WebSocket Notification Pill
![FirstHire Live WebSocket Notification](docs/screenshots/websocket-connection.png)

### Search & Multi-Filter Interface
![FirstHire Search and Filters](docs/screenshots/job-filters.png)

### Job Details Modal (Lazy-Loaded & Accessible)
![FirstHire Job Details Modal](docs/screenshots/job-details.png)

### Saved Jobs View (IndexedDB Persisted)
![FirstHire Saved Jobs](docs/screenshots/saved-jobs.png)

## Known Limitations

- **In-Memory Backend State**: `server/index.js` stores `jobsStore` and `savedJobIds` in memory for portfolio demonstration; restarting the backend resets server-side state while client-side saved jobs remain persisted in IndexedDB.
- **Demo Application Flow**: The "Apply now (Demo)" button in the job details modal records a simulated local confirmation and does not submit applications to real employers.
- **Render Free-Tier Cold Starts**: On Render's free tier, the backend may spin down after inactivity, causing an initial reconnection delay until `/health` wakes up.
