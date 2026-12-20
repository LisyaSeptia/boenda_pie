// Uji Back End Auth: health check GET /, penolakan token kosong/palsu (401), dan validasi error login
describe('AUTH Back End — Health Check, Validasi Token JWT & Login Error', () => {
  const ROOT_URL = 'http://localhost:5000/';
  const API_BASE = 'http://localhost:5000/api';

  it('TC-API-AUTH-01: Root health check mengembalikan status server aktif dan koneksi database CONNECTED', () => {
    cy.request('GET', ROOT_URL).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.success).to.eq(true);
      expect(res.body.dbStatus).to.eq('CONNECTED');
    });
  });

  it('TC-API-AUTH-02: Endpoint terproteksi menolak akses tanpa token JWT dengan status 401', () => {
    const protectedEndpoints = [
      `${API_BASE}/auth/me`,
      `${API_BASE}/products`,
      `${API_BASE}/users`,
      `${API_BASE}/reports/dashboard`,
    ];

    protectedEndpoints.forEach((url) => {
      cy.request({ method: 'GET', url, failOnStatusCode: false }).then((res) => {
        expect(res.status).to.eq(401);
        expect(res.body.success).to.eq(false);
      });
    });
  });

  it('TC-API-AUTH-03: Endpoint menolak token JWT tidak valid atau palsu dengan status 401', () => {
    cy.request({
      method: 'GET',
      url: `${API_BASE}/auth/me`,
      headers: { Authorization: 'Bearer token.jwt.tidak.valid' },
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(401);
      expect(res.body.success).to.eq(false);
    });
  });

  it('TC-API-AUTH-04: Validasi login menolak input kosong (400), username salah (401), dan password salah (401)', () => {
    cy.request({
      method: 'POST',
      url: `${API_BASE}/auth/login`,
      body: { username: '', password: '' },
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(400);
      expect(res.body.message).to.include('wajib diisi');
    });

    cy.request({
      method: 'POST',
      url: `${API_BASE}/auth/login`,
      body: { username: 'akun_tidak_ada', password: 'password123' },
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(401);
      expect(res.body.message).to.include('tidak ditemukan');
    });

    cy.request({
      method: 'POST',
      url: `${API_BASE}/auth/login`,
      body: { username: 'admin', password: 'password_salah' },
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(401);
      expect(res.body.message).to.include('Password salah');
    });
  });
});

