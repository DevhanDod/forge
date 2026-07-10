/**
 * Calculator unit tests
 *
 * Stack:    Node.js built-in test runner (node:test + node:assert/strict)
 * Run from repo root:  node --test calculator/tests/
 * Requires: Node >= 18  (Node 20+ recommended for full beforeEach support)
 *
 * Tests are written against the spec CONTRACT, not an existing implementation.
 * They will be red until the build tasks (task-003 through task-005) complete.
 *
 * Exported symbols expected from ../script.js:
 *   calculate, formatNumber,
 *   appendNumber, chooseOperator, deleteNumber, clear,
 *   getState, resetState,
 *   handleKeyboardInput
 */

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculate,
  formatNumber,
  appendNumber,
  chooseOperator,
  deleteNumber,
  clear,
  getState,
  resetState,
  handleKeyboardInput,
} from '../script.js';

// ─── calculate() ──────────────────────────────────────────────────────────────
// Pure function: calculate(previousOperand, operator, currentOperand) → Number | 'Error'
// Operator tokens are the UNICODE glyphs used on the buttons: '×' and '÷'.

describe('calculate()', () => {
  test('addition: 12 + 8 = 20', () => {
    assert.strictEqual(calculate(12, '+', 8), 20);
  });

  test('subtraction: 10 - 3 = 7', () => {
    assert.strictEqual(calculate(10, '-', 3), 7);
  });

  test('multiplication: 4 × 5 = 20  (Unicode × glyph)', () => {
    assert.strictEqual(calculate(4, '×', 5), 20);
  });

  test('division: 10 ÷ 2 = 5  (Unicode ÷ glyph)', () => {
    assert.strictEqual(calculate(10, '÷', 2), 5);
  });

  test('returns a Number (not a string) for valid operations', () => {
    assert.strictEqual(typeof calculate(1, '+', 1), 'number');
  });

  test('division by zero returns the exact string "Error"', () => {
    assert.strictEqual(calculate(10, '÷', 0), 'Error');
  });

  test('0 ÷ 0 also returns "Error"', () => {
    assert.strictEqual(calculate(0, '÷', 0), 'Error');
  });

  test('negative result: 3 - 10 = -7', () => {
    assert.strictEqual(calculate(3, '-', 10), -7);
  });

  test('zero result: 5 - 5 = 0', () => {
    assert.strictEqual(calculate(5, '-', 5), 0);
  });

  test('multiply by zero: 9 × 0 = 0', () => {
    assert.strictEqual(calculate(9, '×', 0), 0);
  });

  test('decimal operands: 1.5 + 2.5 = 4', () => {
    assert.strictEqual(calculate(1.5, '+', 2.5), 4);
  });

  test('exact decimal division: 1 ÷ 4 = 0.25', () => {
    assert.strictEqual(calculate(1, '÷', 4), 0.25);
  });

  test('approximate decimal: 0.1 + 0.2 ≈ 0.3 (float arithmetic, result is a Number)', () => {
    const result = calculate(0.1, '+', 0.2);
    assert.strictEqual(typeof result, 'number');
    assert.ok(Math.abs(result - 0.3) < 1e-9, `expected ~0.3, got ${result}`);
  });

  test('large integers: 999999 × 999999 returns a Number', () => {
    assert.strictEqual(typeof calculate(999999, '×', 999999), 'number');
  });
});

// ─── formatNumber() ───────────────────────────────────────────────────────────
// formatNumber(value) → string
// Passes the sentinel 'Error' through verbatim.
// Formats numbers to prevent display overflow.

