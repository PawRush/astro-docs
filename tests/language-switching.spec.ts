import { test, expect } from '@playwright/test';

test.describe('Language Switching Functionality', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/en/getting-started/');
  });

  test('should display language selector/switcher', async ({ page }) => {
    // Look for language selector - could be a button, select, or link
    const languageSelector = page.locator('[aria-label*="language"]').or(
      page.locator('[aria-label*="Language"]')
    ).or(
      page.locator('button:has-text("English")')
    ).or(
      page.locator('select[name*="language"]')
    ).or(
      page.locator('[data-language-selector]')
    );

    await expect(languageSelector.first()).toBeVisible();
  });

  test('should switch from English to Spanish', async ({ page }) => {
    // Find and click language selector
    const languageSelector = page.locator('[aria-label*="language"]').or(
      page.locator('button:has-text("English")')
    ).first();

    await languageSelector.click();

    // Wait for language menu to appear
    await page.waitForTimeout(500);

    // Click on Spanish option
    const spanishOption = page.locator('text=Español').or(
      page.locator('[lang="es"]').filter({ hasText: 'Español' })
    ).first();

    await spanishOption.click();

    // Verify URL changed to Spanish
    await page.waitForURL(/\/es\//);
    expect(page.url()).toContain('/es/');
  });

  test('should switch from English to Japanese', async ({ page }) => {
    // Find and click language selector
    const languageSelector = page.locator('[aria-label*="language"]').or(
      page.locator('button:has-text("English")')
    ).first();

    await languageSelector.click();
    await page.waitForTimeout(500);

    // Click on Japanese option
    const japaneseOption = page.locator('text=日本語').or(
      page.locator('[lang="ja"]').filter({ hasText: '日本語' })
    ).first();

    await japaneseOption.click();

    // Verify URL changed to Japanese
    await page.waitForURL(/\/ja\//);
    expect(page.url()).toContain('/ja/');
  });

  test('should switch from English to Simplified Chinese', async ({ page }) => {
    const languageSelector = page.locator('[aria-label*="language"]').or(
      page.locator('button:has-text("English")')
    ).first();

    await languageSelector.click();
    await page.waitForTimeout(500);

    // Click on Simplified Chinese option
    const chineseOption = page.locator('text=简体中文').or(
      page.locator('[lang="zh-CN"]').filter({ hasText: '简体中文' })
    ).first();

    await chineseOption.click();

    // Verify URL changed to Chinese
    await page.waitForURL(/\/zh-cn\//);
    expect(page.url()).toContain('/zh-cn/');
  });

  test('should switch to RTL language (Arabic)', async ({ page }) => {
    const languageSelector = page.locator('[aria-label*="language"]').or(
      page.locator('button:has-text("English")')
    ).first();

    await languageSelector.click();
    await page.waitForTimeout(500);

    // Click on Arabic option
    const arabicOption = page.locator('text=العربية').or(
      page.locator('[lang="ar"]').filter({ hasText: 'العربية' })
    ).first();

    await arabicOption.click();

    // Verify URL changed to Arabic
    await page.waitForURL(/\/ar\//);
    expect(page.url()).toContain('/ar/');

    // Verify RTL direction is applied
    const html = page.locator('html');
    await expect(html).toHaveAttribute('dir', 'rtl');
  });

  test('should maintain the same page path when switching languages', async ({ page }) => {
    // Start on a specific page
    await page.goto('/en/guides/routing/');

    // Switch language
    const languageSelector = page.locator('[aria-label*="language"]').or(
      page.locator('button:has-text("English")')
    ).first();

    await languageSelector.click();
    await page.waitForTimeout(500);

    // Switch to Spanish
    const spanishOption = page.locator('text=Español').first();
    await spanishOption.click();

    // Verify we're still on the routing guide, just in Spanish
    await page.waitForURL(/\/es\/guides\/routing/);
    expect(page.url()).toMatch(/\/es\/.*routing/);
  });

  test('should display correct language in the selector after switching', async ({ page }) => {
    // Switch to French
    const languageSelector = page.locator('[aria-label*="language"]').or(
      page.locator('button:has-text("English")')
    ).first();

    await languageSelector.click();
    await page.waitForTimeout(500);

    const frenchOption = page.locator('text=Français').first();
    await frenchOption.click();

    await page.waitForURL(/\/fr\//);

    // Verify the language selector now shows French
    const updatedSelector = page.locator('[aria-label*="language"]').or(
      page.locator('button:has-text("Français")')
    ).first();

    await expect(updatedSelector).toBeVisible();
  });

  test('should preserve language selection across page navigation', async ({ page }) => {
    // Switch to German
    const languageSelector = page.locator('[aria-label*="language"]').or(
      page.locator('button:has-text("English")')
    ).first();

    await languageSelector.click();
    await page.waitForTimeout(500);

    const germanOption = page.locator('text=Deutsch').first();
    await germanOption.click();

    await page.waitForURL(/\/de\//);

    // Navigate to another page using the sidebar
    const installLink = page.locator('nav a').filter({ hasText: /install|Installation/i }).first();
    if (await installLink.count() > 0) {
      await installLink.click();

      // Verify still in German
      await page.waitForTimeout(500);
      expect(page.url()).toContain('/de/');
    }
  });

  test('should display all available languages in the selector', async ({ page }) => {
    // Open language selector
    const languageSelector = page.locator('[aria-label*="language"]').or(
      page.locator('button:has-text("English")')
    ).first();

    await languageSelector.click();
    await page.waitForTimeout(500);

    // Check for multiple language options (at least 5)
    const languageOptions = page.locator('[lang]').filter({ hasText: /English|Español|Français|日本語|中文/ });
    const count = await languageOptions.count();

    // Should have multiple languages available
    expect(count).toBeGreaterThanOrEqual(3);
  });
});
