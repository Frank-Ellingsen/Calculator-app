import { describe, it, expect } from 'vitest';
import { formatNumber, formatInput } from './formatNumber.js';

describe('formatNumber', () => {
  it('formats zero', () => {
    expect(formatNumber(0)).toBe('0');
  });

  it('formats a 3-digit integer without separator', () => {
    expect(formatNumber(999)).toBe('999');
  });

  it('adds space as thousands separator for 4-digit numbers', () => {
    expect(formatNumber(1234)).toBe('1 234');
  });

  it('adds space separators for large numbers', () => {
    expect(formatNumber(1234567)).toBe('1 234 567');
  });

  it('formats decimal with dot separator', () => {
    expect(formatNumber(1234.56)).toBe('1 234.56');
  });

  it('preserves multiple decimal places', () => {
    expect(formatNumber(1.23456789)).toBe('1.23456789');
  });

  it('formats negative numbers with space separators', () => {
    expect(formatNumber(-1234)).toBe('-1 234');
  });

  it('returns empty string for empty string input', () => {
    expect(formatNumber('')).toBe('');
  });

  it('returns empty string for null', () => {
    expect(formatNumber(null)).toBe('');
  });

  it('returns empty string for undefined', () => {
    expect(formatNumber(undefined)).toBe('');
  });

  it('returns Error for NaN', () => {
    expect(formatNumber(NaN)).toBe('Error');
  });

  it('accepts a numeric string', () => {
    expect(formatNumber('5000')).toBe('5 000');
  });
});

describe('formatInput', () => {
  it('formats a plain integer string', () => {
    expect(formatInput('1234')).toBe('1 234');
  });

  it('preserves trailing dot while typing', () => {
    expect(formatInput('12345.')).toBe('12 345.');
  });

  it('formats a complete decimal string', () => {
    expect(formatInput('12345.67')).toBe('12 345.67');
  });

  it('passes through a lone minus sign', () => {
    expect(formatInput('-')).toBe('-');
  });

  it('handles zero string', () => {
    expect(formatInput('0')).toBe('0');
  });

  it('handles "0." while typing a decimal', () => {
    expect(formatInput('0.')).toBe('0.');
  });

  it('passes Error through unchanged', () => {
    expect(formatInput('Error')).toBe('Error');
  });

  it('returns "0" for empty or falsy input', () => {
    expect(formatInput('')).toBe('0');
  });
});
