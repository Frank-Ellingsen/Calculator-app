import { calculate, applyPercent, applyNegate, countDigits } from './utils/calculatorLogic.js';

export const MAX_DIGITS = 10;

function createState() {
  return {
    currentInput: '0',
    previousValue: null,
    pendingOperator: null,
    shouldReset: false,    // true after operator press or equals — next digit starts fresh
    lastOperand: null,     // for repeated-equals replay
    lastOperator: null,
  };
}

/**
 * Calculator state controller — no DOM access.
 * All methods mutate state and invoke the onUpdate callback.
 *
 * @param {function(rawValue: string, limitHit: boolean): void} onUpdate
 */
export class Calculator {
  #state;
  #onUpdate;

  constructor(onUpdate) {
    this.#state = createState();
    this.#onUpdate = onUpdate;
    this.#notify();           // initialise display to '0'
  }

  #notify(limitHit = false) {
    this.#onUpdate(this.#state.currentInput, limitHit);
  }

  inputDigit(digit) {
    const s = this.#state;

    // After operator or equals: start a fresh entry for the new operand
    if (s.shouldReset) {
      s.currentInput = String(digit);
      s.shouldReset = false;
      this.#notify();
      return;
    }

    // Hard digit cap — block but keep backspace/operators available
    if (countDigits(s.currentInput) >= MAX_DIGITS) {
      this.#notify(true);
      return;
    }

    // Replace leading '0' with the incoming digit (unless entering a decimal)
    if (s.currentInput === '0') {
      s.currentInput = String(digit);
    } else {
      s.currentInput += String(digit);
    }
    this.#notify();
  }

  inputDecimal() {
    const s = this.#state;

    // After operator: start a fresh '0.' entry
    if (s.shouldReset) {
      s.currentInput = '0.';
      s.shouldReset = false;
      this.#notify();
      return;
    }

    // Only one decimal point allowed
    if (!s.currentInput.includes('.')) {
      s.currentInput += '.';
    }
    this.#notify();
  }

  inputOperator(op) {
    const s = this.#state;
    const currentNum = parseFloat(s.currentInput);

    if (s.pendingOperator !== null && !s.shouldReset) {
      // Chain: resolve the pending operation first, then start the next
      const result = calculate(s.previousValue, s.pendingOperator, currentNum);
      s.previousValue = result === null ? currentNum : result;
      s.currentInput = result === null ? 'Error' : String(result);
    } else {
      s.previousValue = currentNum;
    }

    s.pendingOperator = op;
    s.shouldReset = true;     // re-arms digit entry for the second operand
    s.lastOperand = null;
    s.lastOperator = null;
    this.#notify();
  }

  inputEquals() {
    const s = this.#state;
    let a, b, op;

    if (s.pendingOperator !== null) {
      a = s.previousValue;
      b = parseFloat(s.currentInput);
      op = s.pendingOperator;
      // Save for repeated-equals replay
      s.lastOperand = b;
      s.lastOperator = op;
    } else if (s.lastOperand !== null) {
      // Repeated equals: replay last operation against current display value
      a = parseFloat(s.currentInput);
      b = s.lastOperand;
      op = s.lastOperator;
    } else {
      // Nothing pending — redisplay as-is
      this.#notify();
      return;
    }

    const result = calculate(a, op, b);
    s.previousValue = null;
    s.pendingOperator = null;
    s.shouldReset = true;
    s.currentInput = result === null ? 'Error' : String(result);
    this.#notify();
  }

  inputPercent() {
    const s = this.#state;
    const num = parseFloat(s.currentInput);
    if (isNaN(num)) return;
    s.currentInput = String(applyPercent(num));
    s.shouldReset = false;
    this.#notify();
  }

  inputNegate() {
    const s = this.#state;
    if (s.currentInput === '0' || s.currentInput === 'Error') return;
    const num = parseFloat(s.currentInput);
    s.currentInput = String(applyNegate(num));
    this.#notify();
  }

  inputBackspace() {
    const s = this.#state;

    if (s.currentInput === 'Error') {
      s.currentInput = '0';
      this.#notify();
      return;
    }

    // After operator: no entry started yet — backspace is a no-op
    if (s.shouldReset) return;

    s.currentInput =
      s.currentInput.length <= 1 ? '0' : s.currentInput.slice(0, -1);
    this.#notify();
  }

  inputClear() {
    this.#state = createState();
    this.#notify();
  }

  /** Expose a shallow state copy for testing. */
  getState() {
    return { ...this.#state };
  }
}
