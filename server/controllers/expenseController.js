const mongoose = require('mongoose')
const Expense = require('../models/Expense')

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const isRequestObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

const requiredExpenseFields = ['title', 'amount', 'category', 'date']

const createExpenseError = (code) => {
  const error = new Error(code)
  error.code = code
  return error
}

const createExpense = async (req, res, next) => {
  if (!isRequestObject(req.body)) {
    return next(createExpenseError('INVALID_EXPENSE_BODY'))
  }

  try {
    const expense = new Expense(req.body)
    await expense.save()
    return res.status(201).json(expense)
  } catch (error) {
    return next(error)
  }
}

const getExpenses = async (req, res, next) => {
  try {
    const filter = {}
    const search =
      typeof req.query.search === 'string' ? req.query.search.trim() : ''
    const category =
      typeof req.query.category === 'string' ? req.query.category.trim() : ''

    if (search) {
      filter.title = { $regex: escapeRegex(search), $options: 'i' }
    }

    if (category) {
      filter.category = category
    }

    const expenses = await Expense.find(filter).sort({ date: -1 })
    return res.status(200).json(expenses)
  } catch (error) {
    return next(error)
  }
}

const updateExpense = async (req, res, next) => {
  const { id } = req.params

  if (!mongoose.isValidObjectId(id)) {
    return next(createExpenseError('INVALID_EXPENSE_ID'))
  }

  if (!isRequestObject(req.body)) {
    return next(createExpenseError('INVALID_EXPENSE_BODY'))
  }

  const hasAllRequiredFields = requiredExpenseFields.every((field) =>
    Object.prototype.hasOwnProperty.call(req.body, field),
  )

  if (!hasAllRequiredFields) {
    return next(createExpenseError('INCOMPLETE_EXPENSE'))
  }

  try {
    const expense = await Expense.findById(id)

    if (!expense) {
      return next(createExpenseError('EXPENSE_NOT_FOUND'))
    }

    expense.set(req.body)
    await expense.save()
    return res.status(200).json(expense)
  } catch (error) {
    return next(error)
  }
}

const deleteExpense = async (req, res, next) => {
  const { id } = req.params

  if (!mongoose.isValidObjectId(id)) {
    return next(createExpenseError('INVALID_EXPENSE_ID'))
  }

  try {
    const expense = await Expense.findByIdAndDelete(id)

    if (!expense) {
      return next(createExpenseError('EXPENSE_NOT_FOUND'))
    }

    return res.status(200).json({ message: 'Expense deleted successfully' })
  } catch (error) {
    return next(error)
  }
}

module.exports = {
  createExpense,
  getExpenses,
  updateExpense,
  deleteExpense,
}