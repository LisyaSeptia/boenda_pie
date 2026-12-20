// Model User: menyimpan data akun pengguna (ADMIN/KASIR) dengan hash password bcrypt otomatis
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    username: { // Nama lengkap pengguna // Username unik untuk login (otomatis huruf kecil)
      type: String,
      required: [true, 'Username wajib diisi'],
      unique: true,
      trim: true,
      lowercase: true
    },
    email: { // Email unik pengguna (otomatis huruf kecil)
      type: String,
      required: [true, 'Email wajib diisi'],
      unique: true,
      lowercase: true,
      trim: true
    },
    password: { // Password akun (minimal 6 karakter, di-hash otomatis dengan bcrypt)
      type: String,
      required: [true, 'Password wajib diisi'],
      minlength: [6, 'Password minimal 6 karakter']
    },
    name: {
      type: String,
      required: [true, 'Nama wajib diisi'],
      trim: true
    },
    role: { // Peran akses: ADMIN atau KASIR
      type: String,
      enum: ['ADMIN', 'KASIR'],
      default: 'KASIR'
    },
    isActive: { // Status aktif akun (true = aktif, false = dinonaktifkan)
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Hook otomatis sebelum simpan: enkripsi password dengan bcrypt jika berubah
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method untuk mencocokkan password input dengan hash bcrypt di database
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
