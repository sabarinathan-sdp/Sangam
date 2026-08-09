import { useState } from 'react';
import { motion } from 'framer-motion';
import { SCORE_TERMS } from '@/mocks/incidents';
import { cn, fmt } from '@/lib/utils';

const SEG_CLASS = {
  reach: 'bg-primary',
  hazard: 'bg-destructive',
  reopens: 'bg-emphasis',
  vulnerability: 'bg-warning',
  age: 'bg-brand',
};

/**
 * The core-idea component: a priority score rendered as its own arithmetic.
 * Every segment is a keyboard-reachable button, and the literal equation is
 * printed below, so an officer can reconstruct the rank by hand in a council
 * meeting. Nothing here is model-generated prose.
 */
export function ScoreAnatomy({ score, components, weightsVersion }) {
  const [active, setActive] = useState(null);
  const total = SCORE_TERMS.reduce((s, t) => s + (components?.[t.key] ?? 0), 0) || 1;
  const present = SCORE_TERMS.filter((t) => (components?.[t.key] ?? 0) > 0);

  return (
    <div className="space-y-3">
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-3xl font-semibold text-emphasis dark:text-[#4ade80]">{fmt(score)}</span>
        <span className="text-xs text-muted-foreground">
          priority score · weights {weightsVersion ?? '—'}
        </span>
      </div>

      <div className="flex h-8 overflow-hidden rounded-md border border-border" role="group" aria-label="Score components">
        {present.map((t) => {
          const v = components[t.key];
          return (
            <motion.button
              key={t.key}
              type="button"
              onClick={() => setActive(active === t.key ? null : t.key)}
              initial={{ flexGrow: 0 }}
              animate={{ flexGrow: v / total }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className={cn(
                SEG_CLASS[t.key],
                'min-w-[4px] cursor-pointer transition-[filter] duration-200 hover:brightness-110',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
              )}
              aria-label={`${t.label}: ${fmt(v, 2)} points. ${t.help}`}
              aria-pressed={active === t.key}
            />
          );
        })}
      </div>

      <dl className="space-y-0.5">
        {SCORE_TERMS.map((t) => {
          const v = components?.[t.key] ?? 0;
          return (
            <div
              key={t.key}
              className={cn(
                'flex items-center gap-2 rounded-sm px-1.5 py-1 text-sm',
                active === t.key && 'bg-accent',
              )}
            >
              <span className={cn('size-3 shrink-0 rounded-sm', SEG_CLASS[t.key])} aria-hidden="true" />
              <dt className="flex-1">{t.label}</dt>
              <dd className="font-mono tabular-nums text-muted-foreground">+{fmt(v, 2)}</dd>
            </div>
          );
        })}
      </dl>

      {active ? (
        <p className="rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
          {SCORE_TERMS.find((t) => t.key === active)?.help}
        </p>
      ) : null}

      <p className="break-words border-t border-dashed border-border pt-2 font-mono text-xs text-muted-foreground">
        total = {present.map((t) => `${t.key} ${fmt(components[t.key], 2)}`).join(' + ')} = {fmt(score, 2)}
      </p>
    </div>
  );
}
