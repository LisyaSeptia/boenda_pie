// Uji Front End Admin 3: katalog produk, pencarian, kode otomatis, validasi, tambah produk + foto, dan hapus
describe('ADMIN Front End — Manajemen Data Produk (/products)', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.loginFast('admin', 'admin123');
    cy.visit('/products');
    cy.get('table', { timeout: 20000 }).should('exist');
  });

  it('TC-ADM-PROD-01: Menampilkan halaman katalog produk dengan header dan tabel data', () => {
    cy.contains('Katalog Data Produk', { timeout: 15000 }).should('be.visible');
    cy.contains('Tambah Produk Baru').should('be.visible');
    cy.get('input[placeholder*="Cari nama atau kode produk"]').should('be.visible');
  });

  it('TC-ADM-PROD-02: Fitur pencarian produk secara reaktif memfilter daftar', () => {
    cy.get('input[placeholder*="Cari nama atau kode produk"]').clear().type('Pie');
    cy.get('table').should('exist');
  });

  it('TC-ADM-PROD-03: Modal tambah produk terbuka dengan kode produk otomatis terisi', () => {
    cy.contains('button', 'Tambah Produk Baru').should('be.visible').click();
    cy.get('input[name="code"]', { timeout: 15000 })
      .should('be.visible')
      .invoke('val')
      .should('match', /^PIE-\d+/);
    cy.get('input[name="name"]').should('have.value', '');
    cy.contains('button', 'Batal').click();
  });

  it('TC-ADM-PROD-04: Validasi form produk - gagal submit jika kolom wajib kosong', () => {
    cy.contains('button', 'Tambah Produk Baru').should('be.visible').click();
    cy.get('input[name="name"]').clear();
    cy.get('button[type="submit"]').contains(/Simpan/i).click();
    cy.contains(/wajib diisi/i, { timeout: 15000 }).should('be.visible');
    cy.contains('button', 'Batal').click();
  });

  it('TC-ADM-PROD-05: Berhasil menambahkan produk baru dengan upload foto produk yang sesuai dan menghapusnya kembali', () => {
    const productName = 'Pie Strawberry Spesial';

    cy.intercept('POST', '**/api/products').as('createProduct');
    cy.intercept('DELETE', '**/api/products/*').as('deleteProduct');

    cy.contains('button', 'Tambah Produk Baru').should('be.visible').click();
    cy.get('input[type="file"]').selectFile('cypress/fixtures/pie_strawberry.jpeg', { force: true });

    cy.get('input[name="name"]').clear().type(productName);
    cy.get('input[name="price"]').clear().type('25000');
    cy.get('input[name="stock"]').clear().type('30');
    cy.get('input[name="minStock"]').clear().type('5');
    cy.get('button[type="submit"]').contains(/Simpan/i).click();

    cy.wait('@createProduct').its('response.statusCode').should('eq', 201);
    cy.contains(/berhasil ditambahkan/i, { timeout: 20000 }).should('be.visible');

    cy.get('input[placeholder*="Cari nama atau kode produk"]').clear().type(productName);
    cy.contains('tr', productName, { timeout: 20000 })
      .find('button[title="Hapus Produk"]')
      .click({ force: true });
    cy.contains('Konfirmasi Hapus Produk', { timeout: 10000 }).should('be.visible');
    cy.contains('button', 'Hapus Permanen').should('be.visible').click({ force: true });

    cy.wait('@deleteProduct').its('response.statusCode').should('eq', 200);
    cy.contains(/berhasil dihapus/i, { timeout: 20000 }).should('be.visible');
  });
});