describe('formatNumber()', () => {
  test('passes "Error" sentinel through verbatim', () => {
    assert.strictEqual(formatNumber('Error'), 'Error');
  });

  test('always returns a string', () => {
    assert.strictEqual(typeof formatNumber(42), 'string');
    assert.strictEqual(typeof formatNumber(0), 'string');
    assert.strictEqual(typeof formatNumber(-7), 'string');
  });

  test('zero formats to a non-empty string', () => {
    const result = formatNumber(0);
    assert.ok(result.length > 0, 'zero should not format to empty string');
  });

  test('negative number includes the sign', () => {
    const result = formatNumber(-5);
    assert.ok(result.includes('-'), `formatted negative "${result}" should contain "-"`);
  });

  test('decimal number includes digits from both sides of the decimal', () => {
    const result = formatNumber(1.5);
    assert.ok(
      result.replace(/[^15]/g, '').includes('1') && result.replace(/[^15]/g, '').includes('5'),
      `formatted 1.5 "${result}" should contain both 1 and 5`
    );
  });

  test('irrational result (1÷3) does not exceed 20 characters', () => {
    // JS gives 0.3333333333333333 (18 chars raw); formatNumber must cap this
    const result = formatNumber(1 / 3);
    assert.ok(
      result.length <= 20,
      `formatted 1/3 is too long for display: "${result}" (${result.length} chars)`
    );
  });

  test('very large number does not exceed 20 characters', () => {
    const result = formatNumber(1e20);
    assert.ok(
      result.length <= 20,
      `formatted 1e20 is too long: "${result}" (${result.length} chars)`
    );
  });
});

// ─── appendNumber() ───────────────────────────────────────────────────────────
// appendNumber(digit: string) → void
// Appends a digit or '.' to currentOperand, respecting leading-zero and
// decimal-point rules.

describe('appendNumber()', () => {
  beforeEach(() => resetState());

  test('sets currentOperand to the pressed digit from initial state', () => {
    appendNumber('5');
    assert.strictEqual(getState().currentOperand, '5');
  });

  test('appends subsequent digits to build a multi-digit number', () => {
    appendNumber('1');
    appendNumber('2');
    appendNumber('3');
    assert.strictEqual(getState().currentOperand, '123');
  });

  // Leading-zero rule: "0 -> 5 = 5"
  test('leading zero replaced by non-zero digit (0 → 5 = "5", not "05")', () => {
    // Initial state has currentOperand '0'
    appendNumber('5');
    assert.strictEqual(getState().currentOperand, '5');
  });

  // Appending zero to a non-zero digit must succeed: "5 -> 0 = 50"
  test('appending 0 to a non-zero operand: 5 → 0 = "50"', () => {
    appendNumber('5');
    appendNumber('0');
    assert.strictEqual(getState().currentOperand, '50');
  });

  // Pressing '0' when already '0' must not produce '00'
  test('pressing 0 when currentOperand is "0" stays "0"', () => {
    appendNumber('0');
    assert.strictEqual(getState().currentOperand, '0');
  });

  // Decimal: '0' → '.' → '0.'
  test('decimal after initial zero gives "0." (not just ".")', () => {
    appendNumber('.');
    assert.ok(
      getState().currentOperand.startsWith('0'),
      `expected "0." but got "${getState().currentOperand}"`
    );
    assert.ok(getState().currentOperand.includes('.'));
  });

  // Decimal guard: second '.' must be ignored
  test('second decimal point is ignored (1.2.5 → "1.25")', () => {
    appendNumber('1');
    appendNumber('.');
    appendNumber('2');
    appendNumber('.');  // must be a no-op
    appendNumber('5');
    assert.strictEqual(getState().currentOperand, '1.25');
  });

  // shouldResetScreen=true after operator → next digit starts fresh
  test('starts fresh when shouldResetScreen is true after operator selection', () => {
    appendNumber('9');
    chooseOperator('+');
    // shouldResetScreen is now true
    appendNumber('3');
    assert.strictEqual(getState().currentOperand, '3');
    assert.strictEqual(getState().shouldResetScreen, false);
  });

  // After Error, next number input starts fresh
  test('starts fresh after an Error result', () => {
    appendNumber('1');
    chooseOperator('÷');
    appendNumber('0');
    handleKeyboardInput({ key: 'Enter' });
    assert.strictEqual(getState().currentOperand, 'Error');
    appendNumber('5');
    assert.strictEqual(getState().currentOperand, '5');
  });
});

