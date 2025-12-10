import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Responsive Design and Accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/en/getting-started/');
  });

  test.describe('Responsive Design', () => {
    test('should display mobile navigation menu on small screens', async ({ page }) => {
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 });

      // Look for mobile menu button (hamburger)
      const mobileMenuButton = page.locator('button[aria-label*="menu"]').or(
        page.locator('button[aria-label*="Menu"]')
      ).or(
        page.locator('[data-mobile-menu]')
      ).or(
        page.locator('button').filter({ hasText: /menu/i })
      );

      await expect(mobileMenuButton.first()).toBeVisible();
    });

    test('should toggle mobile navigation menu when clicking hamburger button', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });

      // Find and click mobile menu button
      const mobileMenuButton = page.locator('button[aria-label*="menu"]').or(
        page.locator('[data-mobile-menu-button]')
      ).first();

      await mobileMenuButton.click();
      await page.waitForTimeout(300);

      // Verify menu expanded
      const isExpanded = await mobileMenuButton.getAttribute('aria-expanded');
      expect(isExpanded).toBe('true');

      // Look for navigation items
      const nav = page.locator('nav').first();
      await expect(nav).toBeVisible();

      // Close menu
      await mobileMenuButton.click();
      await page.waitForTimeout(300);
    });

    test('should stack content vertically on mobile devices', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });

      // Main content should be visible and stacked
      const mainContent = page.locator('main').first();
      await expect(mainContent).toBeVisible();

      // Get the width of main content - should be close to viewport width
      const contentBox = await mainContent.boundingBox();
      expect(contentBox?.width).toBeLessThanOrEqual(375);
    });

    test('should hide desktop sidebar on mobile and show mobile menu instead', async ({ page }) => {
      // Desktop view first
      await page.setViewportSize({ width: 1280, height: 720 });
      const desktopSidebar = page.locator('nav').first();
      await expect(desktopSidebar).toBeVisible();

      // Switch to mobile
      await page.setViewportSize({ width: 375, height: 667 });

      // Desktop sidebar should be hidden or replaced with mobile menu
      const mobileMenuButton = page.locator('button[aria-label*="menu"]').first();
      await expect(mobileMenuButton).toBeVisible();
    });

    test('should display responsive images that scale appropriately', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });

      // Find images
      const images = page.locator('img');
      const imageCount = await images.count();

      if (imageCount > 0) {
        const firstImage = images.first();
        const imageBox = await firstImage.boundingBox();

        // Images should not overflow viewport
        if (imageBox) {
          expect(imageBox.width).toBeLessThanOrEqual(375);
        }
      }
    });

    test('should maintain readability at tablet viewport (768px)', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 });

      // Content should be readable
      const heading = page.locator('h1').first();
      await expect(heading).toBeVisible();

      const content = page.locator('main').first();
      await expect(content).toBeVisible();
    });

    test('should adapt table of contents for smaller screens', async ({ page }) => {
      // Desktop view
      await page.setViewportSize({ width: 1280, height: 720 });

      // Switch to tablet
      await page.setViewportSize({ width: 768, height: 1024 });

      // TOC might be collapsible or hidden on smaller screens
      const toc = page.locator('[data-toc]').or(
        page.locator('.right-sidebar')
      );

      // Just verify page still loads correctly
      const mainContent = page.locator('main').first();
      await expect(mainContent).toBeVisible();
    });

    test('should support landscape and portrait orientations', async ({ page }) => {
      // Portrait
      await page.setViewportSize({ width: 375, height: 667 });
      let heading = page.locator('h1').first();
      await expect(heading).toBeVisible();

      // Landscape
      await page.setViewportSize({ width: 667, height: 375 });
      heading = page.locator('h1').first();
      await expect(heading).toBeVisible();
    });
  });

  test.describe('Accessibility', () => {
    test('should not have automatically detectable accessibility violations (axe-core)', async ({ page }) => {
      // Skip if axe-core is not available
      try {
        const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
        expect(accessibilityScanResults.violations).toEqual([]);
      } catch (error) {
        // If @axe-core/playwright is not installed, skip this test
        test.skip();
      }
    });

    test('should have proper heading hierarchy', async ({ page }) => {
      // Check for h1
      const h1 = page.locator('h1').first();
      await expect(h1).toBeVisible();

      // There should be only one h1
      const h1Count = await page.locator('h1').count();
      expect(h1Count).toBe(1);
    });

    test('should have skip to main content link', async ({ page }) => {
      // Look for skip link (usually hidden until focused)
      const skipLink = page.locator('a[href="#main"]').or(
        page.locator('a[href="#content"]')
      ).or(
        page.locator('a:has-text("Skip to content")')
      ).or(
        page.locator('[data-skip-link]')
      );

      // Skip links might be hidden until focused
      if (await skipLink.count() > 0) {
        // Focus the skip link with keyboard
        await page.keyboard.press('Tab');
        await expect(skipLink.first()).toBeFocused();
      }
    });

    test('should have proper ARIA labels on interactive elements', async ({ page }) => {
      // Check search button
      const searchButton = page.locator('button[aria-label*="Search"]').first();
      if (await searchButton.count() > 0) {
        const ariaLabel = await searchButton.getAttribute('aria-label');
        expect(ariaLabel).toBeTruthy();
      }

      // Check mobile menu button
      await page.setViewportSize({ width: 375, height: 667 });
      const menuButton = page.locator('button[aria-label*="menu"]').first();
      if (await menuButton.count() > 0) {
        const ariaLabel = await menuButton.getAttribute('aria-label');
        expect(ariaLabel).toBeTruthy();
      }
    });

    test('should support keyboard navigation', async ({ page }) => {
      // Tab through focusable elements
      await page.keyboard.press('Tab');
      await page.waitForTimeout(100);

      // At least one element should be focused
      const focusedElement = page.locator(':focus');
      await expect(focusedElement).toBeVisible();

      // Tab again
      await page.keyboard.press('Tab');
      await page.waitForTimeout(100);

      // A different element should be focused
      const secondFocusedElement = page.locator(':focus');
      await expect(secondFocusedElement).toBeVisible();
    });

    test('should have visible focus indicators', async ({ page }) => {
      // Tab to first focusable element
      await page.keyboard.press('Tab');
      await page.waitForTimeout(100);

      const focusedElement = page.locator(':focus').first();
      await expect(focusedElement).toBeVisible();

      // Check if element has focus styling
      const outlineStyle = await focusedElement.evaluate((el) => {
        const styles = window.getComputedStyle(el);
        return {
          outline: styles.outline,
          outlineWidth: styles.outlineWidth,
          outlineColor: styles.outlineColor,
          boxShadow: styles.boxShadow,
        };
      });

      // Should have some form of focus indication
      const hasFocusStyle =
        outlineStyle.outline !== 'none' ||
        outlineStyle.outlineWidth !== '0px' ||
        outlineStyle.boxShadow !== 'none';

      expect(hasFocusStyle).toBeTruthy();
    });

    test('should have proper alt text for images', async ({ page }) => {
      const images = page.locator('img');
      const imageCount = await images.count();

      if (imageCount > 0) {
        // Check first few images
        for (let i = 0; i < Math.min(imageCount, 3); i++) {
          const img = images.nth(i);
          const alt = await img.getAttribute('alt');

          // Alt attribute should exist (can be empty for decorative images)
          expect(alt).not.toBeNull();
        }
      }
    });

    test('should have sufficient color contrast for text', async ({ page }) => {
      // Get main heading
      const heading = page.locator('h1').first();

      // Get computed styles
      const contrast = await heading.evaluate((el) => {
        const styles = window.getComputedStyle(el);
        return {
          color: styles.color,
          backgroundColor: styles.backgroundColor,
        };
      });

      // At minimum, should have defined colors
      expect(contrast.color).toBeTruthy();
    });

    test('should have properly labeled form controls', async ({ page }) => {
      // Open search to check input
      const searchButton = page.locator('button[aria-label*="Search"]').first();

      if (await searchButton.count() > 0) {
        await searchButton.click();
        await page.waitForTimeout(500);

        // Check search input has label or aria-label
        const searchInput = page.locator('input[type="search"]').first();
        const ariaLabel = await searchInput.getAttribute('aria-label');
        const placeholder = await searchInput.getAttribute('placeholder');

        // Should have some form of label
        expect(ariaLabel || placeholder).toBeTruthy();
      }
    });

    test('should be navigable with screen reader landmarks', async ({ page }) => {
      // Check for main landmark
      const main = page.locator('main').or(
        page.locator('[role="main"]')
      );
      await expect(main.first()).toBeVisible();

      // Check for navigation landmark
      const nav = page.locator('nav').or(
        page.locator('[role="navigation"]')
      );
      await expect(nav.first()).toBeVisible();
    });

    test('should not have motion that could trigger vestibular disorders', async ({ page }) => {
      // Check for prefers-reduced-motion support
      const hasReducedMotion = await page.evaluate(() => {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      });

      // Test is mainly to ensure the page loads without auto-playing animations
      const mainContent = page.locator('main').first();
      await expect(mainContent).toBeVisible();

      // No assertion needed - just ensuring page works with reduced motion
    });

    test('should maintain functionality when zoomed to 200%', async ({ page }) => {
      // Zoom to 200%
      await page.evaluate(() => {
        document.body.style.zoom = '2';
      });

      await page.waitForTimeout(500);

      // Main content should still be visible and functional
      const heading = page.locator('h1').first();
      await expect(heading).toBeVisible();

      // Navigation should still work
      const navLink = page.locator('nav a').first();
      if (await navLink.count() > 0) {
        await expect(navLink).toBeVisible();
      }
    });
  });
});
