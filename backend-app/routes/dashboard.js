const express = require('express')
const { connectDB } = require('../db')

const router = express.Router()
const verifyToken = require('../middleware/auth')
const updateActivityMiddleware = require('../middleware/updateActivityMiddleware')

router.get('/summary',verifyToken,updateActivityMiddleware, async (req, res) => {
  try {
    const pool = await connectDB()

const result = await pool.request().query(`
  SELECT 
    ISNULL(SUM(DEBIT),0) AS kasMasuk,
    ISNULL(SUM(KREDIT),0) AS kasKeluar
  FROM V_KAS_KECIL
  WHERE MONTH(TANGGAL) = MONTH(GETDATE())
  AND YEAR(TANGGAL) = YEAR(GETDATE())
`)

const kasMasuk = result.recordset[0].kasMasuk
const kasKeluar = result.recordset[0].kasKeluar

const result1 = await pool.request().query(`
  SELECT 
    ISNULL(SUM(DEBIT),0) AS kasMasuk,
    ISNULL(SUM(KREDIT),0) AS kasKeluar
  FROM V_KAS_KECIL
WHERE MONTH(TANGGAL) =MONTH(DATEADD(MONTH, -1, GETDATE()))
AND YEAR(TANGGAL) = YEAR(DATEADD(MONTH, -1, GETDATE()))
`)

const kasMasuk1 = result1.recordset[0].kasMasuk
const kasKeluar1 = result1.recordset[0].kasKeluar

    // 🔥 Saldo
    const saldo = await pool.request().query(`
      SELECT ISNULL(SUM(DEBIT-KREDIT),0) AS total
      FROM V_KAS_KECIL
      WHERE CAST(TANGGAL AS DATE) <= CAST(GETDATE() AS DATE)
    `)

    // 🔥 User
    const user = await pool.request().query(`
      SELECT COUNT(*) AS total FROM users
    `)

       

    res.json({
      kasMasuk,
      kasKeluar,
      kasMasuk1,
      kasKeluar1,
      saldo: saldo.recordset[0].total,
      user: user.recordset[0].total
    })

  } catch (err) {
     console.error('ERROR SUMMARY:', err) // 🔥 WAJIB
    res.status(500).json({ error: err.message })
  }
})



