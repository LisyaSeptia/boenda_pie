const express = require('express');
const router = express.Router();
const { login, logout, getMe, updateProfile, updatePassword } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Route autentikasi pengguna (/api/auth)
router.post('/login', login); // Publik: login & dapatkan token JWT
router.post('/logout', protect, logout); // Privat: logout sesi aktif
router.get('/me', protect, getMe); // Privat: ambil profil user yang sedang login
router.put('/profile', protect, updateProfile); // Privat: ubah nama/username/email profil sendiri
router.put('/change-password', protect, updatePassword); // Privat: ganti password akun sendiri

module.exports = router;
