// Uji Front End Admin 9: tampilan dashboard analitik ADMIN dan pintasan Buka POS Kasir
describe('ADMIN Front End — Dashboard Analitik Admin (/dashboard)', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.loginFast('admin', 'admin123');
    cy.visit('/dashboard');
  });

  it('TC-ADM-DASH-01: Admin melihat banner sambutan sistem dan 4 ringkasan metrik inventaris', () => {
    cy.contains(/Selamat Datang di Sistem Boenda Pie Purwokerto/i, { timeout: 30000 }).should('be.visible');
    cy.contains(/Ringkasan Manajemen/i).should('be.visible');
    cy.contains('Total Produk').should('be.visible');
    cy.contains('Bahan Baku').should('be.visible');
    cy.contains('Penjualan Hari Ini').should('be.visible');
    cy.contains('Total Akumulasi Omset').should('be.visible');
  });

  it('TC-ADM-DASH-02: Pintasan tombol Buka POS Kasir mengarahkan admin ke halaman /pos', () => {
    cy.contains('Buka POS Kasir', { timeout: 30000 }).click();
    cy.url().should('include', '/pos');
    cy.contains(/Keranjang Pesanan|Kategori Makanan|Semua Menu/i, { timeout: 20000 }).should('be.visible');
  });
});
