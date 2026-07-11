/**
 * @fileoverview AquaPure water-bottle landing page — modular JavaScript interactivity.
 *
 * All behaviour is implemented as named ES-module exports so that Jest (ESM mode
 * via --experimental-vm-modules) can import and unit-test each function in
 * isolation without any IIFE or global pollution.
 *
 * Canonical DOM class names shared with style.css:
 *   .navbar          — sticky <header> element; JS adds .scrolled on scroll
 *   .nav-toggle      — hamburger <button> (mobile only); JS sets aria-expanded
 *   .nav-menu        — <ul> list of navigation links; JS adds .open on mobile
 *   .faq-item        — wrapper div for each question/answer pair; JS adds .open
 *   .faq-question    — <button> that opens/closes its FAQ item
 *   .back-to-top     — floating scroll-to-top <button>; JS adds .visible
 *   .reveal          — element that fades/slides in when it enters the viewport
 *   .visible         — appended to .reveal when the element intersects the viewport
 *
 * getState() shape
 * ----------------
 * {
 *   menuOpen:         boolean   — true when the mobile nav menu is open
 *   activeSectionId:  string    — id of the section currently nearest the top
 *   openFaqItems:     string[]  — ids of .faq-answer elements that are visible
 *   backToTopVisible: boolean   — true when the back-to-top button is displayed
 * }
 *
 * Function signatures
 * -------------------
 *   toggleMenu()                — no args; toggles mobile nav (.open on #nav-menu)
 *   closeMenu()                 — no args; closes mobile nav (idempotent, removes .open)
 *   smoothScroll(targetId)      — string id (without '#'); scrolls to that element
 *   toggleFAQ(itemElement)      — HTMLElement (.faq-item); toggles its answer
 *   handleScroll()              — no args; reads window.scrollY, updates DOM
 *   updateActiveNav()           — no args; reads window.scrollY, updates .nav-link
 *   scrollToTop()               — no args; scrolls to page top
 *   getState()                  — no args; returns snapshot of _state
 */

// =============================================================================
// Internal state — single mutable object; never exported directly.
// =============================================================================

/** @type {{ menuOpen: boolean, activeSectionId: string, openFaqItems: string[], backToTopVisible: boolean }} */
const _state = {
  menuOpen: false,
  activeSectionId: 'home',
  openFaqItems: [],
  backToTopVisible: false,
};

// =============================================================================
// Public API — all exported as named exports (ES module, no IIFE)
// =============================================================================

/**
 * Toggle the mobile navigation menu open or closed.
 *
 * Side effects:
 *   - Toggles `.open` on `#nav-menu` (matches CSS `.nav-menu.open` rule).
 *   - Toggles `.open` on `#nav-toggle` for styling affordance.
 *   - Flips `aria-expanded` on the toggle button (CSS uses this for the
 *     hamburger → X animation via `.nav-toggle[aria-expanded="true"]`).
 *   - Updates `_state.menuOpen`.
 */
export function toggleMenu() {
  const navMenu = document.getElementById('nav-menu');
  const navToggle = document.getElementById('nav-toggle');
  if (!navMenu || !navToggle) return;

  _state.menuOpen = !_state.menuOpen;
  // Use '.open' — the canonical class toggled by JS and consumed by CSS
  // (.nav-menu.open and .nav-toggle[aria-expanded="true"]).
  navMenu.classList.toggle('open', _state.menuOpen);
  navToggle.setAttribute('aria-expanded', String(_state.menuOpen));
  navToggle.setAttribute(
    'aria-label',
    _state.menuOpen ? 'Close navigation menu' : 'Open navigation menu',
  );
}

/**
 * Close the mobile navigation menu.
 *
 * Idempotent — safe to call when the menu is already closed.
 *
 * Side effects:
 *   - Removes `.open` from `#nav-menu` (matches CSS `.nav-menu.open` rule).
 *   - Sets `aria-expanded="false"` on the toggle button.
 *   - Sets `_state.menuOpen = false`.
 */
export function closeMenu() {
  const navMenu = document.getElementById('nav-menu');
  const navToggle = document.getElementById('nav-toggle');
  if (!navMenu || !navToggle) return;

  _state.menuOpen = false;
  // Use '.open' — the canonical class consumed by CSS (.nav-menu.open).
  navMenu.classList.remove('open');
  navToggle.setAttribute('aria-expanded', 'false');
  navToggle.setAttribute('aria-label', 'Open navigation menu');
}

