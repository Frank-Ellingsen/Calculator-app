# Calculator App — Developer Documentation

## Project Overview

Calculator App is a browser-based arithmetic calculator built with plain HTML, CSS, and JavaScript. It features a dark card centered on a light page, a circular 4×5 button grid, a 10-digit input cap with user feedback, dynamic space-thousands display formatting, full keyboard support, and automated deployment to GitHub Pages.

### Key Features

| Feature | Detail |
|---------|--------|
| 4×5 circular keypad | AC ⌫ % ÷ / 7–9 × / 4–6 − / 1–3 + / ± 0 . = |
| Layout | Light `#f0f2f5` page, `#1c1c1e` dark card, fixed `480px` width, centered |
| Button styles | Circular, equal size; type-based hover: control→gray, operator→orange, digit→dark gray |
| 10-digit input cap | Blocks extra digits per operand; backspace/operators remain available |
| Inline hint | "Max 10 digits" appears below display, auto-hides after 3 seconds |
| Display formatting | `Intl.NumberFormat` with space thousands separator and dot decimal (`1 234 567.89`) |
| Keyboard support | `0–9` `.` `+` `-` `*` `/` `Enter` `Backspace` `Escape` `%` |
| Calculator model | Immediate left-to-right execution (standard handheld behavior) |
| CI/CD | GitHub Actions deploys `dist/` to GitHub Pages on every push to `main` |

---

## Technical Stack

