// Uji Back End Admin 1: login ADMIN, cek profil /api/auth/me, dan logout
describe('ADMIN Back End — Autentikasi Admin (/api/auth)', () => {
  const API_BASE = 'http://localhost:5000/api';
  let adminToken = '';

  before(() => {
    cy.apiLogin('admin', 'admin123').then((t) => {
      adminToken = t;
    });
  });

  it('TC-API-ADM-AUTH-01: Login sukses sebagai ADMIN mengembalikan token JWT dan role ADMIN', () => {
    cy.request('POST', `${API_BASE}/auth/login`, {
      username: 'admin',
      password: 'admin123',
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.data.token).to.be.a('string');
      expect(res.body.data.user.role).to.eq('ADMIN');
    });
  });

  it('TC-API-ADM-AUTH-02: GET /api/auth/me mengembalikan profil Admin dan POST /api/auth/logout berhasil', () => {
    cy.request({
      method: 'GET',
      url: `${API_BASE}/auth/me`,
      headers: { Authorization: `Bearer ${adminToken}` },
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.data.user.username).to.eq('admin');
      expect(res.body.data.user.role).to.eq('ADMIN');
    });

    cy.request({
      method: 'POST',
      url: `${API_BASE}/auth/logout`,
      headers: { Authorization: `Bearer ${adminToken}` },
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.success).to.eq(true);
    });
  });
});
