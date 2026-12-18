// Lint catches what the browser would swallow: storage and speech calls sit in try/catch, so a missing name
// (say, a function moved between modules but not imported) would silently fall back instead of failing.
import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['node_modules/', 'test-results/', 'playwright-report/', 'design-review/', 'www/', 'android/', 'private-plans/'] },
  js.configs.recommended,
  {
    files: ['src/**/*.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: { ...globals.browser } },
    rules: {
      'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-sparse-arrays': 'off'   // `[, 'i-info']` is a deliberate default
    }
  },
  {
    files: ['tests/**/*.{js,mjs}', 'scripts/**/*.{js,mjs}', '*.config.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: { ...globals.node } }
  },
  {
    // page.evaluate() callbacks run in the browser
    files: ['tests/e2e/**/*.js', 'tests/**/*.mjs', 'scripts/screenshots.mjs'],
    languageOptions: { globals: { ...globals.browser } }
  },
  {
    files: ['tests/e2e/fake-speech.js'],
    languageOptions: { sourceType: 'script' }
  }
];
