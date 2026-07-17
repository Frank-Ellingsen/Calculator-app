import { describe, it, expect, vi } from 'vitest';
import { Calculator, MAX_DIGITS } from './calculator.js';

function makeCalc() {
  const cb = vi.fn();
  const calc = new Calculator(cb);
  return { calc, cb };
}

// ── Initialisation ──────────────────────────────────────────────────────────
describe('Calculator — initialisation', () => {
  it('calls onUpdate with "0" and limitHit=false on construction', () => {
    const { cb } = makeCalc();
    expect(cb).toHaveBeenCalledWith('0', false);
  });
});

// ── Digit input ─────────────────────────────────────────────────────────────
describe('Calculator — digit input', () => {
  it('replaces the leading zero with the first digit', () => {
    const { calc, cb } = makeCalc();
    calc.inputDigit('5');
    expect(cb).toHaveBeenLastCalledWith('5', false);
  });

  it('appends consecutive digits', () => {
    const { calc, cb } = makeCalc();
    calc.inputDigit('1');
    calc.inputDigit('2');
    calc.inputDigit('3');
    expect(cb).toHaveBeenLastCalledWith('123', false);
  });

  it(`blocks input beyond ${MAX_DIGITS} digits and sets limitHit=true`, () => {
    const { calc, cb } = makeCalc();
    '1234567890'.split('').forEach((d) => calc.inputDigit(d));
    calc.inputDigit('9');
    expect(cb).toHaveBeenLastCalledWith('1234567890', true);
  });

  it('does not mutate currentInput when limit is hit', () => {
    const { calc } = makeCalc();
    '1234567890'.split('').forEach((d) => calc.inputDigit(d));
    calc.inputDigit('9');
    expect(calc.getState().currentInput).toBe('1234567890');
  });
});

// ── Decimal ─────────────────────────────────────────────────────────────────
describe('Calculator — decimal input', () => {
  it('appends a dot to an integer', () => {
    const { calc, cb } = makeCalc();
    calc.inputDigit('5');
    calc.inputDecimal();
    expect(cb).toHaveBeenLastCalledWith('5.', false);
  });

  it('prevents a second decimal point', () => {
    const { calc } = makeCalc();
    calc.inputDigit('5');
    calc.inputDecimal();
    calc.inputDecimal();
    expect((calc.getState().currentInput.match(/\./g) || []).length).toBe(1);
  });

  it('starts "0." when pressed after an operator', () => {
    const { calc, cb } = makeCalc();
    calc.inputDigit('5');
    calc.inputOperator('+');
    calc.inputDecimal();
    expect(cb).toHaveBeenLastCalledWith('0.', false);
  });
});

// ── Operators ────────────────────────────────────────────────────────────────
describe('Calculator — operator input', () => {
  it('re-arms digit entry after operator (shouldReset=true)', () => {
    const { calc } = makeCalc();
    calc.inputDigit('5');
    calc.inputOperator('+');
    calc.inputDigit('3');
    expect(calc.getState().currentInput).toBe('3');
  });

  it('chains left-to-right: resolves pending op before setting new one', () => {
    const { calc } = makeCalc();
    calc.inputDigit('5');
    calc.inputOperator('+');
    calc.inputDigit('3');
    calc.inputOperator('+');     // resolves 5+3=8
    expect(calc.getState().previousValue).toBe(8);
  });
});

// ── Equals ───────────────────────────────────────────────────────────────────
describe('Calculator — equals', () => {
  it('computes addition', () => {
    const { calc, cb } = makeCalc();
    calc.inputDigit('8');
    calc.inputOperator('+');
    calc.inputDigit('4');
    calc.inputEquals();
    expect(cb).toHaveBeenLastCalledWith('12', false);
  });

  it('computes subtraction', () => {
    const { calc, cb } = makeCalc();
    calc.inputDigit('9');
    calc.inputOperator('−');
    calc.inputDigit('3');
    calc.inputEquals();
    expect(cb).toHaveBeenLastCalledWith('6', false);
  });

  it('computes multiplication', () => {
    const { calc, cb } = makeCalc();
    calc.inputDigit('6');
    calc.inputOperator('×');
    calc.inputDigit('7');
    calc.inputEquals();
    expect(cb).toHaveBeenLastCalledWith('42', false);
  });

  it('computes division', () => {
    const { calc, cb } = makeCalc();
    calc.inputDigit('9');
    calc.inputOperator('÷');
    calc.inputDigit('3');
    calc.inputEquals();
    expect(cb).toHaveBeenLastCalledWith('3', false);
  });

  it('shows "Error" on division by zero', () => {
    const { calc, cb } = makeCalc();
    calc.inputDigit('5');
    calc.inputOperator('÷');
    calc.inputDigit('0');
    calc.inputEquals();
    expect(cb).toHaveBeenLastCalledWith('Error', false);
  });

  it('repeats the last operation on consecutive equals presses', () => {
    const { calc, cb } = makeCalc();
    calc.inputDigit('5');
    calc.inputOperator('+');
    calc.inputDigit('3');
    calc.inputEquals();          // 5+3 = 8
    calc.inputEquals();          // 8+3 = 11
    expect(cb).toHaveBeenLastCalledWith('11', false);
  });

  it('repeats three times', () => {
    const { calc, cb } = makeCalc();
    calc.inputDigit('2');
    calc.inputOperator('+');
    calc.inputDigit('2');
    calc.inputEquals();          // 4
    calc.inputEquals();          // 6
    calc.inputEquals();          // 8
    expect(cb).toHaveBeenLastCalledWith('8', false);
  });
});

