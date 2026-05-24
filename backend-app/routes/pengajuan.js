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
        a.NoBukti as NoBukti,a.NoBuktiD,a.NamaSupplier,a.kategori,
        a.Tanggal,
        a.Via,
        a.NoRekening,
		a.Keterangan,
        SUM(a.Jumlah) as Jumlah,
     isnull(a.dibuat_by,'')dibuat_by,
        isnull(a.diperiksa_by,'')diperiksa_by,
        isnull(a.diketahui_by,'') diketahui_by,
        isnull(a.disetujui_by,'') disetujui_by
      FROM V_PEMBAYARAN a
      WHERE 
	  A.VIA<>'CASH'
    and CAST(a.Tanggal AS DATE)  >= DATEADD(DAY, -30, GETDATE())
      GROUP BY 
         a.NoBukti,a.NoBuktiD,a.NamaSupplier,a.kategori,
        a.Tanggal,
        a.Via,
        a.NoRekening,a.Keterangan,
        a.dibuat_by,a.diperiksa_by,a.diketahui_by,a.disetujui_by
      ORDER BY a.Tanggal DESC
    `)

 console.log('DATA DB:', result.recordset) // 🔥

    res.json(result.recordset)

  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ===============================
// APPROVAL KAS
// KKB → pelunasan_hutang_h
// KKL → pengeluaran_kas_d
// ===============================
router.post('/approval/:step', verifyToken, async (req, res) => {
  try {
    const { step } = req.params
    const { NoBukti, NoBuktiD } = req.body

    if (!NoBukti) {
      return res.status(400).json({
        status: 'error',
        message: 'NoBukti wajib dikirim'
      })
    }

    const noBuktiUpper = String(NoBukti).trim().toUpperCase()
    const username = req.user.username
    const role = String(req.user.role || '').trim().toLowerCase()

    // ===============================
    // TENTUKAN TABLE BERDASARKAN AWALAN NOBUKTI
    // ===============================
    let tableName = null

    if (noBuktiUpper.startsWith('KKB')) {
      tableName = 'pelunasan_hutang_h'
    } else if (noBuktiUpper.startsWith('KKL')) {
      tableName = 'pengeluaran_kas1'
    } else {
      return res.status(400).json({
        status: 'error',
        message: 'NoBukti tidak valid. Awalan harus KKB atau KKL.'
      })
    }

    // ===============================
    // FIELD APPROVAL + ROLE
    // ===============================
    const approvalMap = {
      dibuat: {
        by: 'dibuat_by',
        at: 'dibuat_at',
        allowedRoles: ['admin keuangan']
      },
      diperiksa: {
        by: 'diperiksa_by',
        at: 'diperiksa_at',
        allowedRoles: ['keuangan', 'supervisor']
      },
      diketahui: {
        by: 'diketahui_by',
        at: 'diketahui_at',
        allowedRoles: ['kabag akunting']
      },
      disetujui: {
        by: 'disetujui_by',
        at: 'disetujui_at',
        allowedRoles: ['direktur']
      }
    }

    const approval = approvalMap[step]

    if (!approval) {
      return res.status(400).json({
        status: 'error',
        message: 'Step approval tidak valid'
      })
    }

    if (!approval.allowedRoles.includes(role)) {
      return res.status(403).json({
        status: 'error',
        message: 'Role Anda tidak memiliki akses approval ini'
      })
    }

    const pool = await connectDB()

    // ===============================
    // UPDATE BERDASARKAN TABLE
    // ===============================
    let result

    if (tableName === 'pelunasan_hutang_h') {
      result = await pool.request()
        .input('NoBuktiD', NoBuktiD || null)
        .input('username', username)
        .query(`
          UPDATE pelunasan_hutang_h
          SET
            ${approval.by} = @username,
            ${approval.at} = GETDATE()
          WHERE No_Pelunasan = @NoBuktiD
        `)
    }

    if (tableName === 'pengeluaran_kas1') {
      result = await pool.request()
        .input('NoBukti', NoBukti)
        .input('NoBuktiD', NoBuktiD || null)
        .input('username', username)
        .query(`
          UPDATE pengeluaran_kas1
          SET
            ${approval.by} = @username,
            ${approval.at} = GETDATE()
          WHERE nO_PENGELUARAN = @NoBukti
            AND  Id = @NoBuktiD
        `)
    }

    if (!result || result.rowsAffected[0] === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Data tidak ditemukan di tabel ${tableName}`
      })
    }

    res.json({
      status: 'success',
      message: `Approval ${step} berhasil diupdate ke ${tableName}`,
      data: {
        table: tableName,
        field: approval.by,
        value: username
      }
    })

  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    })
  }
})