// 🔥 DATA debit kredit per bulan
router.get('/kasmasuk/bulanini',verifyToken, async (req, res) => {
  try {
    const pool = await connectDB()

    const result = await pool.request().query(`
 SELECT a.Nama,a.NO_BUKTI NoBukti,a.Keterangan,
        CAST(A.TANGGAL AS DATE) AS Tanggal,
		a.DEBIT  AS debit
FROM v_kas_kecil a
      WHERE MONTH(TANGGAL) = MONTH(GETDATE())
      AND YEAR(TANGGAL) = YEAR(GETDATE())
	  and kas like '%KAS%MASUK%'
      ORDER BY Tanggal
    `)
    res.json(result.recordset)

  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// 🔥 DATA debit kredit per bulan
router.get('/kasmasuk/bulanlalu',verifyToken, async (req, res) => {
  try {
    const pool = await connectDB()

    const result = await pool.request().query(`
 SELECT a.Nama,a.NO_BUKTI NoBukti,a.Keterangan,
        CAST(A.TANGGAL AS DATE) AS Tanggal,
		a.DEBIT  AS debit
FROM v_kas_kecil a
WHERE MONTH(TANGGAL) =MONTH(DATEADD(MONTH, -1, GETDATE()))
AND YEAR(TANGGAL) = YEAR(DATEADD(MONTH, -1, GETDATE()))
	  and kas like '%KAS%MASUK%'
      ORDER BY Tanggal
    `)
    res.json(result.recordset)

  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})



// 🔥 DATA debit kredit per bulan
router.get('/kaskeluar/bulanini',verifyToken, async (req, res) => {
  try {
    const pool = await connectDB()

    const result = await pool.request().query(`
 SELECT a.Nama,a.NO_BUKTI NoBukti,a.Keterangan,
        CAST(A.TANGGAL AS DATE) AS Tanggal,
		a.KREDIT  AS kredit
FROM v_kas_kecil a
      WHERE MONTH(TANGGAL) = MONTH(GETDATE())
      AND YEAR(TANGGAL) = YEAR(GETDATE())
	  and kas like '%KAS%KELUAR%'
      ORDER BY Tanggal
    `)
    res.json(result.recordset)

  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})



// 🔥 DATA debit kredit per bulan
router.get('/kaskeluar/bulanlalu',verifyToken, async (req, res) => {
  try {
    const pool = await connectDB()

    const result = await pool.request().query(`
 SELECT a.Nama,a.NO_BUKTI NoBukti,a.Keterangan,
        CAST(A.TANGGAL AS DATE) AS Tanggal,
		a.KREDIT  AS kredit
FROM v_kas_kecil a
WHERE MONTH(TANGGAL) =MONTH(DATEADD(MONTH, -1, GETDATE()))
AND YEAR(TANGGAL) = YEAR(DATEADD(MONTH, -1, GETDATE()))
	  and kas like '%KAS%KELUAR%'
      ORDER BY Tanggal
    `)
    res.json(result.recordset)

  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})


router.get('/mutasihutang',verifyToken, async (req, res) => {
  try {
         
  const pool = await connectDB()

  // 🔥 MUTASI HUTANG
const now1 = new Date()

// bulan sebelumnya
const bulanSebelumnya = new Date(
  now1.getFullYear(),
  now1.getMonth() - 1,
  1
)

// tanggal awal bulan sebelumnya
const tglAwal1 = `${bulanSebelumnya.getFullYear()}-${String(bulanSebelumnya.getMonth() + 1).padStart(2, '0')}-01`

// tanggal akhir bulan sebelumnya
const lastDay1 = new Date(
  bulanSebelumnya.getFullYear(),
  bulanSebelumnya.getMonth() + 1,
  0
)

const tglAkhir1 = `${lastDay1.getFullYear()}-${String(lastDay1.getMonth() + 1).padStart(2, '0')}-${String(lastDay1.getDate()).padStart(2, '0')}`
 
const mutasiHutang = await pool.request()
  .input('Tgl_Awal', tglAwal1)
  .input('Tgl_Akhir', tglAkhir1)
  .input('pajak', 1)
  .input('nama_pt', 'OTI')
  .execute('MUTASI_HUTANG_NEW')
  console.log('DATA HUTANG:', mutasiHutang.recordset)

   const data = mutasiHutang.recordset

// 🔥 GROUP PER SUPPLIER

const hutangMap = new Map()

data.forEach(item => {
    const nama = item.Nama || 'UNKNOWN'
 const nilai = Number(item.SALDO_AKHIR) || 0
 hutangMap.set(nama, (hutangMap.get(nama) || 0) + nilai)

})

// 🔥 UBAH KE ARRAY
const hutangList = Array.from(hutangMap, ([nama, total]) => ({
  nama,
  total
}))

const hutangTop10 = hutangList
  .sort((a, b) => b.total - a.total)
  .slice(0, 10)

// 🔥 TOTAL SEMUA
const totalHutang = hutangList.reduce((sum, i) => sum + i.total, 0)

    res.json({
      hutangTotal: totalHutang,
      hutangList,
      hutangTop10
    })

  } catch (err) {
     console.error('ERROR SUMMARY:', err) // 🔥 WAJIB
    res.status(500).json({ error: err.message })
  }
})




router.get('/mutasibarang',verifyToken, async (req, res) => {
  try {
         
  const pool = await connectDB()

      const jenisParam = String(req.query.jenis || 'BATU BARA').trim().toUpperCase()

    const allowedJenis = ['BATU BARA', 'OBAT', 'PLASTIK']

    const jenis = allowedJenis.includes(jenisParam)
      ? jenisParam
      : 'BATU BARA'

  // 🔥 MUTASI barang umum
const now1 = new Date()

// bulan sebelumnya
const bulanSebelumnya = new Date(
  now1.getFullYear(),
  now1.getMonth() - 1,
  1
)

// tanggal awal bulan sebelumnya
const tglAwal1 = `${bulanSebelumnya.getFullYear()}-${String(bulanSebelumnya.getMonth() + 1).padStart(2, '0')}-01`

// tanggal akhir bulan sebelumnya
const lastDay1 = new Date(
  bulanSebelumnya.getFullYear(),
  bulanSebelumnya.getMonth() + 1,
  0
)

const tglAkhir1 = `${lastDay1.getFullYear()}-${String(lastDay1.getMonth() + 1).padStart(2, '0')}-${String(lastDay1.getDate()).padStart(2, '0')}`
 
const mutasiBarang = await pool.request()
  .input('Tgl_awal', tglAwal1)
  .input('Tgl_akhir', tglAkhir1)
  .input('JENIS', jenis)
  .input('NAMA_BARANG', '%')
  .input('KODEBARANG', '%')
  .execute('MUTASI_BARANG_NEW_BONUS')
  console.log('DATA BARANG:', mutasiBarang.recordset)

   const data = mutasiBarang.recordset

// 🔥 GROUP PER SUPPLIER

const barangMap = new Map()

data.forEach(item => {
  const nama = item.NamaBarangD || 'UNKNOWN'
  const qty = Number(item.QTY_STOK) || 0
  const rupiah = Number(item.RP_STOK) || 0

    const qtyBeli = Number(item.QTY_BELI) || 0
  const qtyPakai = Number(item.QTY_PAKAI) || 0
  const qtySo = Number(item.QTY_SO) || 0

  if (!barangMap.has(nama)) {
    barangMap.set(nama, {
      nama,
      total: 0,
      totalRp: 0,
        qtyBeli: 0,
      qtyPakai: 0,
      qtySo: 0
    })
  }

  const current = barangMap.get(nama)

  current.total += qty
  current.totalRp += rupiah
})
// 🔥 UBAH KE ARRAY
const barangList = Array.from(barangMap.values())

const barangTop20 = [...barangList]
  .sort((a, b) => b.totalRp - a.totalRp)
  .slice(0, 20)

  const barangTop20Qty = [...barangList]
  .sort((a, b) => b.total - a.total)
  .slice(0, 20)

// 🔥 TOTAL SEMUA

const totalBarang = barangList.reduce((sum, i) => sum + i.total, 0)

const totalBarangRp = barangList.reduce((sum, i) => sum + i.totalRp, 0)

const barangTotalBeli = barangList.reduce((sum, i) => sum + i.qtyBeli, 0)
const barangTotalPakai = barangList.reduce((sum, i) => sum + i.qtyPakai, 0)
const barangTotalSo = barangList.reduce((sum, i) => sum + i.qtySo, 0)



res.json({
  barangTotal: totalBarang,
  barangTotalRp :totalBarangRp,
  barangTotalBeli,
  barangTotalPakai,
  barangTotalSo,
  barangList,
  barangTop20,
  barangTop20Qty
})

  } catch (err) {
     console.error('ERROR MUTASI BARANG:', err) // 🔥 WAJIB
    res.status(500).json({ error: err.message })
  }
})





// 🔥 DATA debit kredit per bulan
router.get('/debitkredit',verifyToken, async (req, res) => {
  try {
    const pool = await connectDB()

    const result = await pool.request().query(`
 SELECT ISNULL(R.NO_REKENING1,R.BANK) Rekening,a.Nama,a.NO_BUKTI NoBukti,a.Keterangan,
        CAST(A.TANGGAL AS DATE) AS Tanggal,
        SUM(case when a.KAS IN ('KAS MASUK') THEN A.jumlah_bayar ELSE 0 END)  AS debit,
        SUM(case when a.KAS IN ('KAS KELUAR') THEN A.jumlah_bayar ELSE 0 END) AS kredit
      FROM V_LEDGER a
	  LEFT OUTER JOIN REKENING_BANK R ON A.NOCOA_BANK =R.NOCOA
      WHERE MONTH(TANGGAL) = MONTH(GETDATE())
      AND YEAR(TANGGAL) = YEAR(GETDATE())
      GROUP BY ISNULL(R.NO_REKENING1,R.BANK) ,a.Nama,a.NO_BUKTI,  CAST(a.TANGGAL AS DATE),a.Keterangan
      ORDER BY Tanggal
    `)
    res.json(result.recordset)

  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})



router.get('/mutasipiutang',verifyToken, async (req, res) => {
  try {
         
  const pool = await connectDB()

  // 🔥 MUTASI HUTANG
const now1 = new Date()

// bulan sebelumnya
const bulanSebelumnya = new Date(
  now1.getFullYear(),
  now1.getMonth() - 1,
  1
)

// tanggal awal bulan sebelumnya
const tglAwal1 = `${bulanSebelumnya.getFullYear()}-${String(bulanSebelumnya.getMonth() + 1).padStart(2, '0')}-01`

// tanggal akhir bulan sebelumnya
const lastDay1 = new Date(
  bulanSebelumnya.getFullYear(),
  bulanSebelumnya.getMonth() + 1,
  0
)

const tglAkhir1 = `${lastDay1.getFullYear()}-${String(lastDay1.getMonth() + 1).padStart(2, '0')}-${String(lastDay1.getDate()).padStart(2, '0')}`


const mutasiPiutang = await pool.request()
  .input('Tgl_Awal', tglAwal1)
  .input('Tgl_Akhir', tglAkhir1)
  .input('pajak', 1)
  .execute('MUTASI_PIUTANG')
  console.log('DATA PIUTANG:', mutasiPiutang.recordset)

   const datapiutang = mutasiPiutang.recordset

// 🔥 GROUP PER SUPPLIER

const piutangMap = new Map()

datapiutang.forEach(item => {
    const nama = item.Nama || 'UNKNOWN'
 const nilai = Number(item.SALDO_AKHIR) || 0
 piutangMap.set(nama, (piutangMap.get(nama) || 0) + nilai)

})

// 🔥 UBAH KE ARRAY
const piutangList = Array.from(piutangMap, ([nama, total]) => ({
  nama,
  total
}))

const piutangTop10 = piutangList
  .sort((a, b) => b.total - a.total)
  .slice(0, 10)

// 🔥 TOTAL SEMUA
const totalPiutang = piutangList.reduce((sum, i) => sum + i.total, 0)

    res.json({
      piutangTotal: totalPiutang,
      piutangList,
      piutangTop10
    })

  } catch (err) {
     console.error('ERROR Piutang:', err) // 🔥 WAJIB
    res.status(500).json({ error: err.message })
  }
})


module.exports = router