# Task: task-002

## Title
Build index.html semantic structure with all sections and SEO meta

## Description
Create index.html containing every required section with semantic HTML5 and SEO metadata. Sections: sticky navbar (logo, Home/Features/Gallery/Reviews/Pricing/Contact links, Buy Now button, hamburger toggle), hero, 6-card features grid, product gallery, product specifications (two-column), 'Why Choose' four cards, at least three customer reviews, pricing card, FAQ accordion, contact form (non-functional), and footer. Add anchor ids matching nav links, a back-to-top button, alt text on every image placeholder, and aria-labels where appropriate. Link style.css and load script.js as a module.

## Files to Create
- water-bottle-website/index.html

## Files to Modify

## Test Criteria
- HTML is well-formed and validates (no unclosed tags, single H1 in hero)
- Contains section elements with ids: home, features, gallery, reviews, pricing, contact (matching nav links)
- Includes <title>, meta description, viewport meta, favicon placeholder, and Open Graph tags
- Every <img> has an alt attribute; hamburger/back-to-top controls have aria-labels
- Heading hierarchy is H1 -> H2 -> H3 with no skipped levels
- Links style.css and loads script.js with type="module"

## Implementation Notes
Use semantic landmarks: <header>/<nav>, <main>, <section>, <footer>. Use stable class and id names JS will hook into (e.g. .navbar, .nav-toggle, .nav-menu, .faq-item, .faq-question, .back-to-top, .reveal). No inline CSS or inline JS. Reference placeholder images from assets/ (e.g. assets/images/hero.png). Add loading="lazy" to gallery images. Include the six example features, five spec rows, and three testimonials from the spec so downstream styling has real content.

## Risk Level
medium