import { useEffect, useRef, useState } from 'react'
import { deleteExpense, getExpenses } from '../api/expenseApi'
import ExpenseForm from './ExpenseForm'

const categories = [
  'Food',
  'Travel',
  'Shopping',
  'Bills',
  'Entertainment',
  'Healthcare',
  'Education',
  'Other',
]

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

const expenseDateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  (error.request
    ? 'Could not reach the server. Check your connection and try again.'
    : 'Could not load expenses. Please try again.')

const formatDate = (date) => {
  const parsedDate = new Date(date)
  if (Number.isNaN(parsedDate.getTime())) return 'Invalid date'

  return expenseDateFormatter.format(parsedDate)
}

const filterExpenses = (expenses, search, category) => {
  const normalizedSearch = search.trim().toLocaleLowerCase()

  return expenses.filter((expense) => {
    const matchesTitle =
      !normalizedSearch ||
      expense.title.toLocaleLowerCase().includes(normalizedSearch)
    const matchesCategory = !category || expense.category === category

    return matchesTitle && matchesCategory
  })
}

const listStyles = `
  .expense-list {
    width: 100%;
    color: #17243a;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  }
  .expense-list *, .expense-list *::before, .expense-list *::after { box-sizing: border-box; }
  .expense-list-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 18px;
  }
  .expense-list-header h2 { margin: 0; color: #1b2940; font-size: 17px; letter-spacing: -.3px; }
  .expense-list-header p { margin: 5px 0 0; color: #8995a6; font-size: 12px; }
  .expense-list-filters {
    margin: 18px 0 14px;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .expense-list-search { position: relative; flex: 1; min-width: 180px; }
  .expense-list-search svg {
    position: absolute;
    top: 50%;
    left: 12px;
    color: #8a97a8;
    transform: translateY(-50%);
    pointer-events: none;
  }
  .expense-list-search input, .expense-list-category {
    width: 100%;
    min-height: 40px;
    padding: 9px 12px;
    border: 1px solid #e1e6ee;
    border-radius: 8px;
    outline: none;
    color: #3e4e65;
    background: #fff;
    font: inherit;
    font-size: 12px;
  }
  .expense-list-search input { padding-left: 37px; }
  .expense-list-search input:focus, .expense-list-category:focus {
    border-color: #5186eb;
    box-shadow: 0 0 0 3px rgba(81, 134, 235, .11);
  }
  .expense-list-category { width: 190px; }
  .expense-list-table-wrap { width: 100%; overflow-x: auto; }
  .expense-list-table { width: 100%; border-collapse: collapse; text-align: left; }
  .expense-list-table th {
    padding: 11px 13px;
    border-bottom: 1px solid #edf0f4;
    color: #8995a6;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: .65px;
    text-transform: uppercase;
    white-space: nowrap;
  }
  .expense-list-table td {
    padding: 14px 13px;
    border-bottom: 1px solid #f0f2f5;
    color: #5d6c80;
    font-size: 12px;
    vertical-align: middle;
  }
  .expense-list-table tbody tr:last-child td { border-bottom: 0; }
  .expense-list-title { color: #28374d !important; font-weight: 650; }
  .expense-list-description { display: block; max-width: 230px; margin-top: 4px; overflow: hidden; color: #9aa4b1; font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }
  .expense-category-badge {
    display: inline-flex;
    padding: 5px 9px;
    border-radius: 20px;
    color: #426eb9;
    background: #eff5ff;
    font-size: 10px;
    font-weight: 650;
    white-space: nowrap;
  }
  .expense-list-amount { color: #26364d !important; font-weight: 700; white-space: nowrap; }
  .expense-list-actions { display: flex; gap: 6px; }
  .expense-list-action {
    min-height: 30px;
    padding: 0 9px;
    border: 1px solid #e4e9f0;
    border-radius: 7px;
    color: #63738a;
    background: #fff;
    font: inherit;
    font-size: 10px;
    font-weight: 600;
    cursor: pointer;
  }
  .expense-list-action:hover { border-color: #b9c9e3; background: #f8faff; }
  .expense-list-action.delete { color: #b64851; }
  .expense-list-action:disabled { cursor: not-allowed; opacity: .6; }
  .expense-list-message {
    margin: 13px 0 0;
    padding: 10px 12px;
    border-radius: 8px;
    font-size: 12px;
    line-height: 1.5;
  }
  .expense-list-message.error { color: #a6303b; background: #fff0f0; }
  .expense-list-message.success { color: #176a47; background: #eaf7f0; }
  .expense-list-retry {
    margin-left: 8px;
    padding: 0;
    border: 0;
    color: inherit;
    background: transparent;
    font: inherit;
    font-weight: 700;
    text-decoration: underline;
    cursor: pointer;
  }
  .expense-list-loading, .expense-list-empty {
    min-height: 150px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #8995a6;
    text-align: center;
  }
  .expense-list-spinner {
    width: 22px;
    height: 22px;
    margin-bottom: 10px;
    border: 2px solid #dce6f7;
    border-top-color: #3979ed;
    border-radius: 50%;
    animation: expense-list-spin .75s linear infinite;
  }
  @keyframes expense-list-spin { to { transform: rotate(360deg); } }
  .expense-list-empty strong { color: #53637a; font-size: 12px; }
  .expense-list-empty span { margin-top: 5px; font-size: 11px; }
  .expense-list-error-state { min-height: 150px; display: grid; place-items: center; }
  .expense-list-dialog-backdrop {
    position: fixed;
    z-index: 20;
    inset: 0;
    padding: 24px;
    display: grid;
    place-items: center;
    overflow-y: auto;
    background: rgba(16, 29, 48, .55);
  }
  .expense-list-dialog { width: min(100%, 620px); }
  .expense-list-dialog .expense-form { max-width: none; }
  .expense-list-dialog-close {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
  @media (max-width: 700px) {
    .expense-list-header { flex-direction: column; }
    .expense-list-filters { align-items: stretch; flex-direction: column; }
    .expense-list-search { min-width: 0; }
    .expense-list-category { width: 100%; }
    .expense-list-table thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); }
    .expense-list-table, .expense-list-table tbody { display: block; width: 100%; }
    .expense-list-table tbody tr {
      margin-bottom: 10px;
      padding: 11px 12px;
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 9px 12px;
      border: 1px solid #edf0f4;
      border-radius: 9px;
    }
    .expense-list-table td { padding: 0; border: 0; }
    .expense-list-table td[data-label="Category"],
    .expense-list-table td[data-label="Date"] { grid-column: 1; }
    .expense-list-table td[data-label="Amount"] { grid-column: 2; grid-row: 1; text-align: right; }
    .expense-list-table td[data-label="Actions"] { grid-column: 2; grid-row: 2 / span 2; align-self: center; }
    .expense-list-dialog-backdrop { padding: 12px; }
  }
`

