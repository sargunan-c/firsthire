# FirstHire Testing & Verification Guide

## 1. Unit & Integration Tests (Vitest + React Testing Library + MSW)

Run all unit tests:

```bash
npm test
```

Covered suites in `src/tests/`:
- `JobCard.test.tsx`: Card rendering, metadata display, saved/unsaved `aria-pressed` states, and callbacks.
- `FilterPanel.test.tsx`: Multi-filter synchronization, location/experience/workplace filtering, search, sorting, and clear-all behavior.
- `LiveUpdatePill.test.tsx`: Singular/plural live job counts, hidden state at 0, and click handler.
- `indexedDb.test.ts`: `fake-indexeddb` verification for job caching, saved job persistence, and `pendingActions` deduplication.
- `useJobsStore.test.ts`: MSW-backed optimistic save, HTTP 503 rollback verification, offline action queuing, replay on reconnect, and live job deduplication.

## 2. End-to-End, Visual Regression & Accessibility Tests (Playwright + axe-core)

Run the full E2E suite (starts both Express+WS backend and Vite frontend automatically):

```bash
npm run test:e2e
```

Covered scenarios in `e2e/tests/firsthire.spec.ts`:
- Full user journey: search, location/experience filters, lazy-loaded modal, demo apply flow, Escape key + focus restoration, save job, page reload persistence, offline banner, offline save queuing, and automatic sync on reconnect.
- Real-time WebSocket live job arrival, notification pill click, and scroll position preservation.
- `axe-core` WCAG accessibility audit across `/` and `/saved`, outputting `docs/accessibility-report.json`.
- Visual regression screenshots of `JobCard` in `default`, `saved`, and `offline` states saved to `test-results/job-card-states/`.

## 3. Static Analysis & Bundle Inspection

```bash
npm run typecheck
npm run lint
npm run analyze
```

Bundle analysis report is generated at `docs/bundle-stats.html`.
