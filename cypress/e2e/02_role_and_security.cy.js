describe('2. 🛡️ Pengujian Keamanan & Hak Akses Role (RBAC)', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  describe('Pengujian Rute Publik & Proteksi Unauthenticated', () => {
    it('TC-RBAC-01: User tanpa login diblokir dari /dashboard dan dialihkan ke /login', () => {
      cy.visit('/dashboard');
      cy.url().should('include', '/login');
    });

    it('TC-RBAC-02: User tanpa login diblokir dari /pos dan dialihkan ke /login', () => {
      cy.visit('/pos');
      cy.url().should('include', '/login');
    });

    it('TC-RBAC-03: User tanpa login diblokir dari /users dan dialihkan ke /login', () => {
      cy.visit('/users');
      cy.url().should('include', '/login');
    });
  });

  describe('Pengujian Pembatasan Hak Akses Role KASIR', () => {
    beforeEach(() => {
      cy.loginFast('kasir', 'kasir123');
    });

    it('TC-RBAC-04: Kasir hanya melihat 3 menu operasional di Sidebar', () => {
      cy.visit('/pos');
      cy.get('nav').should('be.visible');
      cy.get('nav').within(() => {
        cy.contains('Beranda').should('exist');
        cy.contains('Kasir').should('exist');
        cy.contains('Riwayat Transaksi').should('exist');

        // Menu terlarang untuk kasir tidak boleh muncul
        cy.contains('Data Produk').should('not.exist');
        cy.contains('Data Bahan & Kemasan').should('not.exist');
        cy.contains('Produksi').should('not.exist');
        cy.contains('Aktivitas Stok').should('not.exist');
        cy.contains('Laporan Penjualan').should('not.exist');
        cy.contains('Manajemen Pengguna').should('not.exist');
      });
    });

    it('TC-RBAC-05: Kasir mencoba akses URL /materials via address bar dialihkan ke /pos', () => {
      cy.visit('/materials');
      cy.url().should('include', '/pos');
    });

    it('TC-RBAC-06: Kasir mencoba akses URL /production dialihkan ke /pos', () => {
      cy.visit('/production');
      cy.url().should('include', '/pos');
    });

    it('TC-RBAC-07: Kasir mencoba akses URL /stock dialihkan ke /pos', () => {
      cy.visit('/stock');
      cy.url().should('include', '/pos');
    });

    it('TC-RBAC-08: Kasir mencoba akses URL /users dialihkan ke /pos', () => {
      cy.visit('/users');
      cy.url().should('include', '/pos');
    });

    it('TC-RBAC-09: Kasir mencoba akses URL /reports dialihkan ke /pos', () => {
      cy.visit('/reports');
      cy.url().should('include', '/pos');
    });

    it('TC-RBAC-10: Kasir dapat logout dari sistem melalui sidebar dan dialihkan ke /login', () => {
      cy.visit('/pos');
      cy.contains('button', 'Keluar').click();
      cy.contains('Konfirmasi Keluar').should('be.visible');
      cy.contains('button', 'Ya, Keluar').click();
      cy.url().should('include', '/login');
      cy.contains('BOENDA PIE').should('be.visible');
    });
  });

  describe('Pengujian Akses Penuh Role ADMIN', () => {
    beforeEach(() => {
      cy.loginFast('admin', 'admin123');
    });

    it('TC-RBAC-11: Admin memiliki akses penuh ke seluruh 9 menu di Sidebar', () => {
      cy.visit('/dashboard');
      cy.get('nav').should('be.visible');
      const expectedMenus = [
        'Beranda',
        'Kasir',
        'Data Produk',
        'Data Bahan & Kemasan',
        'Produksi',
        'Aktivitas Stok',
        'Riwayat Transaksi',
        'Laporan Penjualan',
        'Manajemen Pengguna'
      ];
      expectedMenus.forEach(menu => {
        cy.get('nav').contains(menu).should('be.visible');
      });
    });

    it('TC-RBAC-12: Admin dapat membuka halaman /materials dan melihat konten bahan', () => {
      cy.visit('/materials');
      cy.url().should('include', '/materials');
      cy.contains(/Bahan Baku|Bahan & Kemasan/i).should('be.visible');
    });

    it('TC-RBAC-13: Admin dapat membuka halaman /users dan melihat tabel manajemen pengguna', () => {
      cy.visit('/users');
      cy.url().should('include', '/users');
      cy.contains(/Manajemen Pengguna|Daftar Pengguna/i).should('be.visible');
    });
  });
});
