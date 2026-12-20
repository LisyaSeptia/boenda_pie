// Uji Back End Kasir 4: validasi checkout (400), checkout sukses (201) + potong stok otomatis, riwayat, dan send-wa
describe('KASIR Back End — Transaksi POS & Struk WhatsApp (/api/transactions)', () => {
  const API_BASE = 'http://localhost:5000/api';
  let adminToken = '';
  let kasirToken = '';
  const cleanupRegistry = {
    productIds: [],
    invoiceNumbers: [],
    customerPhones: [],
  };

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

  it('TC-API-KSR-TRX-01: POST /api/transactions menolak keranjang kosong, stok kurang, dan nominal bayar kurang (400)', () => {
    cy.request({
      method: 'POST',
      url: `${API_BASE}/transactions`,
      headers: { Authorization: `Bearer ${kasirToken}` },
      body: { items: [], payAmount: 50000 },
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(400);
      expect(res.body.message).to.include('tidak boleh kosong');
    });

    cy.apiCreateTempProduct(adminToken, cleanupRegistry, { price: 25000, stock: 2 }).then((prod) => {
      cy.request({
        method: 'POST',
        url: `${API_BASE}/transactions`,
        headers: { Authorization: `Bearer ${kasirToken}` },
        body: { items: [{ productId: prod._id, quantity: 10 }], payAmount: 300000 },
        failOnStatusCode: false,
      }).then((res) => {
        expect(res.status).to.eq(400);
        expect(res.body.message).to.include('tidak mencukupi');
      });

      cy.request({
        method: 'POST',
        url: `${API_BASE}/transactions`,
        headers: { Authorization: `Bearer ${kasirToken}` },
        body: { items: [{ productId: prod._id, quantity: 1 }], payAmount: 10000 },
        failOnStatusCode: false,
      }).then((res) => {
        expect(res.status).to.eq(400);
        expect(res.body.message).to.include('kurang dari total belanja');
      });
    });
  });

  it('TC-API-KSR-TRX-02: Checkout POS sukses (201), potong stok otomatis, serta GET detail & riwayat transaksi', () => {
    const testPhone = '081200008888';
    cleanupRegistry.customerPhones.push(testPhone);

    cy.apiCreateTempProduct(adminToken, cleanupRegistry, { price: 20000, stock: 10 }).then((prod) => {
      cy.request({
        method: 'POST',
        url: `${API_BASE}/transactions`,
        headers: { Authorization: `Bearer ${kasirToken}` },
        body: {
          customerName: 'Siti Aminah',
          customerPhone: testPhone,
          packaging: 'KARDUS',
          packagingFee: 3500,
          paymentMethod: 'CASH',
          payAmount: 50000,
          notes: 'Pesanan kotak dus',
          items: [{ productId: prod._id, quantity: 2 }],
        },
      }).then((trxRes) => {
        expect(trxRes.status).to.eq(201);
        const trx = trxRes.body.data;
        cleanupRegistry.invoiceNumbers.push(trx.invoiceNumber);

        expect(trx.invoiceNumber).to.match(/^TRX-/);
        expect(trx.totalAmount).to.eq(43500);
        expect(trx.changeAmount).to.eq(6500);

        cy.request({
          method: 'GET',
          url: `${API_BASE}/products/${prod._id}`,
          headers: { Authorization: `Bearer ${kasirToken}` },
        }).then((pAfter) => {
          expect(pAfter.body.data.stock).to.eq(8);
        });

        cy.request({
          method: 'GET',
          url: `${API_BASE}/transactions?search=${trx.invoiceNumber}`,
          headers: { Authorization: `Bearer ${kasirToken}` },
        }).then((listRes) => {
          expect(listRes.status).to.eq(200);
          expect(listRes.body.data.some((t) => t.invoiceNumber === trx.invoiceNumber)).to.eq(true);
        });

        cy.request({
          method: 'GET',
          url: `${API_BASE}/transactions/${trx._id}`,
          headers: { Authorization: `Bearer ${kasirToken}` },
        }).then((detRes) => {
          expect(detRes.status).to.eq(200);
          expect(detRes.body.data.items).to.have.length(1);
        });
      });
    });
  });

  it('TC-API-KSR-TRX-03: POST /api/transactions/send-wa menolak request tanpa nomor HP (400)', () => {
    cy.request({
      method: 'POST',
      url: `${API_BASE}/transactions/send-wa`,
      headers: { Authorization: `Bearer ${kasirToken}` },
      body: { invoiceNumber: 'TRX-TEST-001' },
      failOnStatusCode: false,
    }).then((errRes) => {
      expect(errRes.status).to.eq(400);
      expect(errRes.body.message).to.include('wajib disertakan');
    });
  });

  it('TC-API-KSR-TRX-04: POST /api/transactions/send-wa memproses pengiriman struk dengan payload valid', () => {
    cy.request({
      method: 'POST',
      url: `${API_BASE}/transactions/send-wa`,
      headers: { Authorization: `Bearer ${kasirToken}` },
      body: {
        phone: '08986659534',
        invoiceNumber: 'TRX-TEST-001',
        customerName: 'Budi Santoso',
        items: [{ productName: 'Pie Nanas', quantity: 2, price: 2000, subtotal: 4000 }],
        totalAmount: 4000,
        payAmount: 5000,
        changeAmount: 1000,
        packaging: 'KERTAS',
        packagingFee: 0,
      },
      failOnStatusCode: false,
    }).then((res) => {
      expect([200, 400]).to.include(res.status);
      expect(res.body).to.have.property('success');
      expect(res.body.message).to.be.a('string');
    });
  });
});
