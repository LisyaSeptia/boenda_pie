// Uji Back End Admin 4: pengujian CRUD API Bahan Baku (GET, validasi 400/duplikat, POST 201, PUT, DELETE)
describe('ADMIN Back End — CRUD API Bahan Baku & Kemasan (/api/materials)', () => {
  const API_BASE = 'http://localhost:5000/api';
  let adminToken = '';
  const cleanupRegistry = { materialIds: [] };

  before(() => {
    cy.apiLogin('admin', 'admin123').then((t) => {
      adminToken = t;
    });
  });

  after(() => {
    cy.apiCleanup(adminToken, cleanupRegistry);
  });

  it('TC-API-ADM-MAT-01: GET /api/materials mendukung pencarian bahan berdasarkan nama/kode', () => {
    cy.request({
      method: 'GET',
      url: `${API_BASE}/materials?search=Tepung`,
      headers: { Authorization: `Bearer ${adminToken}` },
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.data).to.be.an('array');
    });
  });

  it('TC-API-ADM-MAT-02: POST /api/materials menolak field wajib kosong dan kode duplikat (400)', () => {
    cy.request({
      method: 'POST',
      url: `${API_BASE}/materials`,
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { code: '', name: '', unit: '' },
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(400);
      expect(res.body.message).to.include('wajib diisi');
    });

    cy.apiCreateTempMaterial(adminToken, cleanupRegistry).then((mat) => {
      cy.request({
        method: 'POST',
        url: `${API_BASE}/materials`,
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { code: mat.code, name: 'Bahan Duplikat', unit: 'Kilogram' },
        failOnStatusCode: false,
      }).then((dupRes) => {
        expect(dupRes.status).to.eq(400);
        expect(dupRes.body.message).to.include('sudah ada');
      });
    });
  });

  it('TC-API-ADM-MAT-03: POST /api/materials membuat bahan baku baru dengan payload valid (201)', () => {
    cy.apiCreateTempMaterial(adminToken, cleanupRegistry, {
      name: 'Gula Halus Murni',
    }).then((mat) => {
      expect(mat.name).to.eq('Gula Halus Murni');
      expect(mat.unit).to.eq('Kilogram');
    });
  });

  it('TC-API-ADM-MAT-04: GET, PUT, dan DELETE /api/materials/:id membaca, mengubah, dan menghapus bahan baku', () => {
    cy.apiCreateTempMaterial(adminToken, cleanupRegistry).then((mat) => {
      cy.request({
        method: 'GET',
        url: `${API_BASE}/materials/${mat._id}`,
        headers: { Authorization: `Bearer ${adminToken}` },
      }).then((getRes) => {
        expect(getRes.status).to.eq(200);
        expect(getRes.body.data.name).to.eq(mat.name);
      });

      cy.request({
        method: 'PUT',
        url: `${API_BASE}/materials/${mat._id}`,
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { minStock: 4, description: 'Stok minimum diperbarui' },
      }).then((putRes) => {
        expect(putRes.status).to.eq(200);
        expect(putRes.body.data.minStock).to.eq(4);
      });

      cy.request({
        method: 'DELETE',
        url: `${API_BASE}/materials/${mat._id}`,
        headers: { Authorization: `Bearer ${adminToken}` },
      }).then((delRes) => {
        expect(delRes.status).to.eq(200);
      });
    });
  });
});
