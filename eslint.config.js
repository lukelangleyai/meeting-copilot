// Lint catches what the browser would swallow: app.js wraps storage in try/catch, so a missing name
// (say, a function moved to logic.js but not exported) would silently fall back instead of failing.
const js = require('@eslint/js');
const globals = require('globals');

module.exports = [
  { ignores: ['node_modules/', 'test-results/', 'playwright-report/', 'design-review/'] },
  js.configs.recommended,
  {
    // the page: classic scripts loaded in order plans.js → logic.js → app.js
    files: ['plans.js', 'logic.js', 'app.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'script', globals: { ...globals.browser, module: 'readonly' } },
    rules: {
      'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-sparse-arrays': 'off'   // `[, 'i-info']` is a deliberate default
    }
  },
  {
    files: ['tests/**/*.js', '*.config.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'commonjs', globals: { ...globals.node } }
  },
  {
    // page.evaluate() callbacks run in the browser
    files: ['tests/e2e/**/*.js'],
    languageOptions: { globals: { ...globals.browser } }
  },
  {
    files: ['tests/e2e/fake-speech.js'],
    languageOptions: { sourceType: 'script', globals: { ...globals.browser } }
  },
  {
    files: ['tests/**/*.mjs'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: { ...globals.node, ...globals.browser } }
  }
];
