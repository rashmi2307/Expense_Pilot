import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
})

const expensesUrl = '/api/expenses'

export const getExpenses = async (filters = {}) => {
  const response = await api.get(expensesUrl, {
    params: {
      search: filters.search,
      category: filters.category,
    },
  })

  return response.data
}

export const createExpense = async (data) => {
  const response = await api.post(expensesUrl, data)
  return response.data
}

export const updateExpense = async (id, data) => {
  const response = await api.put(`${expensesUrl}/${id}`, data)
  return response.data
}

export const deleteExpense = async (id) => {
  const response = await api.delete(`${expensesUrl}/${id}`)
  return response.data
}