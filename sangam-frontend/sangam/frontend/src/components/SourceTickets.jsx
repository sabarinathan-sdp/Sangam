import { useState } from 'react';
import { ChevronRight, MapPinOff } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const LANG = { en: 'English', ta: 'Tamil', thanglish: 'Thanglish' };

/**
 * Traceability surface: the N tickets that were collapsed into this one
 * incident. Without this, consolidation is an unauditable black box — an
 * officer must be able to see the evidence behind "14 citizens reported this".
 *
 * Text is rendered as a React child (auto-escaped). No dangerouslySetInnerHTML
 * anywhere in this codebase: ticket text is citizen-supplied and untrusted.
 */
export function SourceTickets({ tickets = [], total }) {
  const [open, setOpen] = useState(false);
  const hidden = Math.max(0, (total ?? tickets.length) - tickets.length);

  return (
    <div className="border-t border-border">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full min-h-touch cursor-pointer items-center gap-2 px-4 py-3 text-left text-sm font-semibold hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <ChevronRight className={cn('size-4 transition-transform duration-200', open && 'rotate-90')} aria-hidden="true" />
        Source tickets ({total ?? tickets.length})
      </button>

      {open ? (
        <ul className="divide-y divide-border border-t border-border">
          {tickets.map((t) => (
            <li key={t.id} className="space-y-1.5 px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-muted-foreground">{t.source_ref}</span>
                <Badge variant="neutral">{LANG[t.lang] ?? t.lang}</Badge>
                {t.geo_confidence < 0.6 ? (
                  <Badge variant="asset">
                    <MapPinOff className="size-3" aria-hidden="true" />
                    Low geo {Math.round(t.geo_confidence * 100)}%
                  </Badge>
                ) : null}
              </div>
              <p className="text-sm">{t.text}</p>
              <p className="text-xs text-muted-foreground">Landmark: {t.landmark_text || 'not stated'}</p>
            </li>
          ))}
          {hidden > 0 ? (
            <li className="px-4 py-3 text-xs text-muted-foreground">
              {hidden} further ticket{hidden === 1 ? '' : 's'} not shown in this preview.
            </li>
          ) : null}
        </ul>
      ) : null}
    </div>
  );
}
