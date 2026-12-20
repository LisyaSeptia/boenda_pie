// Uji Back End Kasir 1: login sukses sebagai KASIR dan verifikasi profil /api/auth/me
describe('KASIR Back End — Autentikasi Kasir (/api/auth)', () => {
  const API_BASE = 'http://localhost:5000/api';
  let kasirToken = '';

  before(() => {
    cy.apiLogin('kasir', 'kasir123').then((t) => {
      kasirToken = t;
    });
  });

  it('TC-API-KSR-AUTH-01: Login sukses sebagai KASIR mengembalikan token JWT, role KASIR, dan profil /auth/me', () => {
    cy.request('POST', `${API_BASE}/auth/login`, {
      username: 'kasir',
      password: 'kasir123',
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.data.token).to.be.a('string');
      expect(res.body.data.user.role).to.eq('KASIR');
    });

    cy.request({
      method: 'GET',
      url: `${API_BASE}/auth/me`,
      headers: { Authorization: `Bearer ${kasirToken}` },
    }).then((meRes) => {
      expect(meRes.status).to.eq(200);
      expect(meRes.body.data.user.role).to.eq('KASIR');
    });
  });
});
