// Uji Back End Admin 8: laporan penjualan dengan filter period today, week, month, dan rentang tanggal kustom
describe('ADMIN Back End — Laporan Penjualan (/api/reports/sales)', () => {
  const API_BASE = 'http://localhost:5000/api';
  let adminToken = '';

  before(() => {
    cy.apiLogin('admin', 'admin123').then((t) => {
      adminToken = t;
    });
  });

  it('TC-API-ADM-REP-01: GET /api/reports/sales?period=today mengembalikan laporan penjualan hari ini', () => {
    cy.request({
      method: 'GET',
      url: `${API_BASE}/reports/sales?period=today`,
      headers: { Authorization: `Bearer ${adminToken}` },
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.success).to.eq(true);
      expect(res.body.data).to.be.an('object');
    });
  });

  it('TC-API-ADM-REP-02: GET /api/reports/sales mendukung filter period=week dan period=month', () => {
    ['week', 'month'].forEach((period) => {
      cy.request({
        method: 'GET',
        url: `${API_BASE}/reports/sales?period=${period}`,
        headers: { Authorization: `Bearer ${adminToken}` },
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.success).to.eq(true);
        expect(res.body.data).to.be.an('object');
      });
    });
  });

  it('TC-API-ADM-REP-03: GET /api/reports/sales mendukung filter rentang tanggal kustom (startDate & endDate)', () => {
    const todayStr = new Date().toISOString().slice(0, 10);
    cy.request({
      method: 'GET',
      url: `${API_BASE}/reports/sales?startDate=${todayStr}&endDate=${todayStr}`,
      headers: { Authorization: `Bearer ${adminToken}` },
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.success).to.eq(true);
      expect(res.body.data).to.be.an('object');
    });
  });
});
