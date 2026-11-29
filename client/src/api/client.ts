import type {
  AdminUserAccount,
  ApiErrorPayload,
  Category,
  CreateCategoryInput,
  CreateTransactionInput,
  MonthlyBudget,
  MonthlySummary,
  Transaction,
  TransactionType,
  UpdateTransactionInput,
  UpsertBudgetInput,
  User,
} from '../types/auth';

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_URL ?? '';
  return raw.replace(/\/+$/, '');
}

function unwrapData<T>(payload: unknown): T {
  if (
    payload !== null &&
    typeof payload === 'object' &&
    'data' in payload &&
    (payload as { data: unknown }).data !== undefined
  ) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

function extractErrorMessage(
  payload: ApiErrorPayload | null,
  fallback: string
): { code: string; message: string } {
  if (!payload || typeof payload !== 'object') {
    return { code: 'API_ERROR', message: fallback };
  }
  if (typeof payload.error === 'object' && payload.error !== null) {
    return {
      code: payload.error.code || 'API_ERROR',
      message: payload.error.message || fallback,
    };
  }
  if (typeof payload.error === 'string') {
    return { code: 'API_ERROR', message: payload.error };
  }
  if (typeof payload.message === 'string') {
    return { code: 'API_ERROR', message: payload.message };
  }
  return { code: 'API_ERROR', message: fallback };
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const url = `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;

  const headers = new Headers(options.headers);
  if (options.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('Accept', 'application/json');

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (!response) {
    throw new ApiError(500, 'NETWORK_ERROR', 'No response received from server');
  }

  let parsedBody: unknown = null;
  const contentType = response.headers?.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      parsedBody = await response.json();
    } catch {
      parsedBody = null;
    }
  } else if (typeof response.text === 'function') {
    const text = await response.text();
    if (text) {
      try {
        parsedBody = JSON.parse(text);
      } catch {
        parsedBody = { message: text };
      }
    }
  }

  if (!response.ok) {
    const fallback =
      response.status === 401
        ? 'Invalid email or password'
        : `Request failed with status ${response.status}`;
    const { code, message } = extractErrorMessage(
      parsedBody as ApiErrorPayload | null,
      fallback
    );
    throw new ApiError(response.status, code, message);
  }

  return unwrapData<T>(parsedBody);
}

export const authApi = {
  async login(email: string, password: string): Promise<User> {
    return apiRequest<User>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  async getMe(): Promise<User> {
    return apiRequest<User>('/api/auth/me', {
      method: 'GET',
    });
  },

  async logout(): Promise<void> {
    await apiRequest<{ message?: string }>('/api/auth/logout', {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },
};

export const categoriesApi = {
  async list(options?: { includeInactive?: boolean }): Promise<Category[]> {
    const path = options?.includeInactive
      ? '/api/categories?includeInactive=true'
      : '/api/categories';
    const result = await apiRequest<Category[]>(path, {
      method: 'GET',
    });
    return Array.isArray(result) ? result : [];
  },

  async create(input: CreateCategoryInput): Promise<Category> {
    return apiRequest<Category>('/api/categories', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async update(
    id: string,
    input: { name?: string; isActive?: boolean }
  ): Promise<Category> {
    return apiRequest<Category>(`/api/categories/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  },
};

export interface TransactionFilterParams {
  month?: string;
  type?: TransactionType;
  categoryId?: string;
}

export const transactionsApi = {
  getExportCsvUrl(filters?: TransactionFilterParams): string {
    const baseUrl = getApiBaseUrl();
    const params = new URLSearchParams();
    if (filters?.month) params.set('month', filters.month);
    if (filters?.type) params.set('type', filters.type);
    if (filters?.categoryId) params.set('categoryId', filters.categoryId);
    const qs = params.toString();
    const path = qs
      ? `/api/transactions/export.csv?${qs}`
      : '/api/transactions/export.csv';
    return `${baseUrl}${path}`;
  },

  async list(filters?: TransactionFilterParams): Promise<Transaction[]> {
    const params = new URLSearchParams();
    if (filters?.month) params.set('month', filters.month);
    if (filters?.type) params.set('type', filters.type);
    if (filters?.categoryId) params.set('categoryId', filters.categoryId);
    const qs = params.toString();
    const path = qs ? `/api/transactions?${qs}` : '/api/transactions';
    const result = await apiRequest<Transaction[]>(path, {
      method: 'GET',
    });
    return Array.isArray(result) ? result : [];
  },

  async getById(id: string): Promise<Transaction> {
    return apiRequest<Transaction>(`/api/transactions/${id}`, {
      method: 'GET',
    });
  },

  async create(input: CreateTransactionInput): Promise<Transaction> {
    return apiRequest<Transaction>('/api/transactions', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async update(id: string, input: UpdateTransactionInput): Promise<Transaction> {
    return apiRequest<Transaction>(`/api/transactions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  },

  async remove(id: string): Promise<{ id: string; deleted: boolean }> {
    return apiRequest<{ id: string; deleted: boolean }>(
      `/api/transactions/${id}`,
      {
        method: 'DELETE',
      }
    );
  },
};

export const adminUsersApi = {
  async list(): Promise<AdminUserAccount[]> {
    const result = await apiRequest<AdminUserAccount[]>('/api/admin/users', {
      method: 'GET',
    });
    return Array.isArray(result) ? result : [];
  },

  async updateStatus(id: string, isActive: boolean): Promise<AdminUserAccount> {
    return apiRequest<AdminUserAccount>(`/api/admin/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
  },
};

export const summaryApi = {
  async getByMonth(month: string): Promise<MonthlySummary> {
    return apiRequest<MonthlySummary>(
      `/api/summary?month=${encodeURIComponent(month)}`,
      {
        method: 'GET',
      }
    );
  },
};

export const budgetsApi = {
  async listByMonth(month: string): Promise<MonthlyBudget[]> {
    const result = await apiRequest<MonthlyBudget[]>(
      `/api/budgets?month=${encodeURIComponent(month)}`,
      {
        method: 'GET',
      }
    );
    return Array.isArray(result) ? result : [];
  },

  async upsert(input: UpsertBudgetInput): Promise<MonthlyBudget> {
    return apiRequest<MonthlyBudget>('/api/budgets', {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  },

  async remove(id: string): Promise<{ id: string; deleted: boolean }> {
    return apiRequest<{ id: string; deleted: boolean }>(`/api/budgets/${id}`, {
      method: 'DELETE',
    });
  },
};
