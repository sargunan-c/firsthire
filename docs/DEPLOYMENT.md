# FirstHire External Deployment Guide

This guide covers deploying the **FirstHire WebSocket Backend** (Render) and **FirstHire Frontend** (Vercel).

## 1. Prerequisites

- GitHub repository containing the FirstHire codebase.
- Render account (<https://render.com>) for the Node.js + `ws` backend.
- Vercel account (<https://vercel.com>) for the Vite React PWA frontend.

## 2. Deploy the WebSocket Backend (Render)

1. In Render, select **New +** -> **Blueprint** (or **Web Service**) and connect your GitHub repository.
2. Render will read `render.yaml`:
   - **Runtime**: Node
   - **Build Command**: `npm install --omit=dev`
   - **Start Command**: `node server/index.js`
   - **Health Check Path**: `/health`
3. Configure environment variables in Render:
   - `CORS_ORIGIN`: Temporarily `*` (update to your exact Vercel URL after step 3).
   - `JOB_BROADCAST_MIN_MS`: `10000`
   - `JOB_BROADCAST_MAX_MS`: `18000`
4. Deploy and copy your Render service URL (e.g., `https://firsthire-ws-backend.onrender.com`).

## 3. Deploy the Frontend (Vercel)

1. In Vercel, select **Add New...** -> **Project** and import the same GitHub repository.
2. Vercel will read `vercel.json`:
   - **Framework**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Configure environment variables in Vercel (**Settings -> Environment Variables**):
   - `VITE_API_URL`: `https://<your-render-service>.onrender.com`
   - `VITE_WS_URL`: `wss://<your-render-service>.onrender.com/ws/jobs`
4. Deploy and copy your Vercel production URL (e.g., `https://firsthire.vercel.app`).

## 4. Lock Down Backend CORS

1. Return to Render -> **Environment** for `firsthire-ws-backend`.
2. Set `CORS_ORIGIN` to your exact Vercel origin (e.g., `https://firsthire.vercel.app`).
3. Save and redeploy/restart the Render service.

---

## 5. Production Smoke-Test Checklist

Run these checks against your live deployed URLs after deployment:

- [ ] **HTTP Health Check**: `GET https://<render-service>.onrender.com/health` returns `200 OK` with `{ "status": "ok" }`.
- [ ] **Initial Feed & CORS**: Open `https://<vercel-app>.vercel.app`, open DevTools Network tab, and confirm `GET /api/jobs` returns `200 OK` with no CORS errors.
- [ ] **SPA Routing & Refresh**: Navigate to `/saved` and hard-refresh the browser; confirm the page loads without a `404`.
- [ ] **WebSocket Connectivity (`wss://`)**: Confirm the header status badge shows **Live** and DevTools Network -> WS shows an active `101 Switching Protocols` connection to `wss://<render-service>.onrender.com/ws/jobs`.
- [ ] **Live Job Arrival & Scroll Preservation**: Scroll down the feed, wait 10–18 seconds for the `"1 new job"` notification pill, click it, and verify the new job prepends without resetting scroll position to `0`.
- [ ] **IndexedDB Persistence**: Save a job, reload the page, and confirm the **Saved** state and sidebar count persist.
- [ ] **Offline Functionality & Sync**: Toggle **Offline** in DevTools Network, verify the offline banner appears, save/unsave a job, restore **Online**, and verify the queued `POST`/`DELETE /api/jobs/:id/save` request replays automatically.
