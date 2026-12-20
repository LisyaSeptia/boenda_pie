// Uji Back End Admin 2: memastikan token ADMIN mendapat 200 OK di seluruh endpoint manajemen
describe('ADMIN Back End — Hak Akses Penuh Role Admin (RBAC 200 OK)', () => {
  const API_BASE = 'http://localhost:5000/api';
  let adminToken = '';

  before(() => {
    cy.apiLogin('admin', 'admin123').then((t) => {
      adminToken = t;
    });
  });

  it('TC-API-ADM-RBAC-01: Admin memiliki akses penuh ke endpoint manajemen, stok, dan laporan (200 OK)', () => {
    const adminEndpoints = [
      `${API_BASE}/users`,
      `${API_BASE}/productions`,
      `${API_BASE}/stock/movements`,
      `${API_BASE}/reports/dashboard`,
      `${API_BASE}/reports/sales?period=today`,
    ];

    adminEndpoints.forEach((url) => {
      cy.request({
        method: 'GET',
        url,
        headers: { Authorization: `Bearer ${adminToken}` },
      }).then((res) => {
        expect(res.status).to.eq(200);
      });
    });
  });
});
