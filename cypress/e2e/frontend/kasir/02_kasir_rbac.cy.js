// Uji Front End Kasir 2: memverifikasi pembatasan 3 menu Sidebar KASIR dan blokir akses ke URL khusus Admin
describe('KASIR Front End — Pembatasan Hak Akses Role Kasir (RBAC)', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.loginFast('kasir', 'kasir123');
  });

  it('TC-KSR-RBAC-01: Kasir hanya melihat 3 menu operasional di Sidebar', () => {
    cy.visit('/pos');
    cy.get('nav', { timeout: 20000 }).should('be.visible');
    cy.get('nav').within(() => {
      cy.contains('Beranda').should('exist');
      cy.contains('Kasir').should('exist');
      cy.contains('Riwayat Transaksi').should('exist');

      // Menu terlarang untuk kasir tidak boleh muncul
      cy.contains('Data Produk').should('not.exist');
      cy.contains('Data Bahan & Kemasan').should('not.exist');
      cy.contains('Produksi').should('not.exist');
      cy.contains('Aktivitas Stok').should('not.exist');
      cy.contains('Laporan Penjualan').should('not.exist');
      cy.contains('Manajemen Pengguna').should('not.exist');
    });
  });

  it('TC-KSR-RBAC-02: Kasir mencoba akses URL /materials via address bar dialihkan ke /pos', () => {
    cy.visit('/materials');
    cy.url().should('include', '/pos');
  });

  it('TC-KSR-RBAC-03: Kasir mencoba akses URL /production dialihkan ke /pos', () => {
    cy.visit('/production');
    cy.url().should('include', '/pos');
  });

  it('TC-KSR-RBAC-04: Kasir mencoba akses URL /stock dialihkan ke /pos', () => {
    cy.visit('/stock');
    cy.url().should('include', '/pos');
  });

  it('TC-KSR-RBAC-05: Kasir mencoba akses URL /users dialihkan ke /pos', () => {
    cy.visit('/users');
    cy.url().should('include', '/pos');
  });

  it('TC-KSR-RBAC-06: Kasir mencoba akses URL /reports dialihkan ke /pos', () => {
    cy.visit('/reports');
    cy.url().should('include', '/pos');
  });
});
