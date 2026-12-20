// Controller Produk: menangani CRUD katalog produk, filter/pencarian, dan pencatatan mutasi stok awal
const Product = require('../models/Product');
const StockMovement = require('../models/StockMovement');
const { successResponse, errorResponse } = require('../utils/responseHandler');

// @desc    Ambil semua data produk
// @route   GET /api/products
// @access  Private
const getProducts = async (req, res, next) => {
  try {
    const { search, category, status } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } }
      ];
    }

    if (category) {
      query.category = category;
    }

    if (status) {
      query.status = status;
    }

    const products = await Product.find(query).sort({ createdAt: -1 });

    // Normalisasi unit jika produk adalah Minuman/Jus
    const normalizedProducts = products.map((p) => {
      const obj = p.toObject();
      if ((obj.category || '').toLowerCase() === 'drink' || (obj.name || '').toLowerCase().startsWith('jus')) {
        obj.unit = 'Cup';
      }
      return obj;
    });

    return successResponse(res, 200, 'Daftar produk berhasil diambil', normalizedProducts);
  } catch (error) {
    next(error);
  }
};

// @desc    Ambil detail satu produk berdasarkan ID
// @route   GET /api/products/:id
// @access  Private
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return errorResponse(res, 404, 'Produk tidak ditemukan');
    }
    return successResponse(res, 200, 'Detail produk berhasil diambil', product);
  } catch (error) {
    next(error);
  }
};

// @desc    Tambah produk baru
// @route   POST /api/products
// @access  Private/Admin
  const createProduct = async (req, res, next) => {
  try {
    const { code, name, category, price, stock, minStock, unit, description, image } = req.body;

    if (!name || !category || price === undefined) {
      return errorResponse(res, 400, 'Nama, kategori, dan harga wajib diisi');
    }

    let finalCode = (code || 'PIE-001').trim().toUpperCase();
    let existingProduct = await Product.findOne({ code: finalCode });
    if (existingProduct) {
      const prefix = finalCode.split('-')[0] || (category === 'Drink' ? 'JUS' : 'PIE');
      const allWithPrefix = await Product.find({ code: new RegExp(`^${prefix}-\\d+`, 'i') }, { code: 1 });
      const nums = allWithPrefix
        .map((p) => {
          const match = p.code.match(new RegExp(`^${prefix}-(\\d+)`, 'i'));
          return match ? parseInt(match[1]) : 0;
        });
      const nextNum = (nums.length > 0 ? Math.max(...nums) : 0) + 1;
      finalCode = `${prefix}-${String(nextNum).padStart(3, '0')}`;
    }

    const initialStock = Number(stock) || 0;
    const isDrink = category === 'Drink' || (name || '').toLowerCase().startsWith('jus');
    const assignedUnit = unit || (isDrink ? 'Cup' : 'Pieces');

    const product = new Product({
      code: finalCode,
      name,
      category,
      price: Number(price),
      stock: initialStock,
      minStock: minStock !== undefined ? Number(minStock) : 5,
      unit: assignedUnit,
      description: description || '',
      image: image || ''
    });

    await product.save();

    // Catat stock movement jika stok awal > 0
    if (initialStock > 0) {
      await StockMovement.create({
        itemType: 'PRODUCT',
        itemId: product._id,
        itemModel: 'Product',
        itemName: product.name,
        type: 'STOCK_IN',
        quantity: initialStock,
        stockBefore: 0,
        stockAfter: initialStock,
        unit: product.unit,
        notes: 'Stok awal pendaftaran produk baru',
        userId: req.user._id
      });
    }

    return successResponse(res, 201, 'Produk berhasil ditambahkan', product);
  } catch (error) {
    next(error);
  }
};

// @desc    Perbarui data produk
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res, next) => {
  try {
    const { name, category, price, stock, minStock, unit, description, image } = req.body;

    const product = await Product.findById(req.params.id);
    if (!product) {
      return errorResponse(res, 404, 'Produk tidak ditemukan');
    }

    const oldStock = product.stock;

    if (name) product.name = name;
    if (category) product.category = category;
    if (price !== undefined) product.price = Number(price);
    if (minStock !== undefined) product.minStock = Number(minStock);
    if (unit) {
      product.unit = unit;
    } else if (category === 'Drink' || (name && name.toLowerCase().startsWith('jus'))) {
      product.unit = 'Cup';
    }
    if (description !== undefined) product.description = description;
    if (image !== undefined) product.image = image;

    // Jika stok di-update secara eksplisit via edit produk
    if (stock !== undefined && Number(stock) !== oldStock) {
      const newStock = Number(stock);
      const diff = newStock - oldStock;
      product.stock = newStock;

      await StockMovement.create({
        itemType: 'PRODUCT',
        itemId: product._id,
        itemModel: 'Product',
        itemName: product.name,
        type: 'ADJUSTMENT',
        quantity: diff,
        stockBefore: oldStock,
        stockAfter: newStock,
        unit: product.unit,
        notes: 'Penyesuaian stok manual via edit produk',
        userId: req.user._id
      });
    }

    await product.save();

    return successResponse(res, 200, 'Produk berhasil diperbarui', product);
  } catch (error) {
    next(error);
  }
};

// @desc    Hapus produk
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return errorResponse(res, 404, 'Produk tidak ditemukan');
    }

    await Product.findByIdAndDelete(req.params.id);

    return successResponse(res, 200, 'Produk berhasil dihapus');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