function ExpenseList({ onExpensesChanged }) {
  const [expenses, setExpenses] = useState([])
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [category, setCategory] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [editingExpense, setEditingExpense] = useState(null)
  const [deletingId, setDeletingId] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const searchRef = useRef(search)

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(search)
    }, 300)

    return () => window.clearTimeout(timeoutId)
  }, [search])

  useEffect(() => {
    let isCurrentRequest = true

    getExpenses({ search: debouncedSearch, category })
      .then((data) => {
        if (!isCurrentRequest || searchRef.current !== debouncedSearch) return
        if (!Array.isArray(data)) {
          setError('The server returned an unexpected expense list.')
          return
        }

        setExpenses(data)
        setError('')
      })
      .catch((requestError) => {
        if (isCurrentRequest && searchRef.current === debouncedSearch) {
          setError(getErrorMessage(requestError))
        }
      })
      .finally(() => {
        if (isCurrentRequest && searchRef.current === debouncedSearch) {
          setLoading(false)
        }
      })

    return () => {
      isCurrentRequest = false
    }
  }, [debouncedSearch, category, reloadKey])

  const handleSearchChange = (event) => {
    const nextSearch = event.target.value
    searchRef.current = nextSearch
    setLoading(true)
    setError('')
    setSuccessMessage('')
    setSearch(nextSearch)
  }

  const handleCategoryChange = (event) => {
    setLoading(true)
    setError('')
    setSuccessMessage('')
    setCategory(event.target.value)
  }

  const handleEditSaved = async (refreshedExpenses, savedExpense) => {
    if (!Array.isArray(refreshedExpenses)) {
      setError('Expense saved, but the refreshed list was invalid.')
      return
    }

    const latestExpenses = onExpensesChanged
      ? await onExpensesChanged(refreshedExpenses)
      : refreshedExpenses

    setExpenses(filterExpenses(latestExpenses, search, category))
    setEditingExpense(null)
    setError('')
    setSuccessMessage(`"${savedExpense.title}" was updated.`)
  }

  const handleDelete = async (expense) => {
    const expenseId = expense._id ?? expense.id
    if (!expenseId || deletingId) return

    const confirmed = window.confirm(
      `Delete "${expense.title}"? This action cannot be undone.`,
    )
    if (!confirmed) return

    setDeletingId(expenseId)
    setError('')
    setSuccessMessage('')

    try {
      await deleteExpense(expenseId)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
      setDeletingId('')
      return
    }

    setExpenses((currentExpenses) =>
      currentExpenses.filter(
        (currentExpense) =>
          (currentExpense._id ?? currentExpense.id) !== expenseId,
      ),
    )
    setSuccessMessage(`"${expense.title}" was deleted.`)

    try {
      const refreshedExpenses = onExpensesChanged
        ? await onExpensesChanged()
        : await getExpenses({ search, category })

      if (!Array.isArray(refreshedExpenses)) {
        throw new Error('The server returned an unexpected expense list.')
      }

      setExpenses(
        onExpensesChanged
          ? filterExpenses(refreshedExpenses, search, category)
          : refreshedExpenses,
      )
    } catch {
      setError(
        'Expense deleted, but the list could not be refreshed. Retry the list.',
      )
    } finally {
      setDeletingId('')
    }
  }

  const retryLoading = () => {
    setLoading(true)
    setError('')
    setReloadKey((currentKey) => currentKey + 1)
  }

  const renderedExpenses = loading || error ? [] : expenses

  return (
    <>
      <style>{listStyles}</style>
      <section className="expense-list" aria-labelledby="expense-list-title">
        <header className="expense-list-header">
          <div>
            <h2 id="expense-list-title">All transactions</h2>
            <p>Search, filter, or update your expenses.</p>
          </div>
        </header>

        <div className="expense-list-filters">
          <label className="expense-list-search">
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
            <input
              aria-label="Search expenses by title"
              onChange={handleSearchChange}
              placeholder="Search by expense title"
              type="search"
              value={search}
            />
          </label>

          <label>
            <span className="expense-list-dialog-close">Filter by category</span>
            <select
              aria-label="Filter expenses by category"
              className="expense-list-category"
              onChange={handleCategoryChange}
              value={category}
            >
              <option value="">All categories</option>
              {categories.map((expenseCategory) => (
                <option key={expenseCategory} value={expenseCategory}>
                  {expenseCategory}
                </option>
              ))}
            </select>
          </label>
        </div>

        {successMessage && (
          <p className="expense-list-message success" role="status">
            {successMessage}
          </p>
        )}

        {loading ? (
          <div className="expense-list-loading" role="status">
            <span className="expense-list-spinner" />
            Loading expenses...
          </div>
        ) : error ? (
          <div className="expense-list-error-state">
            <p className="expense-list-message error" role="alert">
              {error}
              <button
                className="expense-list-retry"
                onClick={retryLoading}
                type="button"
              >
                Retry
              </button>
            </p>
          </div>
        ) : renderedExpenses.length === 0 ? (
          <div className="expense-list-empty">
            <strong>
              {search || category
                ? 'No expenses match these filters'
                : 'No expenses yet'}
            </strong>
            <span>
              {search || category
                ? 'Try changing your search or category.'
                : 'Expenses you add will appear here.'}
            </span>
          </div>
        ) : (
          <div className="expense-list-table-wrap">
            <table className="expense-list-table">
              <thead>
                <tr>
                  <th scope="col">Expense title</th>
                  <th scope="col">Category</th>
                  <th scope="col">Date</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {renderedExpenses.map((expense) => {
                  const expenseId = expense._id ?? expense.id

                  return (
                    <tr key={expenseId}>
                      <td className="expense-list-title" data-label="Title">
                        {expense.title}
                        {expense.description && (
                          <span className="expense-list-description">
                            {expense.description}
                          </span>
                        )}
                      </td>
                      <td data-label="Category">
                        <span className="expense-category-badge">
                          {expense.category}
                        </span>
                      </td>
                      <td data-label="Date">{formatDate(expense.date)}</td>
                      <td className="expense-list-amount" data-label="Amount">
                        {currencyFormatter.format(Number(expense.amount))}
                      </td>
                      <td data-label="Actions">
                        <div className="expense-list-actions">
                          <button
                            aria-label={`Edit ${expense.title}`}
                            className="expense-list-action"
                            disabled={Boolean(deletingId)}
                            onClick={() => setEditingExpense(expense)}
                            type="button"
                          >
                            Edit
                          </button>
                          <button
                            aria-label={`Delete ${expense.title}`}
                            className="expense-list-action delete"
                            disabled={Boolean(deletingId)}
                            onClick={() => handleDelete(expense)}
                            type="button"
                          >
                            {deletingId === expenseId ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editingExpense && (
        <div
          className="expense-list-dialog-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setEditingExpense(null)
            }
          }}
        >
          <div
            aria-label={`Edit ${editingExpense.title}`}
            aria-modal="true"
            className="expense-list-dialog"
            role="dialog"
          >
            <ExpenseForm
              expense={editingExpense}
              onCancel={() => setEditingExpense(null)}
              onSaved={handleEditSaved}
            />
          </div>
        </div>
      )}
    </>
  )
}

export default ExpenseList
