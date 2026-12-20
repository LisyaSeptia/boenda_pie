const express = require('express');
const router = express.Router();
const {
  getCustomers,
  createOrGetCustomer
} = require('../controllers/customerController');
const { protect } = require('../middleware/authMiddleware');

// Semua endpoint pelanggan wajib login (ADMIN & KASIR)
router.use(protect);

// Endpoint /api/customers: cari/daftar pelanggan & simpan pelanggan baru
router.route('/')
  .get(getCustomers)
  .post(createOrGetCustomer);

module.exports = router;
