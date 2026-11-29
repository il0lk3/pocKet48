import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError, budgetsApi, summaryApi } from '../api/client';
import { AppShell } from '../components/AppShell';
import {
  BalanceIcon,
  CalendarIcon,
  PlusIcon,
  SakuraIcon,
  SparkleIcon,
  TrendingDownIcon,
  TrendingUpIcon,
} from '../components/Icons';
import type { MonthlyBudget, MonthlySummary } from '../types/auth';

export function getBangkokCurrentMonthString(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(new Date());
  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = parts.find((p) => p.type === 'month')?.value ?? '11';
  return `${year}-${month}`;
}

/**
 * Formats integer satang to exact 2-decimal THB without floating-point arithmetic (NFR-07).
 */
export function formatSatangExact(satang: number): string {
  const truncated = Math.trunc(satang);
  const abs = Math.abs(truncated);
  const baht = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, '0');
  return `${truncated < 0 ? '-' : ''}${baht}.${frac}`;
}

export function formatSignedBalance(balanceSatang: number): string {
  const truncated = Math.trunc(balanceSatang);
  if (truncated > 0) {
    return `+฿${formatSatangExact(truncated)}`;
  }
  if (truncated < 0) {
    return `-฿${formatSatangExact(Math.abs(truncated))}`;
  }
  return '฿0.00';
}

