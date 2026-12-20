const express = require('express');
const router = express.Router();
const {
  getStockMovements,
  getStockSummary,
  adjustStock
} = require('../controllers/stockController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Seluruh endpoint aktivitas & penyesuaian stok hanya dapat diakses oleh ADMIN
router.use(protect);
router.use(authorize('ADMIN'));

router.get('/movements', getStockMovements); // Log riwayat mutasi stok
router.get('/summary', getStockSummary); // Ringkasan total stok & item stok menipis
router.post('/adjust', adjustStock); // Penyesuaian stok manual (IN / OUT / SET)

module.exports = router;
