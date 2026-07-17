import { Calculator } from './calculator.js';
import { formatInput } from './utils/formatNumber.js';

const displayEl = document.getElementById('display');
const hintEl    = document.getElementById('hint');
let hintTimer   = null;

function showHint(msg) {
  hintEl.textContent = msg;
  hintEl.classList.add('visible');
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => hintEl.classList.remove('visible'), 3000);
}

const calc = new Calculator((rawValue, limitHit) => {
  displayEl.textContent = formatInput(rawValue);
  if (limitHit) showHint('Max 10 digits');
});

// ── Button clicks ──────────────────────────────────────────────────────────────
document.getElementById('buttons').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;

  switch (btn.dataset.action) {
    case 'digit':    calc.inputDigit(btn.dataset.value);    break;
    case 'decimal':  calc.inputDecimal();                   break;
    case 'operator': calc.inputOperator(btn.dataset.value); break;
    case 'equals':   calc.inputEquals();                    break;
    case 'percent':  calc.inputPercent();                   break;
    case 'negate':   calc.inputNegate();                    break;
    case 'backspace': calc.inputBackspace();                break;
    case 'clear':    calc.inputClear();                     break;
  }
});

// ── Keyboard ───────────────────────────────────────────────────────────────────
document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9')          { calc.inputDigit(e.key);        return; }
  if (e.key === '.')                           { calc.inputDecimal();           return; }
  if (e.key === '+')                           { calc.inputOperator('+');       return; }
  if (e.key === '-')                           { calc.inputOperator('−');       return; }
  if (e.key === '*')                           { calc.inputOperator('×');       return; }
  if (e.key === '/')                           { e.preventDefault(); calc.inputOperator('÷'); return; }
  if (e.key === 'Enter' || e.key === '=')     { calc.inputEquals();            return; }
  if (e.key === 'Backspace')                  { calc.inputBackspace();         return; }
  if (e.key === 'Escape')                     { calc.inputClear();             return; }
  if (e.key === '%')                          { calc.inputPercent();           return; }
});
