// Komponen dialog modal reusable untuk form tambah/edit dan konfirmasi hapus/keluar
import React, { useEffect } from 'react';
import { X } from 'lucide-react';

// Pilihan tema warna untuk Modal dan tombol tutup X sesuai tema modul
const MODAL_THEMES = {
  yellow: {
    cardBorder: '#f5d96b',
    divider: '#fcf0c0',
    shadow: '0 20px 60px rgba(245,217,107,0.25), 0 4px 20px rgba(0,0,0,0.08)',
    bg: '#fffbea', bgHover: '#fef08a',
    border: '#f5d96b', borderHover: '#d4a017',
    color: '#8a6000',
  },
  pink: {
    cardBorder: '#f0a3d0',
    divider: '#fff0f7',
    shadow: '0 20px 60px rgba(240,163,208,0.25), 0 4px 20px rgba(0,0,0,0.08)',
    bg: '#fff2ee', bgHover: '#ffddd3',
    border: '#ffc8b0', borderHover: '#f0905e',
    color: '#c04428',
  },
  blue: {
    cardBorder: '#7dcef5',
    divider: '#e8f7ff',
    shadow: '0 20px 60px rgba(125,206,245,0.25), 0 4px 20px rgba(0,0,0,0.08)',
    bg: '#eef0ff', bgHover: '#dde0ff',
    border: '#c5caff', borderHover: '#8f97f5',
    color: '#4850a8',
  },
};

const Modal = ({ isOpen, onClose, title, children, maxWidth = 'max-w-xl', showCloseButton = true, theme = 'yellow' }) => {
  const currentTheme = MODAL_THEMES[theme] || MODAL_THEMES.yellow;

  useEffect(() => {
    const handleKeyDown = (e) => { if (e.key === 'Escape' && isOpen) onClose(); };
    window.addEventListener('keydown', handleKeyDown);

    // Lock background scroll when modal is open
    if (isOpen) {
      const scrollY = window.scrollY;
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      // Restore scroll position on close
      const top = document.body.style.top;
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      if (top) window.scrollTo(0, -parseInt(top || '0'));
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const getMaxWidth = () => {
    if (typeof maxWidth === 'number') return maxWidth;
    if (maxWidth === 'max-w-sm') return 380;
    if (maxWidth === 'max-w-md') return 460;
    if (maxWidth === 'max-w-lg') return 520;
    if (maxWidth === 'max-w-2xl') return 680;
    if (maxWidth === 'max-w-3xl') return 768;
    return 560;
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, overflowY: 'auto' }}>
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(61,44,30,0.3)', backdropFilter: 'blur(4px)' }} onClick={onClose} />
      <div style={{ display: 'flex', minHeight: '100%', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
        <div style={{
          position: 'relative', width: '100%', maxWidth: getMaxWidth(),
          background: 'white', borderRadius: 24, padding: 24,
          border: `1.5px solid ${currentTheme.cardBorder}`, zIndex: 10,
          boxShadow: currentTheme.shadow
        }} onClick={(e) => e.stopPropagation()}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 16, marginBottom: 16, borderBottom: `1.5px solid ${currentTheme.divider}` }}>
            <h3 style={{ fontSize: 17, fontWeight: 800, color: '#3d2c1e', margin: 0 }}>{title}</h3>
            {showCloseButton && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (onClose) onClose();
                }}
                style={{
                  padding: 6, borderRadius: 10,
                  background: currentTheme.bg,
                  border: `1px solid ${currentTheme.border}`,
                  cursor: 'pointer', display: 'flex', alignItems: 'center',
                  color: currentTheme.color,
                  transition: 'all 0.18s cubic-bezier(0.34,1.56,0.64,1)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = currentTheme.bgHover;
                  e.currentTarget.style.borderColor = currentTheme.borderHover;
                  e.currentTarget.style.transform = 'scale(1.15) rotate(90deg)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = currentTheme.bg;
                  e.currentTarget.style.borderColor = currentTheme.border;
                  e.currentTarget.style.transform = 'scale(1) rotate(0deg)';
                }}
                onMouseDown={(e) => { e.currentTarget.style.transform = 'scale(0.9) rotate(90deg)'; }}
                onMouseUp={(e) => { e.currentTarget.style.transform = 'scale(1.15) rotate(90deg)'; }}
                title="Tutup (Esc)"
                aria-label="Tutup"
              >
                <X style={{ width: 16, height: 16 }} />
              </button>
            )}
          </div>
          <div>{children}</div>
        </div>
      </div>
    </div>
  );
};

export default Modal;
