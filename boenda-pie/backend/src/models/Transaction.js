// Model Transaction: menyimpan transaksi penjualan POS, daftar item, kemasan, pembayaran, dan kasir
const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    invoiceNumber: { // Nomor invoice unik transaksi (format TRX-YYYYMMDD-XXXX)
      type: String,
      required: true,
      unique: true
    },
    date: { // Tanggal dan waktu terjadinya transaksi
      type: Date,
      default: Date.now
    },
    items: [ // Daftar produk yang dibeli dalam satu transaksi
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: true
        },
        productName: {
          type: String,
          required: true
        },
        price: {
          type: Number,
          required: true,
          min: 0
        },
        quantity: {
          type: Number,
          required: true,
          min: 1
        },
        subtotal: {
          type: Number,
          required: true,
          min: 0
        }
      }
    ],
    totalAmount: { // Total akhir belanja (subtotal item + biaya kemasan)
      type: Number,
      required: true,
      min: 0
    },
    payAmount: { // Nominal uang yang dibayarkan pembeli
      type: Number,
      required: true,
      min: 0
    },
    changeAmount: { // Nominal uang kembalian
      type: Number,
      required: true,
      min: 0
    },
    paymentMethod: { // Metode bayar: CASH, QRIS, atau TRANSFER
      type: String,
      enum: ['CASH', 'QRIS', 'TRANSFER'],
      default: 'CASH'
    },
    status: { // Status transaksi: COMPLETED atau CANCELLED
      type: String,
      enum: ['COMPLETED', 'CANCELLED'],
      default: 'COMPLETED'
    },
    cashierId: { // Referensi ObjectId user kasir/admin yang melayani
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    cashierName: {
      type: String,
      required: true
    },
    packaging: { // Jenis kemasan yang dipilih (KERTAS atau KARDUS)
      type: String,
      default: 'KERTAS'
    },
    packagingFee: { // Biaya tambahan kemasan (0 untuk Kertas)
      type: Number,
      default: 0
    },
    notes: {
      type: String,
      default: ''
    },
    customerId: { // Referensi ObjectId pelanggan (null jika pembeli Umum)
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      default: null
    },
    customerName: {
      type: String,
      default: 'Umum'
    },
    customerPhone: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Transaction', transactionSchema);