// ─── chooseOperator() ─────────────────────────────────────────────────────────
// chooseOperator(op: string) → void
// Stores the operator and first operand. If called while waiting for the second
// operand (shouldResetScreen=true and operator already set), only replaces the
// stored operator — no calculation, previousOperand unchanged.

describe('chooseOperator()', () => {
  beforeEach(() => resetState());

  test('stores operator in state', () => {
    appendNumber('5');
    chooseOperator('+');
    assert.strictEqual(getState().operator, '+');
  });

  test('stores currentOperand as previousOperand', () => {
    appendNumber('1');
    appendNumber('0');
    chooseOperator('+');
    assert.strictEqual(getState().previousOperand, '10');
  });

  test('sets shouldResetScreen to true (waiting for second operand)', () => {
    appendNumber('5');
    chooseOperator('+');
    assert.strictEqual(getState().shouldResetScreen, true);
  });

  test('supports all four operator glyphs (+, -, ×, ÷)', () => {
    for (const op of ['+', '-', '×', '÷']) {
      resetState();
      appendNumber('3');
      chooseOperator(op);
      assert.strictEqual(getState().operator, op, `operator '${op}' was not stored`);
    }
  });

  // Operator replacement: press operator twice before entering second operand
  test('operator replacement — second operator replaces the first (no calculation)', () => {
    appendNumber('1');
    appendNumber('0');
    chooseOperator('+');
    const prevBefore = getState().previousOperand;
    chooseOperator('×');
    assert.strictEqual(getState().operator, '×', 'operator should be replaced with ×');
    assert.strictEqual(getState().previousOperand, prevBefore, 'previousOperand must not change');
  });

  test('operator replacement — previousOperand stays as "8" after two operator presses', () => {
    appendNumber('8');
    chooseOperator('+');
    chooseOperator('-');
    assert.strictEqual(getState().previousOperand, '8');
  });

  test('operator replacement — shouldResetScreen stays true (no second operand entered)', () => {
    appendNumber('7');
    chooseOperator('+');
    chooseOperator('×');
    assert.strictEqual(getState().shouldResetScreen, true);
  });
});

// ─── deleteNumber() ───────────────────────────────────────────────────────────
// deleteNumber() → void
// Removes the last character. Falls back to '0' when the operand would become
// empty (single-char operand or already '0').

describe('deleteNumber()', () => {
  beforeEach(() => resetState());

  test('removes the last digit from a 3-digit operand: 123 → "12"', () => {
    appendNumber('1');
    appendNumber('2');
    appendNumber('3');
    deleteNumber();
    assert.strictEqual(getState().currentOperand, '12');
  });

  test('removes the last digit from a 2-digit operand: 12 → "1"', () => {
    appendNumber('1');
    appendNumber('2');
    deleteNumber();
    assert.strictEqual(getState().currentOperand, '1');
  });

  test('DEL on a single non-zero digit resets to "0"', () => {
    appendNumber('5');
    deleteNumber();
    assert.strictEqual(getState().currentOperand, '0');
  });

  test('DEL when currentOperand is already "0" stays "0"', () => {
    // Initial state: '0'
    deleteNumber();
    assert.strictEqual(getState().currentOperand, '0');
  });

  test('DEL never produces an empty string', () => {
    appendNumber('7');
    deleteNumber();
    assert.notStrictEqual(getState().currentOperand, '');
  });

  test('DEL removes a decimal point: "1." → "1"', () => {
    appendNumber('1');
    appendNumber('.');
    deleteNumber();
    assert.strictEqual(getState().currentOperand, '1');
  });

  test('DEL on a decimal digit: "1.5" → "1."', () => {
    appendNumber('1');
    appendNumber('.');
    appendNumber('5');
    deleteNumber();
    assert.strictEqual(getState().currentOperand, '1.');
  });
});

