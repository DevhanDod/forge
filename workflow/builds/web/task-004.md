# Task: task-004

## Title
Style all sections with responsive layout and animations

## Description
Extend style.css with component styling for every section: sticky navbar + mobile hamburger menu, hero layout, features CSS Grid (6 cards), responsive product gallery with hover scale/shadow transitions, two-column specifications, Why-Choose cards, review cards, pricing card, FAQ accordion open/closed states, contact form, and footer. Add responsive breakpoints at 1200px, 992px, 768px, and 576px (including flexible layouts and responsive typography). Add subtle CSS animations (fade-in, slide-up keyframes, button/card hover, smooth scrolling) and visible focus states for accessibility.

## Files to Create

## Files to Modify
- water-bottle-website/style.css

## Test Criteria
- Layout uses Flexbox and CSS Grid (features section uses grid)
- Media queries exist for 1200px, 992px, and 768px and 576px
- Gallery images show scale + shadow on hover via transitions
- Mobile hamburger menu styling hides/shows the nav menu below 768px
- .reveal elements have a hidden->visible animation the JS can toggle
- Interactive elements have visible :focus-visible states; no horizontal overflow on mobile

## Implementation Notes
Define a .reveal / .reveal.visible pattern (opacity + translateY transition) that task-005's IntersectionObserver toggles. Style .faq-item so an .open/.active class expands the answer (use max-height transition or grid rows). Use html { scroll-behavior: smooth }. Respect prefers-reduced-motion by gating non-essential animations. Keep the CSS organized by section with comments and avoid duplicate rules.

## Risk Level
medium