/**
 * @file script.js
 * @description Vanilla JS calculator — logic, state, and DOM wiring.
 *
 * Architecture
 * ────────────
 * All business-logic functions are pure ES module named exports so that
 * the Node.js test runner (node:test) can import and exercise them in
 * isolation, without a browser.
 *
 * State is managed in a single module-scoped object `state`. Tests use
 * `getState()` (shallow read-only copy) and `resetState()` (restore
 * defaults) to inspect and reset between test cases.
 *
 * DOM wiring runs only when `document` is available (i.e. in a browser).
 * All state-mutating functions call `updateDisplay()` which is a no-op
 * when `document` is not defined.
 *
 * Operator tokens
 * ───────────────
 * The Unicode glyphs shown on the buttons are used as operator tokens
 * throughout:  '÷'  and  '×'.
 * The keyboard handler maps  '/'  →  '÷'  and  '*'  →  '×'.
 *
 * Division-by-zero sentinel
 * ─────────────────────────
 * `calculate()` returns the string  'Error'  (not NaN, not Infinity, not
 * a Symbol) when the divisor is zero.  `updateDisplay()` renders it
 * verbatim; `shouldResetScreen` is set to `true` whenever
 * `state.currentOperand === 'Error'` so the next digit starts fresh.
 */

'use strict';

// ─── Application State ────────────────────────────────────────────────────────

/**
 * The single source of truth for all calculator state.
 *
 * @type {{
 *   currentOperand:   string,
 *   previousOperand:  string,
 *   operator:         string,
 *   shouldResetScreen: boolean,
 * }}
 */
const state = {
  currentOperand: '0',
  previousOperand: '',
  operator: '',
  shouldResetScreen: false,
};

// ─── Test-Support Exports ─────────────────────────────────────────────────────

/**
 * Returns a shallow copy of the current calculator state.
 *
 * Intended for test assertions — mutations to the returned object do NOT
 * affect the live state.
 *
 * @returns {{ currentOperand: string, previousOperand: string, operator: string, shouldResetScreen: boolean }}
 */
export function getState() {
  return { ...state };
}

/**
 * Resets all state fields to their initial defaults.
 *
 * Intended for test isolation via `beforeEach`.  Also called by `clear()`
 * at runtime.
 */
export function resetState() {
  state.currentOperand = '0';
  state.previousOperand = '';
  state.operator = '';
  state.shouldResetScreen = false;
}

// ─── Pure Calculation Logic ───────────────────────────────────────────────────

/**
 * Performs the requested arithmetic operation on two numeric operands.
 *
 * Pure function — no side-effects, no DOM access, safe to call in Node.js.
 *
 * Operator tokens must be the Unicode glyphs used on the buttons: '×' and
 * '÷'.  Using '*' or '/' will fall through to the default case and return
 * `currentOperand` unchanged.
 *
 * Division by zero returns the formal string sentinel  'Error'  (matches
 * the display text and allows strict-equality checks in tests).
 *
 * @param {number} previousOperand - Left-hand operand.
 * @param {string} operator        - One of: '+', '-', '×', '÷'.
 * @param {number} currentOperand  - Right-hand operand.
 * @returns {number | 'Error'}
 */
export function calculate(previousOperand, operator, currentOperand) {
  switch (operator) {
    case '+':
      return previousOperand + currentOperand;
    case '-':
      return previousOperand - currentOperand;
    case '×':
      return previousOperand * currentOperand;
    case '÷':
      if (currentOperand === 0) return 'Error';
      return previousOperand / currentOperand;
    default:
      return currentOperand;
  }
}

/**
 * Formats a numeric value (or the 'Error' sentinel) as a display string.
 *
 * Pure function — no side-effects.
 *
 * Rules:
 *  - The string 'Error' is passed through verbatim.
 *  - Numbers are rounded to at most 10 significant digits to prevent the
 *    long repeating decimals (e.g. 0.3333333333333333) from overflowing the
 *    display.
 *  - The result is capped at 20 characters; values that still exceed that
 *    limit (very large or very small exponents) are rendered in exponential
 *    notation with 8 decimal places.
 *
 * @param {number | 'Error'} value
 * @returns {string}
 */
export function formatNumber(value) {
  if (value === 'Error') return 'Error';

  const num = Number(value);

  // Round to 10 significant digits to eliminate floating-point noise and
  // truncate repeating decimals (e.g. 0.3333333333333333 → 0.3333333333).
  const rounded = parseFloat(num.toPrecision(10));
  const str = String(rounded);

  // Guard: if the string is still too long (e.g. 1e20 becomes
  // "100000000000000000000" = 21 chars), fall back to exponential notation.
  if (str.length > 20) {
    return num.toExponential(8);
  }

  return str;
}

