import { cn } from '@/lib/utils';

/**
 * Reserves layout space while data loads. ui-ux-pro-max priority 3 flags
 * Cumulative Layout Shift (CLS < 0.1) — a spinner that collapses to content
 * of a different height is the exact failure this avoids.
 */
export function Skeleton({ className, ...props }) {
  return <div className={cn('animate-pulse rounded-md bg-muted', className)} aria-hidden="true" {...props} />;
}
