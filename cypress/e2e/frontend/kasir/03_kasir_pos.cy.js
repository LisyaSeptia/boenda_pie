// Uji Front End Kasir 3: operasional Kasir POS (keranjang kosong, filter, tambah item, kemasan, pembayaran & kembalian)
describe('KASIR Front End — Operasional Kasir POS (/pos)', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.loginFast('kasir', 'kasir123');
    cy.visit('/pos');
    cy.get('[data-cy="pos-product-card"]', { timeout: 30000 }).first().should('be.visible');
  });

  it('TC-KSR-POS-01: Memuat katalog produk dan panel keranjang kosong secara default', () => {
    cy.contains(/Kategori Makanan|Food|Semua Menu/i).should('be.visible');
    cy.contains('Keranjang masih kosong').should('be.visible');
    cy.get('[data-cy="pos-checkout-btn"]').should('be.disabled');
  });

  it('TC-KSR-POS-02: Fitur pencarian menu dan filter kategori di katalog POS', () => {
    cy.get('input[placeholder*="Cari menu"]').clear().type('Pie');
    cy.get('[data-cy="pos-product-card"]').should('have.length.at.least', 1);

    cy.contains(/Kategori Makanan|Makanan|Food/i).click();
    cy.get('[data-cy="pos-product-card"]').should('have.length.at.least', 1);

    cy.get('input[placeholder*="Cari menu"]').clear();
  });

  it('TC-KSR-POS-03: Menambahkan produk ke keranjang belanja dan memvalidasi reaktivitas state', () => {
    cy.get('[data-cy="pos-product-card"]').first().click({ force: true });
    cy.contains('Keranjang masih kosong').should('not.exist');
    cy.get('[data-cy="pos-cart-item"]').should('have.length.at.least', 1);
    cy.contains('TOTAL BELANJA').should('be.visible');
  });

  it('TC-KSR-POS-04: Memilih opsi packaging pie (Kertas / Kardus) di keranjang belanja', () => {
    cy.get('[data-cy="pos-product-card"]').first().click({ force: true });
    cy.contains(/Pilihan Packaging/i).should('be.visible');
    cy.contains('button', /Kardus/i).click();
    cy.contains('button', /Kertas/i).click();
  });

  it('TC-KSR-POS-05: Validasi input data pembeli dan perhitungan pembayaran - Uang Pas & Kembalian', () => {
    cy.get('[data-cy="pos-product-card"]').first().click({ force: true });
    cy.get('input[placeholder*="Nama Pembeli"]').clear().type('Ibu Ratna');
    cy.get('input[placeholder*="WhatsApp"]').clear().type('081234567890');
    cy.get('[data-cy="pos-uang-pas-btn"]').click();
    cy.get('[data-cy="pos-checkout-btn"]').should('not.be.disabled');
    cy.get('input[placeholder*="nominal uang"]').clear().type('100000');
    cy.contains('Kembalian:').should('be.visible');
  });
});
