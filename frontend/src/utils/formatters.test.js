import { describe, expect, it } from 'vitest';
import { DEFAULT_PAIRS, VAULT_CATEGORIES, formatINR } from './formatters';

describe('formatters', () => {
  it('formats INR amounts with Indian grouping', () => {
    expect(formatINR(100000)).toBe('₹1,00,000');
    expect(formatINR(0)).toBe('₹0');
    expect(formatINR(null)).toBe('₹0');
  });

  it('defines exactly two default identity pairs', () => {
    expect(DEFAULT_PAIRS.map((p) => p.id)).toEqual(['legal', 'casual']);
  });

  it('includes core vault categories', () => {
    expect(VAULT_CATEGORIES).toContain('Banking');
    expect(VAULT_CATEGORIES).toContain('Government');
    expect(VAULT_CATEGORIES).toContain('Property');
  });
});
