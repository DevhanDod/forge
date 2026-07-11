# Task: task-007

## Title
Add test infrastructure and unit tests

## Description
Create calculator/package.json with {"type": "module"} so the ES-module script.js can be imported, and add a "test" script that runs `node --test calculator/tests/`. Create calculator/tests/calculator.test.js using the built-in node:test + node:assert (no external dependencies). Tests import the exported functions from ../script.js and cover: the four operations, division-by-zero -> 'Error', formatNumber pass-through and long-number formatting, decimal-point guarding, leading-zero handling, DEL-to-'0' fallback, '=' no-op with no operator, operator replacement, and keyboard routing via handleKeyboardInput. Use getState()/resetState() to arrange and assert state between cases.

## Files to Create
- calculator/package.json
- calculator/tests/calculator.test.js

## Files to Modify

## Test Criteria
- `node --test calculator/tests/` runs and all tests pass with Node ≥18
- Importing ../script.js under Node does not throw (DOM access is guarded)
- Tests assert division-by-zero returns 'Error' and formatNumber('Error') === 'Error'
- Tests cover DEL-to-'0', '=' no-op, operator replacement, and decimal guarding
- No external/npm dependencies are added beyond Node's built-ins

## Implementation Notes
This task satisfies the authoritative QA decision: create calculator/package.json ({"type":"module"}) and register `node --test calculator/tests/` as the test command; test files live under calculator/tests/, no npm install needed beyond Node ≥18. Use `import { test } from 'node:test'` and `import assert from 'node:assert/strict'`. Import pure functions (calculate, formatNumber) and state functions (appendNumber, chooseOperator, deleteNumber, clear, getState, resetState, handleKeyboardInput) from ../script.js. Because script.js guards DOM wiring behind `typeof document !== 'undefined'`, the import is safe in Node. Reset state with resetState() in a beforeEach/at the top of each test.

## Risk Level
medium