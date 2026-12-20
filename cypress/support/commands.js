// Custom commands Cypress: helper login UI/API (loginUI, loginFast, apiLogin), buat data uji sementara, dan auto-cleanup
// Custom command: Login melalui form UI
Cypress.Commands.add('loginUI', (username, password) => {
  cy.visit('/login');
  cy.get('input[placeholder*="username/email"]').clear().type(username);
  cy.get('input[placeholder*="password"]').clear().type(password);
  cy.get('button[type="submit"]').click();
});

// Custom command: Login cepat via API untuk isolasi pengujian fitur
Cypress.Commands.add('loginFast', (username, password) => {
  cy.request({
    method: 'POST',
    url: 'http://localhost:5000/api/auth/login',
    body: {
      username,
      password
    },
    timeout: 30000,
    retryOnNetworkFailure: true
  }).then((response) => {
    expect(response.status).to.eq(200);
    const { token, user } = response.body.data;
    window.localStorage.setItem('token', token);
    window.localStorage.setItem('user', JSON.stringify(user));
  });
});

const API_BASE = 'http://localhost:5000/api';

// Helper API Backend: Login dan kembalikan token JWT
Cypress.Commands.add('apiLogin', (username, password) => {
  return cy
    .request('POST', `${API_BASE}/auth/login`, { username, password })
    .then((res) => {
      expect(res.status).to.eq(200);
      return res.body.data.token;
    });
});

// Helper API Backend: Buat produk uji sementara dan catat ke registry cleanup
Cypress.Commands.add('apiCreateTempProduct', (token, registry, overrides = {}) => {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return cy
    .request({
      method: 'POST',
      url: `${API_BASE}/products`,
      headers: { Authorization: `Bearer ${token}` },
      body: {
        code: `PIE-${rand}`,
        name: `Pie Keju Spesial ${rand}`,
        category: 'Food',
        price: 25000,
        stock: 20,
        minStock: 5,
        unit: 'Pieces',
        description: 'Pie renyah isi keju gurih',
        ...overrides,
      },
    })
    .then((res) => {
      expect(res.status).to.eq(201);
      if (registry?.productIds) registry.productIds.push(res.body.data._id);
      return res.body.data;
    });
});

// Helper API Backend: Buat bahan baku uji sementara dan catat ke registry cleanup
Cypress.Commands.add('apiCreateTempMaterial', (token, registry, overrides = {}) => {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return cy
    .request({
      method: 'POST',
      url: `${API_BASE}/materials`,
      headers: { Authorization: `Bearer ${token}` },
      body: {
        code: `MAT-${rand}`,
        name: `Keju Cheddar ${rand}`,
        category: 'Bahan Baku',
        stock: 10,
        minStock: 2,
        unit: 'Kilogram',
        description: 'Bahan baku keju blok',
        ...overrides,
      },
    })
    .then((res) => {
      expect(res.status).to.eq(201);
      if (registry?.materialIds) registry.materialIds.push(res.body.data._id);
      return res.body.data;
    });
});

// Helper API Backend: Bersihkan seluruh data uji sementara via API & MongoDB task
Cypress.Commands.add('apiCleanup', (token, registry) => {
  const headers = { Authorization: `Bearer ${token}` };
  (registry.productionIds || []).forEach((id) => {
    cy.request({ method: 'DELETE', url: `${API_BASE}/productions/${id}`, headers, failOnStatusCode: false });
  });
  (registry.productIds || []).forEach((id) => {
    cy.request({ method: 'DELETE', url: `${API_BASE}/products/${id}`, headers, failOnStatusCode: false });
  });
  (registry.materialIds || []).forEach((id) => {
    cy.request({ method: 'DELETE', url: `${API_BASE}/materials/${id}`, headers, failOnStatusCode: false });
  });
  (registry.userIds || []).forEach((id) => {
    cy.request({ method: 'DELETE', url: `${API_BASE}/users/${id}`, headers, failOnStatusCode: false });
  });
  return cy.task('cleanupApiTestData', registry);
});