// ─── clear() ──────────────────────────────────────────────────────────────────
// clear() → void
// Resets all state: display, stored numbers, operator, errors.

describe('clear()', () => {
  beforeEach(() => resetState());

  test('resets currentOperand to "0"', () => {
    appendNumber('5');
    clear();
    assert.strictEqual(getState().currentOperand, '0');
  });

  test('resets previousOperand to empty string', () => {
    appendNumber('5');
    chooseOperator('+');
    clear();
    assert.strictEqual(getState().previousOperand, '');
  });

  test('resets operator to empty string', () => {
    appendNumber('5');
    chooseOperator('+');
    clear();
    assert.strictEqual(getState().operator, '');
  });

  test('resets shouldResetScreen to false', () => {
    appendNumber('5');
    chooseOperator('+');
    clear();
    assert.strictEqual(getState().shouldResetScreen, false);
  });

  test('clears an Error state completely', () => {
    appendNumber('1');
    chooseOperator('÷');
    appendNumber('0');
    handleKeyboardInput({ key: 'Enter' });
    assert.strictEqual(getState().currentOperand, 'Error');
    clear();
    assert.strictEqual(getState().currentOperand, '0');
    assert.strictEqual(getState().operator, '');
    assert.strictEqual(getState().previousOperand, '');
    assert.strictEqual(getState().shouldResetScreen, false);
  });
});

// ─── equals path (via handleKeyboardInput 'Enter' / '=') ─────────────────────
// The equals action is exercised through handleKeyboardInput since no standalone
// pressEquals() export is specified.

describe('equals via handleKeyboardInput Enter/=', () => {
  beforeEach(() => resetState());

  test('10 + 5 = 15', () => {
    appendNumber('1'); appendNumber('0');
    chooseOperator('+');
    appendNumber('5');
    handleKeyboardInput({ key: 'Enter' });
    assert.strictEqual(getState().currentOperand, '15');
  });

  test('10 - 3 = 7', () => {
    appendNumber('1'); appendNumber('0');
    chooseOperator('-');
    appendNumber('3');
    handleKeyboardInput({ key: 'Enter' });
    assert.strictEqual(getState().currentOperand, '7');
  });

  test('4 × 5 = 20', () => {
    appendNumber('4');
    chooseOperator('×');
    appendNumber('5');
    handleKeyboardInput({ key: 'Enter' });
    assert.strictEqual(getState().currentOperand, '20');
  });

  test('10 ÷ 2 = 5', () => {
    appendNumber('1'); appendNumber('0');
    chooseOperator('÷');
    appendNumber('2');
    handleKeyboardInput({ key: 'Enter' });
    assert.strictEqual(getState().currentOperand, '5');
  });

  test('"=" key (literal) also triggers equals', () => {
    appendNumber('3');
    chooseOperator('+');
    appendNumber('4');
    handleKeyboardInput({ key: '=' });
    assert.strictEqual(getState().currentOperand, '7');
  });

  // Division by zero → 'Error' sentinel in state
  test('10 ÷ 0 sets currentOperand to "Error"', () => {
    appendNumber('1'); appendNumber('0');
    chooseOperator('÷');
    appendNumber('0');
    handleKeyboardInput({ key: 'Enter' });
    assert.strictEqual(getState().currentOperand, 'Error');
  });

  test('division by zero sets shouldResetScreen to true', () => {
    appendNumber('5');
    chooseOperator('÷');
    appendNumber('0');
    handleKeyboardInput({ key: 'Enter' });
    assert.strictEqual(getState().shouldResetScreen, true);
  });

  // '=' with no operator stored is a no-op
  test('"=" with no operator stored is a no-op — state unchanged', () => {
    appendNumber('7');
    const snapshot = { ...getState() };
    handleKeyboardInput({ key: 'Enter' });
    const after = getState();
    assert.strictEqual(after.currentOperand, snapshot.currentOperand);
    assert.strictEqual(after.operator, snapshot.operator);
    assert.strictEqual(after.previousOperand, snapshot.previousOperand);
  });

  // Continued calculations: spec example "10 + 5 = 15, then + 5 = 20"
  test('continued calculation: 10 + 5 = 15, then + 5 = 20', () => {
    appendNumber('1'); appendNumber('0');
    chooseOperator('+');
    appendNumber('5');
    handleKeyboardInput({ key: 'Enter' }); // = 15
    chooseOperator('+');
    appendNumber('5');
    handleKeyboardInput({ key: 'Enter' }); // = 20
    assert.strictEqual(getState().currentOperand, '20');
  });

  // Result is usable as the first operand after equals
  test('result of equals is stored and available as next first operand', () => {
    appendNumber('8');
    chooseOperator('+');
    appendNumber('2');
    handleKeyboardInput({ key: 'Enter' }); // = 10
    assert.strictEqual(getState().currentOperand, '10');
    // The result '10' can now serve as previousOperand for the next operation
    chooseOperator('×');
    assert.strictEqual(getState().previousOperand, '10');
  });
});

