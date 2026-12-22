const mongoose = require('mongoose')
const Expense = require('../models/Expense')

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const sendErrorResponse = (res, error) => {
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid expense data' })
  }

  console.error('Expense controller error:', error)
  return res.status(500).json({ message: 'Internal server error' })
}

const isRequestObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

const createExpense = async (req, res) => {
  if (!isRequestObject(req.body)) {
    return res.status(400).json({ message: 'Expense details must be an object' })
  }

  try {
    const expense = new Expense(req.body)
    await expense.save()
    return res.status(201).json(expense)
  } catch (error) {
    return sendErrorResponse(res, error)
  }
}

const getExpenses = async (req, res) => {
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
    return sendErrorResponse(res, error)
  }
}

const updateExpense = async (req, res) => {
  const { id } = req.params

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid expense ID' })
  }

  if (!isRequestObject(req.body)) {
    return res.status(400).json({ message: 'Expense details must be an object' })
  }

  try {
    const expense = await Expense.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    })

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' })
    }

    return res.status(200).json(expense)
  } catch (error) {
    return sendErrorResponse(res, error)
  }
}

const deleteExpense = async (req, res) => {
  const { id } = req.params

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid expense ID' })
  }

  try {
    const expense = await Expense.findByIdAndDelete(id)

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' })
    }

    return res.status(200).json({ message: 'Expense deleted successfully' })
  } catch (error) {
    return sendErrorResponse(res, error)
  }
}

module.exports = {
  createExpense,
  getExpenses,
  updateExpense,
  deleteExpense,
}