/**
 * Smooth-scroll the viewport to the element identified by `targetId`.
 *
 * Gracefully no-ops when `targetId` is falsy or the element is not found.
 *
 * @param {string} targetId — The `id` attribute of the destination element
 *   (supplied WITHOUT a leading `#`).
 */
export function smoothScroll(targetId) {
  if (!targetId) return;
  const target = document.getElementById(targetId);
  if (!target) return;

  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * Toggle a single FAQ item open or closed.
 *
 * The `.faq-answer` child element's `hidden` attribute is toggled.
 * The `.faq-question` button's `aria-expanded` attribute is kept in sync.
 * The `.open` CSS class is toggled on the `.faq-item` element itself.
 * `_state.openFaqItems` is updated to reflect the new visibility.
 *
 * @param {HTMLElement} itemElement — A `.faq-item` wrapper element.
 */
export function toggleFAQ(itemElement) {
  if (!itemElement) return;

  const question = itemElement.querySelector('.faq-question');
  const answer = itemElement.querySelector('.faq-answer');
  if (!question || !answer) return;

  // `hidden` is the canonical closed state; if it's present the item is closed.
  const isCurrentlyOpen = !answer.hidden;

  if (isCurrentlyOpen) {
    // ── Close ─────────────────────────────────────────────────────────────
    answer.hidden = true;
    question.setAttribute('aria-expanded', 'false');
    itemElement.classList.remove('open');

    const icon = question.querySelector('.faq-icon');
    if (icon) icon.textContent = '+';

    // Remove from tracked open items
    if (answer.id) {
      _state.openFaqItems = _state.openFaqItems.filter(id => id !== answer.id);
    }
  } else {
    // ── Open ──────────────────────────────────────────────────────────────
    answer.hidden = false;
    question.setAttribute('aria-expanded', 'true');
    itemElement.classList.add('open');

    const icon = question.querySelector('.faq-icon');
    if (icon) icon.textContent = '−';

    // Track open item (avoid duplicates)
    if (answer.id && !_state.openFaqItems.includes(answer.id)) {
      _state.openFaqItems.push(answer.id);
    }
  }
}

/**
 * Respond to window scroll events.
 *
 * - Adds `.scrolled` to `.navbar` once the user scrolls past 80 px.
 * - Shows / hides the `#back-to-top` button beyond 400 px.
 * - Delegates active-nav updating to `updateActiveNav()`.
 * - Updates `_state.backToTopVisible`.
 */
export function handleScroll() {
  const scrollY = window.scrollY !== undefined ? window.scrollY : (window.pageYOffset || 0);

  // ── Navbar background ───────────────────────────────────────────────────
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    navbar.classList.toggle('scrolled', scrollY > 80);
  }

  // ── Back-to-top button ──────────────────────────────────────────────────
  const shouldShow = scrollY > 400;
  const backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    backToTop.classList.toggle('visible', shouldShow);
    backToTop.setAttribute('aria-hidden', String(!shouldShow));
  }
  _state.backToTopVisible = shouldShow;

  // ── Active navigation ────────────────────────────────────────────────────
  updateActiveNav();
}

/**
 * Update which navigation link is marked "active" based on the current scroll
 * position.
 *
 * Reads `window.scrollY` — takes no arguments.
 *
 * For each `<section id="…">`, the function tests whether the section's top
 * edge is at or above the current viewport position (offset by the navbar
 * height). The last matching section wins.  The corresponding `.nav-link`
 * (matched by `href="#<id>"`) receives the `.active` class and
 * `aria-current="page"`.
 */
