// Uji Front End Admin 8: laporan penjualan, filter periode/tanggal kustom, dan modal unduh Excel/PDF
describe('ADMIN Front End — Laporan Penjualan & Ekspor Dokumen (/reports)', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.loginFast('admin', 'admin123');
    cy.visit('/reports');
    cy.contains(/Laporan Penjualan/i, { timeout: 20000 }).should('be.visible');
  });

  it('TC-ADM-REP-01: Admin dapat melihat halaman laporan penjualan dengan tombol unduh laporan', () => {
    cy.contains(/Download Laporan/i).should('be.visible');
  });

  it('TC-ADM-REP-02: Menampilkan 4 ringkasan metrik utama performa bisnis', () => {
    cy.contains(/Total Omset/i, { timeout: 20000 }).should('be.visible');
    cy.contains(/Transaksi Sukses|Total Transaksi/i).should('be.visible');
    cy.contains(/Pie Terjual/i).should('be.visible');
    cy.contains(/Jus Terjual/i).should('be.visible');
  });

  it('TC-ADM-REP-03: Navigasi filter periode laporan (Hari Ini, Minggu Ini, Bulan Ini) reaktif', () => {
    cy.contains('button', 'Minggu Ini').click();
    cy.contains(/Total Omset/i).should('be.visible');

    cy.contains('button', 'Bulan Ini').click();
    cy.contains(/Total Omset/i).should('be.visible');

    cy.contains('button', 'Hari Ini').click();
    cy.contains(/Total Omset/i).should('be.visible');
  });

  it('TC-ADM-REP-04: Memilih opsi Rentang Tanggal memunculkan input filter tanggal kustom', () => {
    cy.contains('button', 'Rentang Tanggal').click();
    cy.get('input[type="date"]').should('have.length', 2);
    cy.contains('s/d').should('be.visible');
  });

  it('TC-ADM-REP-05: Modal opsi unduh laporan terbuka dengan pilihan Excel (.xls) dan PDF', () => {
    cy.contains(/Download Laporan/i).click();
    cy.contains(/Excel/i).should('be.visible');
    cy.contains(/PDF/i).should('be.visible');

    cy.get('button[aria-label="Tutup"]').click({ force: true });
  });
});
