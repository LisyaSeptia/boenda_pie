// Uji Back End Kasir 3: validasi nama pembeli kosong (400), simpan, dan pencarian data pelanggan
describe('KASIR Back End — Data Pelanggan / Member (/api/customers)', () => {
  const API_BASE = 'http://localhost:5000/api';
  let adminToken = '';
  let kasirToken = '';
  const cleanupRegistry = { customerPhones: [] };

  before(() => {
    cy.apiLogin('admin', 'admin123').then((t) => {
      adminToken = t;
    });
    cy.apiLogin('kasir', 'kasir123').then((t) => {
      kasirToken = t;
    });
  });

  after(() => {
    cy.apiCleanup(adminToken, cleanupRegistry);
  });

  it('TC-API-KSR-CUST-01: POST /api/customers menolak input nama pembeli yang kosong (400)', () => {
    cy.request({
      method: 'POST',
      url: `${API_BASE}/customers`,
      headers: { Authorization: `Bearer ${kasirToken}` },
      body: { name: '', phone: '081200009999' },
      failOnStatusCode: false,
    }).then((errRes) => {
      expect(errRes.status).to.eq(400);
      expect(errRes.body.message).to.include('wajib diisi');
    });
  });

  it('TC-API-KSR-CUST-02: POST & GET /api/customers menyimpan data pembeli baru dan mencarinya', () => {
    const testPhone = '081200009999';
    cleanupRegistry.customerPhones.push(testPhone);

    cy.request({
      method: 'POST',
      url: `${API_BASE}/customers`,
      headers: { Authorization: `Bearer ${kasirToken}` },
      body: { name: 'Budi Santoso', phone: testPhone },
    }).then((res) => {
      expect([200, 201]).to.include(res.status);
      expect(res.body.data.name).to.eq('Budi Santoso');
    });

    cy.request({
      method: 'GET',
      url: `${API_BASE}/customers?search=Budi`,
      headers: { Authorization: `Bearer ${kasirToken}` },
    }).then((listRes) => {
      expect(listRes.status).to.eq(200);
      expect(listRes.body.data).to.be.an('array');
    });
  });
});
