const express = require('express');
const router = express.Router();
const { getProductions, getProductionById, createProduction, deleteProduction } = require('../controllers/productionController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Seluruh endpoint produksi hanya dapat diakses oleh ADMIN yang sudah login
router.use(protect);
router.use(authorize('ADMIN'));

// Endpoint /api/productions: lihat riwayat & catat produksi baru (BOM)
router.route('/')
  .get(getProductions)
  .post(createProduction);

// Endpoint /api/productions/:id: lihat detail & batalkan produksi (rollback stok)
router.route('/:id')
  .get(getProductionById)
  .delete(deleteProduction);

module.exports = router;
