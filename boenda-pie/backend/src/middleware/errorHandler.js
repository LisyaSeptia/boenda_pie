const { errorResponse } = require('../utils/responseHandler');

// Middleware penangkap error terpusat untuk mengubah error sistem/Mongoose menjadi respon JSON rapi
const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || 'Internal Server Error';

  // Error format ObjectId MongoDB tidak valid (CastError)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Resource dengan ID tidak ditemukan: ${err.value}`;
  }

  // Error data duplikat pada field unique (misal username/email/kode produk)
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `Data '${field}' dengan nilai '${err.keyValue[field]}' sudah ada (duplikat)`;
  }

  // Error validasi schema Mongoose (field wajib kosong / nilai tidak sesuai aturan)
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map((val) => val.message).join(', ');
  }

  console.error('[Centralized Error Handler]:', err);

  return errorResponse(res, statusCode, message);
};

module.exports = errorHandler;
