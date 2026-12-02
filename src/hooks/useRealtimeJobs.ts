import { useEffect, useRef } from 'react';
import { JobsWebSocketClient } from '@/services/websocket/jobsSocket';
import { useJobsStore } from '@/stores/useJobsStore';

export function useRealtimeJobs(): void {
  const initializeApp = useJobsStore((s) => s.initializeApp);
  const setConnectionStatus = useJobsStore((s) => s.setConnectionStatus);
  const setOfflineStatus = useJobsStore((s) => s.setOfflineStatus);
  const enqueueLiveJob = useJobsStore((s) => s.enqueueLiveJob);
  const syncPendingActions = useJobsStore((s) => s.syncPendingActions);

  const clientRef = useRef<JobsWebSocketClient | null>(null);

  useEffect(() => {
    void initializeApp();
  }, [initializeApp]);

  useEffect(() => {
    const client = new JobsWebSocketClient({
      onStatusChange: (status) => setConnectionStatus(status),
      onNewJob: (job) => enqueueLiveJob(job),
    });

    clientRef.current = client;
    client.connect();

    const handleOnline = () => {
      setOfflineStatus(false);
      void syncPendingActions();
      client.connect();
    };

    const handleOffline = () => {
      setOfflineStatus(true);
      setConnectionStatus('disconnected');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      client.disconnect();
      clientRef.current = null;
    };
  }, [enqueueLiveJob, setConnectionStatus, setOfflineStatus, syncPendingActions]);
}
