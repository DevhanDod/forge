# Task: task-002

## Title
Style the calculator with CSS Grid and responsive design

## Description
Implement the full visual design in style.css. Use CSS Grid for the button layout: 4 columns for rows 1–4, and a bottom row where C spans columns 1–2 (grid-column: span 2) and DEL spans columns 3–4 (grid-column: span 2). Center the calculator on the page with min-width 320px and max-width 500px, fluid between. Apply the suggested palette (background #f5f5f5, calculator #ffffff, primary buttons #4f46e5, operators #f59e0b, danger/clear #ef4444, text #111827), rounded corners, soft shadows, smooth hover transitions, and active-press animations. The display must right-align text, prevent overflow, and reduce font size for long numbers (e.g. clamp() or overflow handling).

## Files to Create

## Files to Modify
- calculator/style.css

## Test Criteria
- Button grid renders as 4 columns with C spanning columns 1–2 and DEL spanning columns 3–4
- Layout is centered and stays between 320px and 500px wide; verified at 320px, tablet, and desktop widths
- Suggested color palette applied to primary/operator/danger buttons and backgrounds
- Display right-aligns text and does not overflow with a long number
- Hover and active states are visibly styled with transitions

## Implementation Notes
The C/DEL grid span is fixed: C = grid-column: span 2 (columns 1–2), DEL = grid-column: span 2 (columns 3–4). Use display:grid with grid-template-columns: repeat(4, 1fr). Prevent display overflow via text-overflow/overflow-hidden plus a responsive font-size (clamp or JS-free CSS). Keep :focus-visible styling minimal here; dedicated focus styles are added in task-005.

## Risk Level
low