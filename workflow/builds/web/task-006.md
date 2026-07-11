# Task: task-006

## Title
Write Jest tests for JavaScript interactivity

## Description
Add a Jest test suite under water-bottle-website/tests that loads the index.html DOM into jsdom and exercises the exported functions from script.js. Cover: menu toggle/close updates state and classes, FAQ accordion expand/collapse, active-nav update logic, back-to-top visibility toggling via handleScroll, and scrollToTop behavior. Assert against getState() and DOM changes. Ensure `npm test` runs the suite green.

## Files to Create
- water-bottle-website/tests/script.test.js

## Files to Modify

## Test Criteria
- `npm test` runs and all tests pass
- Tests import named exports from script.js via ES module syntax
- Tests load the real index.html markup into jsdom (or a representative fixture) before calling init()
- toggleMenu, toggleFAQ, updateActiveNav, and back-to-top visibility are each asserted via getState() and/or DOM state
- Test files live under water-bottle-website/tests

## Implementation Notes
Read index.html with Node's fs and set document.body.innerHTML (or use jsdom) to build the DOM fixture, then call init(). Mock IntersectionObserver on global if script.js references it during init. Stub window.scrollTo and window.scrollY when testing handleScroll/scrollToTop. Follow the assertion style of calculator/tests/calculator.test.js.

## Risk Level
medium