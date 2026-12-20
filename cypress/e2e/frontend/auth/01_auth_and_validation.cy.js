// Uji Front End Auth 1: validasi tampilan form login, input kosong, kredensial salah, dan toggle password
describe('AUTH Front End — Validasi Form Login & Interaksi UI', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.visit('/login');
  });

  it('TC-AUTH-01: Memastikan form login dan elemen utamanya ter-render dengan benar', () => {
    cy.contains('BOENDA PIE', { timeout: 15000 }).should('be.visible');
    cy.contains('Sistem Kasir & Manajemen Stok').should('be.visible');
    cy.get('input[placeholder*="username/email"]').should('be.visible');
    cy.get('input[placeholder*="password"]').should('be.visible');
    cy.get('button[type="submit"]').contains('Masuk').should('be.visible');
  });

  it('TC-AUTH-02: Percabangan validasi input kosong - username & password tidak diisi', () => {
    cy.get('input[placeholder*="username/email"]').clear();
    cy.get('input[placeholder*="password"]').clear();
    cy.get('button[type="submit"]').click();
    cy.contains('Username/Email dan Password wajib diisi', { timeout: 15000 }).should('be.visible');
  });

  it('TC-AUTH-03: Percabangan validasi input - username diisi tetapi password kosong', () => {
    cy.get('input[placeholder*="username/email"]').clear().type('admin');
    cy.get('input[placeholder*="password"]').clear();
    cy.get('button[type="submit"]').click();
    cy.contains('Password wajib diisi', { timeout: 15000 }).should('be.visible');
  });

  it('TC-AUTH-04: Percabangan validasi input - password diisi tetapi username kosong', () => {
    cy.get('input[placeholder*="username/email"]').clear();
    cy.get('input[placeholder*="password"]').clear().type('admin123');
    cy.get('button[type="submit"]').click();
    cy.contains('Username/Email wajib diisi', { timeout: 15000 }).should('be.visible');
  });

  it('TC-AUTH-05: Percabangan kredensial salah - username atau password tidak cocok', () => {
    cy.get('input[placeholder*="username/email"]').clear().type('admin_salah');
    cy.get('input[placeholder*="password"]').clear().type('password_ngawur');
    cy.get('button[type="submit"]').click();
    cy.contains(/tidak ditemukan|Password salah|Login gagal|Username atau password salah|Koneksi gagal/i, { timeout: 15000 }).should('be.visible');
  });

  it('TC-AUTH-06: Fitur interaktif toggle lihat/sembunyikan password', () => {
    const pwdInput = 'input[placeholder*="password"]';
    cy.get(pwdInput).should('have.attr', 'type', 'password');
    cy.get(pwdInput).clear().type('rahasia123');

    // Klik tombol mata untuk melihat password
    cy.get('button[aria-label="Lihat password"]').click();
    cy.get(pwdInput).should('have.attr', 'type', 'text');

    // Klik tombol mata untuk menyembunyikan password kembali
    cy.get('button[aria-label="Sembunyikan password"]').click();
    cy.get(pwdInput).should('have.attr', 'type', 'password');
  });
});