| Layer | Technology |
|-------|------------|
| Markup | HTML5 — semantic, accessible (`aria-live`, `role`, `aria-label`) |
| Styling | CSS3 — custom properties, Grid, Flexbox, `@media` responsive |
| Logic | Vanilla JavaScript — ES2022, private class fields, ES modules |
| Formatting | `Intl.NumberFormat` (built-in, no dependencies) |
| Build / dev server | [Vite 5](https://vitejs.dev/) |
| Testing | [Vitest 2](https://vitest.dev/) |
| Deployment | GitHub Actions → GitHub Pages |

**No runtime dependencies.** Vite and Vitest are development-only.

---

## Project Structure

```
calculator-app/
├── index.html                    # App shell and 4×5 button grid
├── styles.css                    # All visual styles and CSS variables
├── script.js                     # DOM binding and keyboard listener
├── calculator.js                 # Calculator state controller (no DOM)
├── utils/
│   ├── formatNumber.js           # Intl.NumberFormat display formatter
│   ├── formatNumber.spec.ts      # Formatter unit tests
│   ├── calculatorLogic.js        # Pure arithmetic functions
│   └── calculatorLogic.spec.ts   # Arithmetic unit tests
├── calculator.spec.ts            # Calculator controller unit tests
├── package.json
├── vite.config.js
├── .gitignore
├── README.md
├── DOCUMENTATION.md              # This file
└── .github/
    └── workflows/
        └── deploy-pages.yml      # Auto-deploy workflow
```

### Architecture

```
index.html
  └── script.js          (DOM adapter — thin layer, no state)
        ├── Calculator    (calculator.js — pure state machine)
        │     └── utils/calculatorLogic.js   (pure math functions)
        └── formatInput   (utils/formatNumber.js — display only)
```

**`calculator.js`** is the sole owner of state. It exposes a `Calculator` class whose constructor takes a single callback `onUpdate(rawValue: string, limitHit: boolean)`. Every input method (`inputDigit`, `inputOperator`, `inputEquals`, …) mutates internal state and calls that callback. No DOM access.

**`script.js`** creates one `Calculator` instance, wires button click delegation and keyboard events, and updates the DOM inside the callback.

**`utils/formatNumber.js`** — two exports:
- `formatNumber(value)` — formats a finished number.
- `formatInput(raw)` — formats an in-progress input string, preserving a trailing dot.

**`utils/calculatorLogic.js`** — four pure exports: `calculate`, `applyPercent`, `applyNegate`, `countDigits`.

---

## Setup Instructions

### Prerequisites

- Node.js 18 or later  
- npm 9 or later

### Install

```bash
cd calculator-app
npm install
```

### Run (development)

```bash
npm run dev
# Vite dev server → http://localhost:5173/calculator-app/
```

### Build (production)

```bash
npm run build
# Output → dist/
```

### Preview production build locally

```bash
npm run preview
```

### Run tests

```bash
npm test          # single run (CI mode)
npm run test:watch  # interactive watch mode
```

---

## Usage Guide

### Basic arithmetic

1. Click digit buttons to enter the first number.
2. Click an operator (`+` `−` `×` `÷`).
3. Enter the second number.
4. Click `=` to see the result.
5. Press `AC` at any time to reset.

### Keyboard shortcuts

| Key | Action |
|-----|--------|
| `0`–`9` | Digit input |
| `.` | Decimal point |
| `+` | Addition |
| `-` | Subtraction |
| `*` | Multiplication |
| `/` | Division |
| `Enter` or `=` | Equals |
| `Backspace` | Delete last digit |
| `Escape` | All Clear |
| `%` | Percent |

### 10-digit input limit

Each operand accepts at most **10 digit characters** (digits before and after the decimal, excluding the sign and decimal point).

- Extra digits are silently blocked.
- A hint `"Max 10 digits"` appears below the display and auto-hides after **3 seconds**.
- Backspace, operators, and `=` are always available regardless of limit state.
- Pressing an operator after a 10-digit first operand **re-arms digit entry** so the second operand can be entered normally from digit 1.

### Number formatting

The display uses `Intl.NumberFormat('en-US')` with commas replaced by spaces:

| Raw value | Displayed |
|-----------|-----------|
| `1234567` | `1 234 567` |
| `1234.56` | `1 234.56` |
| `-9876`   | `-9 876` |

Formatting is **display-only**. Internal calculation values are always unformatted raw numbers or strings.

### Chained operations (left-to-right model)

Pressing an operator before `=` resolves the pending operation immediately:

```
5 + 3 × 2 = ?
→ (5 + 3) × 2 = 16   (not 5 + (3×2) = 11)
```

### Repeated equals

Pressing `=` multiple times replays the last operation + operand:

```
5 + 3 = 8   →  = → 11   →  = → 14
```

---

## Deployment

### Automated — GitHub Actions

The workflow at `.github/workflows/deploy-pages.yml` runs on every push to `main`:

1. Checks out the repository.
2. Installs dependencies with `npm ci`.
3. Builds with `npm run build` → `dist/`.
4. Deploys `dist/` to GitHub Pages.

### First-time setup

1. Create a **public** GitHub repository named `calculator-app`.
2. Push the project:
   ```bash
   git init
   git add .
   git commit -m "feat: initial calculator app"
   git remote add origin https://github.com/<username>/calculator-app.git
   git push -u origin main
   ```
3. In the repository **Settings → Pages**, set the source to **"GitHub Actions"**.
4. The first workflow run deploys the app. Live at:  
   `https://<username>.github.io/calculator-app/`

---

## Testing

Tests are colocated with their source files and use the `.spec.ts` naming convention.

| File | Covers |
|------|--------|
| `utils/formatNumber.spec.ts` | `formatNumber` and `formatInput` — normal values, edge cases, empty/null/NaN |
| `utils/calculatorLogic.spec.ts` | `calculate` (all 4 ops + divide-by-zero + unknown op), `applyPercent`, `applyNegate`, `countDigits` |
| `calculator.spec.ts` | Full `Calculator` class: init, digit input, digit cap, decimal, operators, equals, repeat equals, AC, backspace, percent, negate, and the second-operand re-arm bug fix |

Run all tests:

```bash
npm test
```

### Key test scenarios

- All arithmetic operators including `0 ÷ 0`
- 10-digit cap: blocked on 11th digit (`limitHit = true`), re-arms correctly after operator
- Chained operations resolve left-to-right
- Repeated `=` replays last operation
- Backspace on single digit → `'0'`; backspace on `'Error'` → `'0'`; backspace is no-op after operator
- Negate twice restores original; negate on `'0'` is a no-op
- `formatInput` preserves trailing dot; passes `'Error'` through unchanged

---

## CSS Variables Reference

| Variable | Default | Purpose |
|----------|---------|---------|
| `--page-bg` | `#f0f2f5` | Page background |
| `--card-bg` | `#1c1c1e` | Calculator card background |
| `--card-width` | `480px` | Fixed card width |
| `--card-padding` | `32px` | Card inner padding |
| `--card-radius` | `28px` | Card corner radius |
| `--card-shadow` | layered shadow | Soft card drop shadow |
| `--btn-size` | `68px` | Circular button diameter |
| `--btn-gap` | `14px` | Equal gap between buttons in the grid |
| `--btn-digit-bg` | `#3a3a3c` | Digit button base background |
| `--btn-digit-hover` | `#505053` | Digit button hover background |
| `--btn-control-bg` | `#636366` | Control button base background |
| `--btn-control-hover` | `#7c7c7f` | Control button hover (light gray) |
| `--btn-operator-bg` | `#ff9500` | Operator button base background |
| `--btn-operator-hover` | `#ffb340` | Operator button hover (orange) |
| `--display-size` | `2.2rem` | Display font size |
| `--hint-color` | `#ff9500` | Hint message text color |
