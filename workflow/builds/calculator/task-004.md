# Task: task-004

## Title
Implement state machine, input handling, and display wiring

## Description
In script.js, add the module-scoped state object { currentOperand, previousOperand, operator, shouldResetScreen } and the exported functions: appendNumber, chooseOperator, deleteNumber, clear, updateDisplay, plus test-support exports getState() and resetState(). Wire button clicks via event delegation on the grid container. Behaviors: appendNumber prevents multiple decimals and handles leading zeros (0->5 = 5, 5->0 = 50). chooseOperator stores first operand + operator and waits for the second. Equals runs calculate() and displays the result, allowing continued calculations. Handle all specified edge cases (see hints). Guard all DOM wiring (querySelector, event listeners, updateDisplay's document access) behind a `typeof document !== 'undefined'` check so the module can be imported by the Node test runner without a DOM.

## Files to Create

## Files to Modify
- calculator/script.js

## Test Criteria
- Addition, subtraction, multiplication, division work end to end via button clicks
- Continued calculation works: 10 + 5 = 15, then + 5 = 20
- Operator replacement works: pressing an operator then another operator only replaces the stored operator (no calculation, previousOperand unchanged)
- Pressing = with no operator stored is a no-op: display and state unchanged
- DEL on a single-character operand (or '0') resets currentOperand to '0', never an empty string
- Multiple decimal points are ignored (1.2.5 impossible); leading zeros handled (0->5 = 5)
- Division by zero shows 'Error'; shouldResetScreen becomes true whenever currentOperand === 'Error', and the next number input starts fresh
- getState()/resetState() are exported and reflect/reset the state object

## Implementation Notes
State transition rules (authoritative from QA review): (1) Division-by-zero: calculate() returns 'Error'; updateDisplay renders it verbatim; set shouldResetScreen = true whenever currentOperand === 'Error', and reset on next number input. (2) '=' with no operator stored: no-op — do not modify state or display. (3) DEL when currentOperand is a single character or '0': fall back to '0', not ''. (4) Double-operator: when chooseOperator is called while shouldResetScreen is true and no second operand has been entered, ONLY replace the stored operator — do not perform a calculation and do not re-set previousOperand. Use event delegation on the grid container reading data-* attributes. updateDisplay should call formatNumber. Encapsulate state in a module-scoped object; expose getState/resetState purely for test support. Keep DOM access guarded so `import` in Node doesn't throw.

## Risk Level
high