# Task: task-005

## Title
Add keyboard support and focus styles

## Description
Add `export function handleKeyboardInput(event)` and register a keydown listener (guarded behind the DOM check) in script.js. Map keys to actions: 0–9 and '.' append; '+' '-' choose those operators; '*' maps to × and '/' maps to ÷; Enter (and '=') triggers equals; Backspace triggers DEL; Escape triggers Clear. In style.css add :focus-visible styles so buttons show a clear keyboard focus ring, and ensure buttons are reachable via Tab order.

## Files to Create

## Files to Modify
- calculator/script.js
- calculator/style.css

## Test Criteria
- Typing digits, '.', operators, Enter, Backspace, and Escape drives the calculator identically to clicking
- '*' produces × and '/' produces ÷
- Buttons show a visible :focus-visible ring and are reachable via Tab
- handleKeyboardInput is exported and unit-testable with a synthetic {key} object
- No default browser behavior interferes (e.g. '/' quick-find) — preventDefault where appropriate

## Implementation Notes
Keyboard shortcuts required by spec: 0-9, + - * /, Enter, Backspace, Escape, '.'. handleKeyboardInput should accept an object with a `key` property so tests can call it without a real KeyboardEvent. Route through the same functions used by click handlers (appendNumber/chooseOperator/etc.) to avoid duplicate logic. Add :focus-visible (not plain :focus) styles for accessibility.

## Risk Level
medium