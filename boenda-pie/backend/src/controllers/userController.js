// Controller Manajemen User: menangani CRUD akun Admin/Kasir serta validasi ketat format email & duplikasi
const User = require('../models/User');
const { successResponse, errorResponse } = require('../utils/responseHandler');

const getUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select('-password');
    return successResponse(res, 200, 'Berhasil mendapatkan data pengguna', users);
  } catch (error) {
    next(error);
  }
};

const validateEmailFormat = (email) => {
  if (!email || typeof email !== 'string') return false;
  const clean = email.trim().toLowerCase();
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(clean)) return false;

  const [, domain] = clean.split('@');
  if (!domain) return false;
  if (domain.startsWith('gmail.') && domain !== 'gmail.com') return false;
  if (domain.startsWith('yahoo.') && domain !== 'yahoo.com' && domain !== 'yahoo.co.id') return false;
  if (domain.startsWith('outlook.') && domain !== 'outlook.com') return false;
  if (domain.startsWith('hotmail.') && domain !== 'hotmail.com') return false;
  if (domain.startsWith('boendapie.') && domain !== 'boendapie.com') return false;
  if (domain.endsWith('.co')) return false;

  const parts = domain.split('.');
  const tld1 = parts[parts.length - 1];
  const tld2 = parts.length >= 2 ? `${parts[parts.length - 2]}.${tld1}` : '';
  const allowed = ['com', 'id', 'net', 'org', 'edu', 'gov', 'io', 'my.id', 'co.id', 'ac.id', 'web.id', 'sch.id', 'go.id'];
  return allowed.includes(tld1) || allowed.includes(tld2);
};

const createUser = async (req, res, next) => {
  try {
    const { name, username, email, password, role, isActive } = req.body;
    if (!validateEmailFormat(email)) {
      return errorResponse(res, 400, 'Format email tidak valid atau domain tidak diizinkan. Contoh: lisya@gmail.com');
    }
    const userExists = await User.findOne({ $or: [{ email }, { username }] });
    if (userExists) {
      return errorResponse(res, 400, 'Username atau Email sudah terdaftar');
    }
    const user = await User.create({ name, username, email, password, role, isActive });
    if (user) {
      return successResponse(res, 201, 'Pengguna berhasil ditambahkan', {
        _id: user._id, name: user.name, username: user.username, email: user.email, role: user.role
      });
    } else {
      return errorResponse(res, 400, 'Data pengguna tidak valid');
    }
  } catch (error) {
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return errorResponse(res, 404, 'Pengguna tidak ditemukan');
    
    // Username & Email bersifat permanen (tidak dapat diubah)
    user.name = req.body.name ? req.body.name.trim() : user.name;
    user.role = req.body.role || user.role;
    if (req.body.isActive !== undefined) {
      user.isActive = req.body.isActive;
    }
    if (req.body.password && req.body.password.trim()) {
      user.password = req.body.password.trim();
    }
    
    const updatedUser = await user.save();
    return successResponse(res, 200, 'Pengguna berhasil diperbarui', {
      _id: updatedUser._id, name: updatedUser.name, username: updatedUser.username, email: updatedUser.email, role: updatedUser.role
    });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return errorResponse(res, 404, 'Pengguna tidak ditemukan');
    if (user.role === 'ADMIN') {
      const adminCount = await User.countDocuments({ role: 'ADMIN' });
      if (adminCount <= 1) return errorResponse(res, 400, 'Tidak dapat menghapus admin terakhir');
    }
    await User.deleteOne({ _id: user._id });
    return successResponse(res, 200, 'Pengguna berhasil dihapus');
  } catch (error) {
    next(error);
  }
};

module.exports = { getUsers, createUser, updateUser, deleteUser };
