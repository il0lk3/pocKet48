export type Role = 'USER' | 'ADMINISTRATOR';

export type TransactionType = 'INCOME' | 'EXPENSE';

export interface User {
  id: string;
  email: string;
  displayName: string;
  role: Role;
}

export interface AdminUserAccount extends User {
  isActive: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  isActive: boolean;
  createdAt?: string;
}

export interface CreateCategoryInput {
  name: string;
  type: TransactionType;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount?: string | number;
  amountSatang?: number;
  transactionDate: string;
  categoryId: string;
  category?: {
    id: string;
    name: string;
    type?: TransactionType;
    isActive?: boolean;
  };
  note?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateTransactionInput {
  type: TransactionType;
  amount: number;
  categoryId: string;
  transactionDate: string;
  note?: string;
}

export type UpdateTransactionInput = CreateTransactionInput;

export interface CategoryExpenseBreakdown {
  categoryId: string;
  categoryName: string;
  totalSatang: number;
  total: number;
  transactionCount: number;
  budgetSatang?: number | null;
  budget?: number | null;
  remainingSatang?: number | null;
  overBudget?: boolean;
}

export interface MonthlyBudget {
  id: string;
  categoryId: string;
  categoryName: string;
  month: string;
  amount: number;
  amountSatang: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface UpsertBudgetInput {
  categoryId: string;
  month: string;
  amount: number;
}

export interface MonthlySummary {
  month: string;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  totalIncomeSatang: number;
  totalExpenseSatang: number;
  balanceSatang: number;
  expenseByCategory: CategoryExpenseBreakdown[];
  budgets?: MonthlyBudget[];
  expenseCategories?: Array<{ id: string; name: string }>;
}

export interface ApiSuccessResponse<T> {
  data: T;
}

export interface ApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
  } | string;
  message?: string;
}
