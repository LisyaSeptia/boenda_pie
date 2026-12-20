// Uji Back End Admin 5: manajemen user, tolak email typo/duplikat, validasi & ganti password, serta update profil
describe('ADMIN Back End — Manajemen Pengguna, Validasi Email & Profil (/api/users, /api/auth)', () => {
  const API_BASE = 'http://localhost:5000/api';
  let adminToken = '';
  const cleanupRegistry = { userIds: [] };

  before(() => {
    cy.apiLogin('admin', 'admin123').then((t) => {
      adminToken = t;
    });
  });

  after(() => {
    cy.apiCleanup(adminToken, cleanupRegistry);
  });

  it('TC-API-ADM-USER-01: GET /api/users mengembalikan daftar pengguna tanpa mengekspos field password', () => {
    cy.request({
      method: 'GET',
      url: `${API_BASE}/users`,
      headers: { Authorization: `Bearer ${adminToken}` },
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.data).to.be.an('array').and.have.length.at.least(2);
      res.body.data.forEach((u) => {
        expect(u).to.not.have.property('password');
      });
    });
  });

  it('TC-API-ADM-USER-02: POST /api/users menolak email typo (@gmail.co) dan username/email yang sudah terdaftar (400)', () => {
    cy.request({
      method: 'POST',
      url: `${API_BASE}/users`,
      headers: { Authorization: `Bearer ${adminToken}` },
      body: {
        name: 'Rian Typo',
        username: 'riantypo99',
        email: 'rian@gmail.co',
        password: 'password123',
        role: 'KASIR',
      },
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(400);
      expect(res.body.message).to.include('Format email tidak valid');
    });

    cy.request({
      method: 'POST',
      url: `${API_BASE}/users`,
      headers: { Authorization: `Bearer ${adminToken}` },
      body: {
        name: 'Admin Duplikat',
        username: 'admin',
        email: 'admin@boendapie.com',
        password: 'password123',
        role: 'ADMIN',
      },
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(400);
      expect(res.body.message).to.include('sudah terdaftar');
    });
  });

  it('TC-API-ADM-USER-03: PUT /api/auth/change-password menolak password baru < 6 karakter dan password lama salah (400)', () => {
    cy.request({
      method: 'PUT',
      url: `${API_BASE}/auth/change-password`,
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { currentPassword: 'admin123', newPassword: '123' },
      failOnStatusCode: false,
    }).then((shortRes) => {
      expect(shortRes.status).to.eq(400);
      expect(shortRes.body.message).to.include('minimal 6 karakter');
    });

    cy.request({
      method: 'PUT',
      url: `${API_BASE}/auth/change-password`,
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { currentPassword: 'salahpassword', newPassword: 'passwordbaru123' },
      failOnStatusCode: false,
    }).then((wrongRes) => {
      expect(wrongRes.status).to.eq(400);
      expect(wrongRes.body.message).to.include('tidak cocok');
    });
  });

  it('TC-API-ADM-USER-04: CRUD pengguna (/api/users) beserta update profil & ganti password valid (/api/auth)', () => {
    const rand = Math.floor(1000 + Math.random() * 9000);
    const username = `rian${rand}`;
    const email = `rian.${rand}@gmail.com`;

    cy.request({
      method: 'POST',
      url: `${API_BASE}/users`,
      headers: { Authorization: `Bearer ${adminToken}` },
      body: {
        name: 'Rian Hidayat',
        username,
        email,
        password: 'password123',
        role: 'KASIR',
        isActive: true,
      },
    }).then((createRes) => {
      expect(createRes.status).to.eq(201);
      const userId = createRes.body.data._id;
      cleanupRegistry.userIds.push(userId);

      cy.request({
        method: 'PUT',
        url: `${API_BASE}/users/${userId}`,
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { name: 'Rian Hidayat Putra', role: 'KASIR', isActive: true },
      }).then((updRes) => {
        expect(updRes.status).to.eq(200);
        expect(updRes.body.data.name).to.eq('Rian Hidayat Putra');
      });

      cy.apiLogin(username, 'password123').then((tempToken) => {
        cy.request({
          method: 'PUT',
          url: `${API_BASE}/auth/profile`,
          headers: { Authorization: `Bearer ${tempToken}` },
          body: { name: 'Rian Kasir Shift Pagi' },
        }).then((profRes) => {
          expect(profRes.status).to.eq(200);
          expect(profRes.body.data.user.name).to.eq('Rian Kasir Shift Pagi');
        });

        cy.request({
          method: 'PUT',
          url: `${API_BASE}/auth/change-password`,
          headers: { Authorization: `Bearer ${tempToken}` },
          body: { currentPassword: 'password123', newPassword: 'passwordbaru123' },
        }).then((chgRes) => {
          expect(chgRes.status).to.eq(200);
          expect(chgRes.body.message).to.include('Password berhasil diperbarui');
        });

        cy.apiLogin(username, 'passwordbaru123');
      });

      cy.request({
        method: 'DELETE',
        url: `${API_BASE}/users/${userId}`,
        headers: { Authorization: `Bearer ${adminToken}` },
      }).then((delRes) => {
        expect(delRes.status).to.eq(200);
      });
    });
  });
});
