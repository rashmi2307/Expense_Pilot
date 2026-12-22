
require('dotenv').config()

const mongoose = require('mongoose')
const app = require('./app')
const PORT = process.env.PORT || 5000

const startServer = async () => {
  await mongoose.connect(process.env.MONGODB_URI)
  console.log('Connected to MongoDB')

  return app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
  })
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Failed to start server:', error.message)
    process.exitCode = 1
  })
}

module.exports = { startServer }