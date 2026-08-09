import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/**
 * Badges never carry meaning by colour alone — every variant renders a text
 * label (ui-ux-pro-max priority 10: "Relying on color alone to convey meaning"
 * is an anti-pattern, and priority 1 accessibility for colour-blind users).
 */
const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 font-mono text-xs font-semibold uppercase tracking-wide',
  {
    variants: {
      variant: {
        neutral: 'bg-muted text-muted-foreground',
        hazard: 'bg-destructive text-destructive-foreground',
        asset: 'bg-warning-surface text-warning',
        confidence: 'bg-accent text-accent-foreground',
      },
    },
    defaultVariants: { variant: 'neutral' },
  },
);

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
export { badgeVariants };
