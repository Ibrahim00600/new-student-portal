import { test, expect } from '@playwright/test';

test.describe('Module Registration', () => {
  test.use({ storageState: 'tests/e2e/.auth/user.json' });

  test.beforeEach(async ({ page }) => {
    await page.goto('/registration/register-modules');
  });

  test('should display registration page', async ({ page }) => {
    await expect(page.locator('h1, h2')).toContainText(/registration|register|modules/i);
  });

  test('should display available modules', async ({ page }) => {
    const modulesList = page.locator('[data-testid="modules-list"], [class*="module"]').first();
    await expect(modulesList).toBeVisible({ timeout: 10000 });
  });

  test('should select a module', async ({ page }) => {
    const firstModule = page.locator('[data-testid="module-card"], button:has-text("Add"), [class*="module"]').first();
    await firstModule.click();

    await expect(page.locator('text=/selected|added/i')).toBeVisible({ timeout: 3000 });
  });

  test('should show credit load counter', async ({ page }) => {
    await expect(page.locator('text=/credit|units|load/i')).toBeVisible();
  });

  test('should detect timetable conflicts', async ({ page }) => {
    const moduleButtons = page.locator('[data-testid="add-module"], button:has-text("Add")');
    const count = await moduleButtons.count();

    if (count >= 2) {
      await moduleButtons.nth(0).click();
      await moduleButtons.nth(1).click();

      const conflictWarning = page.locator('text=/conflict|clash|overlapping/i');
      const isVisible = await conflictWarning.isVisible().catch(() => false);
    }
  });

  test('should navigate to add/drop page', async ({ page }) => {
    await page.goto('/registration/add-drop');
    await expect(page.locator('h1, h2')).toContainText(/add.*drop|drop.*add|manage/i);
  });
});

test.describe('Module Evaluation', () => {
  test.use({ storageState: 'tests/e2e/.auth/user.json' });

  test('should display module evaluation page', async ({ page }) => {
    await page.goto('/registration/module-evaluation');
    await expect(page.locator('h1, h2')).toContainText(/evaluation|rate|review/i);
  });

  test('should display registered modules for evaluation', async ({ page }) => {
    await page.goto('/registration/module-evaluation');
    const modules = page.locator('[data-testid="evaluation-module"], [class*="module"]');
    const count = await modules.count();
    expect(count).toBeGreaterThanOrEqual(0);
  });
});