// ── AC / Backspace ────────────────────────────────────────────────────────────
describe('Calculator — AC and backspace', () => {
  it('AC resets display to "0"', () => {
    const { calc, cb } = makeCalc();
    calc.inputDigit('9');
    calc.inputClear();
    expect(cb).toHaveBeenLastCalledWith('0', false);
  });

  it('AC clears pending operator', () => {
    const { calc } = makeCalc();
    calc.inputDigit('5');
    calc.inputOperator('+');
    calc.inputClear();
    expect(calc.getState().pendingOperator).toBeNull();
  });

  it('backspace removes the last character', () => {
    const { calc, cb } = makeCalc();
    calc.inputDigit('1');
    calc.inputDigit('2');
    calc.inputDigit('3');
    calc.inputBackspace();
    expect(cb).toHaveBeenLastCalledWith('12', false);
  });

  it('backspace on a single digit resets to "0"', () => {
    const { calc, cb } = makeCalc();
    calc.inputDigit('7');
    calc.inputBackspace();
    expect(cb).toHaveBeenLastCalledWith('0', false);
  });

  it('backspace clears "Error" to "0"', () => {
    const { calc, cb } = makeCalc();
    calc.inputDigit('5');
    calc.inputOperator('÷');
    calc.inputDigit('0');
    calc.inputEquals();
    calc.inputBackspace();
    expect(cb).toHaveBeenLastCalledWith('0', false);
  });

  it('backspace is a no-op immediately after an operator', () => {
    const { calc } = makeCalc();
    calc.inputDigit('5');
    calc.inputOperator('+');
    const stateBeforeBackspace = calc.getState().currentInput;
    calc.inputBackspace();
    expect(calc.getState().currentInput).toBe(stateBeforeBackspace);
  });
});

// ── Percent and Negate ────────────────────────────────────────────────────────
describe('Calculator — percent and negate', () => {
  it('percent divides current input by 100', () => {
    const { calc, cb } = makeCalc();
    calc.inputDigit('5');
    calc.inputDigit('0');
    calc.inputPercent();
    expect(cb).toHaveBeenLastCalledWith('0.5', false);
  });

  it('negate flips a positive number to negative', () => {
    const { calc, cb } = makeCalc();
    calc.inputDigit('7');
    calc.inputNegate();
    expect(cb).toHaveBeenLastCalledWith('-7', false);
  });

  it('negate applied twice restores the original value', () => {
    const { calc, cb } = makeCalc();
    calc.inputDigit('7');
    calc.inputNegate();
    calc.inputNegate();
    expect(cb).toHaveBeenLastCalledWith('7', false);
  });

  it('negate on "0" is a no-op', () => {
    const { calc } = makeCalc();
    const callsBefore = vi.mocked(calc).length;
    calc.inputNegate();
    expect(calc.getState().currentInput).toBe('0');
  });
});

// ── 10-digit limit + operator transition (bug fix) ───────────────────────────
describe('Calculator — 10-digit limit and second-operand re-arm', () => {
  it('allows fresh second-operand entry after a max-length first operand + operator', () => {
    const { calc, cb } = makeCalc();
    '1234567890'.split('').forEach((d) => calc.inputDigit(d));
    calc.inputOperator('+');
    calc.inputDigit('5');       // must NOT be blocked
    expect(calc.getState().currentInput).toBe('5');
    expect(cb).toHaveBeenLastCalledWith('5', false);
  });

  it('enforces the limit independently on the second operand', () => {
    const { calc, cb } = makeCalc();
    calc.inputDigit('1');
    calc.inputOperator('+');
    '9876543210'.split('').forEach((d) => calc.inputDigit(d));
    calc.inputDigit('7');       // 11th digit of second operand → blocked
    expect(cb).toHaveBeenLastCalledWith('9876543210', true);
  });
});
