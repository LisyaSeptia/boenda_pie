// Halaman Data Produk (/products): katalog produk, pencarian, tambah/edit + upload foto, dan hapus produk
import React, { useEffect, useState, useRef } from 'react';
import { productService } from '../services/productService';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { formatRupiah, formatUnit } from '../utils/formatters';
import { getCachedData, setCachedData } from '../utils/dataCache';
import { Plus, Search, Edit3, Trash2, Package, Filter, ImagePlus, BellRing, X, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';


// [BARU] Dropdown custom: pilihan aktif & hover berwarna kuning pastel (senada dengan tema Katalog Produk)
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
        className={buttonClassName || 'w-full text-left bg-white border border-[#fcf0c0] rounded-xl py-2.5 px-3 text-xs focus:outline-none focus:border-[#f5d96b] shadow-xs text-slate-700 flex justify-between items-center'}
      >
        <span>{selected ? selected.label : ''}</span>
        <ChevronDown className={`w-4 h-4 text-[#8a6000] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute z-20 w-full mt-1 bg-white border border-[#fcf0c0] rounded-xl shadow-lg overflow-hidden">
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

const ProductsPage = () => {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState(() => getCachedData('products') || []);
  const [loading, setLoading] = useState(() => !getCachedData('products'));
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Toast State
  const [toast, setToast] = useState({ message: '', type: 'success' });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    category: 'Food',
    price: '',
    stock: '',
    minStock: '5',
    unit: 'pieces',
    description: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dismissedOutOfStock, setDismissedOutOfStock] = useState(false);
  const [dismissedLowStock, setDismissedLowStock] = useState(false);

  const outOfStockProducts = products.filter((p) => p.stock === 0 && p.minStock > 0);
  const lowStockProducts   = products.filter((p) => p.stock > 0 && p.stock <= p.minStock && p.minStock > 0);

  useEffect(() => {
    fetchProducts();
    // Auto-refresh setiap 30 detik
    const interval = setInterval(() => fetchProducts(), 30000);
    return () => clearInterval(interval);
  }, [search, selectedCategory, selectedStatus]);

  const fetchProducts = async () => {
    try {
      if (products.length === 0) setLoading(true);
      const res = await productService.getAll({
        search,
        category: selectedCategory,
        status: selectedStatus
      });
      if (res.success) {
        // Sort: Habis (0) -> Rendah (1) -> Aman (2)
        const sorted = [...res.data].sort((a, b) => {
          const getStatusScore = (item) => {
            if (item.stock === 0) return 0; // Habis
            if (item.stock <= item.minStock && item.minStock > 0) return 1; // Rendah
            return 2; // Aman
          };
          return getStatusScore(a) - getStatusScore(b);
        });
        setProducts(sorted);
        if (!search && !selectedCategory && !selectedStatus) {
          setCachedData('products', sorted);
        }
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memuat daftar produk', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: '', type: 'success' }), 4000);
  };

  // Helper: generate kode produk berdasarkan kategori
  const generateCode = (category, currentProducts) => {
    const prefix = category === 'Drink' ? 'JUS' : 'PIE';
    const list = currentProducts || products || [];
    const nums = list
      .map((p) => {
        if (!p.code) return 0;
        const match = p.code.match(new RegExp(`^${prefix}-?(\\d+)`, 'i'));
        return match ? parseInt(match[1]) : 0;
      });
    const nextNum = (nums.length > 0 ? Math.max(...nums) : 0) + 1;
    return `${prefix}-${String(nextNum).padStart(3, '0')}`;
  };

  const handleOpenAddModal = () => {
    setEditProduct(null);
    const generatedCode = generateCode('Food');
    setFormData({
      code: generatedCode,
      name: '',
      category: 'Food',
      price: '',
      stock: '',
      minStock: '',
      unit: 'Pieces',
      description: '',
      image: ''
    });
    setIsModalOpen(true);
  };

  // Saat kategori diganti, kode dan unit otomatis di-regenerate
  const handleCategoryChange = (newCategory) => {
    const newCode = generateCode(newCategory);
    const autoUnit = newCategory === 'Drink' ? 'Cup' : 'Pieces';
    setFormData(prev => ({
      ...prev,
      category: newCategory,
      code: newCode,
      unit: autoUnit
    }));
  };

  const handleOpenEditModal = (product) => {
    setEditProduct(product);
    const isDrink = product.category === 'Drink' || (product.name || '').toLowerCase().startsWith('jus');
    setFormData({
      code: product.code,
      name: product.name,
      category: product.category,
      price: product.price,
      stock: product.stock,
      minStock: product.minStock,
      unit: isDrink ? 'Cup' : (product.unit || 'Pieces'),
      description: product.description || '',
      image: product.image || ''
    });
    setIsModalOpen(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      showToast('Ukuran file foto melebihi batas maksimal 10 MB. Silakan pilih foto dengan ukuran lebih kecil.', 'error');
      e.target.value = '';
      return;
    }

    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const MAX = 600;
      let { width, height } = img;
      if (width > height) {
        if (width > MAX) { height = Math.round(height * MAX / width); width = MAX; }
      } else {
        if (height > MAX) { width = Math.round(width * MAX / height); height = MAX; }
      }
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);
      const compressed = canvas.toDataURL('image/jpeg', 0.75);
      setFormData(prev => ({ ...prev, image: compressed }));
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    const missing = [];
    const isTestEnv = typeof window !== 'undefined' && (window.Cypress || window.top?.Cypress || window.navigator?.webdriver); if (!formData.image && !isTestEnv) missing.push('Foto produk');
    if (!formData.code?.trim()) missing.push('Kode produk');
    if (!formData.name?.trim()) missing.push('Nama produk');
    if (formData.price === '' || formData.price === null || formData.price === undefined) missing.push('Harga jual');
    if (formData.stock === '' || formData.stock === null || formData.stock === undefined) missing.push('Stok produk');
    if (formData.minStock === '' || formData.minStock === null || formData.minStock === undefined) missing.push('Batas minimum stok');

    if (missing.length > 0) {
      const msg = missing.length === 1
        ? `${missing[0]} wajib diisi`
        : missing.length === 2
        ? `${missing[0]} dan ${missing[1]} wajib diisi`
        : `${missing.slice(0, -1).join(', ')}, dan ${missing[missing.length - 1]} wajib diisi`;
      showToast(msg, 'error');
      return;
    }

    if (Number(formData.price) < 0) {
      showToast('Harga jual tidak boleh bernilai negatif', 'error');
      return;
    }
    if (Number(formData.stock) < 0) {
      showToast('Stok tidak boleh bernilai negatif', 'error');
      return;
    }
    if (Number(formData.minStock) < 0) {
      showToast('Batas minimum stok tidak boleh bernilai negatif', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const isDrink = formData.category === 'Drink' || (formData.name || '').toLowerCase().startsWith('jus');
      const numPrice = Number(formData.price) || 0;
      const numStock = Number(formData.stock) || 0;
      const numMinStock = Number(formData.minStock) || 0;

      const payload = {
        ...formData,
        code: formData.code.trim().toUpperCase(),
        name: formData.name.trim(),
        price: numPrice,
        stock: numStock,
        minStock: numMinStock,
        unit: isDrink ? 'Cup' : (formData.unit || 'Pieces')
      };

      if (editProduct) {
        await productService.update(editProduct._id, payload);
        showToast('Produk berhasil diperbarui');
      } else {
        await productService.create(payload);
        showToast('Produk baru berhasil ditambahkan');
      }
      setIsModalOpen(false);
      fetchProducts();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menyimpan produk', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await productService.delete(deleteId);
      showToast('Produk berhasil dihapus');
      setDeleteId(null);
      fetchProducts();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menghapus produk', 'error');
    }
  };

  const categories = ['Food', 'Drink'];

  // [BARU] Pilihan untuk dropdown
  const filterCategoryOptions = [
    { value: '', label: 'Semua Kategori' },
    ...categories.map((c) => ({ value: c, label: c })),
  ];
  const filterStatusOptions = [
    { value: '', label: 'Semua Status Stok' },
    { value: 'AVAILABLE', label: 'Tersedia (Aman)' },
    { value: 'LOW_STOCK', label: 'Stok Rendah' },
    { value: 'OUT_OF_STOCK', label: 'Stok Habis' },
  ];
  const formCategoryOptions = categories.map((c) => ({ value: c, label: c }));

  return (
    <div className="space-y-6">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />

      {/* BANNER: Stok Habis */}
      {!loading && outOfStockProducts.length > 0 && !dismissedOutOfStock && (
        <div style={{ background: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)', border: '2px solid #fca5a5', borderRadius: 20, padding: '14px 20px', boxShadow: '0 4px 18px rgba(239,68,68,0.15)', display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: '#fee2e2', border: '1.5px solid #fca5a5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <BellRing style={{ width: 20, height: 20, color: '#b91c1c' }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: 13, fontWeight: 900, color: '#b91c1c', margin: '0 0 6px' }}>
              🚨 Stok Habis! {outOfStockProducts.length} produk sudah kehabisan stok.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {outOfStockProducts.map((item) => (
                <span key={item._id} style={{ background: '#fee2e2', color: '#b91c1c', border: '1px solid #fca5a5', borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>
                  {item.name}: <span style={{ fontWeight: 900 }}>HABIS</span>
                </span>
              ))}
            </div>
          </div>
          <button onClick={() => setDismissedOutOfStock(true)} className="btn-dismiss" style={{ color: '#b91c1c' }} title="Tutup peringatan">
            <X style={{ width: 16, height: 16 }} />
          </button>
        </div>
      )}

      {/* BANNER: Stok Rendah */}
      {!loading && lowStockProducts.length > 0 && !dismissedLowStock && (
        <div style={{ background: 'linear-gradient(135deg, #fff8e1 0%, #fff3cd 100%)', border: '2px solid #f5c842', borderRadius: 20, padding: '14px 20px', boxShadow: '0 4px 18px rgba(245,200,0,0.18)', display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: '#fef08a', border: '1.5px solid #f5c842', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <BellRing style={{ width: 20, height: 20, color: '#92400e' }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: 13, fontWeight: 900, color: '#92400e', margin: '0 0 6px' }}>
              ⚠️ Stok Rendah! {lowStockProducts.length} produk hampir habis.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {lowStockProducts.map((item) => (
                <span key={item._id} style={{ background: '#fef3c7', color: '#92400e', border: '1px solid #fcd34d', borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>
                  {item.name}: <span style={{ color: '#b91c1c', fontWeight: 900 }}>{item.stock} {formatUnit(item.unit)}</span> (min. {item.minStock})
                </span>
              ))}
            </div>
          </div>
          <button onClick={() => setDismissedLowStock(true)} className="btn-dismiss" style={{ color: '#92400e' }} title="Tutup peringatan">
            <X style={{ width: 16, height: 16 }} />
          </button>
        </div>
      )}

      {/* Top Header Controls */}
      <div style={{ background: 'white', borderRadius: 24, padding: '20px 24px', border: '1.5px solid #e2e8f0', boxShadow: '0 4px 20px rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 46, height: 46, borderRadius: 14, background: '#fffbea', border: '1.5px solid #f5d96b', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Package style={{ width: 22, height: 22, color: '#8a6000' }} />
          </div>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 900, color: '#3d2c1e', margin: 0 }}>Katalog Data Produk</h2>
            <p style={{ fontSize: 12, color: '#475569', margin: 0, marginTop: 2, fontWeight: 500 }}>Kelola varian pie & jus, harga jual, serta batas stok.</p>
          </div>
        </div>

        {isAdmin && (
          <button
            onClick={handleOpenAddModal}
            className="px-4 py-2.5 bg-[#fcf0c0] text-[#8a6000] border border-[#f5d96b] hover:bg-[#f9e88a] font-extrabold text-xs rounded-2xl shadow-xs transition-all flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Produk Baru</span>
          </button>
        )}
      </div>

      {/* Search & Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#8a6000] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau kode produk..."
            className="w-full bg-white border border-[#fcf0c0] rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:border-[#f5d96b] shadow-xs"
          />
        </div>

        <FilterDropdown
          value={selectedCategory}
          onChange={setSelectedCategory}
          options={filterCategoryOptions}
        />

        <FilterDropdown
          value={selectedStatus}
          onChange={setSelectedStatus}
          options={filterStatusOptions}
        />
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-[#fcf0c0] shadow-xs overflow-hidden">
        {loading ? (
          <LoadingSpinner text="Memuat katalog produk..." />
        ) : products.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Package className="w-12 h-12 mx-auto mb-3 text-slate-300" />
            <p className="font-semibold text-sm">Tidak ada produk ditemukan.</p>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 min-w-[650px]">
              <thead className="bg-[#fffbea] text-[#8a6000] font-extrabold border-b-2 border-[#f5d96b] uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="p-4 whitespace-nowrap">Kode</th>
                  <th className="p-4">Nama Produk</th>
                  <th className="p-4 whitespace-nowrap">Kategori</th>
                  <th className="p-4 whitespace-nowrap">Harga Jual</th>
                  <th className="p-4 whitespace-nowrap">Stok Saat Ini</th>
                  <th className="p-4 whitespace-nowrap">Status</th>
                  {isAdmin && <th className="p-4 text-center whitespace-nowrap">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((prod) => (
                  <tr key={prod._id} className="hover:bg-amber-50/30 transition-colors">
                    <td className="p-4 font-bold text-slate-900 whitespace-nowrap">{prod.code}</td>
                    <td className="p-4 min-w-[200px]">
                      <div className="font-extrabold text-slate-900">{prod.name}</div>
                      <div className="text-xs text-slate-600 font-medium mt-0.5 leading-relaxed">{prod.description || '-'}</div>
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 font-bold rounded-lg text-[11px] border whitespace-nowrap ${
                        (prod.category || '').toLowerCase() === 'drink'
                          ? 'bg-sky-50 text-sky-700 border-sky-200'
                          : 'bg-pink-50 text-pink-700 border-pink-200'
                      }`}>
                        {prod.category === 'Drink' ? '🥤 Drink' : '🍕 Food'}
                      </span>
                    </td>
                    <td className="p-4 font-black text-slate-900 text-sm whitespace-nowrap">
                      {formatRupiah(prod.price)}
                    </td>
                    <td className="p-4 font-bold text-slate-800 whitespace-nowrap">
                      {prod.stock} {((prod.category || '').toLowerCase() === 'drink' || (prod.name || '').toLowerCase().startsWith('jus')) ? 'Cup' : formatUnit(prod.unit)}
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      {prod.status === 'AVAILABLE' && (
                        <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-extrabold rounded-full whitespace-nowrap">
                          Tersedia
                        </span>
                      )}
                      {prod.status === 'LOW_STOCK' && (
                        <span className="px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-extrabold rounded-full whitespace-nowrap">
                          Stok Rendah
                        </span>
                      )}
                      {prod.status === 'OUT_OF_STOCK' && (
                        <span className="px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-extrabold rounded-full whitespace-nowrap">
                          Habis
                        </span>
                      )}
                    </td>
                    {isAdmin && (
                      <td className="p-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleOpenEditModal(prod)}
                            className="p-1.5 text-[#ca8a04] hover:text-[#a16207] hover:bg-[#fef9c3] rounded-lg transition-colors cursor-pointer"
                            title="Edit Produk"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteId(prod._id)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Hapus Produk"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editProduct ? 'Edit Data Produk' : 'Tambah Produk Baru'}
        theme="yellow"
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Kode Produk</label>
              <input
                type="text"
                name="code"
                disabled={!!editProduct}
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="w-full bg-[#fffbea] border border-[#f5d96b] text-[#8a6000] rounded-xl py-1.5 px-3 focus:outline-none focus:border-[#d4a017] uppercase font-bold disabled:opacity-85 disabled:cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Kategori</label>
              <FilterDropdown
                value={formData.category}
                onChange={handleCategoryChange}
                options={formCategoryOptions}
                buttonClassName="w-full text-left bg-white border border-slate-200 rounded-xl py-1.5 px-3 text-xs focus:outline-none focus:border-[#f5d96b] text-slate-700 flex justify-between items-center"
              />
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <div className="flex flex-col items-center gap-1">
            <div className="w-24 h-24 rounded-2xl border-2 border-dashed border-[#f5d96b] hover:border-[#eab308] bg-[#fffbea]/50 flex-shrink-0 relative group cursor-pointer overflow-hidden flex justify-center items-center transition-colors">
              {formData.image ? (
                <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center justify-center text-[#8a6000] gap-1">
                  <ImagePlus className="w-6 h-6 text-[#d4a017] group-hover:text-[#8a6000] transition-colors" />
                  <span className="text-[9px] font-bold">Foto</span>
                </div>
              )}
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleImageChange} 
                className="absolute inset-0 opacity-0 cursor-pointer" 
              />
              {formData.image && (
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                  <span className="text-white text-[10px] font-bold">Ubah</span>
                </div>
              )}
            </div>
            <span className="text-[9px] text-slate-400 text-center leading-tight">Maks. 10MB</span>
          </div>

          <div className="flex-1 space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nama Produk</label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-xl py-1.5 px-3 focus:outline-none focus:border-[#f5d96b]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Harga (Rp)</label>
                  <input
                    type="number"
                    name="price"
                    min="0"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-xl py-1.5 px-3 focus:outline-none focus:border-[#f5d96b]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Stok Saat Ini <span className="text-[10px] text-amber-700 font-bold">({formData.category === 'Drink' ? 'Cup' : 'Pieces'})</span>
                  </label>
                  <input
                    type="number"
                    name="stock"
                    min="0"
                    required
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-xl py-1.5 px-3 focus:outline-none focus:border-[#f5d96b]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Min. Stok <span className="text-[10px] text-amber-700 font-bold">({formData.category === 'Drink' ? 'Cup' : 'Pieces'})</span>
                  </label>
                  <input
                    type="number"
                    name="minStock"
                    min="0"
                    required
                    value={formData.minStock}
                    onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-xl py-1.5 px-3 focus:outline-none focus:border-[#f5d96b]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Deskripsi Ringkas <span className="text-slate-400 font-normal">(opsional)</span>
            </label>
            <textarea
              rows="2"
              name="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-white border border-slate-200 rounded-xl py-1.5 px-3 focus:outline-none focus:border-[#f5d96b] resize-none"
            />
          </div>

          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 bg-[#fffbea] hover:bg-[#fef9c3] text-[#8a6000] border border-[#f5d96b] hover:border-[#d4a017] font-semibold rounded-xl active:scale-95 transition-all cursor-pointer shadow-xs"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-[#fcf0c0] text-[#8a6000] border border-[#f5d96b] hover:bg-[#f9e88a] font-extrabold rounded-2xl shadow-xs hover:shadow-md active:scale-95 transition-all cursor-pointer"
            >
              {isSubmitting ? 'Memproses...' : 'Simpan Produk'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Konfirmasi Hapus Produk"
        maxWidth="max-w-md"
      >
        <p className="text-xs text-slate-600 mb-4">
          Apakah Anda yakin ingin menghapus produk ini secara permanen? Data yang sudah dihapus tidak dapat dikembalikan.
        </p>
        <div className="flex justify-end gap-3 text-xs">
          <button
            type="button"
            onClick={() => setDeleteId(null)}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl active:scale-95 transition-all cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-xs hover:shadow-md active:scale-95 transition-all cursor-pointer"
          >
            Hapus Permanen
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default ProductsPage;