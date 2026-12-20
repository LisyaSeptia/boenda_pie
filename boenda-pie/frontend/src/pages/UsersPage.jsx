// Halaman Manajemen Pengguna (/users): CRUD akun Admin/Kasir dengan validasi format email real-time
import React, { useEffect, useState, useMemo, useRef } from 'react';
import { userService } from '../services/userService';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { getCachedData, setCachedData } from '../utils/dataCache';
import {
  Users,
  Plus,
  Trash2,
  Edit3,
  Shield,
  ShieldCheck,
  Search,
  X,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  AtSign,
  User,
  Save,
  Loader2,
  Lock,
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { Navigate } from 'react-router-dom';

const getInitials = (name = '') => {
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const avatarColors = [
  { bg: '#fffbea', text: '#8a6000', border: '#f5d96b' },
  { bg: '#e8f7ff', text: '#1a6fa0', border: '#7dcef5' },
  { bg: '#fff0f7', text: '#a0336e', border: '#f0a3d0' },
  { bg: '#ecfdf5', text: '#065f46', border: '#6ee7b7' },
  { bg: '#f5f3ff', text: '#6d28d9', border: '#c4b5fd' },
];

const getAvatarStyle = (name = '') => {
  const code = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return avatarColors[code % avatarColors.length];
};

const AvatarBadge = ({ name = '', size = 42 }) => {
  const st = getAvatarStyle(name);
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 14,
        background: st.bg,
        border: `1.5px solid ${st.border}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        fontWeight: 900,
        fontSize: Math.round(size * 0.36),
        color: st.text,
        letterSpacing: 0.5,
        boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
      }}
    >
      {getInitials(name)}
    </div>
  );
};



// [BARU] Dropdown custom: pilihan aktif & hover berwarna kuning pastel (senada dengan tema Manajemen Pengguna)
const FilterDropdown = ({ value, onChange, options, buttonClassName }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Tutup dropdown kalau klik di luar
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const selected = options.find((o) => o.value === value);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={buttonClassName || 'w-full text-left bg-white border border-[#fcf0c0] rounded-xl py-1.5 px-3 text-xs focus:outline-none focus:border-[#f5d96b] text-slate-700 flex justify-between items-center gap-2'}
      >
        <span className="truncate">{selected ? selected.label : ''}</span>
        <ChevronDown className={`w-4 h-4 text-[#8a6000] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute z-20 w-full mt-1 bg-white border border-[#fcf0c0] rounded-xl shadow-lg max-h-60 overflow-y-auto">
          {options.map((opt) => (
            <div
              key={opt.value}
              onClick={() => { onChange(opt.value); setOpen(false); }}
              className={`px-3 py-2 cursor-pointer text-xs text-slate-700 hover:bg-[#fffbea] hover:text-[#8a6000] transition-colors ${value === opt.value ? 'bg-[#fffbea] text-[#8a6000] font-bold border-l-2 border-[#f5d96b]' : ''}`}
            >
              {opt.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// [BARU] Pilihan peran untuk dropdown
const ROLE_OPTIONS = [
  { value: 'KASIR', label: 'Kasir' },
  { value: 'ADMIN', label: 'Admin' },
];

// Helper validasi email spesifik & dinamis
const getEmailValidationStatus = (email) => {
  if (!email || !email.trim()) {
    return {
      isValid: false,
      isInitial: true,
      message: 'Contoh: lisya@gmail.com'
    };
  }

  const clean = email.trim().toLowerCase();

  // 1. Cek tanda @
  if (!clean.includes('@')) {
    return {
      isValid: false,
      message: `Tambahkan @ pada email · contoh: ${clean}@gmail.com`
    };
  }

  const parts = clean.split('@');
  if (parts.length > 2) {
    return {
      isValid: false,
      message: 'Email hanya boleh memiliki 1 tanda @ · contoh: lisya@gmail.com'
    };
  }

  const [localPart, domainPart] = parts;

  // 2. Cek bagian nama sebelum @
  if (!localPart) {
    return {
      isValid: false,
      message: 'Isi nama sebelum tanda @ · contoh: lisya@gmail.com'
    };
  }

  if (!/^[a-zA-Z0-9._%+-]+$/.test(localPart)) {
    return {
      isValid: false,
      message: 'Nama sebelum @ hanya boleh huruf, angka, titik, atau tanda hubung'
    };
  }

  // 3. Cek bagian domain setelah @
  if (!domainPart) {
    return {
      isValid: false,
      message: 'Tambahkan nama domain setelah @ · contoh: gmail.com'
    };
  }

  if (!domainPart.includes('.')) {
    return {
      isValid: false,
      message: `Tambahkan titik pada domain · contoh: ${localPart}@${domainPart}.com`
    };
  }

  if (domainPart.endsWith('.')) {
    return {
      isValid: false,
      message: 'Tambahkan ekstensi domain setelah titik · contoh: .com'
    };
  }

  // 4. Deteksi typo & validasi domain penyedia populer (cth: gmail.co -> tidak valid)
  if (domainPart.startsWith('gmail.')) {
    if (domainPart !== 'gmail.com') {
      return {
        isValid: false,
        message: 'Domain Gmail harus @gmail.com · contoh: lisya@gmail.com'
      };
    }
  } else if (domainPart.startsWith('yahoo.')) {
    if (domainPart !== 'yahoo.com' && domainPart !== 'yahoo.co.id') {
      return {
        isValid: false,
        message: 'Domain Yahoo harus @yahoo.com atau @yahoo.co.id'
      };
    }
  } else if (domainPart.startsWith('outlook.')) {
    if (domainPart !== 'outlook.com') {
      return {
        isValid: false,
        message: 'Domain Outlook harus @outlook.com · contoh: lisya@outlook.com'
      };
    }
  } else if (domainPart.startsWith('hotmail.')) {
    if (domainPart !== 'hotmail.com') {
      return {
        isValid: false,
        message: 'Domain Hotmail harus @hotmail.com'
      };
    }
  } else if (domainPart.startsWith('boendapie.')) {
    if (domainPart !== 'boendapie.com') {
      return {
        isValid: false,
        message: 'Domain Boenda Pie harus @boendapie.com'
      };
    }
  }

  // 5. Cek akhiran .co (sering typo dari .com atau lupa .id)
  if (domainPart.endsWith('.co')) {
    return {
      isValid: false,
      message: 'Akhiran .co tidak lengkap. Gunakan .com atau .co.id · contoh: lisya@gmail.com'
    };
  }

  // 6. Validasi ekstensi TLD yang diakui
  const allowedTlds = ['com', 'id', 'net', 'org', 'edu', 'gov', 'io', 'my.id', 'co.id', 'ac.id', 'web.id', 'sch.id', 'go.id'];
  const domainParts = domainPart.split('.');
  const tld1 = domainParts[domainParts.length - 1];
  const tld2 = domainParts.length >= 2 ? `${domainParts[domainParts.length - 2]}.${tld1}` : '';

  if (!allowedTlds.includes(tld1) && !allowedTlds.includes(tld2)) {
    return {
      isValid: false,
      message: 'Ekstensi domain tidak valid (gunakan .com, .co.id, atau .id) · contoh: lisya@gmail.com'
    };
  }

  // 7. Regex format email keseluruhan
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(clean)) {
    return {
      isValid: false,
      message: 'Format email tidak valid · contoh: lisya@gmail.com'
    };
  }

  return {
    isValid: true,
    message: '✓ Format email valid'
  };
};

const UsersPage = () => {
  const { user: currentUser, isAdmin, updateUserData } = useAuth();
  const [users, setUsers] = useState(() => getCachedData('users') || []);
  const [loading, setLoading] = useState(() => !getCachedData('users'));
  const [toast, setToast] = useState({ message: '', type: 'success' });

  // Filter & Search
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  // Modals state
  const [modalMode, setModalMode] = useState(null); // 'create' | 'edit' | 'password' | null
  const [activeUser, setActiveUser] = useState(null);
  const [formData, setFormData] = useState({
    id: null,
    name: '',
    username: '',
    email: '',
    password: '',
    role: 'KASIR',
    isActive: true
  });
  const [passwordForm, setPasswordForm] = useState({
    newPassword: '',
    confirmPassword: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [emailTouched, setEmailTouched] = useState(false);

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      if (users.length === 0) setLoading(true);
      const res = await userService.getAll();
      if (res.success) {
        setUsers(res.data);
        setCachedData('users', res.data);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memuat daftar pengguna', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: '', type: 'success' }), 4000);
  };

  // Stats calculation
  const stats = useMemo(() => {
    return {
      total: users.length,
      kasir: users.filter((u) => u.role === 'KASIR').length,
      admin: users.filter((u) => u.role === 'ADMIN').length,
      active: users.filter((u) => u.isActive).length,
    };
  }, [users]);

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchRole = roleFilter === 'ALL' || u.role === roleFilter;
      const q = search.toLowerCase().trim();
      const matchSearch =
        !q ||
        u.name?.toLowerCase().includes(q) ||
        u.username?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q);
      return matchRole && matchSearch;
    });
  }, [users, search, roleFilter]);

  // Modal Handlers
  const handleOpenCreate = () => {
    setFormData({
      id: null,
      name: '',
      username: '',
      email: '',
      password: '',
      role: 'KASIR',
      isActive: true
    });
    setShowPassword(false);
    setEmailTouched(false);
    setModalMode('create');
  };

  const handleOpenEdit = (user) => {
    setActiveUser(user);
    setFormData({
      id: user._id,
      name: user.name || '',
      username: user.username || '',
      email: user.email || '',
      password: '',
      role: user.role || 'KASIR',
      isActive: user.isActive !== undefined ? user.isActive : true
    });
    setModalMode('edit');
  };

  const handleOpenPassword = (user) => {
    setActiveUser(user);
    setPasswordForm({ newPassword: '', confirmPassword: '' });
    setShowPassword(false);
    setShowConfirmPassword(false);
    setModalMode('password');
  };

  const closeModal = () => {
    setModalMode(null);
    setActiveUser(null);
    setIsSubmitting(false);
    setEmailTouched(false);
  };

  // Submit Tambah / Edit Pengguna
  const handleSubmitUser = async (e) => {
    e.preventDefault();
    const missing = [];
    if (!formData.name?.trim()) missing.push('Nama pengguna');
    if (modalMode === 'create') {
      if (!formData.username?.trim()) missing.push('Username');
      if (!formData.email?.trim()) missing.push('Email');
      if (!formData.password) missing.push('Password');
    }

    if (missing.length > 0) {
      const msg = missing.length === 1
        ? `${missing[0]} wajib diisi`
        : missing.length === 2
        ? `${missing[0]} dan ${missing[1]} wajib diisi`
        : `${missing.slice(0, -1).join(', ')}, dan ${missing[missing.length - 1]} wajib diisi`;
      showToast(msg, 'error');
      return;
    }

    // Validasi format email dengan pesan spesifik per kesalahan
    if (modalMode === 'create' && formData.email?.trim()) {
      const emailStatus = getEmailValidationStatus(formData.email);
      if (!emailStatus.isValid) {
        showToast(emailStatus.message, 'error');
        return;
      }
    }

    if (modalMode === 'create' && formData.password) {
      const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d).{6,}$/;
      if (!passwordPattern.test(formData.password)) {
        showToast('Password minimal 6 karakter dan mengandung huruf serta angka', 'error');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      if (modalMode === 'create') {
        const payload = {
          name: formData.name.trim(),
          username: formData.username.trim().toLowerCase(),
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
          role: formData.role || 'KASIR',
          isActive: true
        };
        await userService.create(payload);
        showToast('Akun baru berhasil ditambahkan!');
      } else if (modalMode === 'edit') {
        const { id, ...rest } = formData;
        const payload = {
          name: rest.name.trim(),
          role: rest.role,
          isActive: true
        };
        const res = await userService.update(id, payload);

        // Jika mengedit akun diri sendiri, update context auth
        if (currentUser && (currentUser._id === id || currentUser.id === id)) {
          if (res?.data) {
            updateUserData(res.data);
          }
        }

        showToast('Data pengguna berhasil diperbarui!');
      }

      setCachedData('users', null);
      closeModal();
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menyimpan data pengguna', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Ubah Password
  const handleSubmitPassword = async (e) => {
    e.preventDefault();
    const { newPassword, confirmPassword } = passwordForm;

    const missing = [];
    if (!newPassword) missing.push('Password baru');
    if (!confirmPassword) missing.push('Konfirmasi password');

    if (missing.length > 0) {
      const msg = missing.length === 1
        ? `${missing[0]} wajib diisi`
        : `${missing[0]} dan ${missing[1]} wajib diisi`;
      return showToast(msg, 'error');
    }

    const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d).{6,}$/;
    if (!passwordPattern.test(newPassword)) {
      return showToast('Password baru minimal 6 karakter dan mengandung huruf serta angka', 'error');
    }
    if (newPassword !== confirmPassword) {
      return showToast('Konfirmasi password tidak cocok', 'error');
    }

    setIsSubmitting(true);
    try {
      await userService.update(activeUser._id, { password: newPassword });
      showToast(`Password akun "${activeUser.name}" berhasil diubah!`);
      closeModal();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal mengubah password', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Hapus Pengguna
  const handleDeleteUser = async () => {
    if (!deleteTarget) return;

    if (currentUser && (currentUser._id === deleteTarget._id || currentUser.id === deleteTarget._id)) {
      showToast('Anda tidak dapat menghapus akun Anda sendiri!', 'error');
      setDeleteTarget(null);
      return;
    }

    try {
      await userService.delete(deleteTarget._id);
      showToast(`Akun "${deleteTarget.name}" berhasil dihapus.`);
      setCachedData('users', null);
      setDeleteTarget(null);
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menghapus pengguna', 'error');
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />

      {/* Top Header & Tambah Akun (Tema Kuning Elegan Khas Boenda Pie) */}
      <div
        style={{
          background: 'white',
          borderRadius: 24,
          padding: '20px 24px',
          border: '1.5px solid #e2e8f0',
          boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 14,
              background: '#fffbea',
              border: '1.5px solid #f5d96b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <Users style={{ width: 22, height: 22, color: '#8a6000' }} />
          </div>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 900, color: '#3d2c1e', margin: 0 }}>
              Manajemen Pengguna &amp; Akun
            </h2>
            <p style={{ fontSize: 12, color: '#64748b', margin: 0, marginTop: 2, fontWeight: 500 }}>
              Kelola data staf kasir dan admin, ganti nama akun, atur peran serta kata sandi.
            </p>
          </div>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 bg-[#fcf0c0] text-[#8a6000] border border-[#f5d96b] hover:bg-[#fae792] font-extrabold text-xs rounded-2xl shadow-xs transition-all flex items-center gap-2 shrink-0 cursor-pointer active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Akun Baru</span>
        </button>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
        {/* Tab Filter Peran (Kasir Pink, Admin Biru) */}
        <div className="flex gap-2 flex-wrap" style={{ flexShrink: 0 }}>
          <button
            onClick={() => setRoleFilter('ALL')}
            style={{ minWidth: 155 }}
            className={`px-4 py-2 rounded-2xl text-xs font-extrabold transition-colors border cursor-pointer ${
              roleFilter === 'ALL'
                ? 'bg-[#fcf0c0] text-[#8a6000] border-[#f5d96b]'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-[#fffbea] hover:border-[#f5d96b] hover:text-[#8a6000]'
            }`}
          >
            Semua Pengguna ({stats.total})
          </button>
          <button
            onClick={() => setRoleFilter('KASIR')}
            style={{ minWidth: 100 }}
            className={`px-4 py-2 rounded-2xl text-xs font-extrabold transition-colors border cursor-pointer ${
              roleFilter === 'KASIR'
                ? 'bg-[#f8cee8] text-[#a0336e] border-[#f0a3d0]'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-[#fff0f7] hover:border-[#f0a3d0] hover:text-[#a0336e]'
            }`}
          >
            Kasir ({stats.kasir})
          </button>
          <button
            onClick={() => setRoleFilter('ADMIN')}
            style={{ minWidth: 130 }}
            className={`px-4 py-2 rounded-2xl text-xs font-extrabold transition-colors border cursor-pointer ${
              roleFilter === 'ADMIN'
                ? 'bg-[#beeaff] text-[#1a6fa0] border-[#7dcef5]'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-[#e8f7ff] hover:border-[#7dcef5] hover:text-[#1a6fa0]'
            }`}
          >
            Administrator ({stats.admin})
          </button>
        </div>

        {/* Input Search Box dengan Garis Pinggir Kuning Soft */}
        <div style={{ position: 'relative', minWidth: 260, maxWidth: 380, flex: 1 }}>
          <Search
            style={{
              width: 15,
              height: 15,
              color: '#c8a84b',
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)'
            }}
          />
          <input
            type="text"
            placeholder="Cari nama, username, atau email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: '100%',
              background: 'white',
              border: '1px solid #f0e6c0',
              borderRadius: 14,
              padding: '8px 34px 8px 36px',
              fontSize: 12,
              color: '#334155',
              outline: 'none',
              boxSizing: 'border-box',
              fontWeight: 400
            }}
            onFocus={(e) => (e.target.style.borderColor = '#f5d96b')}
            onBlur={(e) => (e.target.style.borderColor = '#f0e6c0')}
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              style={{
                position: 'absolute',
                right: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#94a3b8',
                padding: 2,
                display: 'flex'
              }}
            >
              <X style={{ width: 14, height: 14 }} />
            </button>
          )}
        </div>
      </div>

      {/* Summary Metric Cards (3 Kartu Bersih Persis Laporan) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Card 1: Total Pengguna (Kuning Pastel Utama) */}
        <div
          className="hover-wobble"
          style={{
            background: 'linear-gradient(135deg, #fffbea 0%, #fcf0c0 100%)',
            padding: '18px 20px',
            borderRadius: 20,
            border: '1.5px solid #f5d96b',
            boxShadow: '0 2px 14px rgba(0,0,0,0.05)',
            display: 'flex',
            alignItems: 'center',
            gap: 16
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
            }}
          >
            <Users style={{ width: 22, height: 22, color: '#8a6000' }} />
          </div>
          <div style={{ minWidth: 0 }}>
            <p
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: '#7a5500',
                textTransform: 'uppercase',
                letterSpacing: 0.5,
                margin: '0 0 4px'
              }}
            >
              Total Akun Pengguna
            </p>
            <h3 style={{ fontSize: 18, fontWeight: 900, color: '#3d2c1e', margin: 0, lineHeight: 1 }}>
              {stats.total} Akun
            </h3>
          </div>
        </div>

        {/* Card 2: Total Kasir (Pink Pastel Lembut) */}
        <div
          className="hover-wobble"
          style={{
            background: 'linear-gradient(135deg, #fff0f7 0%, #f8cee8 100%)',
            padding: '18px 20px',
            borderRadius: 20,
            border: '1.5px solid #f0a3d0',
            boxShadow: '0 2px 14px rgba(0,0,0,0.05)',
            display: 'flex',
            alignItems: 'center',
            gap: 16
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
            }}
          >
            <Shield style={{ width: 22, height: 22, color: '#a0336e' }} />
          </div>
          <div style={{ minWidth: 0 }}>
            <p
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: '#8a2060',
                textTransform: 'uppercase',
                letterSpacing: 0.5,
                margin: '0 0 4px'
              }}
            >
              Total Staf Kasir
            </p>
            <h3 style={{ fontSize: 18, fontWeight: 900, color: '#3d2c1e', margin: 0, lineHeight: 1 }}>
              {stats.kasir} Kasir
            </h3>
          </div>
        </div>

        {/* Card 3: Administrator (Biru Pastel Lembut) */}
        <div
          className="hover-wobble"
          style={{
            background: 'linear-gradient(135deg, #e8f7ff 0%, #beeaff 100%)',
            padding: '18px 20px',
            borderRadius: 20,
            border: '1.5px solid #7dcef5',
            boxShadow: '0 2px 14px rgba(0,0,0,0.05)',
            display: 'flex',
            alignItems: 'center',
            gap: 16
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
            }}
          >
            <ShieldCheck style={{ width: 22, height: 22, color: '#1a6fa0' }} />
          </div>
          <div style={{ minWidth: 0 }}>
            <p
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: '#1a5a80',
                textTransform: 'uppercase',
                letterSpacing: 0.5,
                margin: '0 0 4px'
              }}
            >
              Administrator
            </p>
            <h3 style={{ fontSize: 18, fontWeight: 900, color: '#3d2c1e', margin: 0, lineHeight: 1 }}>
              {stats.admin} Admin
            </h3>
          </div>
        </div>
      </div>

      {/* Users Table (Tanpa Kolom Status, Bersih & Rapih) */}
      <div className="bg-white rounded-2xl border border-[#fcf0c0] shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <LoadingSpinner text="Memuat data pengguna..." />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Users className="w-12 h-12 mx-auto mb-3 text-amber-200" />
            <p className="font-semibold text-sm text-slate-600">Tidak ada pengguna ditemukan.</p>
          </div>
        ) : (
          <div className="w-full overflow-x-auto" style={{ overflowY: 'scroll', scrollbarWidth: 'none' }}>
            <table className="w-full text-left text-xs text-slate-700" style={{ tableLayout: 'fixed', minWidth: 640 }}>
              <colgroup>
                <col style={{ width: 90 }} />
                <col style={{ width: '30%' }} />
                <col style={{ width: '30%' }} />
                <col style={{ width: 120 }} />
                <col style={{ width: 110 }} />
              </colgroup>
              <thead className="bg-[#fffbea] text-[#8a6000] font-extrabold border-b-2 border-[#f5d96b] uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="p-4 whitespace-nowrap">KODE</th>
                  <th className="p-4">NAMA PENGGUNA</th>
                  <th className="p-4 whitespace-nowrap">USERNAME &amp; EMAIL</th>
                  <th className="p-4 whitespace-nowrap">PERAN</th>
                  <th className="p-4 text-center whitespace-nowrap">AKSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u, idx) => {
                  const isCurrent = currentUser && (currentUser._id === u._id || currentUser.id === u._id);
                  const userCode = `USR-${String(idx + 1).padStart(3, '0')}`;

                  return (
                    <tr key={u._id} className="hover:bg-amber-50/30 transition-colors">
                      <td className="p-4 font-bold text-slate-900 whitespace-nowrap">
                        {userCode}
                      </td>
                      <td className="p-4 min-w-[200px]">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-slate-900 text-sm">{u.name}</span>
                          {isCurrent && (
                            <span className="px-2 py-0.5 bg-[#fcf0c0] text-[#8a6000] border border-[#f5d96b] font-black rounded-lg text-[9px] uppercase tracking-wider whitespace-nowrap">
                              Akun Anda
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 font-medium mt-0.5 leading-relaxed">
                          ID: {u._id.slice(-6).toUpperCase()} &bull; Terdaftar di sistem
                        </div>
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        <div className="font-bold text-slate-900">@{u.username}</div>
                        <div className="text-xs text-slate-500 font-medium">{u.email}</div>
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 font-bold rounded-lg text-[11px] border whitespace-nowrap ${
                          u.role === 'ADMIN'
                            ? 'bg-sky-50 text-sky-700 border-sky-200'
                            : 'bg-pink-50 text-pink-700 border-pink-200'
                        }`}>
                          {u.role === 'ADMIN' ? '👑 Admin' : '💼 Kasir'}
                        </span>
                      </td>
                      <td className="p-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleOpenEdit(u)}
                            className="p-1.5 text-[#ca8a04] hover:text-[#a16207] hover:bg-[#fef9c3] rounded-lg transition-colors cursor-pointer"
                            title="Edit Nama Pengguna"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOpenPassword(u)}
                            className="p-1.5 text-sky-600 hover:text-sky-700 hover:bg-sky-50 rounded-lg transition-colors cursor-pointer"
                            title="Ganti Password Akun"
                          >
                            <KeyRound className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(u)}
                            disabled={isCurrent}
                            className={`p-1.5 rounded-lg transition-colors ${
                              isCurrent
                                ? 'text-slate-300 cursor-not-allowed'
                                : 'text-rose-500 hover:text-rose-700 hover:bg-rose-50 cursor-pointer'
                            }`}
                            title={isCurrent ? 'Tidak bisa menghapus akun sendiri' : 'Hapus Pengguna'}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* [DIUBAH] MODAL: Tambah / Edit Pengguna
          Sekarang memakai komponen <Modal> yang sama dengan Data Produk,
          dengan gaya form yang sama (label, kotak input, tombol) */}
      <Modal
        isOpen={modalMode === 'create' || modalMode === 'edit'}
        onClose={closeModal}
        title={modalMode === 'create' ? 'Tambah Akun Baru' : 'Edit Pengguna'}
        theme="yellow"
      >
        <form onSubmit={handleSubmitUser} noValidate autoComplete="off" className="space-y-4 text-xs">
          {/* Info akun yang sedang diedit */}
          {modalMode === 'edit' && activeUser && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 12px',
                background: '#fffbea',
                borderRadius: 14,
                border: '1.5px solid #f5d96b'
              }}
            >
              <AvatarBadge name={activeUser.name} size={38} />
              <div>
                <div style={{ fontWeight: 800, fontSize: 13, color: '#3d2c1e' }}>{activeUser.name}</div>
                <div style={{ fontSize: 11, color: '#8a6000', fontWeight: 600 }}>@{activeUser.username} &bull; {activeUser.role}</div>
              </div>
            </div>
          )}

          {/* Nama Lengkap */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Nama Lengkap</label>
            <input
              required
              type="text"
              name="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-white border border-slate-200 rounded-xl py-1.5 px-3 focus:outline-none focus:border-[#f5d96b]"
            />
          </div>

          {/* Username & Peran */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Username</label>
              <input
                required
                type="text"
                name="username"
                value={formData.username}
                onChange={(e) => modalMode === 'create' && setFormData({ ...formData, username: e.target.value })}
                disabled={modalMode === 'edit'}
                className="w-full bg-white border border-slate-200 rounded-xl py-1.5 px-3 focus:outline-none focus:border-[#f5d96b] disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Peran (Role)</label>
              <FilterDropdown
                value={formData.role}
                onChange={(val) => setFormData({ ...formData, role: val })}
                options={ROLE_OPTIONS}
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Alamat Email</label>
            <input
              required
              type="email"
              name="email"
              value={formData.email}
              onChange={(e) => modalMode === 'create' && setFormData({ ...formData, email: e.target.value })}
              onFocus={() => modalMode === 'create' && setEmailTouched(true)}
              disabled={modalMode === 'edit'}
              className="w-full bg-white border border-slate-200 rounded-xl py-1.5 px-3 focus:outline-none focus:border-[#f5d96b] disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed"
            />
            {modalMode === 'create' && (() => {
              const status = getEmailValidationStatus(formData.email);
              if (status.isInitial || !formData.email) {
                return (
                  <p className="mt-1 text-[11px] text-slate-400">
                    Contoh: lisya@gmail.com
                  </p>
                );
              }
              if (!status.isValid) {
                return (
                  <p className="mt-1 text-[11px] text-amber-600 font-medium">
                    {status.message}
                  </p>
                );
              }
              return (
                <p className="mt-1 text-[11px] text-emerald-600 font-semibold">
                  {status.message}
                </p>
              );
            })()}
          </div>

          {/* Password saat create akun */}
          {modalMode === 'create' ? (
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Password Awal Akun (Minimal 6 Karakter)</label>
              <div className="relative">
                <input
                  required
                  minLength={6}
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-xl py-1.5 pl-3 pr-10 focus:outline-none focus:border-[#f5d96b]"
                />
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setShowPassword(!showPassword)}
                  className="no-transform absolute right-0 top-0 bottom-0 w-10 flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  tabIndex={-1}
                >
                  {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ) : (
            /* Kartu ganti password saat edit */
            <div
              style={{
                background: '#fffbea',
                border: '1.5px solid #f5d96b',
                borderRadius: 14,
                padding: '10px 12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    background: '#fcf0c0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#8a6000',
                    flexShrink: 0
                  }}
                >
                  <KeyRound style={{ width: 16, height: 16 }} />
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: '#1e293b' }}>
                    Kata Sandi Akun
                  </div>
                  <div style={{ fontSize: 11, color: '#8a6000' }}>
                    Ingin mengubah kata sandi akun ini?
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (activeUser) {
                    handleOpenPassword(activeUser);
                  }
                }}
                style={{
                  padding: '6px 12px',
                  borderRadius: 10,
                  background: '#fcf0c0',
                  border: '1px solid #f5d96b',
                  color: '#8a6000',
                  fontSize: 11,
                  fontWeight: 800,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                Ganti Sandi
              </button>
            </div>
          )}

          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 bg-[#fff4e7] hover:bg-[#ffe5c7] text-[#9a4a00] border border-[#ffdbb5] hover:border-[#f5a623] font-semibold rounded-xl active:scale-95 transition-all cursor-pointer shadow-xs"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-[#fcf0c0] text-[#8a6000] border border-[#f5d96b] hover:bg-[#f9e88a] font-extrabold rounded-2xl shadow-xs hover:shadow-md active:scale-95 transition-all cursor-pointer"
            >
              {isSubmitting ? 'Memproses...' : modalMode === 'create' ? 'Buat Akun Baru' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: Ganti Password (Gaya Seragam dengan Edit Pengguna) */}
      <Modal
        isOpen={modalMode === 'password' && !!activeUser}
        onClose={closeModal}
        title="Ganti Password Akun"
        maxWidth="max-w-md"
        theme="yellow"
      >
        {activeUser && (
          <form onSubmit={handleSubmitPassword} noValidate autoComplete="off" className="space-y-4 text-xs">
            {/* Info akun yang sedang diganti passwordnya */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 12px',
                background: '#fffbea',
                borderRadius: 14,
                border: '1.5px solid #f5d96b'
              }}
            >
              <AvatarBadge name={activeUser.name} size={38} />
              <div>
                <div style={{ fontWeight: 800, fontSize: 13, color: '#3d2c1e' }}>{activeUser.name}</div>
                <div style={{ fontSize: 11, color: '#8a6000', fontWeight: 600 }}>
                  @{activeUser.username} &bull; {activeUser.role}
                </div>
              </div>
            </div>

            {/* Password Baru */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Password Baru (Minimal 6 Karakter)
              </label>
              <div className="relative">
                <input
                  required
                  minLength={6}
                  type={showPassword ? 'text' : 'password'}
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-xl py-1.5 pl-3 pr-10 focus:outline-none focus:border-[#f5d96b]"
                />
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setShowPassword(!showPassword)}
                  className="no-transform absolute right-0 top-0 bottom-0 w-10 flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  tabIndex={-1}
                >
                  {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Konfirmasi Password Baru */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Konfirmasi Password Baru
              </label>
              <div className="relative">
                <input
                  required
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-xl py-1.5 pl-3 pr-10 focus:outline-none focus:border-[#f5d96b]"
                />
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="no-transform absolute right-0 top-0 bottom-0 w-10 flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  tabIndex={-1}
                >
                  {showConfirmPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>
            </div>


            {/* Tombol Aksi */}
            <div className="pt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={closeModal}
                className="px-4 py-2 bg-[#fff4e7] hover:bg-[#ffe5c7] text-[#9a4a00] border border-[#ffdbb5] hover:border-[#f5a623] font-semibold rounded-xl active:scale-95 transition-all cursor-pointer shadow-xs"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-[#fcf0c0] text-[#8a6000] border border-[#f5d96b] hover:bg-[#f9e88a] font-extrabold rounded-2xl shadow-xs hover:shadow-md active:scale-95 transition-all cursor-pointer"
              >
                {isSubmitting ? 'Memproses...' : 'Simpan Password'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* MODAL: Konfirmasi Hapus Akun (Gaya Seragam dengan Produk) */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Konfirmasi Hapus Pengguna"
        maxWidth="max-w-md"
      >
        {deleteTarget && (
          <div>
            <div className="flex items-center gap-3 p-3 bg-rose-50 border border-rose-200 rounded-xl mb-4">
              <AvatarBadge name={deleteTarget.name} size={40} />
              <div>
                <div className="font-bold text-xs text-slate-800">{deleteTarget.name}</div>
                <div className="text-[11px] text-slate-500 font-medium">@{deleteTarget.username} &bull; {deleteTarget.role}</div>
              </div>
            </div>
            <p className="text-xs text-slate-600 mb-4">
              Apakah Anda yakin ingin menghapus akun ini secara permanen dari sistem? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex justify-end gap-3 text-xs">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl active:scale-95 transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDeleteUser}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-xs hover:shadow-md active:scale-95 transition-all cursor-pointer"
              >
                Hapus Permanen
              </button>
            </div>
          </div>
        )}
      </Modal>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        input::-ms-reveal, input::-ms-clear { display: none; }
      `}</style>
    </div>
  );
};

export default UsersPage;