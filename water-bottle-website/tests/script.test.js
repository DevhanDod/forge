/**
 * @fileoverview Jest test suite for water-bottle-website/script.js
 *
 * Tests every exported public API function:
 *   - getState()
 *   - toggleMenu()
 *   - closeMenu()
 *   - smoothScroll(targetId)
 *   - toggleFAQ(itemElement)
 *   - handleScroll()
 *   - updateActiveNav()
 *   - scrollToTop()
 *
 * Environment : jest-environment-jsdom (configured in jest.config.js)
 * Module mode : native ESM via --experimental-vm-modules (set in npm test script)
 *
 * State isolation
 * ---------------
 * script.js stores UI state in a module-level object.  To guarantee every
 * describe block starts with a clean slate we call jest.resetModules() in
 * beforeEach and then re-import the module with a dynamic import().  This
 * forces a fresh module evaluation and resets _state to its initial values.
 *
 * init() side effects
 * -------------------
 * When the module is evaluated in jsdom, the auto-init block at the bottom of
 * script.js runs synchronously (document.readyState is 'complete').  init()
 * calls handleScroll() → updateActiveNav(), which may change _state.activeSectionId
 * and add/remove the .active class on .nav-link elements.
 *
 * To counteract this, every beforeEach that needs a deterministic
 * activeSectionId mocks non-home sections to far-below-viewport positions
 * BEFORE importing the module.  The toggleMenu() suite also calls
 * mod.closeMenu() after import so menuOpen is guaranteed to be false.
 *
 * DOM mocking
 * -----------
 * jsdom does not implement scrollIntoView, so we attach a jest.fn() to
 * HTMLElement.prototype before each relevant test.
 * window.scrollY is read-only in jsdom; we override it with defineProperty.
 * getBoundingClientRect returns zeros by default; we mock it per-element where
 * we need sections at specific page offsets.
 *
 * Canonical class names (from script.js glossary)
 * ------------------------------------------------
 *   .navbar       — sticky <header>; JS adds .scrolled on scroll
 *   .nav-toggle   — hamburger <button>; JS updates aria-expanded / aria-label
 *                   (no CSS class is added — the CSS targets [aria-expanded="true"])
 *   .nav-menu     — <ul> of nav links; JS adds .open when the mobile menu is open
 *   .faq-item     — FAQ wrapper div; JS adds .open when the item is expanded
 *   .faq-question — FAQ toggle <button>; JS sets aria-expanded
 *   .faq-answer   — FAQ content div; JS toggles the hidden attribute
 *   .back-to-top  — floating button; JS adds .visible when scrollY > 400
 *   .reveal       — animation element; JS adds .visible on intersection
 */

import { jest } from '@jest/globals';

// =============================================================================
// Shared DOM-setup helper
// =============================================================================

/**
 * Replace document.body with a minimal but complete DOM fixture.
 *
 * Class / id names match the canonical glossary in script.js:
 *   .navbar, .nav-toggle (#nav-toggle), .nav-menu (#nav-menu),
 *   .faq-item, .faq-question, .faq-answer, .back-to-top (#back-to-top), .reveal
 *
 * Nav links are placed in the navbar (not inside sections) to match the real
 * page structure.  Sections use the same ids the implementation queries.
 */
