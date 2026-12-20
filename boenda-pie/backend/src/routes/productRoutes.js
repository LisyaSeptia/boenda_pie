const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Semua endpoint produk wajib login
router.use(protect);

// Endpoint /api/products: semua role boleh baca, hanya ADMIN boleh tambah
router.route('/')
  .get(getProducts)
  .post(authorize('ADMIN'), createProduct);

// Endpoint /api/products/:id: semua role boleh lihat detail, hanya ADMIN boleh ubah/hapus
router.route('/:id')
  .get(getProductById)
  .put(authorize('ADMIN'), updateProduct)
  .delete(authorize('ADMIN'), deleteProduct);

module.exports = router;
