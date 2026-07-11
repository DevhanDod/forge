# Calculator

A fully functional, accessible calculator built with **HTML5**, **CSS3**, and **vanilla JavaScript (ES2022)**. No frameworks, no external libraries, no build step — open `index.html` in any modern browser and it works.

---

## Table of Contents

- [Features](#features)
- [Project Structure](#project-structure)
- [Running Locally](#running-locally)
- [Running the Tests](#running-the-tests)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [UI & Color Palette](#ui--color-palette)
- [Layout](#layout)
- [Architecture Notes](#architecture-notes)
- [Browser Compatibility](#browser-compatibility)
- [Deployment](#deployment)
- [Manual Testing Checklist](#manual-testing-checklist)

---

## Features

| Feature | Details |
|---|---|
| **Basic operations** | Addition `+`, Subtraction `−`, Multiplication `×`, Division `÷` |
| **Decimal input** | One decimal point per operand; `0.` prefix added automatically |
| **Leading-zero handling** | `0 → 5` gives `5` (not `05`); `5 → 0` gives `50` |
| **Chained calculations** | Pressing an operator after a result chains without `=` first |
| **Operator replacement** | Pressing a second operator before typing a second operand swaps the first |
| **Division-by-zero** | Displays `Error`; next input resets the screen automatically |
| **DEL** | Removes the last character; falls back to `0` on a single-digit operand |
| **C (Clear)** | Resets all state including error conditions |
| **Keyboard support** | Full numeric and operator keyboard navigation |
| **Accessible** | `aria-label` on every button, `aria-live` display region, `:focus-visible` ring |
| **Responsive** | Fluid between 320 px and 500 px; centred on all screen sizes |
| **Reduced-motion** | Respects `prefers-reduced-motion: reduce` — disables transform animations |

---

## Project Structure

```
calculator/
├── index.html              # Semantic HTML5 markup and 4-column button grid
├── style.css               # CSS Grid layout, colour palette, hover/active animations
├── script.js               # ES-module business logic (pure functions) + DOM wiring
├── package.json            # { "type": "module" } + "test" script entry
├── tests/
│   └── calculator.test.js  # Node.js built-in test-runner suite (node:test)
└── README.md               # This file
```

---

## Running Locally

No build step is required. Serve the `calculator/` directory with any static-file server:

```bash
# Python 3 (no install needed)
python3 -m http.server 8080 --directory calculator/

# Node.js (via npx, no global install)
npx serve calculator/

# VS Code — right-click index.html → "Open with Live Server"
```

Then open <http://localhost:8080> in your browser.

> **Note:** Because `script.js` uses `type="module"`, browsers enforce CORS and will block
> direct `file://` URLs in some configurations. A local server (even `python3 -m http.server`)
> avoids this.

---

## Running the Tests

**Requirement: Node.js 18 or later** (no `npm install` needed — the suite uses the built-in `node:test` module).

```bash
# From the repo root
node --test calculator/tests/

# Or via the npm script (from inside the calculator/ directory)
cd calculator
npm test
```

The test suite exercises all exported functions across isolated test groups:

| Module | Exported symbols tested |
|---|---|
| Pure arithmetic | `calculate`, `formatNumber` |
| State mutations | `appendNumber`, `chooseOperator`, `deleteNumber`, `clear` |
| Equals path | `pressEquals` (via `handleKeyboardInput` `Enter`/`=`) |
| Keyboard routing | `handleKeyboardInput` (all mapped keys + unknown-key no-throw) |
| Test support | `getState`, `resetState` |

Each `describe` block calls `resetState()` in `beforeEach` for full isolation.

---

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `0` – `9` | Digit input |
| `.` | Decimal point |
| `+` | Addition |
| `-` | Subtraction |
| `*` | Multiplication (maps to `×`) |
| `/` | Division (maps to `÷`) |
| `Enter` or `=` | Evaluate result |
| `Backspace` | Delete last character |
| `Escape` | Clear all (reset) |

The keyboard handler calls `event.preventDefault()` for every matched key, suppressing browser defaults such as the Firefox Quick-Find bar (`/`) and backward navigation (`Backspace`).

---

## UI & Color Palette

All colours are applied via CSS attribute selectors — no inline styles, no utility classes.

| Element | CSS property | Value |
|---|---|---|
| Page background | `background-color` | `#f5f5f5` |
| Calculator card | `background-color` | `#ffffff` |
| Display background | `background-color` | `#1f2937` |
| Display primary text | `color` | `#f9fafb` |
| Display secondary text | `color` | `#9ca3af` |
| Digit buttons | `background-color` | `#ffffff` / `color: #111827` |
| Operator buttons | `background-color` | `#fffbeb` / `color: #92400e` |
| Equals button | `background-color` | `#4f46e5` / `color: #ffffff` |
| Clear / DEL buttons | `background-color` | `#fff1f2` / `color: #991b1b` |
| Focus ring | `outline` | `3px solid #4f46e5` |
| Grid gap / hairlines | `background-color` (on `#buttons`) | `#e5e7eb` |

**Typography:** System-font stack (`-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `Roboto`, …). The primary display line uses `font-weight: 300` and fluid sizing (`clamp(1.75rem, 9vw, 2.5rem)`). JavaScript shrinks the font further for results longer than 9 or 14 characters.

**Animations:** Buttons scale to `0.92` on `:active` with an `0.08 s ease` transition. Keyboard presses receive the same animation via a `key-active` CSS class applied for 100 ms. Both are disabled under `prefers-reduced-motion: reduce`.

---

## Layout

The button grid uses **CSS Grid** with four equal columns (`repeat(4, 1fr)`). The `1 px` `gap` on the `#buttons` container doubles as visible hairline separators (the gap background colour shows through).

```
┌─────────────────────────────┐
│         Display             │  dark panel, right-aligned text
├──────┬──────┬──────┬────────┤
│  7   │  8   │  9   │   ÷   │
├──────┼──────┼──────┼────────┤
│  4   │  5   │  6   │   ×   │
├──────┼──────┼──────┼────────┤
│  1   │  2   │  3   │   −   │
├──────┼──────┼──────┼────────┤
│  0   │  .   │  =   │   +   │
├────────────┬──────────────┤
│     C      │     DEL      │  C: grid-column span 2 (cols 1–2)
└────────────┴──────────────┘  DEL: grid-column span 2 (cols 3–4)
```

The calculator card is fluid between `320 px` (minimum) and `500 px` (maximum), implemented with `width: min(500px, 100%)`. It is always centred via flexbox on `<body>`.

---

## Architecture Notes

### State machine

All mutable state lives in a single module-scoped object. Tests access it via `getState()` (shallow copy) and reset it via `resetState()`.

```js
const state = {
  currentOperand:    string,   // Primary display line — current input or computed result
  previousOperand:   string,   // First operand, stored when operator is pressed
  operator:          string,   // Pending operator glyph: '+' | '-' | '×' | '÷' | ''
  shouldResetScreen: boolean,  // true → next appendNumber() starts fresh
};
```

### Key state transitions

| Action | `shouldResetScreen` | Notes |
|---|---|---|
| Press a digit | `false` | Resets to `false` after clearing on reset |
| Press an operator | `true` | Set after storing `previousOperand` |
| Press `=` / `Enter` | `true` | Set after writing result to `currentOperand` |
| Press `C` | `false` | Full reset via `resetState()` |
| Press `DEL` on `Error` | `false` | Recovers to `'0'` |

**Operator-replacement rule:** When `chooseOperator` is called while `shouldResetScreen` is `true` and an operator is already stored (i.e. the user has not yet typed a second operand), only the stored operator is replaced. `previousOperand` is unchanged and no calculation is performed.

**Equals no-op rule:** Pressing `=` with no operator stored leaves all state unchanged (display, operands, and `shouldResetScreen` are unmodified).

### Operator tokens

The Unicode button glyphs `×` and `÷` are used as operator tokens throughout the logic. The keyboard handler maps `*` → `×` and `/` → `÷` before passing to `chooseOperator`.

### Division-by-zero sentinel

`calculate()` returns the **string `'Error'`** — not `NaN`, `Infinity`, `null`, or a Symbol — when the divisor is zero. `updateDisplay()` renders it verbatim. `shouldResetScreen` is set to `true` whenever `currentOperand === 'Error'` so the display self-heals on the next key press.

### Event delegation

A single `click` listener on `#buttons` handles all button presses using `event.target.closest('button')`. Each button encodes its action and value in `data-*` attributes (`data-number`, `data-operator`, `data-equals`, `data-clear`, `data-delete`). This keeps the listener count at one regardless of how many buttons exist.

### Testability

`script.js` is a standard ES module. All functions are named exports. The `updateDisplay()` function is a no-op when `document` is not defined, allowing the full test suite to run under Node.js without a DOM shim. DOM wiring (event listeners and the initial `updateDisplay()` call) is gated on `typeof document !== 'undefined'`.

---

## Browser Compatibility

Requires **ES2022 module support** (`import`/`export`, `?.`, template literals). Supported in all browsers released after mid-2020.

| Browser | Minimum supported version |
|---|---|
| Google Chrome | 80+ |
| Mozilla Firefox | 78+ |
| Microsoft Edge | 80+ |
| Apple Safari | 14+ |

No transpilation or polyfills are required.

---

## Deployment

The calculator is a fully static site. Deploy by copying the four files to any static host:

```
index.html  style.css  script.js  package.json (optional — only needed for tests)
```

**Examples:**

```bash
# GitHub Pages — push to gh-pages branch or configure Pages to serve from /calculator
git subtree push --prefix calculator origin gh-pages

# Netlify / Vercel — drag-and-drop the calculator/ folder in the dashboard

# Cloudflare Pages — connect the repo and set "Build output directory" to calculator/

# Any web server — rsync or scp the four files to your document root
rsync -av calculator/ user@host:/var/www/html/calculator/
```

No server-side processing, no database, no environment variables.

---

## Manual Testing Checklist

Use this checklist to verify the calculator after any code change. Each item describes the input sequence, the expected display output, and the pass criterion.

### Basic operations

- [ ] **Addition** — press `1`, `2`, `+`, `8`, `=` → display shows `20`
- [ ] **Subtraction** — press `1`, `0`, `−`, `3`, `=` → display shows `7`
- [ ] **Multiplication** — press `4`, `×`, `5`, `=` → display shows `20`
- [ ] **Division** — press `1`, `0`, `÷`, `2`, `=` → display shows `5`

### Number input

- [ ] **Leading-zero replacement** — press `0` then `5` → display shows `5` (not `05`)
- [ ] **Trailing zero** — press `5` then `0` → display shows `50`
- [ ] **Zero stays zero** — press `0` repeatedly → display stays `0`
- [ ] **Decimal — basic** — press `1`, `.`, `5` → display shows `1.5`
- [ ] **Decimal — leading** — press `.` from initial state → display shows `0.`
- [ ] **Decimal — guard** — press `1`, `.`, `2`, `.`, `5` → display shows `1.25` (second `.` ignored)

### Chained and continued calculations

- [ ] **Continued calc** — `10 + 5 = 15`, then `+ 5 =` → display shows `20`
- [ ] **Chained without equals** — press `8`, `+`, `2`, `×`, `3`, `=` → display shows `30` (evaluates `8+2` first, then `×3`)

### Operator behaviour

- [ ] **Operator replacement** — press `8`, `+`, then immediately `×` → secondary line shows `8 ×`; pressing `2`, `=` gives `16` (not `16` from `8+2`)
- [ ] **Equals no-op** — press `7`, then `=` immediately → display stays `7`, nothing changes

### Clear and Delete

- [ ] **C clears everything** — enter any calculation, press `C` → display resets to `0`, secondary line clears
- [ ] **DEL removes last digit** — press `1`, `2`, `3`, `DEL` → display shows `12`
- [ ] **DEL on single digit** — press `5`, `DEL` → display shows `0`
- [ ] **DEL on decimal** — press `1`, `.`, `5`, `DEL` → display shows `1.`; press `DEL` again → shows `1`
- [ ] **DEL stays `0`** — press `DEL` from initial `0` state → display stays `0`

### Error handling

- [ ] **Division by zero** — press `1`, `0`, `÷`, `0`, `=` → display shows `Error`
- [ ] **Recovery from Error** — after `Error`, press any digit → display resets and shows that digit
- [ ] **C clears Error** — after `Error`, press `C` → display shows `0`, all state reset

### Keyboard input

- [ ] **Digit keys** — press `1`–`9` on keyboard → corresponding digit appears
- [ ] **`*` maps to ×** — press `6`, `*`, `7`, `Enter` → display shows `42`
- [ ] **`/` maps to ÷** — press `9`, `/`, `3`, `Enter` → display shows `3`
- [ ] **`Enter` equals** — press `8`, `+`, `2`, `Enter` → display shows `10`
- [ ] **`=` key equals** — press `8`, `+`, `2`, `=` (keyboard) → display shows `10`
- [ ] **`Backspace` deletes** — press `1`, `2`, `3`, `Backspace` → display shows `12`
- [ ] **`Escape` clears** — press `5`, `+`, `Escape` → display resets to `0`
- [ ] **Button flash** — each keyboard press briefly highlights the matching on-screen button

### Display and layout

- [ ] **Right-aligned text** — all display values are right-aligned
- [ ] **Long numbers** — enter a 10+ digit number → text shrinks or truncates without overflowing the display
- [ ] **Secondary line** — after pressing an operator, the first operand and operator symbol appear above the primary line
- [ ] **Secondary line clears** — after pressing `=`, the secondary line is empty

### Responsive layout

- [ ] **Desktop (> 500 px viewport)** — calculator is centred, maximum width 500 px
- [ ] **Tablet (768 px)** — calculator is centred, buttons are comfortably sized
- [ ] **Mobile (375 px)** — calculator fills the screen width, buttons are tap-friendly
- [ ] **Minimum (320 px)** — calculator is not clipped; no horizontal scroll

### Accessibility

- [ ] **Keyboard focus** — tabbing through buttons shows a visible `3 px` indigo focus ring
- [ ] **Screen reader** — display region announces changes (uses `aria-live="polite"`)
- [ ] **aria-label** — every button has a descriptive `aria-label` (verify in DevTools)
