import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { OfflineBanner } from '@/components/common/OfflineBanner';
import { SyncErrorToast } from '@/components/common/SyncErrorToast';
import { MobileNav } from '@/components/layout/MobileNav';
import { Sidebar } from '@/components/layout/Sidebar';
import { useRealtimeJobs } from '@/hooks/useRealtimeJobs';
import { useJobsStore } from '@/stores/useJobsStore';

const DiscoverPage = lazy(() => import('@/pages/DiscoverPage'));
const SavedJobsPage = lazy(() => import('@/pages/SavedJobsPage'));

function AppShell() {
  useRealtimeJobs();

  const isOffline = useJobsStore((s) => s.isOffline);
  const pendingSyncCount = useJobsStore((s) => s.pendingSyncCount);
  const syncError = useJobsStore((s) => s.syncError);
  const clearSyncError = useJobsStore((s) => s.clearSyncError);

  return (
    <div className="min-h-screen bg-slate-50 text-navy-900">
      <a href="#main-content" className="sr-only sr-only-focusable">
        Skip to main content
      </a>

      <OfflineBanner isOffline={isOffline} pendingSyncCount={pendingSyncCount} />

      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Suspense
            fallback={
              <div className="flex flex-1 items-center justify-center p-8 text-sm text-slate-500">
                Loading FirstHire...
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<DiscoverPage />} />
              <Route path="/saved" element={<SavedJobsPage />} />
            </Routes>
          </Suspense>

          <footer className="border-t border-slate-200 bg-white px-4 py-3 pb-20 text-right text-xs text-slate-500 sm:px-6 lg:pb-3">
            Built by <span className="font-medium text-navy-900">Sargunan C</span> · © 2026 ·{' '}
            <a
              href="mailto:csargunan04@gmail.com"
              className="font-medium text-brand-600 hover:underline"
            >
              csargunan04@gmail.com
            </a>
          </footer>
        </div>
      </div>

      <MobileNav />
      <SyncErrorToast message={syncError} onDismiss={clearSyncError} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
