import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { AmbianceProvider } from '../context/AmbianceContext';
import type { Category, Transaction } from '../types/auth';

function renderWithRouter(initialEntries: string[] = ['/transactions']) {
  return render(
    <AuthProvider>
      <AmbianceProvider>
        <MemoryRouter
          initialEntries={initialEntries}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <AppRoutes />
        </MemoryRouter>
      </AmbianceProvider>
    </AuthProvider>
  );
}

function mockJsonResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers({ 'content-type': 'application/json' }),
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as Response;
}

const demoUser = {
  id: 'u-1',
  email: 'user1@pocket48.local',
  displayName: 'Demo User 1',
  role: 'USER' as const,
};

const activeCategories: Category[] = [
  { id: 'cat-food', name: 'Food & Beverage', type: 'EXPENSE', isActive: true },
  { id: 'cat-transport', name: 'Transportation', type: 'EXPENSE', isActive: true },
  { id: 'cat-salary', name: 'Salary', type: 'INCOME', isActive: true },
];

const existingTx: Transaction = {
  id: 'tx-edit-1',
  type: 'EXPENSE',
  amount: 120.5,
  amountSatang: 12050,
  transactionDate: '2026-11-20',
  categoryId: 'cat-food',
  category: { id: 'cat-food', name: 'Food & Beverage', type: 'EXPENSE' },
  note: 'Original lunch',
  createdAt: '2026-11-20T05:00:00.000Z',
};

