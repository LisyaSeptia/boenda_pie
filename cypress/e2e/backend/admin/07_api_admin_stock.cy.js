// Uji Back End Admin 7: mutasi stok, ringkasan, tolak stok negatif (400), dan adjustment IN/OUT/SET
describe('ADMIN Back End — Mutasi & Penyesuaian Stok (/api/stock)', () => {
  const API_BASE = 'http://localhost:5000/api';
  let adminToken = '';
  const cleanupRegistry = { productIds: [], materialIds: [] };

  before(() => {
    cy.apiLogin('admin', 'admin123').then((t) => {
      adminToken = t;
    });
  });

  after(() => {
    cy.apiCleanup(adminToken, cleanupRegistry);
  });

  it('TC-API-ADM-STOCK-01: GET /api/stock/movements mendukung filter riwayat pergerakan stok', () => {
    cy.request({
      method: 'GET',
      url: `${API_BASE}/stock/movements`,
      headers: { Authorization: `Bearer ${adminToken}` },
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.data).to.be.an('array');
    });

    cy.request({
      method: 'GET',
      url: `${API_BASE}/stock/movements?itemType=PRODUCT&search=Pie`,
      headers: { Authorization: `Bearer ${adminToken}` },
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.data).to.be.an('array');
    });
  });

  it('TC-API-ADM-STOCK-02: GET /api/stock/summary mengembalikan ringkasan total & daftar stok menipis', () => {
    cy.request({
      method: 'GET',
      url: `${API_BASE}/stock/summary`,
      headers: { Authorization: `Bearer ${adminToken}` },
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.data).to.have.property('totalProducts');
      expect(res.body.data).to.have.property('totalMaterials');
      expect(res.body.data).to.have.property('lowStockProducts');
      expect(res.body.data).to.have.property('lowStockMaterials');
    });
  });

  it('TC-API-ADM-STOCK-03: POST /api/stock/adjust menolak penyesuaian yang menyebabkan stok akhir negatif (400)', () => {
    cy.apiCreateTempProduct(adminToken, cleanupRegistry, { stock: 10 }).then((prod) => {
      cy.request({
        method: 'POST',
        url: `${API_BASE}/stock/adjust`,
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { itemType: 'PRODUCT', itemId: prod._id, adjustmentType: 'OUT', quantity: 99 },
        failOnStatusCode: false,
      }).then((errRes) => {
        expect(errRes.status).to.eq(400);
        expect(errRes.body.message).to.include('tidak boleh kurang dari 0');
      });
    });
  });

  it('TC-API-ADM-STOCK-04: POST /api/stock/adjust mendukung penyesuaian mode IN, OUT, dan SET pada produk', () => {
    cy.apiCreateTempProduct(adminToken, cleanupRegistry, { stock: 10 }).then((prod) => {
      cy.request({
        method: 'POST',
        url: `${API_BASE}/stock/adjust`,
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { itemType: 'PRODUCT', itemId: prod._id, adjustmentType: 'IN', quantity: 5, notes: 'Penambahan stok opname' },
      }).then((inRes) => {
        expect(inRes.status).to.eq(200);
        expect(inRes.body.data.item.stock).to.eq(15);
      });

      cy.request({
        method: 'POST',
        url: `${API_BASE}/stock/adjust`,
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { itemType: 'PRODUCT', itemId: prod._id, adjustmentType: 'OUT', quantity: 3, notes: 'Barang rusak' },
      }).then((outRes) => {
        expect(outRes.status).to.eq(200);
        expect(outRes.body.data.item.stock).to.eq(12);
      });

      cy.request({
        method: 'POST',
        url: `${API_BASE}/stock/adjust`,
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { itemType: 'PRODUCT', itemId: prod._id, adjustmentType: 'SET', quantity: 20, notes: 'Penyesuaian stok fisik' },
      }).then((setRes) => {
        expect(setRes.status).to.eq(200);
        expect(setRes.body.data.item.stock).to.eq(20);
      });
    });
  });

  it('TC-API-ADM-STOCK-05: POST /api/stock/adjust mendukung penyesuaian stok bahan baku (MATERIAL)', () => {
    cy.apiCreateTempMaterial(adminToken, cleanupRegistry, { stock: 5 }).then((mat) => {
      cy.request({
        method: 'POST',
        url: `${API_BASE}/stock/adjust`,
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { itemType: 'MATERIAL', itemId: mat._id, adjustmentType: 'IN', quantity: 3, notes: 'Restock bahan' },
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.data.item.stock).to.eq(8);
      });
    });
  });
});