// ─── Display Update ───────────────────────────────────────────────────────────

/**
 * Synchronises the DOM display elements with the current state.
 *
 * No-op when `document` is not defined (Node.js test environment).
 *
 * The primary line (#current-operand) shows:
 *  - 'Error' verbatim, or
 *  - the raw `state.currentOperand` string for short values (≤ 15 chars),
 *    preserving in-progress input such as '1.' or '-0.0', or
 *  - a formatted version for long computed results (> 15 chars).
 *
 * A dynamic font-size is applied via inline style when the display value
 * is long, complementing the CSS `clamp()` baseline.
 */
export function updateDisplay() {
  /* istanbul ignore next */
  if (typeof document === 'undefined') return;

  const currentEl = document.getElementById('current-operand');
  const previousEl = document.getElementById('previous-operand');

  if (!currentEl || !previousEl) return;

  // ── Current operand ──
  if (state.currentOperand === 'Error') {
    currentEl.textContent = 'Error';
  } else if (state.currentOperand.length > 15) {
    // Long computed result — apply formatting to prevent display overflow.
    const numVal = parseFloat(state.currentOperand);
    currentEl.textContent = isNaN(numVal)
      ? state.currentOperand
      : formatNumber(numVal);
  } else {
    // Short value (includes in-progress input like '1.' or '0.25') — show
    // verbatim so the trailing decimal point is visible while typing.
    currentEl.textContent = state.currentOperand;
  }

  // ── Previous operand + operator ──
  if (state.operator && state.previousOperand !== '') {
    previousEl.textContent = `${state.previousOperand} ${state.operator}`;
  } else {
    previousEl.textContent = '';
  }

  // ── Dynamic font shrink for very long display values ──
  const len = currentEl.textContent.length;
  if (len > 14) {
    currentEl.style.fontSize = 'clamp(0.875rem, 3.5vw, 1.1rem)';
  } else if (len > 9) {
    currentEl.style.fontSize = 'clamp(1.1rem, 5vw, 1.6rem)';
  } else {
    currentEl.style.fontSize = '';
  }
}

// ─── Core Calculator Operations ───────────────────────────────────────────────

/**
 * Appends a digit ('0'–'9') or a decimal point ('.') to `currentOperand`.
 *
 * Behaviour:
 *  - When `shouldResetScreen` is true (after an operator or after a result),
 *    the current display is cleared and the digit starts a fresh operand.
 *  - When `currentOperand === 'Error'`, also start fresh.
 *  - A '.' pressed when the current operand is '0' or empty produces '0.'.
 *  - A second '.' is silently ignored (no duplicate decimal points).
 *  - A leading '0' is replaced by a non-zero digit (0 → 5 gives '5',
 *    not '05'), but '0' + '0' stays '0'.
 *
 * @param {string} digit - A single character: '0'–'9' or '.'.
 */
export function appendNumber(digit) {
  // Start fresh after an operator press, after equals, or after an error.
  if (state.shouldResetScreen || state.currentOperand === 'Error') {
    if (digit === '.') {
      state.currentOperand = '0.';
    } else {
      state.currentOperand = digit;
    }
    state.shouldResetScreen = false;
    updateDisplay();
    return;
  }

  // Guard: prevent multiple decimal points in one operand.
  if (digit === '.' && state.currentOperand.includes('.')) return;

  // Decimal pressed on a bare '0' or empty string → '0.' (not just '.').
  if (digit === '.') {
    state.currentOperand =
      state.currentOperand === '0' || state.currentOperand === ''
        ? '0.'
        : state.currentOperand + '.';
    updateDisplay();
    return;
  }

  // Replace a lone leading zero with the new non-zero digit.
  // Pressing '0' when operand is already '0' is a no-op (stays '0').
  if (state.currentOperand === '0') {
    if (digit !== '0') state.currentOperand = digit;
    updateDisplay();
    return;
  }

  state.currentOperand += digit;
  updateDisplay();
}

/**
 * Stores the current operand as the first operand and records the operator,
 * preparing for the second operand.
 *
 * Operator-replacement rule (from the spec):
 *   If `shouldResetScreen` is `true` AND an operator is already stored
 *   (meaning the user pressed an operator but has not yet typed any second
 *   operand), only the stored operator is replaced — no intermediate
 *   calculation is performed and `previousOperand` is unchanged.
 *
 * Chained-operation rule:
 *   If an operator and a second operand are already present (i.e. the user
 *   presses a new operator without pressing '=' first), the pending
 *   calculation is evaluated first and its result becomes the new first
 *   operand.
 *
 * @param {string} op - One of: '+', '-', '×', '÷'.
 */
