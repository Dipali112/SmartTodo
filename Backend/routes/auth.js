const express = require('express')
const router = express.Router()
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const db = require('../db')
require('dotenv').config()

// Register API
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Sab fields bharein' })
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10)
    db.query(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, hashedPassword],
      (err, result) => {
        if (err) {
          return res.status(400).json({ message: 'Email already exists' })
        }
        res.json({ message: 'User registered successfully! ✅' })
      }
    )
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// Login API
router.post('/login', (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ message: 'Sab fields bharein' })
  }

  db.query(
    'SELECT * FROM users WHERE email = ?',
    [email],
    async (err, results) => {
      if (err || results.length === 0) {
        return res.status(400).json({ message: 'User not found' })
      }

      const user = results[0]
      const match = await bcrypt.compare(password, user.password)

      if (!match) {
        return res.status(400).json({ message: 'Wrong password' })
      }

      const token = jwt.sign(
        { id: user.id, name: user.name },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      )

      res.json({
        message: 'Login successful! ✅',
        token,
        name: user.name
      })
    }
  )
})

module.exports = router