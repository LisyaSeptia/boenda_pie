describe('6. 🏭 Pengujian Manajemen Produksi & Bill of Materials', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.loginFast('admin', 'admin123');
    cy.visit('/production');
  });

  it('TC-PROD-01: Admin dapat melihat halaman pencatatan produksi dengan tabel riwayat', () => {
    cy.contains(/Pencatatan Produksi/i, { timeout: 10000 }).should('be.visible');
    cy.contains(/Catat Produksi Baru/i).should('be.visible');
    cy.get('body').should('satisfy', ($body) => {
      return $body.find('table').length > 0 || $body.text().includes('produksi');
    });
  });

  it('TC-PROD-02: Modal pencatatan produksi terbuka dengan form input produk dan bahan', () => {
    cy.contains(/Catat Produksi Baru/i).click();
    cy.contains(/Form Input Produksi/i, { timeout: 10000 }).should('be.visible');
    cy.contains(/Produk Dihasilkan/i).should('be.visible');
    cy.contains(/Jumlah Produksi/i).should('be.visible');
    cy.contains(/Tambah Bahan|Bahan/i).should('be.visible');
    cy.contains('button[type="submit"]', /Proses & Simpan Produksi|Simpan/i).should('be.visible');
    cy.contains('button', 'Batal').click();
  });

  it('TC-PROD-03: Validasi form produksi - gagal submit jika field wajib kosong', () => {
    cy.contains(/Catat Produksi Baru/i).click();
    cy.get('button[type="submit"]').contains(/Proses & Simpan Produksi|Simpan/i).click();
    cy.contains(/wajib diisi/i, { timeout: 10000 }).should('be.visible');
    cy.contains('button', 'Batal').click();
  });

  it('TC-PROD-04: Menutup modal produksi ketika tombol Batal diklik', () => {
    cy.contains(/Catat Produksi Baru/i).click();
    cy.contains('button', 'Batal').click();
    cy.contains(/Form Input Produksi/i).should('not.exist');
  });
});
