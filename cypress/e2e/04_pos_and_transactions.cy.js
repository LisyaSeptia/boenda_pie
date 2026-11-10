describe('4. 🛒 Pengujian Modul POS Kasir & Riwayat Transaksi', () => {
  describe('Fitur Kasir POS (/pos)', () => {
    beforeEach(() => {
      cy.clearLocalStorage();
      cy.loginFast('kasir', 'kasir123');
      cy.visit('/pos');
      cy.get('[data-cy="pos-product-card"]', { timeout: 15000 }).first().should('be.visible');
    });

    it('TC-POS-01: Memuat katalog produk dan panel keranjang kosong secara default', () => {
      cy.contains(/Kategori Makanan|Food|Semua Menu/i).should('be.visible');
      cy.contains('Keranjang masih kosong').should('be.visible');
      cy.get('[data-cy="pos-checkout-btn"]').should('be.disabled');
    });

    it('TC-POS-02: Fitur pencarian menu dan filter kategori di katalog POS', () => {
      // Pencarian menu
      cy.get('input[placeholder*="Cari menu"]').clear().type('Pie');
      cy.get('[data-cy="pos-product-card"]').should('have.length.at.least', 1);

      // Filter kategori Makanan
      cy.contains(/Kategori Makanan|Makanan|Food/i).click();
      cy.get('[data-cy="pos-product-card"]').should('have.length.at.least', 1);

      // Reset pencarian
      cy.get('input[placeholder*="Cari menu"]').clear();
    });

    it('TC-POS-03: Menambahkan produk ke keranjang belanja dan memvalidasi reaktivitas state', () => {
      cy.get('[data-cy="pos-product-card"]').first().click({ force: true });
      cy.contains('Keranjang masih kosong').should('not.exist');
      cy.get('[data-cy="pos-cart-item"]').should('have.length.at.least', 1);
      cy.contains('TOTAL BELANJA').should('be.visible');
    });

    it('TC-POS-04: Memilih opsi packaging pie (Kertas / Kardus) di keranjang belanja', () => {
      cy.get('[data-cy="pos-product-card"]').first().click({ force: true });
      cy.contains(/Pilihan Packaging/i).should('be.visible');
      cy.contains('button', /Kardus/i).click();
      cy.contains('button', /Kertas/i).click();
    });

    it('TC-POS-05: Validasi input data pembeli dan perhitungan pembayaran - Uang Pas & Kembalian', () => {
      cy.get('[data-cy="pos-product-card"]').first().click({ force: true });
      cy.get('input[placeholder*="Nama Pembeli"]').clear().type('Ibu Ratna');
      cy.get('input[placeholder*="WhatsApp"]').clear().type('081234567890');
      cy.get('[data-cy="pos-uang-pas-btn"]').click();
      cy.get('[data-cy="pos-checkout-btn"]').should('not.be.disabled');
      cy.get('input[placeholder*="nominal uang"]').clear().type('100000');
      cy.contains('Kembalian:').should('be.visible');
    });
  });

  describe('Fitur Riwayat Transaksi Kasir (/transactions)', () => {
    beforeEach(() => {
      cy.clearLocalStorage();
      cy.loginFast('kasir', 'kasir123');
      cy.visit('/transactions');
    });

    it('TC-POS-06: Kasir dapat melihat daftar riwayat transaksi di /transactions', () => {
      cy.url().should('include', '/transactions');
      cy.contains(/Riwayat Transaksi/i, { timeout: 10000 }).should('be.visible');
      cy.get('body').should('satisfy', ($body) => {
        return $body.find('table').length > 0 || $body.text().includes('transaksi');
      });
    });

    it('TC-POS-07: Membuka modal rincian struk kasir dari riwayat transaksi dan memverifikasi tombol aksi', () => {
      cy.url().should('include', '/transactions');
      cy.get('table', { timeout: 10000 }).should('exist');
      cy.get('button[title*="Struk"]').first().click({ force: true });

      // Verifikasi elemen modal struk
      cy.contains(/Struk Pembayaran|BOENDA PIE/i, { timeout: 10000 }).should('be.visible');
      cy.contains('button', 'Cetak').should('be.visible');
      cy.contains('button', 'Simpan').should('be.visible');
      cy.contains('button', 'Kirim WA').should('be.visible');

      // Menutup modal struk
      cy.contains('button', 'Tutup').click({ force: true });
    });
  });
});
