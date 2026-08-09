import { AlertTriangle, GitCommitHorizontal } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn, fmt } from '@/lib/utils';

const HAZARDOUS = new Set(['exposed_wire', 'open_manhole', 'sewage_contact', 'road_collapse']);
const label = (s) => s.replace(/_/g, ' ');

export function IncidentRow({ incident, selected, onSelect }) {
  const hazard = incident.hazard_flags?.some((h) => HAZARDOUS.has(h));

  return (
    <li className="group">
      <button
        type="button"
        onClick={() => onSelect(incident.id)}
        aria-current={selected ? 'true' : undefined}
        className={cn(
          'flex w-full min-h-touch cursor-pointer items-center gap-3 border-b border-border px-4 py-3 text-left',
          'transition-colors duration-200 hover:bg-accent',
          'group-hover:shadow-lg dark:group-hover:shadow-[0_0_15px_rgba(34,197,94,0.1)]',
          'border-l-2 border-l-transparent hover:border-l-primary',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
          selected && 'bg-accent',
          hazard && 'dark:animate-border-glow'
        )}
      >
        <span className="w-14 shrink-0 font-mono text-lg font-semibold tabular-nums text-emphasis dark:text-[#4ade80]">
          {fmt(incident.score_total)}
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold capitalize">{label(incident.category)}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {incident.ticket_count} tickets · {incident.distinct_reporters} citizens · {incident.ward_name}
          </span>
        </span>

        <span className="flex shrink-0 items-center gap-1">
          {incident.is_linear ? (
            <Badge variant="asset">
              <GitCommitHorizontal className="size-3" aria-hidden="true" />
              {incident.span_m}m
            </Badge>
          ) : null}
          {hazard ? (
            <Badge variant="hazard">
              <AlertTriangle className="size-3" aria-hidden="true" />
              Hazard
            </Badge>
          ) : null}
        </span>
      </button>
    </li>
  );
}
