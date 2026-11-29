import { expect, test } from '@playwright/test';

const DEMO_USER_EMAIL = process.env.E2E_USER_EMAIL || 'user1@pocket48.local';
const DEMO_USER_PASSWORD =
  process.env.DEMO_USER_PASSWORD || 'DemoInitial123!';

test.describe('Sprint 2 F-07b End-to-End Journey (TEST-28 / AC-07-02, AC-07-05)', () => {
  test('TEST-28: User creates an expense, edits amount & note, reloads to confirm persistence, deletes after confirmation, and reloads to confirm removal', async ({
    page,
  }) => {
    const stamp = Date.now();
    const initialNote = `E2E Edit Initial ${stamp}`;
    const updatedNote = `E2E Edit Updated ${stamp}`;

    // 1. Login as Demo User 1
    await page.goto('/login');
    await page.getByLabel(/email/i).fill(DEMO_USER_EMAIL);
    await page.getByLabel(/^password$/i).fill(DEMO_USER_PASSWORD);
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(
      page.getByRole('heading', { name: /my transactions/i })
    ).toBeVisible();

    // 2. Create initial transaction (120.50 THB)
    await page
      .getByRole('link', { name: /record transaction/i })
      .first()
      .click();
    await expect(
      page.getByRole('heading', { name: /record transaction/i })
    ).toBeVisible();

    const amountInput = page.getByLabel(/amount \(thb\)/i);
    await amountInput.fill('120.50');
    await page.getByLabel(/note/i).fill(initialNote);
    await page.getByRole('button', { name: /save transaction/i }).click();

    await expect(
      page.getByRole('heading', { name: /my transactions/i })
    ).toBeVisible();
    const initialRow = page
      .getByTestId('transaction-row')
      .filter({ hasText: initialNote });
    await expect(initialRow).toBeVisible();
    await expect(initialRow).toContainText('฿120.50');

    // 3. Edit transaction: update amount to 185.75 and note
    await initialRow
      .getByRole('link', { name: new RegExp(`edit transaction ${initialNote}`, 'i') })
      .click();
    await expect(
      page.getByRole('heading', { name: /edit transaction/i })
    ).toBeVisible();

    const editAmountInput = page.getByLabel(/amount \(thb\)/i);
    await expect(editAmountInput).toHaveValue('120.50');
    await editAmountInput.fill('185.75');
    await page.getByLabel(/note/i).fill(updatedNote);
    await page.getByRole('button', { name: /update transaction/i }).click();

    // 4. Verify updated amount persists across reload
    await expect(
      page.getByRole('heading', { name: /my transactions/i })
    ).toBeVisible();
    const updatedRow = page
      .getByTestId('transaction-row')
      .filter({ hasText: updatedNote });
    await expect(updatedRow).toBeVisible();
    await expect(updatedRow).toContainText('฿185.75');

    await page.reload();
    const persistedRow = page
      .getByTestId('transaction-row')
      .filter({ hasText: updatedNote });
    await expect(persistedRow).toBeVisible();
    await expect(persistedRow).toContainText('฿185.75');

    // 5. Delete transaction: test Cancel first, then Confirm Delete
    await persistedRow
      .getByRole('button', { name: new RegExp(`delete transaction ${updatedNote}`, 'i') })
      .click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: /^cancel$/i }).click();
    await expect(page.getByRole('dialog')).not.toBeVisible();
    await expect(persistedRow).toBeVisible();

    await persistedRow
      .getByRole('button', { name: new RegExp(`delete transaction ${updatedNote}`, 'i') })
      .click();
    await page.getByRole('button', { name: /confirm delete/i }).click();
    await expect(persistedRow).toHaveCount(0);

    // 6. Reload and confirm transaction stays permanently deleted
    await page.reload();
    await expect(
      page.getByTestId('transaction-row').filter({ hasText: updatedNote })
    ).toHaveCount(0);
  });
});
