import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { AmbianceProvider } from '../context/AmbianceContext';
import { getBangkokTodayDateString } from '../pages/TransactionsPage';
import type { Category, Transaction } from '../types/auth';

function renderWithRouter(initialEntries: string[] = ['/transactions/new']) {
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

const categories: Category[] = [
  { id: 'cat-food', name: 'Food & Beverage', type: 'EXPENSE', isActive: true },
  { id: 'cat-salary', name: 'Salary', type: 'INCOME', isActive: true },
];

describe('Lab 7 CR-L7-01 (#112) UI: High-Value Expense Audit Note & Daily Cap Meter (AC-02-08)', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('TEST-72 (AC-02-08): shows live Daily Expense Cap meter and blocks EXPENSE >= 10,000.00 THB with missing/short note before calling API', async () => {
    const today = getBangkokTodayDateString();
    const existingSameDayExpense: Transaction = {
      id: 'tx-same-day',
      type: 'EXPENSE',
      amount: 40000,
      amountSatang: 4000000,
      transactionDate: today,
      categoryId: 'cat-food',
      category: { id: 'cat-food', name: 'Food & Beverage', type: 'EXPENSE' },
      note: 'Existing major purchase',
      createdAt: `${today}T03:00:00.000Z`,
    };

    let postCalled = false;
    fetchMock.mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const method = (init?.method || 'GET').toUpperCase();
      if (url.endsWith('/api/auth/me')) {
        return mockJsonResponse(200, { data: demoUser });
      }
      if (url.endsWith('/api/categories')) {
        return mockJsonResponse(200, { data: categories });
      }
      if (url.endsWith('/api/transactions') && method === 'GET') {
        return mockJsonResponse(200, { data: [existingSameDayExpense] });
      }
      if (url.endsWith('/api/transactions') && method === 'POST') {
        postCalled = true;
        return mockJsonResponse(201, { data: existingSameDayExpense });
      }
      return mockJsonResponse(404, { error: { code: 'NOT_FOUND', message: 'Not found' } });
    });

    const user = userEvent.setup();
    renderWithRouter(['/transactions/new']);

    // Wait for form & Daily Expense Cap meter showing 40,000.00 used / 10,000.00 remaining out of 50,000.00
    await screen.findByText(/Daily Expense Cap/i);
    expect(screen.getByText(/40,000\.00/)).toBeInTheDocument();
    expect(screen.getByText(/10,000\.00/)).toBeInTheDocument();
    expect(screen.getByText(/50,000\.00/)).toBeInTheDocument();

    // Enter high-value expense >= 10,000.00 THB with empty note
    const amountInput = screen.getByLabelText(/Amount \(THB\)/i);
    await user.clear(amountInput);
    await user.type(amountInput, '10000.00');

    // Note label dynamically indicates required audit note
    expect(screen.getByLabelText(/Note.*required/i)).toBeInTheDocument();

    // Attempt submit with empty note -> blocked client-side, zero POST
    await user.click(screen.getByRole('button', { name: /Save Transaction/i }));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/at least 5 characters/i);
    });
    expect(postCalled).toBe(false);
  });

  it('TEST-73 (AC-02-08): surfaces server-side 400 VALIDATION_ERROR daily cap breach cleanly inside role="alert"', async () => {
    const today = getBangkokTodayDateString();
    fetchMock.mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const method = (init?.method || 'GET').toUpperCase();
      if (url.endsWith('/api/auth/me')) {
        return mockJsonResponse(200, { data: demoUser });
      }
      if (url.endsWith('/api/categories')) {
        return mockJsonResponse(200, { data: categories });
      }
      if (url.endsWith('/api/transactions') && method === 'GET') {
        return mockJsonResponse(200, { data: [] });
      }
      if (url.endsWith('/api/transactions') && method === 'POST') {
        return mockJsonResponse(400, {
          error: {
            code: 'VALIDATION_ERROR',
            message: `Daily expense limit of ฿50,000.00 exceeded for ${today}. Remaining allowance: ฿10,000.00.`,
          },
        });
      }
      return mockJsonResponse(404, { error: { code: 'NOT_FOUND', message: 'Not found' } });
    });

    const user = userEvent.setup();
    renderWithRouter(['/transactions/new']);

    await screen.findByLabelText(/Amount \(THB\)/i);
    await user.type(screen.getByLabelText(/Amount \(THB\)/i), '15000.00');
    await user.type(screen.getByLabelText(/Note/i), 'Emergency laptop repair');
    await user.click(screen.getByRole('button', { name: /Save Transaction/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/50,000\.00/);
      expect(screen.getByRole('alert')).toHaveTextContent(/10,000\.00/);
    });
  });
});
