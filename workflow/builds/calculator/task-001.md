# Task: task-001

## Title
Scaffold project structure and semantic HTML markup

## Description
Create the calculator/ directory with all four deliverable files. index.html contains the full semantic markup: a calculator container, a display element, and the button grid exactly as specified (7 8 9 ÷ / 4 5 6 × / 1 2 3 - / 0 . = + / C DEL). Each button carries a data-attribute identifying its role (e.g. data-number, data-operator, data-equals, data-clear, data-delete) plus an aria-label. index.html links style.css via <link rel="stylesheet"> and loads script.js via <script type="module" src="script.js">. Create style.css and script.js as empty (or minimal) placeholders so downstream tasks can modify them. Create README.md as a placeholder to be filled in task-006.

## Files to Create
- calculator/index.html
- calculator/style.css
- calculator/script.js
- calculator/README.md

## Files to Modify

## Test Criteria
- index.html opens in a browser with no console errors
- All 15 required buttons are present (7 8 9 ÷ 4 5 6 × 1 2 3 - 0 . = + C DEL) with a data-attribute and aria-label each
- A display element exists above the button grid
- script.js is loaded with type="module" and style.css via <link>
- No inline CSS or inline JavaScript is used

## Implementation Notes
Use semantic HTML5. Give the container a stable id (e.g. #calculator) and the display a stable id (e.g. #display) for JS/CSS hooks. Use data-* attributes on buttons to enable event delegation later. The × and ÷ button labels are the Unicode glyphs; keyboard maps * and / to them (handled in task-005). script.js MUST be loaded as type="module" because task-003/004 use ES module exports. Placeholders for style.css/script.js are intentional — later tasks depend on these files existing.

## Risk Level
low