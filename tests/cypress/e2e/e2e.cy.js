

describe("E2E tests", () => {

    it("should configure a 2x2 game, play it, win and go to the results page", () => {
        cy.visit('/');
        // TODO : Compléter la configuration et cliquer sur démarrer

        // Stub de la fonction prompt pour simuler la saisie du nom
        cy.window().then((win) => {
            cy.stub(win, 'prompt').returns('Jean Untel');
        });

        // TODO : Compléter le reste du test bout en bout pour le jeu et le résultat
        cy.get(".game-card-back").then((cards) => {
            const card1 = cards[0]; // paire avec card2

        });

    });

});