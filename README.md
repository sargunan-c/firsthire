# FirstHire — Real-Time Job Discovery Platform

> Discover opportunities. Move your career forward.

FirstHire is a production-grade, offline-first job discovery platform built with **React 18**, **TypeScript (strict mode)**, **Zustand**, **IndexedDB (`idb`)**, **`@tanstack/react-virtual`**, **Workbox PWA**, and a real-time **Express + `ws` WebSocket** backend.

## Key Features

- **120+ Realistic Engineering Roles** with salary ranges, locations, experience levels, workplace types (`Remote` / `Hybrid` / `Onsite`), and skills.
- **Virtualized Infinite Feed** powered by `@tanstack/react-virtual` with stable job ID keys and scroll-position preservation during live updates.
- **Real-Time WebSocket Stream** (`/ws/jobs`) with exponential backoff reconnection, payload validation, and a non-intrusive `LiveUpdatePill` (`"3 new jobs"`).
- **Optimistic Save/Unsave with Rollback**: Immediate UI feedback, IndexedDB persistence, backend synchronization, and automatic rollback + error toast on failure.
- **Offline-First PWA**: Service worker app-shell caching, offline job browsing, queued offline mutations in IndexedDB, and automatic replay on reconnect.
- **WCAG Accessible**: Semantic landmarks (`<main>`, `<article>`), `aria-live` announcements, keyboard-accessible filter drawer, focus-trapped modal with `Escape` close and trigger focus restoration, and automated `axe-core` checks.

## Project Structure

```text
firsthire/
├── src/
│   ├── app/                  # App shell, router, skip-link, layout
│   ├── components/
│   │   ├── common/           # ConnectionStatusBadge, OfflineBanner, LiveUpdatePill, SyncErrorToast
│   │   ├── filters/          # FilterPanel
│   │   ├── jobs/             # JobCard, VirtualizedJobList, JobDetailModal (lazy)
│   │   └── layout/           # Sidebar, TopNav, MobileNav
│   ├── data/                 # 120-job deterministic dataset
│   ├── hooks/                # useRealtimeJobs
│   ├── pages/                # DiscoverPage, SavedJobsPage (lazy)
│   ├── services/
│   │   ├── api/              # REST client for jobs & save sync
│   │   ├── database/         # IndexedDB (idb) schema & helpers
│   │   └── websocket/        # Resilient WebSocket client
│   ├── stores/               # Zustand store with optimistic rollback & offline queue
│   ├── types/                # Strict TypeScript domain models
│   ├── utils/                # Formatters & filter/sort helpers
│   └── tests/                # Vitest + RTL + MSW + fake-indexeddb suites
├── server/                   # Express + ws mock WebSocket backend
├── e2e/tests/                # Playwright E2E, axe-core & visual state screenshots
├── docs/                     # Architecture, testing, accessibility & bundle reports
└── .github/workflows/ci.yml  # CI pipeline (typecheck, lint, unit, build, E2E, Lighthouse)
```

## Getting Started

### Prerequisites

- Node.js 20+ (tested on Node 24.14.1)
- npm 10+

### Installation

```bash
npm install
cp .env.example .env
```

### Local Development

Start both the Express + WebSocket backend (`http://localhost:4000`) and the Vite frontend (`http://localhost:5173`):

```bash
npm run dev
```

Or run them separately:

```bash
npm run dev:server
npm run dev:client
```

### Production Build & Bundle Analysis

```bash
npm run build
npm run analyze   # Generates docs/bundle-stats.html
npm run preview   # Serves production build with Service Worker at http://localhost:4173
```

## Testing

```bash
npm run typecheck
npm run lint
npm test          # Vitest unit & integration tests
npm run test:e2e  # Playwright E2E, axe-core & JobCard visual state captures
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/TESTING.md](docs/TESTING.md) for full details.

## Deployment

- **Frontend (Vercel)**: Configured via `vercel.json`. Set `VITE_API_URL` and `VITE_WS_URL` in Vercel environment variables to point to your deployed WebSocket backend.
- **WebSocket Backend (Render)**: Configured via `render.yaml` with `/health` health-check endpoint and configurable `CORS_ORIGIN`.
