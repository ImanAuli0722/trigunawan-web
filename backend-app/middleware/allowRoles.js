const allowRoles = (...roles) => {
  return (req, res, next) => {
    const userRole = String(req.user.role || '').trim().toLowerCase()
    const allowedRoles = roles.map(role => String(role).trim().toLowerCase())

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        status: 'error',
        message: 'Anda tidak punya akses untuk approval ini'
      })
    }

    next()
  }
}

module.exports = allowRoles