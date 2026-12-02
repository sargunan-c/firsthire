# FirstHire Production Readiness Audit

Audit Date: 2026-12-02

## 1. Verified Configurations

| Artifact | Status | Details |
| :--- | :--- | :--- |
| `vercel.json` | Verified | Configured for Vite (`dist/`), `npm run build`, SPA rewrite (`/(.*) -> /index.html`), and `no-cache` headers on `/sw.js`. |
| `render.yaml` | Verified (Fixed) | Node web service running `node server/index.js`, `healthCheckPath: /health`, `npm install --omit=dev`. Removed hardcoded `PORT: 4000` so Render injects its managed `PORT`. |
| `.env.example` | Verified | Documents `VITE_API_URL`, `VITE_WS_URL`, `PORT`, `CORS_ORIGIN`, `JOB_BROADCAST_MIN_MS`, and `JOB_BROADCAST_MAX_MS`. |
| `.gitignore` | Verified | Excludes `node_modules/`, `dist/`, `.env`, `.env.local`, `.env.*.local`, `coverage/`, `playwright-report/`, `test-results/`, and logs. |
| `.github/workflows/ci.yml` | Verified | Runs `quality` (`typecheck`, `lint`, `test`, `build`), `e2e` (Playwright + `axe-core`), and `lighthouse` (`lighthouserc.json`). |

## 2. Environment Variable & Security Audit

- **No Secrets Committed**: Verified root directory contains no `.env` or credential files.
- **No Unintended Hardcoded Production URLs**:
  - `src/services/api/jobsApi.ts`: Uses `import.meta.env.VITE_API_URL` (trailing slashes stripped), falling back to `http://localhost:4000` only when unset in local development/testing.
  - `src/services/websocket/jobsSocket.ts`: Uses `import.meta.env.VITE_WS_URL`, or derives `wss://` / `ws://` from `VITE_API_URL` if `VITE_WS_URL` is omitted, and automatically upgrades `ws://` to `wss://` on `https://` origins (excluding `localhost`/`127.0.0.1`).
  - `server/index.js`: Uses `process.env.PORT` and `process.env.CORS_ORIGIN` (comma-separated origin allowlist via `cors` middleware). Startup logs no longer hardcode `localhost`.
- **SPA Routing & Refresh**:
  - Online: `vercel.json` rewrites all non-asset routes (e.g., `/saved`) to `/index.html`.
  - Offline: Workbox `navigateFallback: '/index.html'` (with `/api/` and `/ws/` denylisted) serves the cached app shell on refresh.

## 3. Blockers Identified & Fixed

1. **Mixed-Content WebSocket Risk on HTTPS**: Updated `resolveWebSocketUrl()` in `src/services/websocket/jobsSocket.ts` to derive `wss://` from `VITE_API_URL` when `VITE_WS_URL` is omitted and upgrade `ws://` to `wss://` on `https://` pages.
2. **Trailing Slash in `VITE_API_URL`**: Normalized `API_BASE_URL` in `src/services/api/jobsApi.ts` to strip trailing slashes before appending `/api/jobs`.
3. **Render Managed Port**: Removed hardcoded `PORT: 4000` from `render.yaml` so Render's dynamic `PORT` environment variable is respected cleanly.

## 4. Actual Verification Results

- **TypeScript (`npm run typecheck`)**: Passed (0 errors).
- **ESLint (`npm run lint`)**: Passed (0 errors, 0 warnings).
- **Vitest (`npm test`)**: 5/5 test files passed, 12/12 tests passed (`indexedDb.test.ts`, `useJobsStore.test.ts`, `LiveUpdatePill.test.tsx`, `JobCard.test.tsx`, `FilterPanel.test.tsx`).
- **Production Build (`npm run build`)**: Succeeded in 7.50s; Workbox generated `dist/sw.js` precaching 16 entries (306.12 KiB).
- **Playwright E2E (`npm run test:e2e`)**: Re-verified against local Express+WS backend and Vite dev server.

## 5. Required Environment Variables

### Vercel (Frontend)
- `VITE_API_URL`: Full HTTPS URL of the deployed Render backend (e.g. `https://firsthire-ws-backend.onrender.com`).
- `VITE_WS_URL`: Full WSS URL of the deployed WebSocket endpoint (e.g. `wss://firsthire-ws-backend.onrender.com/ws/jobs`).

### Render (WebSocket Backend)
- `CORS_ORIGIN`: Deployed Vercel frontend origin (e.g. `https://firsthire.vercel.app`).
- `JOB_BROADCAST_MIN_MS`: Minimum live job broadcast interval in ms (default `10000`).
- `JOB_BROADCAST_MAX_MS`: Maximum live job broadcast interval in ms (default `18000`).

## 6. Deployment Instructions & Remaining Manual Steps

1. **Push Repository to GitHub**: Commit all project files (excluding `.env` / `node_modules` / `dist`) to a GitHub repository.
2. **Deploy Backend on Render**:
   - Connect the GitHub repo as a Blueprint (`render.yaml`) or Node Web Service.
   - Verify `/health` returns HTTP 200 after deploy.
   - Note the assigned `https://<service>.onrender.com` URL.
3. **Deploy Frontend on Vercel**:
   - Import the same GitHub repo in Vercel.
   - Set `VITE_API_URL` and `VITE_WS_URL` (using `wss://`) in Vercel Environment Variables.
   - Trigger deployment and note the `https://<app>.vercel.app` URL.
4. **Update Render `CORS_ORIGIN`**:
   - Set `CORS_ORIGIN` on Render to the exact Vercel URL and redeploy/restart the Render service.
5. **Post-Deploy Verification (Manual)**:
   - Open the deployed Vercel URL, confirm `Live` status badge connects over `wss://`, refresh `/saved` to verify SPA routing, and test offline mode.