export function updateActiveNav() {
  const scrollY = (window.scrollY !== undefined ? window.scrollY : (window.pageYOffset || 0)) + 100;

  const sections = Array.from(document.querySelectorAll('section[id]'));
  if (!sections.length) return;

  // Walk sections and track the last one whose top edge is above the fold.
  let currentId = sections[0].id;
  for (const section of sections) {
    const sectionTop =
      section.getBoundingClientRect().top +
      (window.scrollY !== undefined ? window.scrollY : (window.pageYOffset || 0));
    if (sectionTop <= scrollY) {
      currentId = section.id;
    }
  }

  // Skip DOM updates when the active section has not changed.
  if (_state.activeSectionId === currentId) return;
  _state.activeSectionId = currentId;

  // Apply .active / aria-current to matching nav links.
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    const isActive = href === `#${currentId}`;
    link.classList.toggle('active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

/**
 * Scroll smoothly to the very top of the page (position 0, 0).
 */
export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Return a shallow snapshot of the current UI state.
 *
 * The returned object is a copy — mutating it has no effect on internal state.
 *
 * @returns {{
 *   menuOpen: boolean,
 *   activeSectionId: string,
 *   openFaqItems: string[],
 *   backToTopVisible: boolean
 * }}
 */
export function getState() {
  return {
    menuOpen: _state.menuOpen,
    activeSectionId: _state.activeSectionId,
    openFaqItems: [..._state.openFaqItems],
    backToTopVisible: _state.backToTopVisible,
  };
}

// =============================================================================
// Initialisation — wired up once when the module loads in a browser context.
// The `typeof document` guard prevents this from running under Jest/Node when
// the module is imported for unit testing without a real DOM.
// =============================================================================

/**
 * Attach all event listeners and start the IntersectionObserver for scroll
 * animations.  Called automatically when the DOM is ready.
 *
 * @returns {void}
 */
function init() {
  // ── Footer copyright year ──────────────────────────────────────────────
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // ── Hamburger / mobile menu ────────────────────────────────────────────
  const navToggle = document.getElementById('nav-toggle');
  if (navToggle) {
    navToggle.addEventListener('click', toggleMenu);
  }

  // ── Anchor link smooth scrolling ──────────────────────────────────────
  // Intercept every internal `<a href="#…">` click, prevent default jump,
  // close the mobile menu, then smooth-scroll to the target.
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', event => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;

      const targetId = href.slice(1); // strip the leading '#'
      const target = document.getElementById(targetId);
      if (!target) return;

      event.preventDefault();
      closeMenu();
      smoothScroll(targetId);
    });
  });

  // ── FAQ accordion ─────────────────────────────────────────────────────
  document.querySelectorAll('.faq-item').forEach(item => {
    const question = item.querySelector('.faq-question');
    if (question) {
      question.addEventListener('click', () => toggleFAQ(item));
    }
  });

  // ── Back-to-top ────────────────────────────────────────────────────────
  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', scrollToTop);
  }

  // ── Scroll listener (throttled via rAF) ───────────────────────────────
  let rafPending = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!rafPending) {
        window.requestAnimationFrame(() => {
          handleScroll();
          rafPending = false;
        });
        rafPending = true;
      }
    },
    { passive: true },
  );

  // Run once immediately in case the page loads already scrolled.
  handleScroll();

  // ── Intersection Observer — .reveal → .visible ───────────────────────
  // Elements with class `.reveal` animate in once they enter the viewport.
  // Contract: CSS defines the initial hidden state on `.reveal` and the
  // visible state on `.reveal.visible`.
  if (typeof IntersectionObserver !== 'undefined') {
    const revealObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            // Unobserve after reveal to free resources.
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        // Trigger slightly before the element fully enters the viewport.
        rootMargin: '0px 0px -60px 0px',
        threshold: 0.1,
      },
    );

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
  } else {
    // Fallback for browsers without IntersectionObserver: reveal immediately.
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  }

  // ── Close menu on outside click ────────────────────────────────────────
  document.addEventListener('click', event => {
    if (!_state.menuOpen) return;
    const navMenu = document.getElementById('nav-menu');
    const navToggleEl = document.getElementById('nav-toggle');
    if (
      navMenu &&
      navToggleEl &&
      !navMenu.contains(/** @type {Node} */ (event.target)) &&
      !navToggleEl.contains(/** @type {Node} */ (event.target))
    ) {
      closeMenu();
    }
  });

  // ── Close menu on Escape key ───────────────────────────────────────────
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && _state.menuOpen) {
      closeMenu();
      // Return focus to the toggle button for accessibility.
      const navToggleEl = document.getElementById('nav-toggle');
      if (navToggleEl) navToggleEl.focus();
    }
  });
}

// Auto-initialise only inside a browser context (not during Jest unit tests).
if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    // Script was loaded after DOMContentLoaded already fired (e.g., dynamic
    // injection or `<script type="module">` at end of <body>).
    init();
  }
}
