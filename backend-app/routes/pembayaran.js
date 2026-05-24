const express = require('express')
const router = express.Router()
const { connectDB } = require('../db')
const verifyToken = require('../middleware/auth')

// 🔥 GET DATA
router.get('/', verifyToken, async (req, res) => {
  try {
    const pool = await connectDB()

    const result = await pool.request().query(`
  SELECT ('Biaya') Jenis, NamaPerkiraan,('')Nama,format(a.Tanggal,'MMM') Bulan,Year(a.Tanggal) Tahun,
        SUM(case when a.KAS IN ('KAS KELUAR') THEN A.jumlah_bayar ELSE 0 END)  AS Total
      FROM V_LEDGER a
      WHERE  YEAR(TANGGAL) = year(getdate())
	 and a.kas='KAS KELUAR'  
	and a.NO_BUKTI NOT like 'KKB%'
      GROUP BY NAMAPERKIRAAN,format(a.Tanggal,'MMM') ,Year(a.Tanggal) 
	  union all
	   SELECT  ('Pembelian Rutin') Jenis, NamaPerkiraan ,Nama,format(a.Tanggal,'MMM')  Bulan,Year(a.Tanggal) Tahun,
        SUM(case when a.KAS IN ('KAS KELUAR') THEN A.jumlah_bayar ELSE 0 END)  AS Total
      FROM V_LEDGER a
      WHERE  YEAR(TANGGAL) =year(getdate())
	 and a.kas='KAS KELUAR'
	 and a.NO_BUKTI like 'KKB%'
      GROUP BY NAMAPERKIRAAN,Nama,format(a.Tanggal,'MMM') ,Year(a.Tanggal) 
    `)

 console.log('DATA DB:', result.recordset) // 🔥

    res.json(result.recordset)

  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router