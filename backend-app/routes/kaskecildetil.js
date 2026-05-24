const express = require('express')
const router = express.Router()
const { connectDB } = require('../db')
const verifyToken = require('../middleware/auth')
const PDFDocument = require('pdfkit')
const allowRoles = require('../middleware/allowRoles')


// 🔥 GET DETAIL / MUTASI KAS KECIL
router.get('/detail', verifyToken, async (req, res) => {
  try {
    const { tgl_awal, tgl_akhir } = req.query

    const pool = await connectDB()

    const result = await pool.request()
      .input('tgl_awal', tgl_awal)
      .input('tgl_akhir', tgl_akhir)
      .query(`
        EXEC MUTASI_KAS_KECIL 
          @tgl_awal = @tgl_awal,
          @tgl_akhir = @tgl_akhir
      `)

    console.log('DETAIL KAS KECIL:', result.recordset)

    res.json(result.recordset)

  } catch (err) {
    console.error(err)
    res.status(500).json({
      error: err.message
    })
  }
})



// 🔥 APPROVAL
router.get('/approval',verifyToken,  async (req, res) => {
  const { tgl_awal, tgl_akhir } = req.query

  const pool = await connectDB()

  const result = await pool.request()
    .input('tgl_awal', tgl_awal)
    .input('tgl_akhir', tgl_akhir)
    .query(`
      SELECT *
      FROM approval_kas_kecil
      WHERE tgl_awal = @tgl_awal
        AND tgl_akhir = @tgl_akhir
    `)

  res.json(result.recordset)
})

router.post('/approval/dibuat',
  verifyToken,
  allowRoles('admin keuangan'),
   async (req, res) => {
  const { tgl_awal, tgl_akhir } = req.body
 const user = req.user.username   // 🔥 ambil dari token
  const pool = await connectDB()

  // CEK DATA
  const check = await pool.request()
    .input('tgl_awal', tgl_awal)
    .input('tgl_akhir', tgl_akhir)
    .query(`
      SELECT 1 FROM approval_kas_kecil
      WHERE tgl_awal = @tgl_awal
      AND tgl_akhir = @tgl_akhir
    `)

  if (check.recordset.length === 0) {
    // INSERT
    await pool.request()
      .input('tgl_awal', tgl_awal)
      .input('tgl_akhir', tgl_akhir)
      .input('user', user)
      .query(`
        INSERT INTO approval_kas_kecil
        (tgl_awal, tgl_akhir, dibuat_by, dibuat_at)
        VALUES
        (@tgl_awal, @tgl_akhir, @user, GETDATE())
      `)
  } else {
    // UPDATE
    await pool.request()
      .input('tgl_awal', tgl_awal)
      .input('tgl_akhir', tgl_akhir)
      .input('user', user)
      .query(`
        UPDATE approval_kas_kecil
        SET dibuat_by = @user,
            dibuat_at = GETDATE()
        WHERE tgl_awal = @tgl_awal
        AND tgl_akhir = @tgl_akhir
      `)
  }

  res.json({ message: 'Dibuat saved' })
})

router.post('/approval/diperiksa',verifyToken,
    allowRoles('keuangan', 'supervisor'),
  async (req, res) => {
  const { tgl_awal, tgl_akhir } = req.body
 const user = req.user.username   // 🔥 ambil dari token
  const pool = await connectDB()

  // CEK DATA
  const check = await pool.request()
    .input('tgl_awal', tgl_awal)
    .input('tgl_akhir', tgl_akhir)
    .query(`
      SELECT 1 FROM approval_kas_kecil
      WHERE tgl_awal = @tgl_awal
      AND tgl_akhir = @tgl_akhir
    `)

  if (check.recordset.length === 0) {
    // INSERT
    await pool.request()
      .input('tgl_awal', tgl_awal)
      .input('tgl_akhir', tgl_akhir)
      .input('user', user)
      .query(`
        INSERT INTO approval_kas_kecil
        (tgl_awal, tgl_akhir, diperiksa_by, diperiksa_at)
        VALUES
        (@tgl_awal, @tgl_akhir, @user, GETDATE())
      `)
  } else {
    // UPDATE
    await pool.request()
      .input('tgl_awal', tgl_awal)
      .input('tgl_akhir', tgl_akhir)
      .input('user', user)
      .query(`
        UPDATE approval_kas_kecil
        SET diperiksa_by = @user,
            diperiksa_at = GETDATE()
        WHERE tgl_awal = @tgl_awal
        AND tgl_akhir = @tgl_akhir
      `)
  }

  res.json({ message: 'Diperiksa saved' })
})


router.post('/approval/diketahui',verifyToken,
    allowRoles('kabag akunting'),
  async (req, res) => {
  const { tgl_awal, tgl_akhir } = req.body
 const user = req.user.username   // 🔥 ambil dari token
  const pool = await connectDB()

  // CEK DATA
  const check = await pool.request()
    .input('tgl_awal', tgl_awal)
    .input('tgl_akhir', tgl_akhir)
    .query(`
      SELECT 1 FROM approval_kas_kecil
      WHERE tgl_awal = @tgl_awal
      AND tgl_akhir = @tgl_akhir
    `)

  if (check.recordset.length === 0) {
    // INSERT
    await pool.request()
      .input('tgl_awal', tgl_awal)
      .input('tgl_akhir', tgl_akhir)
      .input('user', user)
      .query(`
        INSERT INTO approval_kas_kecil
        (tgl_awal, tgl_akhir, diketahui_by, diketahui_at)
        VALUES
        (@tgl_awal, @tgl_akhir, @user, GETDATE())
      `)
  } else {
    // UPDATE
    await pool.request()
      .input('tgl_awal', tgl_awal)
      .input('tgl_akhir', tgl_akhir)
      .input('user', user)
      .query(`
        UPDATE approval_kas_kecil
        SET diketahui_by = @user,
            diketahui_at = GETDATE()
        WHERE tgl_awal = @tgl_awal
        AND tgl_akhir = @tgl_akhir
      `)
  }

  res.json({ message: 'Diketahui saved' })
})

router.post('/approval/disetujui',verifyToken, 
    allowRoles('direktur'),
  async (req, res) => {
  const { tgl_awal, tgl_akhir } = req.body
 const user = req.user.username   // 🔥 ambil dari token

  const pool = await connectDB()

  const check = await pool.request()
    .input('tgl_awal', tgl_awal)
    .input('tgl_akhir', tgl_akhir)
    .query(`
      SELECT 1 FROM approval_kas_kecil
      WHERE tgl_awal = @tgl_awal
      AND tgl_akhir = @tgl_akhir
    `)

  if (check.recordset.length === 0) {
    // INSERT kalau belum ada
    await pool.request()
      .input('tgl_awal', tgl_awal)
      .input('tgl_akhir', tgl_akhir)
      .input('user', user)
      .query(`
        INSERT INTO approval_kas_kecil
        (tgl_awal, tgl_akhir, disetujui_by, disetujui_at)
        VALUES
        (@tgl_awal, @tgl_akhir, @user, GETDATE())
      `)
  } else {
    // UPDATE kalau sudah ada
    await pool.request()
      .input('tgl_awal', tgl_awal)
      .input('tgl_akhir', tgl_akhir)
      .input('user', user)
      .query(`
        UPDATE approval_kas_kecil
        SET disetujui_by = @user,
            disetujui_at = GETDATE()
        WHERE tgl_awal = @tgl_awal
        AND tgl_akhir = @tgl_akhir
      `)
  }

  res.json({ message: 'Disetujui saved' })
})



module.exports = router