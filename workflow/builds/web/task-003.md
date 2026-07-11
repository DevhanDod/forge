# Task: task-003

## Title
Establish CSS foundation: variables, typography, base styles

## Description
Create style.css with the design-system foundation. Define CSS custom properties in :root for the full color palette (primary #2563EB, secondary #0EA5A4, accent #38BDF8, background #F8FAFC, text #0F172A, light gray #E2E8F0, success #22C55E) plus spacing/radius/shadow tokens. Import a modern Google Font (Poppins/Inter/Manrope). Add a base reset, box-sizing, the typography scale (hero 48–64px, section titles 32–40px, body 16–18px, buttons 16px), and container/utility classes. No component-specific layout yet.

## Files to Create

## Files to Modify
- water-bottle-website/style.css

## Test Criteria
- style.css defines all palette colors as CSS variables in :root
- A Google Font is imported and applied to the body
- Typography sizes match the spec hierarchy
- No inline styles; page renders with correct base colors and fonts when opened in a browser

## Implementation Notes
style.css does not exist yet, so this task creates the file even though it is listed under files_to_modify for the component (create it if absent). Use rem-based typography with clamp() for fluid hero/section sizing to support responsive typography later. Keep tokens semantic (--color-primary, --radius-lg, --shadow-md) so component styles reference variables, not raw hex. Prefer preconnect + Google Fonts <link> in index.html or @import at the top of style.css.

## Risk Level
low