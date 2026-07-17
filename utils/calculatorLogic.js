/**
 * Perform a binary calculation using immediate-execution (left-to-right) model.
 * @param {number} a
 * @param {string} operator  One of '+' '−' '×' '÷'
 * @param {number} b
 * @returns {number|null}  null indicates division-by-zero
 */
export function calculate(a, operator, b) {
  switch (operator) {
    case '+': return a + b;
    case '−': return a - b;
    case '×': return a * b;
    case '÷': return b === 0 ? null : a / b;
    default:  return b;
  }
}

/**
 * Divide a value by 100.
 * @param {number} value
 * @returns {number}
 */
export function applyPercent(value) {
  return value / 100;
}

/**
 * Negate a value.
 * @param {number} value
 * @returns {number}
 */
export function applyNegate(value) {
  return -value;
}

/**
 * Count the digit characters in a raw input string.
 * Ignores sign, decimal point, and spaces.
 * @param {string} str
 * @returns {number}
 */
export function countDigits(str) {
  return (str.match(/\d/g) || []).length;
}