router.get('/detail-pengeluaran', verifyToken, async (req, res) => {
  try {
    const { NoBukti } = req.query

    if (!NoBukti) {
      return res.status(400).json({
        status: 'error',
        message: 'NoBukti wajib dikirim'
      })
    }

    const pool = await connectDB()

    const result = await pool.request()
      .input('NoBukti', NoBukti)
      .query(`
        SELECT
          a.nO_pengeluaran NoBukti,
          a.id NoBuktiD,
          b. Tanggal,
          b.bank NoRekening,
          a.Keterangan Keterangan,
          a.Jumlah,
          a.dibuat_by,
          a.dibuat_at,
          a.diperiksa_by,
          a.diperiksa_at,
          a.diketahui_by,
          a.diketahui_at,
          a.disetujui_by,
          a.disetujui_at
        FROM pengeluaran_kas1 a
		inner join PENGELUARAN_KAS_h b on a.nO_pengeluaran=b.nO_PENGELUARAN
        WHERE a.nO_pengeluaran = @NoBukti
        ORDER BY a.no asc 
      `)

    res.json({
      status: 'success',
      data: result.recordset
    })

  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    })
  }
})

router.get('/detail-pelunasan', verifyToken, async (req, res) => {
  try {
    const { NoBukti } = req.query

    if (!NoBukti) {
      return res.status(400).json({
        status: 'error',
        message: 'NoBukti wajib dikirim'
      })
    }

    const pool = await connectDB()

    const result = await pool.request()
      .input('NoBukti', NoBukti)
      .query(`
        SELECT
          a.nO_Pelunasan  NoBukti,
          a.nO_Pelunasan NoBuktiD,
          a.Tanggal,
           a.bank NoRekening,
          a.Keterangan,
           (ISNULL(b.jumlah_bayar,0)-ISNULL(b.DP,0))Jumlah,
          a.dibuat_by,
          a.dibuat_at,
          a.diperiksa_by,
          a.diperiksa_at,
          a.diketahui_by,
          a.diketahui_at,
          a.disetujui_by,
          a.disetujui_at
        FROM pelunasan_hutang_h a
		inner join pelunasan_hutang_d b on a.nO_Pelunasan=b.nO_Pelunasan
        WHERE a.nO_Pelunasan = @NoBukti
        ORDER BY b.NO_URUT
      `)

    res.json({
      status: 'success',
      data: result.recordset
    })

  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    })
  }
})


