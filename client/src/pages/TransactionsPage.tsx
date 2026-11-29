import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiError, categoriesApi, transactionsApi } from '../api/client';
import { AppShell } from '../components/AppShell';
import type { Category, Transaction, TransactionType } from '../types/auth';
import { GrandCalendarPicker } from '../components/GrandCalendarPicker';
import {
  CalendarIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  BalanceIcon,
  PlusIcon,
  SparkleIcon,
  SakuraIcon,
  CuteWalletIllustration,
} from '../components/Icons';

export function getBangkokTodayDateString(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function formatAmountTHB(
  tx: Pick<Transaction, 'amount' | 'amountSatang'>
): string {
  if (typeof tx.amount === 'string' && /^\d+\.\d{2}$/.test(tx.amount.trim())) {
    return tx.amount.trim();
  }
  if (typeof tx.amount === 'number' && Number.isFinite(tx.amount)) {
    return tx.amount.toFixed(2);
  }
  if (typeof tx.amountSatang === 'number' && Number.isFinite(tx.amountSatang)) {
    return (tx.amountSatang / 100).toFixed(2);
  }
  const parsed = Number(tx.amount ?? 0);
  return Number.isFinite(parsed) ? parsed.toFixed(2) : '0.00';
}

interface FieldErrors {
  amount?: string;
  categoryId?: string;
  transactionDate?: string;
  note?: string;
}

// Lab 7 CR-L7-01 (#112): High-Value Expense Audit Note (BR-01a) & Daily Cumulative Expense Cap (BR-01b)
const HIGH_VALUE_EXPENSE_THB = 10000;
const HIGH_VALUE_NOTE_MIN_LEN = 5;
const DAILY_EXPENSE_CAP_SATANG = 5000000; // 50,000.00 THB

function formatSatangWithCommas(satang: number): string {
  return (satang / 100).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export const TransactionsPage: React.FC<{
  isNewMode?: boolean;
  isEditMode?: boolean;
}> = ({ isNewMode = false, isEditMode = false }) => {
  const navigate = useNavigate();
  const { id: editId } = useParams<{ id: string }>();
  const isFormMode = isNewMode || isEditMode;
  const todayBangkok = useMemo(() => getBangkokTodayDateString(), []);

  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);
  const [notFoundError, setNotFoundError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Delete confirmation dialog state
  const [confirmDeleteTx, setConfirmDeleteTx] = useState<Transaction | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Filter bar state (F-08)
  const [filterMonth, setFilterMonth] = useState<string>('');
  const [filterType, setFilterType] = useState<'' | TransactionType>('');
  const [filterCategoryId, setFilterCategoryId] = useState<string>('');
  const [isFiltering, setIsFiltering] = useState<boolean>(false);

  // Form state
  const [type, setType] = useState<TransactionType>('EXPENSE');
  const [amount, setAmount] = useState<string>('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [transactionDate, setTransactionDate] = useState<string>(todayBangkok);
  const [note, setNote] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    setNotFoundError(null);
    setFormError(null);
    setFieldErrors({});
    try {
      if (isEditMode && editId) {
        const [loadedCategories, loadedTx] = await Promise.all([
          categoriesApi.list(),
          transactionsApi.getById(editId),
        ]);
        setCategories(loadedCategories);
        setEditingTransaction(loadedTx);
        setType(loadedTx.type);
        setCategoryId(loadedTx.categoryId || loadedTx.category?.id || '');
        setAmount(formatAmountTHB(loadedTx));
        setTransactionDate(loadedTx.transactionDate);
        setNote(loadedTx.note ?? '');
      } else {
        const [loadedCategories, loadedTransactions] = await Promise.all([
          categoriesApi.list(),
          transactionsApi.list(),
        ]);
        setCategories(loadedCategories);
        setTransactions(loadedTransactions);
        setFilterMonth('');
        setFilterType('');
        setFilterCategoryId('');
      }
    } catch (err) {
      if (isEditMode && err instanceof ApiError && err.status === 404) {
        setNotFoundError(err.message || 'Transaction not found');
      } else {
        const message =
          err instanceof ApiError
            ? err.message
            : 'Unable to load transactions and categories.';
        setLoadError(message);
      }
    } finally {
      setIsLoading(false);
    }
  }, [isEditMode, editId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // DEF-02 (#90): Reset form inputs & validation errors whenever entering /transactions/new
  const resetFormState = useCallback(() => {
    setType('EXPENSE');
    setAmount('');
    setTransactionDate(todayBangkok);
    setNote('');
    setFieldErrors({});
    setFormError(null);
  }, [todayBangkok]);

  useEffect(() => {
    if (isNewMode) {
      resetFormState();
    }
  }, [isNewMode, resetFormState]);

  useEffect(() => {
    if (!confirmDeleteTx) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setConfirmDeleteTx(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmDeleteTx]);

  const applyFilters = useCallback(
    async (
      nextMonth: string,
      nextType: '' | TransactionType,
      nextCategoryId: string
    ) => {
      setIsFiltering(true);
      setLoadError(null);
      try {
        const filtered = await transactionsApi.list({
          month: nextMonth || undefined,
          type: nextType || undefined,
          categoryId: nextCategoryId || undefined,
        });
        setTransactions(filtered);
      } catch (err) {
        const message =
          err instanceof ApiError
            ? err.message
            : 'Unable to filter transactions.';
        setLoadError(message);
      } finally {
        setIsFiltering(false);
      }
    },
    []
  );

  const handleFilterMonthChange = (nextMonth: string) => {
    setFilterMonth(nextMonth);
    void applyFilters(nextMonth, filterType, filterCategoryId);
  };

  const handleFilterTypeChange = (nextType: '' | TransactionType) => {
    setFilterType(nextType);
    const matchingCat =
      nextType && filterCategoryId
        ? categories.find(
            (c) => c.id === filterCategoryId && c.type === nextType
          )
        : true;
    const nextCatId = matchingCat ? filterCategoryId : '';
    if (!matchingCat) {
      setFilterCategoryId('');
    }
    void applyFilters(filterMonth, nextType, nextCatId);
  };

  const handleFilterCategoryChange = (nextCategoryId: string) => {
    setFilterCategoryId(nextCategoryId);
    void applyFilters(filterMonth, filterType, nextCategoryId);
  };

  const handleClearFilters = () => {
    setFilterMonth('');
    setFilterType('');
    setFilterCategoryId('');
    void applyFilters('', '', '');
  };

  const hasActiveFilters = Boolean(
    filterMonth || filterType || filterCategoryId
  );

  const filterCategoryOptions = useMemo(() => {
    return categories.filter((cat) => {
      if (cat.isActive === false) return false;
      if (filterType && cat.type !== filterType) return false;
      return true;
    });
  }, [categories, filterType]);

  const filteredCategories = useMemo(() => {
    const activeForType = categories.filter(
      (cat) => cat.type === type && cat.isActive !== false
    );
    // Decision D-07: In edit mode, preserve the transaction's own deactivated category as selectable
    if (
      isEditMode &&
      editingTransaction?.category &&
      (editingTransaction.category.type ?? editingTransaction.type) === type &&
      !activeForType.some((cat) => cat.id === editingTransaction.category!.id)
    ) {
      return [
        {
          id: editingTransaction.category.id,
          name: `${editingTransaction.category.name} (Inactive)`,
          type,
          isActive: false,
        },
        ...activeForType,
      ];
    }
    return activeForType;
  }, [categories, type, isEditMode, editingTransaction]);

  // Keep categoryId synchronized with available categories for the selected type
  useEffect(() => {
    if (isEditMode && isLoading) {
      return;
    }
    if (filteredCategories.length === 0) {
      setCategoryId('');
      return;
    }
    const stillValid = filteredCategories.some((cat) => cat.id === categoryId);
    if (!stillValid) {
      setCategoryId(filteredCategories[0].id);
    }
  }, [filteredCategories, categoryId, isEditMode, isLoading]);

  const categoryById = useMemo(() => {
    const map = new Map<string, Category>();
    for (const cat of categories) {
      map.set(cat.id, cat);
    }
    return map;
  }, [categories]);

  const sortedTransactions = useMemo(() => {
    return [...transactions].sort((a, b) => {
      const dateCmp = b.transactionDate.localeCompare(a.transactionDate);
      if (dateCmp !== 0) return dateCmp;
      if (a.createdAt && b.createdAt) {
        return b.createdAt.localeCompare(a.createdAt);
      }
      return 0;
    });
  }, [transactions]);

  // Compute Financial Summary for Pastel Stat Cards
  const summary = useMemo(() => {
    let incomeSatang = 0;
    let expenseSatang = 0;
    for (const tx of transactions) {
      const satang =
        typeof tx.amountSatang === 'number'
          ? tx.amountSatang
          : Math.round(Number(tx.amount || 0) * 100);
      if (tx.type === 'INCOME') {
        incomeSatang += satang;
      } else {
        expenseSatang += satang;
      }
    }
    return {
      totalIncome: (incomeSatang / 100).toFixed(2),
      totalExpense: (expenseSatang / 100).toFixed(2),
      netBalance: (Math.abs(incomeSatang - expenseSatang) / 100).toFixed(2),
      isPositive: incomeSatang >= expenseSatang,
      count: transactions.length,
    };
  }, [transactions]);

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    setFieldErrors((prev) => ({ ...prev, categoryId: undefined, note: undefined }));
    setFormError(null);
  };

  // Lab 7 CR-L7-01 (BR-01a / BR-01b): Live high-value flag & daily cumulative expense meter
  const parsedNumericAmount = Number(amount.trim());
  const requiresAuditNote =
    type === 'EXPENSE' &&
    amount.trim() !== '' &&
    Number.isFinite(parsedNumericAmount) &&
    parsedNumericAmount >= HIGH_VALUE_EXPENSE_THB;

  const dailyCapStatus = useMemo(() => {
    let usedSatang = 0;
    for (const tx of transactions) {
      if (tx.type !== 'EXPENSE') continue;
      if (tx.transactionDate !== transactionDate) continue;
      if (isEditMode && editId && tx.id === editId) continue;
      const satang =
        typeof tx.amountSatang === 'number'
          ? tx.amountSatang
          : Math.round(Number(tx.amount || 0) * 100);
      usedSatang += satang;
    }
    const remainingSatang = Math.max(0, DAILY_EXPENSE_CAP_SATANG - usedSatang);
    const percentUsed = Math.min(100, Math.round((usedSatang / DAILY_EXPENSE_CAP_SATANG) * 100));
    return {
      usedSatang,
      remainingSatang,
      capSatang: DAILY_EXPENSE_CAP_SATANG,
      percentUsed,
    };
  }, [transactions, transactionDate, isEditMode, editId]);

  const validateForm = (): FieldErrors => {
    const errors: FieldErrors = {};
    const trimmedAmount = amount.trim();

    if (!trimmedAmount) {
      errors.amount = 'Amount is required';
    } else if (!/^-?\d+(\.\d+)?$/.test(trimmedAmount)) {
      errors.amount = 'Amount must be a valid number';
    } else {
      const numericAmount = Number(trimmedAmount);
      if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
        errors.amount = 'Amount must be greater than 0';
      } else if (numericAmount > 9999999.99) {
        errors.amount = 'Amount must not exceed 9,999,999.99 THB';
      } else if (!/^\d+(\.\d{1,2})?$/.test(trimmedAmount)) {
        errors.amount = 'Amount must have at most 2 decimal places';
      }
    }

    const matchingCategory = filteredCategories.find(
      (cat) => cat.id === categoryId
    );
    if (!categoryId || !matchingCategory) {
      errors.categoryId =
        'Please select an active category matching the transaction type';
    }

    const currentBangkokToday = getBangkokTodayDateString();
    if (!transactionDate || !/^\d{4}-\d{2}-\d{2}$/.test(transactionDate)) {
      errors.transactionDate = 'Transaction date is required (YYYY-MM-DD)';
    } else if (transactionDate > currentBangkokToday) {
      errors.transactionDate = 'Transaction date cannot be in the future';
    }

    if (note.length > 200) {
      errors.note = 'Note must be 200 characters or fewer';
    } else if (requiresAuditNote && note.trim().length < HIGH_VALUE_NOTE_MIN_LEN) {
      errors.note =
        'Expenses of ฿10,000.00 or more require a note of at least 5 characters';
    }

    return errors;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const validationErrors = validateForm();
    setFieldErrors(validationErrors);

    const firstError =
      validationErrors.amount ||
      validationErrors.categoryId ||
      validationErrors.transactionDate ||
      validationErrors.note;

    if (firstError) {
      setFormError(firstError);
      return;
    }

    setIsSubmitting(true);
    try {
      const numericAmount = Number(amount.trim());
      const trimmedNote = note.trim();
      const payload = {
        type,
        amount: numericAmount,
        categoryId,
        transactionDate,
        ...(trimmedNote ? { note: trimmedNote } : {}),
      };

      if (isEditMode && editId) {
        const updated = await transactionsApi.update(editId, payload);
        setTransactions((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        navigate('/transactions');
      } else {
        const created = await transactionsApi.create(payload);

        const enrichedTransaction: Transaction = {
          ...created,
          category:
            created.category ??
            (categoryById.get(created.categoryId)
              ? {
                  id: created.categoryId,
                  name: categoryById.get(created.categoryId)!.name,
                  type: categoryById.get(created.categoryId)!.type,
                }
              : undefined),
        };

        setTransactions((prev) => [enrichedTransaction, ...prev]);
        resetFormState();
        navigate('/transactions');
      }
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : isEditMode
            ? 'Failed to update transaction. Please check your inputs.'
            : 'Failed to record transaction. Please check your inputs.';
      setFormError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteTx) return;
    setIsDeleting(true);
    setLoadError(null);
    setStatusMessage(null);
    try {
      await transactionsApi.remove(confirmDeleteTx.id);
      setTransactions((prev) =>
        prev.filter((item) => item.id !== confirmDeleteTx.id)
      );
      setStatusMessage('Transaction deleted permanently.');
      setConfirmDeleteTx(null);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Failed to delete transaction.';
      setLoadError(message);
      setConfirmDeleteTx(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AppShell>
      <section className="page-section" aria-labelledby="transactions-heading">
        <div className="page-header">
          <div>
            <div className="header-tag">
              <SparkleIcon size={12} className="header-tag-icon" />
              <span className="idol-tag-text">Personal Ledger</span>
            </div>
            <h1 id="transactions-heading" className="page-title">
              {isEditMode
                ? 'Edit Transaction'
                : isNewMode
                  ? 'Record Transaction'
                  : 'My Transactions'}
            </h1>
            <p className="page-subtitle">
              {isEditMode
                ? 'Update your recorded income or expense with full validation.'
                : isNewMode
                  ? 'Record your income or expense with pastel elegance and precision.'
                  : 'Track your money flow with gentle pastel aesthetics and financial discipline.'}
            </p>
          </div>

          {!isFormMode && (
            <div className="tx-actions-group">
              <a
                href={transactionsApi.getExportCsvUrl({
                  month: filterMonth || undefined,
                  type: filterType || undefined,
                  categoryId: filterCategoryId || undefined,
                })}
                download
                className="btn btn-secondary"
              >
                Export CSV
              </a>
              <Link to="/transactions/new" className="btn btn-primary btn-record-header">
                <PlusIcon size={16} />
                <span>Record Transaction</span>
              </Link>
            </div>
          )}
        </div>

        {loadError && (
          <div className="alert alert-error" role="alert">
            {loadError}
          </div>
        )}

        {statusMessage && (
          <div className="alert alert-success" role="status">
            {statusMessage}
          </div>
        )}

        {/* Financial KPI Cards in Pastel Palette */}
        {!isFormMode && (
          <div className="idol-stats-grid">
            <div className="stat-card stat-income">
              <div className="stat-card-header">
                <span className="stat-icon-wrapper icon-mint">
                  <TrendingUpIcon size={18} />
                </span>
                <span className="stat-label">Total Income</span>
              </div>
              <div className="stat-value">฿{summary.totalIncome}</div>
              <div className="stat-hint">Pastel mint inflow</div>
            </div>

            <div className="stat-card stat-expense">
              <div className="stat-card-header">
                <span className="stat-icon-wrapper icon-pink">
                  <TrendingDownIcon size={18} />
                </span>
                <span className="stat-label">Total Expense</span>
              </div>
              <div className="stat-value">฿{summary.totalExpense}</div>
              <div className="stat-hint">Pastel sakura outflow</div>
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
                  summary.isPositive ? 'val-positive' : 'val-negative'
                }`}
              >
                {summary.isPositive ? '+' : '-'}฿{summary.netBalance}
              </div>
              <div className="stat-hint">
                {summary.count} {summary.count === 1 ? 'transaction' : 'transactions'} logged
              </div>
            </div>
          </div>
        )}

        {isEditMode && notFoundError ? (
          <div className="card empty-state-card">
            <h2 className="empty-state-title">Transaction Not Found</h2>
            <p className="empty-state-subtitle">
              This entry does not exist or you do not have permission to view it.
            </p>
            <div className="empty-state-action">
              <Link to="/transactions" className="btn btn-primary">
                Back to My Transactions
              </Link>
            </div>
          </div>
        ) : isFormMode ? (
          <div className="card form-card form-card-stage">
            <div className="card-stage-accent" />
            <div className="card-header-styled">
              <h2 className="card-title">
                {isEditMode ? 'Edit Entry Details' : 'New Entry Details'}
              </h2>
              <span className="card-subtitle-note">
                {isEditMode
                  ? 'Modify fields and save changes'
                  : "Record today's cash flow"}
              </span>
            </div>

            {formError && (
              <div className="alert alert-error" role="alert">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="transaction-form">
              <div className="form-group">
                <label htmlFor="transaction-type" className="form-label">
                  Type
                </label>
                <div className="type-toggle-bar">
                  <button
                    type="button"
                    onClick={() => handleTypeChange('EXPENSE')}
                    className={`type-toggle-btn ${
                      type === 'EXPENSE' ? 'active-expense' : ''
                    }`}
                  >
                    <TrendingDownIcon size={16} />
                    <span>Expense</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTypeChange('INCOME')}
                    className={`type-toggle-btn ${
                      type === 'INCOME' ? 'active-income' : ''
                    }`}
                  >
                    <TrendingUpIcon size={16} />
                    <span>Income</span>
                  </button>
                </div>
                {/* Native select kept for test compatibility & full accessibility */}
                <select
                  id="transaction-type"
                  name="type"
                  value={type}
                  onChange={(e) =>
                    handleTypeChange(e.target.value as TransactionType)
                  }
                  className="form-input form-select-styled form-select-hidden"
                  disabled={isSubmitting}
                >
                  <option value="EXPENSE">Expense (EXPENSE)</option>
                  <option value="INCOME">Income (INCOME)</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="transaction-category" className="form-label">
                  Category
                </label>
                <select
                  id="transaction-category"
                  name="categoryId"
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    setFieldErrors((prev) => ({
                      ...prev,
                      categoryId: undefined,
                    }));
                  }}
                  aria-invalid={Boolean(fieldErrors.categoryId)}
                  aria-describedby={
                    fieldErrors.categoryId ? 'category-error' : undefined
                  }
                  className="form-input form-select-styled"
                  disabled={isSubmitting || filteredCategories.length === 0}
                  required
                >
                  {filteredCategories.length === 0 ? (
                    <option value="" disabled>
                      No active categories for this type
                    </option>
                  ) : (
                    filteredCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))
                  )}
                </select>
                {fieldErrors.categoryId && (
                  <p id="category-error" aria-live="polite" className="field-error">
                    {fieldErrors.categoryId}
                  </p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="transaction-amount" className="form-label">
                  Amount (THB)
                </label>
                <div className="amount-input-container">
                  <span className="currency-pill">฿</span>
                  <input
                    id="transaction-amount"
                    name="amount"
                    type="text"
                    inputMode="decimal"
                    placeholder="e.g., 120.50"
                    className="form-input amount-field"
                    value={amount}
                    aria-invalid={Boolean(fieldErrors.amount)}
                    aria-describedby={
                      fieldErrors.amount ? 'amount-error' : undefined
                    }
                    onChange={(e) => {
                      setAmount(e.target.value);
                      setFieldErrors((prev) => ({
                        ...prev,
                        amount: undefined,
                      }));
                    }}
                    disabled={isSubmitting}
                  />
                </div>
                {fieldErrors.amount && (
                  <p id="amount-error" aria-live="polite" className="field-error">
                    {fieldErrors.amount}
                  </p>
                )}
                {type === 'EXPENSE' && (
                  <div
                    className="daily-cap-meter"
                    role="status"
                    aria-live="polite"
                    style={{
                      marginTop: '0.6rem',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '12px',
                      background: 'rgba(139, 92, 246, 0.08)',
                      border: '1px solid rgba(139, 92, 246, 0.22)',
                      fontSize: '0.85rem',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '0.35rem',
                        fontWeight: 600,
                      }}
                    >
                      <span>Daily Expense Cap ({transactionDate || todayBangkok})</span>
                      <span>
                        ฿{formatSatangWithCommas(dailyCapStatus.usedSatang)} / ฿
                        {formatSatangWithCommas(dailyCapStatus.capSatang)}
                      </span>
                    </div>
                    <div
                      style={{
                        marginTop: '0.3rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '0.35rem',
                        fontSize: '0.8rem',
                        opacity: 0.9,
                      }}
                    >
                      <span>
                        Remaining allowance: <strong>฿{formatSatangWithCommas(dailyCapStatus.remainingSatang)}</strong>
                      </span>
                      <span>Expenses ≥ ฿10,000.00 require an audit note (≥ 5 chars)</span>
                    </div>
                  </div>
                )}
              </div>

              {/* GRAND OVERSIZED INTERACTIVE CALENDAR SELECTOR */}
              <div className="form-group form-group-date">
                <label
                  htmlFor="transaction-date"
                  className="form-label form-label-prominent"
                >
                  <CalendarIcon size={20} className="field-label-icon" />
                  <span>Transaction Date</span>
                </label>

                <GrandCalendarPicker
                  id="transaction-date"
                  name="transactionDate"
                  value={transactionDate}
                  onChange={(nextDate) => {
                    setTransactionDate(nextDate);
                    setFieldErrors((prev) => ({
                      ...prev,
                      transactionDate: undefined,
                    }));
                  }}
                  maxDate={todayBangkok}
                  disabled={isSubmitting}
                  required
                  ariaInvalid={Boolean(fieldErrors.transactionDate)}
                  ariaDescribedBy={
                    fieldErrors.transactionDate
                      ? 'transaction-date-error'
                      : undefined
                  }
                />

                <span className="field-helper-caption">
                  Asia/Bangkok timezone standard • Max today (cannot record future date)
                </span>
                {fieldErrors.transactionDate && (
                  <p
                    id="transaction-date-error"
                    aria-live="polite"
                    className="field-error"
                  >
                    {fieldErrors.transactionDate}
                  </p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="transaction-note" className="form-label">
                  {requiresAuditNote
                    ? 'Note (required — min 5 chars for expenses ≥ ฿10,000.00)'
                    : 'Note (optional)'}
                </label>
                <textarea
                  id="transaction-note"
                  name="note"
                  rows={3}
                  placeholder={
                    requiresAuditNote
                      ? 'Required audit note (5–200 characters)'
                      : 'Optional note (up to 200 characters)'
                  }
                  className="form-input form-textarea"
                  value={note}
                  required={requiresAuditNote}
                  aria-invalid={Boolean(fieldErrors.note)}
                  onChange={(e) => {
                    setNote(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, note: undefined }));
                  }}
                  disabled={isSubmitting}
                />
                {fieldErrors.note && (
                  <p className="field-error">{fieldErrors.note}</p>
                )}
              </div>

              <div className="form-actions">
                <Link to="/transactions" className="btn btn-secondary">
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="btn btn-primary btn-save btn-idol-stage"
                  disabled={isSubmitting}
                >
                  <SparkleIcon size={16} />
                  <span>
                    {isSubmitting
                      ? 'Saving...'
                      : isEditMode
                        ? 'Update Transaction'
                        : 'Save Transaction'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        ) : isLoading ? (
          <div className="card loading-card" role="status">
            <span className="loading-spinner-svg">
              <SakuraIcon size={28} className="spin-slow" />
            </span>
            <p className="empty-state-text">Loading transactions...</p>
          </div>
        ) : (
          <>
            <div className="card filter-bar-card">
              <div className="filter-bar-grid">
                <div className="filter-field">
                  <label htmlFor="filter-month" className="form-label">
                    Month
                  </label>
                  <input
                    id="filter-month"
                    type="month"
                    className="form-input"
                    value={filterMonth}
                    onChange={(e) => handleFilterMonthChange(e.target.value)}
                    disabled={isFiltering}
                  />
                </div>

                <div className="filter-field">
                  <label htmlFor="filter-type" className="form-label">
                    Type
                  </label>
                  <select
                    id="filter-type"
                    className="form-input form-select-styled"
                    value={filterType}
                    onChange={(e) =>
                      handleFilterTypeChange(
                        e.target.value as '' | TransactionType
                      )
                    }
                    disabled={isFiltering}
                  >
                    <option value="">All Types</option>
                    <option value="EXPENSE">Expense (EXPENSE)</option>
                    <option value="INCOME">Income (INCOME)</option>
                  </select>
                </div>

                <div className="filter-field">
                  <label htmlFor="filter-category" className="form-label">
                    Category
                  </label>
                  <select
                    id="filter-category"
                    className="form-input form-select-styled"
                    value={filterCategoryId}
                    onChange={(e) => handleFilterCategoryChange(e.target.value)}
                    disabled={isFiltering}
                  >
                    <option value="">All Categories</option>
                    {filterCategoryOptions.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="filter-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleClearFilters}
                    disabled={!hasActiveFilters || isFiltering}
                  >
                    Clear Filters
                  </button>
                </div>
              </div>
            </div>

            {sortedTransactions.length === 0 && hasActiveFilters ? (
              <div className="card empty-state-card">
                <h2 className="empty-state-title">
                  No transactions match the selected filters
                </h2>
                <p className="empty-state-subtitle">
                  Try adjusting Month, Type, or Category, or clear filters to
                  view all records.
                </p>
                <div className="empty-state-action">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleClearFilters}
                  >
                    Clear Filters
                  </button>
                </div>
              </div>
            ) : sortedTransactions.length === 0 ? (
          <div className="card empty-state-card empty-state-card-grand">
            <div className="empty-wallet-graphic-wrapper">
              <CuteWalletIllustration size={130} />
            </div>
            <h2 className="empty-state-title">No transactions recorded yet</h2>
            <p className="empty-state-subtitle">
              Start by adding your first transaction!
            </p>
            <div className="empty-state-action">
              <Link to="/transactions/new" className="btn btn-primary btn-record-empty">
                <PlusIcon size={16} />
                <span>Record Transaction</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="card table-card table-card-stage">
            <div className="table-header-title">
              <h2 className="section-title">Ledger Entries</h2>
              <span className="records-count-badge">
                {sortedTransactions.length} records
              </span>
            </div>
            <div className="table-responsive">
              <table className="data-table" aria-label="Transactions">
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Type</th>
                    <th scope="col">Category</th>
                    <th scope="col">Note</th>
                    <th scope="col" className="amount-col">
                      Amount (THB)
                    </th>
                    <th scope="col" className="tx-actions-col">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sortedTransactions.map((tx) => {
                    const categoryName =
                      tx.category?.name ??
                      categoryById.get(tx.categoryId)?.name ??
                      'Uncategorized';
                    const formattedAmount = formatAmountTHB(tx);
                    const rowLabel = tx.note || categoryName;
                    return (
                      <tr key={tx.id} data-testid="transaction-row">
                        <td className="date-cell">{tx.transactionDate}</td>
                        <td>
                          <span
                            className={`type-badge ${
                              tx.type === 'INCOME'
                                ? 'type-income'
                                : 'type-expense'
                            }`}
                          >
                            {tx.type === 'INCOME' ? (
                              <TrendingUpIcon size={12} className="badge-arrow" />
                            ) : (
                              <TrendingDownIcon size={12} className="badge-arrow" />
                            )}
                            {tx.type}
                          </span>
                        </td>
                        <td className="category-cell">
                          <span className="category-pill">{categoryName}</span>
                        </td>
                        <td className="note-cell">{tx.note || '—'}</td>
                        <td className="amount-col">
                          <span
                            className={`amount-text ${
                              tx.type === 'INCOME'
                                ? 'amount-income'
                                : 'amount-expense'
                            }`}
                          >
                            ฿{formattedAmount}
                          </span>
                        </td>
                        <td className="tx-actions-cell">
                          <div className="tx-actions-group">
                            <Link
                              to={`/transactions/${tx.id}/edit`}
                              className="btn btn-secondary btn-sm"
                              aria-label={`Edit transaction ${rowLabel}`}
                            >
                              Edit
                            </Link>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm btn-danger-outline"
                              aria-label={`Delete transaction ${rowLabel}`}
                              onClick={() => setConfirmDeleteTx(tx)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
          </>
        )}

        {confirmDeleteTx && (
          <div
            className="confirm-modal-backdrop"
            role="presentation"
            onClick={() => !isDeleting && setConfirmDeleteTx(null)}
          >
            <div
              className="confirm-modal-card"
              role="dialog"
              aria-modal="true"
              aria-labelledby="confirm-delete-tx-title"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 id="confirm-delete-tx-title" className="section-title">
                Confirm Delete Transaction
              </h2>
              <p>
                Permanently delete this{' '}
                <strong>{confirmDeleteTx.type}</strong> of{' '}
                <strong>฿{formatAmountTHB(confirmDeleteTx)}</strong> (
                {confirmDeleteTx.category?.name ??
                  categoryById.get(confirmDeleteTx.categoryId)?.name ??
                  'Uncategorized'}
                , {confirmDeleteTx.transactionDate})? This action cannot be
                undone.
              </p>
              <div className="confirm-modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setConfirmDeleteTx(null)}
                  disabled={isDeleting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={isDeleting}
                  onClick={() => void handleConfirmDelete()}
                >
                  {isDeleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </AppShell>
  );
};
