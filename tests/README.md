# Astro Docs - Playwright Test Suite

Comprehensive end-to-end test suite for the Astro documentation site built with Astro and Starlight.

## Overview

This test suite covers critical functionality of the multilingual documentation site:

1. **Navigation & Sidebar** (`navigation.spec.ts`) - Tests documentation navigation, sidebar interactions, and table of contents
2. **Language Switching** (`language-switching.spec.ts`) - Tests language selector and switching between 14+ supported languages
3. **Search Functionality** (`search.spec.ts`) - Tests search modal, keyboard shortcuts, and result navigation
4. **Tutorial Interaction** (`tutorial-interaction.spec.ts`) - Tests the interactive tutorial with multiple units and code examples
5. **Responsive Design & Accessibility** (`responsive-accessibility.spec.ts`) - Tests responsive layouts, mobile navigation, and WCAG compliance

## Prerequisites

- Node.js 18+ installed
- pnpm package manager
- Project dependencies installed (`pnpm install`)

## Installation

The test suite is already configured. If you need to reinstall:

```bash
pnpm install
pnpm exec playwright install chromium
```

## Running Tests

### Run all tests (headless)
```bash
pnpm test
```

### Run tests with browser UI visible
```bash
pnpm test:headed
```

### Run tests in interactive UI mode
```bash
pnpm test:ui
```

### Run tests in debug mode
```bash
pnpm test:debug
```

### Run tests on specific browser
```bash
pnpm test:chromium
```

### Run specific test file
```bash
pnpm exec playwright test tests/navigation.spec.ts
```

### Run tests with specific tag
```bash
pnpm exec playwright test --grep "should display"
```

## Test Reports

After running tests, view the HTML report:

```bash
pnpm test:report
```

Reports include:
- Test results with pass/fail status
- Screenshots of failures
- Video recordings of failed tests
- Execution traces for debugging

## Test Configuration

Configuration is defined in `playwright.config.ts`:

- **Base URL**: http://localhost:4321
- **Browsers**: Chromium, Firefox, WebKit, Mobile Chrome, Mobile Safari
- **Retries**: 2 retries on CI, 0 locally
- **Timeouts**: 30s per test, 120s for dev server startup
- **Artifacts**: Screenshots and videos captured on failure

## Test Structure

### Navigation Tests
- Sidebar visibility and structure
- Tab navigation (Start, Guides, Reference, Integrations)
- Page navigation and active state
- Expandable/collapsible sections
- Breadcrumbs and table of contents

### Language Switching Tests
- Language selector visibility
- Switching between languages (English, Spanish, Japanese, Chinese, Arabic, etc.)
- RTL support for Arabic
- Path preservation when switching languages
- Language persistence across navigation

### Search Tests
- Search button/modal visibility
- Keyboard shortcuts (Cmd+K / Ctrl+K)
- Search result display and navigation
- Query highlighting
- Keyboard navigation in results
- No results handling

### Tutorial Tests
- Tutorial unit navigation (forward/backward)
- Progress indicators
- Code example display
- Copy buttons for code snippets
- Interactive elements (checklists, quizzes)
- Syntax highlighting
- Completion indicators

### Responsive & Accessibility Tests
- Mobile navigation menu
- Responsive layouts (mobile, tablet, desktop)
- Viewport adaptations
- Keyboard navigation
- Focus indicators
- ARIA labels and landmarks
- Color contrast
- Alt text for images
- Screen reader support
- Axe-core accessibility scanning

## CI/CD Integration

Tests can be integrated into CI/CD pipelines:

```yaml
# Example GitHub Actions workflow
- name: Install dependencies
  run: pnpm install

- name: Install Playwright browsers
  run: pnpm exec playwright install --with-deps chromium

- name: Run Playwright tests
  run: pnpm test

- name: Upload test report
  if: always()
  uses: actions/upload-artifact@v3
  with:
    name: playwright-report
    path: playwright-report/
```

## Writing New Tests

### Basic Test Template

```typescript
import { test, expect } from '@playwright/test';

test.describe('Feature Name', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/en/page-path/');
  });

  test('should do something', async ({ page }) => {
    const element = page.locator('selector');
    await expect(element).toBeVisible();
  });
});
```

### Best Practices

1. **Use semantic locators**: Prefer `role`, `label`, and `text` over CSS selectors
2. **Wait for elements**: Use `waitForTimeout()` sparingly; prefer `waitForSelector()` or built-in waits
3. **Test user flows**: Focus on real user interactions, not implementation details
4. **Isolate tests**: Each test should be independent and not rely on others
5. **Use descriptive names**: Test names should clearly describe what is being tested
6. **Handle variations**: Use `.or()` to handle different possible selectors

## Troubleshooting

### Dev server not starting
If tests fail because the dev server won't start:
```bash
# Start dev server manually first
pnpm dev

# In another terminal, run tests without web server
pnpm exec playwright test --config playwright.config.ts
```

### Tests timing out
Increase timeout in `playwright.config.ts`:
```typescript
use: {
  actionTimeout: 10000, // 10 seconds
  navigationTimeout: 30000, // 30 seconds
}
```

### Flaky tests
- Add explicit waits: `await page.waitForLoadState('networkidle')`
- Use `toBeVisible()` instead of checking for element existence
- Enable video recording to see what's happening

### Browser issues
Reinstall browsers:
```bash
pnpm exec playwright install --with-deps
```

## Coverage

Current test coverage:

- ✅ Navigation: 8 tests
- ✅ Language Switching: 9 tests
- ✅ Search: 10 tests
- ✅ Tutorial: 12 tests
- ✅ Responsive & Accessibility: 22 tests

**Total: 61 comprehensive tests**

## Supported Languages Tested

- English (en)
- Spanish (es)
- French (fr)
- German (de)
- Japanese (ja)
- Korean (ko)
- Simplified Chinese (zh-cn)
- Traditional Chinese (zh-tw)
- Arabic (ar) - with RTL support
- Portuguese (pt-br)
- Italian (it)
- Russian (ru)
- Polish (pl)
- Hindi (hi)

## Contributing

When adding new features to the docs site:

1. Add corresponding tests for the new functionality
2. Run the full test suite locally
3. Ensure all tests pass before submitting PR
4. Update this README if adding new test files

## Resources

- [Playwright Documentation](https://playwright.dev)
- [Astro Documentation](https://docs.astro.build)
- [Starlight Documentation](https://starlight.astro.build)
- [axe-core Accessibility Testing](https://github.com/dequelabs/axe-core)
