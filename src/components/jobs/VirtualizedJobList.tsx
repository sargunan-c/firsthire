import { useEffect, useLayoutEffect, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import type { Job } from '@/types/job';
import { JobCard } from './JobCard';

interface VirtualizedJobListProps {
  jobs: Job[];
  hasMore: boolean;
  onLoadMore: () => void;
  savedJobIdsSet: Set<string>;
  inFlightSaveIds: Record<string, boolean>;
  onToggleSave: (job: Job) => void;
  onSelectJob: (job: Job, triggerEl: HTMLButtonElement) => void;
}

const ESTIMATED_ITEM_HEIGHT = 188;

export function VirtualizedJobList({
  jobs,
  hasMore,
  onLoadMore,
  savedJobIdsSet,
  inFlightSaveIds,
  onToggleSave,
  onSelectJob,
}: VirtualizedJobListProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const prevFirstJobIdRef = useRef<string | null>(jobs[0]?.id ?? null);

  const virtualizer = useVirtualizer({
    count: jobs.length,
    getScrollElement: () => scrollContainerRef.current,
    estimateSize: () => ESTIMATED_ITEM_HEIGHT,
    overscan: 6,
    getItemKey: (index) => jobs[index]?.id ?? index,
  });

  // Preserve scroll position when live jobs are prepended to the top of the feed
  useLayoutEffect(() => {
    const scrollEl = scrollContainerRef.current;
    const prevFirstId = prevFirstJobIdRef.current;
    const currentFirstId = jobs[0]?.id ?? null;

    if (scrollEl && prevFirstId && currentFirstId && prevFirstId !== currentFirstId) {
      const shiftedIndex = jobs.findIndex((job) => job.id === prevFirstId);
      if (shiftedIndex > 0 && scrollEl.scrollTop > 0) {
        scrollEl.scrollTop += shiftedIndex * ESTIMATED_ITEM_HEIGHT;
      }
    }

    prevFirstJobIdRef.current = currentFirstId;
  }, [jobs]);

  const virtualItems = virtualizer.getVirtualItems();

  // Trigger infinite scroll when approaching the bottom of the currently loaded slice
  useEffect(() => {
    const lastItem = virtualItems[virtualItems.length - 1];
    if (!lastItem || !hasMore) return;

    if (lastItem.index >= jobs.length - 4) {
      onLoadMore();
    }
  }, [virtualItems, hasMore, jobs.length, onLoadMore]);

  return (
    <div
      ref={scrollContainerRef}
      data-testid="virtualized-job-list"
      className="h-[calc(100vh-14rem)] min-h-[420px] overflow-y-auto pr-1"
      aria-label="Job listings"
    >
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {virtualItems.map((virtualRow) => {
          const job = jobs[virtualRow.index];
          if (!job) return null;

          return (
            <div
              key={job.id}
              data-index={virtualRow.index}
              ref={virtualizer.measureElement}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                transform: `translateY(${virtualRow.start}px)`,
              }}
              className="pb-3.5"
            >
              <JobCard
                job={job}
                isSaved={savedJobIdsSet.has(job.id)}
                isSaving={Boolean(inFlightSaveIds[job.id])}
                onToggleSave={onToggleSave}
                onSelectJob={onSelectJob}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
