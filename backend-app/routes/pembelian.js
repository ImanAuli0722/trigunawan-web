const express = require('express')
const router = express.Router()
const { connectDB } = require('../db')
const verifyToken = require('../middleware/auth')

// 🔥 GET DATA
router.get('/', verifyToken, async (req, res) => {
  try {
    const pool = await connectDB()

    const result = await pool.request().query(`
  SELECT a.Jenis,  a.Nama NamaSupplier,a.NamaPerkiraan,format(a.tanggal,'MMM') Bulan,format(a.tanggal,'yyyy') Tahun, sum(A.TOTAL) Total
        FROM V_STPB_APPROVE a
				where year(a.tanggal)=year(getdate())
		group by a.Jenis, a.Nama,a.NamaPerkiraan,format(a.tanggal,'MMM') ,format(a.tanggal,'yyyy') 
    `)

 console.log('DATA DB:', result.recordset) // 🔥

    res.json(result.recordset)

  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router