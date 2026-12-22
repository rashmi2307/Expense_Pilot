const mongoose = require('mongoose')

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

const expenseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    amount: {
      type: Number,
      required: true,
      validate: {
        validator: (amount) => Number.isFinite(amount) && amount > 0,
        message: 'Amount must be greater than zero',
      },
    },
    category: {
      type: String,
      required: true,
      trim: true,
      enum: categories,
    },
    date: {
      type: Date,
      required: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 300,
    },
  },
  { timestamps: true },
)

module.exports = mongoose.model('Expense', expenseSchema)