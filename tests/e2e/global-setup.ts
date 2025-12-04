import { chromium, FullConfig } from '@playwright/test';

async function globalSetup(config: FullConfig) {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  // Perform authentication
  await page.goto('http://localhost:3002/login');
  
  // Login with test credentials
  await page.fill('input[type="text"]', '25A-MED-NSC-0239');
  await page.fill('input[type="password"]', 'Test@123');
  await page.click('button[type="submit"]');

  // Wait for redirect to dashboard
  await page.waitForURL('**/dashboard', { timeout: 10000 });

  // Save authentication state
  await page.context().storageState({ path: 'tests/e2e/.auth/user.json' });

  await browser.close();
}

export default globalSetup;
