// Uji Back End Admin 9: metrik inventaris/penjualan, daftar stok menipis, dan 5 transaksi terbaru di dashboard
describe('ADMIN Back End — Dashboard Analytics (/api/reports/dashboard)', () => {
  const API_BASE = 'http://localhost:5000/api';
  let adminToken = '';

  before(() => {
    cy.apiLogin('admin', 'admin123').then((t) => {
      adminToken = t;
    });
  });

  it('TC-API-ADM-DASH-01: GET /api/reports/dashboard mengembalikan metrik inventaris dan penjualan', () => {
    cy.request({
      method: 'GET',
      url: `${API_BASE}/reports/dashboard`,
      headers: { Authorization: `Bearer ${adminToken}` },
    }).then((res) => {
      expect(res.status).to.eq(200);
      const d = res.body.data;
      expect(d).to.have.property('totalProducts');
      expect(d).to.have.property('totalMaterials');
      expect(d).to.have.property('lowStockProductsCount');
      expect(d).to.have.property('lowStockMaterialsCount');
      expect(d).to.have.property('totalTodaySales');
      expect(d).to.have.property('grandTotalSales');
    });
  });

  it('TC-API-ADM-DASH-02: GET /api/reports/dashboard menyertakan daftar stok rendah dan maksimal 5 transaksi terbaru', () => {
    cy.request({
      method: 'GET',
      url: `${API_BASE}/reports/dashboard`,
      headers: { Authorization: `Bearer ${adminToken}` },
    }).then((res) => {
      expect(res.status).to.eq(200);
      const d = res.body.data;
      expect(d.lowStockProducts).to.be.an('array');
      expect(d.lowStockMaterials).to.be.an('array');
      expect(d.recentTransactions).to.be.an('array');
      expect(d.recentTransactions.length).to.be.at.most(5);
    });
  });
});