function setupDOM() {
  document.body.innerHTML = `
    <button
      id="nav-toggle"
      class="nav-toggle"
      aria-expanded="false"
      aria-label="Open navigation menu"
      aria-controls="nav-menu"
    ></button>

    <ul id="nav-menu" class="nav-menu">
      <li><a class="nav-link" href="#home"              >Home</a></li>
      <li><a class="nav-link" href="#features"          >Features</a></li>
      <li><a class="nav-link" href="#gallery"           >Gallery</a></li>
      <li><a class="nav-link" href="#reviews"           >Reviews</a></li>
      <li><a class="nav-link" href="#pricing"           >Pricing</a></li>
      <li><a class="nav-link" href="#contact"           >Contact</a></li>
    </ul>

    <header class="navbar" id="navbar"></header>

    <button
      id="back-to-top"
      class="back-to-top"
      aria-label="Scroll back to top"
      aria-hidden="true"
    ></button>

    <section id="home">          <p>Hero</p>        </section>
    <section id="features">      <p>Features</p>    </section>
    <section id="gallery">       <p>Gallery</p>     </section>
    <section id="specifications"><p>Specs</p>        </section>
    <section id="why-choose">    <p>Why choose</p>  </section>
    <section id="reviews">       <p>Reviews</p>     </section>
    <section id="pricing">       <p>Pricing</p>     </section>
    <section id="faq">           <p>FAQ</p>         </section>
    <section id="contact">       <p>Contact</p>     </section>

    <div id="smooth-target">Scroll target element</div>

    <div class="faq-item">
      <button class="faq-question" aria-expanded="false" aria-controls="faq-answer-1" id="faq-question-1">
        Is the bottle dishwasher safe?
        <span class="faq-icon" aria-hidden="true">+</span>
      </button>
      <div class="faq-answer" id="faq-answer-1" role="region" aria-labelledby="faq-question-1" hidden>
        <p>Hand wash recommended.</p>
      </div>
    </div>

    <div class="faq-item">
      <button class="faq-question" aria-expanded="false" aria-controls="faq-answer-2" id="faq-question-2">
        How long does it keep drinks cold?
        <span class="faq-icon" aria-hidden="true">+</span>
      </button>
      <div class="faq-answer" id="faq-answer-2" role="region" aria-labelledby="faq-question-2" hidden>
        <p>Up to 24 hours.</p>
      </div>
    </div>

    <div class="faq-item">
      <button class="faq-question" aria-expanded="false" aria-controls="faq-answer-3" id="faq-question-3">
        Is it BPA-free?
        <span class="faq-icon" aria-hidden="true">+</span>
      </button>
      <div class="faq-answer" id="faq-answer-3" role="region" aria-labelledby="faq-question-3" hidden>
        <p>Yes, 100% BPA-free.</p>
      </div>
    </div>
  `;
}

// =============================================================================
// Scroll-position helper
// =============================================================================

/**
 * Override window.scrollY with a specific numeric value.
 *
 * jsdom marks scrollY as non-writable, so we must use Object.defineProperty.
 *
 * @param {number} value - Desired scrollY value in pixels.
 */
function setScrollY(value) {
  Object.defineProperty(window, 'scrollY', {
    value,
    writable: true,
    configurable: true,
  });
}

// =============================================================================
// Section-offset mock helper (used in updateActiveNav and getState tests)
// =============================================================================

/**
 * Mock getBoundingClientRect on a section element so updateActiveNav treats it
 * as sitting at `pageOffset` pixels from the document top.
 *
 * The formula used by updateActiveNav is:
 *   sectionTop = getBoundingClientRect().top + window.scrollY
 *
 * By returning (pageOffset − scrollY) as the viewport-relative top we get:
 *   sectionTop = (pageOffset − scrollY) + scrollY = pageOffset
 * which is invariant of the current scroll position — exactly what we want.
 *
 * @param {Element} el         - The section element to mock.
 * @param {number}  pageOffset - Absolute page offset in pixels.
 */
function mockSectionAtPageOffset(el, pageOffset) {
  el.getBoundingClientRect = jest.fn(() => {
    const scrollY = typeof window.scrollY !== 'undefined' ? window.scrollY : 0;
    return {
      top: pageOffset - scrollY,
      bottom: pageOffset - scrollY + 800,
      left: 0,
      right: 0,
      width: 800,
      height: 800,
    };
  });
}

/**
 * Position every non-home section well below the viewport so that
 * init() → updateActiveNav() (called on module load) correctly selects
 * 'home' as the active section, leaving _state.activeSectionId at its
 * initial value.
 *
 * Call this AFTER setupDOM() and BEFORE the dynamic import() so the mocks
 * are in place when init() first runs.
 */
function mockNonHomeSectionsFarBelow() {
  const farBelow = 5000;
  [
    'features',
    'gallery',
    'specifications',
    'why-choose',
    'reviews',
    'pricing',
    'faq',
    'contact',
  ].forEach(id => {
    const el = document.getElementById(id);
    if (el) mockSectionAtPageOffset(el, farBelow);
  });
}

// =============================================================================
// Test suites
// =============================================================================

// ─────────────────────────────────────────────────────────────────────────────
// getState()
// ─────────────────────────────────────────────────────────────────────────────

