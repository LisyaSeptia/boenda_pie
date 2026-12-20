// Uji Front End Admin 2: memverifikasi ADMIN melihat seluruh 9 menu Sidebar dan dapat membuka halaman khusus Admin
describe('ADMIN Front End — Hak Akses Role Admin (RBAC 9 Menu)', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.loginFast('admin', 'admin123');
  });

  it('TC-ADM-RBAC-01: Admin memiliki akses penuh ke seluruh 9 menu di Sidebar', () => {
    cy.visit('/dashboard');
    cy.get('nav', { timeout: 20000 }).should('be.visible');
    const expectedMenus = [
      'Beranda',
      'Kasir',
      'Data Produk',
      'Data Bahan & Kemasan',
      'Produksi',
      'Aktivitas Stok',
      'Riwayat Transaksi',
      'Laporan Penjualan',
      'Manajemen Pengguna',
    ];
    expectedMenus.forEach((menu) => {
      cy.get('nav').contains(menu).should('be.visible');
    });
  });

  it('TC-ADM-RBAC-02: Admin dapat membuka halaman /materials dan melihat konten bahan', () => {
    cy.visit('/materials');
    cy.url().should('include', '/materials');
    cy.contains(/Bahan Baku|Bahan & Kemasan/i, { timeout: 20000 }).should('be.visible');
  });

  it('TC-ADM-RBAC-03: Admin dapat membuka halaman /users dan melihat tabel manajemen pengguna', () => {
    cy.visit('/users');
    cy.url().should('include', '/users');
    cy.contains(/Manajemen Pengguna|Daftar Pengguna/i, { timeout: 20000 }).should('be.visible');
  });
});
