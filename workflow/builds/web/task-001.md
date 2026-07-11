# Task: task-001

## Title
Scaffold project structure and Jest test infrastructure

## Description
Create the water-bottle-website component folder with its asset directory tree and the JavaScript test infrastructure. Add a package.json and jest.config.js so that `npm test` runs a Jest suite against the component's ES modules. Create the assets folder skeleton (images, icons, logo) with .gitkeep placeholders, and the tests directory. This is the foundation every other task builds on. No page content yet.

## Files to Create
- water-bottle-website/package.json
- water-bottle-website/jest.config.js
- water-bottle-website/tests/.gitkeep
- water-bottle-website/assets/images/.gitkeep
- water-bottle-website/assets/icons/.gitkeep
- water-bottle-website/assets/logo/.gitkeep

## Files to Modify

## Test Criteria
- `npm install` completes cleanly in water-bottle-website/
- `npm test` runs Jest and exits successfully (passWithNoTests acceptable for this task)
- jest.config.js sets testEnvironment to 'jsdom' so DOM-dependent tests can run
- package.json declares "type": "module" and a "test": "jest" script

## Implementation Notes
Mirror the existing calculator/ component conventions (sibling folder at repo root, ES modules + Jest, tests under <component>/tests). Per the operator rules this is a static site with no bundler, so the browser loads script.js via <script type="module">, and Jest imports the same named exports directly. Set jest testEnvironment to jsdom (may require the jest-environment-jsdom devDependency depending on Jest version). Keep the site itself dependency-free (vanilla JS only); Jest and jsdom are dev-only tooling.

## Risk Level
low