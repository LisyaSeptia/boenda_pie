// Controller Transaksi POS: menangani checkout (potong stok otomatis), riwayat transaksi, detail, dan link WA (wa.me)
const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const Product = require('../models/Product');
const StockMovement = require('../models/StockMovement');
const Customer = require('../models/Customer');
const { successResponse, errorResponse } = require('../utils/responseHandler');

// Helper untuk membuat nomor invoice unik format TRX-YYYYMMDD-XXXX (4 digit acak)
const generateInvoiceNumber = () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, ''); // Ambil tanggal hari ini tanpa tanda '-'
  const randomStr = Math.floor(1000 + Math.random() * 9000); // Buat angka acak 4 digit (1000-9999)
  return `TRX-${dateStr}-${randomStr}`;
};

// @desc    Create new transaction (POS Checkout)
// @route   POST /api/transactions
// @access  Private (Admin & Kasir)
const createTransaction = async (req, res, next) => {
  let session = null;
  let useTransaction = false;

  try {
    session = await mongoose.startSession();
    session.startTransaction();
    useTransaction = true;
  } catch (sessErr) {
    session = null;
    useTransaction = false;
  }

  const sessionOptions = useTransaction ? { session } : {};

  try {
    const { items, payAmount, paymentMethod, packaging, packagingFee, notes, customerName, customerPhone, customerId } = req.body;

    // Validasi 1: pastikan keranjang belanja ada, berupa array, dan tidak kosong
    if (!items || !Array.isArray(items) || items.length === 0) {
      if (useTransaction) {
        await session.abortTransaction();
        session.endSession();
      }
      return errorResponse(res, 400, 'Keranjang belanja tidak boleh kosong');
    }

    const numPayAmount = Number(payAmount);
    // Validasi 2: pastikan nominal pembayaran berupa angka valid dan > 0
    if (isNaN(numPayAmount) || numPayAmount <= 0) {
      if (useTransaction) {
        await session.abortTransaction();
        session.endSession();
      }
      return errorResponse(res, 400, 'Nominal pembayaran tidak valid');
    }

    let calculatedTotal = 0;
    const transactionItems = [];
    const productsToUpdate = [];

    // Validasi produk dan kecukupan stok
    for (const item of items) {
      const { productId, quantity } = item;
      const numQty = Number(quantity);

      // Validasi 3: pastikan ID produk ada dan jumlah beli > 0
      if (!productId || isNaN(numQty) || numQty <= 0) {
        if (useTransaction) {
          await session.abortTransaction();
          session.endSession();
        }
        return errorResponse(res, 400, 'Data produk keranjang tidak valid');
      }

      const product = useTransaction
        ? await Product.findById(productId).session(session)
        : await Product.findById(productId);

      // Jika produk tidak ditemukan di database, batalkan transaksi (404)
      if (!product) {
        if (useTransaction) {
          await session.abortTransaction();
          session.endSession();
        }
        return errorResponse(res, 404, `Produk dengan ID ${productId} tidak ditemukan`);
      }

      // Jika stok produk kurang dari jumlah yang dibeli, tolak transaksi (400)
      if (product.stock < numQty) {
        if (useTransaction) {
          await session.abortTransaction();
          session.endSession();
        }
        return errorResponse(
          res,
          400,
          `Stok produk '${product.name}' tidak mencukupi. Stok tersedia: ${product.stock}, diminta: ${numQty}`
        );
      }

      // Hitung subtotal item (harga x qty) lalu tambahkan ke total belanja
      const subtotal = product.price * numQty;
      calculatedTotal += subtotal;

      transactionItems.push({
        productId: product._id,
        productName: product.name,
        price: product.price,
        quantity: numQty,
        subtotal
      });

      productsToUpdate.push({
        product,
        quantity: numQty
      });
    }

    const safePackagingFee = Number(packagingFee) || 0;
    calculatedTotal += safePackagingFee;

    // Validasi 4: pastikan nominal pembayaran cukup untuk membayar total belanja
    if (numPayAmount < calculatedTotal) {
      if (useTransaction) {
        await session.abortTransaction();
        session.endSession();
      }
      return errorResponse(
        res,
        400,
        `Pembayaran (${numPayAmount.toLocaleString('id-ID')}) kurang dari total belanja (${calculatedTotal.toLocaleString('id-ID')})`
      );
    }

    // Hitung uang kembalian dan buat nomor invoice baru
    const changeAmount = numPayAmount - calculatedTotal;
    const invoiceNumber = generateInvoiceNumber();

    // Pengelolaan data pelanggan (cari pelanggan lama atau buat pelanggan baru jika nama bukan Umum)
    let assignedCustomerId = null;
    let assignedCustomerName = (customerName && customerName.trim()) || 'Umum';
    let assignedCustomerPhone = (customerPhone && customerPhone.trim()) || '';

    if (assignedCustomerName && assignedCustomerName.toLowerCase() !== 'umum') {
      try {
        let existingCust = null;
        if (customerId) {
          existingCust = useTransaction
            ? await Customer.findById(customerId).session(session)
            : await Customer.findById(customerId);
        } else if (assignedCustomerPhone) {
          existingCust = useTransaction
            ? await Customer.findOne({ phone: assignedCustomerPhone }).session(session)
            : await Customer.findOne({ phone: assignedCustomerPhone });
        }

        if (!existingCust) {
          existingCust = useTransaction
            ? await Customer.findOne({ name: { $regex: `^${assignedCustomerName}$`, $options: 'i' } }).session(session)
            : await Customer.findOne({ name: { $regex: `^${assignedCustomerName}$`, $options: 'i' } });
        }

        if (existingCust) {
          assignedCustomerId = existingCust._id;
          assignedCustomerName = existingCust.name;
          if (assignedCustomerPhone && !existingCust.phone) {
            existingCust.phone = assignedCustomerPhone;
          }
          existingCust.totalOrders = (existingCust.totalOrders || 0) + 1;
          existingCust.totalSpent = (existingCust.totalSpent || 0) + calculatedTotal;
          existingCust.lastOrderAt = new Date();
          await existingCust.save(sessionOptions);
          assignedCustomerPhone = existingCust.phone || assignedCustomerPhone;
        } else {
          // Buat Customer Baru
          const newCust = new Customer({
            name: assignedCustomerName,
            phone: assignedCustomerPhone,
            totalOrders: 1,
            totalSpent: calculatedTotal,
            lastOrderAt: new Date()
          });
          await newCust.save(sessionOptions);
          assignedCustomerId = newCust._id;
        }
      } catch (custErr) {
        console.warn('Gagal memproses customer:', custErr);
      }
    }

    // Langkah 1: Simpan dokumen transaksi utama ke koleksi transactions
    const transaction = new Transaction({
      invoiceNumber,
      date: new Date(),
      items: transactionItems,
      totalAmount: calculatedTotal,
      payAmount: numPayAmount,
      changeAmount,
      paymentMethod: paymentMethod || 'CASH',
      status: 'COMPLETED',
      cashierId: req.user._id,
      cashierName: (req.body.cashierName && req.body.cashierName.trim()) || req.user.name || req.user.username,
      customerId: assignedCustomerId,
      customerName: assignedCustomerName,
      customerPhone: assignedCustomerPhone,
      packaging: packaging || 'KERTAS',
      packagingFee: safePackagingFee,
      notes: notes || ''
    });

    await transaction.save(sessionOptions);

    // Langkah 2: Kurangi stok setiap produk yang terjual & catat riwayat SALE di StockMovement
    for (const item of productsToUpdate) {
      const { product, quantity: soldQty } = item;
      const stockBefore = product.stock;
      const stockAfter = stockBefore - soldQty;

      product.stock = stockAfter;
      await product.save(sessionOptions);

      await StockMovement.create(
        [
          {
            itemType: 'PRODUCT',
            itemId: product._id,
            itemModel: 'Product',
            itemName: product.name,
            type: 'SALE',
            quantity: -soldQty,
            stockBefore,
            stockAfter,
            unit: product.unit,
            referenceNo: invoiceNumber,
            notes: `Penjualan kasir (${transaction.invoiceNumber})`,
            userId: req.user._id
          }
        ],
        sessionOptions
      );
    }

    // Jika semua langkah berhasil, simpan permanen (commit) transaksi database
    if (useTransaction) {
      await session.commitTransaction();
      session.endSession();
    }

    return successResponse(res, 201, 'Transaksi berhasil disimpan', transaction);
  } catch (error) {
    if (useTransaction && session) {
      await session.abortTransaction();
      session.endSession();
    }
    next(error);
  }
};