export function chooseOperator(op) {
  // Ignore operator presses when an error is displayed.
  if (state.currentOperand === 'Error') return;

  // ── Operator replacement ──────────────────────────────────────────────
  // shouldResetScreen=true AND operator already stored means we are waiting
  // for the second operand.  Just swap the operator; do NOT recalculate and
  // do NOT change previousOperand.
  if (state.shouldResetScreen && state.operator !== '') {
    state.operator = op;
    updateDisplay();
    return;
  }

  // ── Chained operation ────────────────────────────────────────────────
  // An operator and a first operand are stored AND the screen has NOT been
  // reset yet (the user typed a second operand and is pressing a new
  // operator instead of '=').  Evaluate the pending calculation first.
  if (state.operator !== '' && !state.shouldResetScreen) {
    const prev = parseFloat(state.previousOperand);
    const curr = parseFloat(state.currentOperand);
    const result = calculate(prev, state.operator, curr);

    if (result === 'Error') {
      state.currentOperand = 'Error';
      state.previousOperand = '';
      state.operator = '';
      state.shouldResetScreen = true;
      updateDisplay();
      return;
    }

    state.currentOperand = String(result);
  }

  // ── Normal path ──────────────────────────────────────────────────────
  state.previousOperand = state.currentOperand;
  state.operator = op;
  state.shouldResetScreen = true;
  updateDisplay();
}

/**
 * Evaluates the pending calculation when the '=' button (or Enter) is pressed.
 *
 * Behaviour:
 *  - No-op when no operator is stored (leaves all state unchanged).
 *  - On success, `currentOperand` holds the String-encoded result,
 *    `previousOperand` and `operator` are cleared, and `shouldResetScreen`
 *    is set to `true` so the next digit starts a fresh input.
 *  - On division by zero, `currentOperand` is set to 'Error' and
 *    `shouldResetScreen` is set to `true`.
 */
export function pressEquals() {
  // No-op: no operator stored — nothing to calculate.
  if (state.operator === '') return;

  const prev = parseFloat(state.previousOperand);
  const curr = parseFloat(state.currentOperand);
  const result = calculate(prev, state.operator, curr);

  state.previousOperand = '';
  state.operator = '';

  if (result === 'Error') {
    state.currentOperand = 'Error';
    state.shouldResetScreen = true;
  } else {
    state.currentOperand = String(result);
    // shouldResetScreen=true so the next digit starts a new calculation
    // rather than appending to the result.
    state.shouldResetScreen = true;
  }

  updateDisplay();
}

/**
 * Resets all state to initial defaults and clears the display.
 *
 * Handles: display reset, stored numbers, operator, and error states.
 */
export function clear() {
  resetState();
  updateDisplay();
}

/**
 * Removes the last character from `currentOperand`.
 *
 * Edge cases:
 *  - If `currentOperand` is 'Error', it resets to '0'.
 *  - If the operand is a single character (or already '0'), it falls back
 *    to '0' (never produces an empty string).
 *  - DEL on '0' is a no-op (stays '0').
 *
 * @example
 *   '123'  → '12'
 *   '1.'   → '1'
 *   '1.5'  → '1.'
 *   '5'    → '0'
 *   '0'    → '0'
 */
export function deleteNumber() {
  // Recover from error state.
  if (state.currentOperand === 'Error') {
    state.currentOperand = '0';
    state.shouldResetScreen = false;
    updateDisplay();
    return;
  }

  // Single character or bare zero — clamp to '0'.
  if (state.currentOperand.length <= 1 || state.currentOperand === '0') {
    state.currentOperand = '0';
    updateDisplay();
    return;
  }

  state.currentOperand = state.currentOperand.slice(0, -1);
  updateDisplay();
}

// ─── Keyboard Input Handler ───────────────────────────────────────────────────

/**
 * Briefly applies a `.key-active` CSS class to the calculator button
 * identified by `selector`, giving keyboard users the same visual press
 * feedback that mouse/touch users receive via the `:active` pseudo-class.
 *
 * The class is removed after 100 ms — matching the CSS `transform` transition
 * duration — to simulate a momentary button press animation.
 *
 * No-op when `document` is not defined (Node.js test environment).
 *
 * @param {string} selector - CSS attribute selector fragment for the target
 *   button inside `#buttons`, e.g. `'[data-number="5"]'` or `'[data-operator="+"]'`.
 */
