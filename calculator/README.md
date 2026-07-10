# Calculator

A fully functional, accessible calculator built with HTML5, CSS3, and vanilla JavaScript (ES2022). No frameworks, no external libraries, no build step required — open `index.html` in any modern browser.

---

## Features

- **Four basic operations** — addition, subtraction, multiplication, division
- **Decimal input** — single decimal point per operand, correct leading-zero handling
- **Chained calculations** — pressing an operator after a result chains without pressing `=` first
- **Operator replacement** — pressing a second operator before typing a second operand replaces the first
- **Division-by-zero handling** — displays `Error`; next input resets automatically
- **DEL** — removes the last character; falls back to `0` on a single-digit operand
- **C (Clear)** — resets all state including error conditions
- **Keyboard support** — full numeric and operator keyboard navigation (see shortcuts below)
- **Accessible** — `aria-label` on every button, `aria-live` display region, `:focus-visible` ring
- **Responsive** — fluid between 320 px and 500 px; centred on all screen sizes

---

## Project Structure

```
calculator/
├── index.html          # Semantic HTML markup and button grid
├── style.css           # CSS Grid layout, colour palette, animations
├── script.js           # ES-module business logic + DOM wiring
├── package.json        # { "type": "module" } + test script
├── tests/
│   └── calculator.test.js   # Node.js built-in test-runner suite
└── README.md
```

---

## Running Locally

No build step required — serve the directory with any static file server:

```bash
# Python 3
python3 -m http.server 8080 --directory calculator/

# Node.js (npx)
npx serve calculator/

# VS Code Live Server extension
# Right-click index.html → "Open with Live Server"
```

Then open `http://localhost:8080` in your browser.

Alternatively, open `calculator/index.html` directly as a `file://` URL; the `type="module"` script requires a server for cross-origin import resolution on some browsers.

---

## Running the Tests

Requirements: **Node.js 18+** (no npm install needed).

```bash
# From the repo root
node --test calculator/tests/

# Or via npm script (from the calculator/ directory)
cd calculator
npm test
```

The test suite exercises all exported functions: `calculate`, `formatNumber`, `appendNumber`, `chooseOperator`, `deleteNumber`, `clear`, `handleKeyboardInput`, `getState`, and `resetState`.

---

## Keyboard Shortcuts

| Key             | Action              |
|-----------------|---------------------|
| `0` – `9`       | Digit input         |
| `.`             | Decimal point       |
| `+`             | Addition            |
| `-`             | Subtraction         |
| `*`             | Multiplication (×)  |
| `/`             | Division (÷)        |
| `Enter` or `=`  | Calculate result    |
| `Backspace`     | Delete last digit   |
| `Escape`        | Clear all           |

---

## Browser Compatibility

Tested in the latest stable versions of:

- Google Chrome
- Mozilla Firefox
- Microsoft Edge
- Apple Safari

Requires ES2022 module support (native `import`/`export`). No transpilation is needed for any browser released after 2020.

---

## Architecture Notes

### State

All mutable state lives in a single module-scoped object:

```js
const state = {
  currentOperand:   string,   // What is currently shown on the primary line
  previousOperand:  string,   // The first operand (stored after operator press)
  operator:         string,   // The pending operator glyph: '+' '-' '×' '÷'
  shouldResetScreen: boolean, // true → next digit clears currentOperand first
};
```

### Operator tokens

The Unicode button glyphs `×` and `÷` are used as operator tokens throughout the logic. The keyboard handler maps `*` → `×` and `/` → `÷`.

### Division-by-zero sentinel

`calculate()` returns the **string `'Error'`** (not `NaN`, not `Infinity`) when the divisor is zero. `updateDisplay()` renders it verbatim; `shouldResetScreen` is set to `true` so the display resets automatically on the next key press.

### Event delegation

All button clicks are handled by a single listener on `#buttons`, using `event.target.closest('button')` to identify the source. `data-*` attributes on each button encode the action type and value.

### Testability

Every exported function is a pure side-effect-free calculation (`calculate`, `formatNumber`) or a state-mutating function that calls `updateDisplay()` (which is a no-op outside the browser). This allows the full test suite to run under Node.js without a DOM environment.
