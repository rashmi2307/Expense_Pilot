import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { getExpenses } from './api/expenseApi'
import ExpenseForm from './components/ExpenseForm'
import ExpenseList from './components/ExpenseList'

const ExpenseCategoryChart = lazy(
  () => import('./components/ExpenseCategoryChart'),
)

const iconPaths = {
  overview: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </>
  ),
  transactions: (
    <>
      <path d="M8 6h13M8 12h13M8 18h13" />
      <path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01" />
    </>
  ),
  categories: (
    <>
      <path d="M4 5.5h7v7H4zM13 5.5h7v7h-7zM4 14.5h7v5H4zM13 14.5h7v5h-7z" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="m19.4 15 .1.1a1.7 1.7 0 1 1-2.4 2.4l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a1.7 1.7 0 1 1-3.4 0v-.2A1.7 1.7 0 0 0 7.8 17l-.1.1a1.7 1.7 0 1 1-2.4-2.4l.1-.1a1.7 1.7 0 0 0-1.2-2.9H4a1.7 1.7 0 1 1 0-3.4h.2A1.7 1.7 0 0 0 5.4 6l-.1-.1a1.7 1.7 0 1 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2v-.2a1.7 1.7 0 1 1 3.4 0v.2A1.7 1.7 0 0 0 17 3.6l.1-.1a1.7 1.7 0 1 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a1.7 1.7 0 1 1 0 3.4h-.2a1.7 1.7 0 0 0-1.2 2.7Z" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M7.5 3v4M16.5 3v4M3.5 9.5h17" />
    </>
  ),
  arrow: <path d="M7 17 17 7M7 7h10v10" />,
  plus: <path d="M12 5v14M5 12h14" />,
  wallet: (
    <>
      <rect x="3" y="5" width="18" height="15" rx="2.5" />
      <path d="M3 9h18M16 15h.01M7 5V3h11" />
    </>
  ),
  chart: (
    <>
      <path d="M4 19V5M4 19h17" />
      <path d="m7 15 4-4 3 2 6-7" />
    </>
  ),
  receipt: (
    <>
      <path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2z" />
      <path d="M9 8h6M9 12h6M9 16h2" />
    </>
  ),
}

function Icon({ name, size = 18, className = '' }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name]}
    </svg>
  )
}

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

const expenseDateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

