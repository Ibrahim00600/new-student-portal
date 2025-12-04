import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('should display login page', async ({ page }) => {
    await expect(page).toHaveTitle(/Cosmopolitan/i);
    await expect(page.locator('h1, h2')).toContainText(/login|sign in/i);
  });

  test('should login with valid credentials', async ({ page }) => {
    await page.fill('input[name="identifier"], input[type="text"]', '25A-MED-NSC-0239');
    await page.fill('input[name="password"], input[type="password"]', 'Test@123');
    await page.click('button[type="submit"]');

    await page.waitForURL('**/dashboard', { timeout: 10000 });
    await expect(page).toHaveURL(/dashboard/);
  });

  test('should show error with invalid credentials', async ({ page }) => {
    await page.fill('input[name="identifier"], input[type="text"]', 'invalid@email.com');
    await page.fill('input[name="password"], input[type="password"]', 'WrongPassword');
    await page.click('button[type="submit"]');

    await expect(page.locator('text=/Invalid credentials|error/i')).toBeVisible({ timeout: 5000 });
  });

  test('should show validation errors for empty fields', async ({ page }) => {
    await page.click('button[type="submit"]');

    const errorMessages = page.locator('[role="alert"], .error, [class*="error"]');
    await expect(errorMessages.first()).toBeVisible({ timeout: 3000 });
  });

  test('should navigate to forgot password page', async ({ page }) => {
    await page.click('a[href*="forgot"]');
    await expect(page).toHaveURL(/forgot-password/);
  });

  test('should submit forgot password request', async ({ page }) => {
    await page.goto('/forgot-password');
    await page.fill('input[name="identifier"], input[type="text"], input[type="email"]', 'test@cosmopolitan.edu');
    await page.click('button[type="submit"]');

    await expect(page.locator('text=/sent|success|email/i')).toBeVisible({ timeout: 5000 });
  });
});

test.describe('Authenticated User', () => {
  test.use({ storageState: 'tests/e2e/.auth/user.json' });

  test('should access dashboard when authenticated', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/dashboard/);
    await expect(page.locator('text=/dashboard|welcome/i')).toBeVisible();
  });

  test('should logout successfully', async ({ page }) => {
    await page.goto('/dashboard');
    
    await page.click('button[aria-label*="menu"], button[aria-label*="user"], [role="button"]:has-text("Logout")');
    await page.click('text=/logout|sign out/i');

    await page.waitForURL('**/login', { timeout: 5000 });
    await expect(page).toHaveURL(/login/);
  });
});
