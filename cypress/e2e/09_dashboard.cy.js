describe('9. 📊 Pengujian Dashboard & Analitik Ringkasan', () => {
  describe('Dashboard Tampilan ADMIN', () => {
    beforeEach(() => {
      cy.clearLocalStorage();
      cy.loginFast('admin', 'admin123');
      cy.visit('/dashboard');
    });

    it('TC-DASH-01: Admin melihat banner sambutan sistem dan 4 ringkasan metrik inventaris', () => {
      cy.contains(/Selamat Datang di Sistem Boenda Pie Purwokerto/i).should('be.visible');
      cy.contains(/Ringkasan Manajemen/i).should('be.visible');
      cy.contains('Total Produk').should('be.visible');
      cy.contains('Bahan Baku').should('be.visible');
      cy.contains('Penjualan Hari Ini').should('be.visible');
      cy.contains('Total Akumulasi Omset').should('be.visible');
    });

    it('TC-DASH-02: Pintasan tombol Buka POS Kasir mengarahkan admin ke halaman /pos', () => {
      cy.contains('Buka POS Kasir').click();
      cy.url().should('include', '/pos');
      cy.contains(/Keranjang Pesanan|Kategori Makanan|Semua Menu/i).should('be.visible');
    });
  });

  describe('Dashboard Tampilan KASIR', () => {
    beforeEach(() => {
      cy.clearLocalStorage();
      cy.loginFast('kasir', 'kasir123');
      cy.visit('/dashboard');
    });

    it('TC-DASH-03: Kasir melihat banner mode operasional kasir dan ringkasan transaksi hari ini', () => {
      cy.contains(/Operasional Kasir/i).should('be.visible');
      cy.contains(/Transaksi Anda Hari Ini/i).should('be.visible');
      cy.contains(/Total Omset Kasir Hari Ini/i).should('be.visible');
    });

    it('TC-DASH-04: Pintasan Buka Aplikasi POS mengarahkan kasir langsung ke halaman /pos', () => {
      cy.contains('Buka Aplikasi POS').click();
      cy.url().should('include', '/pos');
      cy.contains(/Keranjang Pesanan/i).should('be.visible');
    });
  });
});

