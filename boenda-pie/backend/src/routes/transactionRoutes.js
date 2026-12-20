const express = require('express');
const router = express.Router();
const {
  createTransaction,
  getTransactions,
  getTransactionById,
  sendWhatsAppReceipt
} = require('../controllers/transactionController');
const { protect } = require('../middleware/authMiddleware');

// Semua endpoint transaksi wajib login (ADMIN & KASIR)
router.use(protect);

router.post('/send-wa', sendWhatsAppReceipt); // Buat link WhatsApp (wa.me) untuk struk

// Endpoint /api/transactions: buat transaksi checkout & lihat riwayat transaksi
router.route('/')
  .post(createTransaction)
  .get(getTransactions);

// Endpoint /api/transactions/:id: lihat detail transaksi/struk berdasarkan ID
router.route('/:id')
  .get(getTransactionById);

module.exports = router;
