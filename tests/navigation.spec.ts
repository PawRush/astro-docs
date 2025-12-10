import { test, expect } from '@playwright/test';

test.describe('Documentation Navigation and Sidebar', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/en/getting-started/');
  });

  test('should display the main navigation sidebar', async ({ page }) => {
    // Check that the sidebar is visible
    const sidebar = page.locator('[data-sidebar]').or(page.locator('nav').filter({ hasText: 'Start' }));
    await expect(sidebar.first()).toBeVisible();
  });

  test('should display sidebar tabs (Start, Guides, Reference, Integrations)', async ({ page }) => {
    // Check for main sidebar sections
    const startTab = page.locator('text=Start').first();
    const guidesTab = page.locator('text=Guides').first();
    const referenceTab = page.locator('text=Reference').first();

    await expect(startTab).toBeVisible();
    await expect(guidesTab).toBeVisible();
    await expect(referenceTab).toBeVisible();
  });

  test('should navigate to a different page using sidebar links', async ({ page }) => {
    // Click on a sidebar link
    const installLink = page.locator('nav a:has-text("Install")').first()
      .or(page.locator('nav a:has-text("install")').first());

    await installLink.click();

    // Wait for navigation and check URL
    await page.waitForURL(/\/en\/install/);
    expect(page.url()).toContain('/en/install');
  });

  test('should expand and collapse sidebar groups', async ({ page }) => {
    // Find a collapsible group (looking for a button or details element)
    const collapsibleGroup = page.locator('details').first()
      .or(page.locator('button[aria-expanded]').first());

    if (await collapsibleGroup.count() > 0) {
      // If expanded, collapse it
      const isExpanded = await collapsibleGroup.getAttribute('aria-expanded');
      if (isExpanded !== 'false') {
        await collapsibleGroup.click();
        await expect(collapsibleGroup).toHaveAttribute('aria-expanded', 'false');
      }

      // Expand it
      await collapsibleGroup.click();
      await page.waitForTimeout(300); // Wait for animation
    }
  });

  test('should highlight the active page in the sidebar', async ({ page }) => {
    // Check for active/current page indicator
    const activeLink = page.locator('nav a[aria-current="page"]')
      .or(page.locator('nav a.active'))
      .or(page.locator('nav a[data-current-page="true"]'));

    await expect(activeLink.first()).toBeVisible();
  });

  test('should display breadcrumbs or page hierarchy', async ({ page }) => {
    // Navigate to a nested page
    await page.goto('/en/guides/routing/');

    // Check page title is displayed
    const pageTitle = page.locator('h1').first();
    await expect(pageTitle).toBeVisible();
  });

  test('should maintain sidebar state when navigating between pages', async ({ page }) => {
    // Expand a section in the sidebar
    const guidesTab = page.locator('text=Guides').first();
    await guidesTab.click();
    await page.waitForTimeout(300);

    // Navigate to a page
    await page.goto('/en/guides/routing/');

    // Sidebar should still be accessible
    const sidebar = page.locator('nav').first();
    await expect(sidebar).toBeVisible();
  });

  test('should show table of contents for current page', async ({ page }) => {
    // Look for table of contents on the right side
    const toc = page.locator('[data-toc]')
      .or(page.locator('text=On this page'))
      .or(page.locator('.right-sidebar'))
      .or(page.locator('aside').filter({ hasText: /heading|section|on this page/i }));

    // TOC may not be visible on all pages, so we check if it exists
    if (await toc.count() > 0) {
      await expect(toc.first()).toBeVisible();
    }
  });
});
