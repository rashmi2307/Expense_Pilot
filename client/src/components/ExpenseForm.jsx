import { useRef, useState } from 'react'
import {
  createExpense,
  getExpenses,
  updateExpense,
} from '../api/expenseApi'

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

const getToday = () => {
  const today = new Date()
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset())
  return today.toISOString().slice(0, 10)
}

const getDateInputValue = (date) => {
  if (!date) return getToday()
  if (typeof date === 'string') return date.slice(0, 10)

  const parsedDate = new Date(date)
  if (Number.isNaN(parsedDate.getTime())) return ''

  parsedDate.setMinutes(
    parsedDate.getMinutes() - parsedDate.getTimezoneOffset(),
  )
  return parsedDate.toISOString().slice(0, 10)
}

const getInitialValues = (expense) => ({
  title: expense?.title ?? '',
  amount: expense?.amount == null ? '' : String(expense.amount),
  category: expense?.category ?? '',
  date: getDateInputValue(expense?.date),
  description: expense?.description ?? '',
})

const validate = (values) => {
  const errors = {}
  const title = values.title.trim()
  const amount = Number(values.amount)

  if (!title) {
    errors.title = 'Enter an expense title.'
  } else if (title.length > 100) {
    errors.title = 'Title must be 100 characters or fewer.'
  }

  if (!values.amount.trim()) {
    errors.amount = 'Enter an amount.'
  } else if (!Number.isFinite(amount) || amount <= 0) {
    errors.amount = 'Amount must be greater than zero.'
  }

  if (!values.category) {
    errors.category = 'Choose a category.'
  } else if (!categories.includes(values.category)) {
    errors.category = 'Choose one of the available categories.'
  }

  if (!values.date || Number.isNaN(Date.parse(values.date))) {
    errors.date = 'Choose a valid date.'
  }

  if (values.description.length > 300) {
    errors.description = 'Description must be 300 characters or fewer.'
  }

  return errors
}

const formStyles = `
  .expense-form {
    width: 100%;
    max-width: 620px;
    padding: 26px;
    border: 1px solid #e7ebf2;
    border-radius: 14px;
    background: #fff;
    box-shadow: 0 12px 32px rgba(27, 45, 76, .1);
    color: #17243a;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  }
  .expense-form *, .expense-form *::before, .expense-form *::after { box-sizing: border-box; }
  .expense-form-header {
    margin-bottom: 22px;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
  }
  .expense-form-header h2 { margin: 0; color: #17243a; font-size: 20px; letter-spacing: -.45px; }
  .expense-form-header p { margin: 6px 0 0; color: #8290a3; font-size: 12px; }
  .expense-form-close {
    width: 34px;
    height: 34px;
    border: 1px solid #e6eaf0;
    border-radius: 9px;
    color: #6e7d91;
    background: #fff;
    font-size: 20px;
    line-height: 1;
    cursor: pointer;
  }
  .expense-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .expense-form-field { min-width: 0; }
  .expense-form-field.full-width { grid-column: 1 / -1; }
  .expense-form-field label {
    margin-bottom: 7px;
    display: block;
    color: #43536b;
    font-size: 12px;
    font-weight: 650;
  }
  .expense-form-field input, .expense-form-field select, .expense-form-field textarea {
    width: 100%;
    min-height: 42px;
    padding: 10px 12px;
    border: 1px solid #dfe5ed;
    border-radius: 8px;
    outline: none;
    color: #25344b;
    background: #fff;
    font: inherit;
    font-size: 13px;
    transition: border-color .15s ease, box-shadow .15s ease;
  }
  .expense-form-field textarea { min-height: 92px; resize: vertical; }
  .expense-form-field input:focus, .expense-form-field select:focus, .expense-form-field textarea:focus {
    border-color: #4c84ec;
    box-shadow: 0 0 0 3px rgba(76, 132, 236, .12);
  }
  .expense-form-field [aria-invalid="true"] { border-color: #d84d58; }
  .expense-form-error { margin: 6px 0 0; color: #c13945; font-size: 11px; }
  .expense-form-feedback {
    margin-top: 17px;
    padding: 10px 12px;
    border-radius: 8px;
    font-size: 12px;
    line-height: 1.5;
  }
  .expense-form-feedback.success { color: #176a47; background: #eaf7f0; }
  .expense-form-feedback.error { color: #a6303b; background: #fff0f0; }
  .expense-form-feedback.warning { color: #805b14; background: #fff7e3; }
  .expense-form-actions {
    margin-top: 22px;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
  }
  .expense-form-button {
    min-height: 40px;
    padding: 0 16px;
    border: 1px solid #dfe5ed;
    border-radius: 8px;
    color: #53637a;
    background: #fff;
    font: inherit;
    font-size: 12px;
    font-weight: 650;
    cursor: pointer;
  }
  .expense-form-button.primary {
    border-color: #3778ed;
    color: #fff;
    background: #3778ed;
  }
  .expense-form-button:disabled { cursor: not-allowed; opacity: .65; }
  .expense-form-button:focus-visible, .expense-form-close:focus-visible {
    outline: 3px solid rgba(66, 126, 245, .3);
    outline-offset: 2px;
  }
  @media (max-width: 520px) {
    .expense-form { padding: 20px 16px; }
    .expense-form-grid { grid-template-columns: 1fr; gap: 13px; }
    .expense-form-field.full-width { grid-column: auto; }
    .expense-form-actions { flex-direction: column-reverse; }
    .expense-form-button { width: 100%; }
  }
`

