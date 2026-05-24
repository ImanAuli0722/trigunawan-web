const express = require('express')
const router = express.Router()
const { connectDB } = require('../db')
const verifyToken = require('../middleware/auth')
const PDFDocument = require('pdfkit')
const updateActivityMiddleware = require('../middleware/updateActivityMiddleware')

// ================= FORMAT HELPERS =================
function formatTanggalIndo(dateStr) {
  const date = new Date(dateStr)

  const bulan = [
    'Jan','Feb','Mar','Apr','Mei','Jun',
    'Jul','Agu','Sep','Okt','Nov','Des'
  ]

  return `${date.getDate()}-${bulan[date.getMonth()]}-${date.getFullYear()}`
}

function formatNumber(val) {
  return new Intl.NumberFormat('id-ID').format(val || 0)
}


// 🔥 GET DATA
router.get('/', verifyToken,updateActivityMiddleware, async (req, res) => {
  try {
    const pool = await connectDB()

    const result = await pool.request().query(`
         SELECT 
    cast(t1.Tanggal as date) Tanggal,
    (
        SELECT ISNULL(SUM(DEBIT - KREDIT),0)
        FROM V_KAS_KECIL t2
        WHERE CAST(t2.TANGGAL AS DATE) <= CAST(t1.TANGGAL AS DATE)
    ) AS jumlah,
	a.dibuat_by,
	ub.role rolebuat,
	a.diperiksa_by,
	up.role roleperiksa,
    a.diketahui_by,
	uk.role roleketahui,
    a.disetujui_by,
	us.role rolesetujui
FROM V_KAS_KECIL t1
LEFT JOIN approval_kas_kecil a 
    ON CAST(t1.TANGGAL AS DATE) = cast(a.tgl_awal as date)
	left outer join users ub on a.dibuat_by=ub.username
		left outer join users up on a.diperiksa_by=up.username
	left outer join users uk on a.diketahui_by=uk.username
		left outer join users us on a.disetujui_by=us.username
WHERE CAST(t1.TANGGAL AS DATE) >= DATEADD(DAY, -30, GETDATE())
GROUP BY cast(t1.Tanggal as date),
	a.dibuat_by,
	ub.role,
	a.diperiksa_by,
	up.role,
    a.diketahui_by,
	uk.role,
    a.disetujui_by,
	us.role
ORDER BY cast(t1.Tanggal as date) DESC
    `)

 console.log('DATA DB:', result.recordset) // 🔥

    res.json(result.recordset)

  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})


module.exports = router