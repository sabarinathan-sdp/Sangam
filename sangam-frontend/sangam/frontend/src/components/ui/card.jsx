import { cn } from '@/lib/utils';

export const Card = ({ className, ...p }) => (
  <section className={cn('rounded-lg border border-border bg-card text-card-foreground', className)} {...p} />
);
export const CardHeader = ({ className, ...p }) => (
  <header className={cn('flex items-center gap-3 border-b border-border px-4 py-3', className)} {...p} />
);
export const CardTitle = ({ className, ...p }) => (
  <h2 className={cn('font-display text-base font-semibold', className)} {...p} />
);
export const CardContent = ({ className, ...p }) => <div className={cn('p-4', className)} {...p} />;
