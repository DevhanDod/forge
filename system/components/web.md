# Water Bottle Landing Page Specification (HTML, CSS & JavaScript)

## Project Overview

Build a modern, responsive, static landing page for a premium reusable water bottle brand.

The website should be visually appealing, mobile-friendly, and designed to showcase the product while encouraging users to learn more or purchase.

This is a **static website**. No backend, database, authentication, or payment processing is required.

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
* Bootstrap
* Tailwind CSS
* jQuery
* External UI frameworks

Google Fonts and icon libraries such as Font Awesome or Lucide may be used if needed.

---

# Project Structure

```text
water-bottle-website/
│
├── index.html
├── style.css
├── script.js
├── assets/
│   ├── images/
│   ├── icons/
│   └── logo/
└── README.md
```

---

# Website Goal

The website should:

* Present a premium reusable water bottle.
* Highlight key features and benefits.
* Showcase product images.
* Display customer testimonials.
* Encourage users to purchase.
* Look modern and professional.

---

# Design Style

Theme:

* Modern
* Minimal
* Clean
* Premium
* Eco-friendly

Design inspiration:

* Apple
* Hydro Flask
* Stanley
* LARQ
* YETI

The design should use generous white space, rounded corners, soft shadows, smooth animations, and large high-quality imagery.

---

# Color Palette

Suggested colors:

Primary

```text
#2563EB
```

Secondary

```text
#0EA5A4
```

Accent

```text
#38BDF8
```

Background

```text
#F8FAFC
```

Text

```text
#0F172A
```

Light Gray

```text
#E2E8F0
```

Success

```text
#22C55E
```

---

# Typography

Use modern fonts such as:

* Poppins
* Inter
* Manrope

Typography hierarchy:

* Hero Title: 48–64px
* Section Titles: 32–40px
* Paragraphs: 16–18px
* Buttons: 16px

---

# Website Sections

## 1. Navigation Bar

Include:

* Brand logo
* Home
* Features
* Gallery
* Reviews
* Pricing
* Contact
* Buy Now button

Behavior:

* Sticky navigation
* Smooth scrolling
* Mobile hamburger menu

---

## 2. Hero Section

Large full-width hero.

Include:

* Large bottle image
* Product name
* Tagline
* Short description
* Buy Now button
* Learn More button

Example headline:

```text
Stay Hydrated Anywhere.
Designed for Every Adventure.
```

Include subtle entrance animations.

---

## 3. Features Section

Display 6 feature cards.

Each card contains:

* Icon
* Title
* Description

Example features:

* Keeps drinks cold for 24 hours
* Keeps drinks hot for 12 hours
* BPA-free materials
* Leak-proof lid
* Lightweight design
* Eco-friendly construction

Use CSS Grid.

---

## 4. Product Gallery

Display multiple product images.

Suggested layout:

* Large featured image
* Grid of smaller images
* Different bottle colors
* Lifestyle photos
* Close-up details

Gallery should be responsive.

Hover effects:

* Scale image
* Shadow
* Smooth transition

---

## 5. Product Specifications

Create a two-column layout.

Example specifications:

Capacity

```text
750 ml
```

Material

```text
18/8 Stainless Steel
```

Weight

```text
320 g
```

Dimensions

```text
27 cm × 7 cm
```

Insulation

```text
Double Wall Vacuum
```

Lid

```text
Leak Proof
```

Available Colors

```text
Blue
Black
White
Green
Pink
```

---

## 6. Why Choose Our Bottle

Display four highlight cards.

Examples:

* Sustainable Materials
* Premium Quality
* Lifetime Durability
* Stylish Design

Each card should contain:

* Icon
* Title
* Description

---

## 7. Customer Reviews

Display testimonial cards.

Each card includes:

* Customer photo
* Name
* Rating
* Review

Example rating:

★★★★★

Include at least three testimonials.

---

## 8. Pricing Section

Display pricing card.

Include:

Product Name

```text
Premium Water Bottle
```

Price

```text
$39.99
```

Features list

Buy Now button

Highlight:

* Free Shipping
* 30-Day Returns
* Secure Checkout

---

## 9. FAQ Section

Accordion layout.

Questions:

* Is the bottle dishwasher safe?
* How long does it keep drinks cold?
* Is it BPA-free?
* Does it fit in car cup holders?
* What sizes are available?

Use JavaScript to expand and collapse answers.

---

## 10. Contact Section

Include:

* Contact form (non-functional)
* Name
* Email
* Message
* Submit button

Display:

* Email
* Phone
* Business Address

No backend functionality required.

---

## 11. Footer

Include:

* Logo
* Quick Links
* Social Media Icons
* Copyright
* Privacy Policy
* Terms of Service

---

# Responsive Design

The website must work correctly on:

Desktop

Tablet

Mobile

Breakpoints:

```text
1200px
992px
768px
576px
```

Requirements:

* Responsive navigation
* Responsive images
* Responsive typography
* Flexible layouts

---

# Animations

Implement smooth animations using CSS.

Examples:

* Fade in
* Slide up
* Hover scaling
* Button hover
* Card hover
* Smooth scrolling

Animations should be subtle and not affect performance.

---

# Accessibility

Use semantic HTML.

Include:

* alt text for every image
* aria-label where appropriate
* keyboard navigation
* visible focus states
* sufficient color contrast

---

# JavaScript Features

Implement:

Smooth scrolling navigation

Mobile menu toggle

FAQ accordion

Sticky navbar

Scroll reveal animations (using Intersection Observer)

Back-to-top button

Active navigation highlighting while scrolling

Keep JavaScript modular with functions such as:

```text
toggleMenu()

closeMenu()

smoothScroll()

toggleFAQ()

handleScroll()

updateActiveNav()

scrollToTop()
```

---

# Performance Requirements

* Optimize images
* Minimize unnecessary DOM updates
* Lazy-load gallery images where appropriate
* Use efficient event listeners
* Keep CSS organized
* Avoid duplicate code

---

# Browser Compatibility

Support latest versions of:

* Chrome
* Firefox
* Safari
* Edge

---

# Code Quality

Use:

* Semantic HTML5
* CSS variables
* Flexbox
* CSS Grid
* Modular JavaScript
* Meaningful class names
* Well-commented code

Avoid:

* Inline CSS
* Inline JavaScript
* Global variables when unnecessary

---

# Assets Required

Prepare placeholders for:

Logo

Hero image

Product images

Lifestyle images

Icons

Customer avatars

Social icons

All assets should be stored inside the assets folder.

---

# SEO Requirements

Include:

* Title tag
* Meta description
* Viewport meta tag
* Favicon placeholder
* Open Graph meta tags
* Proper heading hierarchy (H1–H3)

---

# Testing Checklist

* Navigation works
* Mobile menu works
* Smooth scrolling works
* FAQ accordion works
* Gallery responsive
* Buttons display correctly
* Contact form layout correct
* Footer responsive
* Images scale correctly
* Animations smooth
* No layout breaking on mobile
* All links functional (placeholder links acceptable)

---

# Deliverables

The completed project must include:

```text
index.html

style.css

script.js

README.md

assets/
```

The website should be fully responsive, production-ready, visually polished, and easy to maintain.

---

# Success Criteria

The completed website should:

* Have a premium, modern appearance.
* Clearly showcase the reusable water bottle.
* Be fully responsive across all devices.
* Load quickly and perform smoothly.
* Use clean, semantic HTML and modular CSS/JavaScript.
* Include polished animations and interactive elements.
* Follow accessibility and SEO best practices.
* Be suitable for deployment as a static website on platforms such as GitHub Pages, Netlify, or Vercel without modification.
