const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { errorResponse } = require('../utils/responseHandler');

// Middleware autentikasi: memverifikasi token JWT dari header Authorization
// Jika valid, data user disimpan ke req.user agar bisa dipakai di route/controller berikutnya
const protect = async (req, res, next) => {
  let token;

  // Cek apakah header Authorization ada dan berformat "Bearer <token>"
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Ambil string token setelah kata "Bearer "
      token = req.headers.authorization.split(' ')[1];

      // Verifikasi tanda tangan dan masa berlaku token JWT
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'boenda_pie_purwokerto_super_secret_jwt_key_2026'
      );

      // Cari data user di database tanpa menyertakan field password
      req.user = await User.findById(decoded.id).select('-password');

      // Tolak jika user sudah dihapus
      if (!req.user) {
        return errorResponse(res, 401, 'User tidak ditemukan atau sesi telah habis');
      }

      // Tolak jika akun sedang dinonaktifkan
      if (!req.user.isActive) {
        return errorResponse(res, 403, 'Akun Anda dinonaktifkan');
      }

      return next(); // Lanjut ke middleware/controller berikutnya
    } catch (error) {
      console.error('[AuthMiddleware Error]:', error.message);
      return errorResponse(res, 401, 'Token tidak valid atau telah expired');
    }
  }

  // Tolak jika request tidak membawa token sama sekali
  if (!token) {
    return errorResponse(res, 401, 'Akses ditolak, token tidak ditemukan');
  }
};

module.exports = { protect };
