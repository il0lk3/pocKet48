import React, { useCallback, useEffect, useState } from 'react';
import { ApiError, categoriesApi } from '../api/client';
import { AppShell } from '../components/AppShell';
import { TrendingUpIcon, TrendingDownIcon } from '../components/Icons';
import type { Category, TransactionType } from '../types/auth';

export const AdminCategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [name, setName] = useState<string>('');
  const [type, setType] = useState<TransactionType>('EXPENSE');
  const [nameError, setNameError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Lifecycle state: inline rename & confirmation-gated deactivate (F-10)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState<string>('');
  const [renameError, setRenameError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [confirmDeactivateCat, setConfirmDeactivateCat] =
    useState<Category | null>(null);

  const loadCategories = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await categoriesApi.list({ includeInactive: true });
      setCategories(data);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Unable to load system categories.';
      setLoadError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    if (!confirmDeactivateCat) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isUpdating) {
        setConfirmDeactivateCat(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmDeactivateCat, isUpdating]);

  const startRename = (cat: Category) => {
    setEditingId(cat.id);
    setRenameValue(cat.name);
    setRenameError(null);
    setSuccessMessage(null);
  };

  const cancelRename = () => {
    setEditingId(null);
    setRenameValue('');
    setRenameError(null);
  };

  const handleSaveRename = async (cat: Category) => {
    const trimmed = renameValue.trim();
    if (!trimmed || trimmed.length > 40) {
      setRenameError('Category name must be between 1 and 40 characters.');
      return;
    }

    setIsUpdating(true);
    setRenameError(null);
    try {
      const updated = await categoriesApi.update(cat.id, { name: trimmed });
      setCategories((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setEditingId(null);
      setSuccessMessage(`Category renamed to "${updated.name}".`);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Failed to rename category. Please try again.';
      setRenameError(message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleToggleActive = async (cat: Category, nextActive: boolean) => {
    setIsUpdating(true);
    setLoadError(null);
    setSuccessMessage(null);
    try {
      const updated = await categoriesApi.update(cat.id, {
        isActive: nextActive,
      });
      setCategories((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setConfirmDeactivateCat(null);
      setSuccessMessage(
        `Category "${updated.name}" is now ${
          updated.isActive !== false ? 'Active' : 'Inactive'
        }.`
      );
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Failed to update category status.';
      setLoadError(message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNameError(null);
    setFormError(null);
    setSuccessMessage(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      const msg = 'Category name is required';
      setNameError(msg);
      setFormError(msg);
      return;
    }
    if (trimmedName.length > 40) {
      const msg = 'Category name must be between 1 and 40 characters';
      setNameError(msg);
      setFormError(msg);
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await categoriesApi.create({
        name: trimmedName,
        type,
      });
      setCategories((prev) => [
        ...prev.filter((cat) => cat.id !== created.id),
        created,
      ]);
      setName('');
      setSuccessMessage(
        `Category "${created.name}" (${created.type}) created successfully.`
      );
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Failed to create category. Please try again.';
      setFormError(message);
      setNameError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppShell>
      <section className="page-section" aria-labelledby="categories-heading">
        <div className="page-header">
          <div>
            <h1 id="categories-heading" className="page-title">
              Category Catalogue
            </h1>
            <p className="page-subtitle">
              Manage shared income and expense categories for all Pocket48 users.
            </p>
          </div>
        </div>

        <div className="card">
          <h2 className="section-title">Create Category</h2>

          {formError && (
            <div role="alert" className="alert alert-error">
              {formError}
            </div>
          )}

          {successMessage && (
            <div role="status" className="alert alert-success">
              {successMessage}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            noValidate
            className="category-form"
            aria-label="Create Category Form"
          >
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="category-name" className="form-label">
                  Category Name
                </label>
                <input
                  id="category-name"
                  name="name"
                  type="text"
                  placeholder="e.g., Healthcare"
                  className="form-input"
                  value={name}
                  aria-invalid={Boolean(nameError)}
                  aria-describedby={nameError ? 'category-name-error' : undefined}
                  onChange={(e) => {
                    setName(e.target.value);
                    setNameError(null);
                    setFormError(null);
                  }}
                  disabled={isSubmitting}
                />
                {nameError && (
                  <p
                    id="category-name-error"
                    aria-live="polite"
                    className="field-error"
                  >
                    {nameError}
                  </p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="category-type" className="form-label">
                  Category Type
                </label>
                <div className="type-toggle-bar">
                  <button
                    type="button"
                    onClick={() => {
                      setType('EXPENSE');
                      setFormError(null);
                    }}
                    className={`type-toggle-btn ${
                      type === 'EXPENSE' ? 'active-expense' : ''
                    }`}
                  >
                    <TrendingDownIcon size={16} />
                    <span>Expense</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setType('INCOME');
                      setFormError(null);
                    }}
                    className={`type-toggle-btn ${
                      type === 'INCOME' ? 'active-income' : ''
                    }`}
                  >
                    <TrendingUpIcon size={16} />
                    <span>Income</span>
                  </button>
                </div>
                <select
                  id="category-type"
                  name="type"
                  className="form-input form-select-styled form-select-hidden"
                  value={type}
                  onChange={(e) => {
                    setType(e.target.value as TransactionType);
                    setFormError(null);
                  }}
                  disabled={isSubmitting}
                >
                  <option value="EXPENSE">Expense (EXPENSE)</option>
                  <option value="INCOME">Income (INCOME)</option>
                </select>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Creating...' : 'Create Category'}
              </button>
            </div>
          </form>
        </div>

        {loadError && (
          <div role="alert" className="alert alert-error">
            {loadError}
          </div>
        )}

        <div className="card table-card">
          <h2 className="section-title">All Categories</h2>
          {isLoading ? (
            <p className="empty-state-text" role="status">
              Loading categories...
            </p>
          ) : categories.length === 0 ? (
            <p className="empty-state-text">
              No categories found. Create a category above to get started.
            </p>
          ) : (
            <div className="table-responsive">
              <table className="data-table" aria-label="System Categories">
                <thead>
                  <tr>
                    <th scope="col">Category Name</th>
                    <th scope="col">Type</th>
                    <th scope="col">Status</th>
                    <th scope="col" className="tx-actions-col">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat) => (
                    <tr
                      key={cat.id}
                      data-testid="category-row"
                      className="category-item-row"
                    >
                      <td className="category-name-cell">
                        {editingId === cat.id ? (
                          <div className="category-rename-inline">
                            <input
                              type="text"
                              aria-label="New category name"
                              className="form-input"
                              value={renameValue}
                              maxLength={40}
                              onChange={(e) => {
                                setRenameValue(e.target.value);
                                setRenameError(null);
                              }}
                              disabled={isUpdating}
                            />
                            {renameError && (
                              <p role="alert" className="field-error">
                                {renameError}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="category-cell-name">{cat.name}</span>
                        )}
                      </td>
                      <td className="category-type-cell">
                        <span className="mobile-meta-label">Type</span>
                        <span
                          className={`type-badge ${
                            cat.type === 'INCOME'
                              ? 'type-income'
                              : 'type-expense'
                          }`}
                        >
                          {cat.type === 'INCOME' ? (
                            <TrendingUpIcon size={12} className="badge-arrow" />
                          ) : (
                            <TrendingDownIcon size={12} className="badge-arrow" />
                          )}
                          {cat.type}
                        </span>
                      </td>
                      <td className="category-status-cell">
                        <span className="mobile-meta-label">Status</span>
                        <span
                          className={`status-pill ${
                            cat.isActive !== false
                              ? 'status-active'
                              : 'status-inactive'
                          }`}
                        >
                          <span className="status-dot" />
                          <span>
                            {cat.isActive !== false ? 'Active' : 'Inactive'}
                          </span>
                        </span>
                      </td>
                      <td className="tx-actions-cell">
                        <div className="tx-actions-group">
                          {editingId === cat.id ? (
                            <>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => void handleSaveRename(cat)}
                                disabled={isUpdating}
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={cancelRename}
                                disabled={isUpdating}
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                aria-label={`Rename ${cat.name}`}
                                onClick={() => startRename(cat)}
                                disabled={isUpdating}
                              >
                                Rename
                              </button>
                              {cat.isActive !== false ? (
                                <button
                                  type="button"
                                  className="btn btn-secondary btn-sm btn-danger-outline"
                                  aria-label={`Deactivate ${cat.name}`}
                                  onClick={() => setConfirmDeactivateCat(cat)}
                                  disabled={isUpdating}
                                >
                                  Deactivate
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  className="btn btn-secondary btn-sm"
                                  aria-label={`Activate ${cat.name}`}
                                  onClick={() =>
                                    void handleToggleActive(cat, true)
                                  }
                                  disabled={isUpdating}
                                >
                                  Activate
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {confirmDeactivateCat && (
          <div
            className="confirm-modal-backdrop"
            role="presentation"
            onClick={() => !isUpdating && setConfirmDeactivateCat(null)}
          >
            <div
              className="confirm-modal-card"
              role="dialog"
              aria-modal="true"
              aria-labelledby="confirm-deactivate-cat-title"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 id="confirm-deactivate-cat-title" className="section-title">
                Confirm Deactivate Category
              </h2>
              <p>
                Deactivate <strong>{confirmDeactivateCat.name}</strong> (
                {confirmDeactivateCat.type})? Users will no longer be able to
                select it for new transactions, while existing transactions keep
                its name.
              </p>
              <div className="confirm-modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setConfirmDeactivateCat(null)}
                  disabled={isUpdating}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={isUpdating}
                  onClick={() =>
                    void handleToggleActive(confirmDeactivateCat, false)
                  }
                >
                  {isUpdating ? 'Deactivating...' : 'Confirm Deactivate'}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </AppShell>
  );
};
