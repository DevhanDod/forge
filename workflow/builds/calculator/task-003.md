# Task: task-003

## Title
Implement pure calculation logic (calculate, formatNumber)

## Description
In script.js, implement and export the two pure, side-effect-free functions. `export function calculate(previousOperand, operator, currentOperand)` performs +, -, ×, ÷ on the two operands and returns a Number — EXCEPT division by zero, which returns the string 'Error' (the formal sentinel). `export function formatNumber(value)` returns the display string: it passes the sentinel 'Error' through verbatim, and otherwise formats the number to prevent overflow of very long results (e.g. limit significant digits / use locale grouping) while preserving decimals. Both functions must be pure so they are unit-testable in isolation.

## Files to Create

## Files to Modify
- calculator/script.js

## Test Criteria
- calculate(12, '+', 8) === 20; subtraction, multiplication, division return correct numbers
- calculate(10, '÷', 0) returns the string 'Error' (division-by-zero sentinel)
- formatNumber('Error') returns 'Error' verbatim
- formatNumber handles a very long/precise number without producing an overflowing string
- Functions are exported as ES module named exports and have doc comments

## Implementation Notes
The division-by-zero sentinel is FORMALLY the string 'Error' (matches display text). calculate() returns 'Error' only for divide-by-zero. Keep these functions free of DOM access and module state so tests can import them directly. Operator tokens are the Unicode glyphs '÷' and '×' as used on the buttons — keep the operator representation consistent with task-004. Use strict equality and const/let per code-quality rules.

## Risk Level
medium