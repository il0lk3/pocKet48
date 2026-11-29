import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { AmbianceProvider } from '../context/AmbianceContext';
import type { Category } from '../types/auth';

function renderWithRouter(initialEntries: string[] = ['/admin/categories']) {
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

const adminUser = {
  id: 'admin-1',
  email: 'admin@pocket48.local',
  displayName: 'System Administrator',
  role: 'ADMINISTRATOR' as const,
};

const initialCategories: Category[] = [
  { id: 'cat-food', name: 'Food & Beverage', type: 'EXPENSE', isActive: true },
  { id: 'cat-old', name: 'Old Travel', type: 'EXPENSE', isActive: false },
];

describe('F-10 (TEST-44): Admin Category Lifecycle UI — Rename & Confirmation-Gated Deactivate (TDD)', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('TEST-44 (AC-10-01, AC-10-02): loads active & inactive categories, renames inline, and deactivates after dialog confirmation', async () => {
    fetchMock
      // 1. /api/auth/me
      .mockResolvedValueOnce(mockJsonResponse(200, { data: adminUser }))
      // 2. GET /api/categories?includeInactive=true
      .mockResolvedValueOnce(mockJsonResponse(200, { data: initialCategories }))
      // 3. PATCH /api/categories/cat-food -> rename
      .mockResolvedValueOnce(
        mockJsonResponse(200, {
          data: {
            id: 'cat-food',
            name: 'Dining & Snacks',
            type: 'EXPENSE',
            isActive: true,
          },
        })
      )
      // 4. PATCH /api/categories/cat-food -> deactivate
      .mockResolvedValueOnce(
        mockJsonResponse(200, {
          data: {
            id: 'cat-food',
            name: 'Dining & Snacks',
            type: 'EXPENSE',
            isActive: false,
          },
        })
      );

    const user = userEvent.setup();
    renderWithRouter(['/admin/categories']);

    expect(await screen.findByText('Food & Beverage')).toBeInTheDocument();
    expect(screen.getByText('Old Travel')).toBeInTheDocument();
    expect(screen.getByText('Inactive')).toBeInTheDocument();

    // Verify includeInactive=true was requested
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/categories?includeInactive=true'),
      expect.any(Object)
    );

    // Rename Food & Beverage -> Dining & Snacks
    await user.click(
      screen.getByRole('button', { name: /rename food & beverage/i })
    );
    const renameInput = screen.getByLabelText(/new category name/i);
    await user.clear(renameInput);
    await user.type(renameInput, 'Dining & Snacks');
    await user.click(screen.getByRole('button', { name: /^save$/i }));

    expect(await screen.findByText('Dining & Snacks')).toBeInTheDocument();

    // Deactivate Dining & Snacks: Cancel first, then Confirm
    await user.click(
      screen.getByRole('button', { name: /deactivate dining & snacks/i })
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^cancel$/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /deactivate dining & snacks/i })
    );
    await user.click(screen.getByRole('button', { name: /confirm deactivate/i }));

    await waitFor(() => {
      const inactiveBadges = screen.getAllByText('Inactive');
      expect(inactiveBadges).toHaveLength(2);
    });
  });
});