describe('F-07b (TEST-27): Manage a Transaction UI — Edit Form & Delete Confirmation (TDD)', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('TEST-27a (AC-07-02): opens pre-filled edit form, displays server validation errors, submits PUT update, and refreshes list', async () => {
    const updatedTx: Transaction = {
      ...existingTx,
      amount: 185.75,
      amountSatang: 18575,
      categoryId: 'cat-transport',
      category: { id: 'cat-transport', name: 'Transportation', type: 'EXPENSE' },
      note: 'Updated taxi fare',
    };

    fetchMock
      // 1. /api/auth/me
      .mockResolvedValueOnce(mockJsonResponse(200, { data: demoUser }))
      // 2. Initial /transactions load: categories + transactions
      .mockResolvedValueOnce(mockJsonResponse(200, { data: activeCategories }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: [existingTx] }))
      // 3. /transactions/tx-edit-1/edit load: categories + GET /api/transactions/tx-edit-1
      .mockResolvedValueOnce(mockJsonResponse(200, { data: activeCategories }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: existingTx }))
      // 4. First PUT returns server 400 error
      .mockResolvedValueOnce(
        mockJsonResponse(400, {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Transaction date cannot be in the future.',
          },
        })
      )
      // 5. Second PUT succeeds (200)
      .mockResolvedValueOnce(mockJsonResponse(200, { data: updatedTx }))
      // 6. Navigate back to /transactions reload: categories + transactions
      .mockResolvedValueOnce(mockJsonResponse(200, { data: activeCategories }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: [updatedTx] }));

    const user = userEvent.setup();
    renderWithRouter(['/transactions']);

    // Click Edit button on the row
    const editLink = await screen.findByRole('link', {
      name: /edit transaction original lunch/i,
    });
    await user.click(editLink);

    // Edit form is pre-filled with existing values
    expect(
      await screen.findByRole('heading', { name: /edit transaction/i })
    ).toBeInTheDocument();

    const amountInput = screen.getByLabelText(/amount \(thb\)/i) as HTMLInputElement;
    const categorySelect = screen.getByLabelText(/^category$/i) as HTMLSelectElement;
    const noteInput = screen.getByLabelText(/note/i) as HTMLTextAreaElement;

    await waitFor(() => {
      expect(amountInput.value).toBe('120.50');
    });
    expect(categorySelect.value).toBe('cat-food');
    expect(noteInput.value).toBe('Original lunch');

    // Modify values
    await user.selectOptions(categorySelect, 'cat-transport');
    await user.clear(amountInput);
    await user.type(amountInput, '185.75');
    await user.clear(noteInput);
    await user.type(noteInput, 'Updated taxi fare');

    // First submit triggers server 400 error — error must be shown and inputs preserved
    await user.click(screen.getByRole('button', { name: /update transaction/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /cannot be in the future/i
    );
    expect(amountInput.value).toBe('185.75');

    // Second submit succeeds via PUT /api/transactions/tx-edit-1
    await user.click(screen.getByRole('button', { name: /update transaction/i }));

    await waitFor(() => {
      const updatedRow = screen.getByTestId('transaction-row');
      expect(updatedRow).toHaveTextContent('฿185.75');
      expect(updatedRow).toHaveTextContent('Updated taxi fare');
      expect(updatedRow).toHaveTextContent('Transportation');
    });

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/transactions/tx-edit-1'),
      expect.objectContaining({
        method: 'PUT',
        credentials: 'include',
        body: JSON.stringify({
          type: 'EXPENSE',
          amount: 185.75,
          categoryId: 'cat-transport',
          transactionDate: '2026-11-20',
          note: 'Updated taxi fare',
        }),
      })
    );
  });

  it('TEST-27b (AC-07-05): delete opens confirmation dialog, Cancel sends no DELETE, and Confirm deletes row and updates totals', async () => {
    fetchMock
      .mockResolvedValueOnce(mockJsonResponse(200, { data: demoUser }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: activeCategories }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: [existingTx] }))
      .mockResolvedValueOnce(
        mockJsonResponse(200, { data: { id: 'tx-edit-1', deleted: true } })
      );

    const user = userEvent.setup();
    renderWithRouter(['/transactions']);

    const deleteBtn = await screen.findByRole('button', {
      name: /delete transaction original lunch/i,
    });
    await user.click(deleteBtn);

    // Confirmation dialog appears; clicking Cancel must not call DELETE
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /cancel/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(3);

    // Click Delete again -> Confirm Delete
    await user.click(deleteBtn);
    await user.click(screen.getByRole('button', { name: /confirm delete/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('/api/transactions/tx-edit-1'),
        expect.objectContaining({
          method: 'DELETE',
          credentials: 'include',
        })
      );
    });

    expect(
      await screen.findByText(/no transactions recorded yet/i)
    ).toBeInTheDocument();
  });

  it('TEST-27c (D-07): preserves historical deactivated category option labeled (Inactive) when editing', async () => {
    const legacyTx: Transaction = {
      id: 'tx-legacy',
      type: 'EXPENSE',
      amount: 99.0,
      amountSatang: 9900,
      transactionDate: '2026-11-15',
      categoryId: 'cat-old',
      category: {
        id: 'cat-old',
        name: 'Legacy Expense',
        type: 'EXPENSE',
      },
      note: 'Legacy item',
    };

    fetchMock
      .mockResolvedValueOnce(mockJsonResponse(200, { data: demoUser }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: activeCategories }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: legacyTx }));

    renderWithRouter(['/transactions/tx-legacy/edit']);

    expect(
      await screen.findByRole('heading', { name: /edit transaction/i })
    ).toBeInTheDocument();
    expect(
      await screen.findByRole('option', { name: /legacy expense \(inactive\)/i })
    ).toBeInTheDocument();
  });

  it('shows Not Found message when editing a nonexistent or unauthorized transaction ID (404)', async () => {
    fetchMock
      .mockResolvedValueOnce(mockJsonResponse(200, { data: demoUser }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: activeCategories }))
      .mockResolvedValueOnce(
        mockJsonResponse(404, {
          error: { code: 'NOT_FOUND', message: 'Transaction not found' },
        })
      );

    renderWithRouter(['/transactions/nonexistent-id/edit']);

    expect(
      await screen.findByText(/transaction not found/i)
    ).toBeInTheDocument();
  });
});
