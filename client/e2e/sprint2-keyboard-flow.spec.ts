import { expect, test } from '@playwright/test';

const DEMO_USER_EMAIL = process.env.E2E_USER_EMAIL || 'user1@pocket48.local';
const DEMO_USER_PASSWORD =
  process.env.DEMO_USER_PASSWORD || 'DemoInitial123!';

test.describe('Sprint 2 F-12 Keyboard-Only Flow (TEST-51 / AC-12-03, NFR-06)', () => {
  test('TEST-51: User completes Login and Record Transaction using only keyboard (Tab, typing, Enter) with zero mouse clicks', async ({
    page,
  }) => {
    const stamp = Date.now();
    const keyboardNote = `Keyboard Flow ${stamp}`;

    // 1. Login via keyboard only
    await page.goto('/login');
    await page.getByLabel(/^email$/i).focus();
    await page.keyboard.type(DEMO_USER_EMAIL);
    await page.keyboard.press('Tab');
    await page.keyboard.type(DEMO_USER_PASSWORD);
    await page.keyboard.press('Enter');

    await expect(
      page.getByRole('heading', { name: /my transactions/i })
    ).toBeVisible();

    // 2. Navigate to /transactions/new using keyboard focus + Enter on Record Transaction link
    const recordLink = page
      .getByRole('link', { name: /record transaction/i })
      .first();
    await recordLink.focus();
    await page.keyboard.press('Enter');

    await expect(
      page.getByRole('heading', { name: /record transaction/i })
    ).toBeVisible();

    // 3. Fill Amount and Note using keyboard Tab/type and submit via Enter/keyboard
    await page.getByLabel(/amount \(thb\)/i).focus();
    await page.keyboard.type('75.50');
    await page.getByLabel(/note/i).focus();
    await page.keyboard.type(keyboardNote);
    await page.keyboard.press('Tab'); // Cancel link
    await page.keyboard.press('Tab'); // Save Transaction button
    await page.keyboard.press('Enter');

    // 4. Confirm persisted in /transactions
    await expect(
      page.getByRole('heading', { name: /my transactions/i })
    ).toBeVisible();
    const row = page
      .getByTestId('transaction-row')
      .filter({ hasText: keyboardNote });
    await expect(row).toBeVisible();
    await expect(row).toContainText('฿75.50');
  });
});
