const jwt = require('jsonwebtoken');

const getAccessSecret = () => process.env.JWT_SECRET || 'perpus_kampus_pws_2026_access_secret';

/**
 * Memverifikasi JWT Bearer token pada header Authorization dan menempelkan payload ke req.user.
 */
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Token autentikasi tidak ditemukan'
    });
  }

  const token = authHeader.split(' ')[1];
  try {
    req.user = jwt.verify(token, getAccessSecret());
    return next();
  } catch (err) {
    return res.status(403).json({
      success: false,
      message: 'Access token tidak valid atau sudah kedaluwarsa'
    });
  }
};

/**
 * Membatasi akses endpoint hanya untuk role yang diizinkan (misalnya ADMIN).
 * @param {...string} allowedRoles - Daftar role yang diizinkan mengakses endpoint.
 */
const requireRole = (...allowedRoles) => (req, res, next) => {
  const userRole = String(req.user?.role || '').toUpperCase();
  if (!req.user || !allowedRoles.map((r) => r.toUpperCase()).includes(userRole)) {
    return res.status(403).json({
      success: false,
      message: `Akses ditolak: membutuhkan hak akses ${allowedRoles.join(' / ')}`
    });
  }
  return next();
};

module.exports = { verifyToken, requireRole };
