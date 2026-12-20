import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

// Context global untuk menyimpan status autentikasi user (login, logout, role, dan token JWT)
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // Ambil data user & token dari localStorage agar sesi tetap aktif saat halaman di-refresh
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  // Verifikasi ulang keabsahan token ke endpoint /api/auth/me setiap kali token berubah
  useEffect(() => {
    const verifyUser = async () => {
      if (token) {
        try {
          const res = await authService.getMe();
          if (res.success && res.data.user) {
            setUser(res.data.user);
            localStorage.setItem('user', JSON.stringify(res.data.user));
          }
        } catch (err) {
          console.error('Session expired or invalid token:', err);
          logout();
        }
      }
      setLoading(false);
    };

    verifyUser();
  }, [token]);

  // Fungsi login: panggil API login, simpan token & data user ke state dan localStorage
  const login = async (credentials) => {
    const res = await authService.login(credentials);
    if (res.success && res.data) {
      const { token: newToken, user: userData } = res.data;
      setToken(newToken);
      setUser(userData);
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(userData));
      return userData;
    }
    throw new Error(res.message || 'Login gagal');
  };

  // Fungsi logout: bersihkan token dan data user dari localStorage serta state
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  // Memperbarui data profil user di state dan localStorage setelah edit profil
  const updateUserData = (newUserData) => {
    setUser((prev) => {
      const updated = { ...prev, ...newUserData };
      localStorage.setItem('user', JSON.stringify(updated));
      return updated;
    });
  };

  const isAdmin = user && user.role === 'ADMIN';
  const isKasir = user && user.role === 'KASIR';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        updateUserData,
        isAdmin,
        isKasir,
        isAuthenticated: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook untuk mengakses AuthContext dari komponen mana saja
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
