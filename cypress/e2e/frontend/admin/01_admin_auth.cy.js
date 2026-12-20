// Uji Front End Admin 1: alur login sukses dan logout akun ADMIN
describe('ADMIN Front End — Autentikasi (Login & Logout Admin)', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  it('TC-ADM-AUTH-01: Login sukses sebagai ADMIN - redirect ke /dashboard dan simpan session', () => {
    cy.visit('/login');
    cy.get('input[placeholder*="username/email"]').clear().type('admin');
    cy.get('input[placeholder*="password"]').clear().type('admin123');
    cy.get('button[type="submit"]').click();
    cy.url({ timeout: 20000 }).should('include', '/dashboard');
    cy.window().then((win) => {
      const user = JSON.parse(win.localStorage.getItem('user'));
      expect(user.role).to.eq('ADMIN');
      expect(win.localStorage.getItem('token')).to.be.a('string');
    });
  });

  it('TC-ADM-AUTH-02: Alur Logout Admin - pembersihan token di localStorage dan redirect kembali ke /login', () => {
    cy.loginFast('admin', 'admin123');
    cy.visit('/dashboard');
    cy.contains('Keluar', { timeout: 20000 }).click();
    cy.contains('Konfirmasi Keluar').should('be.visible');
    cy.contains('Ya, Keluar').click();
    cy.url().should('include', '/login');
    cy.window().then((win) => {
      expect(win.localStorage.getItem('token')).to.be.null;
      expect(win.localStorage.getItem('user')).to.be.null;
    });
  });
});