export const SummaryPage: React.FC = () => {
  const [month, setMonth] = useState<string>(() =>
    getBangkokCurrentMonthString()
  );
  const [summary, setSummary] = useState<MonthlySummary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [expenseCategories, setExpenseCategories] = useState<
    Array<{ id: string; name: string }>
  >([]);
  const [budgets, setBudgets] = useState<MonthlyBudget[]>([]);
  const [budgetCategoryId, setBudgetCategoryId] = useState<string>('');
  const [budgetAmountInput, setBudgetAmountInput] = useState<string>('');
  const [budgetError, setBudgetError] = useState<string | null>(null);
  const [budgetStatus, setBudgetStatus] = useState<string | null>(null);
  const [isSavingBudget, setIsSavingBudget] = useState<boolean>(false);

  const loadSummary = useCallback(async (targetMonth: string) => {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(targetMonth)) {
      return;
    }
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await summaryApi.getByMonth(targetMonth);
      setSummary(data);
      setBudgets(Array.isArray(data.budgets) ? data.budgets : []);
      const cats = Array.isArray(data.expenseCategories)
        ? data.expenseCategories
        : [];
      setExpenseCategories(cats);
      setBudgetCategoryId((prev) => prev || cats[0]?.id || '');
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Unable to load monthly summary.';
      setLoadError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSummary(month);
  }, [month, loadSummary]);

  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    setBudgetError(null);
    setBudgetStatus(null);

    if (!budgetCategoryId) {
      setBudgetError('Please select an expense category.');
      return;
    }

    const trimmed = budgetAmountInput.trim();
    if (!trimmed) {
      setBudgetError('Budget amount is required.');
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
      setBudgetError(
        'Budget amount must be a positive number with at most 2 decimal places.'
      );
      return;
    }

    const numericAmount = Number(trimmed);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > 9999999.99) {
      setBudgetError('Budget amount must be between 0.01 and 9,999,999.99 THB.');
      return;
    }

    setIsSavingBudget(true);
    try {
      await budgetsApi.upsert({
        categoryId: budgetCategoryId,
        month,
        amount: numericAmount,
      });
      setBudgetAmountInput('');
      setBudgetStatus('Monthly budget saved.');
      await loadSummary(month);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Unable to save monthly budget.';
      setBudgetError(message);
    } finally {
      setIsSavingBudget(false);
    }
  };

  const handleDeleteBudget = async (id: string) => {
    setBudgetError(null);
    setBudgetStatus(null);
    try {
      await budgetsApi.remove(id);
      setBudgetStatus('Monthly budget removed.');
      await loadSummary(month);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Unable to remove monthly budget.';
      setBudgetError(message);
    }
  };

  const totalIncomeSatang = summary?.totalIncomeSatang ?? 0;
  const totalExpenseSatang = summary?.totalExpenseSatang ?? 0;
  const balanceSatang = summary?.balanceSatang ?? 0;

  return (
    <AppShell>
      <section className="page-section" aria-labelledby="summary-heading">
        <div className="page-header">
          <div>
            <div className="header-tag">
              <SparkleIcon size={12} className="header-tag-icon" />
              <span className="idol-tag-text">Monthly Overview</span>
            </div>
            <h1 id="summary-heading" className="page-title">
              Monthly Summary
            </h1>
            <p className="page-subtitle">
              Exact satang totals, derived net balance, and expense breakdown by
              category for your selected month (Asia/Bangkok).
            </p>
          </div>

          <div className="summary-month-bar">
            <label htmlFor="summary-month" className="form-label">
              <CalendarIcon size={16} />
              <span>Month</span>
            </label>
            <input
              id="summary-month"
              name="month"
              type="month"
              className="form-input summary-month-input"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            />
          </div>
        </div>

        {loadError && (
          <div className="alert alert-error" role="alert">
            {loadError}
          </div>
        )}

        {isLoading ? (
          <div className="card loading-card" role="status">
            <span className="loading-spinner-svg">
              <SakuraIcon size={28} className="spin-slow" />
            </span>
            <p className="empty-state-text">Loading monthly summary...</p>
          </div>
        ) : (
          <>
            <div className="idol-stats-grid">
              <div className="stat-card stat-income">
                <div className="stat-card-header">
                  <span className="stat-icon-wrapper icon-mint">
                    <TrendingUpIcon size={18} />
                  </span>
                  <span className="stat-label">Total Income</span>
                </div>
                <div
                  className="stat-value"
                  data-testid="summary-total-income"
                >
                  ฿{formatSatangExact(totalIncomeSatang)}
                </div>
                <div className="stat-hint">Month {summary?.month ?? month}</div>
              </div>

              <div className="stat-card stat-expense">
                <div className="stat-card-header">
                  <span className="stat-icon-wrapper icon-pink">
                    <TrendingDownIcon size={18} />
                  </span>
                  <span className="stat-label">Total Expense</span>
                </div>
                <div
                  className="stat-value"
                  data-testid="summary-total-expense"
                >
                  ฿{formatSatangExact(totalExpenseSatang)}
                </div>
                <div className="stat-hint">
                  {summary?.expenseByCategory.length ?? 0}{' '}
                  {(summary?.expenseByCategory.length ?? 0) === 1
                    ? 'category'
                    : 'categories'}
                </div>
              </div>

              <div className="stat-card stat-balance">
                <div className="stat-card-header">
                  <span className="stat-icon-wrapper icon-violet">
                    <BalanceIcon size={18} />
                  </span>
                  <span className="stat-label">Net Balance</span>
                </div>
                <div
                  className={`stat-value ${
                    balanceSatang >= 0 ? 'val-positive' : 'val-negative'
                  }`}
                  data-testid="summary-net-balance"
                >
                  {formatSignedBalance(balanceSatang)}
                </div>
                <div className="stat-hint">Computed from stored records</div>
              </div>
            </div>

            <div className="card table-card table-card-stage">
              <div className="table-header-title">
                <h2 className="section-title">Expense by Category</h2>
                <Link
                  to="/transactions/new"
                  className="btn btn-primary btn-sm"
                >
                  <PlusIcon size={14} />
                  <span>Record Transaction</span>
                </Link>
              </div>

              {!summary || summary.expenseByCategory.length === 0 ? (
                <p className="empty-state-text">
                  No expenses recorded for this month.
                </p>
              ) : (
                <div className="table-responsive">
                  <table
                    className="data-table"
                    aria-label="Expense by Category"
                  >
                    <thead>
                      <tr>
                        <th scope="col">Category</th>
                        <th scope="col">Transactions</th>
                        <th scope="col" className="amount-col">
                          Amount (THB)
                        </th>
                        <th scope="col">Budget</th>
                        <th scope="col">Share</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.expenseByCategory.map((item) => {
                        const sharePct =
                          totalExpenseSatang > 0
                            ? (item.totalSatang / totalExpenseSatang) * 100
                            : 0;
                        const hasBudget =
                          item.budgetSatang !== null &&
                          item.budgetSatang !== undefined;
                        const overSatang =
                          hasBudget && item.overBudget
                            ? item.totalSatang - (item.budgetSatang ?? 0)
                            : 0;
                        return (
                          <tr
                            key={item.categoryId}
                            data-testid="summary-category-row"
                          >
                            <td className="category-cell">
                              <span className="category-pill">
                                {item.categoryName}
                              </span>
                            </td>
                            <td>{item.transactionCount}</td>
                            <td className="amount-col">
                              <span className="amount-text amount-expense">
                                ฿{formatSatangExact(item.totalSatang)}
                              </span>
                            </td>
                            <td>
                              {hasBudget ? (
                                <div className="budget-cell-wrap">
                                  <span className="budget-limit-text">
                                    ฿{formatSatangExact(item.budgetSatang!)}
                                  </span>
                                  {item.overBudget ? (
                                    <span
                                      className="budget-warning-badge"
                                      role="status"
                                      data-testid="over-budget-badge"
                                    >
                                      Over budget by ฿{formatSatangExact(overSatang)}
                                    </span>
                                  ) : (
                                    <span className="budget-ok-badge">
                                      Within budget
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span className="text-muted">—</span>
                              )}
                            </td>
                            <td>
                              <div className="summary-share-wrap">
                                <div className="summary-share-bar">
                                  <div
                                    className="summary-share-fill"
                                    style={{
                                      width: `${Math.min(100, sharePct).toFixed(1)}%`,
                                    }}
                                  />
                                </div>
                                <span className="summary-share-text">
                                  {sharePct.toFixed(1)}%
                                </span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div
              className="card table-card table-card-stage"
              aria-labelledby="budgets-heading"
            >
              <div className="table-header-title">
                <h2 id="budgets-heading" className="section-title">
                  Monthly Budgets ({month})
                </h2>
              </div>

              <form
                className="budget-form-grid"
                onSubmit={handleSaveBudget}
                noValidate
              >
                <div className="form-group">
                  <label htmlFor="budget-category" className="form-label">
                    Expense Category
                  </label>
                  <select
                    id="budget-category"
                    name="categoryId"
                    className="form-input"
                    value={budgetCategoryId}
                    onChange={(e) => setBudgetCategoryId(e.target.value)}
                    disabled={expenseCategories.length === 0 || isSavingBudget}
                  >
                    {expenseCategories.length === 0 ? (
                      <option value="">No active expense categories</option>
                    ) : (
                      expenseCategories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="budget-amount" className="form-label">
                    Monthly Budget (THB)
                  </label>
                  <input
                    id="budget-amount"
                    name="amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="e.g. 3000.00"
                    className="form-input"
                    value={budgetAmountInput}
                    onChange={(e) => setBudgetAmountInput(e.target.value)}
                    disabled={isSavingBudget}
                  />
                </div>

                <div className="budget-form-actions">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isSavingBudget || expenseCategories.length === 0}
                  >
                    {isSavingBudget ? 'Saving...' : 'Save Budget'}
                  </button>
                </div>
              </form>

              {budgetError && (
                <div className="alert alert-error" role="alert">
                  {budgetError}
                </div>
              )}

              {budgetStatus && (
                <div className="alert alert-success" role="status">
                  {budgetStatus}
                </div>
              )}

              {budgets.length === 0 ? (
                <p className="empty-state-text">
                  No monthly budgets configured for {month}.
                </p>
              ) : (
                <div className="table-responsive">
                  <table className="data-table" aria-label="Monthly Budgets">
                    <thead>
                      <tr>
                        <th scope="col">Category</th>
                        <th scope="col" className="amount-col">
                          Budget (THB)
                        </th>
                        <th scope="col">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {budgets.map((b) => (
                        <tr key={b.id} data-testid="budget-row">
                          <td className="category-cell">
                            <span className="category-pill">
                              {b.categoryName}
                            </span>
                          </td>
                          <td className="amount-col">
                            <span className="amount-text">
                              ฿{formatSatangExact(b.amountSatang)}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => void handleDeleteBudget(b.id)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </AppShell>
  );
};