function flashButton(selector) {
  if (typeof document === 'undefined') return;
  const btn = document.querySelector(`#buttons ${selector}`);
  if (!btn) return;
  btn.classList.add('key-active');
  // Remove the class once the press animation completes.
  setTimeout(() => btn.classList.remove('key-active'), 100);
}

/**
 * Routes a keyboard event (or a plain `{ key }` object for testing) to the
 * appropriate calculator function and visually flashes the corresponding button.
 *
 * Supported keys:
 *   0–9          → appendNumber          (flashes the digit button)
 *   .            → appendNumber('.')     (flashes the decimal button)
 *   +  -         → chooseOperator        (flashes the operator button)
 *   *            → chooseOperator('×')   (flashes the × button)
 *   /            → chooseOperator('÷')   (flashes the ÷ button)
 *   Enter  =     → pressEquals           (flashes the = button)
 *   Backspace    → deleteNumber          (flashes the DEL button)
 *   Escape       → clear                 (flashes the C button)
 *
 * For all matched keys, `event.preventDefault()` is called (when available)
 * to suppress browser defaults such as:
 *   - `/`         → Quick Find bar in Firefox
 *   - `Backspace` → Navigate to the previous page
 *   - `Enter`     → Submit forms / activate focused elements
 *
 * `event.preventDefault` is checked before invocation because tests pass plain
 * `{ key }` objects (no DOM methods) rather than real `KeyboardEvent` instances.
 *
 * All other keys are silently ignored (no throw, no side-effects).
 *
 * @param {{ key: string, preventDefault?: () => void }} event
 *   A KeyboardEvent or a plain object with at least a `key` property.
 */
export function handleKeyboardInput(event) {
  const { key } = event;
  let matched = true;

  if (key >= '0' && key <= '9') {
    appendNumber(key);
    flashButton(`[data-number="${key}"]`);
  } else if (key === '.') {
    appendNumber('.');
    flashButton('[data-number="."]');
  } else if (key === '+') {
    chooseOperator('+');
    flashButton('[data-operator="+"]');
  } else if (key === '-') {
    chooseOperator('-');
    flashButton('[data-operator="-"]');
  } else if (key === '*') {
    chooseOperator('×');
    flashButton('[data-operator="×"]');
  } else if (key === '/') {
    chooseOperator('÷');
    flashButton('[data-operator="÷"]');
  } else if (key === 'Enter' || key === '=') {
    pressEquals();
    flashButton('[data-equals]');
  } else if (key === 'Backspace') {
    deleteNumber();
    flashButton('[data-delete]');
  } else if (key === 'Escape') {
    clear();
    flashButton('[data-clear]');
  } else {
    matched = false;
  }

  // Prevent browser default actions for all keys the calculator handles
  // (e.g. '/' opens Quick Find in Firefox; Backspace navigates back;
  // Enter activates focused form elements).  Guard with a typeof check
  // because test stubs pass plain { key } objects without DOM methods.
  if (matched && typeof event.preventDefault === 'function') {
    event.preventDefault();
  }
}

// ─── DOM Event Wiring ─────────────────────────────────────────────────────────
// Only executed when a real browser DOM is present.
// The `type="module"` attribute on the <script> tag ensures DOMContentLoaded
// has already fired by the time this top-level module code runs.

if (typeof document !== 'undefined') {
  /**
   * Single event-delegation listener on the button grid container.
   *
   * Using delegation (one listener on #buttons rather than one per button)
   * keeps the number of event listeners minimal and makes the handler
   * resilient to dynamically added buttons.
   *
   * Attribute routing:
   *   data-number    → appendNumber(value)
   *   data-operator  → chooseOperator(value)
   *   data-equals    → pressEquals()
   *   data-clear     → clear()
   *   data-delete    → deleteNumber()
   */
  const buttonsEl = document.getElementById('buttons');

  if (buttonsEl) {
    buttonsEl.addEventListener('click', (event) => {
      // Walk up from the event target to find the nearest <button>.
      const button = /** @type {HTMLButtonElement | null} */ (
        event.target.closest('button')
      );
      if (!button) return;

      const { dataset } = button;

      if (dataset.number !== undefined) {
        appendNumber(dataset.number);
      } else if (dataset.operator !== undefined) {
        chooseOperator(dataset.operator);
      } else if (dataset.equals !== undefined) {
        pressEquals();
      } else if (dataset.clear !== undefined) {
        clear();
      } else if (dataset.delete !== undefined) {
        deleteNumber();
      }
    });
  }

  // Global keyboard shortcut listener.
  document.addEventListener('keydown', handleKeyboardInput);

  // Render the initial display state ('0').
  updateDisplay();
}
