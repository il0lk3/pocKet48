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

const demoAdmin = {
  id: 'admin-1',
  email: 'admin@pocket48.local',
  displayName: 'System Administrator',
  role: 'ADMINISTRATOR' as const,
};

const activeCategories: Category[] = [
  { id: 'cat-food', name: 'Food & Beverage', type: 'EXPENSE', isActive: true },
  { id: 'cat-salary', name: 'Salary', type: 'INCOME', isActive: true },
];

describe('Lab 6 Frontend Defect Fixes (DEF-02 #90, DEF-03 #91, DEF-04 #92)', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('DEF-02 (#90): resets /transactions/new form values and validation errors after Cancel and after Submit', async () => {
    const createdTx: Transaction = {
      id: 'tx-created-1',
      type: 'EXPENSE',
      amount: 50,
      amountSatang: 5000,
      transactionDate: '2026-11-29',
      categoryId: 'cat-food',
      category: { id: 'cat-food', name: 'Food & Beverage', type: 'EXPENSE' },
      note: 'Valid lunch',
      createdAt: '2026-11-29T05:00:00.000Z',
    };

    fetchMock
      // /api/auth/me
      .mockResolvedValueOnce(mockJsonResponse(200, { data: demoUser }))
      // Initial /transactions load
      .mockResolvedValueOnce(mockJsonResponse(200, { data: activeCategories }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: [] }))
      // /transactions/new load 1
      .mockResolvedValueOnce(mockJsonResponse(200, { data: activeCategories }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: [] }))
      // Back to /transactions after Cancel
      .mockResolvedValueOnce(mockJsonResponse(200, { data: activeCategories }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: [] }))
      // /transactions/new load 2 (after Cancel)
      .mockResolvedValueOnce(mockJsonResponse(200, { data: activeCategories }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: [] }))
      // POST /api/transactions (valid submit)
      .mockResolvedValueOnce(mockJsonResponse(201, { data: createdTx }))
      // Back to /transactions after Submit
      .mockResolvedValueOnce(mockJsonResponse(200, { data: activeCategories }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: [createdTx] }))
      // /transactions/new load 3 (after Submit)
      .mockResolvedValueOnce(mockJsonResponse(200, { data: activeCategories }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: [createdTx] }));

    const user = userEvent.setup();
    renderWithRouter(['/transactions']);

    // Navigate to /transactions/new
    const recordLink1 = (
      await screen.findAllByRole('link', { name: /record transaction/i })
    )[0];
    await user.click(recordLink1);

    // Enter invalid amount & note under INCOME
    await user.selectOptions(screen.getByLabelText(/^type$/i), 'INCOME');
    await user.type(screen.getByLabelText(/amount \(thb\)/i), '-50');
    await user.type(screen.getByLabelText(/note/i), 'UAT stale form test');
    await user.click(screen.getByRole('button', { name: /save transaction/i }));

    expect(
      (await screen.findAllByText(/amount must be greater than 0/i)).length
    ).toBeGreaterThan(0);

    // Click Cancel -> return to /transactions -> open Record Transaction again
    await user.click(screen.getByRole('link', { name: /^cancel$/i }));
    const recordLink2 = (
      await screen.findAllByRole('link', { name: /record transaction/i })
    )[0];
    await user.click(recordLink2);

    // Form must be completely reset
    await waitFor(() => {
      expect(screen.getByLabelText(/^type$/i)).toHaveValue('EXPENSE');
      expect(screen.getByLabelText(/amount \(thb\)/i)).toHaveValue('');
      expect(screen.getByLabelText(/note/i)).toHaveValue('');
      expect(
        screen.queryByText(/amount must be greater than 0/i)
      ).not.toBeInTheDocument();
    });

    // Submit a valid transaction
    await user.type(screen.getByLabelText(/amount \(thb\)/i), '50');
    await user.type(screen.getByLabelText(/note/i), 'Valid lunch');
    await user.click(screen.getByRole('button', { name: /save transaction/i }));

    // Reopen /transactions/new -> must be reset again
    const recordLink3 = await screen.findByRole('link', {
      name: /record transaction/i,
    });
    await user.click(recordLink3);

    await waitFor(() => {
      expect(screen.getByLabelText(/amount \(thb\)/i)).toHaveValue('');
      expect(screen.getByLabelText(/note/i)).toHaveValue('');
    });
  });

  it('DEF-03 (#91): formats negative Net Balance as -฿100.00 instead of ฿-100.00', async () => {
    const expenseTx: Transaction = {
      id: 'tx-exp-1',
      type: 'EXPENSE',
      amount: 100,
      amountSatang: 10000,
      transactionDate: '2026-11-29',
      categoryId: 'cat-food',
      category: { id: 'cat-food', name: 'Food & Beverage', type: 'EXPENSE' },
      note: 'Overspend',
      createdAt: '2026-11-29T05:00:00.000Z',
    };

    fetchMock
      .mockResolvedValueOnce(mockJsonResponse(200, { data: demoUser }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: activeCategories }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: [expenseTx] }));

    renderWithRouter(['/transactions']);

    expect(await screen.findByText('-฿100.00')).toBeInTheDocument();
    expect(screen.queryByText('฿-100.00')).not.toBeInTheDocument();
  });

  it('DEF-04 (#92): hides native <select id="category-type"> with form-select-hidden on /admin/categories', async () => {
    fetchMock
      .mockResolvedValueOnce(mockJsonResponse(200, { data: demoAdmin }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: activeCategories }));

    renderWithRouter(['/admin/categories']);

    const categoryTypeSelect = await screen.findByLabelText(/category type/i);
    expect(categoryTypeSelect).toHaveClass('form-select-hidden');
  });
});
