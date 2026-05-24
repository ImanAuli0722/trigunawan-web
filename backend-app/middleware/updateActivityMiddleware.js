const { connectDB } = require('../db')

const updateActivityMiddleware = async (req, res, next) => {
  try {
    // Pastikan authMiddleware sudah jalan dulu
    if (!req.user || !req.user.username) {
      return next()
    }

    const pool = await connectDB()

    await pool.request()
      .input('username', req.user.username)
      .query(`
        UPDATE users
        SET 
          is_online = 1,
          last_activity = GETDATE()
        WHERE username = @username
      `)

    next()
  } catch (error) {
    console.error('Gagal update activity:', error.message)

    // Jangan hentikan request utama hanya karena update activity gagal
    next()
  }
}

module.exports = updateActivityMiddleware