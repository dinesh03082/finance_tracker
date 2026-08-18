import React, { useEffect, useState } from 'react'

const emptyTransaction = {
  title: '',
  amount: '',
  type: 'expense',
  category: '',
  date: new Date().toISOString().slice(0, 10),
  description: ''
}

const emptyBudget = {
  category: '',
  limit: ''
}

export default function App() {
  const [transactions, setTransactions] = useState([])
  const [budgets, setBudgets] = useState([])
  const [analytics, setAnalytics] = useState({ stats: [], categorySpend: [] })
  const [transactionForm, setTransactionForm] = useState(emptyTransaction)
  const [budgetForm, setBudgetForm] = useState(emptyBudget)
  const [message, setMessage] = useState('Loading financial data...')
  const [loading, setLoading] = useState(true)

  const loadData = async () => {
    try {
      const [transactionsRes, budgetsRes, analyticsRes] = await Promise.all([
        fetch('/api/transactions'),
        fetch('/api/budgets'),
        fetch('/api/transactions/analytics')
      ])

      const transactionsData = await transactionsRes.json()
      const budgetsData = await budgetsRes.json()
      const analyticsData = await analyticsRes.json()

      if (transactionsData.success) {
        setTransactions(transactionsData.data || [])
      } else {
        setTransactions([])
      }

      if (budgetsData.success) {
        setBudgets(budgetsData.data || [])
      } else {
        setBudgets([])
      }

      if (analyticsData.success) {
        setAnalytics(analyticsData.data || { stats: [], categorySpend: [] })
      } else {
        setAnalytics({ stats: [], categorySpend: [] })
      }

      setLoading(false)
      setMessage('Dashboard ready')
    } catch (error) {
      setTransactions([])
      setBudgets([])
      setAnalytics({ stats: [], categorySpend: [] })
      setMessage('Unable to load data from the backend')
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleTransactionSubmit = async (e) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...transactionForm, amount: Number(transactionForm.amount) })
      })
      const data = await res.json()
      if (data.success) {
        setTransactionForm(emptyTransaction)
        setMessage('Transaction added successfully')
        loadData()
      } else {
        setMessage(data.error?.join?.(' ') || data.error || 'Could not add transaction')
      }
    } catch (error) {
      setMessage('Failed to add transaction')
    }
  }

  const handleBudgetSubmit = async (e) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/budgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...budgetForm, limit: Number(budgetForm.limit) })
      })
      const data = await res.json()
      if (data.success) {
        setBudgetForm(emptyBudget)
        setMessage('Budget saved successfully')
        loadData()
      } else {
        setMessage(data.error || 'Could not save budget')
      }
    } catch (error) {
      setMessage('Failed to save budget')
    }
  }

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (data.success) {
        setMessage('Transaction removed')
        loadData()
      }
    } catch (error) {
      setMessage('Failed to delete transaction')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Finance Tracker</h1>
          <p className="mt-2 text-sm text-slate-600">{message}</p>
        </header>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="mb-4 text-xl font-semibold">Add Transaction</h2>
            <form onSubmit={handleTransactionSubmit} className="space-y-3">
              <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-hidden ring-0" required placeholder="Title" value={transactionForm.title} onChange={(e) => setTransactionForm({ ...transactionForm, title: e.target.value })} />
              <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-hidden ring-0" required type="number" min="0.01" step="0.01" placeholder="Amount" value={transactionForm.amount} onChange={(e) => setTransactionForm({ ...transactionForm, amount: e.target.value })} />
              <select className="w-full rounded-lg border border-slate-300 px-3 py-2" value={transactionForm.type} onChange={(e) => setTransactionForm({ ...transactionForm, type: e.target.value })}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
              <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-hidden ring-0" required placeholder="Category" value={transactionForm.category} onChange={(e) => setTransactionForm({ ...transactionForm, category: e.target.value })} />
              <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-hidden ring-0" required type="date" value={transactionForm.date} onChange={(e) => setTransactionForm({ ...transactionForm, date: e.target.value })} />
              <textarea className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-hidden ring-0" placeholder="Description" value={transactionForm.description} onChange={(e) => setTransactionForm({ ...transactionForm, description: e.target.value })} />
              <button className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white transition hover:bg-blue-700" type="submit">Save Transaction</button>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="mb-4 text-xl font-semibold">Set Budget</h2>
            <form onSubmit={handleBudgetSubmit} className="space-y-3">
              <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-hidden ring-0" required placeholder="Category" value={budgetForm.category} onChange={(e) => setBudgetForm({ ...budgetForm, category: e.target.value })} />
              <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-hidden ring-0" required type="number" min="0" step="0.01" placeholder="Limit" value={budgetForm.limit} onChange={(e) => setBudgetForm({ ...budgetForm, limit: e.target.value })} />
              <button className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white transition hover:bg-emerald-700" type="submit">Save Budget</button>
            </form>

            <h3 className="mt-6 text-lg font-semibold">Budgets</h3>
            <ul className="mt-3 space-y-2">
              {budgets.map((budget) => (
                <li key={budget._id} className="rounded-lg bg-slate-50 px-3 py-2"><strong>{budget.category}</strong>: ${budget.limit}</li>
              ))}
            </ul>
          </section>
        </div>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-xl font-semibold">Overview</h2>
          <p className="mt-2 text-sm text-slate-600">{loading ? 'Loading...' : `Showing ${transactions.length} transactions`}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {analytics.categorySpend?.length > 0 ? (
              analytics.categorySpend.map((item) => (
                <div key={item._id} className="rounded-full bg-slate-100 px-3 py-1 text-sm">{item._id}: ${item.totalSpend}</div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No expense categories yet.</p>
            )}
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-xl font-semibold">Recent Transactions</h2>
          {transactions.length > 0 ? (
            <ul className="mt-4 space-y-3">
              {transactions.map((transaction) => (
                <li key={transaction._id} className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3">
                  <div>
                    <strong>{transaction.title}</strong>
                    <div className="text-sm text-slate-500">{transaction.category} • {new Date(transaction.date).toLocaleDateString()}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={transaction.type === 'income' ? 'font-semibold text-emerald-600' : 'font-semibold text-rose-600'}>${transaction.amount}</span>
                    <button className="rounded-lg border border-slate-300 px-3 py-1 text-sm hover:bg-slate-50" onClick={() => handleDelete(transaction._id)}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-slate-500">No transactions yet. Add one to get started.</p>
          )}
        </section>
      </div>
    </div>
  )
}


