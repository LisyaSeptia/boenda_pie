const express = require('express');
const router = express.Router();
const { getUsers, createUser, updateUser, deleteUser } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Seluruh endpoint manajemen pengguna hanya dapat diakses oleh ADMIN
router.use(protect, authorize('ADMIN'));

// Endpoint /api/users: daftar pengguna & tambah akun baru
router.route('/')
  .get(getUsers)
  .post(createUser);

// Endpoint /api/users/:id: ubah data/password akun & hapus akun
router.route('/:id')
  .put(updateUser)
  .delete(deleteUser);

module.exports = router;
