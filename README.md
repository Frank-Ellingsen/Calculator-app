# Calculator App

A clean, modern calculator with a dark card on a light background, built with plain HTML, CSS, and JavaScript.

**Live URL:** `https://<your-username>.github.io/calculator-app/`

## Features

- 4×5 circular button grid with equal spacing
- 10-digit input limit with inline auto-hiding hint
- Space-separated thousands display (`1 234.56`)
- Keyboard support
- Type-based hover styles (control / digit / operator)
- Auto-deploy to GitHub Pages on push to `main`

## Quick start

```bash
npm install
npm run dev       # → http://localhost:5173/calculator-app/
npm run build     # → dist/
npm test          # run all Vitest unit tests
```

## Keyboard shortcuts

| Key | Action |
|-----|--------|
| `0`–`9` | Digit |
| `.` | Decimal |
| `+` `-` `*` `/` | Operators |
| `Enter` / `=` | Equals |
| `Backspace` | Delete last digit |
| `Escape` | All Clear |
| `%` | Percent |
