import { render, screen } from '@testing-library/react';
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
];

const novTx: Transaction = {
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

describe('F-14 (TEST-63 UI): Export CSV control on /transactions', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('TEST-63 UI (AC-14-04): renders accessible Export CSV link pointing to /api/transactions/export.csv and preserves active filters', async () => {
    fetchMock
      .mockResolvedValueOnce(mockJsonResponse(200, { data: demoUser }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: activeCategories }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: [novTx] }))
      .mockResolvedValueOnce(mockJsonResponse(200, { data: [novTx] }));

    const user = userEvent.setup();
    renderWithRouter(['/transactions']);

    const exportLink = await screen.findByRole('link', { name: /export csv/i });
    expect(exportLink).toHaveAttribute(
      'href',
      expect.stringContaining('/api/transactions/export.csv')
    );

    await user.selectOptions(await screen.findByLabelText(/^type$/i), 'EXPENSE');

    expect(screen.getByRole('link', { name: /export csv/i })).toHaveAttribute(
      'href',
      expect.stringContaining('/api/transactions/export.csv?type=EXPENSE')
    );
  });
});