describe('getState()', () => {
  /** @type {import('../script.js')} */
  let mod;

  beforeEach(async () => {
    jest.resetModules();
    setupDOM();
    setScrollY(0);
    // Mock non-home sections far below viewport so that the init()-time call to
    // updateActiveNav() selects 'home' as active and leaves activeSectionId at
    // its declared initial value.
    mockNonHomeSectionsFarBelow();
    mod = await import('../script.js');
  });

  it('returns an object with all four required fields', () => {
    const state = mod.getState();
    expect(state).toHaveProperty('menuOpen');
    expect(state).toHaveProperty('activeSectionId');
    expect(state).toHaveProperty('openFaqItems');
    expect(state).toHaveProperty('backToTopVisible');
  });

  it('reflects correct initial types for each field', () => {
    const state = mod.getState();
    expect(typeof state.menuOpen).toBe('boolean');
    expect(typeof state.activeSectionId).toBe('string');
    expect(Array.isArray(state.openFaqItems)).toBe(true);
    expect(typeof state.backToTopVisible).toBe('boolean');
  });

  it('returns correct initial values on a fresh module', () => {
    const state = mod.getState();
    // menuOpen starts false; init() never opens the menu.
    expect(state.menuOpen).toBe(false);
    // activeSectionId is 'home' because non-home sections are mocked far below
    // the viewport, so init() → updateActiveNav() hits the early-return path
    // (currentId === 'home' === _state.activeSectionId).
    expect(state.activeSectionId).toBe('home');
    // No FAQ items are open before any user interaction.
    expect(state.openFaqItems).toEqual([]);
    // scrollY = 0 → not past the 400px threshold.
    expect(state.backToTopVisible).toBe(false);
  });

  it('returns a shallow copy — mutating the returned object does not alter internal state', () => {
    const copy1 = mod.getState();
    copy1.menuOpen = true;
    copy1.openFaqItems.push('injected-id');

    const copy2 = mod.getState();
    expect(copy2.menuOpen).toBe(false);
    expect(copy2.openFaqItems).toEqual([]);
  });

  it('openFaqItems is a new array instance on every call', () => {
    const a = mod.getState();
    const b = mod.getState();
    expect(a.openFaqItems).not.toBe(b.openFaqItems);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// toggleMenu()
// ─────────────────────────────────────────────────────────────────────────────

describe('toggleMenu()', () => {
  /** @type {import('../script.js')} */
  let mod;

  beforeEach(async () => {
    jest.resetModules();
    setupDOM();
    setScrollY(0);
    mod = await import('../script.js');
    // init() runs during import and may leave _state.menuOpen in an unexpected
    // state on some Jest/jsdom combinations.  closeMenu() is idempotent and
    // guarantees the menu starts closed before every test in this suite.
    mod.closeMenu();
  });

  // ── Opening behaviour ─────────────────────────────────────────────────────

  it('adds .open to #nav-menu when opening', () => {
    // The implementation toggles the canonical ".open" class on #nav-menu
    // (matching the CSS rule `.nav-menu.open`).
    mod.toggleMenu();
    expect(document.getElementById('nav-menu').classList.contains('open')).toBe(true);
  });

  it('sets aria-expanded="true" on #nav-toggle when opening', () => {
    // nav-toggle uses aria-expanded (not a CSS class) to signal its open state;
    // CSS targets the [aria-expanded="true"] attribute selector.
    mod.toggleMenu();
    expect(document.getElementById('nav-toggle').getAttribute('aria-expanded')).toBe('true');
  });

  it('sets aria-label to "Close navigation menu" when opening', () => {
    mod.toggleMenu();
    expect(document.getElementById('nav-toggle').getAttribute('aria-label')).toBe(
      'Close navigation menu',
    );
  });

  it('sets state.menuOpen = true when opening', () => {
    mod.toggleMenu();
    expect(mod.getState().menuOpen).toBe(true);
  });

  // ── Closing behaviour (second call) ──────────────────────────────────────

  it('removes .open from #nav-menu on second call (closes menu)', () => {
    mod.toggleMenu(); // open  → adds .open
    mod.toggleMenu(); // close → removes .open
    expect(document.getElementById('nav-menu').classList.contains('open')).toBe(false);
  });

  it('sets aria-expanded="false" on nav-toggle when closing', () => {
    mod.toggleMenu(); // open
    mod.toggleMenu(); // close
    expect(document.getElementById('nav-toggle').getAttribute('aria-expanded')).toBe('false');
  });

  it('sets aria-label to "Open navigation menu" when closing', () => {
    mod.toggleMenu(); // open
    mod.toggleMenu(); // close
    expect(document.getElementById('nav-toggle').getAttribute('aria-label')).toBe(
      'Open navigation menu',
    );
  });

  it('sets state.menuOpen = false on close', () => {
    mod.toggleMenu(); // open
    mod.toggleMenu(); // close
    expect(mod.getState().menuOpen).toBe(false);
  });

  // ── Toggle is a true flip ─────────────────────────────────────────────────

  it('alternates menuOpen state across multiple calls', () => {
    expect(mod.getState().menuOpen).toBe(false);
    mod.toggleMenu();
    expect(mod.getState().menuOpen).toBe(true);
    mod.toggleMenu();
    expect(mod.getState().menuOpen).toBe(false);
    mod.toggleMenu();
    expect(mod.getState().menuOpen).toBe(true);
  });

  // ── Guard clauses ─────────────────────────────────────────────────────────

  it('does not throw when #nav-menu is absent', () => {
    document.getElementById('nav-menu').remove();
    expect(() => mod.toggleMenu()).not.toThrow();
  });

  it('does not throw when #nav-toggle is absent', () => {
    document.getElementById('nav-toggle').remove();
    expect(() => mod.toggleMenu()).not.toThrow();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// closeMenu()
// ─────────────────────────────────────────────────────────────────────────────

describe('closeMenu()', () => {
  /** @type {import('../script.js')} */
  let mod;

  beforeEach(async () => {
    jest.resetModules();
    setupDOM();
    setScrollY(0);
    mod = await import('../script.js');
    mod.closeMenu(); // start from a known-closed state
  });

  it('removes .open from #nav-menu when menu was open', () => {
    mod.toggleMenu(); // open  → adds .open
    mod.closeMenu();  // close → removes .open
    expect(document.getElementById('nav-menu').classList.contains('open')).toBe(false);
  });

  it('sets aria-expanded="false" on nav-toggle after closing', () => {
    mod.toggleMenu(); // open
    mod.closeMenu();
    expect(document.getElementById('nav-toggle').getAttribute('aria-expanded')).toBe('false');
  });

  it('sets aria-label to "Open navigation menu" after closing', () => {
    mod.toggleMenu(); // open
    mod.closeMenu();
    expect(document.getElementById('nav-toggle').getAttribute('aria-label')).toBe(
      'Open navigation menu',
    );
  });

  it('sets state.menuOpen = false', () => {
    mod.toggleMenu(); // open
    mod.closeMenu();
    expect(mod.getState().menuOpen).toBe(false);
  });

  it('is idempotent when the menu is already closed', () => {
    // Menu was never opened; calling closeMenu() twice must not throw.
    expect(() => {
      mod.closeMenu();
      mod.closeMenu();
    }).not.toThrow();
    expect(mod.getState().menuOpen).toBe(false);
    expect(document.getElementById('nav-toggle').getAttribute('aria-expanded')).toBe('false');
  });

  it('#nav-menu never has .open after closeMenu() regardless of prior state', () => {
    // Open, then close — verify .open is removed.
    mod.toggleMenu();
    expect(document.getElementById('nav-menu').classList.contains('open')).toBe(true);
    mod.closeMenu();
    expect(document.getElementById('nav-menu').classList.contains('open')).toBe(false);
  });

  it('does not throw when #nav-menu is absent', () => {
    document.getElementById('nav-menu').remove();
    expect(() => mod.closeMenu()).not.toThrow();
  });

  it('does not throw when #nav-toggle is absent', () => {
    document.getElementById('nav-toggle').remove();
    expect(() => mod.closeMenu()).not.toThrow();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// smoothScroll(targetId)
// ─────────────────────────────────────────────────────────────────────────────

describe('smoothScroll(targetId)', () => {
  /** @type {import('../script.js')} */
  let mod;
  let scrollIntoViewMock;

  beforeEach(async () => {
    jest.resetModules();
    setupDOM();
    setScrollY(0);

    // jsdom does not implement scrollIntoView; install a mock on the prototype.
    scrollIntoViewMock = jest.fn();
    window.HTMLElement.prototype.scrollIntoView = scrollIntoViewMock;

    mod = await import('../script.js');
  });

  it('calls scrollIntoView on the matching element', () => {
    mod.smoothScroll('smooth-target');
    expect(scrollIntoViewMock).toHaveBeenCalledTimes(1);
  });

  it('calls scrollIntoView with { behavior: "smooth", block: "start" }', () => {
    mod.smoothScroll('smooth-target');
    expect(scrollIntoViewMock).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
  });

  it('does not call scrollIntoView for an empty string targetId', () => {
    mod.smoothScroll('');
    expect(scrollIntoViewMock).not.toHaveBeenCalled();
  });

  it('does not call scrollIntoView when targetId is null', () => {
    mod.smoothScroll(null);
    expect(scrollIntoViewMock).not.toHaveBeenCalled();
  });

  it('does not call scrollIntoView when targetId is undefined', () => {
    mod.smoothScroll(undefined);
    expect(scrollIntoViewMock).not.toHaveBeenCalled();
  });

  it('does not call scrollIntoView when targetId references a non-existent element', () => {
    mod.smoothScroll('does-not-exist-in-dom');
    expect(scrollIntoViewMock).not.toHaveBeenCalled();
  });

  it('does not throw for any of the no-op inputs', () => {
    expect(() => mod.smoothScroll('')).not.toThrow();
    expect(() => mod.smoothScroll(null)).not.toThrow();
    expect(() => mod.smoothScroll(undefined)).not.toThrow();
    expect(() => mod.smoothScroll('nonexistent')).not.toThrow();
  });

  it('can scroll to any section by id', () => {
    // Verify the function works for real section ids in the fixture DOM.
    for (const id of ['home', 'features', 'gallery', 'reviews', 'pricing', 'contact']) {
      scrollIntoViewMock.mockClear();
      mod.smoothScroll(id);
      expect(scrollIntoViewMock).toHaveBeenCalledTimes(1);
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// toggleFAQ(itemElement)
// ─────────────────────────────────────────────────────────────────────────────

describe('toggleFAQ(itemElement)', () => {
  /** @type {import('../script.js')} */
  let mod;

  beforeEach(async () => {
    jest.resetModules();
    setupDOM();
    setScrollY(0);
    mod = await import('../script.js');
  });

  // ── Opening behaviour ───────────────────────────────────────────────────────

  it('removes the hidden attribute from .faq-answer when opening', () => {
    const item = document.querySelector('.faq-item');
    mod.toggleFAQ(item);
    expect(item.querySelector('.faq-answer').hidden).toBe(false);
  });

  it('sets aria-expanded="true" on .faq-question when opening', () => {
    const item = document.querySelector('.faq-item');
    mod.toggleFAQ(item);
    expect(item.querySelector('.faq-question').getAttribute('aria-expanded')).toBe('true');
  });

  it('adds the .open class to the .faq-item wrapper when opening', () => {
    const item = document.querySelector('.faq-item');
    mod.toggleFAQ(item);
    expect(item.classList.contains('open')).toBe(true);
  });

  it('changes the .faq-icon text content to "−" when opening', () => {
    const item = document.querySelector('.faq-item');
    mod.toggleFAQ(item);
    expect(item.querySelector('.faq-icon').textContent).toBe('−');
  });

  it('adds the answer id to state.openFaqItems when opening', () => {
    const item = document.querySelector('.faq-item');
    mod.toggleFAQ(item);
    expect(mod.getState().openFaqItems).toContain('faq-answer-1');
  });

  // ── Closing behaviour ───────────────────────────────────────────────────────

  it('re-sets the hidden attribute on .faq-answer when closing', () => {
    const item = document.querySelector('.faq-item');
    mod.toggleFAQ(item); // open
    mod.toggleFAQ(item); // close
    expect(item.querySelector('.faq-answer').hidden).toBe(true);
  });

  it('sets aria-expanded="false" on .faq-question when closing', () => {
    const item = document.querySelector('.faq-item');
    mod.toggleFAQ(item); // open
    mod.toggleFAQ(item); // close
    expect(item.querySelector('.faq-question').getAttribute('aria-expanded')).toBe('false');
  });

  it('removes the .open class from the .faq-item wrapper when closing', () => {
    const item = document.querySelector('.faq-item');
    mod.toggleFAQ(item); // open
    mod.toggleFAQ(item); // close
    expect(item.classList.contains('open')).toBe(false);
  });

  it('changes the .faq-icon text content back to "+" when closing', () => {
    const item = document.querySelector('.faq-item');
    mod.toggleFAQ(item); // open
    mod.toggleFAQ(item); // close
    expect(item.querySelector('.faq-icon').textContent).toBe('+');
  });

  it('removes the answer id from state.openFaqItems when closing', () => {
    const item = document.querySelector('.faq-item');
    mod.toggleFAQ(item); // open
    mod.toggleFAQ(item); // close
    expect(mod.getState().openFaqItems).not.toContain('faq-answer-1');
  });

  // ── Multiple items ──────────────────────────────────────────────────────────

  it('tracks multiple open FAQ items independently', () => {
    const items = document.querySelectorAll('.faq-item');
    mod.toggleFAQ(items[0]); // open item 1
    mod.toggleFAQ(items[1]); // open item 2

    const { openFaqItems } = mod.getState();
    expect(openFaqItems).toContain('faq-answer-1');
    expect(openFaqItems).toContain('faq-answer-2');
    expect(openFaqItems).toHaveLength(2);
  });

  it('closing one item does not affect the other open item', () => {
    const items = document.querySelectorAll('.faq-item');
    mod.toggleFAQ(items[0]); // open item 1
    mod.toggleFAQ(items[1]); // open item 2
    mod.toggleFAQ(items[0]); // close item 1

    const { openFaqItems } = mod.getState();
    expect(openFaqItems).not.toContain('faq-answer-1');
    expect(openFaqItems).toContain('faq-answer-2');
  });

  it('does not add duplicate ids to openFaqItems', () => {
    const item = document.querySelector('.faq-item');
    mod.toggleFAQ(item); // open → id added

    // Manually reset DOM to "closed" appearance without going through toggleFAQ,
    // then open again — the id must not appear twice in openFaqItems.
    const answer = item.querySelector('.faq-answer');
    const question = item.querySelector('.faq-question');
    const icon = item.querySelector('.faq-icon');
    answer.hidden = true;
    item.classList.remove('open');
    question.setAttribute('aria-expanded', 'false');
    if (icon) icon.textContent = '+';

    mod.toggleFAQ(item); // open again

    const { openFaqItems } = mod.getState();
    const occurrences = openFaqItems.filter(id => id === 'faq-answer-1').length;
    expect(occurrences).toBe(1);
  });

  it('can open all three fixture FAQ items and tracks them all', () => {
    const items = Array.from(document.querySelectorAll('.faq-item'));
    items.forEach(item => mod.toggleFAQ(item));

    const { openFaqItems } = mod.getState();
    expect(openFaqItems).toContain('faq-answer-1');
    expect(openFaqItems).toContain('faq-answer-2');
    expect(openFaqItems).toContain('faq-answer-3');
    expect(openFaqItems).toHaveLength(3);
  });

  // ── Edge cases / guard clauses ──────────────────────────────────────────────

  it('does not throw when itemElement is null', () => {
    expect(() => mod.toggleFAQ(null)).not.toThrow();
  });

  it('does not throw when itemElement is undefined', () => {
    expect(() => mod.toggleFAQ(undefined)).not.toThrow();
  });

  it('does not throw when .faq-question child is absent', () => {
    const item = document.querySelector('.faq-item');
    item.querySelector('.faq-question').remove();
    expect(() => mod.toggleFAQ(item)).not.toThrow();
  });

  it('does not throw when .faq-answer child is absent', () => {
    const item = document.querySelector('.faq-item');
    item.querySelector('.faq-answer').remove();
    expect(() => mod.toggleFAQ(item)).not.toThrow();
  });

  it('works correctly when the .faq-icon span is absent', () => {
    const item = document.querySelector('.faq-item');
    item.querySelector('.faq-icon').remove();
    // Must toggle hidden / aria-expanded without throwing.
    expect(() => mod.toggleFAQ(item)).not.toThrow();
    expect(item.querySelector('.faq-answer').hidden).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// handleScroll()
// ─────────────────────────────────────────────────────────────────────────────

describe('handleScroll()', () => {
  /** @type {import('../script.js')} */
  let mod;

  beforeEach(async () => {
    jest.resetModules();
    setupDOM();
    setScrollY(0);
    mod = await import('../script.js');
  });

  // ── Navbar .scrolled class ───────────────────────────────────────────────

  it('adds .scrolled to .navbar when scrollY > 80', () => {
    setScrollY(81);
    mod.handleScroll();
    expect(document.querySelector('.navbar').classList.contains('scrolled')).toBe(true);
  });

  it('does not add .scrolled to .navbar when scrollY === 80 (boundary)', () => {
    setScrollY(80);
    mod.handleScroll();
    expect(document.querySelector('.navbar').classList.contains('scrolled')).toBe(false);
  });

  it('does not add .scrolled to .navbar when scrollY < 80', () => {
    setScrollY(40);
    mod.handleScroll();
    expect(document.querySelector('.navbar').classList.contains('scrolled')).toBe(false);
  });

  it('removes .scrolled from .navbar when scrollY drops back to <= 80', () => {
    setScrollY(200);
    mod.handleScroll(); // adds .scrolled
    setScrollY(50);
    mod.handleScroll(); // removes .scrolled
    expect(document.querySelector('.navbar').classList.contains('scrolled')).toBe(false);
  });

  it('adds .scrolled at exactly scrollY === 81 (one pixel past threshold)', () => {
    setScrollY(81);
    mod.handleScroll();
    expect(document.querySelector('.navbar').classList.contains('scrolled')).toBe(true);
  });

  // ── Back-to-top button visibility ────────────────────────────────────────

  it('adds .visible to #back-to-top when scrollY > 400', () => {
    setScrollY(401);
    mod.handleScroll();
    expect(document.getElementById('back-to-top').classList.contains('visible')).toBe(true);
  });

  it('sets aria-hidden="false" on #back-to-top when scrollY > 400', () => {
    setScrollY(500);
    mod.handleScroll();
    expect(document.getElementById('back-to-top').getAttribute('aria-hidden')).toBe('false');
  });

  it('does not add .visible when scrollY === 400 (boundary)', () => {
    setScrollY(400);
    mod.handleScroll();
    expect(document.getElementById('back-to-top').classList.contains('visible')).toBe(false);
  });

  it('removes .visible from #back-to-top when scrollY drops to <= 400', () => {
    setScrollY(500);
    mod.handleScroll(); // shows button
    setScrollY(100);
    mod.handleScroll(); // hides button
    expect(document.getElementById('back-to-top').classList.contains('visible')).toBe(false);
  });

  it('sets aria-hidden="true" on #back-to-top when scrollY <= 400', () => {
    setScrollY(500);
    mod.handleScroll(); // shows button
    setScrollY(0);
    mod.handleScroll(); // hides button
    expect(document.getElementById('back-to-top').getAttribute('aria-hidden')).toBe('true');
  });

  it('adds .visible at exactly scrollY === 401 (one pixel past threshold)', () => {
    setScrollY(401);
    mod.handleScroll();
    expect(document.getElementById('back-to-top').classList.contains('visible')).toBe(true);
  });

  // ── State updates ────────────────────────────────────────────────────────

  it('sets state.backToTopVisible = true when scrollY > 400', () => {
    setScrollY(401);
    mod.handleScroll();
    expect(mod.getState().backToTopVisible).toBe(true);
  });

  it('sets state.backToTopVisible = false when scrollY <= 400', () => {
    setScrollY(200);
    mod.handleScroll();
    expect(mod.getState().backToTopVisible).toBe(false);
  });

  // ── Guard clauses ────────────────────────────────────────────────────────

  it('does not throw when .navbar is absent', () => {
    document.querySelector('.navbar').remove();
    setScrollY(200);
    expect(() => mod.handleScroll()).not.toThrow();
  });

  it('does not throw when #back-to-top is absent', () => {
    document.getElementById('back-to-top').remove();
    setScrollY(500);
    expect(() => mod.handleScroll()).not.toThrow();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// updateActiveNav()
// ─────────────────────────────────────────────────────────────────────────────

describe('updateActiveNav()', () => {
  /** @type {import('../script.js')} */
  let mod;

  /**
   * Place all sections at staggered absolute page offsets so scroll-position
   * tests are deterministic.
   *
   * Offsets (px from document top):
   *   home: 0, features: 1000, gallery: 2000, specifications: 3000,
   *   why-choose: 4000, reviews: 5000, pricing: 6000, faq: 7000, contact: 8000
   */
  function mockAllSectionOffsets() {
    const offsets = {
      home: 0,
      features: 1000,
      gallery: 2000,
      specifications: 3000,
      'why-choose': 4000,
      reviews: 5000,
      pricing: 6000,
      faq: 7000,
      contact: 8000,
    };
    for (const [id, pageOffset] of Object.entries(offsets)) {
      const el = document.getElementById(id);
      if (el) mockSectionAtPageOffset(el, pageOffset);
    }
  }

  beforeEach(async () => {
    jest.resetModules();
    setupDOM();
    setScrollY(0);
    // Mock section positions BEFORE import so init() → updateActiveNav() uses
    // them and sets activeSectionId = 'home' (only home is <= threshold).
    mockAllSectionOffsets();
    mod = await import('../script.js');
  });

  it('switches activeSectionId to "features" when scrolled past its boundary', () => {
    // scrollY=950 → threshold=1050; features (1000) <= 1050 ✓ → features active.
    setScrollY(950);
    mod.updateActiveNav();
    expect(mod.getState().activeSectionId).toBe('features');
  });

  it('adds .active class to the matching nav link', () => {
    setScrollY(950);
    mod.updateActiveNav();
    const link = document.querySelector('.nav-link[href="#features"]');
    expect(link.classList.contains('active')).toBe(true);
  });

  it('sets aria-current="page" on the active nav link', () => {
    setScrollY(950);
    mod.updateActiveNav();
    const link = document.querySelector('.nav-link[href="#features"]');
    expect(link.getAttribute('aria-current')).toBe('page');
  });

  it('removes .active from the previously active nav link', () => {
    // Activate features first.
    setScrollY(950);
    mod.updateActiveNav();

    // Now scroll further to gallery.
    setScrollY(1950);
    mod.updateActiveNav();

    const featuresLink = document.querySelector('.nav-link[href="#features"]');
    expect(featuresLink.classList.contains('active')).toBe(false);
  });

  it('removes aria-current from the previously active nav link', () => {
    setScrollY(950);
    mod.updateActiveNav(); // features active

    setScrollY(1950);
    mod.updateActiveNav(); // gallery active

    const featuresLink = document.querySelector('.nav-link[href="#features"]');
    expect(featuresLink.getAttribute('aria-current')).toBeNull();
  });

  it('selects the last qualifying section when multiple sections are above the threshold', () => {
    // scrollY=5000 → threshold=5100; all sections up through reviews (5000) qualify.
    // The last one wins → reviews.
    setScrollY(5000);
    mod.updateActiveNav();
    expect(mod.getState().activeSectionId).toBe('reviews');
  });

  it('does not change activeSectionId when scrolling within the same section', () => {
    setScrollY(950);
    mod.updateActiveNav(); // → features

    setScrollY(1200);      // still within features (< 2000)
    mod.updateActiveNav();

    expect(mod.getState().activeSectionId).toBe('features');
  });

  it('activates the "gallery" nav link when scrolled to its region', () => {
    setScrollY(1950); // threshold = 2050; gallery (2000) <= 2050 ✓
    mod.updateActiveNav();
    const galleryLink = document.querySelector('.nav-link[href="#gallery"]');
    expect(galleryLink.classList.contains('active')).toBe(true);
    expect(galleryLink.getAttribute('aria-current')).toBe('page');
  });

  it('only one nav link has .active at a time', () => {
    setScrollY(950);
    mod.updateActiveNav();

    const activeLinks = Array.from(document.querySelectorAll('.nav-link')).filter(l =>
      l.classList.contains('active'),
    );
    expect(activeLinks).toHaveLength(1);
  });

  it('does not throw when there are no sections in the DOM', () => {
    document.querySelectorAll('section').forEach(s => s.remove());
    expect(() => mod.updateActiveNav()).not.toThrow();
  });

  it('does not throw when there are no .nav-link elements', () => {
    document.querySelectorAll('.nav-link').forEach(l => l.remove());
    setScrollY(950);
    expect(() => mod.updateActiveNav()).not.toThrow();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// scrollToTop()
// ─────────────────────────────────────────────────────────────────────────────

describe('scrollToTop()', () => {
  /** @type {import('../script.js')} */
  let mod;
  let scrollToMock;

  beforeEach(async () => {
    jest.resetModules();
    setupDOM();
    setScrollY(0);

    // Replace window.scrollTo with a jest mock so we can assert the call.
    scrollToMock = jest.fn();
    window.scrollTo = scrollToMock;

    mod = await import('../script.js');
  });

  it('calls window.scrollTo exactly once', () => {
    mod.scrollToTop();
    expect(scrollToMock).toHaveBeenCalledTimes(1);
  });

  it('calls window.scrollTo with top: 0', () => {
    mod.scrollToTop();
    expect(scrollToMock).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }));
  });

  it('calls window.scrollTo with behavior: "smooth"', () => {
    mod.scrollToTop();
    expect(scrollToMock).toHaveBeenCalledWith(
      expect.objectContaining({ behavior: 'smooth' }),
    );
  });

  it('does not throw', () => {
    expect(() => mod.scrollToTop()).not.toThrow();
  });

  it('does not call window.scrollTo more than once per invocation', () => {
    mod.scrollToTop();
    mod.scrollToTop();
    expect(scrollToMock).toHaveBeenCalledTimes(2);
  });
});
