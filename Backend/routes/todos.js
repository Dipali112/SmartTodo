const express = require('express')
const router = express.Router()
const db = require('../db')
const jwt = require('jsonwebtoken')
require('dotenv').config()

// Middleware - token verify karo
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization']
  if (!token) {
    return res.status(401).json({ message: 'Token nahi hai' })
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.userId = decoded.id
    req.userName = decoded.name
    next()
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' })
  }
}

// GET all todos
router.get('/', verifyToken, (req, res) => {
  db.query(
    'SELECT * FROM todos WHERE user_id = ? ORDER BY created_at DESC',
    [req.userId],
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Server error' })
      res.json(results)
    }
  )
})

// ADD todo
router.post('/', verifyToken, (req, res) => {
  const { task, date } = req.body
  if (!task) return res.status(400).json({ message: 'Task likhein' })

  db.query(
    'INSERT INTO todos (user_id, task, date) VALUES (?, ?, ?)',
    [req.userId, task, date],
    (err, result) => {
      if (err) return res.status(500).json({ message: 'Server error' })
      res.json({ message: 'Todo added! ✅', id: result.insertId })
    }
  )
})

// MARK as done
router.put('/:id', verifyToken, (req, res) => {
  const { is_done } = req.body
  db.query(
    'UPDATE todos SET is_done = ? WHERE id = ? AND user_id = ?',
    [is_done, req.params.id, req.userId],
    (err) => {
      if (err) return res.status(500).json({ message: 'Server error' })
      res.json({ message: 'Todo updated! ✅' })
    }
  )
})

// DELETE todo
router.delete('/:id', verifyToken, (req, res) => {
  db.query(
    'DELETE FROM todos WHERE id = ? AND user_id = ?',
    [req.params.id, req.userId],
    (err) => {
      if (err) return res.status(500).json({ message: 'Server error' })
      res.json({ message: 'Todo deleted! ✅' })
    }
  )
})

module.exports = router