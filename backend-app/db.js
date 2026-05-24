const sql = require('mssql')

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_DATABASE,
  port: Number(process.env.DB_PORT) || 31433,
  options: {  encrypt: false,
    trustServerCertificate: true
  },
    connectionTimeout: 30000,
  requestTimeout: 30000,
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
}


async function connectDB() {
  return await sql.connect(config)
}

// 🔥 fungsi test koneksi
async function testDB() {
  try {
    const pool = await sql.connect(config)
    console.log('✅ Koneksi DB berhasil')

    const result = await pool.request().query('SELECT TOP 1 * FROM users')
    console.log('📦 Data:', result.recordset)

  } catch (err) {
    console.error('❌ Koneksi gagal')
    console.error(err.message)
  }
}

module.exports = { connectDB, sql }