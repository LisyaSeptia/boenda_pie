describe('5. 👥 Pengujian Manajemen Pengguna & Validasi Email', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.loginFast('admin', 'admin123');
    cy.visit('/users');
    cy.contains(/Manajemen Pengguna|Daftar Pengguna/i, { timeout: 10000 }).should('be.visible');
    cy.get('table', { timeout: 10000 }).should('exist');
  });

  it('TC-USER-01: Admin dapat melihat halaman daftar pengguna dan tombol tambah user', () => {
    cy.contains(/Tambah Akun Baru|Tambah Pengguna/i).should('be.visible');
    cy.get('table').should('exist');
  });

  it('TC-USER-02: Modal tambah pengguna menampilkan hint default email "Contoh: lisya@gmail.com"', () => {
    cy.contains(/Tambah Akun Baru|Tambah Pengguna/i).click();
    cy.contains('Contoh: lisya@gmail.com', { timeout: 8000 }).should('be.visible');
    cy.contains('button', 'Batal').click();
  });

  it('TC-USER-03: Branch validasi real-time email tanpa tanda @', () => {
    cy.contains(/Tambah Akun Baru|Tambah Pengguna/i).click();
    cy.get('input[name="email"]').clear().type('lisyatanpaat');
    cy.contains(/Tambahkan @ pada email/i, { timeout: 8000 }).should('be.visible');
    cy.contains('button', 'Batal').click();
  });

  it('TC-USER-04: Branch validasi ketat deteksi typo domain @gmail.co yang ditolak', () => {
    cy.contains(/Tambah Akun Baru|Tambah Pengguna/i).click();
    cy.get('input[name="email"]').clear().type('user@gmail.co');
    cy.contains('Domain Gmail harus @gmail.com', { timeout: 8000 }).should('be.visible');
    cy.contains('button', 'Batal').click();
  });

  it('TC-USER-05: Validasi email sukses ketika diisi dengan domain valid @gmail.com', () => {
    cy.contains(/Tambah Akun Baru|Tambah Pengguna/i).click();
    cy.get('input[name="email"]').clear().type('lisya.baru@gmail.com');
    cy.contains('Domain Gmail harus @gmail.com').should('not.exist');
    cy.contains('button', 'Batal').click();
  });

  it('TC-USER-06: Validasi form tambah pengguna - gagal submit jika kolom wajib kosong', () => {
    cy.contains(/Tambah Akun Baru|Tambah Pengguna/i).click();
    cy.get('input[name="name"]').clear();
    cy.get('button[type="submit"]').contains(/Buat Akun|Simpan|Tambah/i).click();
    cy.contains(/wajib diisi|tidak boleh kosong/i, { timeout: 10000 }).should('be.visible');
    cy.contains('button', 'Batal').click();
  });

  it('TC-USER-07: Berhasil menambahkan pengguna baru dengan role KASIR dan menghapusnya kembali', () => {
    const userName = 'Rian Hidayat';
    const rand = Math.floor(100 + Math.random() * 900);
    const userLogin = `rian${rand}`;
    const userEmail = `rian.${rand}@gmail.com`;

    cy.contains(/Tambah Akun Baru|Tambah Pengguna/i).click();
    cy.get('input[name="name"]').clear().type(userName);
    cy.get('input[name="username"]').clear().type(userLogin);
    cy.get('input[name="email"]').clear().type(userEmail);
    cy.get('input[name="password"]').clear().type('password123');
    cy.get('button[type="submit"]').contains(/Buat Akun|Simpan|Tambah/i).click();

    // Memastikan toast notifikasi penambahan berhasil muncul
    cy.contains(/berhasil ditambahkan|Pengguna berhasil dibuat/i, { timeout: 15000 }).should('be.visible');

    // Menghapus kembali akun yang baru dibuat agar database tetap bersih
    cy.contains('tr', userName, { timeout: 10000 })
      .find('button[title="Hapus Pengguna"]')
      .click();
    cy.contains(/Konfirmasi Hapus Pengguna|Hapus Akun/i).should('be.visible');
    cy.contains('button', 'Hapus Permanen').click();
    cy.contains(/berhasil dihapus/i, { timeout: 10000 }).should('be.visible');
  });

  it('TC-USER-08: Modal ganti password akun terbuka dengan kolom input password baru', () => {
    cy.get('button[title="Ganti Password Akun"]').first().click();
    cy.contains('Ganti Password Akun', { timeout: 8000 }).should('be.visible');
    cy.contains('Password Baru').should('be.visible');
    cy.contains('button', 'Batal').click();
    cy.contains('Password Baru').should('not.exist');
  });
});
