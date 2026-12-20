// Uji Front End Kasir 4: daftar riwayat transaksi dan modal rincian struk pembayaran
describe('KASIR Front End — Riwayat Transaksi & Struk (/transactions)', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.loginFast('kasir', 'kasir123');
    cy.visit('/transactions');
  });

  it('TC-KSR-TRX-01: Kasir dapat melihat daftar riwayat transaksi di /transactions', () => {
    cy.url().should('include', '/transactions');
    cy.contains(/Riwayat Transaksi/i, { timeout: 20000 }).should('be.visible');
    cy.get('body').should('satisfy', ($body) => {
      return $body.find('table').length > 0 || $body.text().includes('transaksi');
    });
  });

  it('TC-KSR-TRX-02: Membuka modal rincian struk kasir dari riwayat transaksi dan memverifikasi tombol aksi', () => {
    cy.url().should('include', '/transactions');
    cy.get('table', { timeout: 20000 }).should('exist');
    cy.get('button[title*="Struk"]').first().click({ force: true });

    cy.contains(/Struk Pembayaran|BOENDA PIE/i, { timeout: 15000 }).should('be.visible');
    cy.contains('button', 'Cetak').should('be.visible');
    cy.contains('button', 'Simpan').should('be.visible');
    cy.contains('button', 'Kirim WA').should('be.visible');

    cy.contains('button', 'Tutup').click({ force: true });
  });
});
