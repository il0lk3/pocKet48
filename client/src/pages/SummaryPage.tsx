import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError, summaryApi } from '../api/client';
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
import type { MonthlySummary } from '../types/auth';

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

  const loadSummary = useCallback(async (targetMonth: string) => {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(targetMonth)) {
      return;
    }
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await summaryApi.getByMonth(targetMonth);
      setSummary(data);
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
                        <th scope="col">Share</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.expenseByCategory.map((item) => {
                        const sharePct =
                          totalExpenseSatang > 0
                            ? (item.totalSatang / totalExpenseSatang) * 100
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
          </>
        )}
      </section>
    </AppShell>
  );
};
