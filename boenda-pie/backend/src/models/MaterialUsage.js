// Model MaterialUsage: menyimpan rincian pemakaian bahan baku yang terhubung ke proses produksi
const mongoose = require('mongoose');

const materialUsageSchema = new mongoose.Schema(
  {
    productionId: { // Referensi proses produksi terkait (opsional)
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Production',
      default: null
    },
    materialId: { // Referensi bahan baku yang dipakai
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Material',
      required: [true, 'Bahan baku wajib dipilih']
    },
    materialName: { // Nama bahan saat dicatat (snapshot)
      type: String,
      required: true
    },
    quantity: { // Jumlah bahan yang digunakan
      type: Number,
      required: [true, 'Jumlah penggunaan wajib diisi'],
      min: [0.01, 'Jumlah penggunaan harus lebih dari 0']
    },
    unit: { // Satuan bahan yang digunakan
      type: String,
      required: true
    },
    usageDate: { // Tanggal pemakaian bahan
      type: Date,
      default: Date.now
    },
    purpose: { // Tujuan/keterangan pemakaian bahan
      type: String,
      required: [true, 'Keterangan/Tujuan penggunaan wajib diisi']
    },
    userId: { // Referensi user yang mencatat pemakaian
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('MaterialUsage', materialUsageSchema);
