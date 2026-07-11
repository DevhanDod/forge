# Task: task-005

## Title
Implement modular JavaScript interactivity as ES module exports

## Description
Create script.js implementing all required behaviors as named ES module exports: toggleMenu(), closeMenu(), smoothScroll(), toggleFAQ(), handleScroll(), updateActiveNav(), scrollToTop(), plus scroll-reveal animation using IntersectionObserver, sticky navbar behavior, back-to-top button visibility, and active-nav highlighting on scroll. Wire up event listeners in an exported init() that runs on DOMContentLoaded. Expose a getState() (or equivalent) that returns observable internal state (menu open/closed, active nav id, open FAQ items) so tests can assert behavior without the browser.

## Files to Create

## Files to Modify
- water-bottle-website/script.js

## Test Criteria
- Exports named functions: toggleMenu, closeMenu, smoothScroll, toggleFAQ, handleScroll, updateActiveNav, scrollToTop, init, getState
- toggleMenu/closeMenu update DOM classes and the state returned by getState()
- toggleFAQ expands/collapses the targeted FAQ item and reflects it in getState()
- Scroll reveal uses IntersectionObserver; back-to-top toggles visibility on scroll
- No uncaught errors when init() runs against the real index.html DOM

## Implementation Notes
Per the operator rules use ES module named exports (no IIFE) and a getState() for test observability. script.js does not exist yet; create it if absent. Query DOM elements inside init() (not at module top level) so importing the module in jsdom without a DOM does not throw. Guard IntersectionObserver usage for environments where it is undefined (jsdom) so tests of the pure functions still run. Keep state in a module-scoped object returned by getState(). Use event delegation / efficient listeners and avoid unnecessary global variables.

## Risk Level
medium