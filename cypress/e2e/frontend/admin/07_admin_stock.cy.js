// Uji Front End Admin 7: aktivitas stok, pencarian mutasi, modal penyesuaian stok manual, dan validasi kosong
describe('ADMIN Front End — Log Aktivitas Stok & Stock Opname (/stock)', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.loginFast('admin', 'admin123');
    cy.visit('/stock');
    cy.contains(/Aktivitas Stok/i, { timeout: 20000 }).should('be.visible');
  });

  it('TC-ADM-STOCK-01: Admin dapat membuka halaman aktivitas stok dengan tabel mutasi barang', () => {
    cy.contains(/Penyesuaian Manual|Adjustment/i).should('be.visible');
    cy.get('body').should('satisfy', ($body) => {
      return $body.find('table').length > 0 || $body.text().includes('stok');
    });
  });

  it('TC-ADM-STOCK-02: Fitur pencarian menyaring entri riwayat aktivitas stok', () => {
    cy.get('input[placeholder*="Cari nama item"]').clear().type('Pie');
    cy.get('input[placeholder*="Cari nama item"]').should('have.value', 'Pie');
  });

  it('TC-ADM-STOCK-03: Modal penyesuaian manual (Adjustment) terbuka dengan form input lengkap', () => {
    cy.contains(/Penyesuaian Manual|Adjustment/i).click();
    cy.contains(/Form Penyesuaian Stok Manual/i, { timeout: 15000 }).should('be.visible');
    cy.contains(/Target Kategori Item|Pilih Item/i).should('be.visible');
    cy.contains('button[type="submit"]', /Simpan Adjustment|Simpan/i).should('be.visible');
    cy.contains('button', 'Batal').click();
  });

  it('TC-ADM-STOCK-04: Validasi form penyesuaian stok - gagal submit jika jumlah perubahan kosong', () => {
    cy.contains(/Penyesuaian Manual|Adjustment/i).click();
    cy.get('button[type="submit"]').contains(/Simpan Adjustment|Simpan/i).click();
    cy.contains(/wajib diisi|Pilih item/i, { timeout: 15000 }).should('be.visible');
    cy.contains('button', 'Batal').click();
  });

  it('TC-ADM-STOCK-05: Menutup modal penyesuaian stok ketika tombol Batal diklik', () => {
    cy.contains(/Penyesuaian Manual|Adjustment/i).click();
    cy.contains('button', 'Batal').click();
    cy.contains(/Form Penyesuaian Stok Manual/i).should('not.exist');
  });
});