// @desc    Get transactions list
// @route   GET /api/transactions
// @access  Private
const getTransactions = async (req, res, next) => {
  try {
    const { startDate, endDate, search, cashierId } = req.query;
    let query = {};

    // Jika Kasir, secara opsional bisa dibatasi atau melihat histori
    if (cashierId) {
      query.cashierId = cashierId;
    }

    if (search) {
      query.$or = [
        { invoiceNumber: { $regex: search, $options: 'i' } },
        { cashierName: { $regex: search, $options: 'i' } },
        { customerName: { $regex: search, $options: 'i' } },
        { customerPhone: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter transaksi berdasarkan rentang tanggal mulai (startDate) sampai akhir (endDate)
    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        query.date.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    const transactions = await Transaction.find(query)
      .populate('cashierId', 'name username role')
      .populate('customerId', 'name phone')
      .sort({ createdAt: -1 });

    return successResponse(res, 200, 'Daftar transaksi berhasil diambil', transactions);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single transaction details
// @route   GET /api/transactions/:id
// @access  Private
const getTransactionById = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate('cashierId', 'name username role')
      .populate('customerId', 'name phone');

    // Jika transaksi dengan ID tersebut tidak ditemukan, kembalikan 404
    if (!transaction) {
      return errorResponse(res, 404, 'Transaksi tidak ditemukan');
    }

    return successResponse(res, 200, 'Detail transaksi berhasil diambil', transaction);
  } catch (error) {
    next(error);
  }
};

// @desc    Generate WhatsApp receipt link (wa.me) without third-party gateway
// @route   POST /api/transactions/send-wa
// @access  Private
const sendWhatsAppReceipt = async (req, res, next) => {
  try {
    const { phone, invoiceNumber, totalAmount } = req.body;

    // Validasi wajib: nomor HP pelanggan harus disertakan
    if (!phone) {
      return errorResponse(res, 400, 'Nomor HP customer wajib disertakan');
    }

    let cleanPhone = String(phone).replace(/[^0-9]/g, '');
    // Ubah awalan '0' menjadi kode negara Indonesia '62'
    if (cleanPhone.startsWith('0')) {
      cleanPhone = '62' + cleanPhone.slice(1);
    }

    const text = encodeURIComponent(
      `Struk Boenda Pie Purwokerto\nNo Invoice: ${invoiceNumber || '-'}\nTotal: Rp ${(Number(totalAmount) || 0).toLocaleString('id-ID')}`
    );
    const waUrl = `https://wa.me/${cleanPhone}?text=${text}`;

    return successResponse(res, 200, 'Link WhatsApp struk berhasil dibuat', { waUrl });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTransaction,
  getTransactions,
  getTransactionById,
  sendWhatsAppReceipt
};
