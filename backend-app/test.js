const express = require('express')
const router = express.Router()
const { connectDB } = require('../db')
const verifyToken = require('../middleware/auth')

// 🔥 GET DATA
router.get('/', verifyToken, async (req, res) => {
  try {
    const pool = await connectDB()

    const result = await pool.request().query(`
      SELECT 
        a.KAS as Jenis,
        a.NO_BUKTI as NoBukti,
        a.Tanggal,
        a.STATUS_BAYAR as Via,
        a.Bank,
        SUM(a.jumlah_bayar) as Jumlah,
        b.dibuat_by,
        b.diperiksa_by,
        b.diketahui_by,
        b.disetujui_by
      FROM V_KAS a
      LEFT JOIN approval_kas_kecil b ON a.NO_BUKTI = b.nobukti
      WHERE CAST(a.TANGGAL AS DATE) >= DATEADD(DAY, -120, GETDATE())
      GROUP BY 
        a.KAS,a.NO_BUKTI,a.Tanggal,a.STATUS_BAYAR,a.Bank,
        b.dibuat_by,b.diperiksa_by,b.diketahui_by,b.disetujui_by
      ORDER BY a.Tanggal DESC
    `)

 console.log('DATA DB:', result.recordset) // 🔥

    res.json(result.recordset)

  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router