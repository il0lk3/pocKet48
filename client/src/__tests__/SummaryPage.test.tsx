import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { AmbianceProvider } from '../context/AmbianceContext';

function renderWithRouter(initialEntries: string[] = ['/summary']) {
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

describe('F-09b (TEST-40): Monthly Summary UI — Totals, Category Breakdown & Month Picker (TDD)', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('TEST-40a (AC-09-01, AC-09-03 / NFR-07): displays exact totals (including 0.10 + 0.20 = 0.30) and per-category breakdown', async () => {
    const novSummary = {
      month: '2026-11',
      totalIncome: 1.0,
      totalExpense: 0.3,
      balance: 0.7,
      totalIncomeSatang: 100,
      totalExpenseSatang: 30,
      balanceSatang: 70,
      expenseByCategory: [
        {
          categoryId: 'cat-food',
          categoryName: 'Food & Beverage',
          totalSatang: 20,
          total: 0.2,
          transactionCount: 1,
        },
        {
          categoryId: 'cat-transport',
          categoryName: 'Transportation',
          totalSatang: 10,
          total: 0.1,
          transactionCount: 1,
        },
      ],
    };

    fetchMock
      .mockResolvedValueOnce(mockJsonResponse(200, { data: demoUser }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: novSummary }));

    renderWithRouter(['/summary']);

    expect(
      await screen.findByRole('heading', { name: /monthly summary/i })
    ).toBeInTheDocument();

    expect(await screen.findByTestId('summary-total-income')).toHaveTextContent(
      '฿1.00'
    );
    expect(screen.getByTestId('summary-total-expense')).toHaveTextContent(
      '฿0.30'
    );
    expect(screen.getByTestId('summary-net-balance')).toHaveTextContent(
      '+฿0.70'
    );

    const rows = await screen.findAllByTestId('summary-category-row');
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent('Food & Beverage');
    expect(rows[0]).toHaveTextContent('฿0.20');
    expect(rows[0]).toHaveTextContent('66.7%');
    expect(rows[1]).toHaveTextContent('Transportation');
    expect(rows[1]).toHaveTextContent('฿0.10');
    expect(rows[1]).toHaveTextContent('33.3%');
  });

  it('TEST-40b (AC-09-01, AC-09-05): changing the Month picker reloads /api/summary?month=... and renders empty month cleanly', async () => {
    const initialSummary = {
      month: '2026-11',
      totalIncome: 5000,
      totalExpense: 120.5,
      balance: 4879.5,
      totalIncomeSatang: 500000,
      totalExpenseSatang: 12050,
      balanceSatang: 487950,
      expenseByCategory: [
        {
          categoryId: 'cat-food',
          categoryName: 'Food & Beverage',
          totalSatang: 12050,
          total: 120.5,
          transactionCount: 1,
        },
      ],
    };

    const emptySummary = {
      month: '2026-09',
      totalIncome: 0,
      totalExpense: 0,
      balance: 0,
      totalIncomeSatang: 0,
      totalExpenseSatang: 0,
      balanceSatang: 0,
      expenseByCategory: [],
    };

    fetchMock
      .mockResolvedValueOnce(mockJsonResponse(200, { data: demoUser }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: initialSummary }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: emptySummary }));

    renderWithRouter(['/summary']);

    expect(await screen.findByTestId('summary-total-income')).toHaveTextContent(
      '฿5000.00'
    );

    const monthInput = screen.getByLabelText(/^month$/i) as HTMLInputElement;
    fireEvent.change(monthInput, { target: { value: '2026-09' } });

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('/api/summary?month=2026-09'),
        expect.objectContaining({
          method: 'GET',
          credentials: 'include',
        })
      );
    });

    await waitFor(() => {
      expect(screen.getByTestId('summary-total-income')).toHaveTextContent(
        '฿0.00'
      );
      expect(screen.getByTestId('summary-total-expense')).toHaveTextContent(
        '฿0.00'
      );
      expect(screen.getByTestId('summary-net-balance')).toHaveTextContent(
        '฿0.00'
      );
    });
    expect(
      screen.getByText(/no expenses recorded for this month/i)
    ).toBeInTheDocument();
  });

  it('TEST-40c (AC-09-04 / BR-07): blocks ADMINISTRATOR from /summary with 403 Access Denied screen', async () => {
    fetchMock.mockResolvedValueOnce(
      mockJsonResponse(200, { data: demoAdmin })
    );

    renderWithRouter(['/summary']);

    expect(await screen.findByText(/403/i)).toBeInTheDocument();
    expect(screen.getByText(/access denied/i)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1); // Only /api/auth/me; no /api/summary call
  });
});
