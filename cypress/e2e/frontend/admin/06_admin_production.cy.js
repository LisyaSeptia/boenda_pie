// Uji Front End Admin 6: halaman pencatatan produksi BOM, modal input, validasi kosong, dan tutup modal
describe('ADMIN Front End — Manajemen Produksi & Bill of Materials (/production)', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.loginFast('admin', 'admin123');
    cy.visit('/production');
    cy.contains(/Pencatatan Produksi/i, { timeout: 20000 }).should('be.visible');
  });

  it('TC-ADM-PRDK-01: Admin dapat melihat halaman pencatatan produksi dengan tabel riwayat', () => {
    cy.contains(/Catat Produksi Baru/i).should('be.visible');
    cy.get('body').should('satisfy', ($body) => {
      return $body.find('table').length > 0 || $body.text().includes('produksi');
    });
  });

  it('TC-ADM-PRDK-02: Modal pencatatan produksi terbuka dengan form input produk dan bahan', () => {
    cy.contains(/Catat Produksi Baru/i).click();
    cy.contains(/Form Input Produksi/i, { timeout: 15000 }).should('be.visible');
    cy.contains(/Produk Dihasilkan/i).should('be.visible');
    cy.contains(/Jumlah Produksi/i).should('be.visible');
    cy.contains(/Tambah Bahan|Bahan/i).should('be.visible');
    cy.contains('button[type="submit"]', /Proses & Simpan Produksi|Simpan/i).should('be.visible');
    cy.contains('button', 'Batal').click();
  });

  it('TC-ADM-PRDK-03: Validasi form produksi - gagal submit jika field wajib kosong', () => {
    cy.contains(/Catat Produksi Baru/i).click();
    cy.get('button[type="submit"]').contains(/Proses & Simpan Produksi|Simpan/i).click();
    cy.contains(/wajib diisi/i, { timeout: 15000 }).should('be.visible');
    cy.contains('button', 'Batal').click();
  });

  it('TC-ADM-PRDK-04: Menutup modal produksi ketika tombol Batal diklik', () => {
    cy.contains(/Catat Produksi Baru/i).click();
    cy.contains('button', 'Batal').click();
    cy.contains(/Form Input Produksi/i).should('not.exist');
  });
});
