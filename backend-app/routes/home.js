const express = require('express')
const router = express.Router()
const { connectDB } = require('../db')

const PDFDocument = require('pdfkit')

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
router.get('/stokkainjadi', async (req, res) => {
  try {
    const pool = await connectDB()

    const result = await pool.request().query(`
       select a.NO_BUKTI id,a.No_lot Kode, a.kOdE_warna KodeWarna, a.Warna,a.Kode_KAINJADI KodeKain, 
a.KAINJADI Kain,a.st Kelompok,a.LEBAR_ACTUAL Lebar,a.GRAMASI_ACTUAL Grms,  a.STOK_ROLL Roll,a.stok_berat Qty from V_STOK_KAIN_KIRIM_AKHIR a
where a.STOK_ROLL >0
    `)

 console.log('DATA DB:', result.recordset) // 🔥

    res.json(result.recordset)

  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})


module.exports = router