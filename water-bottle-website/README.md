# AquaPure — Premium Reusable Water Bottle Landing Page

A modern, responsive, fully-static landing page for the **AquaPure** premium reusable water bottle brand.  Built with semantic HTML5, modular CSS3 (custom properties + Grid + Flexbox), and vanilla ES-module JavaScript — no frameworks, no build step required.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Live Preview](#live-preview)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [Quick Start](#quick-start)
6. [Deployment](#deployment)
7. [Running Tests](#running-tests)
8. [Page Sections](#page-sections)
9. [JavaScript API](#javascript-api)
   - [Exported Functions](#exported-functions)
   - [getState() Shape](#getstate-shape)
   - [DOM Class-Name Glossary](#dom-class-name-glossary)
10. [CSS Architecture](#css-architecture)
    - [Design Tokens (CSS Custom Properties)](#design-tokens-css-custom-properties)
    - [Scroll-Reveal Contract](#scroll-reveal-contract)
11. [Responsive Breakpoints](#responsive-breakpoints)
12. [Accessibility](#accessibility)
13. [SEO](#seo)
14. [Asset Conventions](#asset-conventions)
15. [Browser Support](#browser-support)
16. [Contributing](#contributing)
17. [License](#license)

---

## Project Overview

AquaPure is a single-page marketing site designed to:

- Present the product with a large, impactful hero section.
- Highlight six key features using a responsive CSS Grid card layout.
- Showcase multiple product images in a lazy-loaded gallery.
- Display detailed technical specifications in a two-column layout.
- Build trust with star-rated customer testimonials.
- Convert visitors with a clear pricing card and call-to-action.
- Answer common questions via an accessible FAQ accordion.
- Provide a contact form and business contact details.

The site is fully static — no server, database, or payment processing is involved.

---

## Live Preview

Open `index.html` directly in any modern browser, or serve the directory with any static file server:

```bash
# Python 3 (no install required)
python3 -m http.server 8080
# then open http://localhost:8080
```

```bash
# Node.js (npx, no install required)
npx serve .
```

```bash
# VS Code: install the "Live Server" extension, then click "Go Live"
```

---

## Tech Stack

| Layer      | Technology                                      |
|------------|-------------------------------------------------|
| Markup     | HTML5 (semantic elements, ARIA attributes)      |
| Styling    | CSS3 (custom properties, Grid, Flexbox, `@media`) |
| Scripting  | Vanilla JavaScript ES2020+ (ES modules)         |
| Fonts      | Google Fonts — Poppins (300, 400, 500, 600, 700, 800) |
| Testing    | Jest 29 with `jest-environment-jsdom`           |
| CI / Lint  | None required — pure static site                |

**Intentionally excluded:** React, Vue, Angular, Bootstrap, Tailwind CSS, jQuery, any other UI framework.

---

## Project Structure

```text
water-bottle-website/
│
├── index.html          # Single HTML document — all 11 page sections
├── style.css           # All styles — 20 organised sections, CSS custom properties
├── script.js           # All interactivity — named ES-module exports
│
├── jest.config.js      # Jest configuration (ESM + jsdom)
├── package.json        # npm scripts and dev dependencies
│
├── assets/
│   ├── images/         # Hero image, product shots, lifestyle photos, OG image
│   │   └── .gitkeep
│   ├── icons/          # SVG feature icons, favicon, social icons
│   │   └── .gitkeep
│   └── logo/           # Brand SVG logo (aquapure-logo.svg)
│       └── .gitkeep
│
└── tests/
    ├── .gitkeep
    └── script.test.js  # Unit tests for all exported JS functions
```

---

## Quick Start

No build step is required.  The only development dependency is Jest (for running the automated test suite).

```bash
# 1. Enter the project directory
cd water-bottle-website

# 2. Install development dependencies (Jest + jsdom)
npm install

# 3. Run the test suite
npm test

# 4. Open the site
open index.html          # macOS
xdg-open index.html      # Linux
start index.html         # Windows
```

---

## Deployment

The entire site is self-contained in three files (`index.html`, `style.css`, `script.js`) plus the `assets/` directory.  Deploy to any static hosting platform without any build or configuration step:

### GitHub Pages

```bash
git add .
git commit -m "Initial commit"
git push origin main
# Enable GitHub Pages → Settings → Pages → Deploy from branch → main / root
```

### Netlify

Drag and drop the `water-bottle-website/` folder into [app.netlify.com/drop](https://app.netlify.com/drop), or connect the repository and set:

- **Publish directory:** `water-bottle-website`
- **Build command:** *(leave empty)*

### Vercel

```bash
npx vercel --cwd water-bottle-website
```

Or import the repository via the Vercel dashboard; set the root directory to `water-bottle-website` and leave the build command blank.

---

## Running Tests

The project uses **Jest 29** with native ES module support via Node's `--experimental-vm-modules` flag.

```bash
npm test
```

The `npm test` script expands to:

```bash
node --experimental-vm-modules node_modules/.bin/jest --passWithNoTests
```

- `--experimental-vm-modules` — enables Jest's native ESM support (required on Node 20+).
- `--passWithNoTests` — exits `0` when the `tests/` directory contains only placeholders; also configured via `passWithNoTests: true` in `jest.config.js`.

Test files must match the glob `**/tests/**/*.test.js`.  The jsdom environment (`jest-environment-jsdom`) is configured globally in `jest.config.js`, giving tests full access to `document`, `window`, and other browser APIs.

---

## Page Sections

Each section has a unique `id` that is referenced by the navigation links and the active-nav logic in `script.js`.

| # | Section ID        | Nav Link    | Description                                   |
|---|-------------------|-------------|-----------------------------------------------|
| 1 | `home`            | Home        | Full-width hero with H1, CTA buttons, stats   |
| 2 | `features`        | Features    | Six feature cards (CSS Grid, SVG icons)        |
| 3 | `gallery`         | Gallery     | Featured image + responsive image grid        |
| 4 | `specs`           | —           | Two-column product specifications table       |
| 5 | `why-choose`      | —           | Four "Why Choose" highlight cards             |
| 6 | `reviews`         | Reviews     | Three star-rated testimonial cards            |
| 7 | `pricing`         | Pricing     | Single pricing card with feature list         |
| 8 | `faq`             | —           | Accordion FAQ (five questions, JS-powered)    |
| 9 | `contact`         | Contact     | Contact form + business contact details       |
| — | Footer            | —           | Links, social icons, copyright                |

All sections except the Hero and Footer are wrapped in `<section>` elements with matching `id` attributes so `updateActiveNav()` can highlight the correct nav link while the user scrolls.

---

## JavaScript API

`script.js` exports every interactive function as a named ES-module export.  This design keeps the global scope clean and makes every function independently unit-testable via Jest.

The module includes a guard:

```js
if (typeof document !== 'undefined') {
  // browser-only: attach event listeners via init()
}
```

This prevents side-effects (event listeners, `document.querySelector`, etc.) from running when the module is imported in a Jest / Node environment.

### Exported Functions

| Function | Signature | Description |
|---|---|---|
| `toggleMenu` | `() → void` | Toggle the mobile navigation menu open/closed. Flips `.open` on `#nav-menu`, updates `aria-expanded` on `#nav-toggle`. |
| `closeMenu` | `() → void` | Idempotently close the mobile navigation menu. Safe to call when already closed. |
| `smoothScroll` | `(targetId: string) → void` | Smooth-scroll to the element with the given `id` (supplied **without** a leading `#`). No-ops when the element is not found. |
| `toggleFAQ` | `(itemElement: HTMLElement) → void` | Toggle one `.faq-item` open or closed. Updates `hidden` on the `.faq-answer` child, `aria-expanded` on `.faq-question`, and `_state.openFaqItems`. |
| `handleScroll` | `() → void` | Respond to window scroll events: add/remove `.scrolled` on `.navbar` (> 80 px), show/hide `#back-to-top` (> 400 px), and delegate to `updateActiveNav()`. |
| `updateActiveNav` | `() → void` | Read `window.scrollY` and mark the `.nav-link` whose `href` matches the section currently nearest the top of the viewport as `.active` / `aria-current="page"`. |
| `scrollToTop` | `() → void` | Smooth-scroll the page to position `(0, 0)`. |
| `getState` | `() → StateSnapshot` | Return a shallow copy of the internal `_state` object. Mutating the copy has no effect on internal state. |

### getState() Shape

```ts
{
  menuOpen:         boolean;   // true when the mobile nav is open
  activeSectionId:  string;    // id of the section nearest the viewport top
  openFaqItems:     string[];  // ids of .faq-answer elements currently visible
  backToTopVisible: boolean;   // true when the back-to-top button is displayed
}
```

### DOM Class-Name Glossary

The following class names form a shared contract between `style.css` and `script.js`.  Both files must use these exact names.

| Class | Element | Set by | Purpose |
|---|---|---|---|
| `.navbar` | `<header>` | HTML | Sticky navigation bar |
| `.navbar.scrolled` | `<header>` | JS (`handleScroll`) | Adds background + shadow after scrolling 80 px |
| `.nav-toggle` | `<button>` | HTML | Hamburger button (mobile only) |
| `.nav-menu` | `<ul>` | HTML | Navigation link list |
| `.nav-menu.open` | `<ul>` | JS (`toggleMenu` / `closeMenu`) | Reveals mobile navigation |
| `.nav-link` | `<a>` | HTML | Individual navigation anchor |
| `.nav-link.active` | `<a>` | JS (`updateActiveNav`) | Highlights the current section link |
| `.faq-item` | `<div>` | HTML | Wrapper for a single FAQ question + answer |
| `.faq-item.open` | `<div>` | JS (`toggleFAQ`) | Visual open state for the item |
| `.faq-question` | `<button>` | HTML | FAQ trigger button |
| `.faq-answer` | `<div>` | HTML | FAQ collapsible answer panel |
| `.back-to-top` | `<button>` | HTML | Floating scroll-to-top button |
| `.back-to-top.visible` | `<button>` | JS (`handleScroll`) | Makes the button visible beyond 400 px |
| `.reveal` | any | HTML | Marks an element for scroll-reveal animation |
| `.reveal.visible` | any | JS (IntersectionObserver) | Triggers the entrance animation |

---

## CSS Architecture

`style.css` is organised into 20 clearly delimited sections (see the Table of Contents comment at the top of the file).

### Design Tokens (CSS Custom Properties)

All colours, spacing, typography sizes and weights, shadow values, border radii, and transition durations are defined as CSS custom properties on `:root`.  Do not hard-code raw values in component rules — always reference a token.

```css
/* Color palette */
--color-primary:       #2563EB;
--color-secondary:     #0EA5A4;
--color-accent:        #38BDF8;
--color-bg:            #F8FAFC;
--color-text:          #0F172A;
--color-border:        #E2E8F0;
--color-success:       #22C55E;

/* Typography */
--font-family-base: 'Poppins', system-ui, -apple-system, sans-serif;
--font-size-4xl:    3rem;    /* 48px — hero title */
--font-size-5xl:    4rem;    /* 64px — hero title (desktop) */
```

### Scroll-Reveal Contract

Elements that should animate into view on scroll carry the `.reveal` class in HTML.  `script.js` uses an `IntersectionObserver` to append `.visible` once each element enters the viewport.  Both the CSS transition rules and the JS observer **must** use these exact class names:

```css
/* style.css */
.reveal {
  opacity: 0;
  transform: translateY(24px);
  transition: opacity 0.6s ease, transform 0.6s ease;
}
.reveal.visible {
  opacity: 1;
  transform: translateY(0);
}
```

```js
// script.js — IntersectionObserver callback
entry.target.classList.add('visible');
```

---

## Responsive Breakpoints

| Breakpoint | Width     | Layout changes |
|------------|-----------|----------------|
| Default    | < 576 px  | Single-column, stacked navigation |
| Small      | ≥ 576 px  | Two-column feature grid |
| Medium     | ≥ 768 px  | Hamburger hidden, desktop nav shown |
| Large      | ≥ 992 px  | Three-column feature grid, hero side-by-side |
| X-Large    | ≥ 1200 px | Max container width enforced |

---

## Accessibility

- **Semantic HTML:** `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`, `<article>` used throughout.
- **Heading hierarchy:** A single `<h1>` in the Hero section; `<h2>` for section titles; `<h3>` for card titles.
- **Alt text:** Every `<img>` has a meaningful `alt` attribute.  Decorative icons use `alt=""` and `aria-hidden="true"`.
- **ARIA labels:** `aria-label` on icon-only buttons; `aria-expanded` on the hamburger toggle and FAQ buttons; `aria-current="page"` on the active nav link; `aria-controls` linking the toggle button to the menu it controls.
- **Keyboard navigation:** All interactive elements (buttons, links, form fields) are reachable and operable via keyboard.  The FAQ accordion is triggered by `<button>` elements (not divs).
- **Focus styles:** Visible focus rings are preserved in `style.css` via `:focus-visible`.
- **Colour contrast:** All text/background combinations meet WCAG 2.1 AA contrast ratios.
- **Motion sensitivity:** Animations respect `prefers-reduced-motion` via a CSS media query that sets `transition: none` and `animation: none`.

---

## SEO

The `<head>` of `index.html` includes:

| Tag | Value |
|-----|-------|
| `<title>` | `AquaPure — Premium Reusable Water Bottle \| Stay Hydrated Anywhere` |
| `<meta name="description">` | Product description with key features |
| `<meta name="viewport">` | `width=device-width, initial-scale=1.0` |
| `<link rel="icon">` | `assets/icons/favicon.png` |
| `<link rel="apple-touch-icon">` | `assets/icons/apple-touch-icon.png` |
| `og:type`, `og:title`, `og:description`, `og:image` | Full Open Graph set |
| `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image` | Full Twitter Card set |

Replace the `og:url` and `twitter:url` values with your production domain before deploying.

---

## Asset Conventions

Place assets in the correct subdirectory and reference them with relative paths:

| Directory | Contents | Example |
|-----------|----------|---------|
| `assets/images/` | Hero image, product shots, lifestyle photos, OG image | `hero-bottle.png`, `og-image.png` |
| `assets/icons/` | SVG feature icons, favicon, social icons, apple-touch-icon | `icon-cold.svg`, `favicon.png` |
| `assets/logo/` | Brand SVG logo | `aquapure-logo.svg` |

**Optimisation guidelines:**

- Hero and product images: WebP preferred, ≤ 200 KB each.
- Icons: inline SVG or referenced SVG; avoid raster formats.
- Gallery images: use the `loading="lazy"` attribute (already applied in `index.html`).
- OG image: 1200 × 630 px PNG or JPEG.

The `assets/` subdirectories ship with `.gitkeep` files so the directory structure is preserved in version control when real assets have not yet been added.

---

## Browser Support

Targets the latest two stable versions of:

| Browser | Notes |
|---------|-------|
| Chrome | Full support |
| Firefox | Full support |
| Safari | Full support (`scrollIntoView` with `behavior: smooth` requires Safari 15.4+) |
| Edge | Full support (Chromium-based) |

Internet Explorer is **not** supported.

---

## Contributing

1. Fork the repository and create a feature branch.
2. Make your changes to `index.html`, `style.css`, or `script.js`.
3. Ensure `npm test` passes with no failures.
4. Open a pull request with a clear description of the change.

**Code style guidelines:**

- HTML: two-space indentation; one attribute per line for elements with more than two attributes.
- CSS: follow the existing 20-section table-of-contents structure; always use design tokens instead of raw values.
- JavaScript: ES2020+ features are allowed; all exported functions must have JSDoc doc comments; avoid global variables — use the `_state` object for shared mutable state.

---

## License

© AquaPure. All rights reserved.

This project is provided as a static website template.  Replace placeholder content (product name, images, pricing, contact details) with your own before deploying to production.
