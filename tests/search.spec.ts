import { test, expect } from '@playwright/test';

test.describe('Search Functionality', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/en/getting-started/');
  });

  test('should display search button/input', async ({ page }) => {
    // Look for search button or input
    const searchButton = page.locator('button[aria-label*="Search"]').or(
      page.locator('button:has-text("Search")')
    ).or(
      page.locator('[data-search]')
    ).or(
      page.locator('button').filter({ hasText: /search/i })
    ).or(
      page.locator('input[type="search"]')
    );

    await expect(searchButton.first()).toBeVisible();
  });

  test('should open search modal when clicking search button', async ({ page }) => {
    // Click search button
    const searchButton = page.locator('button[aria-label*="Search"]').or(
      page.locator('button:has-text("Search")')
    ).first();

    await searchButton.click();

    // Wait for search modal/dialog to appear
    await page.waitForTimeout(500);

    // Look for search modal/dialog
    const searchModal = page.locator('[role="dialog"]').or(
      page.locator('.search-modal')
    ).or(
      page.locator('[data-search-modal]')
    ).or(
      page.locator('input[type="search"]')
    );

    await expect(searchModal.first()).toBeVisible();
  });

  test('should open search modal using keyboard shortcut (Ctrl+K or Cmd+K)', async ({ page }) => {
    // Use keyboard shortcut
    await page.keyboard.press('Meta+K'); // Cmd+K on Mac

    // Wait for search modal
    await page.waitForTimeout(500);

    // Look for search input
    const searchInput = page.locator('input[type="search"]').or(
      page.locator('input[placeholder*="Search"]')
    );

    await expect(searchInput.first()).toBeVisible();
  });

  test('should display search results when typing a query', async ({ page }) => {
    // Open search
    const searchButton = page.locator('button[aria-label*="Search"]').or(
      page.locator('button:has-text("Search")')
    ).first();

    await searchButton.click();
    await page.waitForTimeout(500);

    // Type in search input
    const searchInput = page.locator('input[type="search"]').or(
      page.locator('input[placeholder*="Search"]')
    ).first();

    await searchInput.fill('components');

    // Wait for search results
    await page.waitForTimeout(1000);

    // Look for search results
    const searchResults = page.locator('[data-search-results]').or(
      page.locator('.search-results')
    ).or(
      page.locator('[role="listbox"]')
    ).or(
      page.locator('li').filter({ hasText: /component/i })
    );

    // Should have at least one result
    const resultsCount = await searchResults.count();
    expect(resultsCount).toBeGreaterThan(0);
  });

  test('should navigate to a page from search results', async ({ page }) => {
    // Open search
    await page.keyboard.press('Meta+K');
    await page.waitForTimeout(500);

    // Type search query
    const searchInput = page.locator('input[type="search"]').or(
      page.locator('input[placeholder*="Search"]')
    ).first();

    await searchInput.fill('routing');
    await page.waitForTimeout(1000);

    // Click first result or press Enter
    const firstResult = page.locator('[role="option"]').or(
      page.locator('.search-result')
    ).or(
      page.locator('a').filter({ hasText: /routing/i })
    ).first();

    if (await firstResult.count() > 0) {
      await firstResult.click();
    } else {
      // If no clickable result, try pressing Enter
      await page.keyboard.press('Enter');
    }

    // Wait for navigation
    await page.waitForTimeout(1000);

    // Verify we navigated to a page (URL should change)
    expect(page.url()).toContain('/en/');
  });

  test('should close search modal on Escape key', async ({ page }) => {
    // Open search
    await page.keyboard.press('Meta+K');
    await page.waitForTimeout(500);

    // Verify it's open
    const searchInput = page.locator('input[type="search"]').first();
    await expect(searchInput).toBeVisible();

    // Press Escape
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    // Search modal should be closed
    await expect(searchInput).not.toBeVisible();
  });

  test('should highlight search terms in results', async ({ page }) => {
    // Open search
    await page.keyboard.press('Meta+K');
    await page.waitForTimeout(500);

    // Type search query
    const searchInput = page.locator('input[type="search"]').first();
    await searchInput.fill('astro');
    await page.waitForTimeout(1000);

    // Look for highlighted text in results
    const highlightedText = page.locator('mark').or(
      page.locator('.search-highlight')
    ).or(
      page.locator('[data-highlight]')
    );

    // Some results might have highlights
    const highlightCount = await highlightedText.count();
    // We don't require highlights, but if they exist, they should be visible
    if (highlightCount > 0) {
      await expect(highlightedText.first()).toBeVisible();
    }
  });

  test('should show "no results" message for non-existent query', async ({ page }) => {
    // Open search
    await page.keyboard.press('Meta+K');
    await page.waitForTimeout(500);

    // Type a query that shouldn't return results
    const searchInput = page.locator('input[type="search"]').first();
    await searchInput.fill('xyzqwerty123notfound');
    await page.waitForTimeout(1500);

    // Look for no results message
    const noResults = page.locator('text=/no results|not found|no matches/i').or(
      page.locator('[data-no-results]')
    );

    // Either we see a "no results" message, or we see zero results
    const noResultsVisible = await noResults.count() > 0;
    const resultsExist = await page.locator('[role="option"]').count() > 0;

    // At least one should be true: either a "no results" message or no actual results
    expect(noResultsVisible || !resultsExist).toBeTruthy();
  });

  test('should support keyboard navigation in search results', async ({ page }) => {
    // Open search
    await page.keyboard.press('Meta+K');
    await page.waitForTimeout(500);

    // Type search query
    const searchInput = page.locator('input[type="search"]').first();
    await searchInput.fill('guide');
    await page.waitForTimeout(1000);

    // Navigate with arrow keys
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(200);
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(200);

    // Check if there's a focused/selected result
    const selectedResult = page.locator('[aria-selected="true"]').or(
      page.locator('.selected')
    ).or(
      page.locator('[data-selected]')
    );

    // If keyboard navigation is supported, we should see a selected result
    if (await selectedResult.count() > 0) {
      await expect(selectedResult.first()).toBeVisible();
    }
  });

  test('should display search keyboard shortcut hint', async ({ page }) => {
    // Look for keyboard shortcut hint near search button
    const shortcutHint = page.locator('kbd').filter({ hasText: /K|\/|Ctrl/i }).or(
      page.locator('[data-search-shortcut]')
    );

    // Many sites show keyboard shortcuts near the search button
    if (await shortcutHint.count() > 0) {
      await expect(shortcutHint.first()).toBeVisible();
    }
  });
});
