const { describe, it, cy, before } = window;

// WARNING: Cypress tests MUST BE WITH the backend. Frontend features which
// interact with backend will also be tested through Jest but mocked.

// Running the Cypress tests without the backend will result in them failing!
// Please ensure both the backend and frontend are running.
// Please ensure that the MMSplice microservice is NOT running.
describe('app usage pathways', () => {
  before(() => {
    localStorage.removeItem('history');
    cy.wait(500);
  });

  it('should visit the webapp', () => {
    cy.visit('localhost:5173/');
    cy.url().should('include', 'localhost:5173/');
    cy.get('.empty-welcome').should('be.visible');
  });

  it('should close and open the sidebar', () => {
    cy.get('button[title="Minimize sidebar"]').click();
    cy.get('.minimized').should('be.visible');
    cy.get('button[title="Expand sidebar"]').click();
    cy.get('.new-chat-btn').should('be.visible');
  });

  it('should open the info menu, scroll to bottom then close', () => {
    cy.get('button[title="Help & Information"]').click();
    cy.get("#help-modal").should('be.visible');
    cy.get('#help-modal').scrollTo('bottom')
    cy.get('button[title="Close Info"]').click();
  });

  it('should select to toggle mmsplice then cancel', () => {
    cy.get('button[title="Toggle MMSplice predictions"]').click();
    cy.get("#mmsplice-warning-modal").should('be.visible');
    cy.get('button[title="Cancel"]').click();
    cy.get('button[title="Toggle MMSplice predictions"]').should('have.text', 'MMSplice Off');
  });

  it('should select to toggle mmsplice then proceed, then toggle it off again', () => {
    cy.get('button[title="Toggle MMSplice predictions"]').click();
    cy.get("#mmsplice-warning-modal").should('be.visible');
    cy.get('button[title="Proceed"]').click();
    cy.get('button[title="Toggle MMSplice predictions"]').should('have.text', 'MMSplice On');
  });

  it('should check the send query button is disabled and enables when text is entered', () => {
    cy.get('button[title="Send message (Enter)"]').should('be.disabled');
    cy.get('textarea[placeholder="Enter message"]').focus().type('chr1:123456:A:G');
    cy.get('button[title="Send message (Enter)"]').should('not.be.disabled');
  });

  it('should send a query, disable sending, and text in textarea disappear. query still returns when mmsplice returns error', () => {

    cy.intercept({ method: 'POST', url: '**/query' }).as('query')
    cy.get('button[title="Send message (Enter)"]').click();
    cy.get('button[title="Send message (Enter)"]').should('be.disabled');
    cy.get('textarea[placeholder="Enter message"]').should('be.disabled');

    // test mmsplice flag set to true as button has been toggled on.
    cy.wait('@query').then(({ request, response }) => {
      expect(request.body.at(-1).use_mmsplice).to.be.true;
    });

    cy.get('textarea[placeholder="Enter message"]').should('have.text', '');
    cy.get('button[title="Toggle MMSplice predictions"]').should('have.text', 'MMSplice On');
    cy.get('.prompt-response').should('be.visible');
  });

  it('should toggle mmsplice button and should remain off after querying', () => {
    cy.get('button[title="Toggle MMSplice predictions"]').click();
    cy.get('button[title="Toggle MMSplice predictions"]').should('have.text', 'MMSplice Off');

    cy.get('textarea[placeholder="Enter message"]').focus().type('chr1:123456:A:T');
    cy.intercept({ method: 'POST', url: '**/query' }).as('query')
    cy.get('button[title="Send message (Enter)"]').click();
    cy.get('button[title="Send message (Enter)"]').should('be.disabled');

    // test mmsplice flag set to false as button has been toggled off again.
    cy.wait('@query').then(({ request, response }) => {
      expect(request.body.at(-1).use_mmsplice).to.be.false;
    });

    cy.get('textarea[placeholder="Enter message"]').should('have.text', '');
    cy.get('button[title="Toggle MMSplice predictions"]').should('have.text', 'MMSplice Off');
  });

  it('should reset the chat back to the beginning state', () => {
    cy.get('.new-chat-btn').click();
    cy.get('button[title="Reset Chat"]').click();
    cy.get('.prompt-response').should('not.exist');
  })

  it('should throw warning if invalid variant is inputted. enter key should be valid way to send query', () => {
    cy.get('textarea[placeholder="Enter message"]').focus().type('I am not valid').type('{enter}');
    cy.get('textarea[placeholder="Enter message"]').should('have.text', '');

    cy.get("#invalid-variant-warning").should('be.visible');
    cy.get('button[title="Understood"]').click();
  });
});
