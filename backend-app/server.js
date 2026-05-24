require('dotenv').config()
const express = require('express')
const cors = require('cors')
const path = require('path')

const authRoutes = require('./routes/auth')
const dashboardRoutes = require('./routes/dashboard')
const pengajuanRoutes = require('./routes/pengajuan')
const kaskecilRoutes = require('./routes/kaskecil')
const kaskecildetilRoutes = require('./routes/kaskecildetil')
const otorisasiRoutes = require('./routes/otorisasi')
const userRoutes = require('./routes/users')
const pembelianRoutes = require('./routes/pembelian')
const pembayaranRoutes = require('./routes/pembayaran')
const homeRoutes = require('./routes/home')

const app = express()

app.use(cors())
app.use(express.json())

// 🔥 API ROUTES
app.use('/api/auth', authRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/pengajuan', pengajuanRoutes)
app.use('/api/kaskecil', kaskecilRoutes)
app.use('/api/kaskecild', kaskecildetilRoutes)
app.use('/api/otorisasi',otorisasiRoutes)
app.use('/api/users', userRoutes)
app.use('/ttd', express.static('assets/ttd'))
app.use('/api/pembelian', pembelianRoutes)
app.use('/api/pembayaran', pembayaranRoutes)
app.use('/api/home', homeRoutes)

app.get('/api/test', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Backend jalan'
  })
})

// 🔥 STATIC FRONTEND (Vue build)
app.use(express.static(path.join(__dirname, '../dist')))

// 🔥 SPA fallback (PENTING)
app.use((req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'))
})

// 🔥 RUN SERVER (LAN READY)
app.listen(3000, '0.0.0.0', () => {
 console.log('Server running on http://localhost:3000')
})

//const PORT = process.env.PORT || 8080

//app.listen(PORT, () => {
//  console.log(`Server running on port ${PORT}`)
//})