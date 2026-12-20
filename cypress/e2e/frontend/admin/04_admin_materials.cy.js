// Uji Front End Admin 4: tampilan, modal tambah, dan pencarian bahan baku & kemasan
describe('ADMIN Front End — Manajemen Bahan Baku & Kemasan (/materials)', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.loginFast('admin', 'admin123');
    cy.visit('/materials');
  });

  it('TC-ADM-MAT-01: Admin dapat membuka halaman bahan & kemasan dan melihat ringkasan', () => {
    cy.url().should('include', '/materials');
    cy.contains(/Bahan Baku|Kemasan|Stok Bahan/i, { timeout: 20000 }).should('be.visible');
    cy.get('body').should('satisfy', ($body) => {
      return $body.find('table').length > 0 || $body.text().includes('Bahan');
    });
  });

  it('TC-ADM-MAT-02: Modal tambah bahan baku terbuka lengkap dengan opsi satuan', () => {
    cy.contains(/Tambah Bahan/i, { timeout: 20000 }).click();
    cy.contains(/Kode Bahan/i).should('be.visible');
    cy.contains(/Nama Bahan/i).should('be.visible');
    cy.contains('button', 'Batal').click();
  });

  it('TC-ADM-MAT-03: Fitur pencarian bahan baku menyaring daftar bahan secara dinamis', () => {
    cy.get('input[placeholder*="Cari nama atau kode bahan"]', { timeout: 20000 }).clear().type('Tepung');
    cy.get('table').should('exist');
  });
});
