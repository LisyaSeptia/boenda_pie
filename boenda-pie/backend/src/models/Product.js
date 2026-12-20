// Model Product: menyimpan katalog produk (Pie/Jus), harga, stok, dan status ketersediaan otomatis
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    code: { // Kode unik produk (otomatis huruf besar, misal PIE-001)
      type: String,
      required: [true, 'Kode produk wajib diisi'],
      unique: true,
      uppercase: true,
      trim: true
    },
    name: { // Nama produk yang ditampilkan di katalog & kasir POS
      type: String,
      required: [true, 'Nama produk wajib diisi'],
      trim: true
    },
    category: { // Kategori produk (misal Pie/Food atau Jus/Drink)
      type: String,
      required: [true, 'Kategori produk wajib diisi'],
      trim: true
    },
    price: { // Harga jual satuan produk (tidak boleh negatif)
      type: Number,
      required: [true, 'Harga produk wajib diisi'],
      min: [0, 'Harga tidak boleh negatif']
    },
    stock: { // Jumlah stok produk jadi yang siap dijual
      type: Number,
      required: [true, 'Stok produk wajib diisi'],
      default: 0,
      min: [0, 'Stok tidak boleh negatif']
    },
    minStock: { // Batas minimum stok untuk status LOW_STOCK
      type: Number,
      default: 5,
      min: [0, 'Stok minimum tidak boleh negatif']
    },
    unit: { // Satuan jual produk (default: Pieces)
      type: String,
      default: 'Pieces'
    },
    status: { // Status otomatis: AVAILABLE, LOW_STOCK, atau OUT_OF_STOCK
      type: String,
      enum: ['AVAILABLE', 'LOW_STOCK', 'OUT_OF_STOCK'],
      default: 'AVAILABLE'
    },
    description: { // Deskripsi singkat produk (opsional)
      type: String,
      default: ''
    },
    image: { // Foto produk dalam format string base64 atau URL gambar
      type: String,
      default: '' // Can store base64 string or image URL
    }
  },
  {
    timestamps: true
  }
);

// Hook otomatis sebelum data disimpan: hitung status produk berdasarkan stok
productSchema.pre('save', function (next) {
  if (this.stock <= 0) {
    this.status = 'OUT_OF_STOCK';
  } else if (this.stock <= this.minStock) {
    this.status = 'LOW_STOCK';
  } else {
    this.status = 'AVAILABLE';
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);
