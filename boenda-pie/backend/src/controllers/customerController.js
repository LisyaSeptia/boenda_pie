// Controller Pelanggan: menangani pencarian pelanggan dan pembuatan/pembaruan data pelanggan saat checkout
const Customer = require('../models/Customer');
const { successResponse, errorResponse } = require('../utils/responseHandler');

// @desc    Ambil semua data pelanggan atau cari berdasarkan nama/no HP
// @route   GET /api/customers
// @access  Private
const getCustomers = async (req, res, next) => {
  try {
    const { search } = req.query;
    let query = {};

    if (search && search.trim()) {
      const cleanSearch = search.trim();
      query.$or = [
        { name: { $regex: cleanSearch, $options: 'i' } },
        { phone: { $regex: cleanSearch, $options: 'i' } }
      ];
    }

    const customers = await Customer.find(query)
      .sort({ updatedAt: -1, lastOrderAt: -1 })
      .limit(50);

    return successResponse(res, 200, 'Daftar customer berhasil diambil', customers);
  } catch (error) {
    next(error);
  }
};

// @desc    Buat pelanggan baru atau ambil data pelanggan yang sudah ada
// @route   POST /api/customers
// @access  Private
const createOrGetCustomer = async (req, res, next) => {
  try {
    const { name, phone } = req.body;

    if (!name || !name.trim()) {
      return errorResponse(res, 400, 'Nama pelanggan wajib diisi');
    }

    const trimmedName = name.trim();
    const trimmedPhone = phone ? phone.trim() : '';

    // Cek apakah pelanggan dengan nomor HP yang sama sudah terdaftar
    let customer = null;
    if (trimmedPhone) {
      customer = await Customer.findOne({ phone: trimmedPhone });
    }

    // Jika belum ditemukan, cek berdasarkan nama yang sama persis (tidak case-sensitive)
    if (!customer) {
      customer = await Customer.findOne({
        name: { $regex: `^${trimmedName}$`, $options: 'i' }
      });
    }

    if (customer) {
      // Perbarui nomor HP jika belum tersimpan atau ada nomor baru
      if (trimmedPhone && customer.phone !== trimmedPhone) {
        customer.phone = trimmedPhone;
        await customer.save();
      }
      return successResponse(res, 200, 'Data pelanggan ditemukan', customer);
    }

    // Buat data pelanggan baru
    customer = await Customer.create({
      name: trimmedName,
      phone: trimmedPhone
    });

    return successResponse(res, 201, 'Pelanggan baru berhasil ditambahkan', customer);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCustomers,
  createOrGetCustomer
};
