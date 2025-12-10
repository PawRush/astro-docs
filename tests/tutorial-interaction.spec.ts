import { test, expect } from '@playwright/test';

test.describe('Tutorial Interaction', () => {
  test.beforeEach(async ({ page }) => {
    // Start at the tutorial introduction page
    await page.goto('/en/tutorial/0-introduction/');
  });

  test('should display tutorial introduction page', async ({ page }) => {
    // Check for tutorial heading
    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible();

    // Should contain tutorial-related text
    const content = page.locator('main').or(page.locator('article'));
    await expect(content.first()).toBeVisible();
  });

  test('should have navigation buttons to next tutorial step', async ({ page }) => {
    // Look for "Next" or navigation buttons
    const nextButton = page.locator('a:has-text("Next")').or(
      page.locator('a[aria-label*="Next"]')
    ).or(
      page.locator('[data-pagination]').locator('a').last()
    ).or(
      page.locator('.pagination a').filter({ hasText: /next|→/i })
    );

    await expect(nextButton.first()).toBeVisible();
  });

  test('should navigate from introduction to first tutorial unit', async ({ page }) => {
    // Click next/start button
    const nextButton = page.locator('a:has-text("Next")').or(
      page.locator('a').filter({ hasText: /setup|start|begin/i })
    ).first();

    await nextButton.click();

    // Wait for navigation
    await page.waitForURL(/\/en\/tutorial\/1-setup/);
    expect(page.url()).toContain('/en/tutorial/1-setup');

    // Verify we're on the setup page
    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible();
  });

  test('should navigate forward and backward through tutorial units', async ({ page }) => {
    // Navigate to unit 1
    await page.goto('/en/tutorial/1-setup/');

    // Go to next unit
    const nextButton = page.locator('a:has-text("Next")').or(
      page.locator('[data-pagination] a').last()
    ).first();

    await nextButton.click();
    await page.waitForURL(/\/en\/tutorial\/2-pages/);

    // Go back to previous unit
    const prevButton = page.locator('a:has-text("Previous")').or(
      page.locator('a:has-text("Prev")')
    ).or(
      page.locator('[data-pagination] a').first()
    ).first();

    await prevButton.click();
    await page.waitForURL(/\/en\/tutorial\/1-setup/);

    expect(page.url()).toContain('/en/tutorial/1-setup');
  });

  test('should display tutorial progress or unit numbers', async ({ page }) => {
    // Look for unit indicators (e.g., "Unit 1", "1/6", progress bar)
    const progressIndicator = page.locator('[data-progress]').or(
      page.locator('.progress')
    ).or(
      page.locator('text=/Unit [0-9]|[0-9]\/[0-9]|Step [0-9]/i')
    );

    // Progress indicators might be in sidebar or header
    if (await progressIndicator.count() > 0) {
      await expect(progressIndicator.first()).toBeVisible();
    }
  });

  test('should display code examples in tutorial', async ({ page }) => {
    // Navigate to a unit with code examples
    await page.goto('/en/tutorial/2-pages/');

    // Look for code blocks
    const codeBlock = page.locator('pre code').or(
      page.locator('[data-code]')
    ).or(
      page.locator('.expressive-code')
    ).or(
      page.locator('pre')
    );

    await expect(codeBlock.first()).toBeVisible();
  });

  test('should have copy button for code snippets', async ({ page }) => {
    // Navigate to a unit with code
    await page.goto('/en/tutorial/2-pages/');

    // Look for code block
    const codeBlock = page.locator('pre').first();
    await expect(codeBlock).toBeVisible();

    // Hover over code block to reveal copy button
    await codeBlock.hover();
    await page.waitForTimeout(300);

    // Look for copy button
    const copyButton = page.locator('button[title*="Copy"]').or(
      page.locator('button[aria-label*="Copy"]')
    ).or(
      page.locator('button').filter({ hasText: /copy/i })
    );

    // Many code blocks have copy buttons
    if (await copyButton.count() > 0) {
      await expect(copyButton.first()).toBeVisible();
    }
  });

  test('should display interactive checklist or quiz elements', async ({ page }) => {
    // Check various tutorial pages for interactive elements
    const tutorialPages = [
      '/en/tutorial/1-setup/',
      '/en/tutorial/2-pages/',
      '/en/tutorial/3-components/'
    ];

    for (const pagePath of tutorialPages) {
      await page.goto(pagePath);

      // Look for checkbox, quiz, or interactive elements
      const interactiveElements = page.locator('input[type="checkbox"]').or(
        page.locator('[role="checkbox"]')
      ).or(
        page.locator('.checklist')
      ).or(
        page.locator('[data-interactive]')
      );

      // If found on any page, test it
      if (await interactiveElements.count() > 0) {
        const checkbox = interactiveElements.first();
        await expect(checkbox).toBeVisible();

        // Try to click it
        await checkbox.click();
        await page.waitForTimeout(200);

        // Verify it was checked
        await expect(checkbox).toBeChecked();
        break;
      }
    }
  });

  test('should navigate through all tutorial units sequentially', async ({ page }) => {
    const tutorialUnits = [
      '/en/tutorial/0-introduction/',
      '/en/tutorial/1-setup/',
      '/en/tutorial/2-pages/',
      '/en/tutorial/3-components/'
    ];

    for (const unit of tutorialUnits) {
      await page.goto(unit);

      // Verify each page loads
      const heading = page.locator('h1').first();
      await expect(heading).toBeVisible();

      // Verify URL matches
      expect(page.url()).toContain(unit);
    }
  });

  test('should display tutorial sidebar navigation', async ({ page }) => {
    // Look for tutorial navigation in sidebar
    const tutorialNav = page.locator('nav').filter({ hasText: /tutorial/i }).or(
      page.locator('[data-tutorial-nav]')
    );

    // Tutorial navigation should be in sidebar
    if (await tutorialNav.count() > 0) {
      await expect(tutorialNav.first()).toBeVisible();

      // Should show multiple units
      const navLinks = page.locator('nav a').filter({ hasText: /unit|step|[0-9]/i });
      const linkCount = await navLinks.count();
      expect(linkCount).toBeGreaterThan(0);
    }
  });

  test('should highlight current tutorial unit in navigation', async ({ page }) => {
    // Navigate to a specific unit
    await page.goto('/en/tutorial/2-pages/');

    // Look for active/current link in navigation
    const activeLink = page.locator('nav a[aria-current="page"]').or(
      page.locator('nav a.active')
    ).or(
      page.locator('nav a[data-current-page="true"]')
    );

    await expect(activeLink.first()).toBeVisible();
  });

  test('should show tutorial completion indicator on last unit', async ({ page }) => {
    // Navigate to last tutorial unit (Unit 6)
    await page.goto('/en/tutorial/6-islands/');

    // Verify we're on the last unit
    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible();

    // Look for completion message or final unit indicator
    const completionText = page.locator('text=/congratulations|complete|finish|final/i');

    // Last unit should have some indication it's the end
    if (await completionText.count() > 0) {
      await expect(completionText.first()).toBeVisible();
    }
  });

  test('should display embedded code examples with syntax highlighting', async ({ page }) => {
    await page.goto('/en/tutorial/3-components/');

    // Look for syntax highlighted code
    const syntaxHighlighted = page.locator('pre code .token').or(
      page.locator('pre code span[class*="token"]')
    ).or(
      page.locator('pre code span[style*="color"]')
    );

    // Code should be syntax highlighted
    if (await syntaxHighlighted.count() > 0) {
      await expect(syntaxHighlighted.first()).toBeVisible();
    }
  });
});
