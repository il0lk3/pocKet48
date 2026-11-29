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

describe('F-13 (TEST-59): Monthly Budgets & Over-Budget Warning UI', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('TEST-59 (AC-13-01, AC-13-02, AC-13-03): renders over-budget warning badge and validates/saves monthly budget', async () => {
    let savedBudgetAmount = 100000; // 1000.00 THB initially

    fetchMock.mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const method = (init?.method ?? 'GET').toUpperCase();

      if (url.endsWith('/api/auth/me')) {
        return mockJsonResponse(200, { data: demoUser });
      }
      if (url.endsWith('/api/budgets') && method === 'PUT') {
        const body = JSON.parse((init?.body as string) || '{}');
        savedBudgetAmount = Math.round(body.amount * 100);
        return mockJsonResponse(200, {
          data: {
            id: 'b-1',
            categoryId: body.categoryId,
            categoryName: 'Food & Beverage',
            month: body.month,
            amount: body.amount,
            amountSatang: savedBudgetAmount,
          },
        });
      }
      if (url.includes('/api/summary')) {
        const totalExpenseSatang = 125000; // 1250.00 THB
        const overBudget = totalExpenseSatang > savedBudgetAmount;
        return mockJsonResponse(200, {
          data: {
            month: '2026-11',
            totalIncome: 5000,
            totalExpense: 1250,
            balance: 3750,
            totalIncomeSatang: 500000,
            totalExpenseSatang,
            balanceSatang: 375000,
            expenseCategories: [{ id: 'cat-food', name: 'Food & Beverage' }],
            budgets: [
              {
                id: 'b-1',
                categoryId: 'cat-food',
                categoryName: 'Food & Beverage',
                month: '2026-11',
                amount: savedBudgetAmount / 100,
                amountSatang: savedBudgetAmount,
              },
            ],
            expenseByCategory: [
              {
                categoryId: 'cat-food',
                categoryName: 'Food & Beverage',
                totalSatang: totalExpenseSatang,
                total: 1250,
                transactionCount: 2,
                budgetSatang: savedBudgetAmount,
                budget: savedBudgetAmount / 100,
                remainingSatang: savedBudgetAmount - totalExpenseSatang,
                overBudget,
              },
            ],
          },
        });
      }
      return mockJsonResponse(404, { error: { code: 'NOT_FOUND', message: 'Not found' } });
    });

    renderWithRouter(['/summary']);

    // Over-budget badge appears when 1250.00 > 1000.00
    const badge = await screen.findByTestId('over-budget-badge');
    expect(badge.textContent).toContain('Over budget by ฿250.00');

    // Validation error for <= 0 budget (AC-13-03)
    const amountInput = screen.getByLabelText(/Monthly Budget \(THB\)/i);
    fireEvent.change(amountInput, { target: { value: '0' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Budget/i }));

    expect(
      await screen.findByText(/Budget amount must be between 0.01 and 9,999,999.99 THB/i)
    ).toBeTruthy();

    // Save a higher budget (2000.00) -> over-budget warning clears
    fireEvent.change(amountInput, { target: { value: '2000.00' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Budget/i }));

    await waitFor(() => {
      expect(screen.queryByTestId('over-budget-badge')).toBeNull();
      expect(screen.getByText('Within budget')).toBeTruthy();
    });
  });
});
