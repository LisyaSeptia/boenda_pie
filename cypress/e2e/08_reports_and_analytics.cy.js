describe('8. 📊 Pengujian Laporan Penjualan & Ekspor Dokumen', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.loginFast('admin', 'admin123');
    cy.visit('/reports');
  });

  it('TC-REP-01: Admin dapat melihat halaman laporan penjualan dengan tombol unduh laporan', () => {
    cy.contains(/Laporan Penjualan/i, { timeout: 10000 }).should('be.visible');
    cy.contains(/Download Laporan/i).should('be.visible');
  });

  it('TC-REP-02: Menampilkan 4 ringkasan metrik utama performa bisnis', () => {
    cy.contains(/Total Omset/i, { timeout: 15000 }).should('be.visible');
    cy.contains(/Transaksi Sukses|Total Transaksi/i).should('be.visible');
    cy.contains(/Pie Terjual/i).should('be.visible');
    cy.contains(/Jus Terjual/i).should('be.visible');
  });

  it('TC-REP-03: Navigasi filter periode laporan (Hari Ini, Minggu Ini, Bulan Ini) reaktif', () => {
    cy.contains('button', 'Minggu Ini').click();
    cy.contains(/Total Omset/i).should('be.visible');

    cy.contains('button', 'Bulan Ini').click();
    cy.contains(/Total Omset/i).should('be.visible');

    cy.contains('button', 'Hari Ini').click();
    cy.contains(/Total Omset/i).should('be.visible');
  });

  it('TC-REP-04: Memilih opsi Rentang Tanggal memunculkan input filter tanggal kustom', () => {
    cy.contains('button', 'Rentang Tanggal').click();
    cy.get('input[type="date"]').should('have.length', 2);
    cy.contains('s/d').should('be.visible');
  });

  it('TC-REP-05: Modal opsi unduh laporan terbuka dengan pilihan Excel (.xls) dan PDF', () => {
    cy.contains(/Download Laporan/i).click();
    cy.contains(/Excel/i).should('be.visible');
    cy.contains(/PDF/i).should('be.visible');

    // Menutup modal ekspor
    cy.get('button[aria-label="Tutup"]').click({ force: true });
  });
});
