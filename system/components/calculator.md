# Calculator App Specification (HTML, CSS & JavaScript)

## Project Overview

Build a fully functional calculator as a single-page web application using only HTML, CSS, and vanilla JavaScript.

The project should be lightweight, responsive, and require no external libraries or frameworks.

---

# Technical Requirements

## Technologies

* HTML5
* CSS3
* Vanilla JavaScript (ES6+)

Do NOT use:

* React
* Vue
* Angular
* jQuery
* Bootstrap
* Tailwind
* External calculator libraries

---

# Project Structure

```
calculator/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

---

# Functional Requirements

The calculator must support:

### Basic Operations

* Addition (+)
* Subtraction (-)
* Multiplication (×)
* Division (÷)

### Number Input

Support:

* 0–9
* Decimal numbers
* Negative numbers

### Buttons

The interface must include:

```
7 8 9 ÷
4 5 6 ×
1 2 3 -
0 . = +
C DEL
```

Optional:

```
%
+/-
```

---

# Calculator Display

The display should show:

* Current input
* Previous operation (optional)
* Current result

The display should:

* Right align text
* Prevent overflow
* Automatically reduce font size if needed
* Support long numbers

---

# Calculator Logic

Implement the following behavior:

## Number Input

* Clicking a number appends it.
* Prevent multiple decimal points.
* Leading zeros should be handled correctly.

Examples

```
0 -> 5 = 5
5 -> 0 = 50
```

---

## Operators

When an operator is pressed:

Store:

* first operand
* selected operator

Wait for:

* second operand

Example

```
12
+
8
=
20
```

---

## Equals

When "=" is pressed:

Perform the selected operation.

Display the result.

Allow continued calculations.

Example

```
10
+
5
=
15

+
5
=
20
```

---

## Clear

The C button should:

Reset

* display
* stored numbers
* operator
* errors

---

## Delete

DEL removes the last entered character.

Example

```
123

DEL

12
```

---

## Decimal Handling

Valid:

```
1.5
0.25
```

Invalid:

```
1.2.5
```

Ignore additional decimal points.

---

## Division by Zero

If:

```
10 / 0
```

Display

```
Error
```

Reset on next input.

---

# User Interface Requirements

## Layout

Use CSS Grid.

Suggested layout:

```
-----------------------
|        Display      |
-----------------------
| 7 | 8 | 9 | ÷ |
| 4 | 5 | 6 | × |
| 1 | 2 | 3 | - |
| 0 | . | = | + |
| C | DEL |
```

---

## Responsive Design

Must work on:

Desktop

Tablet

Mobile

Minimum width:

```
320px
```

Maximum width:

```
500px
```

Calculator should remain centered.

---

## Styling

Modern appearance.

Rounded corners.

Soft shadows.

Smooth hover effects.

Active button animations.

Readable typography.

Suggested colors:

Background:

```
#f5f5f5
```

Calculator:

```
#ffffff
```

Primary buttons:

```
#4f46e5
```

Operators:

```
#f59e0b
```

Danger:

```
#ef4444
```

Text:

```
#111827
```

---

# Accessibility

Buttons should include:

* aria-label
* keyboard focus styles

Support keyboard navigation.

Keyboard shortcuts:

```
0-9
+
-
*
/
Enter
Backspace
Escape
.
```

---

# JavaScript Architecture

Separate logic into functions.

Example:

```
appendNumber()

chooseOperator()

calculate()

clear()

deleteNumber()

updateDisplay()

formatNumber()

handleKeyboardInput()
```

Avoid writing all logic in one large function.

---

# State Management

Maintain application state:

```
currentOperand

previousOperand

operator

shouldResetScreen
```

---

# Error Handling

Handle:

* Division by zero
* Invalid decimal input
* Empty calculations
* Repeated operators
* Pressing "=" without enough operands

---

# Performance

Requirements:

* No unnecessary DOM updates
* Event delegation where appropriate
* Clean variable naming
* Modular code
* Well-commented functions

---

# Browser Compatibility

Support latest versions of:

* Chrome
* Firefox
* Edge
* Safari

---

# Code Quality

Use:

* const whenever possible
* let only when reassignment is required
* Template literals
* Strict equality (===)
* Meaningful variable names

Avoid:

* Global variables
* Duplicate code
* Inline CSS
* Inline JavaScript

---

# Optional Enhancements

If time permits, implement:

* Percentage (%)
* Positive/negative toggle (+/-)
* Calculation history
* Dark mode
* Memory buttons (M+, M-, MR, MC)
* Scientific mode
* Copy result
* Sound effects
* Animated button presses

---

# Testing Checklist

* Addition works
* Subtraction works
* Multiplication works
* Division works
* Decimal input works
* Delete works
* Clear works
* Keyboard input works
* Mobile layout works
* Division by zero handled
* Long numbers displayed correctly
* Continued calculations work
* Operator replacement works
* Responsive layout verified

---

# Deliverables

The completed project must include:

```
index.html

style.css

script.js

README.md
```

All files should be properly commented, organized, and production-ready.

---

# Success Criteria

The calculator should:

* Be fully responsive.
* Have a clean modern UI.
* Support keyboard input.
* Handle edge cases gracefully.
* Be easy to read and maintain.
* Use semantic HTML.
* Pass manual testing for all basic operations.
* Be suitable for deployment as a static website.
