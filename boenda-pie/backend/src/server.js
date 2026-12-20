// Atur DNS publik (Google & Cloudflare) agar koneksi SRV ke MongoDB Atlas lancar
const dns = require('dns');
try {
  dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
} catch (e) {}

// Muat variabel lingkungan dari file .env (PORT, MONGO_URI, JWT_SECRET, dll.)
const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { connectDB, getDbError } = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Import seluruh file route API per modul
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const materialRoutes = require('./routes/materialRoutes');
const productionRoutes = require('./routes/productionRoutes');
const stockRoutes = require('./routes/stockRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const reportRoutes = require('./routes/reportRoutes');
const userRoutes = require('./routes/userRoutes');
const customerRoutes = require('./routes/customerRoutes');

// Fungsi untuk mengisi data awal otomatis jika database masih kosong
const { autoSeedIfEmpty } = require('./utils/seedData');

const app = express();

// Middleware global Express
app.use(cors()); // Izinkan request lintas origin dari Front End (port 5173)
app.use(express.json({ limit: '10mb' })); // Baca body JSON (limit 10MB untuk upload gambar base64)
app.use(express.urlencoded({ extended: true, limit: '10mb' })); // Baca data form-urlencoded
const path = require('path');
app.use('/receipts', express.static(path.join(__dirname, '../public/receipts'))); // Sajikan file struk statis

// Route health check di root URL (/) untuk mengecek status server & database
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Boenda Pie Purwokerto REST API Server is Running',
    version: '1.0.0',
    dbStatus: mongoose.connection.readyState === 1 ? 'CONNECTED' : 'DISCONNECTED',
    timestamp: new Date()
  });
});

// Middleware: Pastikan database sudah terhubung sebelum memproses semua request /api
app.use('/api', (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    const errorDetail = getDbError ? getDbError() : null;
    let stateDesc = 'Belum terhubung';
    if (mongoose.connection.readyState === 2) {
      stateDesc = 'Sedang proses menghubungkan (Connecting)... Coba klik Masuk lagi dalam 5 detik.';
    } else if (errorDetail) {
      stateDesc = `Gagal: ${errorDetail}`;
    }

    return res.status(503).json({
      success: false,
      message: stateDesc,
      error: errorDetail
    });
  }
  next();
});

// Daftarkan seluruh grup route API berdasarkan modul
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/productions', productionRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/users', userRoutes);
app.use('/api/customers', customerRoutes);

// Middleware penangkap error terpusat (wajib diletakkan paling akhir)
app.use(errorHandler);

// Port server (ambil dari .env, default 5000)
const PORT = process.env.PORT || 5000;

// Fungsi utama untuk menyalakan server lalu menghubungkan ke MongoDB
const startServer = async () => {
  // 1. Jalankan HTTP server di port 5000 terlebih dahulu agar Front End bisa langsung terhubung
  app.listen(PORT, () => {
    console.log(`==================================================`);
    console.log(`  Boenda Pie Server running on http://localhost:${PORT}`);
    console.log(`  Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`==================================================`);
  });

  // 2. Hubungkan ke MongoDB Atlas dan jalankan auto-seed jika koleksi masih kosong
  try {
    await connectDB();
    if (mongoose.connection.readyState === 1) {
      await autoSeedIfEmpty();
    }
  } catch (err) {
    console.error('[Database Init Error]:', err.message);
  }
};

startServer();

module.exports = app;
