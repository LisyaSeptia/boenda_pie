const express = require('express');
const router = express.Router();
const {
  getDashboardData,
  getSalesReport
} = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Seluruh endpoint laporan & dashboard analitik hanya dapat diakses oleh ADMIN
router.use(protect);
router.use(authorize('ADMIN'));

router.get('/dashboard', getDashboardData); // Metrik ringkasan dashboard
router.get('/sales', getSalesReport); // Laporan penjualan berdasarkan periode/tanggal

module.exports = router;