// ─── handleKeyboardInput() ────────────────────────────────────────────────────
// handleKeyboardInput({ key }) → void
// Routes keyboard events to the appropriate calculator functions.
// Accepts a plain object with a `key` property (no real DOM event needed).

describe('handleKeyboardInput()', () => {
  beforeEach(() => resetState());

  test('digit keys 1-9 call appendNumber (currentOperand set to that digit)', () => {
    for (const digit of ['1', '2', '3', '4', '5', '6', '7', '8', '9']) {
      resetState();
      handleKeyboardInput({ key: digit });
      assert.strictEqual(getState().currentOperand, digit, `key "${digit}" not handled`);
    }
  });

  test('digit key "0" appends 0 (initial "0" stays "0")', () => {
    handleKeyboardInput({ key: '0' });
    assert.strictEqual(getState().currentOperand, '0');
  });

  test('"." key appends a decimal point', () => {
    handleKeyboardInput({ key: '1' });
    handleKeyboardInput({ key: '.' });
    assert.ok(getState().currentOperand.includes('.'));
  });

  test('"+" key selects the + operator', () => {
    handleKeyboardInput({ key: '5' });
    handleKeyboardInput({ key: '+' });
    assert.strictEqual(getState().operator, '+');
  });

  test('"-" key selects the - operator', () => {
    handleKeyboardInput({ key: '5' });
    handleKeyboardInput({ key: '-' });
    assert.strictEqual(getState().operator, '-');
  });

  test('"*" key maps to × operator (Unicode glyph)', () => {
    handleKeyboardInput({ key: '5' });
    handleKeyboardInput({ key: '*' });
    assert.strictEqual(getState().operator, '×');
  });

  test('"/" key maps to ÷ operator (Unicode glyph)', () => {
    handleKeyboardInput({ key: '5' });
    handleKeyboardInput({ key: '/' });
    assert.strictEqual(getState().operator, '÷');
  });

  test('"Enter" triggers equals: 8 + 2 = 10', () => {
    handleKeyboardInput({ key: '8' });
    handleKeyboardInput({ key: '+' });
    handleKeyboardInput({ key: '2' });
    handleKeyboardInput({ key: 'Enter' });
    assert.strictEqual(getState().currentOperand, '10');
  });

  test('"Backspace" triggers deleteNumber: 123 → Backspace → "12"', () => {
    handleKeyboardInput({ key: '1' });
    handleKeyboardInput({ key: '2' });
    handleKeyboardInput({ key: '3' });
    handleKeyboardInput({ key: 'Backspace' });
    assert.strictEqual(getState().currentOperand, '12');
  });

  test('"Escape" triggers clear — resets all state', () => {
    handleKeyboardInput({ key: '5' });
    handleKeyboardInput({ key: '+' });
    handleKeyboardInput({ key: 'Escape' });
    const state = getState();
    assert.strictEqual(state.currentOperand, '0');
    assert.strictEqual(state.operator, '');
    assert.strictEqual(state.previousOperand, '');
    assert.strictEqual(state.shouldResetScreen, false);
  });

  test('unknown / unhandled keys do not throw', () => {
    assert.doesNotThrow(() => handleKeyboardInput({ key: 'F1' }));
    assert.doesNotThrow(() => handleKeyboardInput({ key: 'Tab' }));
    assert.doesNotThrow(() => handleKeyboardInput({ key: 'CapsLock' }));
  });

  test('full keyboard sequence: 1 2 + 8 Enter produces "20"', () => {
    handleKeyboardInput({ key: '1' });
    handleKeyboardInput({ key: '2' });
    handleKeyboardInput({ key: '+' });
    handleKeyboardInput({ key: '8' });
    handleKeyboardInput({ key: 'Enter' });
    assert.strictEqual(getState().currentOperand, '20');
  });

  test('"*" and "/" map to glyphs used for arithmetic: 6 * 7 = 42', () => {
    handleKeyboardInput({ key: '6' });
    handleKeyboardInput({ key: '*' });
    handleKeyboardInput({ key: '7' });
    handleKeyboardInput({ key: 'Enter' });
    assert.strictEqual(getState().currentOperand, '42');
  });

  test('"/" maps to ÷: 9 / 3 = 3', () => {
    handleKeyboardInput({ key: '9' });
    handleKeyboardInput({ key: '/' });
    handleKeyboardInput({ key: '3' });
    handleKeyboardInput({ key: 'Enter' });
    assert.strictEqual(getState().currentOperand, '3');
  });
});

