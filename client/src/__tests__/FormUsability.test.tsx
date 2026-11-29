import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { AmbianceProvider } from '../context/AmbianceContext';
import type { Category, Transaction } from '../types/auth';

function renderWithRouter(initialEntries: string[]) {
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

const existingTx: Transaction = {
  id: 'tx-1',
  type: 'EXPENSE',
  amount: 120.5,
  amountSatang: 12050,
  transactionDate: '2026-11-20',
  categoryId: 'cat-food',
  category: { id: 'cat-food', name: 'Food & Beverage', type: 'EXPENSE' },
  note: 'Lunch',
  createdAt: '2026-11-20T05:00:00.000Z',
};

describe('F-12 (TEST-50): Form Usability, Label Association & Accessible Inline Errors (NFR-06)', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('AC-12-01 & AC-12-02 (Login): locates inputs by label and exposes aria-invalid + aria-describedby on errors', async () => {
    fetchMock.mockResolvedValueOnce(
      mockJsonResponse(401, { error: { code: 'UNAUTHORIZED', message: 'Not logged in' } })
    );

    const user = userEvent.setup();
    renderWithRouter(['/login']);

    const emailInput = await screen.findByLabelText(/^email$/i);
    const passwordInput = screen.getByLabelText(/^password$/i);
    expect(emailInput).toBeInTheDocument();
    expect(passwordInput).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(emailInput).toHaveAttribute('aria-invalid', 'true');
    expect(emailInput).toHaveAttribute('aria-describedby', 'email-error');
    expect(passwordInput).toHaveAttribute('aria-invalid', 'true');
    expect(passwordInput).toHaveAttribute('aria-describedby', 'password-error');
    expect(screen.getByText('Email is required.')).toHaveAttribute('role', 'alert');
    expect(screen.getByText('Password is required.')).toHaveAttribute('role', 'alert');
  });

  it('AC-12-01 & AC-12-02 (Record & Edit Transaction): locates all inputs by label and sets aria-invalid + aria-describedby on invalid amount', async () => {
    fetchMock
      .mockResolvedValueOnce(mockJsonResponse(200, { data: demoUser }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: activeCategories }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: [existingTx] }));

    const user = userEvent.setup();
    renderWithRouter(['/transactions/new']);

    expect(await screen.findByLabelText(/^type$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^category$/i)).toBeInTheDocument();
    const amountInput = screen.getByLabelText(/amount \(thb\)/i);
    expect(screen.getByLabelText(/transaction date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/note/i)).toBeInTheDocument();

    await user.type(amountInput, '0');
    await user.click(screen.getByRole('button', { name: /save transaction/i }));

    expect(amountInput).toHaveAttribute('aria-invalid', 'true');
    expect(amountInput).toHaveAttribute('aria-describedby', 'amount-error');
    const amountErr = document.getElementById('amount-error');
    expect(amountErr).not.toBeNull();
    expect(amountErr).toHaveAttribute('aria-live', 'polite');
  });

  it('AC-12-01 & AC-12-02 (Edit Transaction): locates all inputs by label and sets aria-invalid + aria-describedby on invalid amount', async () => {
    fetchMock
      .mockResolvedValueOnce(mockJsonResponse(200, { data: demoUser }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: activeCategories }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: existingTx }));

    const user = userEvent.setup();
    renderWithRouter(['/transactions/tx-1/edit']);

    const amountInput = await screen.findByLabelText(/amount \(thb\)/i);
    expect(screen.getByLabelText(/^type$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^category$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/transaction date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/note/i)).toBeInTheDocument();

    await user.clear(amountInput);
    await user.type(amountInput, '-5');
    await user.click(screen.getByRole('button', { name: /update transaction/i }));

    expect(amountInput).toHaveAttribute('aria-invalid', 'true');
    expect(amountInput).toHaveAttribute('aria-describedby', 'amount-error');
  });

  it('AC-12-01 & AC-12-02 (Admin Categories): locates inputs by label and sets aria-invalid + aria-describedby on empty category name', async () => {
    fetchMock
      .mockResolvedValueOnce(mockJsonResponse(200, { data: demoAdmin }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: activeCategories }));

    const user = userEvent.setup();
    renderWithRouter(['/admin/categories']);

    const catNameInput = await screen.findByLabelText(/category name/i);
    expect(screen.getByLabelText(/category type/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /create category/i }));

    expect(catNameInput).toHaveAttribute('aria-invalid', 'true');
    expect(catNameInput).toHaveAttribute('aria-describedby', 'category-name-error');
  });
});