const getCurrentMonthKey = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`

const getExpenseDate = (date) => {
  const parsedDate = new Date(date)
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate
}

const getDateMonthKey = (date) => {
  const dateValue = String(date ?? '')
  if (/^\d{4}-\d{2}-\d{2}/.test(dateValue)) return dateValue.slice(0, 7)

  const parsedDate = getExpenseDate(date)
  if (!parsedDate) return ''
  return `${parsedDate.getFullYear()}-${String(
    parsedDate.getMonth() + 1,
  ).padStart(2, '0')}`
}

const calculateDashboardData = (expenses, currentMonthKey) => {
  let totalSpendingPaise = 0
  let currentMonthSpendingPaise = 0
  const spendingByCategory = new Map()

  for (const expense of expenses) {
    const amount = Number(expense.amount)
    if (!Number.isFinite(amount)) continue
    const amountPaise = Math.round(amount * 100)
    if (!Number.isFinite(amountPaise)) continue

    totalSpendingPaise += amountPaise

    if (getDateMonthKey(expense.date) === currentMonthKey) {
      currentMonthSpendingPaise += amountPaise
    }

    spendingByCategory.set(
      expense.category,
      (spendingByCategory.get(expense.category) ?? 0) + amountPaise,
    )
  }

  const categoryTotals = Array.from(
    spendingByCategory,
    ([category, amountPaise]) => ({ category, amount: amountPaise / 100 }),
  ).sort((first, second) => second.amount - first.amount)

  const recentExpenses = [...expenses]
    .sort((first, second) => {
      const firstDate = getExpenseDate(first.date)?.getTime() ?? 0
      const secondDate = getExpenseDate(second.date)?.getTime() ?? 0
      return secondDate - firstDate
    })
    .slice(0, 5)

  return {
    totalSpending: totalSpendingPaise / 100,
    currentMonthSpending: currentMonthSpendingPaise / 100,
    categoryTotals,
    recentExpenses,
  }
}

const styles = `
  :root {
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    color: #17243a;
    background: #f4f6fa;
    font-synthesis: none;
    text-rendering: optimizeLegibility;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    font-optical-sizing: auto;
  }

  * { box-sizing: border-box; }
  html, body, #root { width: 100%; min-width: 320px; min-height: 100%; margin: 0; }
  body { min-height: 100vh; background: #f4f6fa; }
  #root { max-width: none; border: 0; text-align: left; }
  button, input { font: inherit; }
  button:focus-visible, a:focus-visible, input:focus-visible {
    outline: 3px solid rgba(66, 126, 245, .35);
    outline-offset: 2px;
  }

  .app-shell {
    min-height: 100vh;
    display: grid;
    grid-template-columns: 252px minmax(0, 1fr);
    background: #f4f6fa;
  }
  .sidebar {
    min-height: 100vh;
    padding: 28px 18px 20px;
    display: flex;
    flex-direction: column;
    background: #14243b;
    color: #aab8ca;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 2px 10px 38px;
    color: #fff;
    font-size: 19px;
    font-weight: 750;
    letter-spacing: -.55px;
  }
  .brand-mark {
    width: 34px;
    height: 34px;
    display: grid;
    place-items: center;
    border-radius: 11px;
    color: #fff;
    background: #3979ee;
    box-shadow: 0 6px 16px rgba(31, 105, 232, .28);
  }
  .nav-label {
    margin: 0 12px 12px;
    color: #72839a;
    font-size: 10px;
    font-weight: 750;
    letter-spacing: 1.3px;
    text-transform: uppercase;
  }
  .nav-list { display: grid; gap: 6px; }
  .nav-link {
    display: flex;
    align-items: center;
    gap: 13px;
    padding: 11px 13px;
    border-radius: 9px;
    color: #aab8ca;
    font-size: 13px;
    font-weight: 550;
    text-decoration: none;
    transition: background .18s ease, color .18s ease;
  }
  .nav-link:hover { color: #fff; background: rgba(255,255,255,.06); }
  .nav-link.active { color: #fff; background: #263d5e; }
  .nav-link.active .nav-icon { color: #74a5ff; }
  .nav-icon { color: #8293a9; }
  .sidebar-bottom {
    margin-top: auto;
    padding: 18px 12px 0;
    border-top: 1px solid rgba(255,255,255,.09);
    color: #8090a5;
    font-size: 11px;
    line-height: 1.6;
  }
  .sidebar-bottom strong { display: block; color: #d8e0eb; font-size: 12px; }

  .main-content { min-width: 0; padding: 34px clamp(22px, 4vw, 58px) 50px; }
  .topbar {
    max-width: 1400px;
    margin: 0 auto 34px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
  }
  .eyebrow { margin: 0 0 7px; color: #8592a5; font-size: 12px; font-weight: 600; }
  .page-title { margin: 0; color: #17243a; font-size: clamp(23px, 2.3vw, 30px); letter-spacing: -.9px; line-height: 1.18; }
  .topbar-date {
    display: flex;
    align-items: center;
    gap: 9px;
    color: #6f7d91;
    font-size: 12px;
    font-weight: 550;
  }
  .date-icon {
    width: 34px;
    height: 34px;
    display: grid;
    place-items: center;
    border: 1px solid #e5e9f0;
    border-radius: 10px;
    color: #718096;
    background: #fff;
  }
  .dashboard-content { max-width: 1400px; margin: 0 auto; }
  .welcome-row {
    margin-bottom: 22px;
    display: flex;
    justify-content: space-between;
    align-items: end;
    gap: 18px;
  }
  .welcome-row h2 { margin: 0 0 5px; color: #1b2940; font-size: 17px; letter-spacing: -.25px; }
  .welcome-row p { margin: 0; color: #8591a2; font-size: 12px; }
  .primary-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 42px;
    padding: 0 16px;
    border: 0;
    border-radius: 9px;
    color: #fff;
    background: #3778ed;
    box-shadow: 0 5px 12px rgba(55,120,237,.2);
    font-size: 12px;
    font-weight: 650;
    cursor: pointer;
  }
  .summary-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 17px; }
  .summary-card {
    min-height: 151px;
    padding: 20px 21px;
    border: 1px solid #e9edf3;
    border-radius: 13px;
    background: #fff;
    box-shadow: 0 5px 18px rgba(26, 44, 75, .035);
  }
  .summary-card-top { display: flex; justify-content: space-between; align-items: center; }
  .summary-label { color: #758399; font-size: 12px; font-weight: 550; }
  .summary-icon {
    width: 34px;
    height: 34px;
    display: grid;
    place-items: center;
    border-radius: 10px;
    color: #3979ed;
    background: #eef4ff;
  }
  .summary-value { margin: 17px 0 5px; color: #1b2940; font-size: 26px; font-weight: 740; letter-spacing: -.8px; }
  .summary-note { color: #9aa5b4; font-size: 11px; }

  .content-grid {
    margin-top: 19px;
    display: grid;
    grid-template-columns: minmax(0, 1.03fr) minmax(0, .97fr);
    gap: 18px;
  }
  .panel {
    min-width: 0;
    padding: 20px 21px;
    border: 1px solid #e9edf3;
    border-radius: 13px;
    background: #fff;
    box-shadow: 0 5px 18px rgba(26, 44, 75, .035);
  }
  .panel-heading { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
  .panel-heading h2 { margin: 0; color: #1b2940; font-size: 14px; font-weight: 700; letter-spacing: -.2px; }
  .panel-subtitle { margin: 5px 0 0; color: #98a2b1; font-size: 11px; }
  .text-link {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    color: #3979ed;
    font-size: 11px;
    font-weight: 650;
    text-decoration: none;
    white-space: nowrap;
  }
  .text-link:hover { color: #235fc6; }
  .placeholder {
    min-height: 170px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #8b98aa;
    text-align: center;
  }
  .placeholder-icon {
    width: 42px;
    height: 42px;
    margin-bottom: 12px;
    display: grid;
    place-items: center;
    border-radius: 13px;
    color: #6895e8;
    background: #f0f5ff;
  }
  .placeholder strong { color: #596981; font-size: 12px; font-weight: 650; }
  .placeholder span { max-width: 250px; margin-top: 5px; color: #9aa5b4; font-size: 11px; line-height: 1.5; }
  .dashboard-error {
    margin: 0 0 18px;
    padding: 12px 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    border: 1px solid #f2d6d8;
    border-radius: 9px;
    color: #a6303b;
    background: #fff5f5;
    font-size: 12px;
  }
  .dashboard-success {
    margin: 0 0 18px;
    padding: 12px 14px;
    border: 1px solid #cfe9dc;
    border-radius: 9px;
    color: #176a47;
    background: #f0faf4;
    font-size: 12px;
  }
  .dashboard-retry {
    flex: 0 0 auto;
    padding: 6px 10px;
    border: 1px solid #edc4c7;
    border-radius: 7px;
    color: #a6303b;
    background: #fff;
    font: inherit;
    font-weight: 650;
    cursor: pointer;
  }
  .chart-container { width: 100%; height: 220px; margin-top: 16px; }
  .chart-empty {
    min-height: 210px;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 8px;
    color: #8995a6;
    text-align: center;
    font-size: 11px;
  }
  .chart-empty strong { color: #596981; font-size: 12px; }
  .recent-expenses { margin-top: 15px; display: grid; }
  .recent-expense {
    min-width: 0;
    padding: 11px 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 10px;
    border-bottom: 1px solid #f0f2f5;
  }
  .recent-expense:last-child { border-bottom: 0; }
  .recent-expense-title {
    overflow: hidden;
    color: #28374d;
    font-size: 12px;
    font-weight: 650;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .recent-expense-meta { margin-top: 4px; color: #98a2b1; font-size: 10px; }
  .recent-expense-amount { color: #26364d; font-size: 12px; font-weight: 700; white-space: nowrap; }
  .dashboard-loading {
    min-height: 180px;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 10px;
    color: #8995a6;
    font-size: 11px;
  }
  .dashboard-spinner {
    width: 22px;
    height: 22px;
    border: 2px solid #dce6f7;
    border-top-color: #3979ed;
    border-radius: 50%;
    animation: dashboard-spin .75s linear infinite;
  }
  @keyframes dashboard-spin { to { transform: rotate(360deg); } }
  .all-transactions { margin-top: 18px; }
  .empty-table {
    min-height: 180px;
    margin-top: 15px;
    display: grid;
    place-items: center;
    border: 1px dashed #e3e8f0;
    border-radius: 10px;
    background: #fbfcfe;
  }
  .empty-table .placeholder { min-height: 150px; }
  .expense-form-backdrop {
    position: fixed;
    z-index: 30;
    inset: 0;
    padding: 24px;
    display: grid;
    place-items: center;
    overflow-y: auto;
    background: rgba(16, 29, 48, .55);
  }
  .expense-form-dialog { width: min(100%, 620px); }
  .expense-form-dialog .expense-form { max-width: none; }
  .section-kicker {
    margin: 0 0 8px;
    color: #96a1b0;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1px;
    text-transform: uppercase;
  }

  @media (max-width: 1040px) {
    .app-shell { grid-template-columns: 220px minmax(0, 1fr); }
    .main-content { padding-right: 25px; padding-left: 25px; }
    .summary-grid { gap: 11px; }
    .summary-card { padding: 17px; }
    .content-grid { grid-template-columns: 1fr 1fr; gap: 12px; }
  }
  @media (max-width: 760px) {
    .app-shell { display: block; }
    .sidebar { min-height: 0; padding: 14px 16px 12px; }
    .brand { padding: 0 2px 14px; font-size: 17px; }
    .nav-label, .sidebar-bottom { display: none; }
    .nav-list { display: flex; gap: 5px; overflow-x: auto; }
    .nav-link { flex: 0 0 auto; gap: 7px; padding: 9px 10px; font-size: 11px; }
    .nav-icon { width: 16px; height: 16px; }
    .main-content { padding: 23px 16px 34px; }
    .topbar { margin-bottom: 25px; }
    .topbar-date { font-size: 0; }
    .date-icon { width: 36px; height: 36px; }
    .welcome-row { align-items: center; }
    .summary-grid { grid-template-columns: 1fr; }
    .summary-card { min-height: 127px; }
    .summary-value { margin-top: 12px; }
    .content-grid { grid-template-columns: 1fr; }
    .panel { padding: 18px; }
    .placeholder { min-height: 145px; }
    .all-transactions { margin-top: 14px; }
    .expense-form-backdrop { padding: 12px; }
  }
  @media (max-width: 390px) {
    .welcome-row { align-items: flex-start; flex-direction: column; }
    .primary-button { width: 100%; }
    .summary-grid { gap: 10px; }
    .topbar { align-items: flex-start; }
    .dashboard-error { align-items: flex-start; flex-direction: column; }
  }
`

function App() {
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [successNotice, setSuccessNotice] = useState('')
  const [retryKey, setRetryKey] = useState(0)
  const [isAddFormOpen, setIsAddFormOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('overview')
  const [currentMonthKey, setCurrentMonthKey] = useState(getCurrentMonthKey)

  useEffect(() => {
    let isCurrentRequest = true

    getExpenses()
      .then((records) => {
        if (!Array.isArray(records)) {
          throw new Error('Unexpected expense data')
        }
        if (isCurrentRequest) {
          setExpenses(records)
          setLoadError('')
        }
      })
      .catch((error) => {
        if (isCurrentRequest) {
          setLoadError(
            error.response?.data?.message ||
              (error.request
                ? 'Could not reach the server. Check your connection and try again.'
                : 'Could not load expenses. Please try again.'),
          )
        }
      })
      .finally(() => {
        if (isCurrentRequest) setLoading(false)
      })

    return () => {
      isCurrentRequest = false
    }
  }, [retryKey])

  useEffect(() => {
    const updateActiveSection = () => {
      const section = window.location.hash.slice(1)
      setActiveSection(
        section === 'transactions' || section === 'categories'
          ? section
          : 'overview',
      )
    }

    updateActiveSection()
    window.addEventListener('hashchange', updateActiveSection)

    return () => window.removeEventListener('hashchange', updateActiveSection)
  }, [])

  useEffect(() => {
    const updateCurrentMonth = () => {
      setCurrentMonthKey(getCurrentMonthKey())
    }
    const intervalId = window.setInterval(updateCurrentMonth, 60_000)

    document.addEventListener('visibilitychange', updateCurrentMonth)

    return () => {
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', updateCurrentMonth)
    }
  }, [])

  const dashboardData = useMemo(
    () => calculateDashboardData(expenses, currentMonthKey),
    [expenses, currentMonthKey],
  )

  const today = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date())
  const currentMonthLabel = new Intl.DateTimeFormat('en-IN', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${currentMonthKey}-01T12:00:00`))

  const retryLoading = () => {
    setLoading(true)
    setLoadError('')
    setRetryKey((currentKey) => currentKey + 1)
  }

  const handleExpensesChanged = async (refreshedExpenses) => {
    try {
      const latestExpenses = Array.isArray(refreshedExpenses)
        ? refreshedExpenses
        : await getExpenses()

      if (!Array.isArray(latestExpenses)) {
        throw new Error('The server returned an unexpected expense list.')
      }

      setExpenses(latestExpenses)
      setLoadError('')
      setLoading(false)
      return latestExpenses
    } catch (error) {
      setLoadError(
        error.response?.data?.message ||
          (error.request
            ? 'Could not reach the server. Check your connection and try again.'
            : error.message || 'Could not refresh expenses. Please try again.'),
      )
      throw error
    }
  }

  const handleAddExpenseSaved = async (refreshedExpenses, savedExpense) => {
    await handleExpensesChanged(refreshedExpenses)
    setSuccessNotice(`"${savedExpense.title}" was added successfully.`)
    setIsAddFormOpen(false)
  }

  return (
    <div className="app-shell">
      <style>{styles}</style>
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <Icon name="wallet" size={19} />
          </span>
          <span>Expense Pilot</span>
        </div>

        <p className="nav-label">Workspace</p>
        <nav className="nav-list" aria-label="Main navigation">
          <a
            aria-current={activeSection === 'overview' ? 'location' : undefined}
            className={activeSection === 'overview' ? 'nav-link active' : 'nav-link'}
            href="#overview"
          >
            <Icon name="overview" className="nav-icon" />
            Overview
          </a>
          <a
            aria-current={activeSection === 'transactions' ? 'location' : undefined}
            className={
              activeSection === 'transactions' ? 'nav-link active' : 'nav-link'
            }
            href="#transactions"
          >
            <Icon name="transactions" className="nav-icon" />
            Transactions
          </a>
          <a
            aria-current={activeSection === 'categories' ? 'location' : undefined}
            className={
              activeSection === 'categories' ? 'nav-link active' : 'nav-link'
            }
            href="#categories"
          >
            <Icon name="categories" className="nav-icon" />
            Categories
          </a>
        </nav>

        <div className="sidebar-bottom">
          <strong>Your finances, in focus</strong>
          A clearer view of your spending starts here.
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <div>
            <p className="eyebrow">Workspace / Overview</p>
            <h1 className="page-title">Your dashboard</h1>
          </div>
          <div className="topbar-date">
            <span className="date-icon">
              <Icon name="calendar" size={17} />
            </span>
            {today}
          </div>
        </header>

        <div className="dashboard-content">
          <section className="welcome-row" aria-labelledby="welcome-title">
            <div>
              <h2 id="welcome-title">Your spending, at a glance</h2>
              <p>A calm, clear place to keep an eye on your money.</p>
            </div>
            <button
              className="primary-button"
              type="button"
              aria-label="Add expense"
              onClick={() => {
                setSuccessNotice('')
                setIsAddFormOpen(true)
              }}
            >
              <Icon name="plus" size={17} />
              Add Expense
            </button>
          </section>

          {successNotice && (
            <div className="dashboard-success" role="status">
              {successNotice}
            </div>
          )}

          {loadError && (
            <div className="dashboard-error" role="alert">
              <span>{loadError}</span>
              <button className="dashboard-retry" onClick={retryLoading} type="button">
                Retry
              </button>
            </div>
          )}

          <section className="summary-grid" aria-label="Spending summaries">
            <article className="summary-card">
              <div className="summary-card-top">
                <span className="summary-label">Total spending</span>
                <span className="summary-icon">
                  <Icon name="wallet" />
                </span>
              </div>
              <p className="summary-value">
                {loading
                  ? 'Loading…'
                  : loadError
                    ? '—'
                    : currencyFormatter.format(dashboardData.totalSpending)}
              </p>
              <span className="summary-note">
                {loading ? 'Loading expense records' : 'Across all recorded expenses'}
              </span>
            </article>

            <article className="summary-card">
              <div className="summary-card-top">
                <span className="summary-label">This month</span>
                <span className="summary-icon">
                  <Icon name="calendar" />
                </span>
              </div>
              <p className="summary-value">
                {loading
                  ? 'Loading…'
                  : loadError
                    ? '—'
                    : currencyFormatter.format(
                        dashboardData.currentMonthSpending,
                      )}
              </p>
              <span className="summary-note">
                {loading ? 'Loading expense records' : `During ${currentMonthLabel}`}
              </span>
            </article>

            <article className="summary-card">
              <div className="summary-card-top">
                <span className="summary-label">Categories with spending</span>
                <span className="summary-icon">
                  <Icon name="chart" />
                </span>
              </div>
              <p className="summary-value">
                {loading
                  ? 'Loading…'
                  : loadError
                    ? '—'
                    : dashboardData.categoryTotals.length}
              </p>
              <span className="summary-note">
                {loading
                  ? 'Loading expense records'
                  : 'Category totals are shown below'}
              </span>
            </article>
          </section>

          <section className="content-grid" aria-label="Spending activity">
            <article className="panel" id="categories">
              <div className="panel-heading">
                <div>
                  <h2>Category spending</h2>
                  <p className="panel-subtitle">See where your money goes</p>
                </div>
                <a className="text-link" href="#transactions">
                  View transactions <Icon name="arrow" size={14} />
                </a>
              </div>
              {loading ? (
                <div className="dashboard-loading" role="status">
                  <span className="dashboard-spinner" />
                  Loading category spending…
                </div>
              ) : loadError ? (
                <div className="chart-empty">Category spending is unavailable.</div>
              ) : dashboardData.categoryTotals.length === 0 ? (
                <div className="chart-empty">
                  <Icon name="chart" size={22} />
                  <strong>No category spending yet</strong>
                  <span>Category totals will appear after expenses are recorded.</span>
                </div>
              ) : (
                <div className="chart-container">
                  <Suspense
                    fallback={
                      <div className="dashboard-loading" role="status">
                        Loading category chart…
                      </div>
                    }
                  >
                    <ExpenseCategoryChart
                      categoryTotals={dashboardData.categoryTotals}
                    />
                  </Suspense>
                </div>
              )}
            </article>

            <article className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Recent transactions</h2>
                  <p className="panel-subtitle">Your latest activity at a glance</p>
                </div>
                <a className="text-link" href="#transactions">
                  See all <Icon name="arrow" size={14} />
                </a>
              </div>
              {loading ? (
                <div className="dashboard-loading" role="status">
                  <span className="dashboard-spinner" />
                  Loading recent expenses…
                </div>
              ) : loadError ? (
                <div className="chart-empty">Recent expenses are unavailable.</div>
              ) : dashboardData.recentExpenses.length === 0 ? (
                <div className="chart-empty">
                  <Icon name="receipt" size={22} />
                  <strong>No expenses recorded yet</strong>
                  <span>Recent transactions will appear here.</span>
                </div>
              ) : (
                <div className="recent-expenses">
                  {dashboardData.recentExpenses.map((expense) => {
                    const expenseDate = getExpenseDate(expense.date)

                    return (
                      <div
                        className="recent-expense"
                        key={expense._id ?? expense.id}
                      >
                        <div>
                          <div className="recent-expense-title">
                            {expense.title}
                          </div>
                          <div className="recent-expense-meta">
                            {expense.category} ·{' '}
                            {expenseDate
                              ? expenseDateFormatter.format(expenseDate)
                              : 'Date unavailable'}
                          </div>
                        </div>
                        <span className="recent-expense-amount">
                          {currencyFormatter.format(Number(expense.amount))}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </article>
          </section>

          <section className="panel all-transactions" id="transactions">
            <div className="panel-heading">
              <div>
                <p className="section-kicker">Your activity</p>
                <p className="panel-subtitle">A complete view of your expenses</p>
              </div>
              <a className="text-link" href="#overview">
                Back to overview <Icon name="arrow" size={14} />
              </a>
            </div>
            <ExpenseList onExpensesChanged={handleExpensesChanged} />
          </section>
        </div>
      </main>

      {isAddFormOpen && (
        <div
          className="expense-form-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setIsAddFormOpen(false)
            }
          }}
        >
          <div
            aria-label="Add an expense"
            aria-modal="true"
            className="expense-form-dialog"
            role="dialog"
          >
            <ExpenseForm
              onCancel={() => setIsAddFormOpen(false)}
              onSaved={handleAddExpenseSaved}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default App
