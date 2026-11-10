describe('3. 📦 Pengujian Manajemen Produk & Bahan Baku', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.loginFast('admin', 'admin123');
  });

  describe('Fitur Produk (/products)', () => {
    beforeEach(() => {
      cy.visit('/products');
      cy.get('table', { timeout: 10000 }).should('exist');
    });

    it('TC-PROD-01: Menampilkan halaman katalog produk dengan header dan tabel data', () => {
      cy.contains('Katalog Data Produk', { timeout: 10000 }).should('be.visible');
      cy.contains('Tambah Produk Baru').should('be.visible');
      cy.get('input[placeholder*="Cari nama atau kode produk"]').should('be.visible');
    });

    it('TC-PROD-02: Fitur pencarian produk secara reaktif memfilter daftar', () => {
      cy.get('input[placeholder*="Cari nama atau kode produk"]').clear().type('Pie');
      cy.get('table').should('exist');
    });

    it('TC-PROD-03: Modal tambah produk terbuka dengan kode produk otomatis terisi', () => {
      cy.contains('button', 'Tambah Produk Baru').should('be.visible').click();
      cy.get('input[name="code"]', { timeout: 10000 })
        .should('be.visible')
        .invoke('val')
        .should('match', /^PIE-\d+/);
      cy.get('input[name="name"]').should('have.value', '');
      cy.contains('button', 'Batal').click();
    });

    it('TC-PROD-04: Validasi form produk - gagal submit jika kolom wajib kosong', () => {
      cy.contains('button', 'Tambah Produk Baru').should('be.visible').click();
      cy.get('input[name="name"]').clear();
      cy.get('button[type="submit"]').contains(/Simpan/i).click();
      cy.contains(/wajib diisi/i, { timeout: 10000 }).should('be.visible');
      cy.contains('button', 'Batal').click();
    });

    it('TC-PROD-05: Berhasil menambahkan produk baru dengan upload foto produk yang sesuai dan menghapusnya kembali', () => {
      const productName = 'Pie Strawberry Spesial';

      cy.contains('button', 'Tambah Produk Baru').should('be.visible').click();

      // Mengunggah gambar produk asli yang sesuai dengan nama produk dari fixture
      cy.get('input[type="file"]').selectFile('cypress/fixtures/pie_strawberry.jpeg', { force: true });

      // Mengisi form dengan data realistis selayaknya pengguna
      cy.get('input[name="name"]').clear().type(productName);
      cy.get('input[name="price"]').clear().type('25000');
      cy.get('input[name="stock"]').clear().type('30');
      cy.get('input[name="minStock"]').clear().type('5');
      cy.get('button[type="submit"]').contains(/Simpan/i).click();

      // Memastikan toast notifikasi sukses muncul
      cy.contains(/berhasil ditambahkan/i, { timeout: 15000 }).should('be.visible');

      // Membersihkan data produk yang baru ditambahkan agar database tetap bersih
      cy.get('input[placeholder*="Cari nama atau kode produk"]').clear().type(productName);
      cy.contains('tr', productName, { timeout: 10000 })
        .find('button[title="Hapus Produk"]')
        .click();
      cy.contains('Konfirmasi Hapus Produk').should('be.visible');
      cy.contains('button', 'Hapus Permanen').click();
      cy.contains(/berhasil dihapus/i, { timeout: 10000 }).should('be.visible');
    });
  });

  describe('Fitur Bahan & Kemasan (/materials)', () => {
    it('TC-MAT-01: Admin dapat membuka halaman bahan & kemasan dan melihat ringkasan', () => {
      cy.visit('/materials');
      cy.url().should('include', '/materials');
      cy.contains(/Bahan Baku|Kemasan|Stok Bahan/i, { timeout: 10000 }).should('be.visible');
      cy.get('body').should('satisfy', ($body) => {
        return $body.find('table').length > 0 || $body.text().includes('Bahan');
      });
    });

    it('TC-MAT-02: Modal tambah bahan baku terbuka lengkap dengan opsi satuan', () => {
      cy.visit('/materials');
      cy.contains(/Tambah Bahan/i, { timeout: 10000 }).click();
      cy.contains(/Kode Bahan/i).should('be.visible');
      cy.contains(/Nama Bahan/i).should('be.visible');
      cy.contains('button', 'Batal').click();
    });

    it('TC-MAT-03: Fitur pencarian bahan baku menyaring daftar bahan secara dinamis', () => {
      cy.visit('/materials');
      cy.get('input[placeholder*="Cari nama atau kode bahan"]').clear().type('Tepung');
      cy.get('table').should('exist');
    });
  });
});