function ExpenseForm({ expense = null, onCancel, onSaved }) {
  const expenseKey = expense
    ? `${expense._id ?? expense.id ?? 'expense'}:${expense.updatedAt ?? ''}`
    : 'new'
  const [values, setValues] = useState(() => getInitialValues(expense))
  const [errors, setErrors] = useState({})
  const [feedback, setFeedback] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const submissionInProgress = useRef(false)
  const [previousExpenseKey, setPreviousExpenseKey] = useState(expenseKey)

  if (previousExpenseKey !== expenseKey) {
    setPreviousExpenseKey(expenseKey)
    setValues(getInitialValues(expense))
    setErrors({})
    setFeedback(null)
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((currentValues) => ({ ...currentValues, [name]: value }))
    setErrors((currentErrors) => ({ ...currentErrors, [name]: '' }))
    setFeedback(null)
  }

  const handleCancel = () => {
    setValues(getInitialValues(expense))
    setErrors({})
    setFeedback(null)
    onCancel?.()
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (submissionInProgress.current) return

    const validationErrors = validate(values)
    setErrors(validationErrors)
    setFeedback(null)

    if (Object.keys(validationErrors).length > 0) return

    submissionInProgress.current = true
    setIsSaving(true)

    const expenseData = {
      title: values.title.trim(),
      amount: Number(values.amount),
      category: values.category,
      date: values.date,
      description: values.description.trim(),
    }

    let savedExpense

    try {
      savedExpense = expense
        ? await updateExpense(expense._id ?? expense.id, expenseData)
        : await createExpense(expenseData)
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error.response?.data?.message ||
          (error.request
            ? 'Could not reach the server. Check your connection and try again.'
            : 'Could not save the expense. Please try again.'),
      })
      submissionInProgress.current = false
      setIsSaving(false)
      return
    }

    setFeedback({
      type: 'success',
      message: expense ? 'Expense updated successfully.' : 'Expense added successfully.',
    })
    setValues(expense ? getInitialValues(savedExpense) : getInitialValues(null))
    setErrors({})

    try {
      const refreshedExpenses = await getExpenses()
      await onSaved?.(refreshedExpenses, savedExpense)
    } catch {
      setFeedback({
        type: 'warning',
        message: 'Expense saved, but the expense list could not be refreshed.',
      })
    } finally {
      submissionInProgress.current = false
      setIsSaving(false)
    }
  }

  const fieldError = (name) =>
    errors[name] ? (
      <p className="expense-form-error" id={`${name}-error`}>
        {errors[name]}
      </p>
    ) : null

  return (
    <>
      <style>{formStyles}</style>
      <form className="expense-form" onSubmit={handleSubmit} noValidate>
        <div className="expense-form-header">
          <div>
            <h2>{expense ? 'Edit expense' : 'Add an expense'}</h2>
            <p>Enter the details for this transaction.</p>
          </div>
          {onCancel && (
            <button
              aria-label="Cancel and close form"
              className="expense-form-close"
              disabled={isSaving}
              onClick={handleCancel}
              type="button"
            >
              ×
            </button>
          )}
        </div>

        <div className="expense-form-grid">
          <div className="expense-form-field full-width">
            <label htmlFor="expense-title">Expense title</label>
            <input
              aria-describedby={errors.title ? 'title-error' : undefined}
              aria-invalid={Boolean(errors.title)}
              autoComplete="off"
              id="expense-title"
              maxLength={100}
              name="title"
              onChange={handleChange}
              placeholder="e.g. Weekly groceries"
              required
              type="text"
              value={values.title}
            />
            {fieldError('title')}
          </div>

          <div className="expense-form-field">
            <label htmlFor="expense-amount">Amount</label>
            <input
              aria-describedby={errors.amount ? 'amount-error' : undefined}
              aria-invalid={Boolean(errors.amount)}
              id="expense-amount"
              min="0"
              name="amount"
              onChange={handleChange}
              placeholder="0.00"
              required
              step="any"
              type="number"
              value={values.amount}
            />
            {fieldError('amount')}
          </div>

          <div className="expense-form-field">
            <label htmlFor="expense-category">Category</label>
            <select
              aria-describedby={errors.category ? 'category-error' : undefined}
              aria-invalid={Boolean(errors.category)}
              id="expense-category"
              name="category"
              onChange={handleChange}
              required
              value={values.category}
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            {fieldError('category')}
          </div>

          <div className="expense-form-field">
            <label htmlFor="expense-date">Date</label>
            <input
              aria-describedby={errors.date ? 'date-error' : undefined}
              aria-invalid={Boolean(errors.date)}
              id="expense-date"
              name="date"
              onChange={handleChange}
              required
              type="date"
              value={values.date}
            />
            {fieldError('date')}
          </div>

          <div className="expense-form-field full-width">
            <label htmlFor="expense-description">
              Description <span>(optional)</span>
            </label>
            <textarea
              aria-describedby={
                errors.description ? 'description-error' : undefined
              }
              aria-invalid={Boolean(errors.description)}
              id="expense-description"
              maxLength={300}
              name="description"
              onChange={handleChange}
              placeholder="Add a note about this expense"
              rows={3}
              value={values.description}
            />
            {fieldError('description')}
          </div>
        </div>

        {feedback && (
          <p
            className={`expense-form-feedback ${feedback.type}`}
            role={feedback.type === 'error' ? 'alert' : 'status'}
          >
            {feedback.message}
          </p>
        )}

        <div className="expense-form-actions">
          <button
            className="expense-form-button"
            disabled={isSaving}
            onClick={handleCancel}
            type="button"
          >
            Cancel
          </button>
          <button
            className="expense-form-button primary"
            disabled={isSaving}
            type="submit"
          >
            {isSaving ? 'Saving...' : expense ? 'Save changes' : 'Add expense'}
          </button>
        </div>
      </form>
    </>
  )
}

export default ExpenseForm
