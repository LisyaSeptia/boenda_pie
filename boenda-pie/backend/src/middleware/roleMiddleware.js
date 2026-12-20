const { errorResponse } = require('../utils/responseHandler');

// Middleware otorisasi berbasis peran (RBAC)
// Contoh penggunaan: authorize('ADMIN') -> hanya role ADMIN yang boleh mengakses endpoint
const authorize = (...roles) => {
  return (req, res, next) => {
    // Pastikan user sudah melewati middleware protect
    if (!req.user) {
      return errorResponse(res, 401, 'Autentikasi diperlukan');
    }

    // Tolak dengan 403 Forbidden jika peran user tidak ada dalam daftar izin
    if (!roles.includes(req.user.role)) {
      return errorResponse(
        res,
        403,
        `Akses ditolak. Peran '${req.user.role}' tidak memiliki izin untuk akses modul ini`
      );
    }

    next();
  };
};

module.exports = { authorize };
