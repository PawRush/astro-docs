# Testing Guide - Astro Docs

Quick reference guide for running the Playwright test suite for the Astro documentation site.

## Quick Start

```bash
# Install dependencies (if not already done)
pnpm install

# Install Playwright browsers
pnpm exec playwright install chromium

# Run all tests
pnpm test
```

## Test Commands

| Command | Description |
|---------|-------------|
| `pnpm test` | Run all tests in headless mode |
| `pnpm test:headed` | Run tests with visible browser |
| `pnpm test:ui` | Open Playwright UI for interactive testing |
| `pnpm test:debug` | Run tests in debug mode with Playwright Inspector |
| `pnpm test:chromium` | Run tests only on Chromium browser |
| `pnpm test:report` | Open HTML report of last test run |

## Test Suites

### 1. Navigation Tests (`tests/navigation.spec.ts`)
Tests sidebar navigation, tabs, links, and page hierarchy.

```bash
pnpm exec playwright test tests/navigation.spec.ts
```

**Coverage:**
- Sidebar visibility and structure
- Tab navigation (Start, Guides, Reference, Integrations)
- Page navigation between docs
- Collapsible sections
- Active page highlighting
- Table of contents

### 2. Language Switching Tests (`tests/language-switching.spec.ts`)
Tests multilingual functionality across 14+ languages.

```bash
pnpm exec playwright test tests/language-switching.spec.ts
```

**Coverage:**
- Language selector visibility
- Switching between languages
- RTL support (Arabic)
- Path preservation
- Language persistence

**Languages tested:** English, Spanish, French, German, Japanese, Korean, Chinese, Arabic, and more.

### 3. Search Tests (`tests/search.spec.ts`)
Tests search functionality and keyboard navigation.

```bash
pnpm exec playwright test tests/search.spec.ts
```

**Coverage:**
- Search modal opening
- Keyboard shortcuts (Cmd+K / Ctrl+K)
- Search results display
- Result navigation
- Keyboard navigation in results
- Empty state handling

### 4. Tutorial Tests (`tests/tutorial-interaction.spec.ts`)
Tests the interactive tutorial experience.

```bash
pnpm exec playwright test tests/tutorial-interaction.spec.ts
```

**Coverage:**
- Tutorial unit navigation
- Progress indicators
- Code examples and syntax highlighting
- Copy to clipboard functionality
- Interactive elements (checklists)
- Sequential navigation
- Completion indicators

### 5. Responsive & Accessibility Tests (`tests/responsive-accessibility.spec.ts`)
Tests responsive design and WCAG accessibility compliance.

```bash
pnpm exec playwright test tests/responsive-accessibility.spec.ts
```

**Coverage:**
- Mobile navigation
- Responsive layouts (mobile, tablet, desktop)
- Keyboard navigation
- Focus indicators
- ARIA labels and landmarks
- Color contrast
- Screen reader support
- Axe-core accessibility scanning

## Running Specific Tests

### Run a specific test file
```bash
pnpm exec playwright test tests/navigation.spec.ts
```

### Run tests matching a pattern
```bash
pnpm exec playwright test --grep "language"
```

### Run a single test
```bash
pnpm exec playwright test --grep "should display mobile navigation"
```

### Run tests on specific browser
```bash
pnpm exec playwright test --project=firefox
pnpm exec playwright test --project=webkit
pnpm exec playwright test --project="Mobile Chrome"
```

## Debugging Tests

### Interactive UI Mode (Recommended)
```bash
pnpm test:ui
```

This opens Playwright's UI where you can:
- See all tests
- Run tests individually
- Watch tests execute in real-time
- Inspect DOM at any point
- View test traces

### Debug Mode with Inspector
```bash
pnpm test:debug
```

This runs tests with Playwright Inspector where you can:
- Step through test execution
- Pause on errors
- Inspect locators
- View action logs

### Run with verbose logging
```bash
DEBUG=pw:api pnpm test
```

## Test Results

### View HTML Report
After running tests, view detailed results:

```bash
pnpm test:report
```

The report includes:
- ✅ Passed tests
- ❌ Failed tests
- Screenshots of failures
- Video recordings
- Execution traces
- Performance metrics

### CI/CD Integration

For GitHub Actions:

```yaml
name: E2E Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - uses: pnpm/action-setup@v2
        with:
          version: 8

      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'pnpm'

      - name: Install dependencies
        run: pnpm install

      - name: Install Playwright Browsers
        run: pnpm exec playwright install --with-deps chromium

      - name: Run Playwright tests
        run: pnpm test

      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: playwright-report
          path: playwright-report/
```

## Troubleshooting

### Tests fail with "Target closed"
The dev server may not have started properly. Try:
```bash
# Start dev server manually
pnpm dev

# In another terminal
pnpm exec playwright test
```

### Tests are flaky
- Increase timeouts in `playwright.config.ts`
- Add explicit waits in tests
- Run with video recording to see what's happening

### Browser download fails
```bash
# Reinstall browsers
pnpm exec playwright install --with-deps
```

### Port 4321 is already in use
```bash
# Kill process on port 4321
lsof -ti:4321 | xargs kill -9

# Or change port in playwright.config.ts
```

## Test Coverage Summary

| Category | Tests | Description |
|----------|-------|-------------|
| Navigation | 8 | Sidebar, tabs, links, TOC |
| Language Switching | 9 | Multilingual support |
| Search | 10 | Search modal and functionality |
| Tutorial | 12 | Interactive tutorial experience |
| Responsive & A11y | 22 | Responsive design and accessibility |
| **Total** | **61** | **Comprehensive E2E coverage** |

## Best Practices

1. **Run tests before committing**
   ```bash
   pnpm test
   ```

2. **Write descriptive test names**
   ```typescript
   test('should display mobile navigation menu on small screens', ...)
   ```

3. **Use semantic locators**
   ```typescript
   // Good
   page.locator('button[aria-label="Search"]')

   // Avoid
   page.locator('.btn-search')
   ```

4. **Handle loading states**
   ```typescript
   await page.waitForLoadState('networkidle');
   ```

5. **Test user flows, not implementation**
   Focus on what users do, not how the code works.

## Documentation

- Full test documentation: [tests/README.md](./tests/README.md)
- Playwright docs: https://playwright.dev
- Astro docs: https://docs.astro.build

## Need Help?

- Check test output and screenshots in `playwright-report/`
- Use `pnpm test:ui` for interactive debugging
- Review test files in `tests/` directory
- Consult [tests/README.md](./tests/README.md) for detailed information
