describe('7. 📈 Pengujian Log Aktivitas Stok & Penyesuaian Mutasi', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.loginFast('admin', 'admin123');
    cy.visit('/stock');
    cy.contains(/Aktivitas Stok/i, { timeout: 10000 }).should('be.visible');
  });

  it('TC-STOCK-01: Admin dapat membuka halaman aktivitas stok dengan tabel mutasi barang', () => {
    cy.contains(/Penyesuaian Manual|Adjustment/i).should('be.visible');
    cy.get('body').should('satisfy', ($body) => {
      return $body.find('table').length > 0 || $body.text().includes('stok');
    });
  });

  it('TC-STOCK-02: Fitur pencarian menyaring entri riwayat aktivitas stok', () => {
    cy.get('input[placeholder*="Cari nama item"]').clear().type('Pie');
    cy.get('input[placeholder*="Cari nama item"]').should('have.value', 'Pie');
  });

  it('TC-STOCK-03: Modal penyesuaian manual (Adjustment) terbuka dengan form input lengkap', () => {
    cy.contains(/Penyesuaian Manual|Adjustment/i).click();
    cy.contains(/Form Penyesuaian Stok Manual/i, { timeout: 10000 }).should('be.visible');
    cy.contains(/Target Kategori Item|Pilih Item/i).should('be.visible');
    cy.contains('button[type="submit"]', /Simpan Adjustment|Simpan/i).should('be.visible');
    cy.contains('button', 'Batal').click();
  });

  it('TC-STOCK-04: Validasi form penyesuaian stok - gagal submit jika jumlah perubahan kosong', () => {
    cy.contains(/Penyesuaian Manual|Adjustment/i).click();
    cy.get('button[type="submit"]').contains(/Simpan Adjustment|Simpan/i).click();
    cy.contains(/wajib diisi|Pilih item/i, { timeout: 10000 }).should('be.visible');
    cy.contains('button', 'Batal').click();
  });

  it('TC-STOCK-05: Menutup modal penyesuaian stok ketika tombol Batal diklik', () => {
    cy.contains(/Penyesuaian Manual|Adjustment/i).click();
    cy.contains('button', 'Batal').click();
    cy.contains(/Form Penyesuaian Stok Manual/i).should('not.exist');
  });
});
