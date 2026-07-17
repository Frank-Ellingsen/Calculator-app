import { describe, it, expect } from 'vitest';
import { calculate, applyPercent, applyNegate, countDigits } from './calculatorLogic.js';

describe('calculate', () => {
  it('adds two integers', () => {
    expect(calculate(2, '+', 3)).toBe(5);
  });

  it('subtracts second from first', () => {
    expect(calculate(10, '−', 4)).toBe(6);
  });

  it('multiplies two numbers', () => {
    expect(calculate(6, '×', 7)).toBe(42);
  });

  it('divides first by second', () => {
    expect(calculate(10, '÷', 4)).toBe(2.5);
  });

  it('returns null on division by zero', () => {
    expect(calculate(5, '÷', 0)).toBeNull();
  });

  it('returns null on 0 ÷ 0', () => {
    expect(calculate(0, '÷', 0)).toBeNull();
  });

  it('handles negative operands', () => {
    expect(calculate(-3, '×', -4)).toBe(12);
  });

  it('handles decimal operands', () => {
    expect(calculate(1.5, '+', 2.5)).toBe(4);
  });

  it('returns b for an unknown operator', () => {
    expect(calculate(10, '??', 7)).toBe(7);
  });
});

describe('applyPercent', () => {
  it('divides by 100', () => {
    expect(applyPercent(50)).toBe(0.5);
  });

  it('handles 100%', () => {
    expect(applyPercent(100)).toBe(1);
  });

  it('handles zero', () => {
    expect(applyPercent(0)).toBe(0);
  });

  it('handles small decimals', () => {
    expect(applyPercent(0.1)).toBeCloseTo(0.001);
  });
});

describe('applyNegate', () => {
  it('negates a positive integer', () => {
    expect(applyNegate(5)).toBe(-5);
  });

  it('negates a negative integer', () => {
    expect(applyNegate(-5)).toBe(5);
  });

  it('negates a decimal', () => {
    expect(applyNegate(3.14)).toBeCloseTo(-3.14);
  });
});

describe('countDigits', () => {
  it('counts all digits in an integer string', () => {
    expect(countDigits('12345')).toBe(5);
  });

  it('counts digits in a decimal string, excluding the dot', () => {
    expect(countDigits('12.345')).toBe(5);
  });

  it('ignores the minus sign', () => {
    expect(countDigits('-123')).toBe(3);
  });

  it('returns 0 for an empty string', () => {
    expect(countDigits('')).toBe(0);
  });

  it('counts exactly 10 digits', () => {
    expect(countDigits('1234567890')).toBe(10);
  });
});
