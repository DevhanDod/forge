/**
 * Jest configuration for water-bottle-website.
 *
 * ESM support
 * -----------
 * The project uses native ES modules ("type": "module" in package.json).
 * Jest does not transform ESM by default on Node 20, so we must run Jest
 * under --experimental-vm-modules (set in the npm test script).
 * See: https://jestjs.io/docs/ecmascript-modules
 *
 * jsdom environment
 * -----------------
 * Tests that exercise DOM interactions (toggleMenu, toggleFAQ, etc.) need a
 * browser-like environment.  jest-environment-jsdom provides that.
 *
 * passWithNoTests
 * ---------------
 * During the scaffold phase the tests/ directory may contain only a
 * .gitkeep placeholder.  Setting passWithNoTests prevents Jest from
 * exiting non-zero when no test files are discovered.
 */

/** @type {import('jest').Config} */
const config = {
  // Use jsdom so tests can manipulate DOM nodes via document/window APIs.
  testEnvironment: 'jest-environment-jsdom',

  // Discover test files under the tests/ subdirectory.
  testMatch: ['**/tests/**/*.test.js'],

  // NOTE: extensionsToTreatAsEsm must NOT include '.js' when package.json
  // already declares "type": "module" — Jest infers it automatically and
  // throws a validation error if it is listed explicitly.

  // Allow Jest to exit cleanly when no test files are found yet.
  passWithNoTests: true,

  // Transform nothing — rely on Node's native ESM loader.
  transform: {},
};

export default config;
