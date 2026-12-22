const cors = require('cors')
const express = require('express')
const expenseRoutes = require('./routes/expenseRoutes')
const {
  notFoundHandler,
  errorHandler,
} = require('./middleware/errorHandler')

const app = express()

app.use(cors())
app.use(express.json())
app.use('/api/expenses', expenseRoutes)
app.use(notFoundHandler)
app.use(errorHandler)

module.exports = app
