import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** shadcn's standard class composer: clsx for conditionals, twMerge to resolve Tailwind conflicts. */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/** Fixed-decimal formatter for scores. Keeps ranking columns aligned in the mono face. */
export const fmt = (n, d = 1) => (typeof n === 'number' && Number.isFinite(n) ? n.toFixed(d) : '—');
