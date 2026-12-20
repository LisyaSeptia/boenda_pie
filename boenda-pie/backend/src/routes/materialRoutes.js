const express = require('express');
const router = express.Router();
const {
  getMaterials,
  getMaterialById,
  createMaterial,
  updateMaterial,
  deleteMaterial
} = require('../controllers/materialController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Semua endpoint bahan baku & kemasan wajib login
router.use(protect);

// Endpoint /api/materials: semua role boleh baca, hanya ADMIN boleh tambah
router.route('/')
  .get(getMaterials)
  .post(authorize('ADMIN'), createMaterial);

// Endpoint /api/materials/:id: semua role boleh lihat detail, hanya ADMIN boleh ubah/hapus
router.route('/:id')
  .get(getMaterialById)
  .put(authorize('ADMIN'), updateMaterial)
  .delete(authorize('ADMIN'), deleteMaterial);

module.exports = router;
