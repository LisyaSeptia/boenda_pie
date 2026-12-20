// Model Customer: menyimpan data pelanggan/member beserta riwayat jumlah pesanan dan total belanja
const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    name: { // Nama pelanggan/pembeli
      type: String,
      required: [true, 'Nama pelanggan wajib diisi'],
      trim: true
    },
    phone: { // Nomor HP/WhatsApp pelanggan (opsional)
      type: String,
      trim: true,
      default: ''
    },
    totalOrders: { // Total berapa kali pelanggan melakukan transaksi
      type: Number,
      default: 0
    },
    totalSpent: { // Akumulasi total nominal belanja pelanggan
      type: Number,
      default: 0
    },
    lastOrderAt: { // Waktu transaksi terakhir pelanggan
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Indexing for fast search by phone and name
customerSchema.index({ phone: 1 });
customerSchema.index({ name: 'text' });

module.exports = mongoose.model('Customer', customerSchema);
