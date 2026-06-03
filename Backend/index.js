const express = require('express')
const cors = require('cors')
require('dotenv').config()

const app = express()

app.use(cors())
app.use(express.json())

// Routes
const authRoutes = require('./routes/auth')
app.use('/api/auth', authRoutes)

const todoRoutes = require('./routes/todos')
app.use('/api/todos', todoRoutes)

// Test route
app.get('/', (req, res) => {
  res.send('SmartTodo Backend is running! 🚀')
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Server started on port ${PORT} ✅`)
})