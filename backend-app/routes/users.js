const express = require('express')
const router = express.Router()
const { connectDB } = require('../db')
const verifyToken = require('../middleware/auth')

const multer = require('multer')
const path = require('path')
const bcrypt = require('bcrypt')


// 🔥 GET USER
router.get('/', verifyToken, async (req, res) => {
  try {

    const pool = await connectDB()

    const result = await pool.request().query(`
      SELECT 
        id,
        username,
        role,
        tanda_tangan
      FROM users
      ORDER BY id DESC
    `)

    res.json(result.recordset)

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: err.message
    })

  }
})


// 🔥 STORAGE
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'assets/ttd')
  },

  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname))
  }
})

const upload = multer({ storage })

// 🔥 TAMBAH USER
router.post('/tambah', upload.single('ttd'), async (req, res) => {

  try {

    const {
      username,
      role,
      password
    } = req.body

    const pool = await connectDB()

    // 🔥 cek username
    const check = await pool.request()
      .input('username', username)
      .query(`
        SELECT id
        FROM users
        WHERE username = @username
      `)

    if (check.recordset.length > 0) {
      return res.status(400).json({
        error: 'Username sudah digunakan'
      })
    }

    // 🔥 hash password
    const hash = await bcrypt.hash(password, 10)

    // 🔥 nama file
    const ttd = req.file
      ? req.file.filename
      : null

    // 🔥 insert
    await pool.request()
      .input('username', username)
      .input('password', hash)
      .input('role', role)
      .input('ttd', ttd)
      .query(`
        INSERT INTO users
        (
          username,
          password,
          role,
          tanda_tangan
        )
        VALUES
        (
          @username,
          @password,
          @role,
          @ttd
        )
      `)

    res.json({
      message: 'User berhasil ditambahkan'
    })

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: err.message
    })

  }
})


router.delete('/:id', verifyToken, async (req, res) => {

  try {

    const id = req.params.id

    const pool = await connectDB()

    // 🔥 cek user
    const check = await pool.request()
      .input('id', id)
      .query(`
        SELECT *
        FROM users
        WHERE id = @id
      `)

    if (check.recordset.length === 0) {
      return res.status(404).json({
        error: 'User tidak ditemukan'
      })
    }

    // 🔥 hapus user
    await pool.request()
      .input('id', id)
      .query(`
        DELETE FROM users
        WHERE id = @id
      `)

    res.json({
      message: 'User berhasil dihapus'
    })

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: err.message
    })

  }

})


router.get('/:id', verifyToken, async (req, res) => {

  try {

    const id = req.params.id

    const pool = await connectDB()

    const result = await pool.request()
      .input('id', id)
      .query(`
        SELECT id, username, role, tanda_tangan
        FROM users
        WHERE id = @id
      `)

    if (result.recordset.length === 0) {
      return res.status(404).json({
        error: 'User tidak ditemukan'
      })
    }

    res.json(result.recordset[0])

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: err.message
    })

  }

})

router.put('/:id', upload.single('ttd'), async (req, res) => {

  try {

    const id = req.params.id

    const {
      username,
      role,
      password_lama,
      password
    } = req.body

    const pool = await connectDB()

    // 🔥 ambil user
    const userResult = await pool.request()
      .input('id', id)
      .query(`
        SELECT *
        FROM users
        WHERE id = @id
      `)

    if (userResult.recordset.length === 0) {
      return res.status(404).json({
        error: 'User tidak ditemukan'
      })
    }

    const user = userResult.recordset[0]

    // 🔥 cek duplicate username
    const check = await pool.request()
      .input('username', username)
      .input('id', id)
      .query(`
        SELECT id
        FROM users
        WHERE username = @username
        AND id <> @id
      `)

    if (check.recordset.length > 0) {
      return res.status(400).json({
        error: 'Username sudah digunakan'
      })
    }

    let hashPassword = user.password

    // 🔥 ganti password
    if (password) {

      const valid = await bcrypt.compare(
        password_lama,
        user.password
      )

      if (!valid) {
        return res.status(400).json({
          error: 'Password lama salah'
        })
      }

      hashPassword = await bcrypt.hash(password, 10)
    }

    // 🔥 upload ttd
    let ttd = user.tanda_tangan

    if (req.file) {
      ttd = req.file.filename
    }

    // 🔥 update
    await pool.request()
      .input('id', id)
      .input('username', username)
      .input('role', role)
      .input('password', hashPassword)
      .input('ttd', ttd)
      .query(`
        UPDATE users
        SET
          username = @username,
          role = @role,
          password = @password,
          tanda_tangan = @ttd
        WHERE id = @id
      `)

    res.json({
      message: 'User berhasil diupdate'
    })

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: err.message
    })

  }
})

module.exports = router