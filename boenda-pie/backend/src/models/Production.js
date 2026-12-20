// Model Production: menyimpan riwayat pencatatan produksi (BOM) dari bahan baku menjadi produk jadi
const mongoose = require('mongoose');

const productionSchema = new mongoose.Schema(
  {
    productionNumber: { // Nomor unik pencatatan produksi
      type: String,
      required: true,
      unique: true
    },
    date: { // Tanggal proses produksi dilakukan
      type: Date,
      default: Date.now
    },
    productId: { // Referensi produk jadi yang dihasilkan
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Produk wajib dipilih']
    },
    quantity: { // Jumlah unit produk yang dihasilkan (minimal 1)
      type: Number,
      required: [true, 'Jumlah produksi wajib diisi'],
      min: [1, 'Jumlah produksi minimal 1']
    },
    materialsUsed: [ // Daftar komposisi bahan baku yang dipakai (BOM)
      {
        materialId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Material',
          required: true
        },
        materialName: {
          type: String,
          required: true
        },
        quantity: {
          type: Number,
          required: true,
          min: [0.01, 'Jumlah pemakaian bahan harus lebih dari 0']
        },
        unit: {
          type: String,
          required: true
        }
      }
    ],
    notes: { // Catatan tambahan produksi (opsional)
      type: String,
      default: ''
    },
    userId: { // Referensi Admin yang mencatat produksi
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Production', productionSchema);
