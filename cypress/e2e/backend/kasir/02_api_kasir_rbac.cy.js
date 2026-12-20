// Uji Back End Kasir 2: hak baca katalog (200) dan penolakan akses endpoint Admin (403 Forbidden)
describe('KASIR Back End — Hak Baca Katalog & Penolakan RBAC (403)', () => {
  const API_BASE = 'http://localhost:5000/api';
  let kasirToken = '';

  before(() => {
    cy.apiLogin('kasir', 'kasir123').then((t) => {
      kasirToken = t;
    });
  });

  it('TC-API-KSR-RBAC-01: Kasir tetap diizinkan membaca katalog produk & bahan baku (200 OK)', () => {
    cy.request({
      method: 'GET',
      url: `${API_BASE}/products`,
      headers: { Authorization: `Bearer ${kasirToken}` },
    }).then((res) => {
      expect(res.status).to.eq(200);
    });

    cy.request({
      method: 'GET',
      url: `${API_BASE}/materials`,
      headers: { Authorization: `Bearer ${kasirToken}` },
    }).then((res) => {
      expect(res.status).to.eq(200);
    });
  });

  it('TC-API-KSR-RBAC-02: Kasir ditolak (403) saat mengakses daftar dan pembuatan pengguna (/api/users)', () => {
    cy.request({
      method: 'GET',
      url: `${API_BASE}/users`,
      headers: { Authorization: `Bearer ${kasirToken}` },
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(403);
      expect(res.body.message).to.include('Akses ditolak');
    });

    cy.request({
      method: 'POST',
      url: `${API_BASE}/users`,
      headers: { Authorization: `Bearer ${kasirToken}` },
      body: {
        name: 'Coba Buat User',
        username: 'cobauser',
        email: 'cobauser@gmail.com',
        password: 'password123',
        role: 'KASIR',
      },
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(403);
    });
  });

  it('TC-API-KSR-RBAC-03: Kasir ditolak (403) saat menambah Produk dan Bahan Baku', () => {
    cy.request({
      method: 'POST',
      url: `${API_BASE}/products`,
      headers: { Authorization: `Bearer ${kasirToken}` },
      body: { code: 'PIE-999', name: 'Pie Akses Ilegal', category: 'Food', price: 15000, stock: 5 },
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(403);
    });

    cy.request({
      method: 'POST',
      url: `${API_BASE}/materials`,
      headers: { Authorization: `Bearer ${kasirToken}` },
      body: { code: 'MAT-999', name: 'Bahan Akses Ilegal', unit: 'Kilogram', stock: 5 },
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(403);
    });
  });

  it('TC-API-KSR-RBAC-04: Kasir ditolak (403) saat mengakses Produksi, Penyesuaian Stok, dan Laporan', () => {
    const restricted = [
      { method: 'GET', url: `${API_BASE}/productions` },
      { method: 'POST', url: `${API_BASE}/productions`, body: { quantity: 5 } },
      { method: 'GET', url: `${API_BASE}/stock/movements` },
      { method: 'GET', url: `${API_BASE}/stock/summary` },
      { method: 'POST', url: `${API_BASE}/stock/adjust`, body: { itemType: 'PRODUCT', quantity: 5 } },
      { method: 'GET', url: `${API_BASE}/reports/dashboard` },
      { method: 'GET', url: `${API_BASE}/reports/sales?period=today` },
    ];

    restricted.forEach((reqOpts) => {
      cy.request({
        ...reqOpts,
        headers: { Authorization: `Bearer ${kasirToken}` },
        failOnStatusCode: false,
      }).then((res) => {
        expect(res.status).to.eq(403);
        expect(res.body.message).to.include('Akses ditolak');
      });
    });
  });
});
