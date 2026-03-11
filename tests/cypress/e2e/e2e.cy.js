

describe("E2E tests", () => {

    it("should configure a 2x2 game, play it, win and go to the results page", () => {
        cy.visit('/');
        // TODO : Compléter la configuration et cliquer sur démarrer
        cy.get('#game-size').select('2x2');
        cy.get('#max-attempts').clear().type('10');
        cy.get('#card-numbers').click();
        cy.get('#start-game-btn').click();
        // Stub de la fonction prompt pour simuler la saisie du nom
        cy.window().then((win) => {
            cy.stub(win, 'prompt').returns('Jean Untel');
        });

        // TODO : Compléter le reste du test bout en bout pour le jeu et le résultat
        cy.get(".game-card-back").then((cards) => {
            const card1 = cards[0]; // paire avec card2
            const card2 = Array.from(cards).find((card) => card !== card1 && card.textContent === card1.textContent);
            const card3 = Array.from(cards).find((card) => card !== card1 && card !== card2);
            const card4 = Array.from(cards).find((card) => card !== card1 && card !== card2 && card !== card3);

            cy.wrap(card1).parent().click();
            cy.wrap(card2).parent().click();

            cy.wrap(card3).parent().click();
            cy.wrap(card4).parent().click();

            cy.wait(1100);
            cy.url().should("include", "/results.html");
            cy.get("#result-table-body").should("contain.text", "Jean Untel");
        });

    });

});