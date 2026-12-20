// Uji Back End Admin 6: pencatatan produksi BOM (konversi satuan), validasi stok kurang (400), dan rollback DELETE
describe('ADMIN Back End — Produksi & Rollback BOM (/api/productions)', () => {
  const API_BASE = 'http://localhost:5000/api';
  let adminToken = '';
  const cleanupRegistry = {
    productIds: [],
    materialIds: [],
    productionIds: [],
    productionNumbers: [],
  };

  before(() => {
    cy.apiLogin('admin', 'admin123').then((t) => {
      adminToken = t;
    });
  });

  after(() => {
    cy.apiCleanup(adminToken, cleanupRegistry);
  });

  it('TC-API-ADM-PRDK-01: GET /api/productions mengembalikan daftar riwayat produksi', () => {
    cy.request({
      method: 'GET',
      url: `${API_BASE}/productions`,
      headers: { Authorization: `Bearer ${adminToken}` },
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.data).to.be.an('array');
    });
  });

  it('TC-API-ADM-PRDK-02: POST /api/productions menolak input kosong & stok bahan baku tidak cukup (400)', () => {
    cy.request({
      method: 'POST',
      url: `${API_BASE}/productions`,
      headers: { Authorization: `Bearer ${adminToken}` },
      body: {},
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(400);
    });

    cy.apiCreateTempProduct(adminToken, cleanupRegistry, { stock: 10 }).then((prod) => {
      cy.apiCreateTempMaterial(adminToken, cleanupRegistry, { stock: 1, unit: 'Kilogram' }).then((mat) => {
        cy.request({
          method: 'POST',
          url: `${API_BASE}/productions`,
          headers: { Authorization: `Bearer ${adminToken}` },
          body: {
            productId: prod._id,
            quantity: 10,
            materialsUsed: [{ materialId: mat._id, quantity: 5, usedUnit: 'Kilogram' }],
          },
          failOnStatusCode: false,
        }).then((res) => {
          expect(res.status).to.eq(400);
          expect(res.body.message).to.include('tidak mencukupi');
        });
      });
    });
  });

  it('TC-API-ADM-PRDK-03: Catat produksi (konversi gram -> Kilogram), cek detail, lalu batalkan (rollback stok)', () => {
    cy.apiCreateTempProduct(adminToken, cleanupRegistry, { stock: 10 }).then((prod) => {
      cy.apiCreateTempMaterial(adminToken, cleanupRegistry, { stock: 5, unit: 'Kilogram' }).then((mat) => {
        cy.request({
          method: 'POST',
          url: `${API_BASE}/productions`,
          headers: { Authorization: `Bearer ${adminToken}` },
          body: {
            productId: prod._id,
            quantity: 12,
            materialsUsed: [{ materialId: mat._id, quantity: 500, usedUnit: 'gram' }],
            notes: 'Batch produksi pagi',
          },
        }).then((prdRes) => {
          expect(prdRes.status).to.eq(201);
          const prd = prdRes.body.data;
          cleanupRegistry.productionIds.push(prd._id);
          cleanupRegistry.productionNumbers.push(prd.productionNumber);
          expect(prd.productionNumber).to.match(/^PRD-/);

          cy.request({
            method: 'GET',
            url: `${API_BASE}/products/${prod._id}`,
            headers: { Authorization: `Bearer ${adminToken}` },
          }).then((pAfter) => {
            expect(pAfter.body.data.stock).to.eq(22);
          });

          cy.request({
            method: 'GET',
            url: `${API_BASE}/materials/${mat._id}`,
            headers: { Authorization: `Bearer ${adminToken}` },
          }).then((mAfter) => {
            expect(mAfter.body.data.stock).to.eq(4.5);
          });

          cy.request({
            method: 'GET',
            url: `${API_BASE}/productions/${prd._id}`,
            headers: { Authorization: `Bearer ${adminToken}` },
          }).then((detRes) => {
            expect(detRes.status).to.eq(200);
            expect(detRes.body.data.materialsUsed).to.have.length(1);
          });

          cy.request({
            method: 'DELETE',
            url: `${API_BASE}/productions/${prd._id}`,
            headers: { Authorization: `Bearer ${adminToken}` },
          }).then((delRes) => {
            expect(delRes.status).to.eq(200);
            expect(delRes.body.message).to.include('dikembalikan');
          });

          cy.request({
            method: 'GET',
            url: `${API_BASE}/products/${prod._id}`,
            headers: { Authorization: `Bearer ${adminToken}` },
          }).then((pRollback) => {
            expect(pRollback.body.data.stock).to.eq(10);
          });

          cy.request({
            method: 'GET',
            url: `${API_BASE}/materials/${mat._id}`,
            headers: { Authorization: `Bearer ${adminToken}` },
          }).then((mRollback) => {
            expect(mRollback.body.data.stock).to.eq(5);
          });
        });
      });
    });
  });
});