// ===============================
// APPROVAL BY NO BUKTI
// KKB => pelunasan_hutang_h.no_pelunasan
// KKL => pengeluaran_kas_d.no_pengeluaran
// ===============================
router.post('/approval-nobukti/:step', verifyToken, async (req, res) => {
  try {
    const { step } = req.params
    const { NoBukti } = req.body

    if (!NoBukti) {
      return res.status(400).json({
        status: 'error',
        message: 'NoBukti wajib dikirim'
      })
    }

    const noBuktiUpper = String(NoBukti).trim().toUpperCase()
    const username = req.user.username
    const role = String(req.user.role || '').trim().toLowerCase()

    let tableName = null
    let keyColumn = null

    if (noBuktiUpper.startsWith('KKB')) {
      tableName = 'pelunasan_hutang_h'
      keyColumn = 'no_pelunasan'
    } else if (noBuktiUpper.startsWith('KKL')) {
      tableName = 'pengeluaran_kas1'
      keyColumn = 'no_pengeluaran'
    } else {
      return res.status(400).json({
        status: 'error',
        message: 'NoBukti tidak valid. Awalan harus KKB atau KKL.'
      })
    }

    const approvalMap = {
      dibuat: {
        by: 'dibuat_by',
        at: 'dibuat_at',
        allowedRoles: ['admin keuangan']
      },
      diperiksa: {
        by: 'diperiksa_by',
        at: 'diperiksa_at',
        allowedRoles: ['keuangan', 'supervisor']
      },
      diketahui: {
        by: 'diketahui_by',
        at: 'diketahui_at',
        allowedRoles: ['kabag akunting']
      },
      disetujui: {
        by: 'disetujui_by',
        at: 'disetujui_at',
        allowedRoles: ['direktur']
      }
    }

    const approval = approvalMap[step]

    if (!approval) {
      return res.status(400).json({
        status: 'error',
        message: 'Step approval tidak valid'
      })
    }

    if (!approval.allowedRoles.includes(role)) {
      return res.status(403).json({
        status: 'error',
        message: 'Role Anda tidak memiliki akses approval ini'
      })
    }

    const pool = await connectDB()

    const result = await pool.request()
      .input('NoBukti', NoBukti)
      .input('username', username)
      .query(`
        UPDATE ${tableName}
        SET
          ${approval.by} = @username,
          ${approval.at} = GETDATE()
        WHERE ${keyColumn} = @NoBukti
      `)

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Data ${NoBukti} tidak ditemukan di ${tableName}.${keyColumn}`
      })
    }

    res.json({
      status: 'success',
      message: `Approval ${step} berhasil`,
      data: {
        table: tableName,
        keyColumn,
        field: approval.by,
        value: username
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
// BATAL PENGAJUAN
// Khusus membatalkan step diketahui / pengajuan
// ===============================
router.post('/approval/:step/batal', verifyToken, async (req, res) => {
  try {
    const { step } = req.params
    const { NoBukti, NoBuktiD } = req.body

    if (!NoBukti) {
      return res.status(400).json({
        status: 'error',
        message: 'NoBukti wajib dikirim'
      })
    }

    if (step !== 'diperiksa') {
      return res.status(400).json({
        status: 'error',
        message: 'Hanya pengajuan/diketahui yang bisa dibatalkan'
      })
    }

    const noBuktiUpper = String(NoBukti).trim().toUpperCase()
    const role = String(req.user.role || '').trim().toLowerCase()

    if (role !== 'keuangan') {
      return res.status(403).json({
        status: 'error',
        message: 'Hanya Kabag Akunting yang dapat membatalkan pengajuan'
      })
    }

    let tableName = null

    if (noBuktiUpper.startsWith('KKB')) {
      tableName = 'pelunasan_hutang_h'
    } else if (noBuktiUpper.startsWith('KKL')) {
      tableName = 'pengeluaran_kas1'
    } else {
      return res.status(400).json({
        status: 'error',
        message: 'NoBukti tidak valid. Awalan harus KKB atau KKL.'
      })
    }

    const pool = await connectDB()
    let result

    // ===============================
    // BATAL PENGAJUAN PELUNASAN HUTANG
    // ===============================
    if (tableName === 'pelunasan_hutang_h') {
      result = await pool.request()
        .input('NoBuktiD', NoBuktiD || NoBukti)
        .query(`
          UPDATE pelunasan_hutang_h
          SET
            diperiksa_by = NULL,
            diperiksa_at = NULL
          WHERE No_Pelunasan = @NoBuktiD
            AND ISNULL(disetujui_by, '') = ''
        `)
    }

    // ===============================
    // BATAL PENGAJUAN PENGELUARAN KAS
    // ===============================
    if (tableName === 'pengeluaran_kas1') {
      result = await pool.request()
        .input('NoBukti', NoBukti)
        .input('NoBuktiD', NoBuktiD || null)
        .query(`
          UPDATE pengeluaran_kas1
          SET
            diperiksa_by = NULL,
            diperiksa_at = NULL
          WHERE nO_PENGELUARAN = @NoBukti
            AND Id = @NoBuktiD
            AND ISNULL(disetujui_by, '') = ''
        `)
    }

    if (!result || result.rowsAffected[0] === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Data tidak ditemukan, belum diajukan, atau sudah disetujui direktur sehingga tidak bisa dibatalkan'
      })
    }

    res.json({
      status: 'success',
      message: 'Pengajuan berhasil dibatalkan',
      data: {
        table: tableName,
        field: 'diketahui_by',
        value: ''
      }
    })

  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    })
  }
})

module.exports = router