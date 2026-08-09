import { Inbox } from 'lucide-react';
import { IncidentRow } from './IncidentRow';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';

export function IncidentList({ incidents, loading, error, selectedId, onSelect, onRetry }) {
  if (loading) {
    return (
      <ul className="divide-y divide-border" aria-busy="true" aria-label="Loading incidents">
        {Array.from({ length: 5 }).map((_, i) => (
          <li key={i} className="flex min-h-touch items-center gap-3 px-4 py-3">
            <Skeleton className="h-6 w-12" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-48" />
            </div>
          </li>
        ))}
      </ul>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={Inbox}
        title="Could not load incidents"
        description={error}
        action={
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 min-h-touch cursor-pointer rounded-md border border-border px-4 text-sm font-semibold hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Try again
          </button>
        }
      />
    );
  }

  if (!incidents.length) {
    return <EmptyState icon={Inbox} title="No incidents yet" description="Upload a ticket CSV to run the consolidation pipeline." />;
  }

  return (
    <ul className="divide-y divide-border" aria-label="Incidents ranked by priority">
      {incidents.map((inc) => (
        <IncidentRow key={inc.id} incident={inc} selected={inc.id === selectedId} onSelect={onSelect} />
      ))}
    </ul>
  );
}
