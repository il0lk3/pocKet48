import { expect, test, type Page } from '@playwright/test';

const DEMO_USER_EMAIL = process.env.E2E_USER_EMAIL || 'user1@pocket48.local';
const DEMO_USER_PASSWORD =
  process.env.DEMO_USER_PASSWORD || 'DemoInitial123!';
const DEMO_ADMIN_EMAIL =
  process.env.E2E_ADMIN_EMAIL || 'admin@pocket48.local';
const DEMO_ADMIN_PASSWORD =
  process.env.ADMIN_PASSWORD ||
  process.env.DEMO_ADMIN_PASSWORD ||
  'AdminInitial123!';

async function assertNoHorizontalOverflow(page: Page) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
}

test.describe('Sprint 3 F-15 Responsive Layout at 375 px (NFR-09)', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('TEST-64 & TEST-66 (AC-15-01, AC-15-03): User screens have zero horizontal overflow and mobile transaction flow works', async ({
    page,
  }) => {
    const mobileNote = `Mobile 375px ${Date.now()}`;

    // /login
    await page.goto('/login');
    await expect(
      page.getByRole('heading', { name: /sign in to pocket48/i })
    ).toBeVisible();
    await assertNoHorizontalOverflow(page);

    // Sign in as USER
    await page.getByLabel(/^email$/i).fill(DEMO_USER_EMAIL);
    await page.getByLabel(/^password$/i).fill(DEMO_USER_PASSWORD);
    await page.getByRole('button', { name: /sign in/i }).click();

    // /transactions
    await expect(
      page.getByRole('heading', { name: /my transactions/i })
    ).toBeVisible();
    await assertNoHorizontalOverflow(page);

    // /summary
    await page.goto('/summary');
    await expect(
      page.getByRole('heading', { name: /monthly summary/i })
    ).toBeVisible();
    await assertNoHorizontalOverflow(page);

    // /transactions/new — mobile create transaction flow
    await page.goto('/transactions/new');
    await expect(
      page.getByRole('heading', { name: /record transaction/i })
    ).toBeVisible();
    await assertNoHorizontalOverflow(page);

    await page.getByLabel(/amount \(thb\)/i).fill('55.25');
    await page.getByLabel(/note/i).fill(mobileNote);

    const submitButton = page.getByRole('button', { name: /save transaction/i });
    await expect(submitButton).toBeVisible();
    await submitButton.scrollIntoViewIfNeeded();
    await submitButton.click();

    await expect(
      page.getByRole('heading', { name: /my transactions/i })
    ).toBeVisible();
    await assertNoHorizontalOverflow(page);

    const row = page.getByTestId('transaction-row').filter({ hasText: mobileNote });
    await expect(row).toBeVisible();
    await expect(row).toContainText('฿55.25');
  });

  test('TEST-65 (AC-15-02): Admin screens (/admin/categories, /admin/users) have zero horizontal overflow at 375px', async ({
    page,
  }) => {
    await page.goto('/login');
    await page.getByLabel(/^email$/i).fill(DEMO_ADMIN_EMAIL);
    await page.getByLabel(/^password$/i).fill(DEMO_ADMIN_PASSWORD);
    await page.getByRole('button', { name: /sign in/i }).click();

    await expect(
      page.getByRole('heading', { name: /category catalogue/i })
    ).toBeVisible();
    await assertNoHorizontalOverflow(page);

    await page.goto('/admin/users');
    await expect(
      page.getByRole('heading', { name: /user accounts/i })
    ).toBeVisible();
    await assertNoHorizontalOverflow(page);
  });
});
