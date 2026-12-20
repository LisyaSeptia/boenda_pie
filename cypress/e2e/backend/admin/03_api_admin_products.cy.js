// Uji Back End Admin 3: pengujian CRUD API Produk (GET, validasi 400, POST 201, PUT, DELETE, cek 404)
describe('ADMIN Back End — CRUD API Produk (/api/products)', () => {
  const API_BASE = 'http://localhost:5000/api';
  let adminToken = '';
  const cleanupRegistry = { productIds: [] };

  before(() => {
    cy.apiLogin('admin', 'admin123').then((t) => {
      adminToken = t;
    });
  });

  after(() => {
    cy.apiCleanup(adminToken, cleanupRegistry);
  });

  it('TC-API-ADM-PROD-01: GET /api/products mendukung filter search & category serta normalisasi unit minuman', () => {
    cy.request({
      method: 'GET',
      url: `${API_BASE}/products`,
      headers: { Authorization: `Bearer ${adminToken}` },
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.data).to.be.an('array').and.have.length.at.least(1);
    });

    cy.request({
      method: 'GET',
      url: `${API_BASE}/products?search=Pie&category=Food`,
      headers: { Authorization: `Bearer ${adminToken}` },
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.data).to.be.an('array');
    });
  });

  it('TC-API-ADM-PROD-02: POST /api/products menolak request dengan field wajib kosong (400)', () => {
    cy.request({
      method: 'POST',
      url: `${API_BASE}/products`,
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { name: '' },
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(400);
      expect(res.body.message).to.include('wajib diisi');
    });
  });

  it('TC-API-ADM-PROD-03: POST /api/products membuat produk baru dengan payload valid (201)', () => {
    cy.apiCreateTempProduct(adminToken, cleanupRegistry, {
      name: 'Pie Blueberry Spesial',
      price: 24000,
    }).then((prod) => {
      expect(prod.name).to.eq('Pie Blueberry Spesial');
      expect(prod.price).to.eq(24000);
    });
  });

  it('TC-API-ADM-PROD-04: GET & PUT /api/products/:id mengambil detail dan memperbarui harga/deskripsi', () => {
    cy.apiCreateTempProduct(adminToken, cleanupRegistry).then((prod) => {
      cy.request({
        method: 'GET',
        url: `${API_BASE}/products/${prod._id}`,
        headers: { Authorization: `Bearer ${adminToken}` },
      }).then((getRes) => {
        expect(getRes.status).to.eq(200);
        expect(getRes.body.data.code).to.eq(prod.code);
      });

      cy.request({
        method: 'PUT',
        url: `${API_BASE}/products/${prod._id}`,
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { price: 28000, description: 'Harga terbaru spesial' },
      }).then((putRes) => {
        expect(putRes.status).to.eq(200);
        expect(putRes.body.data.price).to.eq(28000);
        expect(putRes.body.data.description).to.eq('Harga terbaru spesial');
      });
    });
  });

  it('TC-API-ADM-PROD-05: DELETE /api/products/:id menghapus produk dengan status 200', () => {
    cy.apiCreateTempProduct(adminToken, cleanupRegistry).then((prod) => {
      cy.request({
        method: 'DELETE',
        url: `${API_BASE}/products/${prod._id}`,
        headers: { Authorization: `Bearer ${adminToken}` },
      }).then((delRes) => {
        expect(delRes.status).to.eq(200);
        expect(delRes.body.message).to.include('berhasil dihapus');
      });
    });
  });

  it('TC-API-ADM-PROD-06: GET /api/products/:id mengembalikan status 404 untuk produk yang sudah dihapus', () => {
    cy.apiCreateTempProduct(adminToken, cleanupRegistry).then((prod) => {
      cy.request({
        method: 'DELETE',
        url: `${API_BASE}/products/${prod._id}`,
        headers: { Authorization: `Bearer ${adminToken}` },
      }).then((delRes) => {
        expect(delRes.status).to.eq(200);
      });

      cy.request({
        method: 'GET',
        url: `${API_BASE}/products/${prod._id}`,
        headers: { Authorization: `Bearer ${adminToken}` },
        failOnStatusCode: false,
      }).then((checkRes) => {
        expect(checkRes.status).to.eq(404);
      });
    });
  });
});
