// Model StockMovement: menyimpan log riwayat mutasi stok (STOCK_IN, STOCK_OUT, PRODUCTION, SALE, ADJUSTMENT)
const mongoose = require('mongoose');

const stockMovementSchema = new mongoose.Schema(
  {
    itemType: { // Jenis item yang berubah stoknya: PRODUCT atau MATERIAL
      type: String,
      enum: ['PRODUCT', 'MATERIAL'],
      required: true
    },
    itemId: { // Referensi ID item (mengacu ke Product atau Material)
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: 'itemModel'
    },
    itemModel: { // Nama model tujuan referensi polimorfik
      type: String,
      enum: ['Product', 'Material'],
      required: true
    },
    itemName: { // Nama item saat mutasi dicatat
      type: String,
      required: true
    },
    type: { // Jenis mutasi: STOCK_IN, STOCK_OUT, PRODUCTION, SALE, atau ADJUSTMENT
      type: String,
      enum: ['STOCK_IN', 'STOCK_OUT', 'PRODUCTION', 'SALE', 'ADJUSTMENT'],
      required: true
    },
    quantity: { // Selisih perubahan stok (+ masuk, - keluar)
      type: Number,
      required: true
    },
    stockBefore: { // Jumlah stok sebelum mutasi
      type: Number,
      required: true
    },
    stockAfter: { // Jumlah stok sesudah mutasi
      type: Number,
      required: true
    },
    unit: {
      type: String,
      required: true
    },
    referenceNo: { // Nomor referensi (misal nomor invoice atau produksi)
      type: String,
      default: ''
    },
    notes: {
      type: String,
      default: ''
    },
    userId: { // Referensi user yang memicu mutasi stok
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('StockMovement', stockMovementSchema);
