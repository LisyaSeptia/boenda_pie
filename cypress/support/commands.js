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