/**
 * Shared Intl.NumberFormat instance.
 * en-US uses comma as thousands separator and dot as decimal.
 * We replace commas with spaces to get the target format: 1 234 567.89
 */
const _formatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 10,
  useGrouping: true,
});

/**
 * Format a finished number for display.
 * Produces space thousands separators and always a dot decimal.
 * @param {number|string} value
 * @returns {string}
 */
export function formatNumber(value) {
  if (value === '' || value === null || value === undefined) return '';
  const num = typeof value === 'number' ? value : parseFloat(value);
  if (!isFinite(num)) return isNaN(num) ? 'Error' : (num > 0 ? '∞' : '-∞');
  return _formatter.format(num).replace(/,/g, ' ');
}

/**
 * Format a raw input string that is still being typed.
 * Preserves a trailing dot so the user can continue entering decimals.
 * @param {string} raw - e.g. "12345.", "-0.5", "Error"
 * @returns {string}
 */
export function formatInput(raw) {
  if (!raw || raw === '-') return raw || '0';
  if (raw === 'Error') return 'Error';
  const trailingDot = raw.endsWith('.');
  const num = parseFloat(raw);
  if (isNaN(num)) return raw;
  const result = formatNumber(num);
  return trailingDot ? result + '.' : result;
}
