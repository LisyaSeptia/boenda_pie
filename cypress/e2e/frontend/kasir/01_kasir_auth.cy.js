// Uji Front End Kasir 1: alur login sukses dan logout akun KASIR
describe('KASIR Front End — Autentikasi (Login & Logout Kasir)', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  it('TC-KSR-AUTH-01: Login sukses sebagai KASIR - redirect ke /pos dan simpan session', () => {
    cy.visit('/login');
    cy.get('input[placeholder*="username/email"]').clear().type('kasir');
    cy.get('input[placeholder*="password"]').clear().type('kasir123');
    cy.get('button[type="submit"]').click();
    cy.url({ timeout: 20000 }).should('include', '/pos');
    cy.window().then((win) => {
      const user = JSON.parse(win.localStorage.getItem('user'));
      expect(user.role).to.eq('KASIR');
      expect(win.localStorage.getItem('token')).to.be.a('string');
    });
  });

  it('TC-KSR-AUTH-02: Kasir dapat logout dari sistem melalui sidebar dan dialihkan ke /login', () => {
    cy.loginFast('kasir', 'kasir123');
    cy.visit('/pos');
    cy.contains('button', 'Keluar', { timeout: 20000 }).click();
    cy.contains('Konfirmasi Keluar').should('be.visible');
    cy.contains('button', 'Ya, Keluar').click();
    cy.url().should('include', '/login');
    cy.contains('BOENDA PIE').should('be.visible');
  });
});
