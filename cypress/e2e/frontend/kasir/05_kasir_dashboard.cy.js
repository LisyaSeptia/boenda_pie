// Uji Front End Kasir 5: tampilan dashboard operasional KASIR dan pintasan Buka Aplikasi POS
describe('KASIR Front End — Dashboard Operasional Kasir (/dashboard)', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.loginFast('kasir', 'kasir123');
    cy.visit('/dashboard');
  });

  it('TC-KSR-DASH-01: Kasir melihat banner mode operasional kasir dan ringkasan transaksi hari ini', () => {
    cy.contains(/Operasional Kasir/i, { timeout: 20000 }).should('be.visible');
    cy.contains(/Transaksi Anda Hari Ini/i).should('be.visible');
    cy.contains(/Total Omset Kasir Hari Ini/i).should('be.visible');
  });

  it('TC-KSR-DASH-02: Pintasan Buka Aplikasi POS mengarahkan kasir langsung ke halaman /pos', () => {
    cy.contains('Buka Aplikasi POS', { timeout: 20000 }).click();
    cy.url().should('include', '/pos');
    cy.contains(/Keranjang Pesanan/i).should('be.visible');
  });
});
