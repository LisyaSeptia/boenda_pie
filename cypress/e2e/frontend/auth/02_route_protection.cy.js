// Uji Front End Auth 2: memastikan rute terproteksi (/dashboard, /pos, /users) mengalihkan user belum login ke /login
describe('AUTH Front End — Proteksi Rute Publik (Belum Login)', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  it('TC-AUTH-ROUTE-01: User tanpa login diblokir dari /dashboard dan dialihkan ke /login', () => {
    cy.visit('/dashboard');
    cy.url().should('include', '/login');
  });

  it('TC-AUTH-ROUTE-02: User tanpa login diblokir dari /pos dan dialihkan ke /login', () => {
    cy.visit('/pos');
    cy.url().should('include', '/login');
  });

  it('TC-AUTH-ROUTE-03: User tanpa login diblokir dari /users dan dialihkan ke /login', () => {
    cy.visit('/users');
    cy.url().should('include', '/login');
  });
});