// ─── getState() and resetState() ─────────────────────────────────────────────
// getState() → { currentOperand, previousOperand, operator, shouldResetScreen }
// resetState() → void  (restores initial/default state for test isolation)

describe('getState() and resetState()', () => {
  beforeEach(() => resetState());

  test('getState() returns an object with all four required state fields', () => {
    const state = getState();
    assert.ok('currentOperand' in state,    'missing field: currentOperand');
    assert.ok('previousOperand' in state,   'missing field: previousOperand');
    assert.ok('operator' in state,          'missing field: operator');
    assert.ok('shouldResetScreen' in state, 'missing field: shouldResetScreen');
  });

  test('initial currentOperand is "0"', () => {
    assert.strictEqual(getState().currentOperand, '0');
  });

  test('initial previousOperand is empty string', () => {
    assert.strictEqual(getState().previousOperand, '');
  });

  test('initial operator is empty string', () => {
    assert.strictEqual(getState().operator, '');
  });

  test('initial shouldResetScreen is false', () => {
    assert.strictEqual(getState().shouldResetScreen, false);
  });

  test('resetState() restores all defaults after mutations', () => {
    appendNumber('9');
    chooseOperator('×');
    appendNumber('3');
    handleKeyboardInput({ key: 'Enter' });
    // state is now non-default
    resetState();
    const state = getState();
    assert.strictEqual(state.currentOperand, '0');
    assert.strictEqual(state.previousOperand, '');
    assert.strictEqual(state.operator, '');
    assert.strictEqual(state.shouldResetScreen, false);
  });

  test('getState() reflects live mutations (not a stale snapshot)', () => {
    appendNumber('7');
    assert.strictEqual(getState().currentOperand, '7');
    appendNumber('3');
    assert.strictEqual(getState().currentOperand, '73');
    chooseOperator('-');
    assert.strictEqual(getState().operator, '-');
  });
});
