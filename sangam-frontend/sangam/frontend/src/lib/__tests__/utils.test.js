import { describe, it, expect } from 'vitest';
import { cn, fmt } from '../utils';

describe('cn', () => {
  it('resolves conflicting Tailwind classes to the last one', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4');
  });
  it('drops falsy conditionals', () => {
    expect(cn('a', false && 'b', null, 'c')).toBe('a c');
  });
});

describe('fmt', () => {
  it('formats scores to a fixed width so columns align', () => {
    expect(fmt(10.849)).toBe('10.8');
    expect(fmt(2.191, 2)).toBe('2.19');
  });
  it('returns an em dash for missing or non-finite values', () => {
    expect(fmt(undefined)).toBe('—');
    expect(fmt(NaN)).toBe('—');
    expect(fmt(Infinity)).toBe('—');
  });
});
