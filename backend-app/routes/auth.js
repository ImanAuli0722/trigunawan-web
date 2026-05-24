const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { connectDB } = require('../db')
const verifyToken = require('../middleware/auth')

const router = express.Router()

const SECRET_KEY = 'SECRET_KEY'

// ===============================
// LOGIN
// ===============================
router.post('/login', async (req, res) => {
  const { username, password } = req.body

  try {
    const pool = await connectDB()

    const result = await pool.request()
      .input('username', username)
      .query(`
        SELECT * 
        FROM users 
        WHERE username = @username
      `)

    const user = result.recordset[0]

    if (!user) {
      return res.json({
        status: 'error',
        message: 'User tidak ditemukan'
      })
    }

    const match = await bcrypt.compare(password, user.password)

    if (!match) {
      return res.json({
        status: 'error',
        message: 'Password salah'
      })
    }

    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role
      },
      SECRET_KEY,
      { expiresIn: '1d' }
    )

    await pool.request()
      .input('username', user.username)
      .query(`
        UPDATE users
        SET 
          is_online = 1,
          last_login = GETDATE(),
          last_activity = GETDATE()
        WHERE username = @username
      `)

    res.json({
      status: 'success',
      message: 'Login berhasil',
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      }
    })

  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    })
  }
})

// ===============================
// UPDATE ACTIVITY
// ===============================
router.post('/activity', verifyToken, async (req, res) => {
  try {
    const pool = await connectDB()

    await pool.request()
      .input('username', req.user.username)
      .query(`
        UPDATE users
        SET 
          is_online = 1,
          last_activity = GETDATE()
        WHERE username = @username
      `)

    res.json({
      status: 'success',
      message: 'Aktivitas user diperbarui'
    })

  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    })
  }
})

// ===============================
// LOGOUT
// ===============================
router.post('/logout', verifyToken, async (req, res) => {
  try {
    const pool = await connectDB()

    await pool.request()
      .input('username', req.user.username)
      .query(`
        UPDATE users
        SET 
          is_online = 0,
          last_logout = GETDATE()
        WHERE username = @username
      `)

    res.json({
      status: 'success',
      message: 'Logout berhasil'
    })

  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    })
  }
})

// ===============================
// ONLINE STATUS
// ===============================
router.get('/online-status', verifyToken, async (req, res) => {
  try {
    const pool = await connectDB()

    const result = await pool.request().query(`
      SELECT 
        id,
        username,
        role,
        is_online,
        last_login,
        last_logout,
        last_activity
      FROM users
      ORDER BY last_activity DESC
    `)

    const users = result.recordset
    const now = new Date()

    const data = users.map(user => {
      const batasOnline = 5 * 60 * 1000
      let status = 'Offline'

      if (user.last_activity) {
        const lastActivity = new Date(user.last_activity)
        const selisih = now - lastActivity

        if (selisih <= batasOnline) {
          status = 'Online'
        }
      }

      return {
        id: user.id,
        username: user.username,
        role: user.role,
        is_online: user.is_online,
        last_login: user.last_login,
        last_logout: user.last_logout,
        last_activity: user.last_activity,
        status
      }
    })

    res.json({
      status: 'success',
      data
    })

  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    })
  }
})

module.exports = router