
const dns = require("node:dns/promises");
dns.setServers(["1.1.1.1", "8.8.8.8"]);


require('dotenv').config()

const cors = require('cors')
const express = require('express')
const mongoose = require('mongoose')
const expenseRoutes = require('./routes/expenseRoutes')
const {
  notFoundHandler,
  errorHandler,
} = require('./middleware/errorHandler')

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())
app.use('/api/expenses', expenseRoutes)
app.use(notFoundHandler)
app.use(errorHandler)

const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('Connected to MongoDB')

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`)
    })
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error.message)
    process.exit(1)
  }
}

startServer()