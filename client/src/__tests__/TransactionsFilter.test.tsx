import { fireEvent, render, screen, waitFor } from '@testing-library/react';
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
  { id: 'cat-salary', name: 'Salary', type: 'INCOME', isActive: true },
];

const novFoodTx: Transaction = {
  id: 'tx-1',
  type: 'EXPENSE',
  amount: 120.5,
  amountSatang: 12050,
  transactionDate: '2026-11-20',
  categoryId: 'cat-food',
  category: { id: 'cat-food', name: 'Food & Beverage', type: 'EXPENSE' },
  note: 'Team lunch',
  createdAt: '2026-11-20T05:00:00.000Z',
};

const novSalaryTx: Transaction = {
  id: 'tx-2',
  type: 'INCOME',
  amount: 5000,
  amountSatang: 500000,
  transactionDate: '2026-11-15',
  categoryId: 'cat-salary',
  category: { id: 'cat-salary', name: 'Salary', type: 'INCOME' },
  note: 'Monthly salary',
  createdAt: '2026-11-15T05:00:00.000Z',
};

describe('F-08 (TEST-34 UI): Filter Transactions UI — Month, Type, Category & Empty Filter State (TDD)', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('TEST-34 UI (AC-08-01..AC-08-06): filters by month, type, category, shows empty-filter state, and clears filters', async () => {
    fetchMock
      // 1. /api/auth/me
      .mockResolvedValueOnce(mockJsonResponse(200, { data: demoUser }))
      // 2. Initial /transactions load: categories + transactions
      .mockResolvedValueOnce(mockJsonResponse(200, { data: activeCategories }))
      .mockResolvedValueOnce(
        mockJsonResponse(200, { data: [novFoodTx, novSalaryTx] })
      )
      // 3. Filter by type=EXPENSE
      .mockResolvedValueOnce(mockJsonResponse(200, { data: [novFoodTx] }))
      // 4. Filter by categoryId=cat-food
      .mockResolvedValueOnce(mockJsonResponse(200, { data: [novFoodTx] }))
      // 5. Filter by month=2020-01 -> empty []
      .mockResolvedValueOnce(mockJsonResponse(200, { data: [] }))
      // 6. Clear Filters -> reloads unfiltered list
      .mockResolvedValueOnce(
        mockJsonResponse(200, { data: [novFoodTx, novSalaryTx] })
      );

    const user = userEvent.setup();
    renderWithRouter(['/transactions']);

    expect(await screen.findByText('Team lunch')).toBeInTheDocument();
    expect(screen.getByText('Monthly salary')).toBeInTheDocument();

    // Filter controls present with accessible labels
    const monthInput = screen.getByLabelText(/^month$/i);
    const typeSelect = screen.getByLabelText(/^type$/i);
    const categorySelect = screen.getByLabelText(/^category$/i);
    expect(categorySelect).toBeInTheDocument();

    // Select Type = EXPENSE
    await user.selectOptions(typeSelect, 'EXPENSE');

    await waitFor(() => {
      expect(screen.queryByText('Monthly salary')).not.toBeInTheDocument();
      expect(screen.getByText('Team lunch')).toBeInTheDocument();
    });

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/transactions?type=EXPENSE'),
      expect.any(Object)
    );

    // Select Category = Food & Beverage
    await user.selectOptions(categorySelect, 'cat-food');
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('categoryId=cat-food'),
        expect.any(Object)
      );
    });

    // Set Month = 2020-01 -> empty-filter state
    fireEvent.change(monthInput, { target: { value: '2020-01' } });

    expect(
      await screen.findByText(/no transactions match the selected filters/i)
    ).toBeInTheDocument();

    // Click Clear Filters -> restores full list
    const clearBtn = screen.getAllByRole('button', { name: /clear filters/i })[0];
    await user.click(clearBtn);

    await waitFor(() => {
      expect(screen.getByText('Monthly salary')).toBeInTheDocument();
      expect(screen.getByText('Team lunch')).toBeInTheDocument();
    });
  });
});
