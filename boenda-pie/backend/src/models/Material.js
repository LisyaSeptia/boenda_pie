// Model Material: menyimpan data bahan baku dan bahan kemasan beserta stok dan batas minimum
const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema(
  {
    code: { // Kode unik bahan baku/kemasan (otomatis huruf besar)
      type: String,
      required: [true, 'Kode bahan baku wajib diisi'],
      unique: true,
      uppercase: true,
      trim: true
    },
    name: { // Nama bahan baku atau bahan kemasan
      type: String,
      required: [true, 'Nama bahan baku wajib diisi'],
      trim: true
    },
    category: { // Kategori: hanya boleh Bahan Baku atau Bahan Kemasan
      type: String,
      enum: ['Bahan Baku', 'Bahan Kemasan'],
      default: 'Bahan Baku'
    },
    stock: { // Jumlah stok tersedia saat ini (tidak boleh negatif)
      type: Number,
      required: [true, 'Stok bahan baku wajib diisi'],
      default: 0,
      min: [0, 'Stok bahan baku tidak boleh negatif']
    },
    unit: { // Satuan ukuran (misal Kilogram, Gram, Liter, Pcs)
      type: String,
      required: [true, 'Satuan bahan baku wajib diisi'],
      trim: true
    },
    minStock: { // Batas stok minimum untuk peringatan stok menipis
      type: Number,
      required: [true, 'Stok minimum wajib diisi'],
      default: 1,
      min: [0, 'Stok minimum tidak boleh negatif']
    },
    description: { // Keterangan tambahan bahan (opsional)
      type: String,
      default: ''
    },
    expiryDate: { // Tanggal kadaluarsa bahan (opsional, null jika tidak ada)
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Material', materialSchema);
